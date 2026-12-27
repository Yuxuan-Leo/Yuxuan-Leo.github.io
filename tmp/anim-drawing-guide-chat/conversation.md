# 动图绘制讲解

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`7be02821-31f7-48dc-a310-0d90cb7b0360`  
> 导出时间：2026-12-27 13:09:20（北京时间）  
> 最后更新：2026-12-24 14:30:11（北京时间）  
> 10 轮提问、9 次回答、7 个交互图、3 个附件

---

## 第 1 轮 · 提问 · 2026-12-24 10:32:04

画动图讲解

- 附件：[「AI 第五季」基础RL（上）：蒙特卡罗 与 TD.pdf](attachments/note_b102cdb0.html)

### 回答 · gemini-4-hydrogen · 2026-12-24 10:32:04 → 2026-12-24 10:32:48

结合你上传的《基础 RL（上）：蒙特卡罗与 TD》课程讲义，我用两个可交互的动画演示来拆解核心机制。

先来看 **MC（蒙特卡罗）** 与 **TD(0)（时间差分）** 在同一条轨迹上的本质区别——**什么时候更新价值表 $V(s)$**：

<div/>

## 第 2 轮 · 提问 · 2026-12-24 10:32:55

继续

### 回答 · gemini-4-hydrogen · 2026-12-24 10:32:55 → 2026-12-24 10:34:33

接下来再看第二个核心概念：**TD($\lambda$) 的后向视角与资格迹（Eligibility Trace）**。

讲义中提到，前向视角（Forward View）要等未来 $K$ 步走完才能算加权回报 $G_t^\lambda$，代码很难写；因此工程上改用**后向视角（Backward View）**：一边往前走，一边用一张资格迹表 $E(s)$ 记录“走过的老状态还有多少功劳”，把每一步的 TD 误差 $\delta$ 按衰减比例实时往回分配。你可以拖动 $\lambda$ 滑块，看看它如何在 TD(0) 和 MC 之间连续切换：

<div/>


结合你上传的《「AI 第五季」基础RL（上）：蒙特卡罗与 TD.pdf》，上面两个动图把讲义里的 **Model-free Prediction（无模型价值评估）** 核心机制拆成了直观的交互过程：

---

### 1. 为什么先从「更新时机」对比 MC 与 TD(0)？
在不知晓环境状态转移概率 $P_{ss'}^a$ 的情况下，智能体只能边交互边采样（Online Learning），通过不断修正查表得到的价值函数 $V(s)$ 来评估当前策略：

* **蒙特卡罗（MC）—— 等整局结束再算账**
  * 讲义中的增量公式：$V(s) \leftarrow V(s) + \alpha\big(G_t - V(s)\big)$
  * 如第一张动图上轨所示，智能体走过 $S_0 \to S_1 \to S_2 \to S_3$ 时**不会更新任何表项**，必须等走到「终局」，把真实总回报 $G_t$ 一路倒推算出来后，才统一更新沿途状态。
  * **局限**：依赖“终局”存在。像下棋这类有明确胜负的任务很适合；但如果是机器人连续走路这类没有终局的任务，外层 `episode` 循环根本退不出来。

* **时间差分 TD(0) —— 走一步、猜一步、立刻改**
  * 讲义中的更新公式：$V(s_t) \leftarrow V(s_t) + \alpha \cdot \delta$，其中 TD 误差 $\delta = \underbrace{R_{t+1} + \gamma V(s_{t+1})}_{\text{TD Target}} - V(s_t)$。
  * 如第一张动图下轨所示，只要迈出一步拿到即时奖励 $R_{t+1}$ 和下一状态 $s_{t+1}$，就立刻去表里查一下 $V(s_{t+1})$（用老估计去更新老估计，即自举 Bootstrapping），当场修正 $V(s_t)$，完全不需要等终局。

---

### 2. TD($\lambda$) 如何用「资格迹」把两者统一起来？
MC 看全局（无偏但方差大、必须等终局），TD(0) 只看 1 步（方差小、在线实时，但依赖旧估值）。讲义引入了折中方案 **TD($\lambda$)**：

* **前向视角（Forward View）的痛点**：直接按 $\lambda$ 对未来 $1$ 步、$2$ 步……$K$ 步的 TD Target 做加权平均得到 $G_t^\lambda$，概念直观但写代码很麻烦——站在当前步依然要等后面 $K$ 步走完才知道奖励。
* **后向视角（Backward View）的巧思**：如第二张动图所示，额外维护一张与 $V(s)$ 同尺寸的**资格迹表 $E(s)$**：
  1. **记忆留存**：每走一步，所有历史状态的资格迹统一按 $\gamma\lambda$ 衰减，刚踩到的当前状态 $E(S_t)$ 置为 $1$（离当前越近，柱子越高、功劳越大）。
  2. **实时回传**：一旦在某一步产生 TD 误差 $\delta$（例如动图第 4 步拿到宝箱 $+100$），就按 $V(s) \leftarrow V(s) + \alpha \cdot \delta \cdot E(s)$ 同时把功劳分给前面所有铺路的状态。
  * 拖动滑块把 **$\lambda$ 调到 $0$**，历史记忆瞬间清零，退化为只改当前步的 **TD(0)**；把 **$\lambda$ 调近 $1$**，前面路径的记忆几乎不衰减，效果逼近 **MC**。

---

### 顺带回应讲义结尾留的思考题
讲义最后问：*直接把 DP 里的 Greedy Policy Improvement 套用到 MC / TD 上会遇到哪两个问题？*
1. **没有环境模型，光有 $V(s)$ 没法做贪心**：没有转移概率，你不知道选哪个动作能到达哪个高价值的 $s'$，因此下一集（Control）需要把表格从状态价值 $V(s)$ 换成**动作价值 $Q(s,a)$**。
2. **只顾着贪心（Greedy）会停止探索**：一直选当前看起来分最高的动作，可能永远发现不了隐藏的更高回报路径，因此需要引入 **$\epsilon$-greedy** 等探索机制（下一讲的 SARSA 与 Q-Learning 就是围绕这两个问题展开的）。

本轮生成的交互图：

- [mc_vs_td_animation](widgets/01_mc_vs_td_animation.html)
- [td_lambda_eligibility_trace](widgets/02_td_lambda_eligibility_trace.html)

## 第 3 轮 · 提问 · 2026-12-24 10:34:45

都要写过程 然后 不够直观易懂

![msg04_1_6c7e349a.png](attachments/msg04_1_6c7e349a.png)

### 回答 · gemini-4-hydrogen · 2026-12-24 10:34:45 → 2026-12-24 10:36:50

好，我们把**每一步的具体代入计算过程**都直接写进动画面板里，并用更直观的「寻宝账本 vs 实时偷瞄」和「雪地脚印」来展示。

先看第一个动图：**MC 与 TD(0) 完整算式过程对比**（动画会自动循环播放，随时可以点**暂停 / 上一步 / 下一步**慢慢核对每一行计算）：

<div/>

上面两个新版本会自动播放，每一步都把**代入公式的算式过程**和**图表联动**放在了同一画面里。

你可以对照动画里的数字，用一句话记住这三种算法的本质区别：

### 1. 蒙特卡罗（MC）=「写账本，年底统一对账」
* **直观比喻**：出门寻宝时随身带个小本子，每走一步只记下 `经过了哪一格` 和 `拿了多少钱`，**一路上价值表 $V(s)$ 一动不动**。
* **完整过程**（对应第 1 个动图上轨第 4~6 步）：
  1. 走到宝箱（终局）后，账本收齐：$[S_0:+2,\; S_1:-6,\; S_2:+100]$。
  2. 从后往前倒推真实总回报 $G_t$（$\gamma=0.9$）：
     * $G_2 = 100.0 \;\Rightarrow\; V(S_2) = 40 + 0.5\times(100 - 40) = 70.0$
     * $G_1 = -6 + 0.9 \times 100 = 84.0 \;\Rightarrow\; V(S_1) = 20 + 0.5\times(84 - 20) = 52.0$
     * $G_0 = 2 + 0.9 \times 84 = 77.6 \;\Rightarrow\; V(S_0) = 10 + 0.5\times(77.6 - 10) = 43.8$
* **特点**：能一步把宝箱的 $+100$ 传回起点 $S_0$；但**必须等终局**，死循环或没有终局的任务（如平衡车、机器人走路）用不了。

---

### 2. 时间差分 TD(0) =「走一步偷瞄下格估值，当场改表」
* **直观比喻**：不带账本了。每从当前格 $S_t$ 迈到下一格 $S_{t+1}$，立刻看一眼口袋里刚拿到的奖励 $R_{t+1}$，再**偷瞄一眼表格里下一格的旧估值 $V(S_{t+1})$**，当场就把 $V(S_t)$ 改掉。
* **完整过程**（对应第 1 个动图下轨第 1~3 步）：
  * $S_0 \to S_1$：$\text{目标} = 2 + 0.9\times 20 = 20.0 \;\Rightarrow\; V(S_0) = 10 + 0.5\times(20 - 10) = 15.0$
  * $S_1 \to S_2$：$\text{目标} = -6 + 0.9\times 40 = 30.0 \;\Rightarrow\; V(S_1) = 20 + 0.5\times(30 - 20) = 25.0$
  * $S_2 \to \text{宝箱}$：$\text{目标} = 100 + 0.9\times 0 = 100.0 \;\Rightarrow\; V(S_2) = 40 + 0.5\times(100 - 40) = 70.0$
* **特点**：不用等终局，走一步学一步；但这一局里，宝箱的 $+100$ 只来得及传给 $S_2$，要等**下一局**再经过 $S_1 \to S_2$ 时才能继续往前传一格。

---

### 3. TD($\lambda$) 资格迹 =「雪地踩脚印，拿到奖赏按脚印分功劳」
* **直观比喻**（对应第 2 个动图）：在雪地上从 $S_0$ 走到宝箱，每踩一格留下一个最深的新脚印 $E=1$；往前多走一步，旧脚印就会被风吹淡一点（乘以 $\gamma\lambda$）。
* **为什么能同时结合 MC 和 TD(0)？**
  * 前 3 步虽然奖励都是 $0$，但脚印替你**记住了整条来路**：走到 $S_3$ 时（默认 $\lambda=0.8,\;\gamma\lambda=0.72$），脚印热度分别是 $S_0: 0.37,\; S_1: 0.52,\; S_2: 0.72,\; S_3: 1.00$。
  * 第 4 步一脚踢到 $+100$ 的宝箱，算出误差 $\delta = +100$，**同一瞬间按脚印热度比例把功劳分给所有铺路的状态**：
    * $S_3$ 离宝箱最近，分得最多：$+0.5 \times 100 \times 1.00 = +50.0$
    * $S_2$ 次之：$+0.5 \times 100 \times 0.72 = +36.0$
    * $S_1$：$+25.9$，$S_0$：$+18.7$
* **拖动 $\lambda$ 滑块感受两极切换**：
  * 拉到 **$\lambda = 0$**：旧脚印走一步就瞬间消失（$\gamma\lambda=0$），只有当前格 $S_3$ 能分到功劳 $\rightarrow$ **退化成 TD(0)**。
  * 拉到 **$\lambda = 1$**：脚印几乎不怎么淡（只保留折扣 $\gamma$），整条路径都能分到接近完整的功劳 $\rightarrow$ **逼近 MC**。

本轮生成的交互图：

- [td_lambda_footprints_anim](widgets/03_td_lambda_footprints_anim.html)
- [mc_vs_td_process_anim](widgets/04_mc_vs_td_process_anim.html)

## 第 4 轮 · 提问 · 2026-12-24 10:37:43

太乱 然后两个图合并（变成可选的那种跳转） 言简意赅点

![msg06_1_bf4161ee.png](attachments/msg06_1_bf4161ee.png)

### 回答 · gemini-4-hydrogen · 2026-12-24 10:37:43 → 2026-12-24 10:38:44

已整合成一个卡片：点击顶部标签即可在 **MC 蒙特卡罗**、**TD(0) 时间差分**、**TD(λ) 资格迹** 之间切换，画面不再重叠，每一步只保留当前算式。

核心区别一句话记住：

* **MC（等终局倒推）**：一路只记账、不改表；到终点拿到全部奖励后，从后往前算出真实总回报 $G_t$，一次更新沿途所有状态。
* **TD(0)（走一步算一步）**：每跨出一步，用「即时奖励 $R_{t+1}$ + 折扣后下一格的旧估值 $\gamma V(s')$」当场更新当前格，不需要等终局。
* **TD($\lambda$)（踩脚印按比例分）**：用资格迹 $E(s)$ 记住走过的路（每多走一步乘以 $\gamma\lambda$ 变淡），拿到大奖励时按脚印热度同时回传给前面所有状态；$\lambda=0$ 就是 TD(0)，$\lambda\to 1$ 逼近 MC。

本轮生成的交互图：

- [rl_mc_td_unified](widgets/05_rl_mc_td_unified.html)

## 第 5 轮 · 提问 · 2026-12-24 10:40:08

MC 和TD的公式要写 然后每一步都要放V表和G表等

### 回答 · kimi-k3.1-pro · 2026-12-24 10:40:08 → 2026-12-24 10:42:26

好的，我们在切换卡片中补上**MC 和 TD 的完整公式**，并且每一步都实时展示 **价值表 V(s)**、**回报表 G_t**、以及 **TD(λ) 的资格迹表 E(s)** 的完整计算与更新过程：

<div/>

已按你的要求更新好了。现在切换标签时，**MC / TD(0) / TD(λ) 的公式都固定写在面板里**，而且每一步都能同时看到：

1. **上方路径图**：当前走到哪一格、奖励多少、回传箭头指向谁。
2. **当前步骤计算**：把这一步的数值代入公式，算出 TD 目标、误差 $\delta$ 或真实回报 $G_t$。
3. **V 价值表**：实时显示 $V(S_0), V(S_1), V(S_2)$ 及本步增减量。
4. **辅助查算表**：
   * MC 标签下是 **$G$ 回报表**：到终局后倒推，依次填入 $G_2=100.0 \rightarrow G_1=84.0 \rightarrow G_0=77.6$。
   * TD(0) 标签下是 **单步计算表**：列出当前状态 $s$、下一状态 $s'$、即时奖励 $R$、TD 目标和误差 $\delta$。
   * TD($\lambda$) 标签下是 **$E$ 资格迹表**：显示每踩一格置 1、旧足迹按 $\gamma\lambda$ 衰减，以及最后按 $E(s)$ 比例分给各状态的增量。

可以点击「暂停」后，用「上一步 / 下一步」逐格核对每个表格的更新过程。

本轮生成的交互图：

- [rl_mc_td_full_tables](widgets/06_rl_mc_td_full_tables.html)

## 第 6 轮 · 提问 · 2026-12-24 10:47:55

OK可以你再美化一些

### 回答 · kimi-k3.1-pro · 2026-12-24 10:47:55 → 2026-12-24 10:55:28

可以，这版统一了配色和视觉层级，并加上**可点击跳转的进度条**；当前更新的节点、表格行和计算结果会更醒目。

美化好了，主要调整了这几点：

- **三种算法独立配色**，当前模式、更新节点和结果统一高亮。
- **公式、代入过程、V 表和辅助表分区排列**，减少视觉拥挤。
- **V 表新增“更新前 / 当前值 / ΔV”**，变化更清楚。
- 顶部进度条可以**点击跳转到任意一步**，也可以暂停后逐步查看。
- 保留了 MC 的 **G 表**、TD(0) 的 **TD 计算表**和 TD(λ) 的 **E 资格迹表**。

本轮生成的交互图：

- [rl_mc_td_polished](widgets/07_rl_mc_td_polished.html)

## 第 7 轮 · 提问 · 2026-12-24 10:58:40

你这个更新前的V是随机初始化的么

![msg12_1_1273b4c2.png](attachments/msg12_1_1273b4c2.png)

### 回答 · kimi-k3.1-pro · 2026-12-24 10:58:40 → 2026-12-24 10:59:29

**不是随机生成的。**图里的  
\[
V(S_0)=10,\quad V(S_1)=20,\quad V(S_2)=40
\]
是我手动选定的**固定演示初值**，这样 TD(0) 使用下一状态旧估值时，计算过程更明显；每次重置都会恢复成这三个数。

表格中各列的意思是：

- **更新前**：本步开始之前，价值表里的旧值 \(V_{\text{old}}(s)\)。
- **当前 \(V(s)\)**：本步更新后的新值。
- **\(\Delta V\)**：新值减旧值。
- 后续步骤的“更新前”会继承前面的结果，**不会每步重新初始化**。

实际 tabular RL 中，初始 \(V\) 可以全设为 0、随机初始化，或根据先验知识设定；终局价值通常设为 0。区别在于：

- **MC**：\(G_t\) 完全由本局奖励计算，初始 \(V\) 不影响 \(G_t\)，只影响价值表的更新幅度。
- **TD(0) / TD(\(\lambda\))**：会使用旧的 \(V(s')\) 构造目标，所以初值会影响中间每一步的计算。

在满足充分采样、合适步长等收敛条件时，初值不影响最终应学到的 \(V^\pi\)，主要影响学习过程。图上更准确的标注应该是“**演示初始值（手动设定）**”。

## 第 8 轮 · 提问 · 2026-12-24 14:26:40

帮我写一个简化版的PPO代码

### 回答 · kimi-k3.1-pro · 2026-12-24 14:26:40 → 2026-12-24 14:30:11

下面是一份**可以直接运行的简化版 PPO**，使用 **PyTorch + Gymnasium**，以离散动作环境 **CartPole-v1** 为例。

保留了 PPO 的核心部分：**Actor-Critic、GAE、概率比裁剪、多轮小批量更新、价值损失和熵奖励**；省略了并行环境、KL 早停等工程优化。

先安装依赖：

```bash
pip install torch numpy "gymnasium[classic-control]"
```

将下面代码保存后运行即可：

```python title="ppo_cartpole.py"
import gymnasium as gym
import numpy as np
import torch
import torch.nn as nn
from torch.distributions import Categorical


# =========================
# 1. 超参数
# =========================
SEED = 42

TOTAL_TIMESTEPS = 200_000
ROLLOUT_STEPS = 2048       # 每次至少收集这么多步，再更新网络
UPDATE_EPOCHS = 10         # 每批数据重复训练几轮
MINIBATCH_SIZE = 256

GAMMA = 0.99               # 奖励折扣
GAE_LAMBDA = 0.95          # GAE 参数
CLIP_EPS = 0.2             # PPO 概率比裁剪范围

LR = 3e-4
VALUE_COEF = 0.5           # 价值损失权重
ENTROPY_COEF = 0.01        # 熵奖励权重，鼓励探索
MAX_GRAD_NORM = 0.5


# =========================
# 2. Actor-Critic 网络
# =========================
class ActorCritic(nn.Module):
    def __init__(self, obs_dim, action_dim):
        super().__init__()

        # Actor 和 Critic 共享特征提取层
        self.backbone = nn.Sequential(
            nn.Linear(obs_dim, 64),
            nn.Tanh(),
            nn.Linear(64, 64),
            nn.Tanh(),
        )

        # Actor：输出每个动作的 logits
        self.actor = nn.Linear(64, action_dim)

        # Critic：输出状态价值 V(s)
        self.critic = nn.Linear(64, 1)

    def forward(self, obs):
        features = self.backbone(obs)
        logits = self.actor(features)
        values = self.critic(features).squeeze(-1)
        return logits, values


@torch.no_grad()
def evaluate(model, device, episodes=5):
    """训练结束后，用贪心策略测试。"""
    eval_env = gym.make("CartPole-v1")
    scores = []

    for episode in range(episodes):
        obs, _ = eval_env.reset(seed=SEED + 100 + episode)
        episode_return = 0.0

        while True:
            obs_tensor = torch.as_tensor(
                obs, dtype=torch.float32, device=device
            ).unsqueeze(0)

            logits, _ = model(obs_tensor)
            action = logits.argmax(dim=-1).item()

            obs, reward, terminated, truncated, _ = eval_env.step(action)
            episode_return += reward

            if terminated or truncated:
                break

        scores.append(episode_return)

    eval_env.close()
    return scores


def main():
    np.random.seed(SEED)
    torch.manual_seed(SEED)

    # CartPole 很小，使用 CPU 即可
    device = torch.device("cpu")

    env = gym.make("CartPole-v1")
    obs_dim = env.observation_space.shape[0]
    action_dim = env.action_space.n

    model = ActorCritic(obs_dim, action_dim).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=LR)

    obs, _ = env.reset(seed=SEED)
    global_step = 0
    num_updates = TOTAL_TIMESTEPS // ROLLOUT_STEPS

    for update in range(1, num_updates + 1):

        # =========================
        # 3. 用当前策略收集一批完整回合
        # =========================
        batch_obs = []
        batch_actions = []
        batch_old_log_probs = []
        batch_advantages = []
        batch_returns = []

        collected_steps = 0
        episode_returns = []

        while collected_steps < ROLLOUT_STEPS:
            ep_obs = []
            ep_actions = []
            ep_log_probs = []
            ep_rewards = []
            ep_values = []

            episode_return = 0.0

            while True:
                obs_tensor = torch.as_tensor(
                    obs, dtype=torch.float32, device=device
                ).unsqueeze(0)

                # 采样阶段不计算梯度
                with torch.no_grad():
                    logits, value = model(obs_tensor)
                    distribution = Categorical(logits=logits)

                    action = distribution.sample()
                    log_prob = distribution.log_prob(action)

                next_obs, reward, terminated, truncated, _ = env.step(
                    action.item()
                )

                ep_obs.append(obs)
                ep_actions.append(action.item())
                ep_log_probs.append(log_prob.item())
                ep_rewards.append(float(reward))
                ep_values.append(value.item())

                episode_return += reward
                global_step += 1
                obs = next_obs

                if terminated or truncated:
                    # 真正终止：终局之后没有价值
                    if terminated:
                        bootstrap_value = 0.0
                    else:
                        # 时间上限截断：用 V(最后状态) 估计后续价值
                        final_obs_tensor = torch.as_tensor(
                            next_obs, dtype=torch.float32, device=device
                        ).unsqueeze(0)

                        with torch.no_grad():
                            _, final_value = model(final_obs_tensor)

                        bootstrap_value = final_value.item()
                    break

            # =========================
            # 4. 为当前回合计算 GAE
            # =========================
            episode_length = len(ep_rewards)
            ep_advantages = np.zeros(episode_length, dtype=np.float32)
            gae = 0.0

            for t in reversed(range(episode_length)):
                if t == episode_length - 1:
                    next_value = bootstrap_value
                else:
                    next_value = ep_values[t + 1]

                # TD 误差：δ = r + γV(s') - V(s)
                delta = (
                    ep_rewards[t]
                    + GAMMA * next_value
                    - ep_values[t]
                )

                # GAE：把多步 TD 误差按 (γλ) 衰减累加
                gae = delta + GAMMA * GAE_LAMBDA * gae
                ep_advantages[t] = gae

            # Critic 的训练目标：A(s,a) + V(s)
            ep_values_array = np.asarray(ep_values, dtype=np.float32)
            ep_returns = ep_advantages + ep_values_array

            batch_obs.extend(ep_obs)
            batch_actions.extend(ep_actions)
            batch_old_log_probs.extend(ep_log_probs)
            batch_advantages.extend(ep_advantages.tolist())
            batch_returns.extend(ep_returns.tolist())

            collected_steps += episode_length
            episode_returns.append(episode_return)

            # 开始下一回合
            obs, _ = env.reset()

        # =========================
        # 5. 转成张量
        # =========================
        obs_tensor = torch.as_tensor(
            np.asarray(batch_obs), dtype=torch.float32, device=device
        )
        actions_tensor = torch.as_tensor(
            batch_actions, dtype=torch.long, device=device
        )

        # 采样时的 log π_old(a|s)，训练期间保持不变
        old_log_probs_tensor = torch.as_tensor(
            batch_old_log_probs, dtype=torch.float32, device=device
        )

        advantages_tensor = torch.as_tensor(
            batch_advantages, dtype=torch.float32, device=device
        )
        returns_tensor = torch.as_tensor(
            batch_returns, dtype=torch.float32, device=device
        )

        # 优势标准化，降低训练波动
        advantages_tensor = (
            advantages_tensor - advantages_tensor.mean()
        ) / (advantages_tensor.std() + 1e-8)

        # =========================
        # 6. PPO 多轮小批量更新
        # =========================
        batch_size = len(batch_obs)
        indices = np.arange(batch_size)

        for _ in range(UPDATE_EPOCHS):
            np.random.shuffle(indices)

            for start in range(0, batch_size, MINIBATCH_SIZE):
                mb_indices = indices[start:start + MINIBATCH_SIZE]
                mb_indices = torch.as_tensor(
                    mb_indices, dtype=torch.long, device=device
                )

                logits, values = model(obs_tensor[mb_indices])
                distribution = Categorical(logits=logits)

                new_log_probs = distribution.log_prob(
                    actions_tensor[mb_indices]
                )

                # r(θ) = π_new(a|s) / π_old(a|s)
                ratio = torch.exp(
                    new_log_probs - old_log_probs_tensor[mb_indices]
                )

                mb_advantages = advantages_tensor[mb_indices]

                # PPO-Clip 的两个候选目标
                surrogate_unclipped = ratio * mb_advantages
                surrogate_clipped = (
                    torch.clamp(
                        ratio,
                        1.0 - CLIP_EPS,
                        1.0 + CLIP_EPS,
                    )
                    * mb_advantages
                )

                # 取较小值，避免策略一次更新过大
                actor_loss = -torch.min(
                    surrogate_unclipped,
                    surrogate_clipped,
                ).mean()

                # Critic：拟合 GAE 得到的回报目标
                value_loss = (
                    returns_tensor[mb_indices] - values
                ).pow(2).mean()

                # 熵越大，动作分布越随机；减去熵即鼓励探索
                entropy = distribution.entropy().mean()

                loss = (
                    actor_loss
                    + VALUE_COEF * value_loss
                    - ENTROPY_COEF * entropy
                )

                optimizer.zero_grad()
                loss.backward()

                # 防止梯度过大
                nn.utils.clip_grad_norm_(
                    model.parameters(), MAX_GRAD_NORM
                )
                optimizer.step()

        print(
            f"更新 {update:03d}/{num_updates} | "
            f"总步数 {global_step:7d} | "
            f"回合数 {len(episode_returns):2d} | "
            f"平均回报 {np.mean(episode_returns):6.1f}"
        )

        # PPO 是 on-policy：旧数据用完即丢弃，下次重新采样

    env.close()

    test_scores = evaluate(model, device)
    print("贪心策略测试回报：", [round(score, 1) for score in test_scores])


if __name__ == "__main__":
    main()
```

运行：

```bash
python ppo_cartpole.py
```

### 代码中最关键的 PPO 部分

概率比为：

\[
r_t(\theta)=
\frac{\pi_\theta(a_t\mid s_t)}
{\pi_{\theta_{\text{old}}}(a_t\mid s_t)}
\]

对应代码：

```python
ratio = torch.exp(new_log_probs - old_log_probs_tensor[mb_indices])
```

PPO 的裁剪目标是：

\[
L^{\text{CLIP}}
=
\mathbb{E}\left[
\min\left(
r_t A_t,\,
\operatorname{clip}(r_t,1-\epsilon,1+\epsilon)A_t
\right)
\right]
\]

它限制新旧策略的差异，避免一次梯度更新把策略改得太激进。

这份代码还专门区分了：

- **GAE**：计算“这个动作比预期好多少”，用于训练 Actor。
- **回报目标 Returns**：用于训练 Critic。
- **熵奖励**：防止策略过早变得过于确定。
- **on-policy 数据使用**：每次更新后丢弃旧轨迹，不能像 DQN 一样长期放入经验回放池反复使用。

## 第 9 轮 · 提问 · 2026-12-24 14:27:10

再帮我写简化版 TRPO代码

## 第 10 轮 · 提问 · 2026-12-24 14:29:17

再写一个简化版的OPD代码 和 GRPO代码 要能运行的那种 从verl上找

### 回答 · kimi-k3.1-pro · 2026-12-24 14:30:11 → 2026-12-24 14:37:57

我先核对一下 verl 中 **OPD** 的具体含义及其实现接口，再给你整理成可运行的最小示例；同时会把上一条的 **简化版 TRPO** 一并补上。

已确认：verl 里的 **OPD 指 On-Policy Distillation（在线策略蒸馏）**，不是 PPO 的变体；它让 student 自己生成轨迹，再由 teacher 对这些轨迹提供逐 token 监督。GRPO 则是同一 prompt 采样一组回答，用组内奖励构造优势，不需要 Critic。[OPD 文档](https://verl.readthedocs.io/en/latest/algo/opd.html) [GRPO 文档](https://verl.readthedocs.io/en/latest/algo/grpo.html)

我会把“**算法最小实现**”和“**真实 verl 启动方式**”分开，避免把需要多卡的大框架误称为单文件示例。

下面分三部分：

1. **TRPO**：独立 PyTorch 版，CartPole 上可直接用 CPU 运行。
2. **GRPO**：直接调用 verl 官方训练入口，缩减为单 GPU、小模型配置。
3. **OPD**：直接调用 verl 官方 OPD 示例，使用 student rollout + teacher 逐 token 监督。

其中 GRPO、OPD 脚本以当前 verl `main` 分支为例；小模型配置主要用于**跑通训练流程**，不代表能复现大模型论文效果。

---

# 一、简化版 TRPO

TRPO 的核心是：

\[
\max_\theta \quad
\mathbb E\left[
\frac{\pi_\theta(a|s)}{\pi_{\text{old}}(a|s)}A
\right],
\qquad
\text{约束}\quad
\overline{D}_{KL}(\pi_{\text{old}}\|\pi_\theta)\leq\delta
\]

下面保留了 **GAE、共轭梯度、Fisher 向量积、KL 约束和回溯线搜索**。没有使用 PPO 的裁剪，也没有 Actor 的 Adam 优化器。

安装依赖：

```bash
pip install torch numpy "gymnasium[classic-control]"
```

```python title="trpo_cartpole.py"
import gymnasium as gym
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.distributions import Categorical


SEED = 42
TOTAL_TIMESTEPS = 100_000
ROLLOUT_STEPS = 2048

GAMMA = 0.99
GAE_LAMBDA = 0.95

MAX_KL = 0.01
CG_ITERS = 10
DAMPING = 0.1
LINE_SEARCH_STEPS = 15
ACCEPT_RATIO = 0.05

VALUE_LR = 1e-3
VALUE_EPOCHS = 50


class PolicyNet(nn.Module):
    def __init__(self, obs_dim, action_dim):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(obs_dim, 64),
            nn.Tanh(),
            nn.Linear(64, 64),
            nn.Tanh(),
            nn.Linear(64, action_dim),
        )

    def forward(self, obs):
        return self.net(obs)


class ValueNet(nn.Module):
    def __init__(self, obs_dim):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(obs_dim, 64),
            nn.Tanh(),
            nn.Linear(64, 64),
            nn.Tanh(),
            nn.Linear(64, 1),
        )

    def forward(self, obs):
        return self.net(obs).squeeze(-1)


def flat_grad(gradients):
    return torch.cat([g.reshape(-1) for g in gradients])


def get_flat_params(model):
    return torch.cat(
        [p.detach().reshape(-1) for p in model.parameters()]
    ).clone()


@torch.no_grad()
def set_flat_params(model, vector):
    offset = 0
    for parameter in model.parameters():
        count = parameter.numel()
        parameter.copy_(
            vector[offset:offset + count].view_as(parameter)
        )
        offset += count


def conjugate_gradient(avp_func, b, iterations=CG_ITERS):
    """近似求解 Hx = b，避免显式构造 Hessian 矩阵。"""
    x = torch.zeros_like(b)
    residual = b.clone()
    direction = residual.clone()
    residual_dot = residual.dot(residual)

    for _ in range(iterations):
        hvp = avp_func(direction)
        alpha = residual_dot / (
            direction.dot(hvp) + 1e-12
        )

        x = x + alpha * direction
        residual = residual - alpha * hvp

        new_residual_dot = residual.dot(residual)
        if new_residual_dot.item() < 1e-10:
            break

        direction = residual + (
            new_residual_dot / (residual_dot + 1e-12)
        ) * direction
        residual_dot = new_residual_dot

    return x


def main():
    np.random.seed(SEED)
    torch.manual_seed(SEED)

    # CartPole 很小，CPU 即可
    device = torch.device("cpu")

    env = gym.make("CartPole-v1")
    obs_dim = env.observation_space.shape[0]
    action_dim = env.action_space.n

    policy = PolicyNet(obs_dim, action_dim).to(device)
    value_net = ValueNet(obs_dim).to(device)
    value_optimizer = torch.optim.Adam(
        value_net.parameters(), lr=VALUE_LR
    )

    obs, _ = env.reset(seed=SEED)
    global_step = 0
    num_updates = TOTAL_TIMESTEPS // ROLLOUT_STEPS

    for update in range(1, num_updates + 1):

        # =========================
        # 1. 使用旧策略收集完整回合
        # =========================
        batch_obs = []
        batch_actions = []
        batch_advantages = []
        batch_returns = []

        collected_steps = 0
        episode_returns = []

        while collected_steps < ROLLOUT_STEPS:
            ep_obs = []
            ep_actions = []
            ep_rewards = []
            ep_values = []

            episode_return = 0.0

            while True:
                obs_tensor = torch.as_tensor(
                    obs, dtype=torch.float32, device=device
                ).unsqueeze(0)

                with torch.no_grad():
                    logits = policy(obs_tensor)
                    value = value_net(obs_tensor)
                    action = Categorical(logits=logits).sample()

                next_obs, reward, terminated, truncated, _ = env.step(
                    action.item()
                )

                ep_obs.append(obs)
                ep_actions.append(action.item())
                ep_rewards.append(float(reward))
                ep_values.append(value.item())

                episode_return += reward
                global_step += 1
                obs = next_obs

                if terminated or truncated:
                    if terminated:
                        bootstrap_value = 0.0
                    else:
                        # 时间上限截断时，估计最后状态的后续价值
                        final_obs = torch.as_tensor(
                            next_obs,
                            dtype=torch.float32,
                            device=device,
                        ).unsqueeze(0)

                        with torch.no_grad():
                            bootstrap_value = value_net(
                                final_obs
                            ).item()
                    break

            # =========================
            # 2. 计算 GAE 和 Critic 目标
            # =========================
            episode_length = len(ep_rewards)
            ep_advantages = np.zeros(
                episode_length, dtype=np.float32
            )
            gae = 0.0

            for t in reversed(range(episode_length)):
                if t == episode_length - 1:
                    next_value = bootstrap_value
                else:
                    next_value = ep_values[t + 1]

                delta = (
                    ep_rewards[t]
                    + GAMMA * next_value
                    - ep_values[t]
                )
                gae = delta + GAMMA * GAE_LAMBDA * gae
                ep_advantages[t] = gae

            ep_values = np.asarray(ep_values, dtype=np.float32)
            ep_returns = ep_advantages + ep_values

            batch_obs.extend(ep_obs)
            batch_actions.extend(ep_actions)
            batch_advantages.extend(ep_advantages.tolist())
            batch_returns.extend(ep_returns.tolist())

            collected_steps += episode_length
            episode_returns.append(episode_return)
            obs, _ = env.reset()

        obs_batch = torch.as_tensor(
            np.asarray(batch_obs),
            dtype=torch.float32,
            device=device,
        )
        action_batch = torch.as_tensor(
            batch_actions, dtype=torch.long, device=device
        )
        advantage_batch = torch.as_tensor(
            batch_advantages,
            dtype=torch.float32,
            device=device,
        )
        return_batch = torch.as_tensor(
            batch_returns,
            dtype=torch.float32,
            device=device,
        )

        advantage_batch = (
            advantage_batch - advantage_batch.mean()
        ) / (advantage_batch.std() + 1e-8)

        # =========================
        # 3. 固定旧策略 π_old
        # =========================
        with torch.no_grad():
            old_logits = policy(obs_batch)
            old_log_probs_all = F.log_softmax(
                old_logits, dim=-1
            )
            old_probs = old_log_probs_all.exp()

            old_action_log_probs = old_log_probs_all.gather(
                1, action_batch.unsqueeze(-1)
            ).squeeze(-1)

        def surrogate_and_kl():
            """返回 TRPO 替代目标和 KL(old || new)。"""
            logits = policy(obs_batch)
            log_probs_all = F.log_softmax(logits, dim=-1)

            action_log_probs = log_probs_all.gather(
                1, action_batch.unsqueeze(-1)
            ).squeeze(-1)

            ratio = torch.exp(
                action_log_probs - old_action_log_probs
            )
            surrogate = (
                ratio * advantage_batch
            ).mean()

            kl = (
                old_probs
                * (old_log_probs_all - log_probs_all)
            ).sum(dim=-1).mean()

            return surrogate, kl

        def fisher_vector_product(vector):
            """通过 KL 的二阶导数计算 Hessian/Fisher 向量积。"""
            _, kl = surrogate_and_kl()

            grad_kl = flat_grad(
                torch.autograd.grad(
                    kl,
                    policy.parameters(),
                    create_graph=True,
                )
            )

            grad_kl_vector = grad_kl.dot(vector)

            hvp = flat_grad(
                torch.autograd.grad(
                    grad_kl_vector,
                    policy.parameters(),
                )
            )

            # 加阻尼，提高数值稳定性
            return hvp + DAMPING * vector

        # =========================
        # 4. 计算自然梯度方向
        # =========================
        surrogate, _ = surrogate_and_kl()
        old_surrogate_value = surrogate.item()

        policy_grad = flat_grad(
            torch.autograd.grad(
                surrogate,
                policy.parameters(),
            )
        )

        step_direction = conjugate_gradient(
            fisher_vector_product,
            policy_grad,
        )

        direction_h_direction = step_direction.dot(
            fisher_vector_product(step_direction)
        ).clamp_min(1e-12)

        max_step = torch.sqrt(
            2.0 * MAX_KL / direction_h_direction
        )
        full_step = max_step * step_direction

        expected_improve_full = policy_grad.dot(
            full_step
        ).item()

        # =========================
        # 5. 回溯线搜索：检查 KL 和实际收益
        # =========================
        old_params = get_flat_params(policy)
        accepted = False
        final_kl = 0.0

        for line_search_step in range(LINE_SEARCH_STEPS):
            fraction = 0.5 ** line_search_step
            candidate_step = fraction * full_step

            set_flat_params(
                policy,
                old_params + candidate_step,
            )

            with torch.no_grad():
                new_surrogate, new_kl = surrogate_and_kl()

            actual_improve = (
                new_surrogate.item() - old_surrogate_value
            )
            expected_improve = (
                fraction * expected_improve_full
            )

            improve_ratio = actual_improve / (
                expected_improve + 1e-12
            )

            if (
                new_kl.item() <= MAX_KL
                and actual_improve > 0
                and improve_ratio >= ACCEPT_RATIO
            ):
                accepted = True
                final_kl = new_kl.item()
                break

        if not accepted:
            set_flat_params(policy, old_params)

        # =========================
        # 6. 单独拟合价值网络
        # =========================
        for _ in range(VALUE_EPOCHS):
            values = value_net(obs_batch)
            value_loss = (return_batch - values).pow(2).mean()

            value_optimizer.zero_grad()
            value_loss.backward()
            value_optimizer.step()

        print(
            f"更新 {update:03d}/{num_updates} | "
            f"步数 {global_step:7d} | "
            f"平均回报 {np.mean(episode_returns):6.1f} | "
            f"KL {final_kl:.5f} | "
            f"线搜索 {'接受' if accepted else '拒绝'}"
        )

    env.close()


if __name__ == "__main__":
    main()
```

运行：

```bash
python trpo_cartpole.py
```

---

# 二、verl：简化 GRPO 启动脚本

verl 的 GRPO 配置关键是：

- `algorithm.adv_estimator=grpo`
- `actor_rollout_ref.rollout.n > 1`：每个 prompt 生成一组回答
- 不需要 Critic
- `actor_rollout_ref.actor.use_kl_loss=True`：直接向参考策略添加 KL 正则
- 默认使用 `token-mean` 聚合损失

这些与官方文档一致。[GRPO 算法说明](https://verl.readthedocs.io/en/latest/algo/grpo.html) · [官方启动脚本](https://raw.githubusercontent.com/volcengine/verl/main/examples/grpo_trainer/run_qwen3_8b_fsdp.sh)

## 共同准备工作

verl 的真实 LLM 训练不能直接当作普通 CPU 脚本运行。以下示例面向 **Linux + NVIDIA GPU**，先按官方说明准备 uv、CUDA、vLLM 和 FSDP 环境。[安装文档](https://verl.readthedocs.io/en/latest/start/install.html)

在 verl 仓库根目录准备 GSM8K 数据：

```bash
uv run --frozen --all-packages --extra vllm --extra fsdp \
  python3 examples/data_preprocess/gsm8k.py \
  --local_save_dir "$HOME/data/gsm8k"
```

下面两个 `.sh` 文件也都放在 **verl 仓库根目录**。

```bash title="run_grpo_verl.sh"
#!/usr/bin/env bash
set -euo pipefail

# 单 GPU 小模型示例，建议至少 24 GB 显存
export MODEL_PATH=${MODEL_PATH:-Qwen/Qwen2.5-0.5B-Instruct}

export NNODES=1
export NGPUS_PER_NODE=1

export TRAIN_BATCH_SIZE=16
export PPO_MINI_BATCH_SIZE=4

# 每个 prompt 采样 4 个回答，构成一个 GRPO group
export ROLLOUT_N=4

export MAX_PROMPT_LENGTH=512
export MAX_RESPONSE_LENGTH=512
export PPO_MAX_TOKEN_LEN_PER_GPU=4096

export ROLLOUT_TP=1
export ROLLOUT_GPU_MEM_UTIL=0.35

export TOTAL_EPOCHS=1
export SAVE_FREQ=100
export TEST_FREQ=5

export PROJECT_NAME=verl_mini_grpo
export EXPERIMENT_NAME=qwen05b_grpo

# 调用 verl 官方 GRPO 示例，并覆盖数据与资源参数
bash examples/grpo_trainer/run_qwen3_8b_fsdp.sh \
  data.train_files="['$HOME/data/gsm8k/train.parquet']" \
  data.val_files="['$HOME/data/gsm8k/test.parquet']" \
  trainer.logger=console \
  trainer.val_before_train=False \
  actor_rollout_ref.actor.use_dynamic_bsz=False \
  actor_rollout_ref.actor.ppo_micro_batch_size_per_gpu=1 \
  actor_rollout_ref.rollout.log_prob_use_dynamic_bsz=False \
  actor_rollout_ref.rollout.log_prob_micro_batch_size_per_gpu=1 \
  actor_rollout_ref.ref.log_prob_use_dynamic_bsz=False \
  actor_rollout_ref.ref.log_prob_micro_batch_size_per_gpu=1 \
  actor_rollout_ref.actor.fsdp_config.param_offload=True \
  actor_rollout_ref.actor.fsdp_config.optimizer_offload=True \
  actor_rollout_ref.ref.fsdp_config.param_offload=True \
  "$@"
```

运行：

```bash
bash run_grpo_verl.sh
```

---

# 三、verl：简化 OPD 启动脚本

这里使用官方示例默认的 **PG OPD + k1**：

1. student 自己生成回答；
2. 固定这条 student 轨迹；
3. teacher 计算轨迹中已采样 token 的 log probability；
4. 用负 reverse-KL 估计作为蒸馏信号更新 student；
5. `use_task_rewards=False`，所以这是**纯蒸馏**，不叠加 GRPO 任务奖励。

teacher 与 student 必须共享 tokenizer 和词表，因此下面选择同一 Qwen3 系列的小模型。[OPD 算法与配置](https://verl.readthedocs.io/en/latest/algo/opd.html) · [官方 OPD 脚本](https://raw.githubusercontent.com/volcengine/verl/main/examples/on_policy_distillation_trainer/run_qwen3_8b_fsdp.sh)

这个配置按 **2 张 GPU** 编写：一张负责 student/rollout，另一张组成独立 teacher 资源池。

```bash title="run_opd_verl.sh"
#!/usr/bin/env bash
set -euo pipefail

# 同一模型系列，保证 tokenizer / vocab 一致
export STUDENT_MODEL=${STUDENT_MODEL:-Qwen/Qwen3-0.6B}
export TEACHER_MODEL=${TEACHER_MODEL:-Qwen/Qwen3-1.7B}

# student / rollout 使用 1 张 GPU
export NNODES=1
export NGPUS_PER_NODE=1

# 独立 teacher 资源池使用另外 1 张 GPU
export TEACHER_WORLD_SIZE=1

export TRAIN_BATCH_SIZE=8
export PPO_MINI_BATCH_SIZE=8

export MAX_PROMPT_LENGTH=256
export MAX_RESPONSE_LENGTH=512
export PPO_MAX_TOKEN_LEN_PER_GPU=4096

export ROLLOUT_TP=1
export ROLLOUT_GPU_MEM_UTIL=0.30

export TEACHER_TP=1
export TEACHER_GPU_MEM_UTIL=0.30

# PG OPD：使用 k1 reverse-KL 估计
export DISTILLATION_LOSS_MODE=k1
export USE_POLICY_GRADIENT=True

export ACTOR_LR=1e-6
export TOTAL_EPOCHS=1
export SAVE_FREQ=100
export TEST_FREQ=5

export PROJECT_NAME=verl_mini_opd
export EXPERIMENT_NAME=qwen06b_from_qwen17b_opd

bash examples/on_policy_distillation_trainer/run_qwen3_8b_fsdp.sh \
  data.train_files="['$HOME/data/gsm8k/train.parquet']" \
  data.val_files="['$HOME/data/gsm8k/test.parquet']" \
  trainer.logger=console \
  trainer.val_before_train=False \
  actor_rollout_ref.actor.use_torch_compile=False \
  actor_rollout_ref.actor.use_dynamic_bsz=False \
  actor_rollout_ref.actor.ppo_micro_batch_size_per_gpu=1 \
  actor_rollout_ref.rollout.log_prob_use_dynamic_bsz=False \
  actor_rollout_ref.rollout.log_prob_micro_batch_size_per_gpu=1 \
  distillation.distillation_loss.use_task_rewards=False \
  "$@"
```

运行：

```bash
bash run_opd_verl.sh
```

如果想改成 **GKD OPD**，可将 OPD 脚本末尾的蒸馏配置换成：

```bash
  distillation.distillation_loss.loss_mode=forward_kl_topk \
  distillation.distillation_loss.topk=64 \
  distillation.distillation_loss.use_policy_gradient=False \
  distillation.distillation_loss.use_task_rewards=False
```

注意不要把 `forward_kl_topk` 与 `use_policy_gradient=True` 混用；verl 文档明确说明，这样会浪费大部分 teacher top-k 分布信息，并可能产生误导性的更新。
