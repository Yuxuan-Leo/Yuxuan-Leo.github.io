# PPO-2

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`fa7fcf80-663d-4398-99e9-1977a85d908f`  
> 导出时间：2026-12-27 22:10:08（北京时间）  
> 最后更新：2026-12-27 20:29:32（北京时间）  
> 10 轮提问、17 次回答、11 个交互图、8 个附件

---

## 第 1 轮 · 提问 · 2026-12-27 19:15:42

根据这个图画一下PPO的流程 要清晰的举例 详细的说明

![msg00_1_5c74c2df.png](attachments/msg00_1_5c74c2df.png)

![msg21_1_9ccd7a86.png](attachments/msg21_1_9ccd7a86.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 19:15:42 → 2026-12-27 19:15:43 · error

### 回答 · gemini-4-hydrogen · 2026-12-27 19:16:06 → 2026-12-27 19:16:07 · error

### 回答 · kimi-k3.1-pro · 2026-12-27 19:16:12 → 2026-12-27 19:19:21

我会先把原图重画成“采样 → 奖励与 GAE → 经验回放 → PPO 更新 → 重新采样”的闭环，再用同一组数字手算 GAE、回报和 PPO-Clip，最后对应到你给的代码。

先看一轮 PPO 更新的主线；原图中的四个模型和经验缓冲区都已放进对应步骤。

可以先把整个流程记成一句话：

> **旧策略负责“做题”，奖励模型和 SFT 模型负责“评价”，GAE 负责“分配每个 token 的功劳”，当前策略和价值模型再根据这些评价更新。**

## 一、先分清图中的 5 个角色

| 角色 | 是否训练 | 作用 |
|---|---|---|
| **旧策略** \(\pi_{\text{old}}\) | 本轮采样期间冻结 | 根据用户输入生成回答，产生训练数据 |
| **当前策略** \(\pi_\theta\) | **需要训练** | 读取旧策略产生的数据，通过 PPO-Clip 更新 |
| **SFT / Reference 模型** | 冻结 | 约束 RL 策略不要偏离 SFT 模型太远 |
| **Reward Model** | 冻结 | 给完整回答 \(r(x,y)\) 打分 |
| **Value Model / Critic** \(V_\phi(s_t)\) | **需要训练** | 估计当前状态的预期收益，辅助计算优势 |

注意：**旧策略和当前策略本质上是同一个 Policy LM 的两个状态**。旧策略是生成本批数据时的快照；训练过程中当前策略不断变化，旧策略保持不变。

---

# 二、用一个具体例子走完整流程

假设用户输入：

> \(x=\)“请用一句话解释光合作用”

旧策略生成：

> \(y=\)“植物利用阳光制造养分”

为了方便手算，假设回答恰好被切成 3 个 token：

| 时间步 | 状态 \(s_t\)：已经看到的内容 | 动作 \(a_t\)：生成的 token |
|---|---|---|
| \(t=1\) | 用户问题 \(x\) | “植物” |
| \(t=2\) | \(x+\)“植物” | “利用阳光” |
| \(t=3\) | \(x+\)“植物利用阳光” | “制造养分” |

因此，在大语言模型里：

\[
s_t=(x,y_{<t}),\qquad a_t=y_t
\]

也就是：**状态是上文，动作是下一个 token。**

---

## 第 1 步：旧策略采样，产生训练数据

旧策略逐个 token 生成回答，同时记录：

\[
\left(s_t,\ a_t,\ \log\pi_{\text{old}}(a_t|s_t)\right)
\]

例如：

| token | \(\pi_{\text{old}}(a_t\mid s_t)\) | 旧对数概率 |
|---|---:|---:|
| 植物 | 0.60 | \(\log 0.60\) |
| 利用阳光 | 0.50 | \(\log 0.50\) |
| 制造养分 | 0.40 | \(\log 0.40\) |

这里必须保存**生成当时的旧概率**，因为后面 PPO 要比较：

> “更新后的策略，对这个 token 的概率改变了多少？”

价值模型也会对每个状态给出估值。假设：

\[
V(s_1)=0.20,\quad V(s_2)=0.30,\quad V(s_3)=0.40
\]

回答已经结束，所以：

\[
V(s_4)=0
\]

---

## 第 2 步：奖励模型打分，并加入 SFT 的 KL 约束

### 2.1 Reward Model：评价完整回答

奖励模型读取完整的问题和回答：

\[
r(x,y)=r_{\text{RM}}(x,\text{“植物利用阳光制造养分”})
\]

假设得到：

\[
r(x,y)=0.8
\]

这个分数是示例，**不是概率，也不一定限制在 0～1**。

通常奖励模型只在**最后一个有效 token**给出整体奖励，中间 token 没有独立的 Reward Model 分数。

### 2.2 SFT 模型：限制策略不要跑偏

只追求奖励可能导致模型：

- 重复高分句式；
- 语言变得奇怪；
- 偏离正常回答风格；
- 钻 Reward Model 的空子。

所以图中用 SFT 模型计算 KL 约束，让 RL 策略不要偏离 SFT 太远。

为便于计算，假设每个 token 的 KL 惩罚已经乘好系数 \(\beta\)：

\[
\beta KL_1=0.10,\qquad
\beta KL_2=0.05,\qquad
\beta KL_3=0.10
\]

于是逐 token 奖励为：

\[
r_t=
\begin{cases}
-\beta KL_t, & t<T\\[4pt]
r(x,y)-\beta KL_t, & t=T
\end{cases}
\]

代入例子：

| 时间步 | Reward Model 奖励 | KL 惩罚 | 最终 \(r_t\) |
|---|---:|---:|---:|
| \(t=1\) | 0 | 0.10 | \(-0.10\) |
| \(t=2\) | 0 | 0.05 | \(-0.05\) |
| \(t=3\) | 0.80 | 0.10 | \(0.70\) |

所以：

\[
(r_1,r_2,r_3)=(-0.10,-0.05,0.70)
\]

> **这里的 KL 是“旧策略与 SFT 参考模型”的约束；后面的 PPO ratio 是“当前策略与旧策略”的比较。两者不要混淆。**

---

# 三、第 3 步：用 GAE 计算每个 token 的优势

## 3.1 先算 TD Error

图中公式为：

\[
\delta_t=r_t+\gamma V(s_{t+1})-V(s_t)
\]

它表示：

> 实际获得的奖励，加上下一状态的价值，比原来对当前状态的估计好多少？

为了手算，这里令：

\[
\gamma=1,\qquad \lambda=1
\]

你给出的代码默认是 \(\gamma=1,\lambda=0.95\)，这里只是暂时简化。

### 第 3 个 token

\[
\delta_3
=0.70+1\times0-0.40
=0.30
\]

### 第 2 个 token

\[
\delta_2
=-0.05+0.30-0.30
=-0.05
\]

等等，这里代入 \(V(s_2)=0.30,V(s_3)=0.40\)，正确结果应为：

\[
\delta_2=-0.05+0.40-0.30=\boxed{0.05}
\]

### 第 1 个 token

\[
\delta_1
=-0.10+0.30-0.20
=\boxed{0}
\]

所以：

\[
(\delta_1,\delta_2,\delta_3)=(0,\ 0.05,\ 0.30)
\]

---

## 3.2 从后往前计算 GAE

原图写的是求和形式：

\[
\hat A_t=\sum_{l=0}^{T-t}(\gamma\lambda)^l\delta_{t+l}
\]

代码使用的是等价的反向递推形式：

\[
\hat A_t=\delta_t+\gamma\lambda\hat A_{t+1}
\]

最后一个 token：

\[
\hat A_3=\delta_3=0.30
\]

倒数第二个 token：

\[
\hat A_2
=\delta_2+\gamma\lambda\hat A_3
=0.05+0.30
=0.35
\]

第一个 token：

\[
\hat A_1
=\delta_1+\gamma\lambda\hat A_2
=0+0.35
=0.35
\]

因此：

\[
(\hat A_1,\hat A_2,\hat A_3)=(0.35,\ 0.35,\ 0.30)
\]

### 优势怎么理解？

- \(\hat A_t>0\)：在 Critic 的估计基础上，这个动作比预期更好，策略倾向于提高它的概率。
- \(\hat A_t<0\)：比预期更差，策略倾向于降低它的概率。
- \(\hat A_t\approx0\)：与预期差不多，策略更新信号较弱。

它不是说这个 token 在语法上绝对“好”或“坏”，而是说它**相对于 Value Model 的预期表现如何**。

---

## 3.3 计算 Value Model 的训练目标

原图和代码都使用：

\[
\hat R_t=\hat A_t+V(s_t)
\]

所以：

| 时间步 | \(r_t\) | \(\delta_t\) | \(\hat A_t\) | 原 \(V(s_t)\) | 回报目标 \(\hat R_t\) |
|---|---:|---:|---:|---:|---:|
| 1 | -0.10 | 0.00 | 0.35 | 0.20 | **0.55** |
| 2 | -0.05 | 0.05 | 0.35 | 0.30 | **0.65** |
| 3 | 0.70 | 0.30 | 0.30 | 0.40 | **0.70** |

这里 \(\hat R_t\) 是 **Critic 的回归标签**，训练时应当固定，不应通过它反向传播回旧的 Value Model。

---

# 四、第 4 步：写入 Experience Buffer

每个 token 对应一条经验：

\[
\boxed{
\left(
s_t,\ a_t,\
\log\pi_{\text{old}}(a_t|s_t),\
\hat A_t,\
\hat R_t
\right)
}
\]

例如第二个 token 保存的是：

\[
\left(
s_2,\ \text{“利用阳光”},\
\log0.5,\ 0.35,\ 0.65
\right)
\]

接下来会：

1. 从缓冲区取 mini-batch；
2. 用**当前策略**重新计算这些 token 的概率；
3. 用**当前 Value Model**重新计算状态价值；
4. 更新策略和价值模型；
5. 重复若干 epoch。

虽然叫 Experience Buffer，但它不是 DQN 那种长期保存大量旧数据的 Replay Buffer。PPO 通常只对当前批次训练有限轮数，然后重新采样。

---

# 五、第 5 步：当前策略计算 PPO-Clip Loss

## 5.1 计算新旧策略概率比

\[
\rho_t(\theta)
=
\frac{\pi_\theta(a_t|s_t)}
{\pi_{\text{old}}(a_t|s_t)}
=
\exp\left(
\log\pi_\theta(a_t|s_t)
-\log\pi_{\text{old}}(a_t|s_t)
\right)
\]

其中：

- \(\rho_t=1\)：新旧策略一样；
- \(\rho_t>1\)：当前策略更倾向于生成这个 token；
- \(\rho_t<1\)：当前策略降低了它的概率。

## 5.2 PPO-Clip 目标

\[
L^{\text{CLIP}}(\theta)
=
\mathbb E_t\left[
\min\left(
\rho_t\hat A_t,\
\operatorname{clip}(\rho_t,1-\epsilon,1+\epsilon)\hat A_t
\right)
\right]
\]

你的代码中：

\[
\epsilon=0.2
\]

所以 ratio 被限制在：

\[
[0.8,\ 1.2]
\]

代码最小化的是：

\[
-L^{\text{CLIP}}
\]

---

## 5.3 用第二个 token 手算一次

第二个 token 的优势：

\[
\hat A_2=0.35
\]

旧策略概率为 0.5。假设当前策略更新后变成 0.7：

\[
\rho_2=\frac{0.7}{0.5}=1.4
\]

未裁剪项：

\[
\rho_2\hat A_2
=1.4\times0.35
=0.49
\]

裁剪后的 ratio：

\[
\operatorname{clip}(1.4,0.8,1.2)=1.2
\]

裁剪项：

\[
1.2\times0.35=0.42
\]

所以：

\[
L_2^{\text{CLIP}}=\min(0.49,0.42)=0.42
\]

代码中的损失为：

\[
\boxed{\text{loss}_2=-0.42}
\]

因为当前样本已经越过 \(1.2\) 的裁剪边界，继续提高该 token 概率时，被选中的裁剪项不再提供梯度。

这就是 PPO-Clip 的核心直觉：

> **好 token 可以提高概率，但不要在单次更新中一下子提高太多；坏 token 也是如此。**

PPO 并没有严格保证 ratio 永远落在 \([0.8,1.2]\)，而是通过裁剪目标，限制继续朝过激方向更新的收益。

---

# 六、第 6 步：更新 Value Model

价值模型的损失是：

\[
L_V(\phi)
=
\mathbb E_t\left[
\left(V_\phi^{\text{new}}(s_t)-\hat R_t\right)^2
\right]
\]

例如第一个状态的目标是：

\[
\hat R_1=0.55
\]

假设当前价值模型重新前向计算后得到：

\[
V_\phi^{\text{new}}(s_1)=0.48
\]

那么该样本的损失为：

\[
(0.48-0.55)^2=0.0049
\]

价值模型学习得越准，后续 GAE 的基线通常也越可靠。

---

# 七、原图中 Pretraining Data 和 LM Loss 是什么？

右侧的预训练数据 \(x'\) 和 LM Loss 是**可选项，不是 PPO 必需部分**。

它通常用于缓解模型在 RL 训练后遗忘原有语言能力。实际训练损失可能由以下部分加权组成：

- PPO 策略损失；
- Value MSE 损失；
- 可选的熵正则；
- 可选的预训练 LM 损失。

如果 KL 已经像原图一样加入逐 token 奖励，就不要在没有明确设计的情况下，又盲目重复添加一份相同的 KL 惩罚。

---

# 八、对应你第二张代码

| 代码 | 对应流程 |
|---|---|
| `advantage_estimate()` | 从后往前计算 \(\delta_t\)、GAE 和 \(\hat R_t\) |
| `next_value = ... else 0.0` | 回答结束后 \(V(s_{T+1})=0\) |
| `returns = advantages + values` | \(\hat R_t=\hat A_t+V(s_t)\) |
| `ratio = exp(new_probs - old_probs)` | 计算当前策略与旧策略的概率比 |
| `torch.clamp(ratio, 1-clip, 1+clip)` | 将 ratio 裁剪到指定范围 |
| `torch.min(surr1, surr2)` | 选择较保守的策略目标 |
| `loss = -torch.min(...)` | 把最大化目标改成可最小化的损失 |
| `value_loss()` | 让新价值接近固定的回报目标 |
| `mask_mean()` | 只对有效 token 求平均，忽略 prompt、padding 等无效位置 |

特别注意：代码里的 `new_probs` 和 `old_probs` 名称有些误导。既然使用：

\[
\exp(\text{new\_probs}-\text{old\_probs})
\]

那么它们实际传入的应该是 **log probability**，而不是普通概率。

这段代码主要实现了 **GAE、策略损失和价值损失**；完整 PPO 训练还需要外层的采样、Reward Model、SFT/KL、mini-batch 迭代和优化器更新。

最后把闭环再压缩一次：

> **旧策略生成回答 → Reward Model 给整体奖励 → SFT/KL 限制偏移 → Critic 提供状态价值 → GAE 分配 token 优势 → 当前策略做 Clip 更新 → Critic 做 MSE 更新 → 重新生成下一批数据。**

本轮生成的交互图：

- [ppo_training_flow](widgets/01_ppo_training_flow.html)

## 第 2 轮 · 提问 · 2026-12-27 19:21:37

一点不生动和直观https://yuxuan-leo.github.io/tmp/chat-archive/#/u/peiyuan-fan/c/pi06-step2-chat/r/24 要不你参考一下？

### 回答 · gemini-4-hydrogen · 2026-12-27 19:21:37 → 2026-12-27 19:21:40 · error

### 回答 · kimi-k3.1-pro · 2026-12-27 19:21:47 → 2026-12-27 19:25:43

可以，我刚才确实写得太像公式讲义了。我先看看你给的讲解方式，再改成“一个回答如何从生成到被奖励、被扣分，最后让模型调整说话倾向”的直观演示。

这个参考的关键不是“公式更多”，而是：**把符号变成画面里的具体东西，让数据一步步流动，并且每一步都能点、能对照。**我按这个方式重做：同一句回答贯穿始终，先自动演示，再让你逐点查看。

这次别先读公式，直接看“同一个 token 的旅程”。图会自动播放；点任意步骤就会停下，方便逐步对照。

最容易抽象的是 Clip。下面这个可以亲手拖：固定旧概率为 50%，拖动“新概率”，就能看见什么时候正常训练、什么时候梯度被裁掉；切换优势正负，还能看到两个方向并不对称。

这版把原图翻译成了一个**“学生写作训练班”**：

| 原图角色 | 直观身份 | 在例子里做什么 |
|---|---|---|
| 旧策略 \(\pi_{\text{old}}\) | 先作答的学生 | 写出“植物利用阳光制造养分”，保留每个 token 的生成概率 |
| Reward Model | 看整篇答案的老师 | 最后给完整回答 \(+0.80\) |
| SFT 模型 | 防止学生跑偏的教练 | 每个 token 根据偏离程度扣分 |
| Value Model | 估分员 | 事先预测当前答案大概能拿多少分 |
| GAE | 复盘老师 | 从后往前判断每个 token“比预期好多少” |
| PPO-Clip | 限制修改幅度的护栏 | 允许调整生成倾向，但不让一次更新冲得太猛 |

## 建议这样看这两张图

1. **第一张先自动播放一遍**，只需要盯住“利用阳光”这个 token。
2. 再点第 2、3 步，看它怎样依次变成：
   \[
   \text{旧概率 }50\%
   \rightarrow r_2=-0.05
   \rightarrow \hat A_2=+0.35
   \rightarrow \hat R_2=0.65
   \]
3. 第二张分别把新概率拖到 **25%、50%、60%、70%**，再切换优势正负，就能发现：
   - \(+0.35\) 时，模型倾向于提高这个 token 的概率；
   - \(-0.35\) 时，模型倾向于降低它的概率；
   - **Clip 不是简单地把所有越界情况都关掉**，而是选择更保守的一项。

## 对应你给的代码，其实只有三件事

- `advantage_estimate()`：第一张图的第 3 步，**从后往前写复盘评语**。
- `policy_loss()`：第二张互动图，**根据新旧概率变化和优势调整说话倾向**。
- `value_loss()`：让估分员校准自己，例如把 \(0.58\) 往目标 \(0.65\) 拉近。

其中 `new_probs`、`old_probs` 实际应传入**对数概率**，所以代码才用：

\[
\rho=\exp(\text{new\_probs}-\text{old\_probs})
\]

整张原图现在可以压缩成一句有画面的话：

> **旧学生先写答案 → 三位老师分别评价内容、风格和预期 → GAE 给每个词写复盘评语 → PPO 让学生小步调整 → 用调整后的学生重新作答。**

图中的分数和概率是为了演示而构造的教学算例；流程与你给的原图和代码一致。

本轮生成的交互图：

- [ppo_vivid_stepper](widgets/02_ppo_vivid_stepper.html)
- [ppo_clip_playground](widgets/03_ppo_clip_playground.html)

## 第 3 轮 · 提问 · 2026-12-27 19:51:22

OK 我看懂为啥2048了现在你只需要做的是：画图5的动图 把图1-4的观点嵌入进去 你可以重构 但是尽量优美通俗易懂 图文并茂 画比较match的图片 比如小车或者曲线什么的

![msg07_1_b4ad06cf.png](attachments/msg07_1_b4ad06cf.png)

![msg07_2_d9b45bd3.png](attachments/msg07_2_d9b45bd3.png)

![msg07_3_08deab9b.png](attachments/msg07_3_08deab9b.png)

![msg07_4_fc01d310.png](attachments/msg07_4_fc01d310.png)

![msg07_5_452d1371.png](attachments/msg07_5_452d1371.png)

### 回答 · kimi-k3.1-pro · 2026-12-27 19:51:22 → 2026-12-27 19:54:43

我把它重构成一集完整的“小车训练现场”：**实时推车攒录像 → 每局倒推 GAE → 2048 条洗牌分批 → Actor/Critic 更新**。四段会自动连播，也可以逐段暂停查看。

已把图 1～4 全部嵌进四幕动画，并重点画准了一处容易混淆的地方：

> **“攒满 2048 步后更新一次”指一轮完整的更新阶段，实际包含 \(10 \times 8 = 80\) 次 `optimizer.step()`，并非只做一次梯度更新。**

建议重点暂停看：
- **第 2 幕**：\(r,V,V_{\text{next}}\) 如何算出 \(\delta_t\)，再倒推出 \(A_t,R_t\)。
- **第 3 幕**：五份 2048 长的数组如何洗牌、切成 256 条的小批量。
- **第 4 幕**：Actor 调动作概率，Critic 把估分曲线拉向回报目标。

本轮生成的交互图：

- [ppo_cartpole_2048_story](widgets/04_ppo_cartpole_2048_story.html)

## 第 4 轮 · 提问 · 2026-12-27 19:55:42

越画越丑整体流程也没有

### 回答 · gemini-4-hydrogen · 2026-12-27 19:55:42 → 2026-12-27 19:55:46 · error

### 回答 · gemini-4-hydrogen · 2026-12-27 19:55:50 → 2026-12-27 19:55:54 · error

### 回答 · kimi-k3.1-pro · 2026-12-27 19:56:00 → 2026-12-27 19:58:49

你说得对，问题不是细节不够，而是我把流程拆碎了。**这次只保留一张总图：四个环节始终同时可见，动画只表示“数据现在走到哪”，不再切页、不再堆卡片。**

这张图只看一条主线就够了：

\[
\boxed{\text{小车实时交互}\;\rightarrow\;\text{攒满 2048 条}\;\rightarrow\;\text{GAE 算出 }A,R\;\rightarrow\;\text{PPO 分批更新}\;\rightarrow\;\text{重新采样}}
\]

下方两块只是当前环节的“放大镜”，不是额外分支；顶部文字和流动圆点会指示当前正在发生哪一步。

本轮生成的交互图：

- [ppo_one_piece_flow](widgets/05_ppo_one_piece_flow.html)

## 第 5 轮 · 提问 · 2026-12-27 20:00:58

那我还是觉得你给我的图片六合彩那个更清晰要不你参考他？

### 回答 · kimi-k3.1-pro · 2026-12-27 20:00:58 → 2026-12-27 20:01:08 · aborted

## 第 6 轮 · 提问 · 2026-12-27 20:01:14

那我还是觉得我给你的图片那个更清晰要不你参考他？

### 回答 · kimi-k3.1-pro · 2026-12-27 20:01:14 → 2026-12-27 20:03:31

对，就应该直接照你给的图 5，不该再另起一套版式。这次我保留它的核心布局：**左侧 Actor-Critic 双头，中间小车与 Rollout/GAE，右侧 PPO 优化器，底部数值与公式对照**；只给这张总架构加流动动画和分步高亮，主图始终不消失。

这版严格沿用了你图 5 的信息架构：

- **总架构始终完整显示**，切换帧只是高亮当前环节，不再把流程藏起来。
- **帧 2** 嵌入实时采样与 2048 条录像。
- **帧 3** 嵌入 \(\delta_t\)、GAE 倒推、回报目标和局尾 bootstrap。
- **帧 4** 嵌入五份数组、256 条小批量、10 epochs、80 次梯度步及双头损失。
- 点击 **“模拟一次 sample()”**，会按 16.8% / 83.2% 的概率实际抽取左推或右推。

本轮生成的交互图：

- [ppo_reference_style_debugger](widgets/06_ppo_reference_style_debugger.html)

## 第 7 轮 · 提问 · 2026-12-27 20:06:28

下步该怎么做 先解释 然后动图演示 最后代码告诉我

![msg17_1_46dc6fb6.png](attachments/msg17_1_46dc6fb6.png)

### 回答 · kimi-k3.1-pro · 2026-12-27 20:06:28 → 2026-12-27 20:08:52

下一步就是进入 **PPO 更新阶段**。核心不是再算一次 GAE，也不是把 2048 个奖励直接平均，而是：

1. **整理训练 Batch**：得到五份长度均为 2048 的数组  
   \[
   (obs,\ actions,\ old\_log\_probs,\ advantages,\ returns)
   \]
2. **优势只标准化一次**：
   \[
   \hat A_t=\frac{A_t-\operatorname{mean}(A)}
   {\operatorname{std}(A)+10^{-8}}
   \]
3. **重复 10 个 epoch**：每轮重新打乱 2048 个下标，切成 \(2048/256=8\) 个 mini-batch。
4. **每个 mini-batch 都重新前向当前网络**：计算新动作概率、新状态价值和熵，再计算 PPO 损失并执行一次 `optimizer.step()`。
5. 因此，一轮完整更新共有：
   \[
   10\times8=\boxed{80\text{ 次梯度更新}}
   \]
   完成后丢弃这批旧数据，用新策略重新采样。

最关键的区别是：**\(old\_log\_probs,\hat A,R\) 在这 80 次更新中固定；\(new\_log\_probs,V_{\text{new}}\) 每个 mini-batch 都用当前网络重新计算。**

下面这段代码可以直接接在 **GAE 已经算完、五份 Batch 数据已经拼接好**之后。它假设你的 `model(obs)` 返回 `(logits, values)`，动作是 CartPole 的离散动作。

```python title="ppo_update.py"
import torch
from torch import nn
from torch.distributions import Categorical


def ppo_update(
    model,
    optimizer,
    obs,
    actions,
    old_log_probs,
    advantages,
    returns,
    update_epochs=10,
    minibatch_size=256,
    clip_eps=0.2,
    value_coef=0.5,
    entropy_coef=0.01,
    max_grad_norm=0.5,
):
    """对一个已经完成 Rollout 和 GAE 的 Batch 执行 PPO 更新。"""
    device = next(model.parameters()).device

    # obs: [N, obs_dim]，CartPole 中通常是 [2048, 4]
    obs = torch.as_tensor(
        obs, dtype=torch.float32, device=device
    ).detach()

    # 其余四份数据均为长度 N 的一维数组
    def to_vector(data, dtype=torch.float32):
        return torch.as_tensor(
            data, dtype=dtype, device=device
        ).detach().reshape(-1)

    actions = to_vector(actions, torch.long)
    old_log_probs = to_vector(old_log_probs)
    advantages = to_vector(advantages)
    returns = to_vector(returns)

    n_samples = obs.shape[0]

    if n_samples == 0:
        raise ValueError("训练 Batch 不能为空")

    for name, tensor in {
        "actions": actions,
        "old_log_probs": old_log_probs,
        "advantages": advantages,
        "returns": returns,
    }.items():
        if tensor.numel() != n_samples:
            raise ValueError(
                f"{name} 的长度为 {tensor.numel()}，"
                f"但 obs 的样本数为 {n_samples}"
            )

    # 整个 2048 条 Batch 只标准化一次，不在每个 mini-batch 内重新标准化
    advantages = (
        advantages - advantages.mean()
    ) / (advantages.std(unbiased=False) + 1e-8)

    model.train()

    totals = {
        "actor_loss": 0.0,
        "value_loss": 0.0,
        "entropy": 0.0,
        "total_loss": 0.0,
    }
    update_count = 0

    # 2048 条数据反复学习 10 轮，每轮重新打乱
    for _epoch in range(update_epochs):
        shuffled_indices = torch.randperm(n_samples, device=device)

        # N=2048、minibatch_size=256 时，每个 epoch 有 8 批
        for start in range(0, n_samples, minibatch_size):
            mb = shuffled_indices[start:start + minibatch_size]

            mb_obs = obs[mb]
            mb_actions = actions[mb]
            mb_old_log_probs = old_log_probs[mb]
            mb_advantages = advantages[mb]
            mb_returns = returns[mb]

            # 必须使用“当前网络”重新前向，不能复用采样时的 logits 和 V
            logits, new_values = model(mb_obs)
            new_values = new_values.reshape(-1)

            distribution = Categorical(logits=logits)

            # 查询当时实际执行的动作，在当前策略下的对数概率
            new_log_probs = distribution.log_prob(mb_actions)
            entropy = distribution.entropy().mean()

            # PPO 新旧策略概率比
            ratio = torch.exp(new_log_probs - mb_old_log_probs)

            surrogate_1 = ratio * mb_advantages
            surrogate_2 = (
                torch.clamp(
                    ratio,
                    1.0 - clip_eps,
                    1.0 + clip_eps,
                )
                * mb_advantages
            )

            actor_loss = -torch.min(
                surrogate_1, surrogate_2
            ).mean()

            # returns 是固定目标，new_values 随当前 Critic 改变
            value_loss = (
                new_values - mb_returns
            ).pow(2).mean()

            total_loss = (
                actor_loss
                + value_coef * value_loss
                - entropy_coef * entropy
            )

            optimizer.zero_grad(set_to_none=True)
            total_loss.backward()

            nn.utils.clip_grad_norm_(
                model.parameters(), max_grad_norm
            )

            # 每个 256 条 mini-batch 都执行一次真正的参数更新
            optimizer.step()

            update_count += 1
            totals["actor_loss"] += actor_loss.item()
            totals["value_loss"] += value_loss.item()
            totals["entropy"] += entropy.item()
            totals["total_loss"] += total_loss.item()

    average_logs = {
        name: value / update_count
        for name, value in totals.items()
    }
    average_logs["update_count"] = update_count

    return average_logs


# 假设以下五份数据已由 Rollout + GAE 阶段生成：
# obs_tensor:             [2048, 4]
# actions_tensor:         [2048]
# old_log_probs_tensor:   [2048]
# advantages_tensor:      [2048]，本例传入尚未标准化的 A
# returns_tensor:         [2048]

logs = ppo_update(
    model=model,
    optimizer=optimizer,
    obs=obs_tensor,
    actions=actions_tensor,
    old_log_probs=old_log_probs_tensor,
    advantages=advantages_tensor,
    returns=returns_tensor,
    update_epochs=10,
    minibatch_size=256,
    clip_eps=0.2,
    value_coef=0.5,
    entropy_coef=0.01,
)

print(logs)
# 预期 update_count = 10 × (2048 / 256) = 80

# 到这里，本批数据已经用完。
# 下一步应清空 Rollout 列表，使用更新后的 model 重新采样，
# 不要继续拿这批 old_log_probs 和 returns 做新一轮 PPO 更新。
```

本轮生成的交互图：

- [ppo_after_gae_update](widgets/07_ppo_after_gae_update.html)

## 第 8 轮 · 提问 · 2026-12-27 20:11:15

old_log_probs,这里具体指的是什么

### 回答 · kimi-k3.1-pro · 2026-12-27 20:11:15 → 2026-12-27 20:11:59

`old_log_probs` 指的是：

> **在 Rollout 采样时，生成这批数据的旧策略 \(\pi_{\text{old}}\)，对“当时实际执行的那个动作”所给概率的对数。**

第 \(t\) 步保存的是：

\[
\boxed{
old\_log\_probs[t]
=
\log \pi_{\text{old}}(a_t\mid s_t)
}
\]

这里一定同时对应三样东西：**当时的状态、当时实际抽中的动作、当时的旧策略。**

## 用 CartPole 具体看一次

假设第 \(t\) 步，小车状态为：

\[
s_t=[x,\dot x,\theta,\dot\theta]
\]

旧策略的 Actor 输出：

\[
\text{logits}=[-0.40,\ 1.20]
\]

经过 Softmax：

\[
\pi_{\text{old}}(\cdot\mid s_t)
=
[\underbrace{0.168}_{\text{左推}},\
\underbrace{0.832}_{\text{右推}}]
\]

注意，此时模型还没有执行动作，只是给出了两个动作的概率。

### 情况一：`sample()` 抽中了右推

因为右推是实际执行的动作 \(a_t=1\)，所以保存：

\[
old\_log\_probs[t]=\log 0.832\approx-0.184
\]

环境随后真实执行：

```python
next_obs, reward, terminated, truncated, info = env.step(1)
```

### 情况二：虽然右推概率高，但这次抽中了左推

那么实际动作是 \(a_t=0\)，保存的就不是右推的 \(-0.184\)，而是：

\[
old\_log\_probs[t]=\log 0.168\approx-1.784
\]

所以，`old_log_probs` **不是保存最大动作的概率，也不是保存完整概率分布**，而是保存：

> 当时实际抽中的动作，在旧策略下有多大对数概率。

---

## 一批 2048 条数据里，它长什么样？

| 下标 | 当时状态 | 实际动作 | 旧策略给该动作的概率 | 保存的 `old_log_probs` |
|---|---|---|---:|---:|
| 0 | \(s_0\) | 右推 | 0.832 | \(-0.184\) |
| 1 | \(s_1\) | 左推 | 0.420 | \(\log0.420\approx-0.868\) |
| 2 | \(s_2\) | 右推 | 0.735 | \(\log0.735\approx-0.308\) |
| … | … | … | … | … |
| 2047 | \(s_{2047}\) | 左推 | 0.168 | \(-1.784\) |

因此它的形状通常就是：

```python
old_log_probs_tensor.shape == torch.Size([2048])
```

**一个时间步对应一个浮点数。**

---

## 为什么 PPO 更新时还需要它？

采样完成以后，当前策略会不断更新。假设进行了若干次参数更新后，当前策略对同一个状态、同一个右推动作，给出的概率从：

\[
0.832\longrightarrow0.846
\]

于是：

\[
new\_log\_prob=\log0.846\approx-0.167
\]

而旧概率仍然是采样时保存的：

\[
old\_log\_prob=-0.184
\]

PPO 用二者计算：

\[
\rho_t
=
\frac{\pi_\theta(a_t\mid s_t)}
{\pi_{\text{old}}(a_t\mid s_t)}
=
\exp(new\_log\_prob-old\_log\_prob)
\]

代入：

\[
\rho_t
=
\exp[-0.167-(-0.184)]
=
\exp(0.017)
\approx1.017
\]

它表示：

> 对这条旧经验里的同一个动作，当前策略的选择概率已经变成采样时的 **1.017 倍**。

在这 10 个 epoch、80 次更新中：

- `old_log_probs` 始终不变；
- `new_log_probs` 每次用当前网络重新计算；
- `ratio` 因而逐渐反映当前策略偏离旧策略多少。

---

## 为什么不能更新时重新计算 `old_log_probs`？

如果用当前网络重新计算“旧概率”，那就相当于把参照物也移动了。极端情况下会得到：

\[
old\_log\_prob=new\_log\_prob
\quad\Longrightarrow\quad
\rho=1
\]

这样 PPO 就不知道当前策略相对于采样策略改变了多少，Clip 也失去了意义。

所以旧概率必须：

```python
old_log_probs = old_log_probs.detach()
```

只作为固定数据使用，不参与梯度回传。

## 它在采样代码里通常这样产生

```python
from torch.distributions import Categorical

with torch.no_grad():
    logits, value = model(obs_t)

    dist = Categorical(logits=logits)

    # 按当前旧策略的概率分布抽动作
    action = dist.sample()

    # 只记录“实际抽中的这个动作”的对数概率
    old_log_prob = dist.log_prob(action)

# 环境执行的是 sample() 抽中的动作，不一定是概率最大的动作
next_obs, reward, terminated, truncated, _ = env.step(action.item())

ep_obs.append(obs_t)
ep_actions.append(action)
ep_old_log_probs.append(old_log_prob)
ep_rewards.append(reward)
ep_values.append(value)
```

一句话记忆：

> **`old_log_probs` 就是旧策略在每条经验上留下的“当时我做这个选择的把握有多大”，PPO 后面拿它作固定参照，检查新策略把这个选择改变了多少。**

## 第 9 轮 · 提问 · 2026-12-27 20:17:21

补全main函数然后画下这个的流程

![msg21_1_9ccd7a86.png](attachments/msg21_1_9ccd7a86.png)

### 回答 · kimi-k3.1-pro · 2026-12-27 20:17:21 → 2026-12-27 20:20:14

可以。先说明边界：**只凭这个 `PPO` 类，无法补出完整的 RLHF 系统**，因为还缺少你的真实模型、环境或 Rollout 代码。下面我补一个**可直接运行的最小 `main()`**：用合成序列数据把 `sample → old_log_probs → GAE → policy_loss/value_loss → backward` 全部串通。把代码放在你截图中的 `PPO` 类后面即可，原类不需要修改。

```python title="main.py"
import copy
import torch
from torch import nn
from torch.distributions import Categorical


class TinyActorCritic(nn.Module):
    """最小双头网络：逐位置输出动作 logits 和状态价值。"""

    def __init__(self, obs_dim, action_dim, hidden_dim=64):
        super().__init__()
        self.backbone = nn.Sequential(
            nn.Linear(obs_dim, hidden_dim),
            nn.Tanh(),
        )
        self.actor_head = nn.Linear(hidden_dim, action_dim)
        self.critic_head = nn.Linear(hidden_dim, 1)

    def forward(self, obs):
        """
        obs:    [B, T, obs_dim]
        logits: [B, T, action_dim]
        values: [B, T]
        """
        hidden = self.backbone(obs)
        logits = self.actor_head(hidden)
        values = self.critic_head(hidden).squeeze(-1)
        return logits, values


def compute_masked_gae(ppo, rewards, values, lengths):
    """
    对 batch 中每条序列分别计算 GAE，避免 padding 影响有效位置。

    rewards: [B, T]
    values:  [B, T]
    lengths: [B]
    """
    batch_size, seq_len = rewards.shape
    advantages = torch.zeros_like(rewards)
    returns = torch.zeros_like(rewards)

    for b in range(batch_size):
        length = int(lengths[b].item())

        adv_b, return_b = ppo.advantage_estimate(
            rewards[b:b + 1, :length],
            values[b:b + 1, :length],
        )

        advantages[b:b + 1, :length] = adv_b
        returns[b:b + 1, :length] = return_b

    return advantages, returns


def main():
    torch.manual_seed(7)
    device = torch.device(
        "cuda" if torch.cuda.is_available() else "cpu"
    )

    # 数据与模型配置
    batch_size = 4
    seq_len = 6
    obs_dim = 8
    action_dim = 8

    # 外层采样次数；每次采样后，用同一批旧数据做 4 次 PPO 更新
    outer_steps = 30
    ppo_epochs = 4

    model = TinyActorCritic(
        obs_dim=obs_dim,
        action_dim=action_dim,
    ).to(device)

    # old_model 是生成本批数据时的策略快照
    old_model = copy.deepcopy(model).to(device)
    old_model.eval()
    for parameter in old_model.parameters():
        parameter.requires_grad_(False)

    optimizer = torch.optim.Adam(
        model.parameters(), lr=3e-4
    )

    ppo = PPO(
        clip=0.2,
        gamma=1.0,
        lam=0.95,
    )

    for outer_step in range(1, outer_steps + 1):
        # ============================================================
        # 1. 固定旧策略，生成一批 Rollout 数据
        # ============================================================
        old_model.load_state_dict(model.state_dict())
        old_model.eval()

        # 合成序列观测：[B,T,D]
        obs = torch.randn(
            batch_size, seq_len, obs_dim, device=device
        )

        # 每条序列具有不同有效长度，用于演示 act_mask
        lengths = torch.randint(
            low=2,
            high=seq_len + 1,
            size=(batch_size,),
            device=device,
        )

        positions = torch.arange(
            seq_len, device=device
        ).unsqueeze(0)

        act_mask = (
            positions < lengths.unsqueeze(1)
        ).float()  # [B,T]

        with torch.no_grad():
            old_logits, old_values = old_model(obs)

            old_distribution = Categorical(
                logits=old_logits
            )

            # 实际采样动作：[B,T]
            actions = old_distribution.sample()

            # 只保存实际采样动作的旧对数概率：[B,T]
            old_log_probs = old_distribution.log_prob(
                actions
            )

            # 合成任务：每个位置的正确动作是 obs 中最大维度的下标
            target_actions = obs.argmax(dim=-1)

            rewards = (
                actions == target_actions
            ).float()

            # padding 位置没有奖励
            rewards = rewards * act_mask

            # =========================================================
            # 2. GAE 每批只计算一次
            # ============================================
            advantages, returns = compute_masked_gae(
                ppo=ppo,
                rewards=rewards,
                values=old_values,
                lengths=lengths,
            )

        # 只在有效位置上标准化优势
        valid_advantages = advantages[act_mask.bool()]
        adv_mean = valid_advantages.mean()
        adv_std = valid_advantages.std(unbiased=False)

        advantages = (
            (advantages - adv_mean) / (adv_std + 1e-8)
        ) * act_mask

        #  detach：这些都是本批 PPO 更新期间的固定数据
        obs = obs.detach()
        actions = actions.detach()
        old_log_probs = old_log_probs.detach()
        advantages = advantages.detach()
        returns = returns.detach()
        act_mask = act_mask.detach()

        # ============================================================
        # 3. 使用同一批数据执行若干次 PPO 更新
        # ============================================================
        for _ppo_epoch in range(ppo_epochs):
            model.train()

            # 当前网络重新前向，不能使用旧的 logits 和 values
            new_logits, new_values = model(obs)
            new_distribution = Categorical(
                logits=new_logits
            )

            # 查询当时动作在当前策略下的新对数概率
            new_log_probs = new_distribution.log_prob(
                actions
            )

            # 你的 mask_mean 对二维输入返回 [B]，
            # 所以这里再调用 mean() 得到标量 Loss
            actor_loss = ppo.policy_loss(
                new_probs=new_log_probs,
                old_probs=old_log_probs,
                advantages=advantages,
                act_mask=act_mask,
            ).mean()

            critic_loss = ppo.value_loss(
                new_values=new_values,
                returns=returns,
                act_mask=act_mask,
            ).mean()

            entropy = ppo.mask_mean(
                new_distribution.entropy(),
                act_mask,
            ).mean()

            total_loss = (
                actor_loss
                + 0.5 * critic_loss
                - 0.01 * entropy
            )

            optimizer.zero_grad(set_to_none=True)
            total_loss.backward()

            nn.utils.clip_grad_norm_(
                model.parameters(), max_norm=0.5
            )
            optimizer.step()

        if outer_step % 5 == 0 or outer_step == 1:
            mean_reward = (
                rewards.sum() / act_mask.sum()
            ).item()

            print(
                f"step={outer_step:02d} | "
                f"reward={mean_reward:.3f} | "
                f"actor={actor_loss.item():.4f} | "
                f"critic={critic_loss.item():.4f} | "
                f"entropy={entropy.item():.4f}"
            )

    print("最小 PPO 训练流程运行完成。")


if __name__ == "__main__":
    main()
```

下面这张图对应上面的 `main()`，不是完整的 RLHF 架构图：**上半部分是每次外层循环只做一次的 Rollout+GAE，下半部分是使用固定旧数据重复执行的 PPO 更新。**

这份 `main()` 里特意处理了两个容易报错或训练出错的地方：

1. **你的 `mask_mean()` 对二维输入返回的是 `[B]`，不是标量**，所以三个损失后面都加了 `.mean()`，否则不能直接对 `total_loss.backward()`。
2. **变长序列分别计算 GAE**，先算完再补回 `[B,T]`，避免 padding 位置的奖励和价值通过反向递推污染有效位置。

整份代码的主线就是：

\[
\boxed{
\begin{aligned}
&old\_model
\rightarrow actions,\ old\_log\_probs,\ old\_values,\ rewards\\
&\qquad\rightarrow GAE
\rightarrow advantages,\ returns\\
&\qquad\rightarrow model\text{ 重新前向}
\rightarrow new\_log\_probs,\ new\_values\\
&\qquad\rightarrow actor\_loss+critic\_loss-entropy
\rightarrow optimizer.step()
\end{aligned}}
\]

示例使用的是合成数据与 `ppo_epochs=4`，只是为了验证整个流程能够运行；接入真实任务时，主要替换观测、动作采样和奖励生成部分，后面的 GAE 与 PPO 更新逻辑可以保留。

本轮生成的交互图：

- [ppo_main_code_flow](widgets/08_ppo_main_code_flow.html)

## 第 10 轮 · 提问 · 2026-12-27 20:21:03

画的不好 没有举例 也不生动 公式也没有用Latex

### 回答 · kimi-k3.1-pro · 2026-12-27 20:21:03 → 2026-12-27 20:24:18

这次不补代码，只重画图。我改用**一条可以逐行验算的三步小车轨迹**：旧概率、实际采样动作、奖励、GAE、标准化优势、新旧概率比和 Loss 全部使用同一组数字；图内公式也改成正式数学排版，不再放代码式字符串。

这次四个画面使用的是**同一条数据**，可以直接顺着验算：

\[
\boxed{
\begin{aligned}
&\text{旧策略采样：}\quad
\ln 0.832=-0.184,\qquad r_3=1,\qquad V_{\text{old}}(s_3)=0\\[3pt]
&\text{GAE：}\quad
A_3=1,\qquad R_3=A_3+V_{\text{old}}(s_3)=1\\[3pt]
&\text{标准化：}\quad
\hat A_3=+1.214\\[3pt]
&\text{当前策略重新前向：}\quad
\rho_3=\frac{0.846}{0.832}=1.017\\[3pt]
&\text{两个损失：}\quad
L_{\text{actor}}=-1.2346,\qquad
L_{\text{value}}=(0.35-1)^2=0.4225\\[3pt]
&\text{总损失：}\quad
L=-1.2346+0.5\times0.4225-0.01\times0.4296
\approx-1.0277
\end{aligned}}
\]

这组数字是为了手算构造的教学轨迹；实际运行 `main()` 时随机观测和动作会不同，但数据之间的计算关系完全一致。

本轮生成的交互图：

- [ppo_main_worked_example](widgets/09_ppo_main_worked_example.html)

### 回答 · kimi-k3.1-pro · 2026-12-27 20:29:30 → 2026-12-27 20:32:16

对，上一版还是在“念变量名”，没有把变量变成具体事件。这次我直接拿 **\(B=1,\ T=3\) 的一段小车录像**走一遍：每一步推了哪边、旧概率是多少、奖励和价值是多少、GAE 怎样从第 3 步倒推回第 1 步，以及 PPO 最后为什么提高或降低某个动作的概率。公式也用正式数学排版。

这次把计算顺序明确写出来。本例取：

\[
\gamma=1,\qquad \lambda=0.95,\qquad V(s_4)=0
\]

### 1. 先算每一步的 TD Error

\[
\delta_t=r_t+\gamma V(s_{t+1})-V(s_t)
\]

例如第 1 步：

\[
\delta_1
=1+1\times0.30-0.20
=\boxed{1.10}
\]

同理：

\[
\delta_2=1+0.40-0.30=1.10,\qquad
\delta_3=1+0-0.40=0.60
\]

### 2. 再从第 3 步倒推优势

\[
A_t=\delta_t+\gamma\lambda A_{t+1}
\]

计算顺序严格是：

\[
\boxed{A_3\longrightarrow A_2\longrightarrow A_1}
\]

即：

\[
\begin{aligned}
A_3&=0.60\\
A_2&=1.10+0.95\times0.60=1.67\\
A_1&=1.10+0.95\times1.67=2.6865
\end{aligned}
\]

然后得到 Critic 的目标：

\[
R_t=A_t+V_{\text{old}}(s_t)
\]

例如：

\[
R_1=2.6865+0.20=\boxed{2.8865}
\]

### 3. 最后才进入 `ppo_epochs` 更新

对于第 1 步已经执行过的“右推”：

- 旧策略概率：\(0.832\)
- 当前策略概率：\(0.846\)
- 标准化优势：\(\hat A_1=+1.214\)

因此：

\[
\rho_1
=\exp\!\left(\log0.846-\log0.832\right)
=1.017
\]

当前策略只是把这个动作的概率提高了约 \(1.7\%\)，而且 \(1.017\in[0.8,1.2]\)，仍在 Clip 安全范围内。

相反，第 3 步的标准化优势为：

\[
\hat A_3=-1.235
\]

所以更新会倾向于降低第 3 步“右推”的概率。**这就是 `main()` 最终做到的事情：不是简单背奖励，而是根据每一步相对于预期的表现，分别调整当时动作的概率。**

本轮生成的交互图：

- [ppo_three_frame_worked_example](widgets/10_ppo_three_frame_worked_example.html)

### 回答 · kimi-k3.1-pro · 2026-12-27 20:29:32 → 2026-12-27 20:32:33

你说得对，上一版还是在“念变量名”。这次我直接换成一段有结局的录像：**小车前两步还在支撑，第三步杆子倒了**。你会看到旧概率怎样被记录、坏结局怎样从后往前影响优势，以及 Actor 和 Critic 分别怎样纠正。公式同时用正式数学排版和 LaTeX 展开。

这个例子里最关键的一幕是：**第 2 步自己的即时表现并不差，但后面的杆倒责任会倒着传回来。**

### 1. 先算三步 TD 误差

\[
\begin{aligned}
\delta_1
&=1+0.99\times19.20-18.40
=+1.608,\\[2pt]
\delta_2
&=1+0.99\times19.80-19.20
=+1.402,\\[2pt]
\delta_3
&=1+0.99\times0-19.80
=-18.800.
\end{aligned}
\]

CartPole 在终止帧仍然可能给出 \(r_3=+1\)；**失败信息主要体现在 terminated 后 \(V(s_4)=0\)**。Critic 原本预测第 3 帧价值为 \(19.80\)，所以现在遭受很大的负向修正。

### 2. 从后往前计算优势

因为：

\[
\gamma\lambda=0.99\times0.95=0.9405
\]

所以：

\[
\begin{aligned}
A_3&=\delta_3=-18.800,\\[2pt]
A_2
&=\delta_2+\gamma\lambda A_3\\
&=1.402+0.9405\times(-18.800)
=-16.279,\\[2pt]
A_1
&=\delta_1+\gamma\lambda A_2\\
&=1.608+0.9405\times(-16.2794)
=-13.703.
\end{aligned}
\]

虽然 \(\delta_1,\delta_2\) 都是正数，但 \(A_1,A_2\) 最终变成负数，原因正是：

> **单步惊喜只看眼前，GAE 还会把未来结局折算回来。**

Critic 的训练目标随之变成：

\[
\begin{aligned}
R_1&=A_1+V_1=-13.703+18.40=4.697,\\
R_2&=A_2+V_2=-16.279+19.20=2.921,\\
R_3&=A_3+V_3=-18.800+19.80=1.000.
\end{aligned}
\]

### 3. 第 2 帧的 PPO-Clip 实算

旧概率为 \(0.50\)，当前策略把它降为 \(0.25\)，因此：

\[
\rho_2
=\frac{\pi_\theta(a_2\mid s_2)}
{\pi_{\mathrm{old}}(a_2\mid s_2)}
=\frac{0.25}{0.50}
=0.50.
\]

由于 \(\epsilon=0.2\)，裁剪后的比率为：

\[
\operatorname{clip}(0.50,0.8,1.2)=0.80.
\]

假设该条样本标准化后的优势为 \(\hat A_2=-0.90\)，则：

\[
\begin{aligned}
L_2^{\mathrm{clip}}
&=\min\left(
\rho_2\hat A_2,\
\operatorname{clip}(\rho_2,0.8,1.2)\hat A_2
\right)\\
&=\min\left(
0.50\times(-0.90),\
0.80\times(-0.90)
\right)\\
&=\min(-0.45,-0.72)
=-0.72.
\end{aligned}
\]

你的代码最小化它的相反数，所以该样本的 Actor loss 为：

\[
\boxed{-L_2^{\mathrm{clip}}=+0.72}
\]

与此同时，Critic 不再继续使用原来过分乐观的 \(V_2=19.20\)，而是向 \(R_2=2.921\) 校准。若更新后的预测为 \(3.40\)：

\[
L_{V,2}=(3.40-2.921)^2\approx0.229.
\]

所以整张图最终只讲一件事：

\[
\boxed{
\text{杆倒产生负反馈}
\rightarrow
\text{GAE 向前分配责任}
\rightarrow
\text{Actor 调整动作倾向，Critic 校准估分}
}
\]

本轮生成的交互图：

- [ppo_three_frame_story](widgets/11_ppo_three_frame_story.html)
