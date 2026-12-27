# VLA-harness·

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`f0686a2a-1815-42f2-bc90-36ec814a36ad`  
> 导出时间：2026-12-27 13:09:21（北京时间）  
> 最后更新：2026-12-23 14:49:42（北京时间）  
> 31 轮提问、36 次回答、27 个交互图、8 个附件

---

## 第 1 轮 · 提问 · 2026-12-21 20:44:34

from transformers import AutoModelForCausalLM, AutoModel, AutoModelForSequenceClassification, AutoTokenizer
from dataclasses import dataclass
from typing import Optional, Union, Tuple
import random
import torch
import torch.nn.functional as F
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from torch.utils.tensorboard import SummaryWriter

# 构建dataset
class PromptDataset(Dataset):
    def __init__(self, prompts, tokenizer, apply_chat_template=False):
        self.prompts = prompts
        self.tokenizer = tokenizer
        
        self.final_prompts = []
        
        for prompt in prompts:
            if apply_chat_template:
                content = [{"role": "user", "content": prompt}]
                prompt = self.tokenizer.apply_chat_template(content, tokenize=False, add_generation_prompt=True)
            else:
                prompt = self.tokenizer.bos_token + prompt
                
            self.final_prompts.append(prompt)
        
        
    def __len__(self):
        return len(self.prompts)
    
    def __getitem__(self, index):
        return self.final_prompts[index]

# 价值（评论家）模型，用于预测每一步（生成token）的动作产生的收益，使用演员模型进行初始化，并外加一个回归头，输出shape为：(batch_size, seq_len， 1)
class Critic(nn.Module):
    def __init__(self, base_model):
        super().__init__()
        self.base_model = base_model
        self.base_model.eval()
        self.value_head = nn.Linear(base_model.config.hidden_size, 1)
        
    def forward(self, input_ids, attention_mask, num_actions):
        
        
        hidden_state = self.base_model(input_ids, attention_mask=attention_mask).last_hidden_state
        value_model_output = self.value_head(hidden_state)
        values = value_model_output.squeeze(-1)[:, :-1][:, -num_actions:]
        return values



def compute_policy_loss(log_probs, old_log_probs, advantages, action_mask=None, clip_eps=0.2):
    ratio = (log_probs - old_log_probs).exp()
    surr1 = ratio * advantages
    surr2 = ratio.clamp(1.0 - clip_eps, 1.0 + clip_eps) * advantages
    loss = -torch.min(surr1, surr2)
    if action_mask is None:
        return loss.mean(-1).mean()
    return ((loss * action_mask).sum(-1) / action_mask.sum(-1)).mean()


def compute_value_loss(values, old_values, returns, action_mask=None, clip_eps: float = None):
    if clip_eps is not None:
        values_clipped = old_values + (values - old_values).clamp(-clip_eps, clip_eps)
        surr1 = (values_clipped - returns) ** 2
        surr2 = (values - returns) ** 2
        loss = torch.max(surr1, surr2)
    else:
        loss = (values - returns) ** 2
        
    if action_mask is None:
        return loss.mean(-1).mean()
    return ((loss * action_mask).sum(-1) / action_mask.sum(-1)).mean()


class ExperienceBuffer:
    def __init__(self, limit):
        self.limit = limit
        self.buffer = []
    
    def append(self, experiences):
        batch = [{} for _ in range(len(experiences))]
        keys = (
        "seqs",
        "action_log_probs",
        "values",
        "returns",
        "advantages",
        "attention_mask",
        "action_mask",
        "num_actions"
    )
        for key in keys:
            for i, experience in enumerate(experiences):
                value = getattr(experience, key)
                batch[i][key] = value
          
        self.buffer.extend(batch)
        if len(self.buffer) >= self.limit:
            self.buffer = self.buffer[len(self.buffer)-self.limit:]
        
    def get_batches(self, batch_size):
        return random.sample(self.buffer, batch_size)
    
    def clear(self):
        self.buffer = []
        
    def __len__(self):
        return len(self.buffer)
    
    def __getitem__(self, index):
        return self.buffer[index]
    

@dataclass
class Samples:
    seqs: torch.Tensor
    attention_mask: Optional[torch.LongTensor]
    action_mask: Optional[torch.BoolTensor]
    num_actions: Union[int, torch.Tensor]
    packed_seq_lens: Optional[torch.Tensor]
    response_length: torch.Tensor
    total_length: torch.Tensor

@dataclass
class Experience:

    seqs: torch.Tensor
    action_log_probs: torch.Tensor
    values: torch.Tensor
    returns: Optional[torch.Tensor]
    advantages: Optional[torch.Tensor]
    attention_mask: Optional[torch.LongTensor]
    action_mask: Optional[torch.BoolTensor]
    reward: torch.Tensor
    response_length: torch.Tensor
    total_length: torch.Tensor
    num_actions: Union[int, torch.Tensor]
    kl: Optional[torch.Tensor] = None

def compute_approx_kl(
    log_probs: torch.Tensor,
    ref_log_probs: torch.Tensor,
    action_mask: Optional[torch.Tensor] = None,
):

    log_ratio = log_probs.float() - ref_log_probs.float()
    if action_mask is not None:
        log_ratio = log_ratio * action_mask

    return log_ratio

# A(t) = R(t) + gam*V(t+1) - V(t)
# gae:A(t) = R(t) + gam*V(t+1) - V(t) + gam*lam*A(t+1)
# 最后一个时刻的未来优势和未来收益为0：A(T+1) = 0, V(T+1) = 0,  则A(T) = R(T) - V(T), 得出A(T)
# A(T-1) = R(T-1) + gam*V(T) - V(T-1) + gam*lam*A(T) 知道A(T)可计算A(T-1) 依次类推
# returns(t) = A(t) + V(t) = = R(t) + gam * (V(t+1) + lam * A(t+1))
def get_advantages_and_returns(
        values: torch.Tensor,
        rewards: torch.Tensor,
        action_mask: torch.Tensor,
        gamma: float,
        lambd: float):
    
    lastgaelam = 0
    advantages_reversed = []
    response_length = rewards.size(1)
    
    if action_mask is not None:
        values = action_mask * values
        rewards = action_mask * rewards

    for t in reversed(range(response_length)):
        nextvalues = values[:, t + 1] if t < response_length - 1 else 0.0
        delta = rewards[:, t] + gamma * nextvalues - values[:, t]
        lastgaelam = delta + gamma * lambd * lastgaelam
        advantages_reversed.append(lastgaelam)
    advantages = torch.stack(advantages_reversed[::-1], dim=1)
    returns = advantages + values
    return advantages.detach(), returns

def generate_samples(prompts, model, max_length, max_new_tokens, n_samples_per_prompt, micro_rollout_batch_size):
    samples_list = []
    model.eval()
    all_prompts = sum([[prompt]*n_samples_per_prompt for prompt in prompts], [])
    for i in range(0, len(all_prompts), micro_rollout_batch_size):
        prompts = all_prompts[i:i+micro_rollout_batch_size]
        inputs = actor_tokenizer(prompts, padding='max_length', max_length=max_length, truncation=True, return_tensors='pt')
        input_ids = inputs['input_ids']
        seqs = model.generate(**inputs.to(device), 
                            max_new_tokens = max_new_tokens, 
                            eos_token_id = eos_token_id, 
                            pad_token_id = pad_token_id)
        if seqs.size(1) >= max_new_tokens + max_length:
            seqs = seqs[:, :max_new_tokens + max_length]
        else:
            seqs = torch.cat([seqs, torch.full((seqs.size(0), max_new_tokens + max_length - seqs.size(1)), fill_value=pad_token_id, device=seqs.device)], dim=1)
            
        attention_mask = (seqs.ne(pad_token_id)).to(dtype=torch.long)
        ans = seqs[:, input_ids.size(1):]
        action_mask = ans.ne(pad_token_id).to(dtype=torch.long)
       

        samples = Samples(
            seqs=seqs,
            attention_mask=attention_mask,
            action_mask=action_mask,
            num_actions=action_mask.size(1),
            packed_seq_lens=None,
            response_length=action_mask.float().sum(dim=-1),
            total_length=attention_mask.float().sum(dim=-1),
        )
        samples_list.append(samples)

    return samples_list


def compute_rewards(kl, r, action_mask, kl_ctl, clip_reward_value):

        kl_divergence_estimate = -kl_ctl * kl
        rewards = kl_divergence_estimate

        ends = action_mask.sum(1)
        
        if not isinstance(clip_reward_value, torch.Tensor):
            clip_reward_value = torch.tensor(clip_reward_value).to(r.device)
    
        reward_clip = torch.clamp(r, -clip_reward_value,
                                  clip_reward_value)
        batch_size = r.size(0)
        for j in range(batch_size):
            rewards[j, :ends[j]][-1] += reward_clip[j, 0]

        return rewards

def generate_experiences(samples_list):

    actor_model.eval()
    ref_model.eval()
    reward_model.eval()
    critic_model.eval()

    experiences = []
    
    for samples in samples_list:
        seqs = samples.seqs
        attention_mask = samples.attention_mask
        action_mask = samples.action_mask
        num_actions = samples.num_actions
        with torch.no_grad():
            # 计算策略模型输出token的概率
            output = actor_model(seqs, attention_mask=attention_mask)
            logits = output.logits
            log_probs = F.log_softmax(logits[:, :-1, :], dim=-1)
            log_probs_labels = log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            action_log_probs = log_probs_labels.squeeze(-1)[:, -num_actions:]
            #计算参考模型输出token的概率
            ref_output = ref_model(seqs, attention_mask=attention_mask)
            ref_logits = ref_output.logits
            ref_log_probs = F.log_softmax(ref_logits[:, :-1, :], dim=-1)
            ref_log_probs_labels = ref_log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            ref_action_log_probs = ref_log_probs_labels.squeeze(-1)[:, -num_actions:]
            # 计算价值
            value = critic_model.forward(seqs, attention_mask, num_actions).to(device)
            # 转换成文本
            seq_texts = actor_tokenizer.batch_decode(seqs, skip_special_tokens=True)
            # 计算奖励模型的奖励值
            reward_model_inputs = reward_tokenizer(seq_texts, return_tensors="pt", padding=True)
            r = reward_model(**reward_model_inputs.to(device)).logits # 奖励模型的输出，相当于生成最后一个token的奖励（结果奖励模型）
            # 计算kl散度
            kl = compute_approx_kl(
                    action_log_probs,
                    ref_action_log_probs,
                    action_mask=action_mask).to(device)
            # 计算实际奖励
            rewards = compute_rewards(kl, r, action_mask, kl_ctl=0.1, clip_reward_value=0.2)
            # 计算优势和回报
            advantages, returns = get_advantages_and_returns(value, rewards, action_mask, gamma=0.1, lambd=0.2)
        # actor_model.train()
        # critic_model.train()

        experiences.append(Experience(seqs,
                    action_log_probs.detach(),
                    value.detach(),
                    returns.detach(),
                    advantages.detach(),
                    attention_mask,
                    action_mask,
                    r.detach(),
                    samples.response_length,
                    samples.total_length,
                    num_actions,
                    kl.detach(),
        ))

    return experiences

@dataclass
class BufferItem:

    seqs: torch.Tensor
    action_log_probs: torch.Tensor
    values: torch.Tensor
    returns: torch.Tensor
    advantages: torch.Tensor
    attention_mask: torch.Tensor
    action_mask: torch.Tensor
    num_actions: Union[int, torch.Tensor]

def collate_fn(batch):

    seqs = []
    action_log_probs = []
    values = []
    returns = []
    advantages = []
    attention_mask = []
    action_mask = []
    
    for x in batch:
        seqs.append(x['seqs'])
        action_log_probs.append(x['action_log_probs'])
        values.append(x['values'])
        returns.append(x['returns'])
        advantages.append(x['advantages'])
        attention_mask.append(x['attention_mask'])
        action_mask.append(x['action_mask'])

    seqs = torch.cat(seqs, dim=0)
    action_log_probs = torch.cat(action_log_probs, dim=0)
    values = torch.cat(values, dim=0)
    returns = torch.cat(returns, dim=0)
    advantages = torch.cat(advantages, dim=0)
    attention_mask = torch.cat(attention_mask, dim=0)
    action_mask = torch.cat(action_mask, dim=0)
    
    return BufferItem(seqs, action_log_probs, values, returns, advantages, attention_mask, action_mask, action_mask.size(1))
    
def train_step(experience, steps):
    
    actor_model.train()
    optimizer_actor.zero_grad()

    
    sequences = experience.seqs
    old_action_log_probs = experience.action_log_probs
    advantages = experience.advantages
    num_actions = experience.num_actions
    attention_mask = experience.attention_mask
    action_mask = experience.action_mask
    old_values = experience.values
    returns = experience.returns
    
    logits = actor_model(
            sequences,
            attention_mask=attention_mask).logits
    
    log_probs = F.log_softmax(logits[:, :-1, :], dim=-1)
    log_probs_labels = log_probs.gather(dim=-1, index=sequences[:, 1:].unsqueeze(-1))
    action_log_probs = log_probs_labels.squeeze(-1)[:, -num_actions:]
  

    
    policy_loss = compute_policy_loss(action_log_probs, old_action_log_probs, advantages,action_mask=action_mask)
    policy_loss.backward()
    optimizer_actor.step()  
    writer.add_scalar("policy_loss", policy_loss.item(), steps)
    
    critic_model.train()
    optimizer_critic.zero_grad()
    values = critic_model.forward(sequences, attention_mask, num_actions)
    value_loss = compute_value_loss(values, old_values, returns, action_mask)
    value_loss.backward()
    optimizer_critic.step()
    writer.add_scalar("value_loss", value_loss.item(), steps)
    print(f"step: {steps}  policy_loss: {policy_loss.item():.4f}  value_loss: {value_loss.item():.4f}")
    

def train():
    # 初始化经验池
    buffer = ExperienceBuffer(limit=100)
    steps = 0
    for episode in range(episodes):
        for rand_prompts in prompts_dataloader:
            # 生成样本（获取模型推理结果）
            samples = generate_samples(rand_prompts, actor_model, max_length, max_new_tokens, n_samples_per_prompt, micro_rollout_batch_size)
            # 生成经验（获取优势、奖励、回报等）
            experiences = generate_experiences(samples)
            buffer.append(experiences)
            dataloader = DataLoader(buffer, batch_size=micro_train_batch_size, shuffle=True, collate_fn=collate_fn)
            torch.cuda.empty_cache()
            for epoch in range(max_epochs):
                for experience in dataloader:
                    train_step(experience, steps)
                    steps += 1
            
            buffer.clear()
        
            torch.cuda.empty_cache()
            

if __name__ == "__main__":
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    # 一共迭代多少轮
    episodes = 3
    # 生成一次经验，训练的轮数
    max_epochs = 5
    # 一次从提示词数据集中取多少条数据用于生成经验
    rollout_batch_size = 8
    # 一次取多少条数据生成经验（生成经验需要多个模型推理，对显存要求高）
    micro_rollout_batch_size = 2
    # 一个提示词生成多少个样本
    n_samples_per_prompt = 2
    # 生成的最大长度，相当于最大动作数，数值越大，模型探索的可能性越多
    max_new_tokens = 50
    # 最大长度
    max_length = 256
    # 实际训练的batch_size大小，一次取多少条数据用于更新参数
    micro_train_batch_size = 2
    # 记录日志
    writer = SummaryWriter('./runs')
    # 策略模型
    actor_model = AutoModelForCausalLM.from_pretrained('/home/user/Downloads/Qwen2.5-0.5B-Instruct').to(device)
    # 参考模型
    ref_model = AutoModelForCausalLM.from_pretrained('/home/user/Downloads/Qwen2.5-0.5B-Instruct').to(device)
    # 奖励模型
    reward_model = AutoModelForSequenceClassification.from_pretrained('/home/user/Downloads/reward-model-deberta-v3-large-v2').to(device)
    actor_tokenizer = AutoTokenizer.from_pretrained('/home/user/Downloads/Qwen2.5-0.5B-Instruct')
    reward_tokenizer = AutoTokenizer.from_pretrained('/home/user/Downloads/reward-model-deberta-v3-large-v2')
    # 价值模型
    critic_model = Critic(actor_model.base_model).to(device)
    
    # 初始化优化器
    optimizer_actor = torch.optim.Adam(actor_model.parameters(), lr=0.00005)
    optimizer_critic = torch.optim.Adam(critic_model.parameters(), lr=0.00005)
    
    # 填充方式为左填充
    actor_tokenizer.padding_side = 'left'
    eos_token_id = actor_tokenizer.eos_token_id
    pad_token_id = actor_tokenizer.pad_token_id
    prompt_list = [
        '请问1+1等于多少？',
        'PowerShell，如何知道BIOS中的虚拟化是否已禁用',
        '为什么人们喜欢在水族馆里游泳，而不是在游泳池里？',
        '你是一位营销专家。为Instagram reels写30个带有营销技巧的脚本。',
        '你是一位营销专家。为Instagram reels写30个带有营销技巧的脚本。',
        '你是一位营销专家。为Instagram reels写30个带有营销技巧的脚本。',
        '为什么所有的镜子都是矩形的？',
        '我们在受感染的植物根部可以找到哪一种，臭氧还是金子？'
    ]
    prompts_dataset = PromptDataset(prompt_list, actor_tokenizer, apply_chat_template=True)
    prompts_dataloader = DataLoader(prompts_dataset, batch_size=rollout_batch_size, shuffle=True)
   
    train()
    

画图演示一下代码的流程 拿出你最强的本事 做成动图

### 回答 · kimi-k3.1-pro · 2026-12-21 20:44:34 → 2026-12-21 20:49:57

我会把这段 PPO/RLHF 训练流程做成一张可播放、可暂停、可单步查看的动态流程图，并让“样本、奖励、优势、梯度”在图中真正流动起来。

动画会严格对应代码里的真实顺序，并标出关键张量、公式和超参数；点击任意节点还能暂停并查看该环节。

核心训练闭环可以概括为：

**提示词批次 → Actor 采样 → 四模型评估 → KL 奖励塑形 → GAE 计算优势与回报 → 经验池小批次训练 → PPO 更新 Actor → MSE 更新 Critic → 清空经验池并继续循环。**

动画中的批次大小、生成数量、训练轮数以及 `γ / λ / ε / KL` 系数均取自你的代码。可以暂停、单步切换、拖动进度，也可以直接点击节点定位。

一个值得注意的实现细节：图中为了表达功能，将 Actor 和 Critic 分开绘制；但代码里的 `Critic(actor_model.base_model)` 会让二者**共享同一个底座网络及其参数**，因此它们目前并不是两套完全独立的模型。

本轮生成的交互图：

- [ppo_rlhf_animated_flow](widgets/01_ppo_rlhf_animated_flow.html)

## 第 2 轮 · 提问 · 2026-12-21 21:23:01

train()讲讲train的流程 画动图然后代码嵌入到其中

### 回答 · kimi-k3.1-pro · 2026-12-21 21:23:01 → 2026-12-21 21:31:00

这次把 `train()` 本身做成“代码单步执行器”：流程走到哪里，对应源码就高亮到哪里；内层训练循环会展开成 **5 个 epoch × 4 个 minibatch**，直观看到 `steps` 如何增长。

`train()` 最核心的作用是：**不断生成一批经验，然后重复利用这批经验训练若干轮，再清空经验并进入下一批。**

按你当前的数据和参数，数量关系如下：

1. **初始化只执行一次**
   - 创建 `ExperienceBuffer(limit=100)`。
   - `steps = 0`，它统计的是 `train_step()` 的调用次数，不会在每个 episode 重置。

2. **每个 episode 只有 1 个 prompt 批次**
   - `prompt_list` 有 8 条提示词。
   - `rollout_batch_size = 8`，所以一次就取完全部提示词。

3. **生成 16 条回答，形成 8 组经验**
   - 每条提示词生成 `n_samples_per_prompt = 2` 条回答，共 `8 × 2 = 16` 条。
   - 每次用 `micro_rollout_batch_size = 2` 条进行推理，因此产生 `16 ÷ 2 = 8` 个 `Samples`。
   - 随后转换成 8 个 `Experience`，其中已经包含旧策略概率、价值、优势、回报等训练数据。

4. **每个 epoch 训练 4 个 minibatch**
   - `DataLoader` 的 `batch_size = micro_train_batch_size = 2`。
   - 这里取的是 **2 个 Experience**，所以 `8 ÷ 2 = 4` 个 minibatch。
   - 同一批经验重复训练 `max_epochs = 5` 轮，**不会重新生成回答**。

5. **每个 prompt 批次执行 20 次更新**
   
   **5 epochs × 4 minibatches = 20 次 `train_step()`**
   
   每次 `train_step()` 中，Actor 和 Critic 各执行一次参数更新。整个训练在当前配置下为：
   
   **3 episodes × 1 prompt 批次 × 20 = 60 次 `train_step()`**
   
   因而最终 `steps = 60`，Actor 和 Critic 分别更新 60 次。

两个容易忽略的细节：

- **实际进入 `train_step()` 的序列 batch size 是 4**：每个 `Experience` 内含 2 条序列，`collate_fn` 又把 2 个 Experience 沿 batch 维拼接，即 `2 × 2 = 4`，并不是字面上的 2。
- **清空经验靠 `buffer.clear()`**；`torch.cuda.empty_cache()` 只是尝试释放未使用的 CUDA 缓存，不会删除经验或模型张量。由于每批只有 8 个 Experience，且用完就清空，当前的 `limit=100` 实际不会触发截断。

本轮生成的交互图：

- [train_nested_loops_with_code](widgets/02_train_nested_loops_with_code.html)

## 第 3 轮 · 提问 · 2026-12-21 21:34:00

OK 所有的代码做成类调试的动图

### 回答 · kimi-k3.1-pro · 2026-12-21 21:34:00 → 2026-12-21 21:43:27

这次升级成完整的“伪调试器”：执行指针会跨函数跳转，源码断点、调用栈、变量监视和张量形状同步变化；自回归生成、GAE 反向递推以及 20 次小批次更新也会分别展开成动画。

现在整份脚本已经串成 **40 个调试断点**，执行指针会在不同函数之间跳转，而不是只演示 `train()`。

可以这样操作：

- **继续 / 暂停**：自动播放完整执行过程。
- **上一断点 / 下一断点**：逐条检查关键执行行。
- **点击源码中的红色断点**：直接跳到对应执行位置。
- **源码下拉框与“上一段 / 下一段”**：查看任意函数及完整代码。
- **调用栈**：查看当前从 `train()` 调用了哪些函数。
- **监视变量**：同步查看超参数、张量形状、掩码、损失和计数器变化。
- **动态格子**：分别演示 50 个生成位置、GAE 的 50 次反向递推，以及每批经验的 20 次参数更新。

其中还特别标出了两个容易忽略的实际行为：**Actor 与 Critic 共享底座参数**，以及经过 `collate_fn` 拼接后，当前配置下真正进入训练的是 **4 条序列**。

这是依据代码和当前配置推演的调试动画，并未连接本地 Python 进程，因此不会伪造具体的 loss 数值。

本轮生成的交互图：

- [full_rlhf_python_debugger](widgets/03_full_rlhf_python_debugger.html)

## 第 4 轮 · 提问 · 2026-12-21 21:46:08

上面的「full_rlhf_python_debugger」图运行出错：Failed to execute 'replaceChild' on 'Node': Unexpected token ')'。请修正后重新画。

上面的「full_rlhf_python_debugger」图运行出错：Failed to execute 'replaceChild' on 'Node': Unexpected token ')'。请修正后重新画。

### 回答 · kimi-k3.1-pro · 2026-12-21 21:46:08 → 2026-12-21 21:52:09

我已重写执行渲染脚本，去掉了容易触发解析失败的写法，同时修正源码下拉框和分页逻辑，并增加运行错误提示。下面重新绘制完整调试动画。

已修复并重新绘制，请以新版 **`full_rlhf_python_debugger_fixed`** 为准，旧图可以忽略。

本次修正包括：

- 重写源码行渲染与点击跳转逻辑，去除可能导致 `Unexpected token ')'` 的复杂写法。
- 修复源码下拉框的重复选项及无效选项问题。
- 修复“上一段 / 下一段”分页和断点定位。
- 保留完整的 **40 个执行断点**、调用栈、变量监视和张量形状展示。
- 保留 token 生成、GAE 反向递推和 20 次小批次更新动画。
- 增加初始化异常提示；若发生运行期错误，会直接显示在“调试控制台”中。

本轮生成的交互图：

- [full_rlhf_python_debugger_fixed](widgets/04_full_rlhf_python_debugger_fixed.html)

## 第 5 轮 · 提问 · 2026-12-21 21:53:34

变量什么的一定要解释

![msg08_1_538aca0b.png](attachments/msg08_1_538aca0b.png)

### 回答 · kimi-k3.1-pro · 2026-12-21 21:53:34 → 2026-12-21 21:58:59

明白。我会把监视区改成 **“变量名 = 当前值 + 中文含义 + 形状/作用解释”**，并增加“当前行在做什么”和统一符号说明，避免只显示 `seqs`、`old_logp`、`returns` 等缩写让人猜。

已改成**带中文解释的调试版**。现在每个断点都会同时展示：

- **当前行在做什么**：先用自然语言解释代码目的。
- **变量名 = 当前值**：保留调试器形式。
- **变量含义**：说明它保存什么、从哪里来、后续给谁使用。
- **张量形状**：解释每一维代表 batch、token 位置、词表还是隐藏维度。
- **调用栈含义**：最上方是当前函数，下方是调用者。
- **统一符号说明**：解释 `πθ`、`πref`、`V(s)`、`A`、`returns` 等符号。

例如不再只显示：

`action_mask = [2, 50]`

而会同时解释：

> 2 条样本、每条 50 个回答位置的动作掩码；1 表示真实生成的 token，0 表示 pad。计算奖励、KL 和损失时，0 的位置会被忽略。

同样，`advantages` 会解释为“衡量动作比预期好多少，用于加权策略更新”，`returns` 会解释为“Critic 的学习目标，代码中由 advantages + values 得到”。变量名称也不再采用容易被截断的两列窄布局。

本轮生成的交互图：

- [full_rlhf_python_debugger_explained](widgets/05_full_rlhf_python_debugger_explained.html)

## 第 6 轮 · 提问 · 2026-12-22 18:02:51

self.final_prompts = [] 这是干啥的

### 回答 · kimi-k3.1-pro · 2026-12-22 18:02:51 → 2026-12-22 18:03:26

`self.final_prompts = []` 的作用是：**在当前数据集对象中创建一个空列表，用来保存“处理完成后的提示词”。**

拆开看：

- `self`：当前 `PromptDataset` 数据集对象。
- `final_prompts`：自定义的属性名，表示最终提示词。
- `[]`：空列表，此时里面一条数据也没有。

你的代码接下来会逐条处理原始提示词：

```python
for prompt in prompts:
    if apply_chat_template:
        # 把原始提示词转换成模型需要的对话格式
        prompt = self.tokenizer.apply_chat_template(...)
    else:
        # 否则在提示词前添加 BOS 开始标记
        prompt = self.tokenizer.bos_token + prompt

    # 把处理后的提示词存入列表
    self.final_prompts.append(prompt)
```

例如：

```text
原始 prompt：
"请问1+1等于多少？"

处理后：
带有 user、assistant 等角色标记的完整对话模板字符串
```

列表的变化过程类似：

```python
self.final_prompts = []

# 处理第 1 条后
["处理后的提示词1"]

# 处理第 2 条后
["处理后的提示词1", "处理后的提示词2"]

# 8 条全部处理后
["处理后的提示词1", "处理后的提示词2", ..., "处理后的提示词8"]
```

这里两个列表的分工不同：

| 属性 | 保存的内容 | 用途 |
|---|---|---|
| `self.prompts` | 原始提示词 | `__len__()` 用它返回数据集长度 |
| `self.final_prompts` | 套用模板或添加 BOS 后的提示词 | `__getitem__()` 把它交给 DataLoader 和模型 |

最终模型实际使用的是：

```python
return self.final_prompts[index]
```

**如果没有先执行 `self.final_prompts = []`，后面的 `.append()` 就找不到这个列表，会报错。** 它也不能放进循环内部，否则每处理一条都会重新清空，只保留最后一次处理结果。

## 第 7 轮 · 提问 · 2026-12-22 18:40:12

for prompt in prompts:
            if apply_chat_template:
                content = [{"role": "user", "content": prompt}]
                prompt = self.tokenizer.apply_chat_template(content, tokenize=False, add_generation_prompt=True)
            else:
                prompt = self.tokenizer.bos_token + prompt
                
            self.final_prompts.append(prompt) 你讲讲如果走if的话  prompt处理前后是什么样

### 回答 · gemini-4-hydrogen · 2026-12-22 18:40:12 → 2026-12-22 18:40:48

如果走 `if apply_chat_template:` 分支（你的代码最后传的是 `apply_chat_template=True`），`prompt` 会从**纯文本问题**变成**带对话角色标记和生成提示头的格式化字符串**。

以你代码里的第一条数据和 `Qwen2.5-0.5B-Instruct` 为例，处理过程如下：

### 1. 处理前：`prompt` 是普通字符串

```python
prompt = "请问1+1等于多少？"
```

---

### 2. 第一步：包装成对话消息列表 `content`

```python
content = [{"role": "user", "content": prompt}]
```

此时 `content` 变成：

```python
[{"role": "user", "content": "请问1+1等于多少？"}]
```

这告诉分词器：这句话是**用户（`user`）**说的。

---

### 3. 第二步：套用模型的对话模板 `apply_chat_template`

```python
prompt = self.tokenizer.apply_chat_template(
    content,
    tokenize=False,
    add_generation_prompt=True
)
```

根据 `Qwen2.5-0.5B-Instruct` 的官方分词器配置 [Qwen2.5-0.5B-Instruct tokenizer_config.json](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/raw/main/tokenizer_config.json)，`prompt` 处理后会变成下面这段**字符串**（末尾带一个换行符 `\n`）：

```text
<|im_start|>system
You are Qwen, created by Alibaba Cloud. You are a helpful assistant.<|im_end|>
<|im_start|>user
请问1+1等于多少？<|im_end|>
<|im_start|>assistant
```

如果把不可见的换行符 `\n` 显式写出来，就是：

```python
"<|im_start|>system\nYou are Qwen, created by Alibaba Cloud. You are a helpful assistant.<|im_end|>\n<|im_start|>user\n请问1+1等于多少？<|im_end|>\n<|im_start|>assistant\n"
```

---

### 4. 这里三个关键细节

1. **为什么自动多出了一段 `system`？**
   Qwen2.5 的对话模板在检测到你没有手动传入 `system` 角色时，会自动补上一句默认的系统设定 [Qwen2.5-0.5B-Instruct tokenizer_config.json](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/raw/main/tokenizer_config.json)。

2. **`add_generation_prompt=True` 做了什么？**
   它在最后加上了 `<|im_start|>assistant\n`。这样模型就知道“用户已经说完了，现在轮到助手开始续写回答”。如果不加这一句，模型可能不知道要以助手身份回复，甚至可能继续帮用户往下编问题。

3. **`tokenize=False` 是什么意思？**
   表示**只做字符串格式化，暂时不转成 token ID 数字**；真正把字符串变成 `input_ids` 张量，是后面在 `generate_samples()` 里调用 `actor_tokenizer(...)` 时完成的。

顺带一提，Qwen2.5-0.5B-Instruct 的配置里 `"bos_token": null` [Qwen2.5-0.5B-Instruct tokenizer_config.json](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/raw/main/tokenizer_config.json)，所以如果传 `apply_chat_template=False` 走 `else` 分支，执行 `self.tokenizer.bos_token + prompt` 会直接报 `TypeError`；你当前代码开启了 `apply_chat_template=True`，正好避开了这个问题。

## 第 8 轮 · 提问 · 2026-12-22 18:41:45

assistant 这里的意思是还没说呢是吧、、

### 回答 · gemini-4-hydrogen · 2026-12-22 18:41:45 → 2026-12-22 18:41:58

**对，理解得完全正确！**

`<|im_start|>assistant\n` 的意思就是：**“现在轮到助手发言了，但一个字都还没说”**，相当于把话筒递给了模型。

你可以把前面三段对比着看：

1. `<|im_start|>system ... <|im_end|>`：有头有尾，**系统设定说完了**。
2. `<|im_start|>user\n请问1+1等于多少？<|im_end|>`：有头有尾，**用户已经问完了**。
3. `<|im_start|>assistant\n`：**只有开头，没有结尾**——后面空着的位置，就是留给模型接着往下写的。

等后面代码执行到 `generate_samples()` 里的 `model.generate(...)` 时，模型做的事情本质上就是**接着这一行做文本续写**：

```text
（Prompt 停在这里）
<|im_start|>assistant
                    ↓ 模型从这里开始一个词一个词往后吐
1+1等于2。<|im_end|>
```

等模型自己吐出 `<|im_end|>`（在 Qwen2.5 里这正是 `eos_token_id`），就代表**助手这一轮也说完了**，生成结束。

如果当初传的是 `add_generation_prompt=False`，最后那句 `<|im_start|>assistant\n` 就不会加上；这种通常只在**已经把标准答案也放进 `content` 里做监督微调（SFT）**时才会用，用来让模型生成回答时，就必须像你代码里这样设为 `True`。

## 第 9 轮 · 提问 · 2026-12-22 18:42:42

prompts_dataloader = DataLoader(prompts_dataset, batch_size=rollout_batch_size, shuffle=True) 讲讲函数经过这里都干了什么

### 回答 · gemini-4-hydrogen · 2026-12-22 18:42:42 → 2026-12-22 18:43:07

这行代码可以分成**两个阶段**来看：**执行到这一行时**，以及**后面 `train()` 真正循环遍历它时**。

很多人容易误以为“执行到 `DataLoader(...)` 这一行就已经把数据打乱并分好批了”，其实不是——**这一行只是在组装“取数流水线”，此时一条数据都还没有读。**

---

### 一、程序经过 `DataLoader(...)` 这一行时，干了什么？

```python
prompts_dataloader = DataLoader(
    prompts_dataset,
    batch_size=rollout_batch_size,  # 8
    shuffle=True
)
```

此时 PyTorch 在内部只做了“登记配置”的工作，主要是把 4 个零件装好：

1. **绑定数据源（`prompts_dataset`）**
   记住要从哪个数据集拿数据，此时**不会**调用 `PromptDataset.__getitem__()`。
2. **因为 `shuffle=True`，创建一个随机采样器（`RandomSampler`）**
   如果是 `shuffle=False`，它会用顺序采样器（`0, 1, 2, ...`）；设为 `True` 后，它就知道以后每次遍历都要先把索引打乱。
3. **套上一层分批采样器（`BatchSampler`）**
   记住 `batch_size = 8`，负责以后把打乱后的索引按每 8 个切一组。
4. **挂上默认的打包函数（`default_collate`）**
   负责把按索引取出来的 8 条单条数据，拼成一个批次交给你。

到这一行结束时，`prompts_dataloader` 只是一个准备就绪的“取数器对象”，`prompt_list` 里的字符串一条都还没开始拿。

---

### 二、真正干活：进入 `train()` 里的 `for rand_prompts in prompts_dataloader:` 时

等程序进入 `train()`，每跑到一个 `episode`，走到这句循环时，上面装好的流水线才会真正转起来，顺序如下：

1. **问数据集一共有多少条数据**
   调用 `prompts_dataset.__len__()`，拿到长度 `8`。
2. **打乱索引顺序**
   `RandomSampler` 生成 `0 ~ 7` 的一个随机排列，例如：
   `[3, 0, 7, 1, 5, 2, 6, 4]`
3. **按 `batch_size = 8` 切分索引**
   `BatchSampler` 从排列里一次切 8 个索引。因为总共就 8 条数据，所以**一次就全切完了**，整个 `episode` 只有 **1 个 batch**。
4. **按打乱后的索引逐条取提示词**
   依次调用 8 次 `prompts_dataset.__getitem__(index)`，把 `self.final_prompts` 里对应的 8 个**已经套好对话模板的字符串**取出来：
   ```python
   [
       self.final_prompts[3],
       self.final_prompts[0],
       self.final_prompts[7],
       ...
       self.final_prompts[4],
   ]
   ```
5. **通过默认 `collate_fn` 打包**
   如果取出的是 Tensor，PyTorch 会自动 `torch.stack` 拼成二维张量；但这里取出的是 **Python 字符串**，默认 `collate_fn` 看到元素是字符串，就会原样保留为一个长度为 8 的字符串列表。
6. **赋值给 `rand_prompts`**
   现在 `rand_prompts` 就是包含 8 条模板化提示词的 `list[str]`，随后立刻被传给 `generate_samples(rand_prompts, ...)` 去复制并生成回答。

等进入下一个 `episode`（一共 3 个 episode）时，循环重新开始，**第 2 步会重新生成一组新的随机排列**。

---

### 三、结合你当前代码里的一个实际效果

你现在的配置是：

- 数据集总长度：`len(prompts_dataset) = 8`
- 批次大小：`rollout_batch_size = 8`

所以有两件需要注意的事：

1. **每个 `episode` 里，`for rand_prompts in prompts_dataloader:` 只会循环 1 次**，不会像大数据集那样分很多批跑。
2. **`shuffle=True` 当前只改变这 8 条提示词的排列顺序，不改变批内包含的内容**（反正这一批就把 8 条全拿走了）。只有当你以后把数据集扩大到大于 8 条（比如 100 条），`shuffle=True` 才会真正决定“这一批抽到了哪 8 条”。

## 第 10 轮 · 提问 · 2026-12-22 21:34:41

buffer = ExperienceBuffer(limit=100) 讲讲经验池怎么做的

### 回答 · gemini-4-hydrogen · 2026-12-22 21:34:41 → 2026-12-22 21:35:11

`ExperienceBuffer`（经验池）在这份代码里做的事情，一句话概括就是：

> **用“一个 Python 列表 + 几个魔术方法”，把生成的 `Experience` 对象暂存成字典，再伪装成 PyTorch 数据集交给 `DataLoader` 去打乱和分批。**

它可以分成 **5 个部分** 来看：

---

### 1. 初始化：到底存了个啥？

```python
def __init__(self, limit):
    self.limit = limit   # 100
    self.buffer = []
```

它里面没有用复杂的数据结构，底层就是一个普通的 Python 列表 `self.buffer`，`limit=100` 表示**最多只留 100 条经验项**。

---

### 2. 存入经验：`append(experiences)` 干了三件事

```python
def append(self, experiences):
    batch = [{} for _ in range(len(experiences))]
    keys = (
        "seqs", "action_log_probs", "values", "returns",
        "advantages", "attention_mask", "action_mask", "num_actions"
    )
    for key in keys:
        for i, experience in enumerate(experiences):
            value = getattr(experience, key)
            batch[i][key] = value

    self.buffer.extend(batch)
    if len(self.buffer) >= self.limit:
        self.buffer = self.buffer[len(self.buffer)-self.limit:]
```

这里有三个关键点：

1. **把 `Experience` 对象拆成字典，并扔掉训练用不到的字段**
   `Experience` 原先有 12 个字段，但 `train_step()` 不需要 `reward`、`kl`、`response_length`、`total_length`，所以 `append` 只挑了上面那 8 个训练必需字段，转成字典放进列表。

2. **注意粒度：存进去的“1 项”其实是 2 条序列（不是 1 条）**
   按你当前配置：
   - 8 条 prompt × 每条 2 个回答 = 16 条序列
   - 按 `micro_rollout_batch_size = 2` 生成，得到 **8 个 `Experience`**
   - 每个 `Experience` 里的张量形状都是 `[2, ...]`（比如 `seqs` 是 `[2, 306]`）

   `append` 没有把这 `[2, 306]` 拆成两条 `[1, 306]`，而是**原封不动作为一个字典**放进 `self.buffer`。所以 `buffer.append(experiences)` 执行完后：
   ```text
   self.buffer = [
       {"seqs": Tensor[2, 306], "advantages": Tensor[2, 50], ...},  # 第 0 项（含2条序列）
       {"seqs": Tensor[2, 306], "advantages": Tensor[2, 50], ...},  # 第 1 项（含2条序列）
       ...
       {"seqs": Tensor[2, 306], "advantages": Tensor[2, 50], ...},  # 第 7 项（含2条序列）
   ]
   ```
   此时 `len(buffer) == 8`，对应一共 `8 × 2 = 16` 条回答序列。

3. **超出 `limit=100` 时：滑动窗口丢掉最老的**
   ```python
   if len(self.buffer) >= self.limit:
       self.buffer = self.buffer[len(self.buffer)-self.limit:]
   ```
   比如存到第 105 项时，`[105 - 100:]` 就是 `[5:]`，把最前面 5 个老经验裁掉，只保留最新的 100 项。

---

### 3. 取出训练：为什么能直接塞进 PyTorch 的 `DataLoader`？

看 `train()` 里的写法：
```python
dataloader = DataLoader(buffer, batch_size=micro_train_batch_size, shuffle=True, collate_fn=collate_fn)
```

你可能注意到 `ExperienceBuffer` **并没有继承 `Dataset`**，但它依然能传给 `DataLoader`，原因就在这两个方法：

```python
def __len__(self):
    return len(self.buffer)

def __getitem__(self, index):
    return self.buffer[index]
```

在 PyTorch 里，`DataLoader` 只关心一件事：你这个对象能不能用 `len(buffer)` 查总数、用 `buffer[index]` 按下标取单条数据。只要实现了这两个方法，它就会把 `buffer` 当成数据集，在每个 `epoch` 里：

1. 随机打乱 `0 ~ 7` 的下标；
2. 每次取 `batch_size = 2` 个字典，比如 `[buffer[5], buffer[1]]`；
3. 交给 `collate_fn` 把两个 `[2, ...]` 沿第 0 维 `torch.cat` 拼成 `[4, ...]`，打包成 `BufferItem` 送进 `train_step()`。

顺便一提：类里面还写了一个 `get_batches(self, batch_size)`，这是手写随机采样用的备用方法，**你的代码里其实没有调用它**，而是选择交给了 `DataLoader`。

---

### 4. 用完清空：`buffer.clear()` 为什么一定要清？

```python
for epoch in range(max_epochs):
    for experience in dataloader:
        train_step(experience, steps)
        steps += 1

buffer.clear()  # self.buffer = []
```

这和 **PPO 算法的性质** 有关：

- **DQN** 之类的 Off-Policy 算法可以建一个很大的经验池，把很久以前的数据也留着反复学。
- **PPO** 是偏 On-Policy 的算法：策略模型（Actor）更新过 5 轮之后，现在的模型和以前生成那些回答时的旧模型已经差得比较远了（`ratio` 很容易越界裁剪掉，旧 `advantages` 和 `values` 也会过时）。

所以每一批 prompt 生成的经验，在复用 `max_epochs = 5` 轮之后，就必须 `clear()` 扔掉，下一轮用**更新后的新 Actor** 重新生成新经验。

---

### 5. 你代码里一个很有意思的现状

因为每一批只往里放 `8` 项，跑完 5 个 epoch 就立刻 `buffer.clear()` 清零了，所以你当前代码运行全程中：

- `len(buffer)` 最大只会到 **8**，**永远不会触发 `limit=100` 的截断逻辑**。
- `limit=100` 主要是为了防止你以后把 `rollout_batch_size` 调得很大（或者改成跨批次保留一部分经验）时把内存撑爆而留的“安全上限”。

## 第 11 轮 · 提问 · 2026-12-22 21:35:38

可以画动图 通俗的讲解么 不要光是把文字机械的变成动图 而是要加以理解的画出来

### 回答 · gemini-4-hydrogen · 2026-12-22 21:35:38 → 2026-12-22 21:40:26 · error

### 回答 · gemini-4-hydrogen · 2026-12-22 21:44:12 → 2026-12-22 21:45:56

我画了一张可动、可切场景的**“货架与工作台”原理动图**：用**“过滤装盒 → 100 格滑动货架 → 洗牌双盒拼接 → 学完整架清空”**来直观演示经验池到底在干什么。

把这个动图想象成**“做错题本 → 刷题 → 撕掉旧题本”**的过程，就很容易理解 `ExperienceBuffer` 里的每个设计为什么这么写：

1. **为什么存进货架前要先“过滤成 8 个字段”（第 1 幕）？**
   `Experience` 原来有 12 个字段，但 `reward`、`kl` 只是为了在进货架前算出 `advantages` 和 `returns`。真正做梯度更新的 `train_step()` 根本用不上它们，所以 `append()` 会先瘦身，只把训练需要的 8 个字段装成字典放进 `self.buffer`。

2. **为什么 1 格货架里叠了 2 条横条（第 2 幕）？**
   货架一共有 8 格（`len(buffer) == 8`），但**每格存的不是 1 条句子**，而是一整份 `micro_rollout_batch_size = 2` 的结果。这也解释了为什么在“第 4 幕”里，每次随机抽 2 格去 `torch.cat` 拼起来，真正送进模型训练的是 **4 条完整回答**。

3. **为什么货架上限是 100，但平时只用到 8 格（第 3 幕）？**
   代码留了 `if len(self.buffer) >= self.limit:` 这个“挤出最老槽位”的护栏，防止一次塞入太多经验爆内存。不过在你现在的参数里，刚存满 8 格、学完 5 轮就会立刻清空，所以 100 这个上限只是兜底安全阀。

4. **为什么刚学完 5 轮就要把整架经验清零（第 5 幕）？**
   这批经验里的旧概率 `action_log_probs` 和价值 `values`，都是用**旧版本模型 `θ₀`** 算出来的。经过 5 轮 × 4 批 = 20 次更新后，Actor 已经变成新版本 **`θ₂₀`**，旧数据给出的方向不再准确，所以必须调用 `buffer.clear()` 全部倒掉，下一轮再重新生成。

你可以点顶部的 **5 个标签**直接跳转到想看的那一幕，或用 **暂停 / 1×** 慢放观察盒子的移动路径。

本轮生成的交互图：

- [experience_buffer_intuition_animation](widgets/06_experience_buffer_intuition_animation.html)

## 第 12 轮 · 提问 · 2026-12-22 21:47:07

再优化一下 文字讲解和图片生成

### 回答 · gemini-4-hydrogen · 2026-12-22 21:47:07 → 2026-12-22 21:59:57 · aborted

### 回答 · kimi-k3.1-pro · 2026-12-22 22:00:00 → 2026-12-22 22:05:41

我把它重新整理成一条更容易理解的主线：**经验池不是长期仓库，而是 PPO 的“临时练习桌”**。新版会用“16 份回答 → 装订成 8 盒 → 抽 2 盒拼成 4 条 → 学 5 轮后整桌清空”的实物变化来讲，文字只解释为什么。

理解这份经验池，最重要的是分清图中的三个单位：**回答纸、经验盒、训练批次**。

| 图中的单位 | 对应代码 | 当前数量 |
|---|---|---:|
| 一份回答纸 | 一条完整生成序列 | 16 条 |
| 一个经验盒 | 一个 `Experience` 转成的字典 | 8 盒 |
| 一个训练批次 | 两个经验盒拼接后的 `BufferItem` | 4 条序列 |

### 一批经验的完整生命历程

1. **生成并装盒**  
   8 条提示词各生成 2 条回答，共 16 条。由于每次推理处理 2 条，所以这 16 条回答被两两封装，形成 8 个 `Experience`。  
   因此，`len(buffer)=8` 表示 **8 盒**，不是 8 条回答。

2. **入池前筛选字段**  
   `append()` 把每个 `Experience` 转成字典，只保留训练需要的 8 个字段。  
   `reward` 和 `kl` 并不是“没用”，而是它们已经完成了计算奖励、优势和回报的任务；后续 `train_step()` 不再直接使用，所以不必继续保存。

3. **随机取盒并拼批**  
   `shuffle=True` 改变的是**取盒顺序**，不会修改盒内数据。每轮 8 盒都会被取到一次，只是顺序不同。  
   每次取 2 盒，每盒有 2 条序列，`collate_fn` 使用 `torch.cat(dim=0)` 拼接：
   \[
   [2,306]+[2,306]\rightarrow[4,306]
   \]
   所以每个 epoch 有 `8÷2=4` 批，训练 5 个 epoch，总共执行 `4×5=20` 次 `train_step()`。

4. **训练结束后清空**  
   盒中的 `old_logp`、`values`、`advantages` 都是按生成数据时的旧模型计算的。模型完成 20 次更新后，这些记录仍然属于旧版本，因此这份代码选择清空经验池，再用新模型生成下一批，而不是无限复用。

### 还有两个代码层面的关键点

- `DataLoader` 能直接读取 `buffer`，是因为它实现了：
  - `__len__()`：告诉 DataLoader 有多少盒；
  - `__getitem__(index)`：允许 DataLoader 按编号取盒。  
  所以它即使不继承 `Dataset`，也能被当作可索引数据集使用。

- `limit=100` 限制的是**经验盒数量**，且当前每批只有 8 盒、学完立即清空，因此不会触发淘汰。类里的 `get_batches()` 则没有被这份训练流程调用，实际取样由 `DataLoader` 完成。

图中的 `θ₀`、`θ₂₀` 是为了帮助理解而使用的“模型版本号”，并不是代码里真实存在的变量。

本轮生成的交互图：

- [experience_buffer_visual_story_v2](widgets/07_experience_buffer_visual_story_v2.html)

## 第 13 轮 · 提问 · 2026-12-22 22:08:34

假设我是一个什么都不知道的小白经验池从0开始

### 回答 · kimi-k3.1-pro · 2026-12-22 22:08:34 → 2026-12-22 22:09:56

可以。先把 **PPO、Tensor、DataLoader** 这些名词全部放一边，只把经验池想象成一个**临时放置练习卷的托盘**。

## 一、为什么需要这个“托盘”？

假设你在训练一个 AI 学生：

1. 学生回答一道题。
2. 老师给答案打分。
3. 把“题目、答案、得分”等信息记录下来。
4. 学生不能只看一遍就扔掉，要拿出来复习几次。
5. 复习完后，这些旧记录不再使用，换一批新题继续练习。

那个**暂时存放练习记录、供学生反复复习的托盘**，就是经验池。

在这份代码里就是：

```python
buffer = ExperienceBuffer(limit=100)
```

刚执行完时，它只是一个空托盘：

```python
buffer.limit = 100   # 最多保留 100 个经验盒
buffer.buffer = []   # 现在里面什么都没有
```

所以 `len(buffer)` 一开始是 `0`。

---

## 二、一份“经验”是怎么产生的？

经验池自己**不会生成回答，也不会给回答打分**。这些工作在它之前就已经完成了。

假设用户问：

> 请问 1+1 等于多少？

程序先执行 `generate_samples()`，让 Actor 生成回答：

> 1+1 等于 2。

然后执行 `generate_experiences()`，补充训练时需要的信息：

- 当时模型为什么选择这些字；
- 奖励模型给了多少分；
- 这个回答比预期好多少；
- Critic 接下来应该学习什么目标。

这些信息打包起来，就叫一个 `Experience`。

可以先把一个经验盒想象成：

```text
经验盒
├── 题目和模型回答
├── 哪些位置是有效内容
├── 哪些位置是新生成的回答
├── 旧模型选择答案时的概率
├── 旧 Critic 的价值预测
├── 优势
├── 价值学习目标
└── 回答区域长度
```

---

## 三、`append()` 就是把经验盒放上托盘

程序调用：

```python
buffer.append(experiences)
```

这里的 `append()` 是 `ExperienceBuffer` 自己写的“入库方法”，主要做两件事。

### 1. 只保留训练需要的 8 个字段

| 字段 | 小白版解释 |
|---|---|
| `seqs` | 题目和回答转换成的数字序列 |
| `attention_mask` | 哪些位置有真实内容，哪些只是补齐 |
| `action_mask` | 哪些位置是模型新生成的有效回答 |
| `action_log_probs` | 旧模型当时选择这些回答 token 的概率记录 |
| `values` | 旧 Critic 当时对每个位置的价值预测 |
| `advantages` | 这个动作比原先预期好多少 |
| `returns` | Critic 接下来要学习的价值目标 |
| `num_actions` | 回答动作区域保留了多少个位置 |

原来的 `reward`、`kl` 等字段，已经参与过前面计算，后面的 `train_step()` 不再直接使用，所以不用继续放进训练盒。

### 2. 把经验盒逐个放进列表

入库后，可以简单想象成：

```python
self.buffer = [
    {"seqs": ..., "advantages": ..., "returns": ...},
    {"seqs": ..., "advantages": ..., "returns": ...},
    {"seqs": ..., "advantages": ..., "returns": ...}
]
```

注意：这里存的是**数据记录**，不是新的模型，也不会因为放进经验池就让 AI 自动变聪明。

---

## 四、为什么当前只有 8 盒，却有 16 条回答？

这是这份代码最容易看混的地方。

当前配置是：

- 8 条提示词；
- 每条生成 2 个回答；
- 所以一共有 `8 × 2 = 16` 条回答；
- 生成时每 2 条回答一起处理。

于是：

```text
回答 1、回答 2   → 经验盒 0
回答 3、回答 4   → 经验盒 1
回答 5、回答 6   → 经验盒 2
……
回答 15、回答 16 → 经验盒 7
```

因此：

```python
len(buffer) == 8
```

表示 **8 个经验盒**，但里面实际装着 **16 条回答**。

“每盒两条”只是这份代码当前的打包方式，并不是所有经验池都必须这样设计。

---

## 五、训练时怎样从经验池拿数据？

`ExperienceBuffer` 提供了两个很简单的方法：

```python
def __len__(self):
    return len(self.buffer)

def __getitem__(self, index):
    return self.buffer[index]
```

它们分别回答两个问题：

- `__len__()`：托盘里现在有多少盒？
- `__getitem__(index)`：请把指定编号的盒子给我。

例如：

```python
len(buffer)   # 8：一共有 8 盒
buffer[0]     # 取第 0 盒
buffer[7]     # 取第 7 盒
```

有了这两个方法，`DataLoader` 就能直接使用经验池，不需要知道它内部到底是怎么实现的。

---

## 六、为什么每次取 2 盒，训练时却变成 4 条回答？

`DataLoader` 每次随机取 2 个经验盒：

```text
取出经验盒 5：里面有 2 条回答
取出经验盒 1：里面也有 2 条回答
```

然后 `collate_fn` 把它们拼在一起：

```text
2 条回答 + 2 条回答 = 4 条训练回答
```

对应张量形状就是：

```text
[2, 306] + [2, 306]
        ↓ torch.cat
      [4, 306]
```

这里的 `306` 可以先理解为：每条序列统一保留了 306 个 token 位置。

所以：

- DataLoader 的 `batch_size=2`：指每次取 **2 个经验盒**；
- 实际模型看到的 batch size：是 **4 条回答序列**。

---

## 七、8 盒经验是怎样被学习的？

每个 epoch 会把 8 盒全部取完，只是顺序随机：

```text
第 1 批：取 2 盒 → 4 条回答 → 训练一次
第 2 批：取 2 盒 → 4 条回答 → 训练一次
第 3 批：取 2 盒 → 4 条回答 → 训练一次
第 4 批：取 2 盒 → 4 条回答 → 训练一次
```

所以：

```text
一个 epoch = 4 次 train_step
```

这份代码会把同一批经验复习 5 轮：

```text
5 个 epoch × 每轮 4 批 = 20 次 train_step
```

也就是 Actor 和 Critic 分别更新 20 次。

---

## 八、为什么复习完还要 `buffer.clear()`？

因为经验盒里保存的是**旧模型当时的情况**：

- 旧模型当时选择了什么回答；
- 旧模型当时对回答有多大把握；
- 旧 Critic 当时的价值预测；
- 根据当时情况计算出的优势。

经过 20 次更新后，模型已经变了。继续无限使用这些旧记录，就像学生已经换了解题方法，却还一直按照很久以前的自我评价复习。

所以这份代码学完 5 轮后执行：

```python
buffer.clear()
```

效果就是：

```python
self.buffer = []
len(buffer) == 0
```

然后用更新后的模型生成下一批新回答，再重复上面的过程。

---

## 九、`limit=100` 是做什么的？

它是托盘的容量护栏：

- 最多保留 100 个经验盒；
- 超过时，丢掉最老的，保留最新的 100 个；
- 这里的 100 仍然指**盒数**，不是回答条数。

不过当前每次只放 8 盒，学完就清空，所以实际上根本到不了 100。

## 最后用一句话记住

**经验池只负责“临时保存训练记录，并让 DataLoader 能按编号取记录”；真正让模型变聪明的是后面的损失计算、反向传播和参数更新。**

## 第 14 轮 · 提问 · 2026-12-22 22:10:41

可以。先把 **PPO、Tensor、DataLoader** 这些名词全部放一边，只把经验池想象成一个**临时放置练习卷的托盘**。

## 一、为什么需要这个“托盘”？

假设你在训练一个 AI 学生：

1. 学生回答一道题。
2. 老师给答案打分。
3. 把“题目、答案、得分”等信息记录下来。
4. 学生不能只看一遍就扔掉，要拿出来复习几次。
5. 复习完后，这些旧记录不再使用，换一批新题继续练习。

那个**暂时存放练习记录、供学生反复复习的托盘**，就是经验池。

在这份代码里就是：

```python
buffer = ExperienceBuffer(limit=100)
```

刚执行完时，它只是一个空托盘：

```python
buffer.limit = 100   # 最多保留 100 个经验盒
buffer.buffer = []   # 现在里面什么都没有
```

所以 `len(buffer)` 一开始是 `0`。

---

## 二、一份“经验”是怎么产生的？

经验池自己**不会生成回答，也不会给回答打分**。这些工作在它之前就已经完成了。

假设用户问：

> 请问 1+1 等于多少？

程序先执行 `generate_samples()`，让 Actor 生成回答：

> 1+1 等于 2。

然后执行 `generate_experiences()`，补充训练时需要的信息：

- 当时模型为什么选择这些字；
- 奖励模型给了多少分；
- 这个回答比预期好多少；
- Critic 接下来应该学习什么目标。

这些信息打包起来，就叫一个 `Experience`。

可以先把一个经验盒想象成：

```text
经验盒
├── 题目和模型回答
├── 哪些位置是有效内容
├── 哪些位置是新生成的回答
├── 旧模型选择答案时的概率
├── 旧 Critic 的价值预测
├── 优势
├── 价值学习目标
└── 回答区域长度
```

---

## 三、`append()` 就是把经验盒放上托盘

程序调用：

```python
buffer.append(experiences)
```

这里的 `append()` 是 `ExperienceBuffer` 自己写的“入库方法”，主要做两件事。

### 1. 只保留训练需要的 8 个字段

| 字段 | 小白版解释 |
|---|---|
| `seqs` | 题目和回答转换成的数字序列 |
| `attention_mask` | 哪些位置有真实内容，哪些只是补齐 |
| `action_mask` | 哪些位置是模型新生成的有效回答 |
| `action_log_probs` | 旧模型当时选择这些回答 token 的概率记录 |
| `values` | 旧 Critic 当时对每个位置的价值预测 |
| `advantages` | 这个动作比原先预期好多少 |
| `returns` | Critic 接下来要学习的价值目标 |
| `num_actions` | 回答动作区域保留了多少个位置 |

原来的 `reward`、`kl` 等字段，已经参与过前面计算，后面的 `train_step()` 不再直接使用，所以不用继续放进训练盒。

### 2. 把经验盒逐个放进列表

入库后，可以简单想象成：

```python
self.buffer = [
    {"seqs": ..., "advantages": ..., "returns": ...},
    {"seqs": ..., "advantages": ..., "returns": ...},
    {"seqs": ..., "advantages": ..., "returns": ...}
]
```

注意：这里存的是**数据记录**，不是新的模型，也不会因为放进经验池就让 AI 自动变聪明。

---

## 四、为什么当前只有 8 盒，却有 16 条回答？

这是这份代码最容易看混的地方。

当前配置是：

- 8 条提示词；
- 每条生成 2 个回答；
- 所以一共有 `8 × 2 = 16` 条回答；
- 生成时每 2 条回答一起处理。

于是：

```text
回答 1、回答 2   → 经验盒 0
回答 3、回答 4   → 经验盒 1
回答 5、回答 6   → 经验盒 2
……
回答 15、回答 16 → 经验盒 7
```

因此：

```python
len(buffer) == 8
```

表示 **8 个经验盒**，但里面实际装着 **16 条回答**。

“每盒两条”只是这份代码当前的打包方式，并不是所有经验池都必须这样设计。

---

## 五、训练时怎样从经验池拿数据？

`ExperienceBuffer` 提供了两个很简单的方法：

```python
def __len__(self):
    return len(self.buffer)

def __getitem__(self, index):
    return self.buffer[index]
```

它们分别回答两个问题：

- `__len__()`：托盘里现在有多少盒？
- `__getitem__(index)`：请把指定编号的盒子给我。

例如：

```python
len(buffer)   # 8：一共有 8 盒
buffer[0]     # 取第 0 盒
buffer[7]     # 取第 7 盒
```

有了这两个方法，`DataLoader` 就能直接使用经验池，不需要知道它内部到底是怎么实现的。

---

## 六、为什么每次取 2 盒，训练时却变成 4 条回答？

`DataLoader` 每次随机取 2 个经验盒：

```text
取出经验盒 5：里面有 2 条回答
取出经验盒 1：里面也有 2 条回答
```

然后 `collate_fn` 把它们拼在一起：

```text
2 条回答 + 2 条回答 = 4 条训练回答
```

对应张量形状就是：

```text
[2, 306] + [2, 306]
        ↓ torch.cat
      [4, 306]
```

这里的 `306` 可以先理解为：每条序列统一保留了 306 个 token 位置。

所以：

- DataLoader 的 `batch_size=2`：指每次取 **2 个经验盒**；
- 实际模型看到的 batch size：是 **4 条回答序列**。

---

## 七、8 盒经验是怎样被学习的？

每个 epoch 会把 8 盒全部取完，只是顺序随机：

```text
第 1 批：取 2 盒 → 4 条回答 → 训练一次
第 2 批：取 2 盒 → 4 条回答 → 训练一次
第 3 批：取 2 盒 → 4 条回答 → 训练一次
第 4 批：取 2 盒 → 4 条回答 → 训练一次
```

所以：

```text
一个 epoch = 4 次 train_step
```

这份代码会把同一批经验复习 5 轮：

```text
5 个 epoch × 每轮 4 批 = 20 次 train_step
```

也就是 Actor 和 Critic 分别更新 20 次。

---

## 八、为什么复习完还要 `buffer.clear()`？

因为经验盒里保存的是**旧模型当时的情况**：

- 旧模型当时选择了什么回答；
- 旧模型当时对回答有多大把握；
- 旧 Critic 当时的价值预测；
- 根据当时情况计算出的优势。

经过 20 次更新后，模型已经变了。继续无限使用这些旧记录，就像学生已经换了解题方法，却还一直按照很久以前的自我评价复习。

所以这份代码学完 5 轮后执行：

```python
buffer.clear()
```

效果就是：

```python
self.buffer = []
len(buffer) == 0
```

然后用更新后的模型生成下一批新回答，再重复上面的过程。

---

## 九、`limit=100` 是做什么的？

它是托盘的容量护栏：

- 最多保留 100 个经验盒；
- 超过时，丢掉最老的，保留最新的 100 个；
- 这里的 100 仍然指**盒数**，不是回答条数。

不过当前每次只放 8 盒，学完就清空，所以实际上根本到不了 100。

## 最后用一句话记住

**经验池只负责“临时保存训练记录，并让 DataLoader 能按编号取记录”；真正让模型变聪明的是后面的损失计算、反向传播和参数更新。**  把你的例子画图讲解

### 回答 · kimi-k3.1-pro · 2026-12-22 22:10:41 → 2026-12-22 22:13:39

可以。这次先完全不看代码，只跟着一份“练习卷”走：**学生做题并记录 → 练习卷入盘 → 随机取出复习 → 复习完清空换一批**。

看图时，只要记住这三点，就不会再把经验池和模型训练混在一起：

1. **经验是练习记录，不是模型本身**  
   学生做题、老师评分，先形成记录；托盘只负责保管记录，不会自己学习。

2. **`len(buffer)` 数的是“盒数”**  
   当前是 **16 份回答，2 份装一盒，所以 `len(buffer)=8`**。每次取 2 盒，就有 4 份回答用于训练。

3. **清空经验，不会清空学习成果**  
   `buffer.clear()` 删除的是托盘里的旧练习记录，**不会删除 Actor、Critic 已经更新好的参数**。

还有一个容易误解的地方：

> **20 次训练并不是使用 20 份不同的新练习。**  
> 而是同一批 16 份回答，每次取 4 份、每轮取 4 批，再重复复习 5 轮，所以一共训练 `4 × 5 = 20` 次。

本轮生成的交互图：

- [experience_buffer_tray_beginner_story](widgets/08_experience_buffer_tray_beginner_story.html)

## 第 15 轮 · 提问 · 2026-12-22 22:23:21

from transformers import AutoModelForCausalLM, AutoModel, AutoModelForSequenceClassification, AutoTokenizer
from dataclasses import dataclass
from pathlib import Path
from typing import Optional, Union, Tuple
import random
import torch
import torch.nn.functional as F
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from torch.utils.tensorboard import SummaryWriter

# 构建dataset
class PromptDataset(Dataset):
    def __init__(self, prompts, tokenizer, apply_chat_template=False):
        self.prompts = prompts
        self.tokenizer = tokenizer
        
        self.final_prompts = []
        
        for prompt in prompts:
            if apply_chat_template:
                content = [{"role": "user", "content": prompt}]
                prompt = self.tokenizer.apply_chat_template(content, tokenize=False, add_generation_prompt=True)
            else:
                prompt = self.tokenizer.bos_token + prompt
                
            self.final_prompts.append(prompt)
        
        
    def __len__(self):
        return len(self.prompts)
    
    def __getitem__(self, index):
        return self.final_prompts[index]

# 价值（评论家）模型，用于预测每一步（生成token）的动作产生的收益，使用演员模型进行初始化，并外加一个回归头，输出shape为：(batch_size, seq_len， 1)
class Critic(nn.Module):
    def __init__(self, base_model):
        super().__init__()
        self.base_model = base_model
        self.base_model.eval()
        self.value_head = nn.Linear(base_model.config.hidden_size, 1)
        
    def forward(self, input_ids, attention_mask, num_actions):
        
        
        hidden_state = self.base_model(input_ids, attention_mask=attention_mask).last_hidden_state
        value_model_output = self.value_head(hidden_state.to(self.value_head.weight.dtype))
        values = value_model_output.squeeze(-1)[:, :-1][:, -num_actions:]
        return values



def compute_policy_loss(log_probs, old_log_probs, advantages, action_mask=None, clip_eps=0.2):
    ratio = (log_probs - old_log_probs).exp()
    surr1 = ratio * advantages
    surr2 = ratio.clamp(1.0 - clip_eps, 1.0 + clip_eps) * advantages
    loss = -torch.min(surr1, surr2)
    if action_mask is None:
        return loss.mean(-1).mean()
    return ((loss * action_mask).sum(-1) / action_mask.sum(-1)).mean()


def compute_value_loss(values, old_values, returns, action_mask=None, clip_eps: float = None):
    if clip_eps is not None:
        values_clipped = old_values + (values - old_values).clamp(-clip_eps, clip_eps)
        surr1 = (values_clipped - returns) ** 2
        surr2 = (values - returns) ** 2
        loss = torch.max(surr1, surr2)
    else:
        loss = (values - returns) ** 2
        
    if action_mask is None:
        return loss.mean(-1).mean()
    return ((loss * action_mask).sum(-1) / action_mask.sum(-1)).mean()


class ExperienceBuffer:
    def __init__(self, limit):
        self.limit = limit
        self.buffer = []
    
    def append(self, experiences):
        batch = [{} for _ in range(len(experiences))]
        keys = (
        "seqs",
        "action_log_probs",
        "values",
        "returns",
        "advantages",
        "attention_mask",
        "action_mask",
        "num_actions"
    )
        for key in keys:
            for i, experience in enumerate(experiences):
                value = getattr(experience, key)
                batch[i][key] = value
          
        self.buffer.extend(batch)
        if len(self.buffer) >= self.limit:
            self.buffer = self.buffer[len(self.buffer)-self.limit:]
        
    def get_batches(self, batch_size):
        return random.sample(self.buffer, batch_size)
    
    def clear(self):
        self.buffer = []
        
    def __len__(self):
        return len(self.buffer)
    
    def __getitem__(self, index):
        return self.buffer[index]
    

@dataclass
class Samples:
    seqs: torch.Tensor
    attention_mask: Optional[torch.LongTensor]
    action_mask: Optional[torch.BoolTensor]
    num_actions: Union[int, torch.Tensor]
    packed_seq_lens: Optional[torch.Tensor]
    response_length: torch.Tensor
    total_length: torch.Tensor

@dataclass
class Experience:

    seqs: torch.Tensor
    action_log_probs: torch.Tensor
    values: torch.Tensor
    returns: Optional[torch.Tensor]
    advantages: Optional[torch.Tensor]
    attention_mask: Optional[torch.LongTensor]
    action_mask: Optional[torch.BoolTensor]
    reward: torch.Tensor
    response_length: torch.Tensor
    total_length: torch.Tensor
    num_actions: Union[int, torch.Tensor]
    kl: Optional[torch.Tensor] = None

def compute_approx_kl(
    log_probs: torch.Tensor,
    ref_log_probs: torch.Tensor,
    action_mask: Optional[torch.Tensor] = None,
):

    log_ratio = log_probs.float() - ref_log_probs.float()
    if action_mask is not None:
        log_ratio = log_ratio * action_mask

    return log_ratio

# A(t) = R(t) + gam*V(t+1) - V(t)
# gae:A(t) = R(t) + gam*V(t+1) - V(t) + gam*lam*A(t+1)
# 最后一个时刻的未来优势和未来收益为0：A(T+1) = 0, V(T+1) = 0,  则A(T) = R(T) - V(T), 得出A(T)
# A(T-1) = R(T-1) + gam*V(T) - V(T-1) + gam*lam*A(T) 知道A(T)可计算A(T-1) 依次类推
# returns(t) = A(t) + V(t) = = R(t) + gam * (V(t+1) + lam * A(t+1))
def get_advantages_and_returns(
        values: torch.Tensor,
        rewards: torch.Tensor,
        action_mask: torch.Tensor,
        gamma: float,
        lambd: float):
    
    lastgaelam = 0
    advantages_reversed = []
    response_length = rewards.size(1)
    
    if action_mask is not None:
        values = action_mask * values
        rewards = action_mask * rewards

    for t in reversed(range(response_length)):
        nextvalues = values[:, t + 1] if t < response_length - 1 else 0.0
        delta = rewards[:, t] + gamma * nextvalues - values[:, t]
        lastgaelam = delta + gamma * lambd * lastgaelam
        advantages_reversed.append(lastgaelam)
    advantages = torch.stack(advantages_reversed[::-1], dim=1)
    returns = advantages + values
    return advantages.detach(), returns

def generate_samples(prompts, model, max_length, max_new_tokens, n_samples_per_prompt, micro_rollout_batch_size):
    samples_list = []
    model.eval()
    all_prompts = sum([[prompt]*n_samples_per_prompt for prompt in prompts], [])
    for i in range(0, len(all_prompts), micro_rollout_batch_size):
        prompts = all_prompts[i:i+micro_rollout_batch_size]
        inputs = actor_tokenizer(prompts, padding='max_length', max_length=max_length, truncation=True, return_tensors='pt')
        input_ids = inputs['input_ids']
        seqs = model.generate(**inputs.to(device), 
                            max_new_tokens = max_new_tokens, 
                            eos_token_id = eos_token_id, 
                            pad_token_id = pad_token_id)
        if seqs.size(1) >= max_new_tokens + max_length:
            seqs = seqs[:, :max_new_tokens + max_length]
        else:
            seqs = torch.cat([seqs, torch.full((seqs.size(0), max_new_tokens + max_length - seqs.size(1)), fill_value=pad_token_id, device=seqs.device)], dim=1)
            
        attention_mask = (seqs.ne(pad_token_id)).to(dtype=torch.long)
        ans = seqs[:, input_ids.size(1):]
        action_mask = ans.ne(pad_token_id).to(dtype=torch.long)
       

        samples = Samples(
            seqs=seqs,
            attention_mask=attention_mask,
            action_mask=action_mask,
            num_actions=action_mask.size(1),
            packed_seq_lens=None,
            response_length=action_mask.float().sum(dim=-1),
            total_length=attention_mask.float().sum(dim=-1),
        )
        samples_list.append(samples)

    return samples_list


def compute_rewards(kl, r, action_mask, kl_ctl, clip_reward_value):

        kl_divergence_estimate = -kl_ctl * kl
        rewards = kl_divergence_estimate

        ends = action_mask.sum(1)
        
        if not isinstance(clip_reward_value, torch.Tensor):
            clip_reward_value = torch.tensor(clip_reward_value).to(r.device)
    
        reward_clip = torch.clamp(r, -clip_reward_value,
                                  clip_reward_value)
        batch_size = r.size(0)
        for j in range(batch_size):
            rewards[j, :ends[j]][-1] += reward_clip[j, 0]

        return rewards

def generate_experiences(samples_list):

    actor_model.eval()
    ref_model.eval()
    reward_model.eval()
    critic_model.eval()

    experiences = []
    
    for samples in samples_list:
        seqs = samples.seqs
        attention_mask = samples.attention_mask
        action_mask = samples.action_mask
        num_actions = samples.num_actions
        with torch.no_grad():
            # 计算策略模型输出token的概率
            output = actor_model(seqs, attention_mask=attention_mask)
            logits = output.logits
            log_probs = F.log_softmax(logits[:, :-1, :], dim=-1)
            log_probs_labels = log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            action_log_probs = log_probs_labels.squeeze(-1)[:, -num_actions:]
            #计算参考模型输出token的概率
            ref_output = ref_model(seqs, attention_mask=attention_mask)
            ref_logits = ref_output.logits
            ref_log_probs = F.log_softmax(ref_logits[:, :-1, :], dim=-1)
            ref_log_probs_labels = ref_log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            ref_action_log_probs = ref_log_probs_labels.squeeze(-1)[:, -num_actions:]
            # 计算价值
            value = critic_model.forward(seqs, attention_mask, num_actions).to(device)
            # 转换成文本
            seq_texts = actor_tokenizer.batch_decode(seqs, skip_special_tokens=True)
            # 计算奖励模型的奖励值
            reward_model_inputs = reward_tokenizer(seq_texts, return_tensors="pt", padding=True)
            r = reward_model(**reward_model_inputs.to(device)).logits # 奖励模型的输出，相当于生成最后一个token的奖励（结果奖励模型）
            # 计算kl散度
            kl = compute_approx_kl(
                    action_log_probs,
                    ref_action_log_probs,
                    action_mask=action_mask).to(device)
            # 计算实际奖励
            rewards = compute_rewards(kl, r, action_mask, kl_ctl=0.1, clip_reward_value=0.2)
            # 计算优势和回报
            advantages, returns = get_advantages_and_returns(value, rewards, action_mask, gamma=0.1, lambd=0.2)
        # actor_model.train()
        # critic_model.train()

        experiences.append(Experience(seqs,
                    action_log_probs.detach(),
                    value.detach(),
                    returns.detach(),
                    advantages.detach(),
                    attention_mask,
                    action_mask,
                    r.detach(),
                    samples.response_length,
                    samples.total_length,
                    num_actions,
                    kl.detach(),
        ))

    return experiences

@dataclass
class BufferItem:

    seqs: torch.Tensor
    action_log_probs: torch.Tensor
    values: torch.Tensor
    returns: torch.Tensor
    advantages: torch.Tensor
    attention_mask: torch.Tensor
    action_mask: torch.Tensor
    num_actions: Union[int, torch.Tensor]

def collate_fn(batch):

    seqs = []
    action_log_probs = []
    values = []
    returns = []
    advantages = []
    attention_mask = []
    action_mask = []
    
    for x in batch:
        seqs.append(x['seqs'])
        action_log_probs.append(x['action_log_probs'])
        values.append(x['values'])
        returns.append(x['returns'])
        advantages.append(x['advantages'])
        attention_mask.append(x['attention_mask'])
        action_mask.append(x['action_mask'])

    seqs = torch.cat(seqs, dim=0)
    action_log_probs = torch.cat(action_log_probs, dim=0)
    values = torch.cat(values, dim=0)
    returns = torch.cat(returns, dim=0)
    advantages = torch.cat(advantages, dim=0)
    attention_mask = torch.cat(attention_mask, dim=0)
    action_mask = torch.cat(action_mask, dim=0)
    
    return BufferItem(seqs, action_log_probs, values, returns, advantages, attention_mask, action_mask, action_mask.size(1))
    
def train_step(experience, steps):
    
    actor_model.train()
    optimizer_actor.zero_grad()

    
    sequences = experience.seqs
    old_action_log_probs = experience.action_log_probs
    advantages = experience.advantages
    num_actions = experience.num_actions
    attention_mask = experience.attention_mask
    action_mask = experience.action_mask
    old_values = experience.values
    returns = experience.returns
    
    logits = actor_model(
            sequences,
            attention_mask=attention_mask).logits
    
    log_probs = F.log_softmax(logits[:, :-1, :], dim=-1)
    log_probs_labels = log_probs.gather(dim=-1, index=sequences[:, 1:].unsqueeze(-1))
    action_log_probs = log_probs_labels.squeeze(-1)[:, -num_actions:]
  

    
    policy_loss = compute_policy_loss(action_log_probs, old_action_log_probs, advantages,action_mask=action_mask)
    policy_loss.backward()
    optimizer_actor.step()  
    writer.add_scalar("policy_loss", policy_loss.item(), steps)
    
    critic_model.train()
    optimizer_critic.zero_grad()
    values = critic_model.forward(sequences, attention_mask, num_actions)
    value_loss = compute_value_loss(values, old_values, returns, action_mask)
    value_loss.backward()
    optimizer_critic.step()
    writer.add_scalar("value_loss", value_loss.item(), steps)
    print(f"step: {steps}  policy_loss: {policy_loss.item():.4f}  value_loss: {value_loss.item():.4f}")
    

def train():
    # 初始化经验池
    buffer = ExperienceBuffer(limit=100)
    steps = 0
    for episode in range(episodes):
        for rand_prompts in prompts_dataloader:
            # 生成样本（获取模型推理结果）
            samples = generate_samples(rand_prompts, actor_model, max_length, max_new_tokens, n_samples_per_prompt, micro_rollout_batch_size)
            # 生成经验（获取优势、奖励、回报等）
            experiences = generate_experiences(samples)
            buffer.append(experiences)
            dataloader = DataLoader(buffer, batch_size=micro_train_batch_size, shuffle=True, collate_fn=collate_fn)
            torch.cuda.empty_cache()
            for epoch in range(max_epochs):
                for experience in dataloader:
                    train_step(experience, steps)
                    steps += 1
            
            buffer.clear()
        
            torch.cuda.empty_cache()
            

if __name__ == "__main__":
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    # 一共迭代多少轮
    episodes = 3
    # 生成一次经验，训练的轮数
    max_epochs = 5
    # 一次从提示词数据集中取多少条数据用于生成经验
    rollout_batch_size = 8
    # 一次取多少条数据生成经验（生成经验需要多个模型推理，对显存要求高）
    micro_rollout_batch_size = 2
    # 一个提示词生成多少个样本
    n_samples_per_prompt = 2
    # 生成的最大长度，相当于最大动作数，数值越大，模型探索的可能性越多
    max_new_tokens = 50
    # 最大长度
    max_length = 256
    # 实际训练的batch_size大小，一次取多少条数据用于更新参数
    micro_train_batch_size = 2
    # TensorFlow 2.18 在 Windows 中文路径下创建 TensorBoard 目录会失败
    log_dir = Path.home() / '.tensorboard' / 'ppo_from_scratch'
    log_dir.mkdir(parents=True, exist_ok=True)
    writer = SummaryWriter(str(log_dir))
    # 策略模型
    actor_model = AutoModelForCausalLM.from_pretrained('Qwen/Qwen2.5-0.5B-Instruct').to(device)
    # 参考模型
    ref_model = AutoModelForCausalLM.from_pretrained('Qwen/Qwen2.5-0.5B-Instruct').to(device)
    # 奖励模型
    reward_model = AutoModelForSequenceClassification.from_pretrained(
        'OpenAssistant/reward-model-deberta-v3-large-v2', use_safetensors=True
    ).to(device)
    actor_tokenizer = AutoTokenizer.from_pretrained('Qwen/Qwen2.5-0.5B-Instruct')
    reward_tokenizer = AutoTokenizer.from_pretrained('OpenAssistant/reward-model-deberta-v3-large-v2')
    # 价值模型
    critic_model = Critic(actor_model.base_model).to(device)
    
    # 初始化优化器
    optimizer_actor = torch.optim.Adam(actor_model.parameters(), lr=0.00005)
    optimizer_critic = torch.optim.Adam(critic_model.parameters(), lr=0.00005)
    
    # 填充方式为左填充
    actor_tokenizer.padding_side = 'left'
    eos_token_id = actor_tokenizer.eos_token_id
    pad_token_id = actor_tokenizer.pad_token_id
    prompt_list = [
        '请问1+1等于多少？',
        'PowerShell，如何知道BIOS中的虚拟化是否已禁用',
        '为什么人们喜欢在水族馆里游泳，而不是在游泳池里？',
        '你是一位营销专家。为Instagram reels写30个带有营销技巧的脚本。',
        '你是一位营销专家。为Instagram reels写30个带有营销技巧的脚本。',
        '你是一位营销专家。为Instagram reels写30个带有营销技巧的脚本。',
        '为什么所有的镜子都是矩形的？',
        '我们在受感染的植物根部可以找到哪一种，臭氧还是金子？'
    ]
    prompts_dataset = PromptDataset(prompt_list, actor_tokenizer, apply_chat_template=True)
    prompts_dataloader = DataLoader(prompts_dataset, batch_size=rollout_batch_size, shuffle=True)
   
    train()
    

 经验池部分帮我生成nano代码 能运行那种 并画图解释

### 回答 · kimi-k3.1-pro · 2026-12-22 22:23:21 → 2026-12-22 22:26:50

我会把经验池单独抽成一个**不加载模型、不计算奖励、只演示“装盒 → 入池 → 随机取盒 → 拼批 → 清空”**的可运行小程序；图也严格按照这份 nano 代码里的简化形状 `[2,6] → [4,6]` 来画。

下面是一份**独立可运行的 nano 版经验池**。它保留原代码的核心机制，但做了这些简化：

- 不下载或加载任何模型；
- 用假数据代替真实的 token、概率、价值和优势；
- 序列长度从 `306` 缩短为 `6`，动作长度从 `50` 缩短为 `3`；
- 训练过程只打印取批结果，不执行反向传播；
- 用 2 个 epoch 演示重复取数，改成 `5` 就和原代码的复用轮数一致。

将下面内容保存为 **`nano_experience_buffer.py`**：

```python title="nano_experience_buffer.py"
from dataclasses import dataclass
import random

import torch
from torch.utils.data import DataLoader


@dataclass
class Experience:
    # 入池后会保留的 8 个字段
    seqs: torch.Tensor
    action_log_probs: torch.Tensor
    values: torch.Tensor
    returns: torch.Tensor
    advantages: torch.Tensor
    attention_mask: torch.Tensor
    action_mask: torch.Tensor
    num_actions: int

    # 入池时会丢弃的 4 个字段
    reward: torch.Tensor
    response_length: torch.Tensor
    total_length: torch.Tensor
    kl: torch.Tensor


class ExperienceBuffer:
    KEYS = (
        "seqs",
        "action_log_probs",
        "values",
        "returns",
        "advantages",
        "attention_mask",
        "action_mask",
        "num_actions",
    )

    def __init__(self, limit):
        if limit <= 0:
            raise ValueError("limit 必须大于 0")

        self.limit = limit
        self.buffer = []

    def append(self, experiences):
        # 每个 Experience 转成一个字典
        batch = [{} for _ in range(len(experiences))]

        for key in self.KEYS:
            for i, experience in enumerate(experiences):
                batch[i][key] = getattr(experience, key)

        # extend：把每个字典分别放入列表，而不是把整个列表当成一项
        self.buffer.extend(batch)

        # 超过容量时，只保留最新的 limit 项
        if len(self.buffer) >= self.limit:
            self.buffer = self.buffer[-self.limit:]

    def get_batches(self, batch_size):
        # 本演示没有使用它，保留用于对照原代码
        return random.sample(self.buffer, batch_size)

    def clear(self):
        self.buffer = []

    def __len__(self):
        return len(self.buffer)

    def __getitem__(self, index):
        return self.buffer[index]


def make_experience(box_id, seq_len=6, num_actions=3):
    """
    制造一个假经验盒：
    - 每盒包含 2 条序列
    - seqs 的形状为 [2, 6]
    - 其他动作张量的形状为 [2, 3]
    """
    seqs = torch.zeros(2, seq_len, dtype=torch.long)

    # 前两列不是真实 token，只是用于观察拼接结果的标识：
    # 第 0 列 = 经验盒编号
    # 第 1 列 = 盒内序列编号
    seqs[:, 0] = box_id
    seqs[:, 1] = torch.arange(2)

    signal = torch.full((2, num_actions), float(box_id))

    return Experience(
        seqs=seqs,
        action_log_probs=signal - 0.1,
        values=signal + 0.1,
        returns=signal + 0.2,
        advantages=signal + 0.3,
        attention_mask=torch.ones(2, seq_len, dtype=torch.long),
        action_mask=torch.ones(2, num_actions, dtype=torch.long),
        reward=torch.full((2, 1), float(box_id)),
        response_length=torch.full((2,), float(num_actions)),
        total_length=torch.full((2,), float(seq_len)),
        num_actions=num_actions,
        kl=signal + 0.4,
    )


def collate_fn(batch_items):
    """
    DataLoader 每次给这里 2 个经验盒。
    每个盒子里的 seqs 都是 [2, 6]，沿第 0 维拼接后得到 [4, 6]。
    """
    tensor_keys = ExperienceBuffer.KEYS[:-1]  # 排除整数 num_actions

    batch = {
        key: torch.cat([item[key] for item in batch_items], dim=0)
        for key in tensor_keys
    }

    # num_actions 是整数，不需要 torch.cat
    batch["num_actions"] = batch_items[0]["num_actions"]
    return batch


def show_batch(batch, step):
    # 取出前两列标识，查看这次抽到了哪些经验盒
    identifiers = batch["seqs"][:, :2].tolist()

    print(
        f"  第 {step} 批："
        f"seqs={tuple(batch['seqs'].shape)}, "
        f"advantages={tuple(batch['advantages'].shape)}, "
        f"(盒号, 盒内序号)={identifiers}"
    )


def main():
    torch.manual_seed(42)
    random.seed(42)

    # 1. 制造 8 个经验盒，每盒 2 条序列，共 16 条序列
    experiences = [make_experience(i) for i in range(8)]

    # 2. 创建空经验池
    buffer = ExperienceBuffer(limit=100)
    print(f"刚创建：len(buffer) = {len(buffer)}")

    # 3. 入池：12 个字段只保留训练需要的 8 个
    buffer.append(experiences)
    print(f"入池后：len(buffer) = {len(buffer)}")
    print("经验池有 8 盒，每盒 2 条序列，所以实际共有 16 条序列\n")

    # 4. 每次随机取 2 盒，再由 collate_fn 拼成 4 条序列
    dataloader = DataLoader(
        buffer,
        batch_size=2,
        shuffle=True,
        collate_fn=collate_fn,
    )

    steps = 0
    epochs = 2  # 改成 5，就和原代码的 max_epochs 一致

    for epoch in range(epochs):
        print(f"epoch {epoch + 1}：重新打乱 8 个经验盒")

        for batch in dataloader:
            steps += 1
            show_batch(batch, steps)

            # 正式训练时，在这里调用：
            # train_step(batch, steps)

        print()

    print(f"两个 epoch 共产生 {steps} 个训练批次")
    print("计算关系：每轮 8÷2=4 批，2 轮共 4×2=8 批\n")

    # 5. 清空的是数据，不是模型参数
    buffer.clear()
    print(f"清空后：len(buffer) = {len(buffer)}\n")

    # 6. 单独演示容量限制：最多保留最新 3 盒
    small_buffer = ExperienceBuffer(limit=3)
    small_buffer.append(experiences[:5])  # 放入 #0、#1、#2、#3、#4

    remaining_ids = [
        int(item["seqs"][0, 0])
        for item in small_buffer.buffer
    ]

    print("容量实验：limit=3，依次放入 #0～#4")
    print(f"最终保留的经验盒编号：{remaining_ids}")
    print("结果应为 [2, 3, 4]，最老的 #0 和 #1 被淘汰")


if __name__ == "__main__":
    main()
```

运行：

```bash
python nano_experience_buffer.py
```

### 怎么看输出是否理解正确？

每个训练批次应该看到类似信息：

```text
seqs=(4, 6), advantages=(4, 3)
```

这说明：

- 抽到的 2 个经验盒，各有 `seqs=[2,6]`；
- `collate_fn` 拼接后得到 `seqs=[4,6]`；
- 每个经验盒的 `advantages=[2,3]`，拼接后得到 `[4,3]`；
- 输出的 `(盒号, 盒内序号)` 中，同一盒的两条序列会相邻，例如：

```text
[[5, 0], [5, 1], [1, 0], [1, 1]]
```

表示本次抽到了 **5 号盒和 1 号盒**。

由于 nano 示例使用 2 个 epoch，因此总共产生：

```text
每轮 8 ÷ 2 = 4 批
2 轮共 4 × 2 = 8 批
```

最后的容量实验会输出：

```text
最终保留的经验盒编号：[2, 3, 4]
```

证明 `limit` 淘汰的是最老的经验项，而且清空经验池与清空模型参数完全是两回事。

本轮生成的交互图：

- [nano_experience_buffer_flow](widgets/09_nano_experience_buffer_flow.html)

## 第 16 轮 · 提问 · 2026-12-22 22:38:28

def generate_samples(prompts, model, max_length, max_new_tokens, n_samples_per_prompt, micro_rollout_batch_size):
    samples_list = []
    model.eval()
    all_prompts = sum([[prompt]*n_samples_per_prompt for prompt in prompts], [])
    for i in range(0, len(all_prompts), micro_rollout_batch_size):
        prompts = all_prompts[i:i+micro_rollout_batch_size]
        inputs = actor_tokenizer(prompts, padding='max_length', max_length=max_length, truncation=True, return_tensors='pt')
        input_ids = inputs['input_ids']
        seqs = model.generate(**inputs.to(device), 
                            max_new_tokens = max_new_tokens, 
                            eos_token_id = eos_token_id, 
                            pad_token_id = pad_token_id)
        if seqs.size(1) >= max_new_tokens + max_length:
            seqs = seqs[:, :max_new_tokens + max_length]
        else:
            seqs = torch.cat([seqs, torch.full((seqs.size(0), max_new_tokens + max_length - seqs.size(1)), fill_value=pad_token_id, device=seqs.device)], dim=1)
            
        attention_mask = (seqs.ne(pad_token_id)).to(dtype=torch.long)
        ans = seqs[:, input_ids.size(1):]
        action_mask = ans.ne(pad_token_id).to(dtype=torch.long)
       

        samples = Samples(
            seqs=seqs,
            attention_mask=attention_mask,
            action_mask=action_mask,
            num_actions=action_mask.size(1),
            packed_seq_lens=None,
            response_length=action_mask.float().sum(dim=-1),
            total_length=attention_mask.float().sum(dim=-1),
        )
        samples_list.append(samples)

    return samples_list 讲讲这个是怎么做的

### 回答 · kimi-k3.1-pro · 2026-12-22 22:38:28 → 2026-12-22 22:41:46

这个函数的核心是：**把提示词复制成多份，分批生成回答，再把不同长度的结果统一整理成“完整序列 + 两张掩码 + 长度统计”**。我先用一个缩小到“提示词 8 格、回答 4 格”的图说明它最终拼出了什么。

这个函数可以概括为一句话：

> **把提示词复制多份 → 分批生成回答 → 补齐到统一长度 → 标记哪些位置有效 → 打包成 `Samples`。**

它返回的不是单纯的回答文本，而是后续计算概率、价值、奖励和优势所需要的张量。

---

## 1. 每个参数负责什么？

以当前配置为例：

| 参数 | 当前值 | 含义 |
|---|---:|---|
| `prompts` | 8 条提示词 | 本次要处理的提示词批次 |
| `model` | Actor | 负责生成回答的策略模型 |
| `max_length` | 256 | 提示词区域统一保留的长度 |
| `max_new_tokens` | 50 | 最多生成 50 个回答 token |
| `n_samples_per_prompt` | 2 | 每条提示词生成 2 份回答 |
| `micro_rollout_batch_size` | 2 | 每次实际送 2 条提示词给模型生成 |

因此，一条完整序列的最大长度是：

```text
256 个提示词位置 + 50 个回答位置 = 306 个位置
```

---

## 2. 复制提示词：一条提示词要生成几份回答？

```python
all_prompts = sum(
    [[prompt] * n_samples_per_prompt for prompt in prompts],
    []
)
```

假设原来只有两条提示词：

```python
prompts = ["问题A", "问题B"]
```

设置 `n_samples_per_prompt=2` 后：

```python
[
    ["问题A", "问题A"],
    ["问题B", "问题B"]
]
```

再通过 `sum(..., [])` 展开成一维列表：

```python
all_prompts = [
    "问题A", "问题A",
    "问题B", "问题B"
]
```

你的实际配置有 8 条提示词，每条复制 2 次，所以：

```python
len(all_prompts) == 16
```

这里只是**复制生成任务**。两次回答是否不同，取决于模型是否使用随机采样。代码没有显式写 `do_sample=True`，因此生成策略还会受到模型 `generation_config` 的影响；如果使用贪心解码，相同提示词通常会得到相同回答。

---

## 3. 每次只取一小批生成，控制显存

```python
for i in range(0, len(all_prompts), micro_rollout_batch_size):
    prompts = all_prompts[i:i + micro_rollout_batch_size]
```

当前每次取 2 条：

```text
第 1 次：任务 0、1
第 2 次：任务 2、3
……
第 8 次：任务 14、15
```

所以 16 个生成任务会分成 **8 个 micro batch**。

这里的 `micro_rollout_batch_size` 只决定“每次送多少条进模型”，不会减少总生成数量。

另外，循环里的局部变量 `prompts` 覆盖了函数参数 `prompts`。功能上能运行，但理解时可以把它看成一个新的变量：

```python
micro_prompts = all_prompts[i:i + 2]
```

---

## 4. 把提示词转换成 token，并统一成 256 格

```python
inputs = actor_tokenizer(
    prompts,
    padding='max_length',
    max_length=max_length,
    truncation=True,
    return_tensors='pt'
)
```

假设当前 micro batch 有 2 条提示词，那么：

```text
input_ids       形状：[2, 256]
attention_mask  形状：[2, 256]
```

处理规则是：

- 提示词不足 256 个 token：用 `pad_token_id` 补齐；
- 超过 256 个 token：截断；
- 你的主程序设置了 `actor_tokenizer.padding_side='left'`，所以是**左侧填充**。

例如一条真实提示词只有 3 个 token：

```text
[pad, pad, ..., pad, 提示词1, 提示词2, 提示词3]
└────── 左侧填充 ──────┘└──── 真实提示词 ────┘
```

左填充可以让真实文本靠右，方便 Decoder-only 模型从右侧继续生成回答。

---

## 5. `model.generate()` 生成回答

```python
seqs = model.generate(
    **inputs.to(device),
    max_new_tokens=50,
    eos_token_id=eos_token_id,
    pad_token_id=pad_token_id
)
```

生成的 `seqs` **不是只有回答**，而是：

```text
左侧 pad + 原始提示词 + 新生成回答 + 可能的 EOS + 可能的右侧 pad
```

每条回答不一定真的生成 50 个 token：

- 提前生成 `eos_token_id`：可以提前结束；
- 一直没有结束符：最多生成 50 个；
- 同一批中先结束的序列，会用 pad 补齐到该批的生成长度。

---

## 6. 把所有结果统一成 306 格

```python
if seqs.size(1) >= max_new_tokens + max_length:
    seqs = seqs[:, :max_new_tokens + max_length]
else:
    seqs = torch.cat([...], dim=1)
```

目标长度是：

```python
max_new_tokens + max_length == 50 + 256 == 306
```

处理分两种情况：

- 超过或等于 306：只保留前 306 格；
- 不足 306：在右侧补上 `pad_token_id`。

最终当前 micro batch 的：

```text
seqs.shape = [2, 306]
```

统一形状后，后面的 `collate_fn` 才能把不同经验盒沿 batch 维拼接起来。

---

## 7. 第一张掩码：`attention_mask`

```python
attention_mask = seqs.ne(pad_token_id).to(dtype=torch.long)
```

`ne(pad_token_id)` 就是“不等于 pad token”：

- 真实提示词、生成回答、EOS：标为 `1`；
- 左侧或右侧的 pad：标为 `0`。

形状为：

```text
attention_mask.shape = [2, 306]
```

它作用于**整条序列**，主要告诉模型：

> 哪些位置是真实内容，哪些位置只是为了对齐长度而补出来的。

---

## 8. 切出回答区域，再生成 `action_mask`

```python
ans = seqs[:, input_ids.size(1):]
```

因为 `input_ids.size(1)=256`，所以这行等价于：

```python
ans = seqs[:, 256:]
```

于是：

```text
ans.shape = [2, 50]
```

`ans` 里面包含：

- 真实生成的回答 token；
- 可能的 EOS；
- 提前结束后补的 pad。

然后计算：

```python
action_mask = ans.ne(pad_token_id).to(dtype=torch.long)
```

它只描述**回答动作区域**：

- 有效回答 token：`1`；
- 回答区域的 pad：`0`。

两张掩码的区别是：

| 掩码 | 形状 | 管的范围 | 后续用途 |
|---|---|---|---|
| `attention_mask` | `[B,306]` | 提示词和回答的完整序列 | 模型前向时忽略 pad |
| `action_mask` | `[B,50]` | 只有回答区域 | 计算 KL、奖励、优势以及训练损失时忽略无效位置 |

---

## 9. 统计真实长度

### 有效回答长度

```python
response_length = action_mask.float().sum(dim=-1)
```

对每条样本的 50 个回答位置求和：

```text
[1, 1, 1, 0, 0] → response_length = 3
```

当前 Qwen 配置中 EOS 和 pad 是不同的 token，因此**如果生成了 EOS，它也会被计入 `response_length`**。

### 完整有效序列长度

```python
total_length = attention_mask.float().sum(dim=-1)
```

它统计完整序列中的非 pad 位置，大致就是：

```text
真实提示词长度 + 有效回答长度（包括可能的 EOS）
```

图中的缩小示例就是：

| 样本 | 真实提示词 | 回答区有效内容 | `response_length` | `total_length` |
|---|---:|---|---:|---:|
| A | 3 | 1 个回答 token + EOS | 2 | 5 |
| B | 2 | 3 个回答 token + EOS | 4 | 6 |

---

## 10. 最后打包成 `Samples`

```python
samples = Samples(...)
samples_list.append(samples)
```

当前每个 `Samples` 大致包含：

| 字段 | 当前形状或值 | 含义 |
|---|---|---|
| `seqs` | `[2,306]` | 两条完整的提示词＋回答序列 |
| `attention_mask` | `[2,306]` | 完整序列的有效位置 |
| `action_mask` | `[2,50]` | 回答区域的有效动作位置 |
| `num_actions` | `50` | 回答区域的固定宽度，不是真实回答长度 |
| `response_length` | `[2]` | 每条回答的实际有效长度 |
| `total_length` | `[2]` | 每条完整序列的实际有效长度 |
| `packed_seq_lens` | `None` | 这份代码没有使用 |

需要特别注意：

> `num_actions=50` 是预留的动作区宽度；`response_length` 才是每条样本实际生成了多少有效位置。

最后函数返回：

```python
return samples_list
```

当前配置下：

```text
16 个生成任务
每次处理 2 个
得到 8 个 Samples
每个 Samples 内含 2 条序列
```

所以 `samples_list` 的长度是 **8**，不是 16。接下来 `generate_experiences()` 会逐个读取这些 `Samples`，计算旧策略概率、参考模型概率、价值、奖励、优势和回报。

本轮生成的交互图：

- [generate_samples_sequence_and_masks](widgets/10_generate_samples_sequence_and_masks.html)

## 第 17 轮 · 提问 · 2026-12-23 13:24:05

优化一下然后你看能不能把它做成动图

![msg34_1_edbc1ee7.png](attachments/msg34_1_edbc1ee7.png)

### 回答 · kimi-k3.1-pro · 2026-12-23 13:24:05 → 2026-12-23 13:29:57

可以。我会把它从“静态模块罗列”改成**一次机器人动作的完整闭环动画**：输入观测 → 检索记忆 → 输出下一步决策 → 调用动作库 → 锅中水槽移动 → 写入执行结果 → 新观测反馈。这样能看清**谁在决策、谁在执行、两种记忆分别管什么**。

这版主要做了三处优化：

### 1. 把“模块清单”改成“动作闭环”

整张图不再是简单的：

> 输入 → 规划 → 执行

而是：

> **观察当前状态 → 参考记忆 → 决定下一步 → 调用工具 → 改变环境 → 记录结果 → 获取新观察**

机器人可能需要重复这个循环很多次，才能最终把锅放进水槽。规划器通常**每一步只决定一个动作**，而不是一开始就把整套动作全部安排好。

### 2. 明确各个模块的职责

| 模块 | 通俗理解 | 具体工作 |
|---|---|---|
| 智能体规划器 | 决策者 | 根据任务、观察和记忆，决定下一步做什么 |
| 执行框架 | 翻译和调度员 | 把决策整理成 JSON，调用对应工具，记录执行结果 |
| 基础动作库 | 工具箱 | 提供移动、旋转、夹爪控制等可执行动作 |
| 任务记忆 | 本次任务的工作笔记 | 记录这次任务做到哪里、哪些动作已经执行 |
| 全局记忆 | 可复用的经验笔记 | 保存其他任务也能使用的规则和教训 |
| 物理环境 | 真实世界 | 执行动作，并产生新的图像和机器人状态 |

### 3. 区分两种记忆，避免混淆

- **任务记忆**回答：  
  “这次任务已经做到哪一步？”
- **全局记忆**回答：  
  “以前遇到类似情况，什么方法有效、什么错误要避免？”

全局记忆更适合保存**提炼后的经验**，例如“空抓时先调整夹爪位姿”，而不是不加筛选地保存所有原始执行日志。

图中的几个缩写也可以这样理解：

- **RGB-D**：彩色图像 RGB + 深度信息 D，帮助判断物体位置与距离。
- **qₜ**：机器人在第 `t` 步的状态，例如关节角度、夹爪状态。
- **JSON**：一种结构化指令格式，让执行框架知道调用什么工具、传入什么参数。
- **move_to**：移动到目标位置。
- **rotate**：旋转机器人或末端执行器。
- **set_gripper**：控制夹爪打开或闭合。
- **vla_act**：调用视觉—语言—动作模型，完成较复杂的操作。

最核心的理解是：**规划器负责“想下一步”，动作库负责“提供能用的动作”，执行框架负责“把想法变成调用”，环境反馈负责“告诉它做得怎么样”。**

本轮生成的交互图：

- [planner_memory_action_robot_loop](widgets/11_planner_memory_action_robot_loop.html)

## 第 18 轮 · 提问 · 2026-12-23 13:30:53

小物件也要花比如RGBD你就画张图片 机器人状态你就画个小手臂 记忆你画个大脑什么的

### 回答 · kimi-k3.1-pro · 2026-12-23 13:30:53 → 2026-12-23 13:31:03 · aborted

### 回答 · gemini-3.8-flash · 2026-12-23 13:31:03 → 2026-12-23 13:32:25

我按照你的要求给每个抽象概念都画上了直观的**小物件图件**，并将其融入到了完整的交互闭环动图中：

---

### 这次重点加入的具象小物件：

1. **RGB-D 图像相片（左上角输入区）**：
   - 区分画出了左半边的 **RGB 彩色照片**（能看见桌面、红色小锅和水槽位置）与右半边的 **Depth 深度等高点云**（利用纵深轮廓确定物体距离与三维坐标）。
2. **机器人关节姿态 $q_t$（左上角输入区）**：
   - 画出了具体的关节连杆骨架、旋转电机轴心以及关节转角 $\theta_1, \theta_2$ 与夹爪当前开度。
3. **规划器决策中心（中上方大脑芯片）**：
   - 用具象的带引脚芯片和神经脑纹表示 AI 核心，正在将多模态信息融合，实时生成气泡指令：`move_to(新水槽上方)`。
4. **执行框架（中上方代码便签）**：
   - 画出了带有窗口三色按钮的真实 JSON 结构化便签代码，负责把思考转换成机器人能听懂的标准调用接口。
5. **任务记忆（左下方线圈笔记本）**：
   - 画成了翻开的便签笔记本，带铁环与待办清单条目；随着动画运行到**第 6 步（沉淀写入）**时，第 3 项会自动打上绿色的**完成对勾 `[已入槽✓]`**。
6. **全局记忆（中下方通用智慧大脑）**：
   - 画上了左右脑回路与神经网络突触节点，里面存储着跨任务的通用教训（如“大锅易滑、避开水龙头”，在第 6 步还会动态浮现新经验）。
7. **基础动作库（右下方工具箱）**：
   - 工具全部做成了独立按键：`move_to` 标着位移箭头、`rotate` 标着旋转环、`set_gripper` 标着开合卡尺、`vla_act` 标着端到端多模态策略模型。
8. **右上角物理执行环境**：
   - 顶视摄像头发出点云射线；真正的多连杆机械臂带夹爪，抓取小锅顺畅抬起并跨越台面，精确降落到新水槽内。

可以通过顶部的 **7 个阶段标签**随时跳转或暂停细看任意一个环节的小物件与数据流向！

本轮生成的交互图：

- [planner_robot_embodied_icons_animation](widgets/12_planner_robot_embodied_icons_animation.html)

## 第 19 轮 · 提问 · 2026-12-23 13:34:10

图片挺多挡住二 且 第一个好像空了？

![msg39_1_acd7b627.png](attachments/msg39_1_acd7b627.png)

### 回答 · gemini-3.8-flash · 2026-12-23 13:34:10 → 2026-12-23 13:35:00 · aborted

### 回答 · kimi-k3.1-pro · 2026-12-23 13:35:00 → 2026-12-23 13:38:42

你说得对，问题主要有两个：**机械臂小图标用了错误的局部坐标，掉到了下面的任务记忆卡里**；另外装饰细节偏多，非当前模块又压得太淡，所以看起来像空白或互相遮挡。

我重新排一版：**所有图标严格限制在自己的卡片内、减少细碎装饰、保留关键图形，并提高非当前模块的可见度。**

你说得对，上一版确实有两个布局错误：

1. **机械臂状态图标越出了输入卡的坐标范围**，所以第一张卡的下方是空的，图标却掉到了“任务记忆”区域，遮住了文字。
2. **非当前模块透明度过低**，加上小图标和文字过密，看起来就像缺失或重叠。

请查看新版 **`planner_robot_clean_icon_layout_fixed`**，已做以下修正：

- 机械臂、关节和夹爪完整放回第一个输入卡的 **`qₜ` 区域**；
- RGB-D 彩色图与深度图保留在独立区域内；
- 所有图标都限制在各自卡片边界内，不再跨卡片；
- 删除多余装饰，只保留帮助理解的图形；
- 加大小物件与文字之间的间距；
- 提高非当前模块的亮度，不再是近乎空白的浅灰色；
- 物理执行阶段仍保留“夹爪与锅一起移动进水槽”的动画。

本轮生成的交互图：

- [planner_robot_clean_icon_layout_fixed](widgets/13_planner_robot_clean_icon_layout_fixed.html)

## 第 20 轮 · 提问 · 2026-12-23 13:40:09

这一步的箭头是不是画反了我怎么感觉是动作库到执行呢

![msg42_1_620181b7.png](attachments/msg42_1_620181b7.png)

### 回答 · gemini-4-hydrogen · 2026-12-23 13:40:09 → 2026-12-23 13:40:38

**没有画反**，但你的直觉很正常——这里很容易因为**看的角度不同**而觉得别扭。

---

### 1. 为什么图里画的是 `执行框架 → 基础动作库`？

图里的箭头表示的是**“谁去调用谁”（控制流 / 指令流）**，和你最初那张原图是一致的：

1. **第 4 步（`执行框架 → 基础动作库`）**：执行框架把决策整理成 JSON 后，去**“按下”动作库里的 `move_to` 按钮**（相当于在代码里执行 `move_to(...)`）。指令是从执行框架发向动作库的。
2. **第 5 步（`基础动作库 → 物理环境`）**：`move_to` 被调用后，才会真正**去驱动物理机械臂移动**（也就是你说的“动作库到执行”里的**物理执行**）。

---

### 2. 为什么会觉得像 `动作库 → 执行`？

通常有两个原因会让人产生这种感觉：

- **按“拿工具”来理解**：如果把它想成“从工具箱里拿一个工具给执行框架用”，确实像工具从动作库流向执行框架；但软件架构图通常画的是**“谁指挥谁干活”**——是执行框架去**调用**动作库，不是动作库主动命令执行框架。
- **两个“执行”混在一起，且箭头上少了动词**：
  - 上面的方框叫 **执行框架**（负责发调用、记日志）；
  - 下一步才叫 **物理执行**（机械臂真的动起来）。
  - 你的原图里在这两条线上分别标了 **`调用工具`** 和 **`在环境中执行`**；而上面这版动图把箭头上的字省掉了，所以第 4 步看着就会有点含糊。

---

### 3. 一句话分清这两条箭头

- **`执行框架 ──(调用工具)──▶ 基础动作库`**：决定**调用哪个工具**（发指令）。
- **`基础动作库 ──(在环境中执行)──▶ 物理环境`**：工具真正**控制机械臂动起来**（产生物理动作）。

至于工具跑完后的“成功 / 失败状态”要回到**执行框架**去记录日志，那才是从结果返回执行框架的一步；但“调用”本身，确实是从执行框架指向动作库。如果你愿意，我可以把两条线上的“调用工具 / 驱动机械臂”文字标回动图里。

## 第 21 轮 · 提问 · 2026-12-23 13:42:11

第五步到第六步没有交接箭头吧

![msg44_1_f1bed49b.png](attachments/msg44_1_f1bed49b.png)

### 回答 · gemini-4-hydrogen · 2026-12-23 13:42:11 → 2026-12-23 13:43:15

你抓得非常准！上一版确实在**第 5 步（物理执行）**和**第 6 步（沉淀写入）**之间少了一条**交接箭头**——机械臂动完之后，图里没有画出“执行结果是怎么交回给执行框架，再由它写入记忆”的。

我在新版 **`planner_robot_complete_handover_loop`** 里把这条交接补上了，同时给每段箭头加上了动作标签：

1. **补上第 5 → 6 步的交接箭头（`物理环境 ──(结果)──▶ 执行框架`）**  
   机械臂在物理环境里执行完 `move_to` 后，会把**执行结果（成功 / 失败 / 超时等）**先回传给**执行框架**；执行框架收到后，才把轨迹写进**任务记忆**、把提炼后的经验写进**全局记忆**。

2. **顺便把你上次提到的“动作方向”也标清楚了**  
   - **第 4 步**：`执行框架 ──(④ 调用工具)──▶ 基础动作库`（发出调用命令）  
   - **第 5 步**：`基础动作库 ──(⑤ 驱动执行)──▶ 物理环境`（动作库驱动机械臂动作）  
   - **第 6 步**：`物理环境 ──(结果)──▶ 执行框架 ──(⑥ 记录并写入)──▶ 两类记忆`（先交回结果，再记账沉淀）  
   - **第 7 步**：`物理环境 ──(⑦ 最新 RGB-D 图像与 qₜ)──▶ 智能体规划器`（把新画面和关节状态交回规划器，开始下一轮决策）

这样从**感知 → 检索 → 决策 → 调用 → 执行 → 结果回传与记账 → 新观测反馈**，整条闭环的每一棒都有明确交接了。

本轮生成的交互图：

- [planner_robot_complete_handover_loop](widgets/14_planner_robot_complete_handover_loop.html)

## 第 22 轮 · 提问 · 2026-12-23 14:05:02

https://arxiv.org/pdf/2607.08448 翻译3，然后精简一下语言 不要啰嗦言简意赅 同时删除一些不重要的细节 并最大化保留原意 首行缩进

### 回答 · gemini-4-hydrogen · 2026-12-23 14:05:02 → 2026-12-23 14:12:12

### 3 实验

　　本章围绕**少样本（few-shot）**和**零样本（zero-shot）**两种部署设定展开实验，并进一步分析性能提升背后的作用机制。在少样本设定下，智能体先在单一参考种子上探索并生成任务特定记忆（Task Specific Memory），随后在新种子或扰动场景中动态重绑定执行；在零样本设定下，智能体不检索目标任务的记忆，直接测试在线规划与固定原语接口的迁移能力。此外，附录中还补充了以 GPT-6 Astra 为规划器的测试结果。

#### 3.1 实验设置

　　实验涵盖四类基准：桌面操作基准 **LIBERO** 与 **LIBERO-Pro**、家庭厨房基准 **RoboCasa365**，以及双臂迁移基准 **RoboTwin C2R**。在所有测试中，规划器均使用完全相同的固定原语库 $\mathcal{P}$，部署阶段不得新增原语。

　　各基准均通过统一的 `vla_act` 接口接入各自冻结的 VLA 策略：LIBERO 与 LIBERO-Pro 采用 $\pi_{\mathrm{RLinf}}$（`pi05_libero130_fullshot` 检查点），RoboCasa365 采用冻结的 RLDX-1，RoboTwin C2R 采用经后训练并冻结的 LingBot-VLA。文中 **Harness VLA (Codex)** 与 **Harness VLA (CC)** 分别对应以 Codex 和 Claude Code 为规划器的同一套框架；$\pi_{\mathrm{RLinf}}$、RLDX-1 与 LingBot-VLA 的直接评测结果则作为对应的冻结 VLA 基线。

#### 3.2 基准测试整体表现

**一、带任务特定记忆的少样本评测**

　　**标准 LIBERO**：Harness VLA (CC) 在四项套件上的总体成功率为 **96.0%**（384/400），其中 Object 达 100.0%，LIBERO-10 达 93.0%。相比直接运行同一冻结策略 $\pi_{\mathrm{RLinf}}$ 的 95.3%，本框架在保持同等分布内性能的同时，将其封装为了可控原语接口。

　　**LIBERO-Pro**：在指令重定向（T）与物体位置互换（S）两类分布外扰动下，现有端到端 VLA 性能急剧下降（OpenVLA、NORA 均为 0.0%，$\pi_0$ 为 0.3%，$\pi_{0.5}$ 为 11.0%），此前最佳基线 RATS 在其评测子集上的平均成功率为 43.8%，直接运行 $\pi_{\mathrm{RLinf}}$ 为 50.0%。Harness VLA 在 Codex 与 CC 下分别达到 **72.1%** 与 **82.4%**，总体较 RATS 提升 **38.6 个百分点**。这表明框架学到了稳定的分工：规划器负责目标重绑定与解析式重排，仅将局部富接触阶段交给 VLA。

　　**RoboCasa365**：在包含移动底盘调度与长程复合操作的厨房任务中，直接基线 RLDX-1 总体成功率为 30.0%（WorldDreamer 为 35.3%）。Harness VLA 在 Codex 下达 **57.1%**（CC 为 48.6%），较 RLDX-1 提升 **27.1 个百分点**，其中主要增益来自复合任务场景，印证了“规划器负责导航与恢复、VLA 负责局部接触”的拆解思路。

**二、无目标记忆的零样本评测**

　　**LIBERO-Pro Goal**：在不检索目标任务记忆与全局记忆的严格零样本设定下，Harness VLA (CC) 在位置互换（Pos-S）和指令重定向（Task-T）上分别取得 **31.0%** 和 **79.0%** 的成功率，均优于 Cap-X（25.6% 与 16.8%）。对比表 3 中两项均为 87.0% 的少样本结果可见：缺失记忆时，规划器仍保留了大部分语义重绑定能力（Task-T 仅降 8 个百分点），但位置互换表现大幅下滑（Pos-S 降 56 个百分点）。这说明空间扰动高度依赖探索阶段沉淀的原语编排结构。

　　**RoboTwin C2R**：该基准测试“干净环境到随机化环境”的零样本迁移——仅从干净环境提取任务特定记忆轨迹，直接迁移至随机化实例，不进行额外探索或微调。直接运行冻结 LingBot-VLA 的成功率为 50.4%，而同一后端接入 Harness VLA 后，Codex 与 CC 分别提升至 **58.0%** 与 **58.4%**。

#### 3.3 实验分析

　　本节以 Harness VLA (CC) 为代表分析性能提升机理（Codex 与 CC 共享相同的框架、记忆、原语及冻结 VLA 接口，仅规划器骨干不同）。

　　**发现一：规划器层面的语义重绑定恢复了任务条件控制能力。** 在不改动 VLA 权重的前提下，框架拉开了与端到端基线的巨大差距。$\pi_{\mathrm{RLinf}}$ 虽能完成标准任务，但在视觉相似而指令改变（Object-Pro），或物体布局互换（Goal-Pro）时，仍会机械重复训练期行为。Harness VLA 将语义理解与场景绑定上移至规划器：先解析指令并结合实时 RGB-D 锁定目标，再通过解析原语调整姿态，仅由 VLA 在指定绑定下执行局部接触，从而恢复了指令跟随能力。

　　**发现二：规划器分阶段调用提升了冻结策略的可靠性。** 其作用包含两方面：首先，**重排（staging）恢复 VLA 兼容的局部状态**。面对语义或布局扰动，原有视角可能偏离 VLA 的熟悉分布；规划器通过解析原语重新调整机器人位姿，使目标重新落入 VLA 擅长的局部观测区域，本质上是学习“应在何处启动 VLA”，而非强迫策略独自消化全局分布偏移。其次，**重试机制将接触失败局部化**。物理接触具有脆弱性，规划器在观察到空抓或未完成状态后可重整位姿并再次调用 `vla_act`，避免单次失误拖垮整条轨迹。限制最大 VLA 调用次数的实验显示，仅需少量有针对性的调用即可超越冻结基线，增加可重试次数则能持续提高复杂任务的成功率。

　　**发现三：解析原语将非接触执行与富接触控制彻底解耦。** 解析原语并不替代 VLA 做接触控制，而是接管其外围的自由空间移动、预备定位、朝向调整与释放动作，使 `vla_act` 专用于抓取、受限放置、开关操作和双臂交互等真正需要视觉-运动策略的阶段。对成功轨迹终态的归因统计表明：LIBERO-Pro 任务在建立稳定接触后大多由解析原语完成最终收尾，因此解析原语可接管的空间最大、增益最显著；而 RoboCasa365 与 RoboTwin C2R 的最终判定往往直接依赖末端接触操作，故更多在 VLA 阶段直接结束，这也解释了其相对增益较小的原因。

---

（注：原文表 4 中 Harness VLA (Codex/CC) 总体列数值为 57.2% / 48.8%，正文行文表述为 57.1% / 48.6%，以上按论文正文表述翻译。）

## 第 23 轮 · 提问 · 2026-12-23 14:13:32

Latex没去干净吧

![msg48_1_b81c450d.png](attachments/msg48_1_b81c450d.png)

### 回答 · gemini-4-hydrogen · 2026-12-23 14:13:32 → 2026-12-23 14:14:12

抱歉，上一版里一方面行内加粗 `**` 紧挨着中文括号导致 Markdown 解析错位，另一方面正文也还留着 `$\mathcal{P}$`、`\pi_{\mathrm{RLinf}}` 等 LaTeX 写法。

下面这版已经**彻底清除所有 LaTeX 符号和行内加粗标记**，保留首行缩进并进一步压缩语言：

### 3 实验

　　本章围绕少样本（few-shot）和零样本（zero-shot）两种部署设定开展实验，并剖析性能提升的作用机制。少样本设定下，智能体先在单个参考种子上探索并生成任务特定记忆，再在扰动场景或新种子中动态重绑定执行；零样本设定下，智能体不检索目标任务的记忆，直接检验在线规划与固定原语接口的迁移能力。附录另补充了以 GPT-6 Astra 为规划器的测试结果。

#### 3.1 实验设置

　　评测涵盖四类基准：桌面操作基准 LIBERO 与 LIBERO-Pro、家庭厨房基准 RoboCasa365，以及双臂迁移基准 RoboTwin C2R。所有实验中，规划器均使用同一套固定原语库 P，部署阶段不得新增原语。

　　各基准通过统一的 vla_act 接口调用各自冻结的 VLA 策略：LIBERO 与 LIBERO-Pro 使用 πRLinf（pi05_libero130_fullshot 检查点），RoboCasa365 使用冻结的 RLDX-1，RoboTwin C2R 使用经后训练并冻结的 LingBot-VLA。文中 Harness VLA (Codex) 与 Harness VLA (CC) 分别对应以 Codex 和 Claude Code 为规划器的同一套框架；πRLinf、RLDX-1 与 LingBot-VLA 的直接评测结果则作为对应的冻结 VLA 基线。

#### 3.2 基准测试整体表现

　　一、带任务特定记忆的少样本评测

　　标准 LIBERO：Harness VLA (CC) 总体成功率为 96.0%（384/400），其中 Object 达 100.0%，LIBERO-10 达 93.0%。与直接运行同一冻结策略 πRLinf 的 95.3% 相比，本框架在保持同等分布内性能的同时，将其封装为了可控的原语接口。

　　LIBERO-Pro：在指令重定向（T）与物体位置互换（S）扰动下，现有端到端 VLA 性能急剧下滑（OpenVLA、NORA 均为 0.0%，π0 为 0.3%，π0.5 为 11.0%），此前最佳基线 RATS 在其评测子集上为 43.8%，直接运行 πRLinf 为 50.0%。Harness VLA 在 Codex 与 CC 下分别取得 72.1% 与 82.4%，总体较 RATS 提升 38.6 个百分点。这表明框架形成了稳定分工：规划器负责目标重绑定与解析式重排，仅将局部富接触阶段交给 VLA。

　　RoboCasa365：在包含移动底盘调度和长程复合操作的厨房任务中，直接基线 RLDX-1 总体成功率为 30.0%（WorldDreamer 为 35.3%）。Harness VLA 在 Codex 下达到 57.1%（CC 为 48.6%），较 RLDX-1 提升 27.1 个百分点，主要增益来自复合任务，印证了“规划器负责导航与恢复、VLA 负责局部接触”的拆解思路。

　　二、无目标记忆的零样本评测

　　LIBERO-Pro Goal：在不检索目标任务记忆与全局记忆的零样本设定下，Harness VLA (CC) 在位置互换（Pos-S）和指令重定向（Task-T）上分别达到 31.0% 与 79.0%，均高于 Cap-X（25.6% 与 16.8%）。对比少样本下两项均为 87.0% 的结果可见：缺失记忆时，规划器仍保留了大部分语义重绑定能力（Task-T 仅降 8 个百分点），但位置互换表现大幅下滑（Pos-S 降 56 个百分点），说明空间扰动高度依赖探索阶段沉淀的原语编排结构。

　　RoboTwin C2R：该基准测试“干净环境到随机化环境”的零样本迁移，即直接复用干净环境提取的任务记忆轨迹，不在随机化环境中重新探索或微调。直接运行冻结 LingBot-VLA 的成功率为 50.4%，接入 Harness VLA 后，Codex 与 CC 分别提升至 58.0% 与 58.4%。

#### 3.3 实验分析

　　本节以 Harness VLA (CC) 为代表分析机理（Codex 与 CC 共享相同的框架、记忆、原语及冻结 VLA 接口，仅规划器骨干不同）。

　　发现一，规划器层面的语义重绑定恢复了任务条件控制能力。框架在不修改 VLA 权重的前提下与端到端基线拉开了明显差距。πRLinf 虽能完成标准任务，但在视觉相似而指令改变（Object-Pro），或物体布局互换（Goal-Pro）时，仍会机械重复训练期动作。Harness VLA 将语义理解与场景绑定上移至规划器：先解析指令并结合实时 RGB-D 锁定目标，再通过解析原语调整位姿，仅由 VLA 在指定绑定下执行局部接触，从而恢复了指令跟随能力。

　　发现二，规划器分阶段调用提升了冻结策略的可靠性。一方面，重排（staging）能恢复 VLA 兼容的局部状态：面对语义或布局扰动时，规划器通过解析原语调整机器人位姿，将目标重新带回 VLA 熟悉的局部观测区，本质上是学习“应在何处启动 VLA”，而非强迫策略独自应对全局分布偏移。另一方面，重试机制将接触失败局部化：规划器观察到空抓或未完成状态后，可重整位姿并再次调用 vla_act，防止单次失误拖垮整条轨迹。限制最大 VLA 调用次数的实验表明，少量有针对性的调用即可超越冻结基线，增加可重试次数还能进一步提高复杂任务的成功率。

　　发现三，解析原语将非接触执行与富接触控制彻底解耦。解析原语并不替代 VLA 做接触控制，而是接管自由空间移动、预备定位、朝向调整与释放动作，让 vla_act 专注于抓取、受限放置、开关操作和双臂交互等必须依赖视觉-运动策略的阶段。终态归因统计显示，LIBERO-Pro 任务在建立稳定接触后大多由解析原语收尾，可接管空间大、增益最显著；而 RoboCasa365 与 RoboTwin C2R 的完成判定往往直接取决于末端接触动作，故更多在 VLA 阶段结束，这解释了其相对增益较小的原因。

　　（注：原文表 4 中 Harness VLA 在 Codex 与 CC 下的总体列数值为 57.2% 与 48.8%，正文行文表述为 57.1% 与 48.6%，以上按论文正文表述翻译。）

## 第 24 轮 · 提问 · 2026-12-23 14:14:41

你是不是也把Latex公式省略了  补上

### 回答 · gemini-4-hydrogen · 2026-12-23 14:14:41 → 2026-12-23 14:16:18

先说明一下：**原文第 3 章本身没有单独成行的数学公式（长公式集中在第 2 章问题定义和附录 F），只有行内的数学符号与模型记号。** 上一版为了清理格式把这些行内符号也改成了纯文本；下面这版已全部恢复为规范的 LaTeX 符号，同时避免使用容易出错的 `**` 行内加粗，并保留首行缩进与精简表达：

### 3 实验

　　本章围绕少样本（few-shot）与零样本（zero-shot）两种部署设定开展实验，并分析性能提升的作用机制。少样本设定下，智能体先在单个参考种子上探索并生成任务特定记忆（Task Specific Memory），再在新种子或扰动场景中动态重绑定执行；零样本设定下，智能体不检索目标任务的记忆，直接测试在线规划与固定原语接口的迁移能力。此外，附录还补充了以 GPT-6 Astra 为规划器的实验结果。

#### 3.1 实验设置

　　评测涵盖四类基准：桌面操作基准 LIBERO 与 LIBERO-Pro、家庭厨房基准 RoboCasa365，以及双臂迁移基准 RoboTwin C2R。在所有评测中，规划器均使用同一套固定原语库 $\mathcal{P}$，部署阶段不得新增原语。

　　各基准通过统一的 `vla_act` 接口接入各自冻结的 VLA 策略：LIBERO 与 LIBERO-Pro 采用 $\pi_{\mathrm{RLinf}}$（`pi05_libero130_fullshot` $\pi_{0.5}$-SFT 检查点），RoboCasa365 采用冻结的 RLDX-1，RoboTwin C2R 采用经后训练并冻结的 LingBot-VLA。文中 Harness VLA (Codex) 与 Harness VLA (CC) 分别对应以 Codex 和 Claude Code 为规划器的同一套框架；$\pi_{\mathrm{RLinf}}$、RLDX-1 与 LingBot-VLA 的直接评测结果则作为对应的冻结 VLA 基线。

#### 3.2 基准测试整体表现

一、带任务特定记忆的少样本评测

　　标准 LIBERO：Harness VLA (CC) 总体成功率为 $96.0\%$（$384/400$），其中 Object 达 $100.0\%$，LIBERO-10 达 $93.0\%$。对比直接运行同一冻结策略 $\pi_{\mathrm{RLinf}}$ 的 $95.3\%$，本框架在保持同等分布内性能的同时，将其封装为了可控的原语接口。

　　LIBERO-Pro：在指令重定向（T）与物体位置互换（S）扰动下，现有端到端 VLA 急剧退化（OpenVLA、NORA 均为 $0.0\%$，$\pi_{0}$ 为 $0.3\%$，$\pi_{0.5}$ 为 $11.0\%$），此前最佳基线 RATS 在其评测子集上为 $43.8\%$，直接运行 $\pi_{\mathrm{RLinf}}$ 为 $50.0\%$。Harness VLA 在 Codex 与 CC 下分别达到 $72.1\%$ 与 $82.4\%$，总体较 RATS 提升 $38.6$ 个百分点。这表明框架学到了明确分工：规划器负责目标重绑定与解析式重排，仅将局部富接触阶段交给 VLA。

　　RoboCasa365：在包含移动底盘调度与长程复合操作的厨房任务中，直接基线 RLDX-1 总体成功率为 $30.0\%$（WorldDreamer 为 $35.3\%$）。Harness VLA 在 Codex 下达 $57.1\%$（CC 为 $48.6\%$），较 RLDX-1 提升 $27.1$ 个百分点，主要增益来自复合任务，印证了“规划器负责导航与恢复、VLA 负责局部接触”的拆解思路。

二、无目标记忆的零样本评测

　　LIBERO-Pro Goal：在不检索目标任务记忆与全局记忆的零样本设定下，Harness VLA (CC) 在位置互换（Pos-S）和指令重定向（Task-T）上分别取得 $31.0\%$ 和 $79.0\%$，均高于 Cap-X（$25.6\%$ 与 $16.8\%$）。对比少样本下两项均为 $87.0\%$ 的结果可见：缺失记忆时，规划器仍保留了大部分语义重绑定能力（Task-T 仅降 $8$ 个百分点），但位置互换表现大幅下滑（Pos-S 降 $56$ 个百分点），说明空间扰动高度依赖探索阶段沉淀的原语编排结构。

　　RoboTwin C2R：该基准评估“干净环境到随机化环境”的零样本迁移，即直接复用干净环境提取的任务记忆轨迹，不在随机化环境中重新探索或微调。直接运行冻结 LingBot-VLA 的成功率为 $50.4\%$，接入 Harness VLA 后，Codex 与 CC 分别提升至 $58.0\%$ 与 $58.4\%$。

#### 3.3 实验分析

　　本节以 Harness VLA (CC) 为代表分析机理（Codex 与 CC 共享相同的框架、记忆、原语及冻结 VLA 接口，仅规划器骨干不同）。

　　发现一，规划器层面的语义重绑定恢复了任务条件控制能力。在不修改 VLA 权重的前提下，框架与端到端基线拉开了显著差距。$\pi_{\mathrm{RLinf}}$ 虽能完成标准任务，但在视觉相似而指令改变（Object-Pro），或物体布局互换（Goal-Pro）时，仍会机械重复训练期行为。Harness VLA 将语义与场景推理上移至规划器 $\Pi$：先解析指令并结合实时 RGB-D 锁定目标，再通过解析原语调整姿态，仅由 VLA 在指定绑定下执行局部接触，从而恢复了指令跟随能力。

　　发现二，规划器分阶段调用提升了冻结策略的可靠性。一方面，重排（staging）恢复了 VLA 兼容的局部状态：面对语义或布局扰动时，规划器通过解析原语调整机器人位姿，将目标重新带回 VLA 熟悉的局部观测区，本质上是学习“应在何处启动 VLA”，而非强迫策略独自吸收全局分布偏移。另一方面，重试机制将接触失败局部化：规划器观察到空抓或未完成状态后，可重整位姿并再次调用 `vla_act`，避免单次失误拖垮整条轨迹。限制最大 VLA 调用次数的实验表明，少量有针对性的调用即可超越冻结基线，增加可重试次数则能继续提升复杂任务的成功率。

　　发现三，解析原语将非接触执行与富接触控制彻底解耦。解析原语并不替代 VLA 做接触控制，而是接管自由空间移动、预备定位、朝向调整与释放动作，使 `vla_act` 专用于抓取、受限放置、开关操作和双臂交互等需要视觉-运动策略的阶段。终态归因统计显示，LIBERO-Pro 任务在建立稳定接触后大多由解析原语收尾，可接管空间大、增益最显著；而 RoboCasa365 与 RoboTwin C2R 的完成判定往往直接取决于末端接触动作，故更多在 VLA 阶段结束，这解释了其相对增益较小的原因。

　　（注：原文表 4 中 Harness VLA 在 Codex 与 CC 下的总体列数值为 $57.2\%$ 与 $48.8\%$，正文行文表述为 $57.1\%$ 与 $48.6\%$，以上按论文正文表述翻译。）

## 第 25 轮 · 提问 · 2026-12-23 14:18:10

结果的表格也画上

### 回答 · gemini-4-hydrogen · 2026-12-23 14:18:10 → 2026-12-23 14:18:54

已将第 3 章的五个完整实验结果表补入对应小节，保持首行缩进、精简表达和规范公式符号。

### 3 实验

　　本章围绕少样本（few-shot）与零样本（zero-shot）两种部署设定开展实验，并分析性能提升的作用机制。少样本设定下，智能体先在单个参考种子上探索并生成任务特定记忆（Task Specific Memory），再在新种子或扰动场景中动态重绑定执行；零样本设定下，智能体不检索目标任务的记忆，直接测试在线规划与固定原语接口的迁移能力。此外，附录还补充了以 GPT-6 Astra 为规划器的实验结果。

#### 3.1 实验设置

　　评测涵盖四类基准：桌面操作基准 LIBERO 与 LIBERO-Pro、家庭厨房基准 RoboCasa365，以及双臂迁移基准 RoboTwin C2R。在所有评测中，规划器均使用同一套固定原语库 $\mathcal{P}$，部署阶段不得新增原语。

　　各基准通过统一的 `vla_act` 接口接入各自冻结的 VLA 策略：LIBERO 与 LIBERO-Pro 采用 $\pi_{\mathrm{RLinf}}$（`pi05_libero130_fullshot` $\pi_{0.5}$-SFT 检查点），RoboCasa365 采用冻结的 RLDX-1，RoboTwin C2R 采用经后训练并冻结的 LingBot-VLA。文中 Harness VLA (Codex) 与 Harness VLA (CC) 分别对应以 Codex 和 Claude Code 为规划器的同一套框架；$\pi_{\mathrm{RLinf}}$、RLDX-1 与 LingBot-VLA 的直接评测结果则作为对应的冻结 VLA 基线。

#### 3.2 基准测试整体表现

一、带任务特定记忆的少样本评测

　　标准 LIBERO：Harness VLA (CC) 总体成功率为 $96.0\%$（$384/400$），其中 Object 达 $100.0\%$，LIBERO-10 达 $93.0\%$。对比直接运行同一冻结策略 $\pi_{\mathrm{RLinf}}$ 的 $95.3\%$，本框架在保持同等分布内性能的同时，将其封装为了可控的原语接口。

表 2：标准 LIBERO 成功率（%），每套件 100 次试验（10 任务 × 10 种子）

| 方法 | Spatial | Object | Goal | LIBERO-10 | 总体 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| OpenVLA | 84.7 | 88.4 | 79.2 | 53.7 | 76.5 |
| NORA | 85.6 | 89.4 | 80.0 | 63.0 | 79.5 |
| $\pi_0$ | 96.8 | 98.8 | 95.8 | 85.2 | 94.2 |
| $\pi_{\mathrm{RLinf}}$ | **99.0** | 96.0 | 97.0 | 89.0 | 95.3 |
| AtomVLA | 96.4 | 99.6 | **97.6** | **94.4** | **97.0** |
| Harness VLA (CC) | 97.0 | **100.0** | 94.0 | 93.0 | 96.0 |

　　LIBERO-Pro：在指令重定向（T）与物体位置互换（S）扰动下，现有端到端 VLA 急剧退化（OpenVLA、NORA 均为 $0.0\%$，$\pi_{0}$ 为 $0.3\%$，$\pi_{0.5}$ 为 $11.0\%$），此前最佳基线 RATS 在其评测子集上为 $43.8\%$，直接运行 $\pi_{\mathrm{RLinf}}$ 为 $50.0\%$。Harness VLA 在 Codex 与 CC 下分别达到 $72.1\%$ 与 $82.4\%$，总体较 RATS 提升 $38.6$ 个百分点。这表明框架学到了明确分工：规划器负责目标重绑定与解析式重排，仅将局部富接触阶段交给 VLA。

表 3：LIBERO-Pro 扰动评测成功率（%），T 为指令重定向，S 为位置互换，每格 100 次试验；“/”表示未报告

| 方法 | Spat-T | Spat-S | Obj-T | Obj-S | Goal-T | Goal-S | L10-T | L10-S | 总体 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| OpenVLA | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| $\pi_0$ | 0.0 | 0.0 | 0.0 | 2.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.3 |
| $\pi_{0.5}$ | 1.0 | 20.0 | 1.0 | 17.0 | 2.0 | 38.0 | 1.0 | 8.0 | 11.0 |
| MolmoAct | 0.0 | 0.0 | 0.0 | 6.0 | 0.0 | 0.0 | 6.0 | 0.0 | 1.5 |
| NORA | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| X-VLA | 0.0 | 0.0 | 8.0 | 2.0 | 9.0 | 1.0 | 10.0 | 0.0 | 3.8 |
| AtomVLA | 1.0 | 16.0 | 0.0 | 10.0 | 11.0 | 2.0 | 9.0 | 1.0 | 6.3 |
| Cap-X | 14.0 | 12.0 | 18.0 | 22.0 | 17.0 | 26.0 | / | / | 18.2 |
| RATS | 31.0 | 29.0 | 63.0 | 61.0 | 36.0 | 43.0 | / | / | 43.8 |
| $\pi_{\mathrm{RLinf}}$ | 42.0 | 59.0 | 71.0 | 78.0 | 45.0 | 42.0 | 49.0 | 14.0 | 50.0 |
| Harness VLA (Codex) | 81.0 | 69.0 | **94.0** | **91.0** | 75.0 | 66.0 | 52.0 | 49.0 | 72.1 |
| Harness VLA (CC) | **94.0** | **80.0** | 88.0 | 90.0 | **87.0** | **87.0** | **71.0** | **62.0** | **82.4** |

　　RoboCasa365：在包含移动底盘调度与长程复合操作的厨房任务中，直接基线 RLDX-1 总体成功率为 $30.0\%$（WorldDreamer 为 $35.3\%$）。Harness VLA 在 Codex 下达 $57.1\%$（CC 为 $48.6\%$），较 RLDX-1 提升 $27.1$ 个百分点，主要增益来自复合任务，印证了“规划器负责导航与恢复、VLA 负责局部接触”的拆解思路。

表 4：RoboCasa365 成功率（%），Harness VLA 使用 1 个参考种子探索，并在每任务 5 个保留种子上评测（共 250 次试验）

| 方法 | Atomic-Seen | Composite-Seen | Composite-Unseen | 总体 |
| :--- | :---: | :---: | :---: | :---: |
| RLDX-1 | 60.0 | 21.3 | 5.0 | 30.0 |
| WorldDreamer | 66.3 | 26.7 | 9.0 | 35.3 |
| $\pi_{0.5}$ | 39.6 | 7.1 | 1.2 | 16.9 |
| $\pi_0$ | 34.6 | 6.1 | 1.1 | 14.8 |
| Harness VLA (Codex) | **92.2** | **61.3** | 13.8 | **57.2** |
| Harness VLA (CC) | 80.0 | 47.5 | **15.0** | 48.8 |

二、无目标记忆的零样本评测

　　LIBERO-Pro Goal：在不检索目标任务记忆与全局记忆的零样本设定下，Harness VLA (CC) 在位置互换（Pos-S）和指令重定向（Task-T）上分别取得 $31.0\%$ 和 $79.0\%$，均高于 Cap-X（$25.6\%$ 与 $16.8\%$）。对比表 3 中两项均为 $87.0\%$ 的少样本结果可见：缺失记忆时，规划器仍保留了大部分语义重绑定能力（Task-T 仅降 $8$ 个百分点），但位置互换表现大幅下滑（Pos-S 降 $56$ 个百分点），说明空间扰动高度依赖探索阶段沉淀的原语编排结构。

表 5：LIBERO-Pro Goal 零样本逐任务成功率（%），不检索任务特定记忆，每任务 10 个种子

| 扰动类型 | 方法 | T0 | T1 | T2 | T3 | T4 | T5 | T6 | T7 | T8 | T9 | 平均 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 位置互换 (S) | Cap-X | 0.0 | 4.0 | 0.0 | **36.0** | 22.0 | **60.0** | 4.0 | 2.0 | 62.0 | **66.0** | 25.6 |
| 位置互换 (S) | Harness VLA (CC) | 0.0 | **10.0** | 0.0 | 20.0 | **90.0** | 0.0 | **10.0** | **80.0** | **100.0** | 0.0 | **31.0** |
| 指令重定向 (T) | Cap-X | 0.0 | 0.0 | 10.0 | 38.0 | 12.0 | 4.0 | 34.0 | 12.0 | 40.0 | 18.0 | 16.8 |
| 指令重定向 (T) | Harness VLA (CC) | **10.0** | **100.0** | **90.0** | **100.0** | **20.0** | **80.0** | **90.0** | **100.0** | **100.0** | **100.0** | **79.0** |

　　RoboTwin C2R：该基准评估“干净环境到随机化环境”的零样本迁移，即直接复用干净环境提取的任务记忆轨迹，不在随机化环境中重新探索或微调。直接运行冻结 LingBot-VLA 的成功率为 $50.4\%$，接入 Harness VLA 后，Codex 与 CC 分别提升至 $58.0\%$ 与 $58.4\%$。

表 6：RoboTwin C2R 成功率（%），50 个任务 × 每任务 5 个随机化种子

| 基准 | GR00T-N1.7 | $\pi_{0.5}$ | StarVLA | LingBot-VLA | Harness VLA (Codex) | Harness VLA (CC) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| RoboTwin C2R | 20.7 | 47.9 | 10.6 | 50.4 | 58.0 | **58.4** |

#### 3.3 实验分析

　　本节以 Harness VLA (CC) 为代表分析机理（Codex 与 CC 共享相同的框架、记忆、原语及冻结 VLA 接口，仅规划器骨干不同）。

　　发现一，规划器层面的语义重绑定恢复了任务条件控制能力。在不修改 VLA 权重的前提下，框架与端到端基线拉开了显著差距。$\pi_{\mathrm{RLinf}}$ 虽能完成标准任务，但在视觉相似而指令改变（Object-Pro），或物体布局互换（Goal-Pro）时，仍会机械重复训练期行为。Harness VLA 将语义与场景推理上移至规划器 $\Pi$：先解析指令并结合实时 RGB-D 锁定目标，再通过解析原语调整姿态，仅由 VLA 在指定绑定下执行局部接触，从而恢复了指令跟随能力。

　　发现二，规划器分阶段调用提升了冻结策略的可靠性。一方面，重排（staging）恢复了 VLA 兼容的局部状态：面对语义或布局扰动时，规划器通过解析原语调整机器人位姿，将目标重新带回 VLA 熟悉的局部观测区，本质上是学习“应在何处启动 VLA”，而非强迫策略独自吸收全局分布偏移。另一方面，重试机制将接触失败局部化：规划器观察到空抓或未完成状态后，可重整位姿并再次调用 `vla_act`，避免单次失误拖垮整条轨迹。限制最大 VLA 调用次数的实验表明，少量有针对性的调用即可超越冻结基线，增加可重试次数则能继续提升复杂任务的成功率。

　　发现三，解析原语将非接触执行与富接触控制彻底解耦。解析原语并不替代 VLA 做接触控制，而是接管自由空间移动、预备定位、朝向调整与释放动作，使 `vla_act` 专用于抓取、受限放置、开关操作和双臂交互等需要视觉-运动策略的阶段。终态归因统计显示，LIBERO-Pro 任务在建立稳定接触后大多由解析原语收尾，可接管空间大、增益最显著；而 RoboCasa365 与 RoboTwin C2R 的完成判定往往直接取决于末端接触动作，故更多在 VLA 阶段结束，这解释了其相对增益较小的原因。

　　（注：原文表 4 中 Harness VLA 在 Codex 与 CC 下的总体列数值为 $57.2\%$ 与 $48.8\%$，正文行文表述为 $57.1\%$ 与 $48.6\%$，表中与正文均保留原文数值。）

## 第 26 轮 · 提问 · 2026-12-23 14:28:33

结果表能不能画成柱状图或者统计图什么的 一对一重新画

### 回答 · gemini-4-hydrogen · 2026-12-23 14:28:33 → 2026-12-23 14:30:04

下面按论文第 3 章的 5 张结果表，一对一改画为直观的统计图（鼠标悬停可查看每个柱子的精确数值）。

先看**表 2（标准 LIBERO 成功率）**：主要对比分布内场景下，封装后的 `Harness VLA (CC)` 与直接运行同一冻结策略 $\pi_{\mathrm{RLinf}}$ 以及其他端到端 VLA 的表现。

这 5 张图与原论文表 2 ~ 表 6 一一对应，直接对照看每张表的核心结论会非常清晰：

1. **表 2 图（标准 LIBERO）**  
   在无扰动分布内测试中，各类强模型原本就已达到 $94\% \sim 97\%$。`Harness VLA (CC)` 拿到 **$96.0\%$**（Object 项更是 **$100.0\%$**），略高于直接跑同一冻结策略 $\pi_{\mathrm{RLinf}}$ 的 $95.3\%$，说明加上代理封装层**没有损失原有操作精度**。

2. **表 3 图（LIBERO-Pro，核心亮点）**  
   - OpenVLA、NORA 在这 8 项扰动下全军覆没（$0.0\%$，图中为便于阅读仅展示了 $\pi_{0.5}$ 等有得分的代表端到端基线，另有 5 个低于 $10\%$ 的方法未全部堆在图里）；  
   - 同底座冻结基线 $\pi_{\mathrm{RLinf}}$ 降到 **$50.0\%$**，而此前最强基线 RATS 为 $43.8\%$（且缺 L10 两项）；  
   - `Harness VLA (CC)` 依然保持 **$82.4\%$**，比同底座冻结策略高出 **$32.4$ 个百分点**，比 RATS 高出 **$38.6$ 个百分点**。

3. **表 4 图（RoboCasa365）**  
   - 在厨房场景下，冻结基线 RLDX-1 的瓶颈集中在复合长程任务（Composite-Seen 仅 $21.3\%$）；  
   - `Harness VLA (Codex)` 把 Atomic-Seen 拉到 **$92.2\%$**，Composite-Seen 翻近三倍到 **$61.3\%$**，总体达到 **$57.2\%$**（对比 RLDX-1 的 $30.0\%$）。

4. **表 5 图（LIBERO-Pro Goal 零样本消融）**  
   这张柱状图把两种记忆的作用拆解得非常直观：  
   - 看橙色柱（**指令重定向 Task-T**）：不带记忆也能在 10 个任务里多次拿下 $90\% \sim 100\%$，平均 **$79.0\%$**（只比带记忆的 $87.0\%$ 少 $8$ 个百分点），说明语义重绑定主要靠规划器在线推理；  
   - 看青色柱（**位置互换 Pos-S**）：呈现极端的“要么 $80\% \sim 100\%$、要么 $0\%$”两极分化，平均掉到 **$31.0\%$**（比带记忆少 $56$ 个百分点），证明空间重排严重依赖探索期沉淀的任务记忆骨架。

5. **表 6 图（RoboTwin C2R 横向对比图）**  
   在同一双臂随机化迁移测试中，利用干净环境轨迹迁移且不微调权重，就能把冻结底座 `LingBot-VLA` 的成功率从 **$50.4\%$** 推高到 **$58.4\%$**（CC）和 **$58.0\%$**（Codex）。

你可以把鼠标停在柱子上核对精确数字，或点击图例隐藏/显示某几条基线来单独对比。

本轮生成的交互图：

- [table2_standard_libero_chart](widgets/15_table2_standard_libero_chart.html)
- [table3_libero_pro_chart](widgets/16_table3_libero_pro_chart.html)
- [table4_robocasa365_chart](widgets/17_table4_robocasa365_chart.html)
- [table6_robotwin_c2r_chart](widgets/18_table6_robotwin_c2r_chart.html)
- [table5_libero_pro_goal_zeroshot_chart](widgets/19_table5_libero_pro_goal_zeroshot_chart.html)

## 第 27 轮 · 提问 · 2026-12-23 14:30:10

不好看

### 回答 · gemini-4-hydrogen · 2026-12-23 14:30:10 → 2026-12-23 14:33:12

明白。刚才那版直接用默认柱状图把 40～50 根细柱子挤在一块，颜色也太杂，看着确实乱。

我按论文图表样式一对一重画了一套**定制统计图**，换用更克制的 3 色对比（**灰色=其他基线、青色=同底座冻结策略、珊瑚红=Harness VLA**），并把最拥挤的表 3 和表 5 分别改成**热力矩阵**和**上下分面对比图**，所有数值直接标在图上。

先看 **表 2（标准 LIBERO）**：用左栏总览条 + 右栏 4 套件微进度条展示分布内性能。

这套新版统计图把原版默认柱状图的“拥挤和花哨配色”去掉了，全套采用统一的 3 色视觉编码（**灰 = 外部基线，青 = 同底座冻结策略，珊瑚红 = Harness VLA**），并针对每张表的特点选了最清爽的图型：

1. **表 2（标准 LIBERO）—— 进度条矩阵**  
   去掉堆成一团的分组柱子，直接列出总体大条 + 4 个分项微进度条，一眼就能看出 `Harness VLA (CC)` 和原冻结模型 $\pi_{\mathrm{RLinf}}$ 持平甚至略高（$96.0\%$ vs $95.3\%$）。

2. **表 3（LIBERO-Pro）—— 热力矩阵 + 右侧总体条**  
   这是原表最拥挤的一张（12 个方法 × 9 个指标）。改成热力矩阵后，上面端到端 VLA 一片白底的 $0$ 分区、中间青色的 $50\%$ 冻结区、最下方珊瑚红高亮的 $80\%+$ 区，对比感一下就出来了。

3. **表 4（RoboCasa365）—— 3 色直接标值柱状图**  
   直接把数值标在关键柱顶，能清晰看到提升主要集中在 `Atomic-Seen`（$60.0 \to 92.2$）和 `Composite-Seen`（$21.3 \to 61.3$），而 `Composite-Unseen` 依然是难点（$13.8 \sim 15.0\%$）。

4. **表 5（LIBERO-Pro Goal 零样本）—— 上下分面对比图**  
   把混在一起的 44 根柱子拆成上下两张小图：上方位置互换 `Pos(S)` 呈现出明显的“非 $100$ 即 $0$”两极分化（$31.0\%$），下方指令重定向 `Task(T)` 则是一排稳稳的高柱（$79.0\%$）。

5. **表 6（RoboTwin C2R）—— 极简横向条形图**  
   从低到高排序，同一 3 色规范直接标出百分比，不再用一堆彩虹色。

如果还有哪一张希望调整配色或改用折线 / 雷达 / 哑铃对比图，告诉我具体哪张表即可。

本轮生成的交互图：

- [table2_standard_libero_clean](widgets/20_table2_standard_libero_clean.html)
- [table6_robotwin_c2r_clean](widgets/21_table6_robotwin_c2r_clean.html)
- [table4_robocasa365_clean](widgets/22_table4_robocasa365_clean.html)
- [table5_libero_pro_goal_faceted](widgets/23_table5_libero_pro_goal_faceted.html)
- [table3_libero_pro_heatmap](widgets/24_table3_libero_pro_heatmap.html)

## 第 28 轮 · 提问 · 2026-12-23 14:33:46

有些字体都叠在一起了，很不好看 给我变成可拨动的图 下一张上一张这个，就是画一张图 但是是逐帧的那种 每一帧一个标题 你看能不能做 表i。。。。然后说明什么的

### 回答 · gemini-4-hydrogen · 2026-12-23 14:33:46 → 2026-12-23 14:35:49

已把第 3 章的 5 张结果图合并成**一个可翻页（上一张 / 下一张 + 顶部标签直达）的逐帧画廊**，每帧独立显示对应表号标题、副标题、清晰图例与底部的核心说明。

这一版专门把所有容易叠字的部位拆开了：

- **表 2（标准 LIBERO）**：左侧总体条 + 右侧 4 列微进度条，行距拉宽，文字与进度条上下分离。
- **表 3（LIBERO-Pro）**：保持 12 行热力矩阵 + 右侧总体条，每格数字居中，高分反白显示，行与行间距充足。
- **表 4（RoboCasa365）**：之前多组细柱挤在一起才导致标签叠字，这次拆成 **4 个独立横向条形子面板**（`Atomic-Seen` / `Composite-Seen` / `Composite-Unseen` / `总体`），每行一个数字，彻底消除重叠。
- **表 5（LIBERO-Pro Goal 零样本）**：拆成左右两栏横向成对条形图（左：位置互换 `Pos-S`，右：指令重定向 `Task-T`），10 个任务加平均值一目了然，数值全部标在条形右侧。
- **表 6（RoboTwin C2R）**：单栏横向条形图，直接标出相对同底座冻结策略 `LingBot-VLA` 的 `+8.0` 个百分点提升。

直接点右上角的 **“上一张 / 下一张”** 或上面的 **“表 2 ～ 表 6”** 标签即可逐帧切换查看。

本轮生成的交互图：

- [harness_vla_results_carousel](widgets/25_harness_vla_results_carousel.html)

## 第 29 轮 · 提问 · 2026-12-23 14:35:57

好看吗

![msg60_1_ae301c94.png](attachments/msg60_1_ae301c94.png)

![msg60_2_18dd63ef.png](attachments/msg60_2_18dd63ef.png)

### 回答 · gemini-4-hydrogen · 2026-12-23 14:35:57 → 2026-12-23 14:36:13 · aborted

### 回答 · kimi-k3.1-pro · 2026-12-23 14:36:13 → 2026-12-23 14:40:55

还不够好，尤其你第二张截图里，**0 值柱、数值和左边框挤在一起**；第一张也有**留白过多、迷你进度条重复、重点不突出**的问题。不是配色问题，主要是布局仍不够合理。

我重做成一版更克制的翻页图：**固定数值栏、不再把数字压在柱子上；表 5 改成哑铃对比图；所有图表都能随宽度换行。**

你截图里的问题确实存在：**表 2 偏空、表 5 的 0 值与数字重叠、长标题拥挤**。所以上一版不能算理想。

新版 **`harness_vla_results_clean_carousel_final`** 做了针对性调整：

- **表 2**：删除重复的小进度条，改为“总体横向对比 + 四套件数值矩阵”。
- **表 5**：改成哑铃图，Cap-X 与 Harness 用点表示；成功率统一放在右侧固定数值栏，**0% 也不会与图形重叠**。
- **表 3**：保留完整热力矩阵，但缩减总体对比为 4 个关键方法。
- **表 4**：拆成四个独立面板，不再把多组柱形和标签挤在一起。
- **表 6**：固定方法名、条形和数值三列，避免文字漂浮。
- 每帧顶部增加关键指标卡，直接突出 **Harness、同底座冻结策略、提升幅度**。
- 缩短面板标题，并在窄屏下自动改为单栏布局。

这版的核心改进不是换颜色，而是让**图形、标签和数值各占其位**。

本轮生成的交互图：

- [harness_vla_results_clean_carousel_final](widgets/26_harness_vla_results_clean_carousel_final.html)

## 第 30 轮 · 提问 · 2026-12-23 14:46:00

翻译4

### 回答 · kimi-k3.1-pro · 2026-12-23 14:46:00 → 2026-12-23 14:48:40

## 4 Flash Mode 与真实世界部署

　　Harness VLA 将记忆引导的原语接口扩展到两类部署：Flash Mode 直接复用预先整理好的执行流程，无需在线规划；真实机器人部署则沿用“冻结 VLA 负责局部接触、规划器负责全局协调”的分工。

### 4.1 Flash Mode

　　系统先把每个任务的成功运行整理成候选任务卡，提取原语序列，并标注各动作涉及的对象与目标位置。随后回放候选卡，保留观测成功率最高的一张，称为 Flash Mode (max)。同一任务的所有种子共用该卡，无可用任务卡则计为失败。

　　Flash Mode 适用于子目标顺序固定、对象可直接定位的简单任务，也能回放较长的固定流程；但新增子目标、调整动作顺序或处理意外失败，仍需在线规划。

　　在 LIBERO-Pro 上，Flash Mode 的成功率为 $72.63\%$（$581/800$），介于 Codex 的高推理与无推理配置之间。需要强调，Flash 的 $56.17$ 秒统计的是所选源轨迹的工具执行时间，而 Codex 的时间统计的是规划器耗时，两者口径不同，不能据此证明端到端加速。

表 7：LIBERO-Pro 成功率与执行时间。T 表示指令重定向，S 表示位置互换；每项包含 100 次试验。

| 方法 | Spat-T | Spat-S | Obj-T | Obj-S | Goal-T | Goal-S | L10-T | L10-S | 总体（%） | 时间（秒） |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Codex（高推理） | 88.0 | 88.0 | 95.0 | 98.0 | 77.0 | 56.0 | 68.0 | 58.0 | 78.50 | 529.23 |
| Codex（无推理） | 86.0 | 67.0 | 94.0 | 92.0 | 15.0 | 64.0 | 43.0 | 39.0 | 62.50 | 344.17 |
| Flash Mode (max) | 79.0 | 70.0 | 86.0 | 93.0 | 74.0 | 65.0 | 60.0 | 54.0 | 72.63 | 56.17 |

　　真实世界实验在两套双 Franka 装置上展示在线执行与 Flash 执行。在线系统中，基座和腕部相机提供策略观测，经标定的 RealSense D455 提供度量定位；Codex 搭配 GPT-5.5，按阶段停止条件调用冻结的 $\pi_{0.5}$ 桌面清理策略，完成抓取、交接和放置。解析原语负责接触前摆位、自由空间搬运和姿态调整，`vla_act` 只执行局部富接触操作，因此无需微调即可复用同一策略。

　　真实场景的复位与成功判定需要人工参与。操作员负责恢复初始物体布局并确认新试验开始；单次试验中不重置物体。只有操作员检查现场并确认目标达成后，才记录任务成功，其余执行与记忆流程与第 2 章一致。

　　定性演示中，冻结 VLA 基线执行学习过的“抓取—交接—放入篮中”流程；在线 Harness VLA 则展示了将碗改放到箱中、按指定顺序转移盘子、根据可见脏污标记分类，以及抓取失误后的恢复。Flash 演示进一步完成了将钢珠倒入接碗、用海绵擦拭手持盘子并收纳物体，这些流程均由任务卡直接驱动，无需在线规划。

## 第 31 轮 · 提问 · 2026-12-23 14:49:42

图片和表格也画上 图片的话如果不能复制那你自己画一下比较匹配的动图或者动帧

### 回答 · glm-5.3-flash · 2026-12-23 14:49:42 → 2026-12-23 14:56:34

第 4 章包含 1 个表格（表 7）和 2 个真机图（图 8 真机在线规划演示、图 9 Flash 模式演示）。我把它们做成一个**可切换的双模式画廊**：图表帧看数据，演示帧用**逐帧动画重现真机演示的任务序列**。

第 4 章的图表部分已全部补齐，做成一个**可翻页的三帧画廊**（上一帧 / 下一帧 / 自动播放 / 变速），对应原论文的 1 张表格 + 2 张真机图：

**第 1 帧 · 表 7（数据帧）**
完整还原论文的 LIBERO-Pro 成功率与时间对比：Codex 高推理 **78.50%**、Codex 无推理 **62.50%**、Flash Mode (max) **72.63%**（581/800）。珊瑚红标出 Flash 行，并在表下注明关键口径差异——**Flash 的 56.17 秒统计的是工具执行时间，Codex 的时间是规划器耗时**，两者不能直接比出“端到端加速”。

**第 2 帧 · 图 8（真机在线规划，6 步逐帧动画）**
用简笔机械臂 + 双 Franka 场景重现论文演示序列：

1. 抓取碗（`vla_act` 局部接触）
2. 双臂交接（解析原语 `move_to` / `set_gripper`）
3. 放入收纳篮（`release`）
4. **目标重定向**：指令改为“碗 → 箱”，规划器重新绑定目标
5. 按指定顺序转移盘子
6. **抓取失误恢复**：空抓被识别、重整位姿后再次调用 VLA

画面右上角显示当前步骤编号，基座相机（RealSense D455）也画了出来。

**第 3 帧 · 图 9（Flash 任务卡回放，6 步逐帧动画）**
先展示任务卡本体（JSONL 格式，空间参数用 `@bowl`、`@plate` 符号保存），然后逐帧回放：定位接碗 → 倒入钢珠（画出了下落的珠子）→ 拿起盘子 → 海绵往复擦拭 → 收纳。整帧左上角有“Flash Mode · 无在线规划”标识，突出它与图 8 的本质区别。

三帧共用一套自动播放节奏（1× / 0.75× / 1.5× 可调），也可以点顶部标签直接跳到某一帧。需要说明：真机照片无法在聊天里复现，这两段动画是**按论文图注的演示内容逐帧重绘的示意版**，物体造型做了简化。

本轮生成的交互图：

- [harness_vla_ch4_table7_and_demos](widgets/27_harness_vla_ch4_table7_and_demos.html)
