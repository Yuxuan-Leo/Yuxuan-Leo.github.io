# 大模型重要性采样动图

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`580851fc-9636-4735-bff9-ebc3600dcb33`  
> 导出时间：2026-12-31 15:41:27（北京时间）  
> 最后更新：2026-12-31 15:36:41（北京时间）  
> 23 轮提问、23 次回答、16 个交互图、16 个附件

---

## 第 1 轮 · 提问 · 2026-12-31 09:14:52

下面用**一个具体的大模型选词例子**，带你从头到尾手算一遍这张 PPT 里的每一行公式。

---

### 先用 10 秒看懂：为什么要搞“重要性采样”？

一句话：**为了省算力，拿“老模型”生成的数据，重复训练“新模型”**。

* 如果老模型 $\theta'$ 生成了 1 批回答，你拿它更新了一次参数，模型就变成了新模型 $\theta$。
* 此时如果你**懒得重新采样**，想继续用刚才那批旧数据再训练一轮新模型 $\theta$，就会出问题：**旧数据里各句话出现的比例，是按老模型 $\theta'$ 的脾气采出来的，已经不代表新模型 $\theta$ 的概率分布了**。
* 解决办法就是在前面乘一个纠偏系数——**重要性权重 $\dfrac{P_\theta}{P_{\theta'}}$**：
  * 如果某个动作在新模型里更常选（$P_\theta > P_{\theta'}$），权重 $>1$，放大它的影响；
  * 如果在新模型里已经很少选了（$P_\theta < P_{\theta'}$），权重 $<1$，缩小它的影响。

---

### 一、实际问题设定（手算级极简大模型）

假设问题（状态 $s$）是 **`"什么是数据库？"`**。
在生成某个词的时刻 $t$，假设词表里只有两个候选词（动作 $a$）：
* $a_1 =$ **`"存储"`**（好词）
* $a_2 =$ **`"乱码"`**（坏词）

为了方便你手算求导，假设模型只用一个标量参数 $\theta$ 来打分：
* 给 `"存储"` 的打分（logit）是 $\theta$；给 `"乱码"` 的打分固定是 $0$。
* 经过 Softmax，模型选出两个词的概率分别是：
  $$P_\theta(a_1 \mid s) = \frac{e^\theta}{e^\theta + e^0} = \frac{1}{1 + e^{-\theta}}, \qquad P_\theta(a_2 \mid s) = 1 - P_\theta(a_1 \mid s)$$

*(这里用到了一个很好算的求导公式：设 $p = P_\theta(a_1 \mid s)$，则 $\nabla_\theta p = p(1-p)$，$\nabla_\theta \log p = 1-p$；对 $a_2$ 则有 $\nabla_\theta (1-p) = -p(1-p)$，$\nabla_\theta \log(1-p) = -p$。)*

---

### 二、第 0 步：用老模型 $\theta'$ 采样数据（Rollout）

假设初始老模型参数 **$\theta' = 0.0$**。
1. **老模型的概率**：
   $$P_{\theta'}(a_1 \mid s) = \frac{1}{1+e^0} = \mathbf{0.50}, \qquad P_{\theta'}(a_2 \mid s) = \mathbf{0.50}$$
2. **采样 $N = 2$ 条轨迹并算出优势值 $A_{\theta'}$**（之后这两条数据**存进缓冲区复用，不再重新生成**）：
   * **第 1 条轨迹 ($n=1$)** 选了 `"存储"`（$a_1$），算出的 GAE 优势是 **$A_1 = +2.0$**，同时记下老概率 **$P_{\theta'}(a_1) = 0.50$**。
   * **第 2 条轨迹 ($n=2$)** 选了 `"乱码"`（$a_2$），算出的 GAE 优势是 **$A_2 = -2.0$**，同时记下老概率 **$P_{\theta'}(a_2) = 0.50$**。

---

### 三、第 1 次更新：当前模型 $\theta_0 = \theta' = 0.0 \longrightarrow \theta_1$

第一次用这批数据时，新旧模型还是同一个（$\theta_0 = \theta' = 0.0$），所以 $P_{\theta_0} = P_{\theta'} = 0.50$。

套入 **PPT 第 2 行和第 4 行公式**验证一下：
* **对于轨迹 1（`"存储"`，$A_1 = +2.0$）**：
  * $\nabla P_{\theta_0}(a_1) = 0.50 \times (1 - 0.50) = \mathbf{0.25}$
  * $\nabla \log P_{\theta_0}(a_1) = 1 - 0.50 = \mathbf{0.50}$
  * **按 PPT 第 2 行算**：$A_1 \cdot \dfrac{P_{\theta_0}(a_1)}{P_{\theta'}(a_1)} \cdot \nabla \log P_{\theta_0}(a_1) = (+2.0) \times \dfrac{0.50}{0.50} \times 0.50 = \mathbf{+1.00}$
  * **按 PPT 第 4 行算**：$A_1 \cdot \dfrac{\nabla P_{\theta_0}(a_1)}{P_{\theta'}(a_1)} = (+2.0) \times \dfrac{0.25}{0.50} = \mathbf{+1.00}$ （**上下消掉 $P_\theta$ 后结果完全一样！**）
* **对于轨迹 2（`"乱码"`，$A_2 = -2.0$）**：
  * $\nabla P_{\theta_0}(a_2) = -0.50 \times 0.50 = \mathbf{-0.25}$
  * **按 PPT 第 4 行算**：$A_2 \cdot \dfrac{\nabla P_{\theta_0}(a_2)}{P_{\theta'}(a_2)} = (-2.0) \times \dfrac{-0.25}{0.50} = \mathbf{+1.00}$
* **求平均梯度 ($N=2$)**：
  $$g_0 = \frac{1}{2}(1.00 + 1.00) = \mathbf{+1.00}$$

设学习率 $\eta = 1.0$，执行一次梯度上升更新参数：
$$\theta_1 = \theta_0 + \eta \cdot g_0 = 0.0 + 1.0 \times 1.00 = \mathbf{1.0}$$

*(注意：在第 1 次更新时，因为 $\frac{P_{\theta_0}}{P_{\theta'}} = 1$，有没有重要性采样结果都一样。真正体现它威力的是下面第 2 次更新！)*

---

### 四、第 2 次更新（核心！复用旧数据）：$\theta_1 = 1.0 \longrightarrow \theta_2$

现在模型参数已经变成 **$\theta_1 = 1.0$** 了（和老模型 $\theta' = 0.0$ 不再一样），但我们**不重新生成回答**，直接复用第 0 步存下来的那 2 条老数据！

#### 1. 先算新模型 $\theta_1 = 1.0$ 下的最新概率
$$P_{\theta_1}(a_1 \mid s) = \frac{1}{1 + e^{-1.0}} \approx \mathbf{0.7311} \quad (\text{选“存储”的概率从 50\% 涨到了 73.11\%})$$
$$P_{\theta_1}(a_2 \mid s) = 1 - 0.7311 = \mathbf{0.2689} \quad (\text{选“乱码”的概率从 50\% 降到了 26.89\%})$$

#### 2. 算出重要性权重 $\dfrac{P_{\theta_1}}{P_{\theta'}}$
* `"存储"` 的权重：$\dfrac{0.7311}{0.50} = \mathbf{1.4622}$ （新模型更爱选它，权重放大）
* `"乱码"` 的权重：$\dfrac{0.2689}{0.50} = \mathbf{0.5378}$ （新模型不怎么选它了，权重缩小）

#### 3. 算出新模型 $\theta_1 = 1.0$ 下的导数
* $\nabla P_{\theta_1}(a_1) = 0.7311 \times 0.2689 \approx \mathbf{0.1966}$，$\quad \nabla \log P_{\theta_1}(a_1) = \mathbf{0.2689}$
* $\nabla P_{\theta_1}(a_2) = -0.7311 \times 0.2689 \approx \mathbf{-0.1966}$，$\quad \nabla \log P_{\theta_1}(a_2) = \mathbf{-0.7311}$

#### 4. 代入 PPT 第 2 行和第 4 行公式计算梯度
* **轨迹 1（`"存储"`，$A_1 = +2.0$）**：
  * **PPT 第 2 行**：$(+2.0) \times \underbrace{1.4622}_{\text{重要性权重}} \times 0.2689 = \mathbf{+0.7864}$
  * **PPT 第 4 行**：$(+2.0) \times \dfrac{0.1966}{0.50} = \mathbf{+0.7864}$
* **轨迹 2（`"乱码"`，$A_2 = -2.0$）**：
  * **PPT 第 2 行**：$(-2.0) \times \underbrace{0.5378}_{\text{重要性权重}} \times (-0.7311) = \mathbf{+0.7864}$
  * **PPT 第 4 行**：$(-2.0) \times \dfrac{-0.1966}{0.50} = \mathbf{+0.7864}$

> **💡 对比一下“如果不乘重要性权重”会错成什么样：**
> 对轨迹 2（`"乱码"`），如果硬用老公式 $A_2 \nabla \log P_{\theta_1}(a_2)$，算出来是 $(-2.0) \times (-0.7311) = \mathbf{1.4622}$——**几乎翻倍地过度惩罚了！**
> 原因就是：在新模型里 `"乱码"` 只占 `26.89%`，但在你手里这批老数据里它占了 `50%`；乘上 `0.5378` 的重要性权重，正好把多出来的样本比例给抵消掉！

#### 5. 完成第 2 次更新
$$g_1 = \frac{1}{2}(0.7864 + 0.7864) = \mathbf{+0.7864}$$
$$\theta_2 = \theta_1 + 1.0 \times 0.7864 = \mathbf{1.7864}$$
此时新模型选 `"存储"` 的概率进一步提升到了 $\frac{1}{1+e^{-1.7864}} \approx \mathbf{85.65\%}$ ——**一次采样，成功更新了两次！**

---

### 五、额外帮你打通两个截图里的疑惑

#### 1. 为什么 PPT 第 2 行把红圈里的 $A_\theta^{GAE}$ 改成了 $A_{\theta'}^{GAE}$？
因为真实场景下，计算 $A_\theta^{GAE}$ 需要重新生成整句话并调 Reward Model 打分；既然我们想**偷懒复用老数据**，就没法对新模型 $\theta$ 重新算一遍优势，只能直接拿老模型 $\theta'$ 当时算好的 $A_{\theta'}^{GAE}$ 当作近似常数来用（只要 $\theta$ 和 $\theta'$ 别差太远，这个近似就很准）。

#### 2. 为什么推导到最后第 4 行没有 $\log$ 了，但代码里却写 `exp(log_p - log_p_old) * A`？
这两者正好是**正推求导 vs 反向自动求导**的关系：
* **数学推导（PPT 第 1→4 行）**：从策略梯度 $\nabla \log P_\theta$ 出发，乘上 $\frac{P_\theta}{P_{\theta'}}$，利用 $\nabla \log P_\theta = \frac{\nabla P_\theta}{P_\theta}$ 把分子分母的 $P_\theta$ 约掉，得到最终的梯度公式：
  $$A_{\theta'}^{GAE} \cdot \frac{\nabla P_\theta(a \mid s)}{P_{\theta'}(a \mid s)}$$
* **PyTorch 代码实现**：我们在代码里写的是**目标函数（Loss 的相反数）**：
  $$J(\theta) = \frac{P_\theta(a \mid s)}{P_{\theta'}(a \mid s)} \cdot A_{\theta'}^{GAE}$$
  （为了数值稳定，代码里把 $\frac{P_\theta}{P_{\theta'}}$ 写成 `torch.exp(log_p - log_p_old)`）。
  当你调用 `loss.backward()` 对 $\theta$ 求导时（其中 $P_{\theta'}$ 和 $A_{\theta'}^{GAE}$ 都是无梯度的常数），PyTorch 自动求导算出来的梯度正好就是：
  $$\nabla_\theta J(\theta) = A_{\theta'}^{GAE} \cdot \frac{\nabla_\theta P_\theta(a \mid s)}{P_{\theta'}(a \mid s)}$$
  **和 PPT 第 4 行严丝合缝一模一样！**  根据文字画动图

### 回答 · gemini-4-hydrogen · 2026-12-31 09:14:52 → 2026-12-31 09:15:44

下面为你绘制了一个交互式动图，展示从**老模型采样**到**两次参数更新**过程中，旧数据缓冲区、重要性权重 $\dfrac{P_\theta}{P_{\theta'}}$ 与新模型选词概率的动态变化：



动图会自动循环播放这 4 个阶段，你也可以点击上方按钮**手动切换步骤**或**暂停**查看细节：

1. **第 0 步（老模型采样）**：$\theta'=0.0$ 采样出 `"存储"` 和 `"乱码"` 各 1 条，概率都是 `50%`，优势值与老概率锁存在左侧缓冲区中不再重采。
2. **第 1 次更新（$\theta_0 \to \theta_1$）**：新旧模型此时完全相同，重要性权重 $w_1 = w_2 = 1.0000$，算出平均梯度 $+1.0000$，参数更新到 $\theta_1 = 1.0$。
3. **第 2 次更新（核心纠偏）**：复用同一批旧数据时，新模型选 `"存储"` 的概率已升到 `73.11%`，选 `"乱码"` 降到 `26.89%`。权重自动变成 $w_1 = 1.4622$（放大好词）、$w_2 = 0.5378$（缩小坏词），避免对 `"乱码"` 过度惩罚。
4. **更新完成（$\theta_2 = 1.7864$）**：仅凭最初的 1 次采样，成功完成 2 次有效梯度更新，`"存储"` 的选中概率最终提升至 `85.65%`。

本轮生成的交互图：

- [importance_sampling_ppo_animation](widgets/01_importance_sampling_ppo_animation.html)

## 第 2 轮 · 提问 · 2026-12-31 09:16:11

假设问题（状态 $s$）是 **`"什么是数据库？"`**。
在生成某个词的时刻 $t$，假设词表里只有两个候选词（动作 $a$）：
* $a_1 =$ **`"存储"`**（好词）
* $a_2 =$ **`"乱码"`**（坏词）
你为啥不愿意放问题定义

### 回答 · gemini-4-hydrogen · 2026-12-31 09:16:11 → 2026-12-31 09:16:52

之前为了画面紧凑，我把问题设定只缩成了一句小字，确实漏掉了**状态 $s$、候选词 $a_1/a_2$ 和打分/Softmax 机制**这些关键前提。

下面这版动图把**问题定义区**直接固定在了顶部，并新增了第 0 步来专门高亮演示“问题 → 候选词打分 → Softmax 选词”的完整链路：



现在动图顶部完整保留了问题定义区，并随着参数 $\theta$ 的更新实时联动：

- **顶部问题定义区**：明确标出了状态 $s = \text{“什么是数据库？”}$、时刻 $t$ 的二选一词表（$a_1 = \text{“存储”}$ 打分 $\theta$，$a_2 = \text{“乱码”}$ 打分固定为 $0$），以及实时计算的 Softmax 公式数值。
- **第 0 步（问题定义）**：先高亮展示单参数 $\theta$ 如何通过 Softmax 决定两个词的初始概率（$\theta'=0.0$ 时各占 `50%`）。
- **第 1～4 步**：接着完整演示从老模型采样存入缓冲区，到第 1 次更新（$\theta_0 \to \theta_1 = 1.0$）、第 2 次复用旧数据并乘重要性权重纠偏（$\theta_1 \to \theta_2 = 1.7864$）的全过程，右侧的打分与概率条也会跟着实时变化。

本轮生成的交互图：

- [importance_sampling_with_problem_def](widgets/02_importance_sampling_with_problem_def.html)

## 第 3 轮 · 提问 · 2026-12-31 09:18:52

公式和符号 Latex

### 回答 · glm-5.3-flash · 2026-12-31 09:18:52 → 2026-12-31 09:24:12 · aborted

## 第 4 轮 · 提问 · 2026-12-31 09:24:51

公式和符号 Latex，然后这里是不是写错了应该是 0.5 然后梯度更新的原理你也不写就是公式

![msg06_1_bed5d028.png](attachments/msg06_1_bed5d028.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:24:51 → 2026-12-31 09:25:53

我已把动图重排为**分式、上下标和斜体符号的数学排版**（顶部分别固定了**问题定义卡片**和**梯度更新原理卡片**，并把完整公式推导放进了下方分步面板）：

---

### 1. 截图里那个 `(-0.50)` **没有写错**，不能改成 `+0.50`

按第 1 步的设定，参数 $\theta$ 只给 $a_1$（`"存储"`）打分，$a_2$（`"乱码"`）打分固定为 $0$，所以：

$$p = P_\theta(a_1 \mid s) = \frac{1}{1+e^{-\theta}}, \qquad P_\theta(a_2 \mid s) = 1 - p$$

对 $a_2$ 求导时，增大 $\theta$ 会让 `"乱码"` 的概率**变小**，因此导数自带**负号**：

$$\nabla_\theta P_\theta(a_2 \mid s) = -p(1-p) = -0.50 \times 0.50 = -0.25$$

$$\nabla_\theta \log P_\theta(a_2 \mid s) = \frac{\nabla_\theta P_\theta(a_2 \mid s)}{P_\theta(a_2 \mid s)} = \frac{-p(1-p)}{1-p} = -p = \mathbf{-0.50}$$

代入 **PPT 第 2 行** 和 **第 4 行** 的结果完全一致：

- **PPT 第 2 行**：$A_2 \cdot \dfrac{P_{\theta_0}(a_2 \mid s)}{P_{\theta'}(a_2 \mid s)} \cdot \nabla_\theta \log P_{\theta_0}(a_2 \mid s) = (-2.0) \times \dfrac{0.50}{0.50} \times (\mathbf{-0.50}) = \mathbf{+1.0000}$
- **PPT 第 4 行**：$A_2 \cdot \dfrac{\nabla_\theta P_{\theta_0}(a_2 \mid s)}{P_{\theta'}(a_2 \mid s)} = (-2.0) \times \dfrac{\mathbf{-0.25}}{0.50} = \mathbf{+1.0000}$

> **直观理解为什么必须负负得正：**  
> `"乱码"` 是坏词（$A_2 = -2.0$），想要压低 `"乱码"` 的概率，就必须**提高** `"存储"` 的打分 $\theta$。如果那里写成 $+0.50$，算出来的梯度就是 $-1.0$，会和轨迹 1 的 $+1.0$ 互相抵消，模型就原地不动了。

---

### 2. 梯度更新的原理（为什么是这样算、这样加）

强化学习的目标是**最大化**期望优势（让模型多选优势 $A > 0$ 的好词、少选 $A < 0$ 的坏词）：

$$J(\theta) = \mathbb{E}_{a \sim P_\theta(\cdot \mid s)}\!\left[A(s, a)\right]$$

1. **换成老模型分布采样（重要性采样）**：  
   把期望改写成从老模型 $P_{\theta'}$ 采样，并乘以纠偏比值：
   $$J(\theta) = \mathbb{E}_{a \sim P_{\theta'}(\cdot \mid s)}\!\left[\frac{P_\theta(a \mid s)}{P_{\theta'}(a \mid s)} A_{\theta'}^{GAE}\right] \approx \frac{1}{N}\sum_{n=1}^{N} \frac{P_\theta(a_n \mid s)}{P_{\theta'}(a_n \mid s)} A_n$$

2. **对 $\theta$ 求梯度**：  
   由于 $P_{\theta'}$ 和 $A_n$ 来自旧数据（视为常数），利用恒等式 $\nabla_\theta P_\theta = P_\theta \nabla_\theta \log P_\theta$：
   $$g = \nabla_\theta J(\theta) = \frac{1}{N}\sum_{n=1}^{N} A_n \cdot \frac{\nabla_\theta P_\theta(a_n \mid s)}{P_{\theta'}(a_n \mid s)} = \frac{1}{N}\sum_{n=1}^{N} A_n \cdot \frac{P_\theta(a_n \mid s)}{P_{\theta'}(a_n \mid s)} \cdot \nabla_\theta \log P_\theta(a_n \mid s)$$

3. **梯度上升更新参数**：  
   沿着梯度 $g$ 的方向走一小步（学习率 $\eta$），就能让目标函数 $J(\theta)$ 变大（如果是代码里的 `loss = -J(θ)`，则做梯度下降 $\theta_{k+1} = \theta_k - \eta \nabla_\theta L$，效果完全等价）：
   $$\theta_{k+1} = \theta_k + \eta \cdot g_k$$

本轮生成的交互图：

- [importance_sampling_latex_and_principle](widgets/03_importance_sampling_latex_and_principle.html)

## 第 5 轮 · 提问 · 2026-12-31 09:26:52

所有 P_西塔没有 Latex 啊

### 回答 · gemini-4-hydrogen · 2026-12-31 09:26:52 → 2026-12-31 09:27:53

已经把动图里所有原本写成纯文本 `P_θ`、`P_θ'`、`a₁`、`A₁` 的地方，全部改成了**标准的数学斜体、上下标和上下分式排版**（包括 SVG 图像内部的 $P_\theta(a_1 \mid s)$、$P_{\theta'}(a_1 \mid s)$ 以及重要性权重分式 $\dfrac{P_\theta(a \mid s)}{P_{\theta'}(a \mid s)}$）。

> 注：因为动图组件在隔离沙盒中运行、无法加载外网的 MathJax/KaTeX 脚本，所以我用 HTML/SVG 原生数学排版（斜体衬线字体 `Cambria Math` / `Georgia` + 真正的 `<tspan dy>` 上下标和横线分式）实现了与 LaTeX 相同的视觉效果，不会再出现 `P_θ` 这种下划线纯文本。

本轮生成的交互图：

- [importance_sampling_proper_math_notation](widgets/04_importance_sampling_proper_math_notation.html)

## 第 6 轮 · 提问 · 2026-12-31 09:28:39

写的让人费解

![msg10_1_9cb127d9.png](attachments/msg10_1_9cb127d9.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:28:39 → 2026-12-31 09:29:29

不好意思，上一版的两栏并排太窄，把药丸标签和分式直接劈断折行了，确实看着费劲。

这次做了三处调整：
1. **改回全宽上下两张卡片**，并给每个数学式和候选词标签加上 `white-space: nowrap`，不会再出现 `a₂ = "乱码" (打分` 和 `0)` 被劈成两行、或者等式末尾的分式掉到下一行的情况。
2. **把梯度更新原理拆成“① 优化目标 → ② 复用旧数据 → ③ 求梯度并上升”三行递进**，每一步对应一个简短公式和一句白话，不用再在一长串等式里找头绪。
3. **保留全套数学斜体与分式排版**，下方步骤区还会随着动图自动高亮或切换对应的计算过程。

本轮生成的交互图：

- [importance_sampling_clear_layout](widgets/05_importance_sampling_clear_layout.html)

## 第 7 轮 · 提问 · 2026-12-31 09:30:36

p 为啥等于 1/e这个

![msg12_1_7c7fe951.png](attachments/msg12_1_7c7fe951.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:30:36 → 2026-12-31 09:30:45

它是从大模型的 **Softmax 选词公式** 化简出来的。

在你的设定里，词表只有 2 个词，打分（logit）分别是：
* $a_1$（`"存储"`）的打分是 **$\theta$**
* $a_2$（`"乱码"`）的打分固定是 **$0$**

---

### 第一步：套入 Softmax 公式

大模型根据打分算概率的标准方式是先取 $e$ 的指数，再做归一化：

$$P_\theta(a_1 \mid s) = \frac{e^{\text{存储的打分}}}{e^{\text{存储的打分}} + e^{\text{乱码的打分}}} = \frac{e^\theta}{e^\theta + e^0} = \frac{e^\theta}{e^\theta + 1}$$

---

### 第二步：分子分母同时除以 $e^\theta$

为了方便后面求导和算极限，把分子分母同除以 $e^\theta$：

$$p = \frac{e^\theta / e^\theta}{(e^\theta + 1) / e^\theta} = \frac{1}{1 + e^{-\theta}}$$

这就是常见的 **Sigmoid 函数**。二分类的 Softmax 本质上就等价于 Sigmoid。

* **当 $\theta = 0$（初始状态）时**：$e^{-0} = 1$，所以 $p = \dfrac{1}{1 + 1} = \mathbf{0.5000}$。
* **当 $\theta$ 变大时**：$e^{-\theta}$ 趋近于 $0$，所以 $p$ 趋近于 $1$（越来越确定选 `"存储"`）。

---

### 顺便看一眼：对数求导的 $1-p$ 和 $-p$ 也是从这里来的

1. **对 $a_1$ 求导**：$\log p = -\log(1 + e^{-\theta})$，求导得：
   $$\nabla_\theta \log P_\theta(a_1) = \frac{e^{-\theta}}{1 + e^{-\theta}} = 1 - \frac{1}{1 + e^{-\theta}} = 1 - p$$

2. **对 $a_2$ 求导**：$P_\theta(a_2) = 1 - p = \dfrac{e^{-\theta}}{1 + e^{-\theta}}$，取对数 $\log P_\theta(a_2) = -\theta - \log(1 + e^{-\theta})$，求导得：
   $$\nabla_\theta \log P_\theta(a_2) = -1 + (1 - p) = -p$$

## 第 8 轮 · 提问 · 2026-12-31 09:31:22

那你体现在图上 不要省 要不然你直接写一个中间过程谁看得懂啊

![msg14_1_a5ce136f.png](attachments/msg14_1_a5ce136f.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:31:22 → 2026-12-31 09:32:12

已经把完整的中间推导过程全部放进顶部第一张卡片里，不再跳过任何一步：

- **① Softmax 概率完整链条**：明确写出从原始打分代入 Softmax 的 $\dfrac{e^\theta}{e^\theta + e^0} = \dfrac{e^\theta}{e^\theta + 1}$，再标出“分子分母同除以 $e^\theta$”得到 $\dfrac{1}{1+e^{-\theta}}$；同时也把 $a_2$ 的 $\dfrac{e^0}{e^\theta + e^0} = \dfrac{1}{e^\theta + 1} = \dfrac{e^{-\theta}}{1+e^{-\theta}} = 1-p$ 完整写全。
- **②、③ 对数求导完整链条**：把 $\log P_\theta(a_1)$ 和 $\log P_\theta(a_2)$ 的展开式与求导结果 $1-p$、$-p$ 一起列在紧邻下方。
- **后续每一步的计算区**：在计算 $P_{\theta_1}$、$P_{\theta_2}$ 时也同步保留了 $\dfrac{e^\theta}{e^\theta + 1} = \dfrac{1}{1+e^{-\theta}}$ 的代入过程，方便直接对照。

本轮生成的交互图：

- [importance_sampling_full_derivation](widgets/06_importance_sampling_full_derivation.html)

## 第 9 轮 · 提问 · 2026-12-31 09:37:30

这是啥

![msg16_1_9296893d.png](attachments/msg16_1_9296893d.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:37:30 → 2026-12-31 09:38:21

我原本是想顺便标出分式算出来的比值（$0.7311 / 0.50 = 1.4622$、$0.2689 / 0.50 = 0.5378$），但用下标 `(=1.4622)` 写确实像数学指数/下标，非常容易看混。

这次已把第 2、3 步的计算区改成了**正下方文字标注**：

- **第 3 步（第 2 次更新）的每一项拆解**：
  - 轨迹 1（`"存储"`）：$(+2.0)$ `[优势 A₁]` $\times$ $\dfrac{0.7311}{0.50} = 1.4622$ `[权重 w₁ (放大)]` $\times$ $(1 - 0.7311)$ `[∇log P = 0.2689]` $= +0.7864$
  - 轨迹 2（`"乱码"`）：$(-2.0)$ `[优势 A₂]` $\times$ $\dfrac{0.2689}{0.50} = 0.5378$ `[权重 w₂ (缩小)]` $\times$ $(-0.7311)$ `[∇log P = -p]` $= +0.7864$

这样既能一眼看到比值等于 `1.4622` 和 `0.5378`，也不会再和数学上下标混在一起。

本轮生成的交互图：

- [importance_sampling_clean_step3](widgets/07_importance_sampling_clean_step3.html)

## 第 10 轮 · 提问 · 2026-12-31 09:39:34

这里的 西塔是啥 具体说明一下

![msg18_1_61b7a70a.png](attachments/msg18_1_61b7a70a.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:39:35 → 2026-12-31 09:39:48

右上角紫色胶囊里的 **$\theta$**，代表这个极简大模型的**唯一可训练参数**（也是模型当前有多偏爱选 `"存储"` 的打分值）。

可以从下面 3 个层面来具体理解它：

---

### 1. 在模型结构上：它是“被训练的权重参数”
* **真实大模型里**：$\theta$ 通常代表整个神经网络里成百上千亿个权重参数（训练模型就是在不断调整 $\theta$）。
* **在这个手算例子里**：为了让你能直接手算求导，我们把整个大模型浓缩成了**只有 1 个实数参数 $\theta$**。后面做梯度上升 $\theta_{\text{new}} = \theta_{\text{old}} + \eta \cdot g$，改的就是这 1 个数字。

---

### 2. 在选词机制上：它就是 `"存储"` 的打分（Logit）
这里规定模型的输出规则是：
* 给好词 $a_1$（`"存储"`）打分 $= \mathbf{\theta}$
* 给坏词 $a_2$（`"乱码"`）打分固定 $= \mathbf{0}$

所以 **$\theta$ 的大小和正负，直接决定了模型更想选谁**：
* **$\theta = 0$**：`"存储"` 和 `"乱码"` 打分都是 `0`，平局，概率各占 **`50.00%`**（完全瞎蒙）。
* **$\theta > 0$**：`"存储"` 得分比 `"乱码"` 高，$\theta$ 越大越倾向选 `"存储"`：
  * $\theta_1 = 1.0000$ 时，选 `"存储"` 的概率涨到 **`73.11%`**
  * $\theta_2 = 1.7864$ 时，选 `"存储"` 的概率涨到 **`85.65%`**
* **$\theta < 0$**：`"存储"` 得分不如 `"乱码"`，模型会更常吐出 `"乱码"`。

---

### 3. 在动图里：紫色标签显示的是“当前最新模型”的 $\theta$
注意区分图里带撇和不带撇的两个符号：
* **$\theta'$（带一撇，固定不变）**：第 1 步采样完就冻住的**老模型**，数值永远是 **`0.0`**，用来记录旧数据当时的概率 $P_{\theta'}$。
* **$\theta$（右上角紫色标签，动态变化）**：正在接受训练的**当前模型**，随着更新会一路变化：
  $$\theta_0 = 0.0000 \;\xrightarrow{\text{第1次更新}}\; \theta_1 = 1.0000 \;\xrightarrow{\text{第2次更新}}\; \theta_2 = 1.7864$$
  动图右上角那个胶囊，就是实时告诉你当前模型已经练到了哪个 $\theta$ 值，以及此时对应的 Softmax 概率变成了多少。

## 第 11 轮 · 提问 · 2026-12-31 09:40:12

右上角紫色胶囊里的 **$\theta$**，代表这个极简大模型的**唯一可训练参数**（也是模型当前有多偏爱选 `"存储"` 的打分值）。

可以从下面 3 个层面来具体理解它：

---

### 1. 在模型结构上：它是“被训练的权重参数”
* **真实大模型里**：$\theta$ 通常代表整个神经网络里成百上千亿个权重参数（训练模型就是在不断调整 $\theta$）。
* **在这个手算例子里**：为了让你能直接手算求导，我们把整个大模型浓缩成了**只有 1 个实数参数 $\theta$**。后面做梯度上升 $\theta_{\text{new}} = \theta_{\text{old}} + \eta \cdot g$，改的就是这 1 个数字。

---

### 2. 在选词机制上：它就是 `"存储"` 的打分（Logit）
这里规定模型的输出规则是：
* 给好词 $a_1$（`"存储"`）打分 $= \mathbf{\theta}$
* 给坏词 $a_2$（`"乱码"`）打分固定 $= \mathbf{0}$

所以 **$\theta$ 的大小和正负，直接决定了模型更想选谁**：
* **$\theta = 0$**：`"存储"` 和 `"乱码"` 打分都是 `0`，平局，概率各占 **`50.00%`**（完全瞎蒙）。
* **$\theta > 0$**：`"存储"` 得分比 `"乱码"` 高，$\theta$ 越大越倾向选 `"存储"`：
  * $\theta_1 = 1.0000$ 时，选 `"存储"` 的概率涨到 **`73.11%`**
  * $\theta_2 = 1.7864$ 时，选 `"存储"` 的概率涨到 **`85.65%`**
* **$\theta < 0$**：`"存储"` 得分不如 `"乱码"`，模型会更常吐出 `"乱码"`。

---

### 3. 在动图里：紫色标签显示的是“当前最新模型”的 $\theta$
注意区分图里带撇和不带撇的两个符号：
* **$\theta'$（带一撇，固定不变）**：第 1 步采样完就冻住的**老模型**，数值永远是 **`0.0`**，用来记录旧数据当时的概率 $P_{\theta'}$。
* **$\theta$（右上角紫色标签，动态变化）**：正在接受训练的**当前模型**，随着更新会一路变化：
  $$\theta_0 = 0.0000 \;\xrightarrow{\text{第1次更新}}\; \theta_1 = 1.0000 \;\xrightarrow{\text{第2次更新}}\; \theta_2 = 1.7864$$
  动图右上角那个胶囊，就是实时告诉你当前模型已经练到了哪个 $\theta$ 值，以及此时对应的 Softmax 概率变成了多少。  单开一帧说明他 放到最前面

### 回答 · gemini-4-hydrogen · 2026-12-31 09:40:12 → 2026-12-31 09:41:13

已把 **「0 · 什么是 $\theta$」** 单开成第 1 帧放在最前面，并将步骤说明区移到了动图正上方：

- **第 0 帧（首帧导读）**：专门讲清楚 $\theta$ 的三层含义——① 它是本例唯一被训练的模型权重、② 它就是好词 `"存储"` 的打分（决定了选中概率）、③ 它与左侧冻住的老模型 $\theta' = 0.0$ 的区别，并同步高亮右侧紫色当前模型框与下方紫色 $\theta$ 胶囊。
- **第 1～5 帧**：依次衔接 **设定与 Softmax 推导 → 老模型采样 → 第 1 次更新 → 第 2 次复用纠偏更新 → 更新完成**，完整保留所有数学推导和每一项的下方文字标注。

本轮生成的交互图：

- [importance_sampling_theta_intro_first](widgets/08_importance_sampling_theta_intro_first.html)

## 第 12 轮 · 提问 · 2026-12-31 09:43:02

那你确定这个是 GPRO 原文思想的浓缩么 我记得好像原文没有给坏词打固定的 0 分

### 回答 · gemini-4-hydrogen · 2026-12-31 09:43:02 → 2026-12-31 09:43:26

你的记忆**完全没错**，**GRPO（以及 PPO）原文里绝对没有“给坏词固定打 0 分”这种设定**。

前面这个手算例子里之所以把 `"乱码"` 的打分固定成 `0`，纯粹是为了**让人能用笔算完求导**而做的一个数学简化。严格来说，这个例子浓缩的是 **“重要性采样（Importance Sampling）+ 策略梯度”** 的核心思想，还不能直接等同于 **GRPO 原文的全部核心思想**（事实上，你最初贴的文字里写的 $A_{\theta'}^{GAE}$ 其实是 **PPO** 的符号，而不是 GRPO 的）。

下面帮你把这里面的真实区别拆清楚：

---

### 一、为什么手算例子要给 `"乱码"` 固定打 0 分？

在真实大模型里，词表里所有词的打分（logits）都是由神经网络参数 $\theta$ 算出来的：
* `"存储"` 的打分是 $z_1(\theta)$，`"乱码"` 的打分是 $z_2(\theta)$。
* 更新参数时，**好词的打分会往上升，坏词的打分也会往下降**，两边都会动，不存在谁固定为 `0`。

但在只有两个词的手算例子里，利用 Softmax 的一个数学性质——**分子分母同除以 $e^{z_2}$**：
$$\frac{e^{z_1}}{e^{z_1} + e^{z_2}} = \frac{e^{z_1 - z_2}}{e^{z_1 - z_2} + 1}$$
概率只取决于两个词的**分数差 $(z_1 - z_2)$**。所以例子偷了个懒，直接令“坏词分数 $= 0$”，把“好词和坏词的分数差”合并成**唯一一个标量 $\theta$**。这样你只需要对 1 个数求导，不用求多维矩阵梯度。

---

### 二、这个例子浓缩了 GRPO 的哪部分？又漏掉了哪部分？

**GRPO**（DeepSeekMath / DeepSeek-R1 提出的 *Group Relative Policy Optimization*）和 **PPO** 共享同一个底座，但有自己最核心的创新：

| 对比维度 | 上面的手算例子 | 传统 PPO | 原文 GRPO 核心思想 |
| :--- | :--- | :--- | :--- |
| **模型打分** | 仅 1 个标量 $\theta$，坏词固定为 `0` | 神经网络参数 $\theta$ 同时输出词表所有词的打分 | 同左，所有词的打分都会随 $\theta$ 一起更新 |
| **优势 $A$ 怎么来** | 题目直接写死 $+2.0$ / $-2.0$（文字里标的是 GAE） | 专门训一个 **Value/Critic 大模型** + 用 **GAE** 算优势 | **扔掉 Critic 模型！** 对同一个问题采样一组（Group）回答 $\{o_1, \dots, o_G\}$，组内直接归一化：<br>$A_i = \dfrac{r_i - \text{mean}(r)}{\text{std}(r)}$ |
| **复用旧数据** | **核心一致：** 用 $\dfrac{P_\theta}{P_{\theta'}}$ 纠偏，同一批数据更新多次 | 用 $\dfrac{P_\theta}{P_{\theta'}}$ 纠偏 + **Clip 裁剪** | **核心一致：** 用 $\dfrac{P_\theta}{P_{\theta'}}$ 纠偏 + **Clip 裁剪** |
| **防模型训歪** | 无限制（一直梯度上升） | 把 KL 散度惩罚加在 Reward 里 | 直接在目标函数里加显式的 **KL 惩罚项** $-\beta D_{\text{KL}}(\pi_\theta \| \pi_{\text{ref}})$ |

---

### 三、一句话总结定位

1. **它浓缩对了什么？**  
   它精准演示了 **PPO 和 GRPO 共同的“重要性采样复用旧数据”机制**：为什么老模型 $\theta'$ 采完数据后，新模型 $\theta$ 还能接着拿这批旧数据更新好几轮？就是靠乘上 $\dfrac{P_\theta}{P_{\theta'}}$ 把样本比例的偏差修正回来（所以你第一段里写的“拿老模型数据重复训练新模型”这一点完全对）。
2. **它和 GRPO 原文差在哪？**  
   * **GRPO 最灵魂的设计是“组内相对优势（Group Relative）”**——不需要 Critic 网络、不需要 GAE，同一道题多采几个答案互相比较（好的正优势、差的负优势）；
   * 此外，GRPO 原文里还会用 **Clip 限制 $\dfrac{P_\theta}{P_{\theta'}}$ 不能偏离 $1$ 太远**（否则像上面第 2 次更新那样权重直接涨到 `1.46` 容易训崩），以及加上 **KL 散度约束**。

如果你需要，我可以基于刚才的动图，把 **“GRPO 真实版本”**（去掉 `GAE` 和“坏词固定 0 分”，换成**同组 $G$ 个回答组内算均值/标准差得到 $A_i$ + Clip 裁剪限制**）单独画一版对比图。

## 第 13 轮 · 提问 · 2026-12-31 09:44:07

那你这个例子是 PPO 还是 GRPO

![msg24_1_b3962e4c.png](attachments/msg24_1_b3962e4c.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:44:07 → 2026-12-31 09:44:21

严格来说，**它属于 PPO（准确说是“带重要性采样的策略梯度”，PPO 真正加 Clip 之前的核心推导步骤），而不是 GRPO。**

可以从下面三个细节一眼认出来：

### 1. 铁证：你在原文里用的是 **`GAE`（$A_{\theta'}^{GAE}$）**
* **PPO**：依赖一个 Critic（价值网络）给每一步打状态价值 $V(s)$，再用 **GAE** 算出优势值 $A^{GAE}$。你的例子里写的正是 $A_1 = +2.0$（GAE 优势）。
* **GRPO**：最核心的创新就是**彻底砍掉了 Critic 和 GAE**，改成对同一个问题一次采一组答案（Group），靠组内奖励互相比较算相对优势：
  $$A_i = \frac{r_i - \text{mean}(r_1,\dots,r_G)}{\text{std}(r_1,\dots,r_G)}$$

---

### 2. 再精确一点：它甚至只是“PPO 的前一半（无 Clip 版）”
完整的 **PPO** 目标函数包含两部分：
1. **重要性采样复用旧数据**（乘以 $\dfrac{P_\theta}{P_{\theta'}}$）——**你的例子和动图演示的正是这一步**；
2. **Clip 裁剪**（把 $\dfrac{P_\theta}{P_{\theta'}}$ 强行限制在 $[1-\epsilon, 1+\epsilon]$，比如 $[0.8, 1.2]$）——**你的例子里没有写**，所以第 2 次更新时权重直接放飞到了 `1.4622`。

> 顺便一提：这套 $\theta'$、$A_{\theta'}^{GAE}$、把 $\dfrac{P_\theta}{P_{\theta'}}\nabla\log P_\theta$ 约分消成 $\dfrac{\nabla P_\theta}{P_{\theta'}}$ 的 4 行推导，正是经典的 **PPO 课程 PPT（比如李宏毅老师讲 PPO 原理那页）** 里的标准推导。

---

### 3. 为什么它看起来也很像 GRPO？
因为在工程代码最核心的那一行上，**PPO 和 GRPO 长得一模一样**：
```python
ratio = torch.exp(log_p - log_p_old)   # 就是 P_θ / P_θ'
loss = -ratio * A                      # 乘上优势 A（完整版会再加 clip 和 KL）
```
* 只要把算 $A$ 的方式换成 **GAE**，就是 **PPO**；
* 只要把算 $A$ 的方式换成 **同组回答均值方差归一化**，就是 **GRPO**。

**一句话定性：**  
你图里画的这个例子，是 **“以 PPO（GAE）为背景，演示 PPO 和 GRPO 共同使用的核心底层机制——重要性采样复用旧数据”**。

## 第 14 轮 · 提问 · 2026-12-31 09:46:51

原封不动的识别并做成 html

![msg26_1_655d1f1a.png](attachments/msg26_1_655d1f1a.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:46:51 → 2026-12-31 09:47:16 · aborted

## 第 15 轮 · 提问 · 2026-12-31 09:47:19

原封不动的识别并做成 html

![msg28_1_359a447c.png](attachments/msg28_1_359a447c.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:47:19 → 2026-12-31 09:48:39

已按第二张完整截图（包含最底部 $J_{GRPO}(\theta)$ 原文式）原封不动识别并渲染成 HTML 页面，保留了原有的两栏布局、虚线分割、红/蓝公式配色以及所有上下标和分式符号。

如果你想直接保存成独立的 `.html` 文件在浏览器中离线打开，也可以直接复制下面的完整 HTML 源码（无需联网即可正常显示全部公式）：

```html title="ppo_grpo_formulas.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PPO 与 GRPO 目标函数及损失函数对比</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      background: #f5f6f8;
      color: #111827;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
    }
    .slide {
      max-width: 1120px;
      margin: 0 auto;
      background: #eaecf0;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      overflow: hidden;
    }
    .sec {
      display: flex;
      align-items: stretch;
    }
    .sec + .sec {
      border-top: 2px dashed #475569;
    }
    .lbl {
      width: 78px;
      flex: 0 0 78px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-right: 2px dashed #475569;
      font-size: 15px;
      font-weight: 500;
    }
    .body {
      flex: 1;
      min-width: 0;
      padding: 18px 24px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .hd {
      font-size: 18px;
      font-weight: 700;
      color: #0f172a;
    }
    .eq {
      font-family: "Cambria Math", "STIX Two Math", Georgia, "Times New Roman", serif;
      font-size: 18px;
      line-height: 2.0;
      padding-left: 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 3px;
    }
    .eq-sm {
      font-size: 14.5px;
      line-height: 1.9;
      padding-left: 6px;
    }
    .mi { font-style: italic; }
    .nw { white-space: nowrap; display: inline-flex; align-items: center; }
    .frac {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      vertical-align: middle;
      margin: 0 4px;
      line-height: 1.15;
      font-size: 0.85em;
    }
    .frac > span:first-child {
      border-bottom: 1.3px solid currentColor;
      padding: 0 4px 2px;
    }
    .frac > span:last-child {
      padding: 2px 4px 0;
    }
    .sum {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      vertical-align: middle;
      margin: 0 4px;
      line-height: 1;
    }
    .sum-top, .sum-bot { font-size: 0.7em; line-height: 1.05; }
    .sum-sym { font-size: 1.45em; line-height: 1.05; }
    .ss {
      display: inline-flex;
      flex-direction: column;
      vertical-align: middle;
      line-height: 1;
      font-size: 0.72em;
      margin-left: 1px;
    }
    .c-r { color: #dc2626; }
    .c-b { color: #0284c7; }
    .par { font-size: 1.25em; font-weight: 400; margin: 0 1px; }
  </style>
</head>
<body>
  <div class="slide">
    <!-- PPO -->
    <div class="sec">
      <div class="lbl">PPO</div>
      <div class="body">
        <div class="hd">目标函数：</div>
        <div class="eq">
          <span class="nw"><span class="mi">J</span><sub><span class="mi">PPO</span></sub> =</span>
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="nw"><span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ′</span></span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
          <span class="frac">
            <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            <span><span class="mi">P</span><sub><span class="mi">θ′</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
          </span>
        </div>

        <div class="hd">损失函数：</div>
        <div class="eq">
          <span class="nw"><span class="mi">Loss</span><sub><span class="mi">ppo</span></sub> = −</span>
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="nw"><span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ′</span></span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
          <span class="frac">
            <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            <span><span class="mi">P</span><sub><span class="mi">θ′</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
          </span>
          <span class="nw">+ <span class="mi">βKL</span>(<span class="mi">P</span><sub><span class="mi">θ</span></sub>, <span class="mi">P</span><sub><span class="mi">θ′</span></sub>)</span>
        </div>

        <div class="eq">
          <span class="nw"><span class="mi">Loss</span><sub><span class="mi">ppo</span>2</sub> = −</span>
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="nw"><span class="mi">min</span><span class="par">(</span></span>
          <span class="nw c-r">
            <span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ′</span></span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)
            <span class="frac">
              <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
              <span><span class="mi">P</span><sub><span class="mi">θ′</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            </span>,
          </span>
          <span class="nw c-b">
            <span class="mi">clip</span>(
            <span class="frac">
              <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
              <span><span class="mi">P</span><sub><span class="mi">θ′</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            </span>, 1 − <span class="mi">ε</span>, 1 + <span class="mi">ε</span>)
            <span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ′</span></span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)
          </span>
          <span class="par">)</span>
        </div>
      </div>
    </div>

    <!-- GRPO -->
    <div class="sec">
      <div class="lbl">GRPO</div>
      <div class="body">
        <div class="hd">目标函数：</div>
        <div class="eq">
          <span class="nw"><span class="mi">J</span><sub><span class="mi">GRPO</span></sub> =</span>
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="nw"><span class="mi">min</span><span class="par">(</span></span>
          <span class="nw c-r">
            <span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">θ′</span></span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)
            <span class="frac">
              <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
              <span><span class="mi">P</span><sub><span class="mi">θ′</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            </span>,
          </span>
          <span class="nw c-b">
            <span class="mi">clip</span>(
            <span class="frac">
              <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
              <span><span class="mi">P</span><sub><span class="mi">θ′</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            </span>, 1 − <span class="mi">ε</span>, 1 + <span class="mi">ε</span>)
            <span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">θ′</span></span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)
          </span>
          <span class="nw"><span class="par">)</span> − <span class="mi">βKL</span>(<span class="mi">P</span><sub><span class="mi">θ</span></sub>, <span class="mi">P</span><sub><span class="mi">θ′</span></sub>)</span>
        </div>

        <div class="eq eq-sm">
          <span class="nw"><span class="mi">J</span><sub><span class="mi">GRPO</span></sub>(<span class="mi">θ</span>) = 𝔼[<span class="mi">q</span>∼<span class="mi">P</span>(<span class="mi">Q</span>), {<span class="mi">o</span><sub><span class="mi">i</span></sub>}<span class="ss"><span><span class="mi">G</span></span><span><span class="mi">i</span>=1</span></span>∼<span class="mi">π</span><sub><span class="mi">θ</span><sub><span class="mi">old</span></sub></sub>(<span class="mi">O</span>|<span class="mi">q</span>)]</span>
          <span class="frac"><span>1</span><span><span class="mi">G</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">G</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">i</span>=1</span></span>
          <span class="frac"><span>1</span><span>|<span class="mi">o</span><sub><span class="mi">i</span></sub>|</span></span>
          <span class="sum"><span class="sum-top">|<span class="mi">o</span><sub><span class="mi">i</span></sub>|</span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="nw"><span class="par">{</span><span class="mi">min</span>[</span>
          <span class="nw">
            <span class="frac">
              <span><span class="mi">π</span><sub><span class="mi">θ</span></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub>|<span class="mi">q</span>,<span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span>
              <span><span class="mi">π</span><sub><span class="mi">θ</span><sub><span class="mi">old</span></sub></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub>|<span class="mi">q</span>,<span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span>
            </span>
            <span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">i</span>,<span class="mi">t</span></span></span>,
          </span>
          <span class="nw">
            <span class="mi">clip</span>(
            <span class="frac">
              <span><span class="mi">π</span><sub><span class="mi">θ</span></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub>|<span class="mi">q</span>,<span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span>
              <span><span class="mi">π</span><sub><span class="mi">θ</span><sub><span class="mi">old</span></sub></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub>|<span class="mi">q</span>,<span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span>
            </span>, 1−<span class="mi">ε</span>, 1+<span class="mi">ε</span>)<span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">i</span>,<span class="mi">t</span></span></span>]
          </span>
          <span class="nw">− <span class="mi">βKL</span>[<span class="mi">π</span><sub><span class="mi">θ</span></sub>||<span class="mi">π</span><sub><span class="mi">ref</span></sub>]<span class="par">}</span></span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
```

本轮生成的交互图：

- [ppo_grpo_formulas_exact](widgets/09_ppo_grpo_formulas_exact.html)

## 第 16 轮 · 提问 · 2026-12-31 09:48:41

再大点 而且字体不舒服

![msg30_1_a71f24e8.png](attachments/msg30_1_a71f24e8.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:48:41 → 2026-12-31 09:49:32

帮你做了两点优化，看着舒服很多：

1. **整体放大并换回更耐看的衬线数学字体**：把公式字号统一放大到 `17px`（最后一行长式子 `14.5px`），优先使用标准的 **`Times New Roman` / `Georgia`**（去掉了刚才导致字形发硬、上下标发虚的 `Cambria Math`）。
2. **修复上下标错位和“压字”问题**：
   * 原先分母里的 $P_{\theta'}$ 因为用 `display: flex` 叠加原生 `<sub>` 导致下标 `θ′` 贴得太近甚至几乎看不清撇号；现在统一规范了 `sub`/`sup` 的垂直偏移和 `70%` 比例，分母里的 $P_{\theta'}$、$s_n^t$、$a_n^t$ 以及 `J_PPO`、`Loss_ppo` 的下标都拉开到了舒适位置。
   * 增大了行距（`line-height: 2.2`）和上下行间隔，不会再显得拥挤。

同步更新一下可独立保存的完整 `.html` 文件：

```html title="ppo_grpo_formulas.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PPO 与 GRPO 目标函数及损失函数对比</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 28px;
      background: #f5f6f8;
      color: #111827;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
    }
    .slide {
      max-width: 1180px;
      margin: 0 auto;
      background: #eceef2;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      overflow: hidden;
    }
    .sec { display: flex; align-items: stretch; }
    .sec + .sec { border-top: 2px dashed #475569; }
    .lbl {
      width: 84px;
      flex: 0 0 84px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-right: 2px dashed #475569;
      font-size: 16px;
      font-weight: 600;
    }
    .body {
      flex: 1;
      min-width: 0;
      padding: 20px 28px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .hd { font-size: 18px; font-weight: 700; color: #0f172a; }
    .eq {
      font-family: "Times New Roman", Times, Georgia, serif;
      font-size: 20px;
      line-height: 2.25;
      padding-left: 20px;
    }
    .eq-sm { font-size: 16.5px; line-height: 2.3; padding-left: 8px; }
    .eq sub, .eq sup {
      font-size: 0.7em;
      line-height: 0;
      position: relative;
      vertical-align: baseline;
    }
    .eq sub { bottom: -0.28em; }
    .eq sup { top: -0.46em; }
    .mi { font-style: italic; }
    .nw { white-space: nowrap; display: inline; }
    .frac {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      vertical-align: middle;
      margin: 0 5px;
      line-height: 1.15;
      font-size: 0.84em;
    }
    .frac > span:first-child { border-bottom: 1.3px solid currentColor; padding: 0 5px 2px; }
    .frac > span:last-child { padding: 2px 5px 0; }
    .sum {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      vertical-align: middle;
      margin: 0 5px;
      line-height: 1;
    }
    .sum-top, .sum-bot { font-size: 0.66em; line-height: 1.1; }
    .sum-sym { font-size: 1.4em; line-height: 1.05; }
    .ss {
      display: inline-flex;
      flex-direction: column;
      vertical-align: middle;
      line-height: 1.08;
      font-size: 0.68em;
      margin-left: 1px;
      text-align: left;
    }
    .c-r { color: #dc2626; }
    .c-b { color: #0284c7; }
    .par { font-size: 1.3em; font-weight: 400; vertical-align: middle; margin: 0 1px; }
  </style>
</head>
<body>
  <div class="slide">
    <!-- PPO -->
    <div class="sec">
      <div class="lbl">PPO</div>
      <div class="body">
        <div class="hd">目标函数：</div>
        <div class="eq">
          <span class="nw"><span class="mi">J</span><sub><span class="mi">PPO</span></sub> =</span>
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="nw"><span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
          <span class="frac">
            <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            <span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
          </span>
        </div>

        <div class="hd">损失函数：</div>
        <div class="eq">
          <span class="nw"><span class="mi">Loss</span><sub><span class="mi">ppo</span></sub> = −</span>
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="nw"><span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
          <span class="frac">
            <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            <span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
          </span>
          <span class="nw"> + <span class="mi">βKL</span>(<span class="mi">P</span><sub><span class="mi">θ</span></sub>, <span class="mi">P</span><sub><span class="mi">θ</span>′</sub>)</span>
        </div>

        <div class="eq">
          <span class="nw"><span class="mi">Loss</span><sub><span class="mi">ppo</span>2</sub> = −</span>
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="nw"><span class="mi">min</span><span class="par">(</span></span>
          <span class="nw c-r">
            <span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)
            <span class="frac">
              <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
              <span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            </span>,
          </span>
          <span class="nw c-b">
            <span class="mi">clip</span>(
            <span class="frac">
              <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
              <span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            </span>, 1 − <span class="mi">ε</span>, 1 + <span class="mi">ε</span>)
            <span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)
          </span>
          <span class="par">)</span>
        </div>
      </div>
    </div>

    <!-- GRPO -->
    <div class="sec">
      <div class="lbl">GRPO</div>
      <div class="body">
        <div class="hd">目标函数：</div>
        <div class="eq">
          <span class="nw"><span class="mi">J</span><sub><span class="mi">GRPO</span></sub> =</span>
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="nw"><span class="mi">min</span><span class="par">(</span></span>
          <span class="nw c-r">
            <span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)
            <span class="frac">
              <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
              <span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            </span>,
          </span>
          <span class="nw c-b">
            <span class="mi">clip</span>(
            <span class="frac">
              <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
              <span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span> | <span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            </span>, 1 − <span class="mi">ε</span>, 1 + <span class="mi">ε</span>)
            <span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)
          </span>
          <span class="nw"><span class="par">)</span> − <span class="mi">βKL</span>(<span class="mi">P</span><sub><span class="mi">θ</span></sub>, <span class="mi">P</span><sub><span class="mi">θ</span>′</sub>)</span>
        </div>

        <div class="eq eq-sm">
          <span class="nw"><span class="mi">J</span><sub><span class="mi">GRPO</span></sub>(<span class="mi">θ</span>) = 𝔼[<span class="mi">q</span> ∼ <span class="mi">P</span>(<span class="mi">Q</span>), {<span class="mi">o</span><sub><span class="mi">i</span></sub>}<span class="ss"><span><span class="mi">G</span></span><span><span class="mi">i</span>=1</span></span> ∼ <span class="mi">π</span><sub><span class="mi">θ</span><sub><span class="mi">old</span></sub></sub>(<span class="mi">O</span> | <span class="mi">q</span>)]</span>
          <span class="frac"><span>1</span><span><span class="mi">G</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">G</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">i</span>=1</span></span>
          <span class="frac"><span>1</span><span>|<span class="mi">o</span><sub><span class="mi">i</span></sub>|</span></span>
          <span class="sum"><span class="sum-top">|<span class="mi">o</span><sub><span class="mi">i</span></sub>|</span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="nw"><span class="par">{</span><span class="mi">min</span>[</span>
          <span class="nw">
            <span class="frac">
              <span><span class="mi">π</span><sub><span class="mi">θ</span></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub> | <span class="mi">q</span>, <span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span>
              <span><span class="mi">π</span><sub><span class="mi">θ</span><sub><span class="mi">old</span></sub></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub> | <span class="mi">q</span>, <span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span>
            </span>
            <span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">i</span>,<span class="mi">t</span></span></span>,
          </span>
          <span class="nw">
            <span class="mi">clip</span>(
            <span class="frac">
              <span><span class="mi">π</span><sub><span class="mi">θ</span></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub> | <span class="mi">q</span>, <span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span>
              <span><span class="mi">π</span><sub><span class="mi">θ</span><sub><span class="mi">old</span></sub></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub> | <span class="mi">q</span>, <span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span>
            </span>, 1−<span class="mi">ε</span>, 1+<span class="mi">ε</span>)<span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">i</span>,<span class="mi">t</span></span></span>]
          </span>
          <span class="nw"> − <span class="mi">βKL</span>[<span class="mi">π</span><sub><span class="mi">θ</span></sub> || <span class="mi">π</span><sub><span class="mi">ref</span></sub>]<span class="par">}</span></span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
```

本轮生成的交互图：

- [ppo_grpo_formulas_large_clear](widgets/10_ppo_grpo_formulas_large_clear.html)

## 第 17 轮 · 提问 · 2026-12-31 09:50:10

不要换行

![msg32_1_646bb091.png](attachments/msg32_1_646bb091.png)

![msg32_2_5056738f.png](attachments/msg32_2_5056738f.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:50:10 → 2026-12-31 09:51:01

已改为**严格单行不换行**排版：每条公式都强制在单行内显示，并通过脚本按当前容器宽度自动取能放下的最大字号（点击组件右上角放大全屏后，字号还会自动跟着放大得更清晰）。

对应的独立单行版 `.html` 源码如下：

```html title="ppo_grpo_formulas.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PPO 与 GRPO 目标函数及损失函数对比</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      background: #f5f6f8;
      color: #111827;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
    }
    .slide {
      width: 100%;
      max-width: 1400px;
      margin: 0 auto;
      background: #eceef2;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      overflow: hidden;
    }
    .sec { display: flex; align-items: stretch; }
    .sec + .sec { border-top: 2px dashed #475569; }
    .lbl {
      width: 72px;
      flex: 0 0 72px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-right: 2px dashed #475569;
      font-size: 16px;
      font-weight: 600;
    }
    .body {
      flex: 1;
      min-width: 0;
      padding: 18px 24px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .hd { font-size: 18px; font-weight: 700; color: #0f172a; }
    .eq {
      font-family: "Times New Roman", Times, Georgia, serif;
      font-size: 20px;
      line-height: 2.2;
      padding-left: 16px;
      white-space: nowrap;
      overflow: hidden;
    }
    .eq sub, .eq sup {
      font-size: 0.7em;
      line-height: 0;
      position: relative;
      vertical-align: baseline;
    }
    .eq sub { bottom: -0.28em; }
    .eq sup { top: -0.46em; }
    .mi { font-style: italic; }
    .frac {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      vertical-align: middle;
      margin: 0 4px;
      line-height: 1.15;
      font-size: 0.84em;
    }
    .frac > span:first-child { border-bottom: 1.2px solid currentColor; padding: 0 4px 2px; }
    .frac > span:last-child { padding: 2px 4px 0; }
    .sum {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      vertical-align: middle;
      margin: 0 4px;
      line-height: 1;
    }
    .sum-top, .sum-bot { font-size: 0.66em; line-height: 1.1; }
    .sum-sym { font-size: 1.35em; line-height: 1.05; }
    .ss {
      display: inline-flex;
      flex-direction: column;
      vertical-align: middle;
      line-height: 1.08;
      font-size: 0.68em;
      margin-left: 1px;
      text-align: left;
    }
    .c-r { color: #dc2626; }
    .c-b { color: #0284c7; }
    .par { font-size: 1.3em; font-weight: 400; vertical-align: middle; margin: 0 1px; }
  </style>
</head>
<body>
  <div class="slide">
    <!-- PPO -->
    <div class="sec">
      <div class="lbl">PPO</div>
      <div class="body">
        <div class="hd">目标函数：</div>
        <div class="eq" data-max="22">
          <span class="mi">J</span><sub><span class="mi">PPO</span></sub> =
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)
          <span class="frac">
            <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            <span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
          </span>
        </div>

        <div class="hd">损失函数：</div>
        <div class="eq" data-max="21">
          <span class="mi">Loss</span><sub><span class="mi">ppo</span></sub> = −
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>, <span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)
          <span class="frac">
            <span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
            <span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span>
          </span>
          + <span class="mi">βKL</span>(<span class="mi">P</span><sub><span class="mi">θ</span></sub>, <span class="mi">P</span><sub><span class="mi">θ</span>′</sub>)
        </div>

        <div class="eq" data-max="20">
          <span class="mi">Loss</span><sub><span class="mi">ppo</span>2</sub> = −
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="mi">min</span><span class="par">(</span><span class="c-r"><span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>,<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)<span class="frac"><span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span><span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span></span></span>,
          <span class="c-b"><span class="mi">clip</span>(<span class="frac"><span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span><span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span></span>,1−<span class="mi">ε</span>,1+<span class="mi">ε</span>)<span class="mi">A</span><span class="ss"><span><span class="mi">GAE</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>,<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span><span class="par">)</span>
        </div>
      </div>
    </div>

    <!-- GRPO -->
    <div class="sec">
      <div class="lbl">GRPO</div>
      <div class="body">
        <div class="hd">目标函数：</div>
        <div class="eq" data-max="20">
          <span class="mi">J</span><sub><span class="mi">GRPO</span></sub> =
          <span class="frac"><span>1</span><span><span class="mi">N</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">N</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">n</span>=1</span></span>
          <span class="sum"><span class="sum-top"><span class="mi">T</span><sub><span class="mi">n</span></sub></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="mi">min</span><span class="par">(</span><span class="c-r"><span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>,<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)<span class="frac"><span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span><span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span></span></span>,
          <span class="c-b"><span class="mi">clip</span>(<span class="frac"><span><span class="mi">P</span><sub><span class="mi">θ</span></sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span><span><span class="mi">P</span><sub><span class="mi">θ</span>′</sub>(<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>|<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span></span>,1−<span class="mi">ε</span>,1+<span class="mi">ε</span>)<span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">θ</span>′</span></span>(<span class="mi">s</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>,<span class="mi">a</span><span class="ss"><span><span class="mi">t</span></span><span><span class="mi">n</span></span></span>)</span><span class="par">)</span> − <span class="mi">βKL</span>(<span class="mi">P</span><sub><span class="mi">θ</span></sub>,<span class="mi">P</span><sub><span class="mi">θ</span>′</sub>)
        </div>

        <div class="eq" data-max="18">
          <span class="mi">J</span><sub><span class="mi">GRPO</span></sub>(<span class="mi">θ</span>) = 𝔼[<span class="mi">q</span>∼<span class="mi">P</span>(<span class="mi">Q</span>),{<span class="mi">o</span><sub><span class="mi">i</span></sub>}<span class="ss"><span><span class="mi">G</span></span><span><span class="mi">i</span>=1</span></span>∼<span class="mi">π</span><sub><span class="mi">θ</span><sub><span class="mi">old</span></sub></sub>(<span class="mi">O</span>|<span class="mi">q</span>)]
          <span class="frac"><span>1</span><span><span class="mi">G</span></span></span>
          <span class="sum"><span class="sum-top"><span class="mi">G</span></span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">i</span>=1</span></span>
          <span class="frac"><span>1</span><span>|<span class="mi">o</span><sub><span class="mi">i</span></sub>|</span></span>
          <span class="sum"><span class="sum-top">|<span class="mi">o</span><sub><span class="mi">i</span></sub>|</span><span class="sum-sym">∑</span><span class="sum-bot"><span class="mi">t</span>=1</span></span>
          <span class="par">{</span><span class="mi">min</span>[<span class="frac"><span><span class="mi">π</span><sub><span class="mi">θ</span></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub>|<span class="mi">q</span>,<span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span><span><span class="mi">π</span><sub><span class="mi">θ</span><sub><span class="mi">old</span></sub></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub>|<span class="mi">q</span>,<span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span></span><span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">i</span>,<span class="mi">t</span></span></span>,
          <span class="mi">clip</span>(<span class="frac"><span><span class="mi">π</span><sub><span class="mi">θ</span></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub>|<span class="mi">q</span>,<span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span><span><span class="mi">π</span><sub><span class="mi">θ</span><sub><span class="mi">old</span></sub></sub>(<span class="mi">o</span><sub><span class="mi">i</span>,<span class="mi">t</span></sub>|<span class="mi">q</span>,<span class="mi">o</span><sub><span class="mi">i</span>,&lt;<span class="mi">t</span></sub>)</span></span>,1−<span class="mi">ε</span>,1+<span class="mi">ε</span>)<span class="mi">A</span><span class="ss"><span><span class="mi">GRPO</span></span><span><span class="mi">i</span>,<span class="mi">t</span></span></span>]−<span class="mi">βKL</span>[<span class="mi">π</span><sub><span class="mi">θ</span></sub>||<span class="mi">π</span><sub><span class="mi">ref</span></sub>]<span class="par">}</span>
        </div>
      </div>
    </div>
  </div>

  <script>
    function fit() {
      var eqs = document.querySelectorAll(".eq");
      for (var i = 0; i < eqs.length; i++) {
        var el = eqs[i];
        var maxFs = parseFloat(el.getAttribute("data-max")) || 20;
        el.style.fontSize = maxFs + "px";
        var avail = el.clientWidth - 4;
        if (avail > 0 && el.scrollWidth > avail) {
          el.style.fontSize = Math.max(8, maxFs * (avail / el.scrollWidth) * 0.99).toFixed(2) + "px";
        }
      }
    }
    fit();
    window.addEventListener("resize", fit);
  </script>
</body>
</html>
```

本轮生成的交互图：

- [ppo_grpo_formulas_single_line](widgets/11_ppo_grpo_formulas_single_line.html)

## 第 18 轮 · 提问 · 2026-12-31 09:54:45

他这个公式太抽象了 你能不能举一个实际的例子告诉我 PPO 是怎么算的 GRPO 是怎么算的 尽量贴近原文 不要说 因为好算 而想刚才一样 固定给坏例子打零分 这样容易费解，还有要举举例的实际例子 并详细描述问题 可以图文并茂 但不要光给我图

### 回答 · gemini-4-hydrogen · 2026-12-31 09:54:45 → 2026-12-31 09:56:17

下面用一道具体的数学题 **`"计算 2 + 3 × 4 = ?"`**，完全按真实大模型训练流程（**不设任何“固定打 0 分”的人为简化**），带你把图里的 **PPO** 和 **GRPO** 公式从头到尾手算一遍。

先看两套算法在这道题上的流程对比图：



下面我们进入完整的一步步推演与手算。

---

### 一、实际问题设定（贴近真实大模型）

* **输入问题 $q$（初始状态 $s^1$）**：`"计算 2 + 3 × 4 = ?"`（正确答案是 **`14`**）。
* **参数说明**：
  * $\theta'$（即 $\theta_{\text{old}}$）：刚刚做完采样的**老模型参数**；
  * $\theta$：正在被训练的**当前模型参数**（本例中，新模型刚用别的批次更新过 1 轮，或正在做第 2 轮更新，所以 $P_\theta \neq P_{\theta'}$）；
  * $\pi_{\text{ref}}$：训练前冻住的**初始参考模型**（GRPO 用来防止模型训偏）；
  * 裁剪超参 $\varepsilon = 0.2$（即把概率比值限制在 $[0.8, 1.2]$ 之间），KL 惩罚系数 $\beta = 0.04$。

#### 第 0 步：用老模型 $\theta'$ 采样 $N = G = 4$ 条回答

真实大模型是一个词（token）一个词往外吐的。为了让你能手算，我们设每条回答有 $T = 2$ 个或 $3$ 个推理步骤（每个动作 $a_n^t$ 就是一个 token）：

| 编号 | 回答内容（按步骤拆解） | 句长 $T_n$ ($|o_i|$) | 最终答案是否正确 | 整句奖励 $r$ |
| :--- | :--- | :---: | :---: | :---: |
| **$o_1$** | `"先算 3×4=12"` $\to$ `"再加2得 14"` | `2` | 对 | **`1.0`** |
| **$o_2$** | `"3×4"` $\to$ `"=12"` $\to$ `"12+2=14"` | `3` | 对 | **`1.0`** |
| **$o_3$** | `"先算 2+3=5"` $\to$ `"再×4得 20"` | `2` | 错 | **`0.0`** |
| **$o_4$** | `"2+3=5"` $\to$ `"5×4"` $\to$ `"得20"` | `3` | 错 | **`0.0`** |

*(注意：**没有任何词被固定打 0 分**——无论是 `"先算 3×4=12"` 还是 `"先算 2+3=5"`，老模型和新模型都会根据自身神经网络参数 $\theta$ 给每个词算出真实概率，更新时好词概率会涨、坏词概率会降。)*

以 **第 1 条（对，$o_1$）** 和 **第 3 条（错，$o_3$）** 为例，假设模型更新到当前 $\theta$ 时，两个时间步上的真实概率如下：

* **轨迹 $o_1$（做对了）**：
  * $t=1$（选了 `"先算 3×4=12"`）：老概率 $P_{\theta'} = 0.40$，当前新概率 $P_\theta = 0.52 \implies$ 比值 $\dfrac{P_\theta}{P_{\theta'}} = \dfrac{0.52}{0.40} = \mathbf{1.30}$
  * $t=2$（选了 `"再加2得 14"`）：老概率 $P_{\theta'} = 0.50$，当前新概率 $P_\theta = 0.55 \implies$ 比值 $\dfrac{P_\theta}{P_{\theta'}} = \dfrac{0.55}{0.50} = \mathbf{1.10}$
* **轨迹 $o_3$（做错了）**：
  * $t=1$（选了 `"先算 2+3=5"`）：老概率 $P_{\theta'} = 0.40$，当前新概率 $P_\theta = 0.28 \implies$ 比值 $\dfrac{P_\theta}{P_{\theta'}} = \dfrac{0.28}{0.40} = \mathbf{0.70}$
  * $t=2$（选了 `"再×4得 20"`）：老概率 $P_{\theta'} = 0.50$，当前新概率 $P_\theta = 0.45 \implies$ 比值 $\dfrac{P_\theta}{P_{\theta'}} = \dfrac{0.45}{0.50} = \mathbf{0.90}$

---

### 二、PPO 是怎么算的？（看上面半张图）

PPO 的特点是：**不仅要一个生成文本的 Actor 模型，还必须额外训练一个和它一样大的 Critic（价值）模型 $V(s)$**，来给“写到一半的半句话”估分。

#### 1. 先算优势 $A_{\theta'}^{GAE}(s_n^t, a_n^t)$（每个词的优势都不一样！）

假设 Critic 模型 $V$ 对各状态的打分如下：
* 刚看到题目 $s^1$（还没动笔）：$V(s^1) = \mathbf{0.50}$
* **轨迹 $o_1$**：写完第 1 步 `"先算 3×4=12"` 后，Critic 觉得稳了，估值 $V(s_1^2) = \mathbf{0.90}$；最后答对拿到真实总分 $r_1 = 1.0$（结束状态 $V=0$）。
* **轨迹 $o_3$**：写完第 1 步 `"先算 2+3=5"` 后，Critic 看出走歪了，估值 $V(s_3^2) = \mathbf{0.10}$；最后答错拿到真实总分 $r_3 = 0.0$。

设折扣系数 $\gamma = 1$、GAE 参数 $\lambda = 1$（方便手算，真实里常取 $\gamma=1, \lambda=0.95$），先算每一步的惊喜度（TD 误差 $\delta_t = r_t + V(s^{t+1}) - V(s^t)$）：
* **对 $o_1$（做对）**：
  * $t=2$（最后一步拿到奖励 $1.0$）：$\delta_2 = 1.0 + 0 - 0.90 = +0.10 \implies \mathbf{A_1^2 = +0.10}$
  * $t=1$（第一步无即时奖励 $r_1=0$）：$\delta_1 = 0 + 0.90 - 0.50 = +0.40 \implies$ 加上后续惊喜：$\mathbf{A_1^1} = \delta_1 + \delta_2 = 0.40 + 0.10 = \mathbf{+0.50}$
  *(可以看到：**$t=1$ 这一步选对了思路，功劳最大 $+0.50$；$t=2$ 只是顺水推舟，功劳 $+0.10$**。这就是 PPO 逐 token 算 GAE 的精髓。)*
* **对 $o_3$（做错）**：
  * $t=2$：$\delta_2 = 0.0 + 0 - 0.10 = -0.10 \implies \mathbf{A_3^2 = -0.10}$
  * $t=1$：$\delta_1 = 0 + 0.10 - 0.50 = -0.40 \implies \mathbf{A_3^1} = -0.40 + (-0.10) = \mathbf{-0.50}$

*(注：真实 LLM 版的 PPO 在这一步前，还会把 $-\beta \cdot \text{KL}(P_\theta, P_{\theta'})$ 作为逐 token 惩罚直接扣进每一步的奖励 $r_t$ 里，或者像你图里 $Loss_{ppo}$ 那样直接加在损失项上。)*

#### 2. 代入图里第 3 行公式 $Loss_{ppo2}$（带 Clip 裁剪）

图里这行公式的核心是 $\min\big(r_t A,\; \text{clip}(r_t, 0.8, 1.2) A\big)$，含义是：**如果新模型比老模型步子迈得太大（比值超出 $[0.8, 1.2]$），就一刀剪掉，不让它继续猛冲**：

* **对 $o_1$ 的 $t=1$**（$A_1^1 = +0.50 > 0$，比值 $= \mathbf{1.30}$）：
  * 红色项（不裁剪）：$(+0.50) \times 1.30 = 0.65$
  * 蓝色项（裁剪到 $1.20$）：$\text{clip}(1.30, 0.8, 1.2) \times (+0.50) = 1.20 \times 0.50 = \mathbf{0.60}$
  * 取 $\min(0.65, 0.60) = \mathbf{0.60}$ （**比值 1.30 超过 1.20，被成功截断！**）
* **对 $o_1$ 的 $t=2$**（$A_1^2 = +0.10$，比值 $= 1.10$ 在 $[0.8, 1.2]$ 内）：
  * $\min(1.10 \times 0.10,\; 1.10 \times 0.10) = \mathbf{0.11}$
* **对 $o_3$ 的 $t=1$**（$A_3^1 = -0.50 < 0$，比值 $= \mathbf{0.70}$）：
  * 红色项（不裁剪）：$(-0.50) \times 0.70 = -0.35$
  * 蓝色项（裁剪到 $0.80$）：$\text{clip}(0.70, 0.8, 1.2) \times (-0.50) = 0.80 \times (-0.50) = \mathbf{-0.40}$
  * 取 $\min(-0.35, -0.40) = \mathbf{-0.40}$？**等等，注意负数取 $\min$ 的奥妙**：$-0.40 < -0.35$！因为坏词已经跌破 $0.80$（惩罚够狠了），再乘更大一点的权重反而不会让梯度在错误方向失控——等等，实际上在 $Loss_{ppo2}$ 前面有一个**负号**（最大化变最小化），对优势为负时，`min(r*A, clip(r)*A)` 会保留下限 $-0.40$ 还是 $-0.35$？
  * 看公式：$\min(-0.35, -0.40) = -0.40$，由于 $0.70$ 被限制为 $0.80$ 后对应 $-0.40$，**当比值继续往 $0.50$ 跌时（$-0.25$ vs $-0.40$），$\min$ 始终卡在 $-0.40$，梯度变成 $0$，不再无休止惩罚！**
* **对 $o_3$ 的 $t=2$**（$A_3^2 = -0.10$，比值 $= 0.90$）：
  * $\min(-0.09, -0.09) = \mathbf{-0.09}$

**最后求平均**：把所有轨迹的加起来除以样本数 $N$（图中写的是 $\frac{1}{N}\sum_{n=1}^N \sum_{t=1}^{T_n}$，即每条轨迹内部对时间步 $t$ **直接求和**，长句子的梯度总和天然比短句子更大），再加个负号变成 Loss 做梯度下降。

---

### 三、GRPO 是怎么算的？（看下面半张图）

GRPO（DeepSeek 提出）看到 PPO 觉得太贵了：**“为了给半句话估分，我得再养一个几百亿参数的 Critic 模型！能不能干脆不要 Critic？”**

#### 1. 不要 Critic，改用“同组 4 个答案互相打分”（Group Relative）

GRPO 对同一个问题 $q$ 采出一组 $G = 4$ 个回答，**只看最后整句对不对**，直接对这 4 个奖励 $\{1.0,\; 1.0,\; 0.0,\; 0.0\}$ 做标准化：

1. **组内平均分**：$\text{mean}(r) = \dfrac{1.0 + 1.0 + 0.0 + 0.0}{4} = \mathbf{0.50}$
2. **组内标准差**：$\text{std}(r) = \sqrt{\dfrac{(1-0.5)^2 + (1-0.5)^2 + (0-0.5)^2 + (0-0.5)^2}{4}} = \mathbf{0.50}$
3. **算出每条回答的优势 $A_{i,t}^{GRPO}$**：
   * 对做对的 **$o_1, o_2$**：$A = \dfrac{1.0 - 0.50}{0.50} = \mathbf{+1.00}$ （**全句所有词共享同一个优势 $+1.00$**：$A_{1,1}^{GRPO} = A_{1,2}^{GRPO} = +1.00$）
   * 对做错的 **$o_3, o_4$**：$A = \dfrac{0.0 - 0.50}{0.50} = \mathbf{-1.00}$ （**全句所有词共享同一个优势 $-1.00$**：$A_{3,1}^{GRPO} = A_{3,2}^{GRPO} = -1.00$）

*(对比发现：**PPO 里第 1 步 $+0.50$、第 2 步 $+0.10$；而 GRPO 省掉 Critic 后，整条回答从头到尾每个词都拿到同样的 $+1.00$ 或 $-1.00$**。)*

#### 2. 代入图片最底下那行 GRPO 原文公式 $J_{GRPO}(\theta)$

把同一套概率比值代入图片最底下的公式：

$$J_{GRPO}(\theta) = \frac{1}{G}\sum_{i=1}^{G}\frac{1}{|o_i|}\sum_{t=1}^{|o_i|} \Big\{ \min[\dots] - \beta \mathbb{D}_{KL}[\pi_\theta \| \pi_{ref}] \Big\}$$

注意这里比 PPO 多出了**两个关键细节**：

1. **多了一个 $\dfrac{1}{|o_i|}$（按各自句长求平均！）**：
   * 拿 $o_1$（句长 $|o_1|=2$）举例：
     * $t=1$：$\min(1.30 \times 1.00,\; \text{clip}(1.30, 0.8, 1.2) \times 1.00) = \mathbf{1.20}$ （被剪掉超过 $1.2$ 的部分）
     * $t=2$：$\min(1.10 \times 1.00,\; 1.10 \times 1.00) = \mathbf{1.10}$
     * **先除以句长 $|o_1|=2$**：$\dfrac{1.20 + 1.10}{2} = \mathbf{1.15}$
   * 而 $o_2$ 句长是 $3$，就除以 $3$。**这样 3 个词的啰嗦回答不会比 2 个词的精炼回答多占 50% 的梯度权重**（图里第 4 行的简化写法漏掉了 $\frac{1}{T_n}$，第 5 行原文里写明了 $\frac{1}{|o_i|}$）。
2. **KL 散度直接减在目标函数里，且对比对象是 $\pi_{\text{ref}}$（而不是 $\pi_{\theta'}$）**：
   * 假设计算得当前模型 $\pi_\theta$ 和最初的参考模型 $\pi_{\text{ref}}$ 的 KL 散度平均为 $0.25$，乘上 $\beta = 0.04$ 得惩罚项 $0.04 \times 0.25 = \mathbf{0.01}$。
   * 那么 $o_1$ 最终贡献的目标值就是：$1.15 - 0.01 = \mathbf{1.14}$。
   * 同样算 $o_3$（句长 $|o_3|=2$，$A=-1.00$）：
     * $t=1$：$\min(0.70 \times (-1.00),\; 0.80 \times (-1.00)) = \mathbf{-0.80}$
     * $t=2$：$\min(0.90 \times (-1.00),\; 0.90 \times (-1.00)) = \mathbf{-0.90}$
     * 按句长平均并扣 KL：$\dfrac{-0.80 + (-0.90)}{2} - 0.01 = \mathbf{-0.86}$。
   * 最后把 4 条回答的目标值除以 $G=4$ 求均值，做**梯度上升**（因为这是目标函数 $J$，不是 Loss）。

---

### 四、一句话总结你这页 PPT 里 PPO 和 GRPO 的真实差异

| 公式细节 | 截图上半部分 **PPO** | 截图下半部分 **GRPO**（尤其最底行原文） |
| :--- | :--- | :--- |
| **优势 $A$ 怎么算** | 靠 **Critic 大模型 + GAE**，**每个词的优势都不一样**（比如 $+0.50, +0.10$），显存翻倍 | 靠 **同组 $G$ 个回答的得分做均值方差归一化**，**整句所有词共用一个优势**（$+1.00$ 或 $-1.00$），省掉 Critic |
| **句长怎么加权** | 按轨迹数 $\frac{1}{N}$ 平均，句内各词直接累加 $\sum_{t=1}^{T_n}$ | 先按各自句长 $\frac{1}{|o_i|}$ 平均，再对组内 $\frac{1}{G}$ 平均，防止长废话占便宜 |
| **KL 惩罚加在哪** | 截图里画的是 `Loss_ppo`（直接加减），标准 LLM-PPO 常把 KL 揉进 Reward 里再算 GAE | 直接写在最终目标函数 $J_{GRPO}$ 末尾，用无偏估计器减去 $\beta \text{KL}[\pi_\theta \| \pi_{\text{ref}}]$ |
| **优化方向** | 写的是 **$Loss$（有负号）** $\to$ 梯度**下降** | 写的是 **$J$（无负号）** $\to$ 梯度**上升** |

本轮生成的交互图：

- [ppo_vs_grpo_concrete_example](widgets/12_ppo_vs_grpo_concrete_example.html)

## 第 19 轮 · 提问 · 2026-12-31 09:56:24

文字讲解要放入图中 并且是动图 要生动且详细

### 回答 · gemini-4-hydrogen · 2026-12-31 09:56:24 → 2026-12-31 09:57:41

下面以一道真实的数学题 **`"计算 2 + 3 × 4 = ?"`** 为例（**不设任何“固定打 0 分”的简化，完全还原真实大模型的 Critic/GAE、组内归一化、Clip 裁剪、句长平均和 KL 惩罚**），做了一张带**逐帧文字讲解 + 实时数值动画**的对比图：



这幅动图把文字讲解和手算过程都直接嵌进了画面里，5 帧自动轮播（也可点击上方按钮单步细看）：

- **第 0 帧（题目与采样）**：给定题目 `"计算 2 + 3 × 4 = ?"`，老模型 $\pi_{\theta'}$ 生成 4 条长短不一、有对有错的回答（$o_1, o_2$ 对，$o_3, o_4$ 错）。所有词都由模型按真实概率算出，不存在任何“坏词固定打 0 分”。
- **第 1 帧（算优势 $A$）**：同屏对比两者最核心的差异——**PPO** 请 Critic 给写到一半的句子估分并倒推 GAE（$o_1$ 第 1 步关键功劳 $+0.50$，第 2 步 $+0.10$）；**GRPO** 彻底扔掉 Critic，直接用同组 4 个结果 $\{1, 1, 0, 0\}$ 做均值标准差归一化（$o_1$ 全句同拿 $+1.00$，$o_3$ 全句同拿 $-1.00$）。
- **第 2 帧（Clip 裁剪动画）**：你可以看到进度条里的**红色裁剪墙 `[0.8, 1.2]`**——$o_1$ 第 1 步比值冲到 `1.30` 后被拉回 `1.20`，$o_3$ 第 1 步跌到 `0.70` 后被拉回 `0.80`，避免参数步子迈太大训崩。
- **第 3 帧（句长平均 $\frac{1}{|o_i|}$ 与 KL 惩罚）**：解释为什么图片最底下的 GRPO 原文多出 $\frac{1}{|o_i|}$（防止 3 个词的啰嗦回答比 2 个词占更大权重）和 $-\beta \text{KL}[\pi_\theta \| \pi_{\text{ref}}]$（拉住模型不偏离初始语言能力）。
- **第 4 帧（优化方向）**：总结截图里 **PPO 写 `Loss`（带负号 $\to$ 梯度下降）** 与 **GRPO 写 `J`（无负号 $\to$ 梯度上升）** 的对应关系。

本轮生成的交互图：

- [ppo_vs_grpo_vivid_animation](widgets/13_ppo_vs_grpo_vivid_animation.html)

## 第 20 轮 · 提问 · 2026-12-31 09:58:44

= 2 词对 ，你举例子分析前经过大脑了没

![msg38_1_d613ec85.png](attachments/msg38_1_d613ec85.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 09:58:44 → 2026-12-31 10:00:18

你说得对，是我刚才图省事把一整句硬说成 `2词` 了——`"先算 3×4=12"` 和 `"再加2得 14"` 在大模型里根本不是 2 个词，而是十来个 token，这么写确实非常不严谨、容易把人看迷糊。

上面这一版已经改成**实打实的 1 格 = 1 个 token**（一个数字或一个运算符各占 1 个时间步 $t$）：

- **输入提示词 $q$**：`2 + 3 × 4 =`
- **4 条真实的续写 token 序列**（模型一个词元一个词元往外吐）：
  - $o_1$（5 个 token，对）：`[2]` `[+]` `[12]` `[=]` `[14]`
  - $o_2$（6 个 token，对）：`[2]` `[+]` `[12]` `[=]` `[14]` `[。]`（比 $o_1$ 多了个句号）
  - $o_3$（5 个 token，错）：`[5]` `[×]` `[4]` `[=]` `[20]`
  - $o_4$（6 个 token，错）：`[5]` `[×]` `[4]` `[=]` `[20]` `[。]`

这样改完以后，图里的每一个机制就都严丝合缝了：
1. **PPO 逐 token 算 GAE**：你可以直接看到 $t_1=\text{“2”}$ 刚出口没犯先算加法的错误、Critic 从 `0.50` 涨到 `0.75`，所以 `“2”` 拿到最高优势 `+0.50`；而后面的收尾 `“=”`、`“14”` 只有 `+0.05`；做错的 $t_1=\text{“5”}$ 直接拿 `-0.50`。
2. **GRPO 全句同分 & 句长平均 $\frac{1}{|o_i|}$**：5 个 token 全拿 `+1.00` 或 `-1.00`；并且刚好能看出 $o_1$（5 个 token）和仅多了一个句号的 $o_2$（6 个 token）之间，为什么 GRPO 原文非要除以各自句长 $|o_i|$ 才公平。

本轮生成的交互图：

- [ppo_vs_grpo_real_tokens_anim](widgets/14_ppo_vs_grpo_real_tokens_anim.html)

## 第 21 轮 · 提问 · 2026-12-31 10:14:43

首先这里的图挡住了 其次 P 西塔没有用 Latex，CrticGAE 和无 C 这个你再具体展开画一张新的图 越详细越好讲讲具体怎么算的

![msg40_1_a73a6585.png](attachments/msg40_1_a73a6585.png)

### 回答 · gemini-4-hydrogen · 2026-12-31 10:14:43 → 2026-12-31 10:16:46

为你修复了原图并额外补画了一张专门拆解 **Critic + GAE vs 无 Critic** 的详细手算动图：

---

### 一、第一张主对比图的修复说明
1. **彻底消除文字遮挡**：把顶部栏的标题（如 `o₁ (5 tokens)`）和估值/归一化说明（`Critic V(s)`、`(1.0−0.50)/0.50`）拆成了上下两行，不再左右撞车；也把标题胶囊往右缩并拉宽了框，不再压住左边的标题文字。
2. **全量改回标准数学上下标**：所有原图里的 `P_θ'`、`o₁`、`V(s)`、`J_GRPO`、`βKL[π_θ‖π_ref]` 全部改成了带斜体衬线字体与真实上下标的数学符号。

---

### 二、第二张展开详图：具体手算 **PPO 的 Critic + GAE** 与 **GRPO 的无 Critic**

上面第二张动态图专门把最抽象的“**优势 $A$ 怎么从头算出来**”拆成 **4 帧** 逐步演算（推荐直接点第 1、2 帧看动画轨迹）：

1. **上区 · PPO（Critic 前向估值 $\to$ 计算每步惊喜度 $\delta_t$ $\to$ 从右往左倒推 GAE）**：
   * **前向估值**：Actor 每吐出 1 个词（从 $s_1$ 到 $s_6$），Critic 就给半句话打一次分 $V(s_t)$：`0.50 → 0.75 → 0.75 → 0.95 → 0.95 → 0`。
   * **算每步惊喜度 $\delta_t = r_t + \gamma V(s_{t+1}) - V(s_t)$**：
     * $t_1$ 吐出 `"2"`：$\delta_1 = 0 + 0.75 - 0.50 = \mathbf{+0.25}$（没先算 `2+3`，惊喜！）
     * $t_2$ 吐出 `"+"`：$\delta_2 = 0 + 0.75 - 0.75 = 0.00$
     * $t_3$ 吐出 `"12"`：$\delta_3 = 0 + 0.95 - 0.75 = \mathbf{+0.20}$（算对了 `3×4=12`，惊喜！）
     * $t_4$ 吐出 `"="`：$\delta_4 = 0 + 0.95 - 0.95 = 0.00$
     * $t_5$ 吐出 `"14"`（拿到最终奖赏 $r_5=1$）：$\delta_5 = 1 + 0 - 0.95 = \mathbf{+0.05}$
   * **从右往左倒推 GAE（$A_t = \delta_t + \gamma\lambda A_{t+1}$）**：
     $$A_5 = 0.05 \;\to\; A_4 = 0.05 \;\to\; A_3 = 0.20+0.05 = \mathbf{0.25} \;\to\; A_2 = 0.25 \;\to\; A_1 = 0.25+0.25 = \mathbf{+0.50}$$
     这样就精确分出了 `"2"`（+0.50）和 `"12"`（+0.25）的关键贡献，而水字数的 `"="` 只有 `+0.05`。

2. **下区 · GRPO（无 Critic：组内判分 $\to$ 算均值标准差 $\to$ 全句广播）**：
   * **完全不看半句话**，等同组 $G=4$ 条回答都生成完后，只看对错拿到 $\{1.0, 1.0, 0.0, 0.0\}$；
   * **算组内统计量**：$\mu = 0.50$，$\sigma = 0.50$；
   * **直接广播给整句每个 token**：$o_1$ 全部 5 个词统一拿 $\frac{1.0 - 0.50}{0.50} = \mathbf{+1.00}$，$o_3$ 全部 5 个词统一拿 $\frac{0.0 - 0.50}{0.50} = \mathbf{-1.00}$。虽然细粒度不如 PPO，但彻底省掉了一个千亿参数的 Critic 大模型。

本轮生成的交互图：

- [gae_vs_grpo_advantage_detail_anim](widgets/15_gae_vs_grpo_advantage_detail_anim.html)
- [ppo_vs_grpo_fixed_no_overlap](widgets/16_ppo_vs_grpo_fixed_no_overlap.html)

## 第 22 轮 · 提问 · 2026-12-31 10:23:32

0.52 咋来的

![msg42_1_131c3d00.png](attachments/msg42_1_131c3d00.png)

### 回答 · glm-5.3-flash · 2026-12-31 10:23:32 → 2026-12-31 10:24:19

`0.52` 不是算出来的，是**我为了演示“新模型比老模型有偏移”而假设出来的当前概率**。这是两个不同模型对同一个 token 各自给出的概率，要分成两层看：

---

### 一、两个数分别属于谁？

图中写的比值是：

$$\frac{P_{\theta}(\text{“2”} \mid s)}{P_{\theta'}(\text{“2”} \mid s)} = \frac{0.52}{0.40} = 1.30$$

* **分母 $0.40 = P_{\theta'}(\text{“2”})$**：**老模型 $\theta'$**（采样时刻的那个模型）认为“该输出 `“2”`”的概率。这批 4 条回答就是它生成的，所以它的概率被锁存在缓冲区里。
* **分子 $0.52 = P_{\theta}(\text{“2”})$**：**当前新模型 $\theta$**（已经拿之前批次的数据更新过一两轮）对同一个 token 的概率。

**关键前提**：重要性采样的整个意义就在于“复用旧数据”，所以必须假设 **$\theta$ 已经不等于 $\theta'$** 了。如果两者相同，比值恒为 1，Clip 和重要性权重都无从谈起。`0.52` 就是我给“更新过的 $\theta$”指定的一个比 `0.40` 略高、又没高到离谱的合理数值。

---

### 二、`0.52` 具体可以怎么“算”出来？（真实机制）

在真实大模型里，这个数来自一次**前向传播**：

1. 把当前前缀 $s = \text{“}2 + 3 \times 4 =\text{”}$ 喂进**当前参数 $\theta$** 的网络；
2. 网络对词表里每个 token 输出一个 logit，比如（举例）$z_{\text{“2”}} = 2.1$、$z_{\text{“5”}} = 1.4$、$z_{\text{其他}} = \dots$；
3. 做 Softmax：$P_\theta(\text{“2”}) = \dfrac{e^{2.1}}{e^{2.1} + e^{1.4} + \dots} = 0.52$。

老模型 $\theta'$ 当时算出来的是 $0.40$——就差在这**两套网络权重不一样**上：$\theta$ 比 $\theta'$ 多训了几步，`“2”` 的 logit 被之前的正样本推高了一点，于是概率从 `0.40` 涨到 `0.52`；反过来错词 `“5”` 的 logit 被压低，概率从 `0.40` 跌到 `0.28`。这两个方向恰好和优势的正负一致（好词该涨、坏词该跌），所以**比值才会一个 `>1`、一个 `<1`**。

代码里这个数就是这么来的：

```python
logits = model(tokens)                     # 用当前 θ 前向传播
log_p   = log_softmax(logits)              # 得到 log P_θ(a_t | s_t)
with torch.no_grad():
    log_p_old = old_model(tokens)          # 用冻结的 θ' 算 log P_θ'(a_t | s_t)
ratio = torch.exp(log_p - log_p_old)       # = P_θ / P_θ' = 0.52/0.40 = 1.30
```

---

### 三、这个比值拿去干嘛？

它正是下一步（第 2 帧 Clip 裁剪）的输入：

* `“2”`：$r_1 = 0.52/0.40 = 1.30 > 1.2 \implies$ 被 Clip 剪成 `1.20`；
* `“5”`：$r_3 = 0.28/0.40 = 0.70 < 0.8 \implies$ 被 Clip 抬到 `0.80`。

所以 `0.52` 和 `0.28` 这对数字本身没有推导来源，它们是**例子中假设的“新模型当前概率”**；真正有明确来源的是**比值 1.30 / 0.70 由两套参数各自的 Softmax 输出相除**这一机制。如果你想让例子完全自洽，也可以反过来设定：先随便给 $\theta'$ 的 logits，再给 $\theta$ 的 logits 略作偏移，两者的 Softmax 输出自然就是 0.40 和 0.52。

## 第 23 轮 · 提问 · 2026-12-31 15:36:41

给我画动图演示一下 SFT 的流程

![msg44_1_5798fbeb.png](attachments/msg44_1_5798fbeb.png)

### 回答 · glm-5.3-flash · 2026-12-31 15:36:41 → 2026-12-31 15:38:21 · aborted
