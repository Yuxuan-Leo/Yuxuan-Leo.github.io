# 识别并汇总代码

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`fd63fca0-d539-4c6e-9c20-09097f8a946e`  
> 导出时间：2026-12-31 10:33:13（北京时间）  
> 最后更新：2026-12-30 17:19:25（北京时间）  
> 17 轮提问、18 次回答、11 个交互图、30 个附件

---

## 第 1 轮 · 提问 · 2026-12-30 16:12:12

识别并汇总代码

![msg00_1_e776dec5.png](attachments/msg00_1_e776dec5.png)

![msg00_2_5a552306.png](attachments/msg00_2_5a552306.png)

![msg00_3_779895e5.png](attachments/msg00_3_779895e5.png)

![msg00_4_d12fcc07.png](attachments/msg00_4_d12fcc07.png)

![msg00_5_62b9f220.png](attachments/msg00_5_62b9f220.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 16:12:12 → 2026-12-30 16:12:39

已将 5 张截图中的代码按类别和文件识别并汇总如下（其中图 3–图 5 为 `train_ppo.py` 的连续片段，已去重拼接）：

---

### 1. PPO 核心训练流程伪代码（图 1）

```python
for batch_prompt in prompt_dataset:
    batch_response = active_model.generate(batch_prompt)
    batch_data = concat(batch_prompt, batch_response)
    batch_scores = reward_model(batch_data)

    batch_all_probs, batch_probs, batch_all_values = active_model.forward_pass(batch_data)
    ref_all_probs, ref_probs, ref_all_values = ref_model.forward_pass(batch_data)
    kls = compute_KL(batch_all_probs, ref_all_probs)
    rewards = compute_rewards(batch_scores, kls)
    advantages = compute_advantages(batch_all_values, rewards)
    returns = advantages + batch_all_values

    for i in range(epoch):
        active_all_probs, active_probs, active_all_values = active_model.forward_pass(batch_data)

        loss_state_value = torch.mean((returns - active_all_values) ** 2)
        ratio = active_probs / batch_probs
        loss_ppo = torch.mean(-advantages * ratio)
        loss = loss_ppo + value_loss_rate * loss_state_value
        loss.backward()
        optimizer.step()
        optimizer.zero_grad()
```

---

### 2. 数据文件 `queries.json`（图 2）

> 注意：文件内容为 JSON Lines（JSONL）格式（每行一个 JSON 对象），在 `train_ppo.py` 中对应路径为 `./data/queries.json`。

```json title="queries.json"
{"query": "请给出保持健康的三个方法。"}
{"query": "三原色是什么？"}
{"query": "请描述原子的结构。"}
{"query": "如何减少空气污染？"}
{"query": "描述一次你不得不做出困难决定的经历。"}
{"query": "天空为什么是蓝色的？"}
{"query": "解释为什么4/16等同于1/4？"}
{"query": "写一个关于主人公必须做出重要职业决定的第三人称叙述的短故事。"}
{"query": "请渲染一座房子的三维模型。"}
{"query": "朱利叶斯·凯撒是如何死亡的？"}
```

---

### 3. 训练脚本 `train_ppo.py`（图 3 – 图 5 汇总）

> 说明：截图中显示到第 64 行（`generation_kwargs` 字典未闭合），后续训练循环代码未在截图中出现。

```python title="train_ppo.py"
import torch
from peft import LoraConfig, TaskType
from transformers import AutoTokenizer, BitsAndBytesConfig
from trl import AutoModelForCausalLMWithValueHead, PPOConfig, PPOTrainer
from datasets import Dataset
import json

model_path = r'D:\work\models\Meta-Llama-3.1-8B-Instruct'
tokenizer = AutoTokenizer.from_pretrained(model_path, use_fast=False)
tokenizer.padding_side = "right"
tokenizer.pad_token = tokenizer.eos_token
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_use_double_quant=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16
)

peft_config = LoraConfig(
    r=8,
    target_modules=["q_proj",
                    "v_proj",
                    "k_proj",
                    "o_proj",
                    "gate_proj",
                    "down_proj",
                    "up_proj"
                    ],
    task_type=TaskType.CAUSAL_LM,
    lora_alpha=16,
    lora_dropout=0.05
)

model = AutoModelForCausalLMWithValueHead.from_pretrained(model_path,
                                                        reward_adapter="./reward_model",
                                                        peft_config=peft_config,
                                                        quantization_config=bnb_config
                                                        )
model.to("cuda")

items = []
with open("./data/queries.json", "r", encoding="utf8") as f:
    for line in f:
        items.append(json.loads(line))
queries_dataset = Dataset.from_list(items)


def collator(data):
    queries = []
    for item in data:
        queries.append(tokenizer(item["query"], return_tensors="pt")["input_ids"].squeeze().to("cuda"))
    return queries


ppo_config = PPOConfig(kl_penalty="full", ppo_epochs=3, batch_size=2, mini_batch_size=1)
ppo_trainer = PPOTrainer(config=ppo_config, model=model, ref_model=None, tokenizer=tokenizer, dataset=queries_dataset,
                         data_collator=collator)

generation_kwargs = {
    "min_length": -1,
    "top_k": 0.0,
    "top_p": 1.0,
    "do_sample": True,
    "pad_token_id": tokenizer.pad_token_id,
```

如果需要，我可以帮你把 `train_ppo.py` 第 64 行之后的 PPO 训练主循环部分补全，或逐行解释代码含义。

## 第 2 轮 · 提问 · 2026-12-30 16:12:40

追加

![msg02_1_d15e044c.png](attachments/msg02_1_d15e044c.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 16:12:40 → 2026-12-30 16:12:55

已识别新截图中的第 65–80 行，并与前面的内容合并，形成完整的 `train_ppo.py`。

### 本次追加片段（第 65–80 行）

```python
    "max_new_tokens": 32,
}

for batch in ppo_trainer.dataloader:
    query_tensors = batch

    response_tensors = ppo_trainer.generate(
        query_tensors, return_prompt=False, **generation_kwargs)
    scores = []
    for query, response in zip(query_tensors, response_tensors):
        input_ids = torch.concat([query, response], dim=0)
        input_ids = torch.unsqueeze(input_ids, dim=0)
        score = ppo_trainer.model.compute_reward_score(input_ids=input_ids)[0, -1, 0]
        scores.append(score)
    stats = ppo_trainer.step(query_tensors, response_tensors, scores)
ppo_trainer.save_pretrained("./rl_model")
```

---

### 完整汇总：`train_ppo.py`（第 1–80 行）

```python title="train_ppo.py"
import torch
from peft import LoraConfig, TaskType
from transformers import AutoTokenizer, BitsAndBytesConfig
from trl import AutoModelForCausalLMWithValueHead, PPOConfig, PPOTrainer
from datasets import Dataset
import json

model_path = r'D:\work\models\Meta-Llama-3.1-8B-Instruct'
tokenizer = AutoTokenizer.from_pretrained(model_path, use_fast=False)
tokenizer.padding_side = "right"
tokenizer.pad_token = tokenizer.eos_token
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_use_double_quant=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16
)

peft_config = LoraConfig(
    r=8,
    target_modules=["q_proj",
                    "v_proj",
                    "k_proj",
                    "o_proj",
                    "gate_proj",
                    "down_proj",
                    "up_proj"
                    ],
    task_type=TaskType.CAUSAL_LM,
    lora_alpha=16,
    lora_dropout=0.05
)

model = AutoModelForCausalLMWithValueHead.from_pretrained(model_path,
                                                        reward_adapter="./reward_model",
                                                        peft_config=peft_config,
                                                        quantization_config=bnb_config
                                                        )
model.to("cuda")

items = []
with open("./data/queries.json", "r", encoding="utf8") as f:
    for line in f:
        items.append(json.loads(line))
queries_dataset = Dataset.from_list(items)


def collator(data):
    queries = []
    for item in data:
        queries.append(tokenizer(item["query"], return_tensors="pt")["input_ids"].squeeze().to("cuda"))
    return queries


ppo_config = PPOConfig(kl_penalty="full", ppo_epochs=3, batch_size=2, mini_batch_size=1)
ppo_trainer = PPOTrainer(config=ppo_config, model=model, ref_model=None, tokenizer=tokenizer, dataset=queries_dataset,
                         data_collator=collator)

generation_kwargs = {
    "min_length": -1,
    "top_k": 0.0,
    "top_p": 1.0,
    "do_sample": True,
    "pad_token_id": tokenizer.pad_token_id,
    "max_new_tokens": 32,
}

for batch in ppo_trainer.dataloader:
    query_tensors = batch

    response_tensors = ppo_trainer.generate(
        query_tensors, return_prompt=False, **generation_kwargs)
    scores = []
    for query, response in zip(query_tensors, response_tensors):
        input_ids = torch.concat([query, response], dim=0)
        input_ids = torch.unsqueeze(input_ids, dim=0)
        score = ppo_trainer.model.compute_reward_score(input_ids=input_ids)[0, -1, 0]
        scores.append(score)
    stats = ppo_trainer.step(query_tensors, response_tensors, scores)
ppo_trainer.save_pretrained("./rl_model")
```

如果还有其他文件（如截图标签页中的 `train_reward.py`、`preference.json` 等）需要识别汇总，可以继续发图。

## 第 3 轮 · 提问 · 2026-12-30 16:20:56

给我生动讲解 PPO 流程

### 回答 · gemini-4-hydrogen · 2026-12-30 16:20:56 → 2026-12-30 16:22:05

可以把 PPO 训练大模型想象成**“考生刷题备考 + 导师团联合辅导”**的过程：模型先自己写答案，再由裁判和老学长联合打分，最后通过“小步快跑”稳步提升。

下面这张图把核心流程与你刚才代码里的变量一一对应了起来：



在这个过程里，一共有 **4 个核心角色** 协同工作（它们都对应你第一张伪代码图里的组件）：

| 角色 | 对应代码 | 形象比喻 | 职责 |
| :--- | :--- | :--- | :--- |
| **Actor（演员/策略模型）** | `active_model` | **正在备考的考生** | 看到题目（Prompt），生成回答（Response），也是最终要升级变强的模型 |
| **Reward Model（奖励模型）** | `reward_model` | **铁面裁判** | 给“题目 + 回答”打一个总分，判断回答是否符合人类偏好（是否有用、礼貌等） |
| **Reference Model（参考模型）** | `ref_model` | **刚入学时的自己（原版学长）** | 权重冻结不动，用来盯着 Actor，防止它为了讨好裁判而“放飞自我”、乱说黑话 |
| **Critic（评论家/价值头）** | `active_model` 上的 `ValueHead` | **心理预期老师** | 预测“做到这一步，正常能拿多少分”，用来衡量回答究竟是“超常发挥”还是“发挥失常” |

---

### 分步拆解 PPO 的“刷题循环”

每一批题目（`batch_prompt`）进来后，都会走完下面 4 步：

#### 第 1 步：考生作答（Rollout / 采样）
对应代码：`active_model.generate` $\rightarrow$ `concat`
* 给考生发一批题目（比如 `queries.json` 里的 *"天空为什么是蓝色的？"*）。
* 考生开动脑筋写出完整回答，把“题目 + 回答”拼成一份完整的试卷（`batch_data`）。
* 在 `train_ppo.py` 中，这一步对应 `ppo_trainer.generate(...)`。

#### 第 2 步：铁面裁判打分 + 防止“走火入魔”（Reward + KL 惩罚）
对应代码：`reward_model` + `compute_KL` $\rightarrow$ `compute_rewards`
* **裁判打分**：Reward Model 看完试卷，给出一个总分 `batch_scores`（注意在 `train_ppo.py` 第 77 行取 `[0, -1, 0]`，也就是只看回答最后一个 token 处的整句评分）。
* **KL 散度约束（防作弊神器）**：如果没有约束，考生可能发现“只要一直疯狂夸裁判好帅就能拿高分”，导致语言能力退化。于是让冻结的 `ref_model` 也算一遍每个词的概率，比较 Actor 和 Ref 的概率分布差异（`kls`）。
  $$\text{最终奖励 (rewards)} = \text{裁判打分} - \beta \cdot \text{KL 惩罚}$$
  偏离原版模型太远，就会被扣分。

#### 第 3 步：算一算“惊喜程度”（Advantage 优势函数）
对应代码：`compute_advantages` & `returns`
* 光看绝对分数容易误判：如果一道题本身就很难，拿 60 分其实算考得不错；如果一道题送分，拿 70 分反而是退步。
* 这时候 **Critic（价值头 `batch_all_values`）** 上场：它会预估每个 token 位置的“预期得分（Baseline）”。
* **优势（Advantage）= 实际回报 - 预期得分**：
  * **Advantage > 0**（超常发挥）：刚才这几个字说得比预想的好，以后多往这个方向说！
  * **Advantage < 0**（发挥失常）：比预想的差，以后少这么说！

#### 第 4 步：小步快跑，稳步更新（PPO Epochs）
对应代码：`for i in range(epoch):` 内部的反向传播
* 拿同一批试卷反复反思复盘几轮（例如 `train_ppo.py` 中设置的 `ppo_epochs=3`）。
* 为什么叫 **Proximal（近端）Policy Optimization**？关键就在这一步的 `ratio = active_probs / batch_probs`（新策略概率 / 采样时的旧策略概率）：
  * 如果某个回答带来正优势，模型会提高生成这些词的概率；但如果步子迈得太大（`ratio` 偏离 1 太远），真实实现里会用 **Clip（截断）** 把更新幅度锁在 $[1-\epsilon, 1+\epsilon]$ 之间，**防止一次更新把模型“改崩”**。
* 同时，损失函数 `loss = loss_ppo + value_loss_rate * loss_state_value` 会**双管齐下**：
  1. `loss_ppo`：教 **Actor** 怎么答得更好；
  2. `loss_state_value`：教 **Critic** 把预期分数猜得更准（`returns - active_all_values` 的均方误差）。

---

### 顺便看看你截图代码里的一个小细节

结合你的 `train_ppo.py` 截图，有两点可以直观对应上：
1. **`ref_model=None`**：在 `trl` 的 `PPOTrainer` 里，因为模型用了 **LoRA（`peft_config`）**，所以不需要在显存里再单独加载一个 8B 的 `ref_model`。它只需要在计算 `ref` 概率时临时关掉 LoRA 适配器，底座模型本身就是天然的“原版学长”，非常省显存！
2. **`reward_adapter="./reward_model"`**：同理，裁判也是挂在同一个底座模型上的另一个 LoRA 适配器，调用 `compute_reward_score` 时切换过去打分即可。

本轮生成的交互图：

- [ppo_rlhf_pipeline](widgets/01_ppo_rlhf_pipeline.html)

## 第 4 轮 · 提问 · 2026-12-30 16:31:05

可以再详细点

![msg06_1_c8111657.png](attachments/msg06_1_c8111657.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 16:31:05 → 2026-12-30 16:31:59

我们把镜头拉近到**“每一个字（Token）的微观世界”**，沿着你截图里的 `train_ppo.py` 和伪代码，跟踪一道具体题目（比如 *"天空为什么是蓝色的？"*）在 PPO 里走完的完整生命周期。

---

### 零、开跑之前：同一个 8B 模型如何“一人分饰四角”？

在传统印象里，PPO 需要同时在显存里塞进 **Actor、Critic、Reference、Reward** 四个大模型，4 个 8B 模型直接把消费级显卡撑爆。但看你截图里的 `train_ppo.py` 第 12–38 行，作者用了一个非常巧妙的**“底座共享 + 外挂切换”**方案：

1. **共享底座（4-bit 量化）**：用 `BitsAndBytesConfig` 把 `Meta-Llama-3.1-8B-Instruct` 压缩塞进显存，**只存一份冻结的底座权重**。
2. **四个角色各挂一个轻量插件**：
   * **Reference Model（原版学长）**：就是**裸的底座本身**（所以代码里 `ref_model=None`，需要它时直接把 LoRA 暂时关掉即可，零额外显存）。
   * **Actor（考生）**：底座 + `peft_config` 定义的 **LoRA 适配器**（只微调那几个 `q_proj/v_proj/...` 矩阵）。
   * **Critic（心理预期老师）**：`AutoModelForCausalLMWithValueHead` 在底座顶部多焊了一个**线性打分头（Value Head）**，负责给每个字预测“期望得分”。
   * **Reward Model（铁面裁判）**：`reward_adapter="./reward_model"`，训练好的一组**裁判 LoRA 权重**，打分时临时切换挂载上去。

---

### 一、第一阶段：采样作答与“保留现场”（Rollout）

对应伪代码第 1–6 行 / `train_ppo.py` 第 68–72 行：

1. **随机探索作答（`active_model.generate`）**
   注意代码里 `generation_kwargs` 设置了 `"do_sample": True` 和 `"top_p": 1.0`。这不是考试，而是**练习**——必须允许模型带点随机性去尝试不同的措辞（Exploration），才有机会撞出比以前更好的答案。
   假设模型针对 *"天空为什么是蓝色的？"* 生成了 4 个 Token：`["由于", "瑞利", "散射", "<eos>"]`。
2. **拼接完整试卷（`batch_data`）**
   把 Prompt 和 Response 拼成一条完整序列（`torch.concat([query, response])`）。
3. **关键动作：拍下“作案现场快照”**
   模型用当前参数把完整序列重新前向传播一遍（`forward_pass`，此时**关闭梯度**）：
   * **`batch_all_probs`**：形状 `[batch, 序列长度, 词表大小]`，记录生成每个字时，词表里所有候选词的概率分布（后面算 KL 散度用）。
   * **`batch_probs`**：形状 `[batch, 序列长度]`，只抽取出**当时实际选中的那个字**的概率（比如选 `"瑞利"` 的概率是 `0.35`）。它代表**旧策略 $\pi_{\text{old}}$**。
   * **`batch_all_values`**：Critic 给每个位置打的“预期总分” $V(s_t)$。
   * 同时让 `ref_model`（关掉 LoRA 的原版底座）也算一遍，得到 `ref_all_probs`。

---

### 二、第二阶段：裁判打分 + KL 惩罚（构造每个字的即时奖励）

对应伪代码第 7–8 行 / `train_ppo.py` 第 73–78 行。这里有一个 RLHF 最核心的难题：**裁判只给整句话打 1 个总分，但训练需要知道每个字表现如何。**

请看下面这张 Token 级的奖励流转图：

```svg
```

*注：下面先通过图示把第 2 步（Reward + KL）与第 3 步（GAE 优势）串起来看：*

## 第 5 轮 · 提问 · 2026-12-30 16:32:05

画图 画动图

### 回答 · gemini-4-hydrogen · 2026-12-30 16:32:05 → 2026-12-30 16:33:23

上面这个动态交互图会按 **5 个阶段自动循环播放**（你也可以随时点击上方按钮切换或暂停），配合底部 `Token 1 ~ Token 4` 卡片里的数值变化，可以直观看到一次完整的 PPO 更新里每一个词经历了什么：

1. **阶段 1 · 采样作答（`Rollout`）**
   Actor 开启 `do_sample=True` 写出回答 `["由于", "瑞利", "散射", "EOS"]`。同时记录下生成每个词时的**旧策略概率 $\pi_{\text{old}}$**（例如 `"瑞利"` 当时只有 `0.35` 的概率被抽中，算是一次大胆的好尝试）。

2. **阶段 2 · 裁判打分 + KL 惩罚（`Reward & KL`）**
   完整序列会同时送给三个模块评估：
   * **Reward 裁判**：只在最后一个 Token（`EOS`）处给出整句话的总分 `+2.40`，前面几个词裁判打分为 `0`。
   * **Ref 原版底座**：关掉 LoRA 算一次原版概率，对比出每个词的偏离程度（KL 惩罚）。例如 `"瑞利"` 偏离原版稍大，被扣了 `-0.08`。
   * **合成每个词的即时奖励 $r_t$**：前面词的即时奖励就是纯 KL 惩罚，最后一个词才是 `裁判总分 + KL 惩罚`（`+2.39`）。

3. **阶段 3 · 从后往前算优势（`GAE`）**
   虽然高分 `+2.40` 是在结尾拿到的，但真正立功的是第 2 个词 `"瑞利"`！
   * **GAE（广义优势估计）**会像“功劳倒推”一样，把结尾的 `+2.39` 折扣传递回前面的词，算出每个词的**实际回报（`returns`）**；
   * 再减去 **Critic** 对该位置的**预期得分 $V_t$**，得到惊喜度 **$A_t$（`advantages`）**——可以看到 `"瑞利"` 的预期分不高（`1.45`），实际却带来了 `2.10` 的回报，因此惊喜度高达 `+0.65`！

4. **阶段 4 · 近端限幅更新（`PPO Epochs`）**
   用同一批数据循环训练 `ppo_epochs=3` 轮：
   * 每次重新算一次新策略概率 $\pi_{\text{new}}$，计算比值 $\text{ratio} = \pi_{\text{new}} / \pi_{\text{old}}$；
   * 因为 `"瑞利"` 的优势很大，梯度想猛烈拉高它的概率，但 **Clip 机制**把比值死死卡在 `[0.8, 1.2]` 区间内（图里 `0.35 -> 0.42` 刚好触及 `1.20` 上限，不再继续猛冲），保证模型稳步进化而不崩坏；
   * 同时 **Critic** 也会用 `returns` 和预测值 $V_t$ 的均方误差来校准自己，下次猜预期分更准。

5. **阶段 5 · 闭环进入下一批（`Loop`）**
   Actor 和 Critic 权重更新完毕，回到顶部从 `ppo_trainer.dataloader` 取下一批 Prompt，开启新一轮循环。

本轮生成的交互图：

- [ppo_animated_flow](widgets/02_ppo_animated_flow.html)

## 第 6 轮 · 提问 · 2026-12-30 16:42:58

画一下这个

![msg10_1_add57b56.png](attachments/msg10_1_add57b56.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 16:42:58 → 2026-12-30 16:44:21

已按照你截图中的完整结构与交互逻辑，重绘并增强了 **PPO-RLHF 完整训练闭环交互动图**。

你可以直接这样交互操作：
- **点击顶部栏**（`全览`、`0·模型` ～ `6·闭环`）或**直接点击图中的任意模块卡片**，高亮聚焦对应角色与阶段，并实时更新底部的原理说明；
- 点击 **自动 / 暂停** 或 **← / 下一步 →**，按闭环顺序逐帧演示从 `Rollout 采样` → `KL 奖励塑形` → `逆序 GAE` → `PPO-Clip` → `联合反传` → `On-Policy 同步闭环` 的完整数据接力过程。

本轮生成的交互图：

- [ppo_rlhf_closed_loop_interactive](widgets/03_ppo_rlhf_closed_loop_interactive.html)

## 第 7 轮 · 提问 · 2026-12-30 16:46:15

第一上一步和下一步 button 不对称，第二 很多不要没有用 Latex 渲染 第三排版 第四再直观一些

![msg12_1_4c0133e7.png](attachments/msg12_1_4c0133e7.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 16:46:15 → 2026-12-30 16:47:39

已根据你的 4 点建议全面重构了这个交互动图：

1. **按钮对称**：顶部控制区把 `← 上一步` 和 `下一步 →` 设为等宽对称按钮，并与右侧的 `0·模型 ～ 6·闭环` 阶段按钮分列对齐，视觉不再拥挤。
2. **公式规范排版**：在图内用斜体衬线体、规范上下标和标准数学符号（如 $\pi_{\text{ref}}$、$D_{\text{KL}}(\pi_\theta \parallel \pi_{\text{ref}})$、$\delta_t = r_t + \gamma V_{t+1} - V_t$、$\rho_t = \pi_\theta / \pi_{\theta_{\text{old}}}$）替换了原来的纯文本下划线写法（说明：内嵌交互微件本身在无网络的沙盒中运行，无法外链 KaTeX/MathJax，下面正文中的完整公式也一并用标准 LaTeX 补全）。
3. **重排自适应布局**：将原来整张写死的 SVG 改为响应式 HTML 网格卡片 + 独立流动连线，文字不再挤压或越界，箭头与卡片边距对齐。
4. **更直观的 Token 级实时追踪**：在闭环正中央嵌入了 **「因为 | 光的 | 散射 | 。」** 4 个 Token 的动态追踪条，每切换一步，4 个词的概率 $p_{\text{old}}$、KL 惩罚 $D_{\text{KL}}$、优势 $A_t$、截断比 $\rho_t$ 与价值修正都会同步变化，一眼看清“句末总分 $+3.80$ 是如何一步步倒推并精准强化「散射」这个关键科学词的”。

---

### 完整数学公式对照（LaTeX 版）

* **② 逐词奖励塑形（Reward Shaping）**：
  $$r_t = -\beta \cdot D_{\text{KL}}\!\left(\pi_\theta(\cdot \mid s_t) \parallel \pi_{\text{ref}}(\cdot \mid s_t)\right) + S_t, \quad S_t = \begin{cases} 0, & t < T \\ R_\phi(x, y), & t = T \end{cases}$$

* **③ 逆序 GAE 优势估计与价值标签**：
  $$\delta_t = r_t + \gamma V_\psi(s_{t+1}) - V_\psi(s_t), \qquad A_t = \delta_t + \gamma\lambda A_{t+1}, \qquad V_{\text{label}} = A_t + V_{\text{old}}(s_t)$$

* **④ Actor 策略损失（PPO-Clip）**：
  $$\rho_t = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}, \qquad L_{\text{ppo}}(\theta) = -\mathbb{E}_t\left[\min\Big(\rho_t A_t,\ \text{clip}(\rho_t, 1-\varepsilon, 1+\varepsilon) A_t\Big)\right]$$

* **⑤ Critic 价值损失与联合目标**：
  $$L_{\text{vf}}(\psi) = \frac{1}{2}\mathbb{E}_t\left[\left(V_\psi(s_t) - V_{\text{label}}\right)^2\right], \qquad L_{\text{total}} = L_{\text{ppo}}(\theta) + 0.1 \cdot L_{\text{vf}}(\psi)$$

本轮生成的交互图：

- [ppo_rlhf_visual_loop](widgets/04_ppo_rlhf_visual_loop.html)

## 第 8 轮 · 提问 · 2026-12-30 16:47:58

![msg14_1_a0a9ef4e.png](attachments/msg14_1_a0a9ef4e.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 16:47:58 → 2026-12-30 16:49:02

感谢截图反馈！已经修复：
1. **释放 Token 追踪条宽度**：把「因为 | 光的 | 散射 | 。」4 个 Token 追踪卡从狭窄的中缝移出来，铺满整个卡片宽度，并加上 `white-space: nowrap`，不再出现 `V_label:` 被折行截断的情况。
2. **补全所有公式上下标**：将动态脚本里的 `V_label`、`p_old`、`D_KL`、`A_1` 等纯文本下划线全部替换为斜体衬线体加正规下标（如 $V_{\text{label}}$、$p_{\text{old}}$、$D_{\text{KL}}$、$A_1$），与上下卡片风格保持统一。

本轮生成的交互图：

- [ppo_rlhf_visual_loop_v2](widgets/05_ppo_rlhf_visual_loop_v2.html)

## 第 9 轮 · 提问 · 2026-12-30 16:49:51

x y 要举例举例，P2这几个 p 也要具体举例说明什么含义 包括后面的每个符号也都要具体举例 并说明

![msg16_1_08d0c79d.png](attachments/msg16_1_08d0c79d.png)

![msg16_2_18f59ed3.png](attachments/msg16_2_18f59ed3.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 16:49:51 → 2026-12-30 16:50:40

下面我们用**同一个具体例子**贯穿到底，手把手把图里的**每一个符号**（包括好几个容易混淆的 $p$）拆开算给你看。

---

### 先设定一个贯通全场的具体例子

* **输入题目 $x$（Prompt）**：`"天空为什么是蓝色的？"`
* **模型回复 $y$（Response）**：模型共吐出 4 个 Token（词元）：
  $$y = [\underbrace{\text{"因为"}}_{t=1},\ \underbrace{\text{"光的"}}_{t=2},\ \underbrace{\text{"散射"}}_{t=3},\ \underbrace{\text{"。"}}_{t=4}]$$
* 下面我们重点盯住第 3 个词 **$t=3$：`"散射"`**（前面上下文是 `"天空为什么是蓝色的？因为光的"`），看每个符号在它身上代表什么具体数字。

---

### 阶段 0：四个模型角色符号

| 符号 | 名称 | 具体是什么（对应你的 `train_ppo.py`） |
| :--- | :--- | :--- |
| $\pi_{\text{ref}}$（或 $\theta'$） | **基准模型**（冻结） | 刚加载进来的原版 `Meta-Llama-3.1-8B-Instruct` 底座（关闭 LoRA）。它代表“没做 RLHF 之前老实本分的说话方式”。 |
| $R_\phi$（或 RM） | **奖励模型**（冻结） | `./reward_model` 里的评分适配器。专门用来判断回答好不好，只打分、不修改自身权重。 |
| $\pi_\theta$（或 $\theta$） | **策略模型 / Actor**（可训） | 底座 + 正在训练的 LoRA。负责生成回答，是我们要培养升级的主角。 |
| $V_\psi$ | **价值模型 / Critic**（可训） | 焊在模型顶部的 `ValueHead` 线性层。负责猜“照目前这么答下去，最后大概能拿几分”。 |

---

### 阶段 ①：Rollout 采样里的 $x, y$ 与各种 $p$

这一步的目标是**做题并拍下“作案现场快照”**。

1. **$x$ 与 $y$**：
   * $x =$ `"天空为什么是蓝色的？"`
   * $y =$ `"因为光的散射。"`（4 个词）
2. **$\theta_{\text{old}}$**：
   * 采样生成 $y$ 那一瞬间，Actor 模型定格下来的参数版本快照。
3. **$\log p_{\text{old}}$ 与 $p_{\text{old}}$（旧策略选中该词的概率）**：
   * **含义**：在刚才采样写答案时，面对 `"天空为什么是蓝色的？因为光的"`，词表里有十几万个候选词，当前模型 $\theta_{\text{old}}$ 决定写 `"散射"` 的概率。
   * **具体举例**：假设 $p_{\text{old}}(\text{"散射"}) = 0.31$（31% 概率选了它），计算机为了防下溢和方便加减，存它的自然对数：
     $$\log p_{\text{old}} = \ln(0.31) \approx -1.17$$
4. **$\log p_{\text{ref}}$ 与 $p_{\text{ref}}$（原版模型选中该词的概率）**：
   * **含义**：把完全同一句话喂给**冻结的原版学长** $\pi_{\text{ref}}$，问它：“如果换成你，写到 `"因为光的"` 后面有多大概率接 `"散射"`？”
   * **具体举例**：假设原版模型比较保守，它给 `"散射"` 的概率只有 $p_{\text{ref}}(\text{"散射"}) = 0.19$，对数为：
     $$\log p_{\text{ref}} = \ln(0.19) \approx -1.66$$
   * **为什么同时存这俩 $p$？** 一对比就发现，$0.31 > 0.19$，说明训练中的模型比原版更倾向于说出专业词 `"散射"`；如果偏得太离谱（比如 $p_{\text{old}}=0.99$ 而 $p_{\text{ref}}=0.0001$），下一步就要罚款。
5. **$V_{\text{old}}$（旧预期价值）**：
   * **含义**：写到第 $t$ 个词时，Critic 老师估算“这句话最后大概能得多少总分”。
   * **具体举例**：写到 `"散射"`（$t=3$）时，Critic 预估最终总分 $V_3 = 2.40$；写到 `"。"`（$t=4$）时，已经快收尾了，它预估 $V_4 = 3.10$。
6. **RM 总分（$S_T$）**：
   * **含义**：把完整的 `"天空为什么是蓝色的？因为光的散射。"` 交给裁判 RM，裁判只看最后一个字 `"。"` 的特征，给出整句话的一个总分。
   * **具体举例**：$S_1 = 0,\ S_2 = 0,\ S_3 = 0,\ S_4 = +3.80$（见代码 `compute_reward_score(...)[0, -1, 0]`）。

---

### 阶段 ②：Reward 塑形里的 $D_{\text{KL}}, \beta, S_t, r_t$

| 符号 | 含义 | 具体举例与计算 |
| :--- | :--- | :--- |
| $D_{\text{KL}}$ | **KL 散度**（偏离惩罚项） | 对比当前模型与原版模型在每个词上的概率差距。例如在 `"散射"` 处，近似有 $\ln\frac{p_{\text{old}}}{p_{\text{ref}}} = -1.17 - (-1.66) \approx 0.49$（全词表算得约 $D_{\text{KL}} = 0.50$）；而在常规词 `"。"` 处几乎没偏离，$D_{\text{KL}} = 0.05$。 |
| $\beta$ | **KL 惩罚系数** | 决定惩罚有多狠的超参数，图里设为 $\beta = 0.2$。 |
| $S_t$ | **第 $t$ 步的裁判得分** | 只有句末有分：$S_3 = 0$，$S_4 = +3.80$。 |
| $r_t$ | **第 $t$ 步的即时奖励** | 公式：$r_t = -\beta \cdot D_{\text{KL}} + S_t$<br>• 第 3 步 `"散射"`：$r_3 = -0.2 \times 0.50 + 0 = \mathbf{-0.10}$（因为还没写完，只扣了一点偏离费）<br>• 第 4 步 `"。"`：$r_4 = -0.2 \times 0.05 + 3.80 = \mathbf{+3.79}$（拿到裁判高分！） |

---

### 阶段 ③：逆序 GAE 里的 $\delta_t, \gamma, \lambda, A_t, V_{\text{label}}$

虽然高分 `+3.79` 写在句号上，但功劳属于前面的 `"散射"`。这一步**从后往前倒推功劳**：

1. **$\gamma$（折扣因子）**：
   * **含义**：未来的奖励折算到现在值多少钱。大模型回复很短，通常取 $\gamma = 1.0$（不打折，句尾总分全额算进前面词的账上）。
2. **$\delta_t$（单步 TD 误差，“眼前这一小步的惊喜”）**：
   * **公式**：$\delta_t = r_t + \gamma V_{t+1} - V_t$（即“实得奖励 + 下一步新预期 − 这一步老预期”）。
   * **具体计算**：
     * 先算句末 $t=4$ `"。"`（后面没词了，所以 $V_5 = 0$）：
       $$\delta_4 = r_4 + 1.0 \times V_5 - V_4 = 3.79 + 0 - 3.10 = \mathbf{+0.69}$$
       （原以为拿 3.10，实际拿了 3.79，比预期多出 +0.69）
     * 再算 $t=3$ `"散射"`：
       $$\delta_3 = r_3 + 1.0 \times V_4 - V_3 = -0.10 + 3.10 - 2.40 = \mathbf{+0.60}$$
       （写了 `"散射"` 后，预期总分直接从 2.40 跳涨到 3.10，净赚 +0.60）
3. **$\lambda$（GAE 平滑系数）与 $A_t$（优势函数 Advantage）**：
   * **含义**：把“眼前惊喜 $\delta_t$”和“后面步骤的惊喜 $A_{t+1}$”按衰减系数 $\lambda = 0.95$ 累加起来，得到这个词**最终总功劳 $A_t$**。
   * **公式与计算**：$A_t = \delta_t + \gamma \lambda A_{t+1}$
     * 第 4 步：$A_4 = \delta_4 = \mathbf{+0.69}$
     * 第 3 步 `"散射"`：
       $$A_3 = \delta_3 + 1.0 \times 0.95 \times A_4 = 0.60 + 0.95 \times 0.69 \approx \mathbf{+1.26}$$
     * **结论**：$A_3 = +1.26 > 0$，说明说出 `"散射"` 这个词**远远超出预期**，是大功臣！如果 $A_t < 0$，就说明这个词说得不如平均水平，以后要少说。
4. **$V_{\text{label}}$（价值监督标签）**：
   * **公式与计算**：$V_{\text{label}} = A_t + V_{\text{old}}$
   * **具体举例**：对于 `"散射"`，$V_{\text{label},3} = 1.26 + 2.40 = \mathbf{3.66}$。相当于事后告诉 Critic：“其实写到 `"散射"` 这儿的时候，真实能拿到的总分值 3.66 分，你刚才猜 2.40 分猜低了！”

---

### 阶段 ④：Actor 更新里的 $p_{\text{new}}, \rho_t, \varepsilon, L_{\text{ppo}}$

拿到功劳簿 $A_t$ 后，开始对同一批数据循环优化（比如 `ppo_epochs = 3` 轮），这一步出现**第三个 $p$**：

| 符号 | 含义 | 具体举例与计算 |
| :--- | :--- | :--- |
| $p_{\text{new}}$（或 $\pi_\theta$） | **更新后的新策略概率** | 经过一两轮梯度下降后，再问 Actor：“现在你有多大概率选 `"散射"`？”假设从原来的 $0.31$ 涨到了 **$p_{\text{new}} = 0.40$**。 |
| $\rho_t$（`ratio`） | **新旧概率比** | 公式：$\rho_t = \frac{p_{\text{new}}}{p_{\text{old}}} = \exp(\log p_{\text{new}} - \log p_{\text{old}})$<br>具体例子：$\rho_3 = \frac{0.40}{0.31} \approx \mathbf{1.29}$（概率暴涨到了原来的 1.29 倍）。 |
| $\varepsilon$ | **Clip 截断阈值** | 通常设 $\varepsilon = 0.2$，规定新概率最多只能在旧概率的 $[1-\varepsilon,\ 1+\varepsilon] = \mathbf{[0.80,\ 1.20]}$ 倍范围内变动。 |
| $L_{\text{ppo}}$ | **Actor 裁剪损失** | 公式：$L_{\text{ppo}} = -\min\big(\rho_t A_t,\ \text{clip}(\rho_t, 1-\varepsilon, 1+\varepsilon) A_t\big)$<br>具体例子：因为 $\rho_3 = 1.29 > 1.20$，被强行截断成 $1.20$！此时损失函数变成 $-1.20 \times 1.26$（不再随 $p_{\text{new}}$ 变大而减小），**梯度瞬间归零**——这就叫“表扬功臣，但绝不让模型一次冲太猛而崩坏”。 |

---

### 阶段 ⑤ & ⑥：Critic 损失与闭环里的 $L_{\text{vf}}, L_{\text{total}}, K$

1. **$L_{\text{vf}}$（价值预测损失）**：
   * **含义**：Critic 新预测的值 $V_\psi$ 和事后标准答案 $V_{\text{label}}$ 之间的均方误差。
   * **具体举例**：假如第 3 步 Critic 刚调整到预测 $V_\psi = 2.60$，离答案 $V_{\text{label},3} = 3.66$ 还差一截：
     $$L_{\text{vf},3} = \frac{1}{2}(2.60 - 3.66)^2 = \frac{1}{2}(-1.06)^2 \approx \mathbf{0.56}$$
2. **$L_{\text{total}} = L_{\text{ppo}} + 0.1 \cdot L_{\text{vf}}$（联合总损失）**：
   * **为什么乘 `0.1`？** 因为 Actor 和 Critic 共用同一套 LoRA 权重。Critic 初期猜分很不准，误差经常很大（比如 0.56），如果不乘 `0.1` 压低权重，Critic 的大梯度会把用来生成语言的 LoRA 参数冲歪。
3. **$K$（`ppo_epochs`）与 On-Policy 同步 $\theta \to \theta_{\text{old}}$**：
   * **含义**：在你的 `train_ppo.py` 第 55 行设置了 `ppo_epochs=3`（即 $K=3$），表示这批 `"因为 | 光的 | 散射 | 。"` 的数据会打乱分成小批（`mini_batch_size=1`）反复训练 3 轮。
   * **用完即弃**：3 轮结束后，模型已经变成了新样子，旧的 $p_{\text{old}}, V_{\text{old}}$ 全部作废丢弃；把最新的参数 $\theta$ 固定为下一轮的 $\theta_{\text{old}}$，重新从 `queries.json` 抽下一批题目，开始新一轮 Rollout。

---

### 一句话区分三个容易混的 $p$

* **$p_{\text{ref}}$**（原版学长）：冻结不动，永远问“原始大模型有多大概率说这个词？”（用来算 **KL 罚款**）
* **$p_{\text{old}}$**（采样快照）：写答案那一刻的概率，整个 $K=3$ 轮小批更新期间固定不变（用来做 **比例尺分母**）
* **$p_{\text{new}}$**（正在更新）：每一步梯度更新后实时变化的最新概率（用来做 **比例尺分子 $\rho_t = p_{\text{new}}/p_{\text{old}}$**）

## 第 10 轮 · 提问 · 2026-12-30 16:50:43

嵌入到动图中

### 回答 · gemini-4-hydrogen · 2026-12-30 16:50:43 → 2026-12-30 16:52:28

已将具体例子和全部符号推导直接嵌入到交互动图中：

1. **贯穿全场的具体算例**：在闭环与底部追踪区直接固定了 $x =$「天空为什么是蓝色的？」→ $y =$「因为 | 光的 | **散射** | 。」，并将第 3 个词 **「散射」** 设为高亮追踪点，每切换一步都能看到它对应的真实数值演变。
2. **并排区分三个容易混的 $p$**：在逐词追踪条下方增加了三列对照卡，同时对比「散射」一词上的 **$p_{\text{ref}}$（原版 0.19）**、**$p_{\text{old}}$（采样快照 0.31）** 和 **$p_{\text{new}}$（更新后 0.40）**。
3. **分步符号辞典自动联动**：最下方的说明栏会随当前步骤（`0·模型 ～ 6·闭环`）动态切换，把该步用到的每一个符号（$x, y, \log p_{\text{old}}, \log p_{\text{ref}}, D_{\text{KL}}, \beta, S_t, r_t, \delta_t, \gamma, \lambda, A_t, V_{\text{label}}, \rho_t, \varepsilon, L_{\text{ppo}}, L_{\text{vf}}, K$）逐一给出算式与代入结果。

本轮生成的交互图：

- [ppo_rlhf_concrete_animated](widgets/06_ppo_rlhf_concrete_animated.html)

## 第 11 轮 · 提问 · 2026-12-30 16:57:19

为啥是一个散射一个句号 这对么

![msg20_1_a02e5d86.png](attachments/msg20_1_a02e5d86.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 16:57:19 → 2026-12-30 16:57:43

**完全正确！** 这两个框故意写得不一样，恰恰体现了 PPO-RLHF 中两个冻结模型的**工作方式有本质区别**：

1. **基准模型 $\pi_{\text{ref}}$ 是“逐字对比”**（每个词都有概率）
2. **裁判模型 $R_\phi$ 是“看完一整句，只在最后一个字打总分”**（前面全是 0，只有句末有分）

---

### 为什么基准 $\pi_{\text{ref}}$ 写「散射」？

因为 $\pi_{\text{ref}}$ 本质上是个**语言模型（LM Head）**，它在**每一个位置**都会算出预测概率：
* $t=1$「因为」：$p_{\text{ref}} = 0.68$
* $t=2$「光的」：$p_{\text{ref}} = 0.39$
* **$t=3$「散射」：$p_{\text{ref}} = 0.19$**（图里只是顺手挑了重点词 $t=3$ 来举例）
* $t=4$「。」：$p_{\text{ref}} = 0.84$

也就是说，$\pi_{\text{ref}}$ 对这 4 个字**全部都要算一遍**，用来对比当前模型有没有说胡话。

---

### 为什么裁判 $R_\phi$ 只在句末「。」打分？

因为 Llama 这类大模型使用的是**因果注意力（从左往右看，后面的词看不到，前面的词已看完）**：
* 当模型读到第 3 个字「散射」时，句子还没结束，万一第 4 个字接了个「不存在」变成“因为光的散射不存在”，整句话就全错了！所以裁判在中间字**没法给整句打分**。
* 只有到了**最后一个 Token**（例句里的「。」或结束符 `<eos>`），模型才终于看完了**完整的问题 + 完整的回答**，此时才由它吐出整句话的唯一总分 $+3.80$。

这和你前面发的 `train_ppo.py` 截图**第 77 行代码**完全对应：
```python
score = ppo_trainer.model.compute_reward_score(input_ids=input_ids)[0, -1, 0]
```
这里面切片取的 **`-1`**，意思就是**只拿整句话最后一个 Token 位置上的打分**！

---

### 这恰恰解释了为什么后面必须有「③ 逆序 GAE」

正因为出现这种“不对称”：
* 裁判 $R_\phi$ 只在**句末「。」**给了 $+3.80$ 分，关键科学词**「散射」**本身拿到的裁判分是 $0$；
* 所以才需要第 ③ 步**逆序 GAE**，把「。」拿到的高分功劳**从后往前倒推回「散射」身上**（算出 $A_3 = +1.26$），让 Actor 知道真正该提拔的是「散射」这个词，而不是光去奖励画句号。

## 第 12 轮 · 提问 · 2026-12-30 17:01:11

KL 散度没有详细展开计算 第二没有用 Latex，第三你这几个数字好像不符合实际 0.19 这个是个很低的概率怎么能让 0.31 提高呢， 第四你没有说明 St

![msg22_1_3c50d8d8.png](attachments/msg22_1_3c50d8d8.png)

![msg22_2_73530e26.png](attachments/msg22_2_73530e26.png)

![msg22_3_d2f0affc.png](attachments/msg22_3_d2f0affc.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 17:01:11 → 2026-12-30 17:02:56

这 4 个问题抓得非常准，下面逐一核对并说明我在最新版动图和公式里的修改：

---

### 1. 为什么之前 `$0.19$` 和 `$0.31$` 让你觉得别扭？
你说得对，我把数字重新改成了更符合直觉的**“训练中段算例”**，并理清因果关系：
* **并不是 `$p_{\text{ref}}$` 去推高 `$p_{\text{old}}$`**，正相反：
  * **推高概率的唯一动力是 RM 裁判的高分**（`$S_4 = +3.80$`）——因为说对了「散射」整句话拿了高分，所以强化学习鼓励多说「散射」；
  * **原版模型 `$\pi_{\text{ref}}$` 起的是“温和刹车”作用**——防止模型为了讨好裁判把概率一路飙到 `$0.999$` 把语言说僵。
* 新算例的数字逻辑现在完全自洽：
  * 原版底座对「散射」本来就有不错的概率 **`$p_{\text{ref}} = 0.40$`**（比「折射」`$0.35$`、「反射」`$0.25$` 都高）；
  * 经过前面几轮训练，Actor 已将它学到了 **`$p_{\text{old}} = 0.60$`**；
  * 这一轮因为 RM 给了 `$+3.80$` 高分（经 GAE 传回优势 `$A_3 = +1.22$`），Actor 继续把概率推升到 **`$p_{\text{new}} = 0.75$`**（触及 `$1.20$` 倍 Clip 上限）。

---

### 2. 全词表 `$D_{\text{KL}}$` 散度到底怎么展开算？（对应你代码里的 `kl_penalty="full"`）
你在 `train_ppo.py` 第 55 行设置了 **`kl_penalty="full"`**，意思是**不是只看选中的那一个词**，而是要把词表里**每一个候选词 `$v$` 的概率差异**全算一遍再求和：

$$D_{\text{KL}}\!\left(\pi_\theta(\cdot \mid s_t) \parallel \pi_{\text{ref}}(\cdot \mid s_t)\right) = \sum_{v \in \text{Vocab}} p_\theta(v) \ln\frac{p_\theta(v)}{p_{\text{ref}}(v)}$$

动图新增的 **「全词表 KL 散度展开计算」** 面板用 3 个候选词做了真实数值演示（在 `$t=3$` 位置，前文是 `因为光的`）：

| 候选词 `$v$` | Actor 概率 `$p_\theta(v)$` | 原版概率 `$p_{\text{ref}}(v)$` | 单项贡献 `$p_\theta(v) \ln\frac{p_\theta(v)}{p_{\text{ref}}(v)}$` |
| :--- | :---: | :---: | :--- |
| **散射**（实际选中） | `$0.60$` | `$0.40$` | `$0.60 \times \ln\frac{0.60}{0.40} = 0.60 \times 0.4055 = \mathbf{+0.243}$` |
| **折射** | `$0.25$` | `$0.35$` | `$0.25 \times \ln\frac{0.25}{0.35} = 0.25 \times (-0.3365) = \mathbf{-0.084}$` |
| **反射** | `$0.15$` | `$0.25$` | `$0.15 \times \ln\frac{0.15}{0.25} = 0.15 \times (-0.5108) = \mathbf{-0.077}$` |

三项加起来（非负！）：
$$D_{\text{KL},3} = 0.243 - 0.084 - 0.077 = \mathbf{+0.082}\ (\text{约 } 0.083)$$

> 注：图里所有符号下标（如 `$D_{\text{KL}}$`、`$S_t$`、`$r_t$`、`$p_{\text{ref}}$`、`$\frac{p_{\text{new}}}{p_{\text{old}}}$`）包括顶部蓝色徽章和下方说明卡片，已全部统一为斜体衬线公式和真实上下标/分式排版，不再保留任何裸 `D_KL` / `S_t` 下划线文本。（在聊天气泡正文中则用标准 LaTeX 渲染。）

---

### 3. `$S_t$` 是什么？怎么合成 `$r_t$`？
**`$S_t$`（Score at step `$t$`）** 就是 **Reward Model（裁判）在第 `$t$` 个 Token 位置给出的打分**。

因为模型写完一整句才能评价对错，所以 `$S_t$` 是一个**极其稀疏的向量**（对应代码 `compute_reward_score(input_ids)[0, -1, 0]`）：
$$S_t = \begin{cases} 0, & t = 1, 2, 3\ (\text{句子还没说完，裁判不打分}) \\ +3.80, & t = 4\ (\text{到了句末「。」，裁判给整句总分}) \end{cases}$$

最后通过 **`$r_t = -\beta \cdot D_{\text{KL},t} + S_t$`**（取 `$\beta = 0.5$`）合成每个词的即时奖励：
* **`$t=3$`「散射」**：`$r_3 = -0.5 \times 0.083 + 0 = \mathbf{-0.04}$`（中间只算了一点防偏离罚分）
* **`$t=4$`「。」**：`$r_4 = -0.5 \times 0.02 + 3.80 = \mathbf{+3.79}$`（末尾合并了裁判总分，接着由第 ③ 步逆序 GAE 传回给「散射」）

本轮生成的交互图：

- [ppo_rlhf_kl_fixed](widgets/07_ppo_rlhf_kl_fixed.html)

## 第 13 轮 · 提问 · 2026-12-30 17:06:55

这个在题目上加上想拿 PPO 解决一个什么问题

### 回答 · gemini-4-hydrogen · 2026-12-30 17:06:55 → 2026-12-30 17:08:07

已将 **“PPO 要解决的核心问题”** 直接补充到主标题与顶部导览区中，把技术细节与训练目标一一对应起来：

1. **总目标（写在主标题）**：解决**“如何让大模型对齐人类偏好（答得更准、更有用、更安全），同时保证模型稳步进化而不把原本的语言能力改崩”**的问题。
2. **拆解三大工程痛点（写在标题下方说明框）**：
   * **采样不可微**：生成文本是离散选词，无法直接对裁判打分求导 → 用策略梯度结合 `ratio` 与优势 $A_t$ 来指导词概率升降；
   * **奖惩太稀疏**：裁判 $R_\phi$ 只能在句末给 1 个总分，中间词谁立功不知道 → 靠 **③ 逆序 GAE** 从后往前归因；
   * **易刷分改崩**：猛追高分会让模型说胡话或遗忘原能力 → 靠 **② KL 刹车 + ④ Clip 限幅** 把更新锁在安全区内。

本轮生成的交互图：

- [ppo_rlhf_problem_and_loop](widgets/08_ppo_rlhf_problem_and_loop.html)

## 第 14 轮 · 提问 · 2026-12-30 17:10:37

修改

![msg26_1_5d93ce49.png](attachments/msg26_1_5d93ce49.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 17:10:37 → 2026-12-30 17:12:21

已根据这 6 条排查结果完成全面重构，所有改动均已在上方交互动图中实装：

1. **修复自动播放抢焦点问题**
   默认改为**手动模式**（`▶ 自动播放` 按钮由你主动开启）；只要点击顶部步骤、`← 上一步` / `下一步 →`、图中任意模块或下方词卡，都会自动暂停轮播，方便逐项细看。

2. **补全 Critic 的 Value Clip 与总 Loss 计算**
   第 ⑤ 步现已对齐 TRL 源码中的 `cliprange_value = 0.2` 裁剪逻辑：以「散射」（$V_{\text{old}} = 2.50 \to V_\psi = 2.72$，目标 $V_{\text{label}} = 3.72$）为例：
   $$V_{\text{clip}} = \text{clip}(2.72,\ 2.50 \pm 0.2) = 2.70$$
   $$L_{\text{vf}} = \frac{1}{2}\max\!\big((2.72 - 3.72)^2,\ (2.70 - 3.72)^2\big) = 0.5 \times \max(1.00,\ 1.04) = \mathbf{0.52}$$
   $$L_{\text{total}} = L_{\text{ppo}} + 0.1 \cdot L_{\text{vf}} = -1.46 + 0.1 \times 0.52 = \mathbf{-1.41}$$

3. **统一 4 位小数 KL 精度，消除符号混淆**
   * 第 ② 步明确对比的是**采样快照 $\theta''$（`0.60`）**与**基准原版 $\theta'$（`0.40`）**，不与更新后的 $\theta$（`0.75`）混淆；
   * 全词表 KL 求和改为 4 位小数精确计算：`+0.2433 − 0.0841 − 0.0766 = +0.0826`，代入 $\beta = 0.5$ 得 $r_3 = -0.0413$，消除四舍五入矛盾。

4. **消除暗化死空间，按需切换子面板**
   下方验算面板不再让 KL 展开区与三概率对照卡同时占满高度变暗，而是随当前步骤动态切换：第 ② 步聚焦 **4 位小数 KL 展开**，第 ⑤ 步聚焦 **Value Clip 验算**，第 ⑥ 步和全览展示 **三个 $p$ 对照 + TRL 源码映射**。

5. **补齐 3 项实用交互**
   * **4 个词卡全部可点击切换**：「因为」「光的」「散射」「。」均可随时点选，上方数值、KL 展开、Value Clip 和下方符号说明会实时联动重算；
   * **新增手动主题切换按钮**（`主题：跟随系统 / 浅色 / 深色`）；
   * **新增 `train_ppo.py` 核心代码映射**，把第 ①~⑥ 步直接对应到 `ppo_trainer.generate`、`compute_reward_score` 与 `ppo_trainer.step`。

6. **对齐课程记号**
   全面统一为 $\theta'$（基准 $\pi_{\text{ref}}$）、$\theta''$（采样快照 $\theta_{\text{old}}$）与 $\theta$（当前更新策略），并在第 ④ 步补充说明：**因 KL 已提前融入第 ② 步的 $r_t$ 并经 GAE 进入 $A_t$，故策略损失末尾删去 $+\beta\text{KL}$，避免重复扣分**。

本轮生成的交互图：

- [ppo_rlhf_polished_loop](widgets/09_ppo_rlhf_polished_loop.html)

### 回答 · gemini-4-hydrogen · 2026-12-30 17:12:13 → 2026-12-30 17:13:55

已将排查出的 **6 个问题** 全部修正并更新到新版交互动图中：

1. **解决自动播放抢焦点问题**
   默认改为手动浏览（`playing = false`），且点击任意阶段按钮、`← 上一步`、`下一步 →`、图中卡片或 4 个词卡片时都会自动停止轮播；仅当你主动点击 **`▶ 自动`** 时才按步骤循环播放。
2. **补全 Critic 的 Value Clip 与总 Loss 合成**
   第 ⑤ 步现已严格按 TRL 默认的 `cliprange_value = 0.2` 展开：以「散射」为例，$V_{\text{old}} = 2.50$，新预测 $V_\psi = 2.72$ 越界后被裁剪至 $V_{\text{clip}} = 2.70$，于是：
   $$L_{\text{vf}} = 0.5 \times \max\big((2.72 - 3.72)^2,\ (2.70 - 3.72)^2\big) = 0.5 \times \max(1.00,\ 1.04) = \mathbf{0.52}$$
   合成最终总损失：$L_{\text{total}} = L_{\text{ppo}} + 0.1 \times L_{\text{vf}} = -1.46 + 0.1 \times 0.52 = \mathbf{-1.41}$。
3. **修复 KL 舍入矛盾并严格区分 $\theta'$ / $\theta''$ / $\theta$**
   * 第 ② 步改用 4 位小数展开计算：$0.2433 - 0.0841 - 0.0766 = \mathbf{+0.0826}$，完全自洽；
   * 明确区分**采样快照 $\theta''$（$\theta_{\text{old}}$）**与**基准 $\theta'$（$\pi_{\text{ref}}$）**和**更新中策略 $\theta$**：第 ② 步算 KL 对比的是 $\theta''$（`0.60`）和 $\theta'$（`0.40`），不与第 ④ 步更新后的 $\theta$（`0.75`）混淆。
4. **释放无效占位空间**
   取消固定窄宽限制（使用自适应 `minmax(0, 1fr)` 网格），并将「KL 展开计算」「三概率对比」「TRL 源码对照」改为**按需折叠**：只在与当前步骤相关时展开，不再在看 GAE 或 Critic 时占用大块高度。
5. **补齐 3 项实用交互**
   * **四词可点击切换**：点击「因为 / 光的 / 散射 / 。」任意词卡，整张图与全部公式算例同步切换为该词的真实数值；
   * **手动主题切换**：顶部新增 **`主题: 系统 / 浅色 / 深色`** 切换按钮；
   * **TRL 源码收尾对照**：在「全览」和「6·闭环」中展示与你 `train_ppo.py` 第 68–80 行一一对应的 5 行核心代码。
6. **对齐课程记号与细节说明**
   在卡片和说明栏补充了 $\theta' \leftrightarrow \pi_{\text{ref}}$、$\theta'' \leftrightarrow \theta_{\text{old}}$ 的记号对照，以及第 ④ 步“因 KL 已融入 $r_t$ 进入 $A_t$，故删去末尾 $+\beta\cdot\text{KL}$ 避免重复扣分”的说明。

本轮生成的交互图：

- [ppo_rlhf_v3_complete](widgets/10_ppo_rlhf_v3_complete.html)

## 第 15 轮 · 提问 · 2026-12-30 17:14:19

OK 可以再生动点 比如加些图标卡片什么的

### 回答 · gemini-4-hydrogen · 2026-12-30 17:14:19 → 2026-12-30 17:16:09

已为你加上了更直观的视觉元素和图标卡片：

1. **三张“痛点解决”矢量图标卡片**：放在标题下方，分别用骰子（离散采样不可微）、回溯箭头（句末稀疏奖励用逆序 GAE 归因）、盾牌（防刷分改崩用 KL 刹车 + 双 Clip 限幅）直观拆解“为什么要上 PPO”。
2. **4 位角色 + 6 个步骤专属小图标**：
   * 基准 $\theta'$（**船锚**，稳住别跑偏）、裁判 RM（**奖杯**，句末打总分）、策略 $\theta$（**答题笔**，考生写答案）、价值 $V_\psi$（**靶心**，预期得分标尺）；
   * ① 采样（**气泡**）、② 奖励塑形（**天平**）、③ 逆序 GAE（**折返箭头**）、④ Actor Clip（**双限位门**）、⑤ Critic Clip（**走势校准**）、⑥ 小批闭环（**双箭头循环**）。
3. **两张动态可视化仪表卡**（在「全览」「3·GAE」「4·策略」自动展示）：
   * **概率演变与 Clip 安全区条**：直观画出基准竖线 $p_{\theta'}$、虚线框出的 $[0.8\,p_{\theta''},\ 1.2\,p_{\theta''}]$ 安全区间，以及当前新概率 $p_\theta$ 是否触顶变色截断；
   * **稀疏裁判分 $S_t$ vs 逆序优势 $A_t$ 柱状对比**：一眼看到原本只在「。」处亮起的高柱，如何被 GAE 分配到前面真正立功的「因为」「光的」「散射」上。

本轮生成的交互图：

- [ppo_rlhf_vivid_cards](widgets/11_ppo_rlhf_vivid_cards.html)

## 第 16 轮 · 提问 · 2026-12-30 17:18:45

识别 (不要加自己的东西)

![msg31_1_866cb23c.png](attachments/msg31_1_866cb23c.png)

![msg31_2_6a37b4a6.png](attachments/msg31_2_6a37b4a6.png)

![msg31_3_84163ef8.png](attachments/msg31_3_84163ef8.png)

![msg31_4_1fda064d.png](attachments/msg31_4_1fda064d.png)

![msg31_5_2ff29573.png](attachments/msg31_5_2ff29573.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 17:18:45 → 2026-12-30 17:19:25

# PPO 代码实战手撕笔记

按 notebook 代码框整理 PPO 在 CartPole 上的最小实现。重点把数学公式和代码行对应起来，尤其单独拆开 `update(self, trajectory)` 这一块。

---

## 1. PPO 原理、符号表和本次实战背景

PPO 的全名是 Proximal Policy Optimization，中文常译为“近端策略优化”。它解决的核心问题很直接：策略网络当然要朝着更高回报的方向更新，但每次更新不能迈太大，不然新策略会突然偏离旧策略，训练就容易崩。

这次实战环境是 `CartPole-v0`。状态 `s_t` 是小车和杆子的 4 个物理量，动作 `a_t` 只有两个：向左推或向右推。我们的目标是让策略学会在每个状态下选择动作，让杆子尽量久地不倒。

$$
r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{old}}(a_t \mid s_t)}
$$

$$
L^{CLIP}(\theta) = \mathbb{E}_t \left[ \min \left( r_t(\theta) \hat{A}_t,\ \text{clip}(r_t(\theta), 1 - \epsilon, 1 + \epsilon) \hat{A}_t \right) \right]
$$

上面第一行是新旧策略概率比。第二行是 PPO-Clip 的核心目标：如果新策略相对旧策略变化太大，就用 `clip` 把变化限制住。

| 符号 | 代码变量 | 含义 |
| :--- | :--- | :--- |
| `s_t` | `states` | 当前状态 |
| `a_t` | `actions` | 当前状态下采样到的动作 |
| `r_t` | `rewards` | 执行动作后拿到的即时奖励 |
| `s_(t+1)` | `next_states` | 执行动作后的下一个状态 |
| `π_old(a_t\|s_t)` | `action_probs` | 采样轨迹时旧策略给该动作的概率 |
| `V(s_t)` | `self.v(states)` | 评论家网络对状态价值的估计 |
| `δ_t` | `td_delta` | 1 步 TD 误差 |
| `A_t` | `gae` | GAE 算出来的优势估计 |
| `r_t(θ)` | `ratio` | 新旧策略概率比 |

> **这份实战的主线**：先采一条轨迹，冻结当时的旧策略概率；再用评论家网络算优势；最后用 `ratio` 和 `clip` 小步更新策略。

---

## 2. 依赖和环境：先让代码能稳定跑起来

第一框只做准备工作：导入 PyTorch、Gym、NumPy、画图工具，以及离散动作采样用的 `Categorical`。

```python
import matplotlib.pyplot as plt
import torch
import torch.nn.functional as F
import torch.optim as optim
from torch import nn
from torch.distributions import Categorical
import gym
import numpy as np

# 这份 notebook 记录 PPO 代码实战: 先采样一条轨迹, 再用这条轨迹更新策略网络和价值网络。
# CartPole 的状态是 4 维连续向量, 动作是 2 个离散动作: 0/1, 通常可以理解成向左/向右推车。

# Gym 老版本会访问 np.bool8; NumPy 2.x 已经移除了这个别名。
# 这里补一个兼容别名, 避免 env.step(action) 在内部检查 done 时出错。
if not hasattr(np, 'bool8'):
    np.bool8 = np.bool_
```

> 这里的 `np.bool8` 兼容处理是为了旧版 Gym 和 NumPy 2.x 能一起运行，和 PPO 算法本身无关。

---

## 3. PolicyNet 和 ValueNet：策略负责行动，评论家负责估值

`PolicyNet` 对应策略 `π_θ(a|s)`，输出动作概率；`ValueNet` 对应价值函数 `V_φ(s)`，输出状态价值。PPO 更新时，策略网络需要知道动作该增强还是削弱，这个方向就来自评论家网络参与计算出的优势。

$$
\pi_\theta(\cdot \mid s_t) = PolicyNet(s_t)
$$

$$
V_\phi(s_t) = ValueNet(s_t)
$$

```python
class PolicyNet(nn.Module):
    """策略网络 pi_theta(a|s): 输入状态 s, 输出每个动作的概率。 """

    def __init__(self, action_size):
        super().__init__()
        # CartPole 的 state 长这样: [车位置, 车速度, 杆角度, 杆角速度], 所以输入维度是 4。
        self.l1 = nn.Linear(4, 128)
        # 输出维度是动作数量。CartPole-v0 有两个动作, 所以这里最终输出 2 个数。
        self.l2 = nn.Linear(128, action_size)

    def forward(self, x):
        # x 的常见 shape: 单个状态时是 [1, 4]; 一批轨迹状态时是 [T, 4]。
        x = F.relu(self.l1(x))
        # softmax 后每一行都是一个概率分布, 例如 [向左概率, 向右概率], 两项相加为 1。
        x = F.softmax(self.l2(x), dim=1)
        return x


class ValueNet(nn.Module):
    """价值网络 V_phi(s): 输入状态 s, 输出这个状态未来大概能拿多少回报。 """

    def __init__(self):
        super().__init__()
        self.l1 = nn.Linear(4, 128)
        # V(s) 是一个标量, 所以最后输出维度是 1。
        self.l2 = nn.Linear(128, 1)

    def forward(self, x):
        # 输入 shape [T, 4], 输出 shape [T, 1], 每个状态对应一个价值估计。
        x = F.relu(self.l1(x))
        x = self.l2(x)
        return x
```

---

## 4. compute_gae：把一串 TD 误差变成优势 A_t

GAE 的作用是估计优势 `A_t`：当前动作相对“这个状态下的平均水平”到底好多少。它不是只看当前一步，而是把后续 TD 误差按 `γλ` 衰减加回来。

$$
\delta_t = r_t + \gamma V(s_{t+1}) - V(s_t)
$$

$$
\hat{A}_t^{GAE} = \delta_t + \gamma\lambda\delta_{t+1} + (\gamma\lambda)^2\delta_{t+2} + \cdots
$$

$$
\hat{A}_t = \delta_t + \gamma\lambda\hat{A}_{t+1}
$$

```python
def compute_gae(gamma, td_delta):
    """根据一串 1 步 TD 误差, 倒着计算 GAE 优势估计。

    GAE 的递推式:
        A_t = delta_t + gamma * lambda * A_{t+1}

    直觉上: 当前动作好不好, 不只看当前这一步的 TD 误差, 也把后面几步的“惊喜/失望”折扣加回来。
    """
    # td_delta 原本是 tensor, 里面来自价值网络; 这里 detach 是为了把优势当作一个固定标签来用,
    # 不让策略损失通过 GAE 再反向影响价值网络。
    td_delta = td_delta.detach().numpy()

    gae_list = []
    last_gae = 0.0
    lmbda = 0.95

    # 必须倒着算, 因为 A_t 依赖未来的 A_{t+1}。
    # td_delta[::-1] 表示从最后一个 delta_T 开始, 一路算回 delta_0。
    for delta in td_delta[::-1]:
        last_gae = gamma * lmbda * last_gae + delta
        gae_list.append(last_gae)

    # 前面是倒序追加的, reverse 之后才重新对应 [A_0, A_1, ..., A_T]。
    gae_list.reverse()
    # np.array 先把列表整理成规整数组, 避免 PyTorch 逐个小数组转换时的效率警告。
    return torch.tensor(np.array(gae_list), dtype=torch.float32)
```

> **代码对应公式**：`last_gae = gamma * lmbda * last_gae + delta` 就是在实现递推式 `A_t = δ_t + γλA_(t+1)`。

---

## 5. Agent 基础部分：初始化、采样动作、收集轨迹

这一节先看 `update` 之前的部分。它负责建好两个网络，并用当前策略和环境交互，收集一条完整轨迹。

```python
class Agent:
    def __init__(self):
        # gamma 对应公式里的折扣因子 γ:
        # TD target = r_t + y * V(s_{t+1}) * (1 - done_t)
        self.gamma = 0.98
        # 策略网络 pi_theta 和价值网络 V_phi 分开学习, 所以这里也分开设置学习率。
        self.lr_pi = 0.001
        self.lr_v = 0.02
        self.action_size = 2

        # pi 是 actor / 策略网络, 对应公式 π_θ(a|s): 给定状态 s, 输出每个动作的概率。
        self.pi = PolicyNet(self.action_size)
        # v 是 critic / 评论家网络, 对应公式 V_φ(s): 估计“当前状态未来大概能拿多少回报”。
        self.v = ValueNet()

        # optimizer_pi 更新 θ, 也就是策略网络参数。
        self.optimizer_pi = optim.Adam(self.pi.parameters(), lr=self.lr_pi)
        # optimizer_v 更新 φ, 也就是价值网络参数。
        self.optimizer_v = optim.Adam(self.v.parameters(), lr=self.lr_v)

    def get_action(self, state):
        # state 是环境给出的 s_t。先转成 tensor, 再加 batch 维, 才能送进神经网络。
        state = torch.tensor(state, dtype=torch.float32).unsqueeze(0)

        # probs = π_θ(.|s_t), 例如 [π_θ(a=0|s_t), π_θ(a=1|s_t)]。
        probs = self.pi(state).squeeze(0)

        # 从 π_θ(.|s_t) 这个概率分布里采样动作 a_t。
        # 注意: 采样不等于选最大概率; PPO 需要这种随机性来探索。
        m = Categorical(probs)
        action = m.sample().item()
        return action, probs
```

## 第 17 轮 · 提问 · 2026-12-30 17:19:19

追加

![msg33_1_b38e8aae.png](attachments/msg33_1_b38e8aae.png)

![msg33_2_651cccee.png](attachments/msg33_2_651cccee.png)

![msg33_3_b631b18d.png](attachments/msg33_3_b631b18d.png)

![msg33_4_49d13145.png](attachments/msg33_4_49d13145.png)

![msg33_5_27fd8793.png](attachments/msg33_5_27fd8793.png)

![msg33_6_ad07a205.png](attachments/msg33_6_ad07a205.png)

![msg33_7_4744df08.png](attachments/msg33_7_4744df08.png)

![msg33_8_f3ffc3c3.png](attachments/msg33_8_f3ffc3c3.png)

### 回答 · gemini-4-hydrogen · 2026-12-30 17:19:25 → 2026-12-30 17:20:02

```python
    def collect_trajectory(self, env):
        # Gym 新旧版本 reset 返回值不同: 旧版直接给 state, 新版给 (state, info)。
        reset_result = env.reset()
        state = reset_result[0] if isinstance(reset_result, tuple) else reset_result

        # 这里收集的是一条轨迹 τ:
        # τ = (s_0, a_0, r_0, s_1, done_0), (s_1, a_1, r_1, s_2, done_1), ...
        states, next_states, actions, action_probs, rewards, dones = [], [], [], [], [], []
        done = False

        while not done:
            # 在当前状态 s_t 下, 用“采样时的旧策略”π_old 采样动作 a_t。
            action, probs = self.get_action(state)

            # 环境执行 a_t, 返回 r_t 和 s_{t+1}。
            step_result = env.step(action)
            if len(step_result) == 5:
                next_state, reward, terminated, truncated, _ = step_result
                done = terminated or truncated
            else:
                next_state, reward, done, _ = step_result

            states.append(state)                      # s_t
            actions.append(action)                    # a_t: 当前状态采取的动作, 不是下一个状[截断]
            action_probs.append(probs[action].item()) # π_old(a_t|s_t): PPO ratio 的分母[截断]
            next_states.append(next_state)            # s_{t+1}
            rewards.append(reward)                    # r_t
            dones.append(done)                        # done_t: 终止时不再加未来价值
            state = next_state

        return states, next_states, actions, action_probs, rewards, dones

    # update(self, trajectory) 是 PPO 的核心, 下一节单独展开。
```

```text
s_t
  -> π_old(.|s_t) 给出动作概率
  -> Categorical 按概率采样 a_t
  -> env.step(a_t) 得到 r_t 和 s_(t+1)
  -> 记录 π_old(a_t|s_t), 留给 PPO ratio 做分母
```

这里最容易混的是 `action`：它不是 `s_(t+1)`，而是当前状态 `s_t` 下采样到的动作编号。

---

## 6. update(self, trajectory)：PPO 的核心单独拆开看

`update` 是这份实战最值得反复看的部分。它把轨迹数据转成公式里的量，然后同时更新两个网络：策略网络用 PPO-Clip，价值网络用 MSE 拟合 TD target。

$$
y_t^{TD} = r_t + \gamma V(s_{t+1})(1 - done_t)
$$

$$
\delta_t = y_t^{TD} - V(s_t)
$$

$$
\hat{A}_t = GAE(\delta_t)
$$

$$
ratio_t = \exp\left(\log \pi_{new}(a_t \mid s_t) - \log \pi_{old}(a_t \mid s_t)\right)
$$

$$
L_{policy} = -\text{mean}\left(\min\left(ratio_t \hat{A}_t,\ \text{clip}(ratio_t, 0.8, 1.2)\hat{A}_t\right)\right)
$$

$$
L_{value} = MSE\left(V(s_t), y_t^{TD}\right)
$$

```python
    def update(self, trajectory):
        # update 是 PPO 的核心:
        # 1. 用 critic 算 TD target 和 TD delta。
        # 2. 用 TD delta 倒推 GAE, 得到优势 A_t。
        # 3. 用新旧策略概率比 ratio 做 PPO-Clip 更新。
        # 4. 用 TD target 监督价值网络 V(s_t)。
        states, next_states, actions, action_probs, rewards, dones = trajectory

        # 把采样得到的 Python list 转成 tensor, 方便批量计算公式里的所有 t。
        states = torch.tensor(np.array(states), dtype=torch.float32)
        # actions 原来类似 [0, 1, 1, 0, ...]。
        # view(-1, 1) 是为了配合 gather(1, actions), 取出 π(a_t|s_t) 那一列。
        actions = torch.tensor(actions, dtype=torch.long).view(-1, 1)
        rewards = torch.tensor(rewards, dtype=torch.float32).view(-1, 1)
        next_states = torch.tensor(np.array(next_states), dtype=torch.float32)
        dones = torch.tensor(dones, dtype=torch.float32).view(-1, 1)

        # V 对应 V_old(s_t)。detach 表示这里先把旧价值当常数, 避免优势计算继续反传。
        V = self.v(states).detach()
        # TD target 对应: r_t + y * V(s_{t+1}) * (1 - done_t)。
        # 如果 done_t = 1, 说明这一局结束, 后面没有 V(s_{t+1}) 可以继续借用。
        td_target = rewards + self.gamma * self.v(next_states) * (1 - dones)
        # TD delta 对应: δ_t = TD target - V(s_t)。
        # 直觉: 实际看到的一步结果, 比 critic 原来估计的 V(s_t) 好多少或坏多少。
        td_delta = td_target - V

        # GAE 对应: A_t = δ_t + γλδ_{t+1} + (γλ)^2δ_{t+2} + ...
        # 它是策略损失里的优势项, 告诉策略“这个动作相对平均水平好不好”。
        gae = compute_gae(self.gamma, td_delta.cpu()).float()

        # old_log_probs 对应 log π_old(a_t|s_t)。
        # 这是采样轨迹那一刻的动作概率, PPO 多轮更新时必须固定, 不然 ratio 就失去意义。
        old_probs = torch.tensor(action_probs, dtype=torch.float32).view(-1, 1)
        old_log_probs = torch.log(old_probs).detach()

        # 同一条轨迹重复更新 10 轮: 提高样本利用率。
        # 但每一轮都通过 clip 限制 ratio, 避免新策略偏离旧策略太远。
        for _ in range(10):
            # self.pi(states) 得到 π_new(.|s_t)。
            # gather(1, actions) 只取轨迹里真实采样到的 a_t 那个概率: π_new(a_t|s_t)。
            new_log_probs = torch.log(self.pi(states).gather(1, actions))
            # ratio 对应 r_t(θ) = π_new(a_t|s_t) / π_old(a_t|s_t)。
            ratio = torch.exp(new_log_probs - old_log_probs)

            # 未裁剪目标: r_t(θ) * A_t。
            surr1 = ratio * gae
            # 裁剪目标: clip(r_t(θ), 1 - ε, 1 + ε) * A_t, 这里 ε = 0.2。
            surr2 = torch.clamp(ratio, 0.8, 1.2) * gae
            # PPO-Clip 取 min, 防止策略因为一次优势估计就更新太猛。
            # 前面加负号, 是因为 PyTorch 优化器默认“最小化 loss”, 而 PPO 目标本来是要最大化。
            pi_loss = -torch.mean(torch.min(surr1, surr2))

            # critic 的目标: 让 V(s_t) 靠近 TD target。
            # 这里用 1 步 TD target 作为价值网络目标; 标准 PPO 里也常见用 returns = gae + V_ol[截断]
            v_loss = F.mse_loss(self.v(states), td_target.detach())

            self.optimizer_pi.zero_grad()
            self.optimizer_v.zero_grad()
            pi_loss.backward()
            v_loss.backward()
            self.optimizer_pi.step()
            self.optimizer_v.step()
```

### 6.1 TD target 和 TD delta 对应哪几行

| 公式 | 代码 | 解释 |
| :--- | :--- | :--- |
| `V(s_t)` | `V = self.v(states).detach()` | 先把旧价值估计固定住，用来算 TD 误差 |
| `r_t + γV(s_(t+1))(1-done_t)` | `td_target = rewards + self.gamma * self.v(next_states) * (1 - dones)` | 一步真实奖励加下一状态价值，终止时不加未来价值 |
| `δ_t = TD target - V(s_t)` | `td_delta = td_target - V` | 实际一步结果比原估计好多少或坏多少 |

### 6.2 PPO-Clip 对应哪几行

| 公式 | 代码 | 解释 |
| :--- | :--- | :--- |
| `π_new(a_t\|s_t)` | `self.pi(states).gather(1, actions)` | 只取轨迹里真实采样动作那一列的概率 |
| `ratio` | `torch.exp(new_log_probs - old_log_probs)` | 新策略概率除以旧策略概率 |
| `ratio * A_t` | `surr1 = ratio * gae` | 不限制步长的策略目标 |
| `clip(ratio) * A_t` | `surr2 = torch.clamp(ratio, 0.8, 1.2) * gae` | 限制新策略离旧策略太远 |
| `-min(...)` | `pi_loss = -torch.mean(torch.min(surr1, surr2))` | PPO 要最大化目标，但 PyTorch 默认最小化 loss，所以加负号 |

> **这一节的核心句**：PPO 不是简单地“奖励高就猛增概率”，而是通过 `ratio` 看新旧策略差多少，再用 `clip` 控制更新幅度。

---

## 7. train：一局采样，一局更新

训练循环保持简单：每一轮先用当前策略跑完整一局，再用这一局的数据做一次 PPO 更新。CartPole 每活一步通常 reward=1，所以总回报越高，说明策略越会保持平衡。

```python
def train(env, agent):
    return_list = []
    episode_list = []

    for episode in range(500):
        # 1. 用当前策略跑一整局, 得到一条 trajectory。
        trajectory = agent.collect_trajectory(env)
        # 2. 用这条 trajectory 计算 TD target / TD delta / GAE, 并更新 pi 与 v。
        agent.update(trajectory)

        # CartPole 每坚持一步通常 reward=1, 所以一局总奖励越高, 说明杆子坚持得越久。
        episode_reward = sum(trajectory[4])
        return_list.append(episode_reward)
        episode_list.append(episode)

        if (episode + 1) % 10 == 0:
            print(f"回合: {episode}, 回报: {episode_reward}")

    return return_list, episode_list
```

---

## 8. 画图、测试和 main 入口

最后一框把训练、画图和测试串起来。训练曲线保存为 `ppo-loss.pdf`，测试时再跑一局看看策略最终能拿多少分。

```python
def plot_loss(episode_list, return_list, file_name):
    # 画训练曲线: 横轴是 episode, 纵轴是每局总回报。
    plt.figure(figsize=(8, 4))
    plt.plot(episode_list, return_list)
    plt.xlabel("Episode")
    plt.ylabel("Return")
    plt.title("PPO on CartPole")
    plt.tight_layout()
    plt.savefig(file_name)
    plt.show()


def test_agent(agent, env):
    # 训练完后再跑一局, 看看当前策略能拿多少回报。
    reset_result = env.reset()
    state = reset_result[0] if isinstance(reset_result, tuple) else reset_result
    done = False
    total_reward = 0

    while not done:
        action, _ = agent.get_action(state)
        step_result = env.step(action)
        if len(step_result) == 5:
            state, reward, terminated, truncated, _ = step_result
            done = terminated or truncated
        else:
            state, reward, done, _ = step_result
        total_reward += reward

    print("测试回报: ", total_reward)


def main():
    env = gym.make("CartPole-v0")
    agent = Agent()

    return_list, episode_list = train(env, agent)

    plot_loss(episode_list, return_list, "ppo-loss.pdf")
    test_agent(agent, env)


if __name__ == "__main__":
    main()
```

---

## 9. notebook 运行输出：日志、曲线和测试回报

这里保留 notebook 的实际运行输出。训练后期多次达到 200 分，说明当前 PPO 实现已经能在 `CartPole-v0` 上学到有效策略。

**输出 1**

```text
D:\Anaconda\Anaconda_app\envs\dl_pytorch\lib\site-packages\gym\envs\registration.py:555: UserWarning[截断]
  logger.warn(
```

**输出 2**

```text
回合：9，回报：17.0
回合：19，回报：30.0
回合：29，回报：97.0
回合：39，回报：124.0
回合：49，回报：200.0
回合：59，回报：200.0
回合：69，回报：159.0
回合：79，回报：200.0
回合：89，回报：200.0
回合：99，回报：60.0
回合：109，回报：200.0
```

（训练曲线图：标题 `PPO on CartPole`，横轴 `Episode` 0–500，纵轴 `Return` 0–200）

> 训练曲线：横轴是 episode，纵轴是每局 return。

---

## 10. 最后用一句话收束

这份 PPO 代码实战的主干可以压缩成一句话：用旧策略采样轨迹，用 critic 估计优势，再用新旧策略概率比和 clip 机制小步更新策略。

> **复习时抓五行**：`td_target`、`td_delta`、`gae`、`ratio`、`pi_loss`。这五行连起来，就是 PPO 从评价动作到更新策略的完整链条。
