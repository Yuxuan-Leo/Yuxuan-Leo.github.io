# PPO 符号含义

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`a7bb5930-da88-4133-ad5e-d1a28f6f852f`  
> 导出时间：2026-12-28 20:15:05（北京时间）  
> 最后更新：2026-12-28 20:06:48（北京时间）  
> 6 轮提问、7 次回答、2 个交互图、4 个附件

---

## 第 1 轮 · 提问 · 2026-12-28 16:10:14

PPO 这几个符号什么含义

![msg00_1_a9952ed7.png](attachments/msg00_1_a9952ed7.png)

### 回答 · gemini-4-hydrogen · 2026-12-28 16:10:14 → 2026-12-28 16:10:36

这张图展示的是强化学习（包括 PPO 算法）中**用 TD 误差计算多步优势函数（Advantage）**的推导过程，它是图片最下方 **GAE（广义优势估计）** 的前置基础。

下面按符号逐一解释它们的含义：

---

### 1. 基础变量符号
* **$t$**：**时间步（Timestep）**，表示智能体与环境交互的第 $t$ 步。
* **$s_t, s_{t+1}$**：**状态（State）**，分别表示在第 $t$ 步和第 $t+1$ 步时环境所处的状态。
* **$a$**（严谨写法常记为 $a_t$）：**动作（Action）**，表示智能体在状态 $s_t$ 下采取的具体动作。
* **$r_t$**：**即时奖励（Reward）**，表示在状态 $s_t$ 执行动作后，环境立刻反馈给智能体的奖励值。
* **$\gamma$**：**折扣因子（Discount Factor）**，取值通常在 $[0, 1]$ 之间（如 $0.99$）。它决定“未来的奖励在现在看来值多少”——越靠后的奖励权重越小（乘以 $\gamma, \gamma^2, \dots$）。

---

### 2. 网络与函数符号
* **$\theta$**：**神经网络的参数（Parameters）**。
  * 在图中的 $V_\theta$ 和 $A_\theta$ 里，$\theta$ 表示用来近似价值函数的网络参数。（注：有些教程会用 $\theta$ 表示策略网络 Actor 的参数，用 $\phi$ 或 $w$ 表示价值网络 Critic 的参数；这里作者统一用了 $\theta$）。
* **$V_\theta(s_t)$、$V_\theta(s_{t+1})$**：**状态价值函数（State-Value Function）**。
  * 由参数为 $\theta$ 的 Critic 网络输出，用来估计“从状态 $s_t$（或 $s_{t+1}$）出发，按照当前策略一直走下去，未来预期能获得的累计折扣总奖励”。

---

### 3. 核心公式符号
* **$\delta_t^V$**：**TD 误差（Temporal Difference Error，时间差分误差）**，上标 $V$ 表示它是基于价值函数 $V$ 计算的。
  $$\delta_t^V = r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t)$$
  * **直观含义**：**“实际走一步拿到的奖励 $r_t$ + 下一状态的折现估值 $\gamma V_\theta(s_{t+1})$”** 与 **“原本对当前状态的估值 $V_\theta(s_t)$”** 之间的差值。
  * 如果 $\delta_t^V > 0$，说明这一步的实际表现**超出预期**；如果 $< 0$，说明**低于预期**。

* **$A_\theta^1(s_t, a),\ A_\theta^2(s_t, a),\ A_\theta^3(s_t, a)$**：**$1$ 步、$2$ 步、$3$ 步的优势函数估计（Advantage Function）**。
  * ⚠️ **注意**：右上角的 **$1, 2, 3$ 不是次方，而是“向前看几步（$n$-step）”** 的标记。
  * **优势函数 $A(s_t, a)$ 的本质**：衡量在状态 $s_t$ 下采取动作 $a$，**比该状态下的平均水平好多少**（即 $Q(s_t, a) - V(s_t)$）。
  * **为什么会变成 $\delta$ 的累加？** 把公式展开，相邻项的 $V_\theta$ 会正负抵消：
    * **看 1 步** $A_\theta^1$：$r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t) = \delta_t^V$
    * **看 2 步** $A_\theta^2$：$r_t + \gamma r_{t+1} + \gamma^2 V_\theta(s_{t+2}) - V_\theta(s_t) = \delta_t^V + \gamma \delta_{t+1}^V$
    * **看 3 步** $A_\theta^3$：$r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \gamma^3 V_\theta(s_{t+3}) - V_\theta(s_t) = \delta_t^V + \gamma \delta_{t+1}^V + \gamma^2 \delta_{t+2}^V$

---

### 4. 这些符号在 PPO 中起什么作用？
在 PPO 里，我们需要用优势值 $A(s_t, a)$ 来决定怎么更新策略：
* 如果 $A > 0$，说明这个动作比平均水平好，PPO 就会**增大**选它的概率；
* 如果 $A < 0$，说明这个动作比平均水平差，PPO 就会**减小**选它的概率。

至于图里为什么要列出 $A^1, A^2, A^3 \dots$，是因为：
* **步数越少**（如 $A^1$）：方差小，但严重依赖价值网络 $V_\theta$ 的准度（偏差大）。
* **步数越多**（如看到回合结束）：偏差小，但整条轨迹的随机性会导致波动很大（方差大）。

因此图片最下方引出的 **GAE（广义优势估计）**，其实就是把 $A^1, A^2, A^3, \dots$ 用另一个超参数 $\lambda$ 做指数加权平均，从而在“偏差”和“方差”之间取得平衡，得到最终给 PPO 使用的优势估计值：
$$A_t^{\text{GAE}} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}^V$$

## 第 2 轮 · 提问 · 2026-12-28 16:11:04

这些公式怎么来的帮我推导一下

### 回答 · gemini-4-hydrogen · 2026-12-28 16:11:04 → 2026-12-28 16:11:30

这些公式的核心推导思路只有两步：**“用 $n$ 步真实奖励 + 价值估计来近似 $Q$ 值”**，再通过**“裂项相消”**把它们写成 $\delta$ 的求和形式；最后用**“指数加权平均”**合并成 GAE。

下面一步一步带你推出来：

---

### 一、出发点：优势函数的定义

在强化学习中，**优势函数（Advantage Function）**的定义是：
$$A(s_t, a_t) = Q(s_t, a_t) - V(s_t)$$

其中：
* $V(s_t)$：在状态 $s_t$ 下，按当前策略走下去能得到的**平均**预期总回报。
* $Q(s_t, a_t)$：在状态 $s_t$ 下，**先采取动作 $a_t$**，之后再按当前策略走下去的预期总回报，展开就是未来每一步奖励的折现和：
  $$Q(s_t, a_t) = \mathbb{E}\left[ r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \gamma^3 r_{t+3} + \cdots \right]$$

但在实际训练中，我们只有 Critic 网络估计出来的状态价值函数 $V_\theta(s)$，并没有直接的 $Q$ 函数。于是，我们可以**用采样得到的几步真实奖励 $r$，加上之后状态的估值 $V_\theta$** 来近似 $Q(s_t, a_t)$。

“向前看几步再用 $V_\theta$ 截断”，就分别得到了 $A^1, A^2, A^3 \dots$。

---

### 二、推导 $A_\theta^1$ 和 $\delta_t^V$（看 1 步）

如果我们只向前看 **1 步**，用 $r_t + \gamma V_\theta(s_{t+1})$ 来近似 $Q(s_t, a_t)$：
$$\hat{Q}^{(1)}(s_t, a_t) = r_t + \gamma V_\theta(s_{t+1})$$

代入优势函数定义 $A = Q - V$：
$$A_\theta^1(s_t, a_t) = r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t)$$

这一项在强化学习里非常常用，就是 **1 步 TD 误差**，专门给它起个名字记作 $\delta_t^V$：
$$\delta_t^V \triangleq r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t)$$

所以：
$$A_\theta^1(s_t, a_t) = \delta_t^V$$

---

### 三、推导 $A_\theta^2$（看 2 步）：凑项 / 裂项相消

如果我们向前看 **2 步**，用真实奖励 $r_t, r_{t+1}$ 加上第 $t+2$ 步的价值估值来近似 $Q$：
$$A_\theta^2(s_t, a_t) = r_t + \gamma r_{t+1} + \gamma^2 V_\theta(s_{t+2}) - V_\theta(s_t)$$

现在我们**在式子中间“一减一加”一个 $\gamma V_\theta(s_{t+1})$**（等价于加 0，式子不变）：
$$A_\theta^2(s_t, a_t) = r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t) - \gamma V_\theta(s_{t+1}) + \gamma r_{t+1} + \gamma^2 V_\theta(s_{t+2})$$

把前后两部分分别括起来，后半部分提一个公因式 $\gamma$：
$$A_\theta^2(s_t, a_t) = \underbrace{\big[r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t)\big]}_{\delta_t^V} + \gamma \underbrace{\big[r_{t+1} + \gamma V_\theta(s_{t+2}) - V_\theta(s_{t+1})\big]}_{\delta_{t+1}^V}$$

于是就得到了图片里的第二条公式：
$$A_\theta^2(s_t, a_t) = \delta_t^V + \gamma \delta_{t+1}^V$$

---

### 四、推导 $A_\theta^3$ 和任意 $k$ 步 $A_\theta^k$

同理，向前看 **3 步**时，优势函数定义为：
$$A_\theta^3(s_t, a_t) = r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \gamma^3 V_\theta(s_{t+3}) - V_\theta(s_t)$$

反过来验证一下，把 $\delta_t^V + \gamma\delta_{t+1}^V + \gamma^2\delta_{t+2}^V$ 展开，你会发现中间的 $V_\theta$ 全部正负抵消（**望远镜求和 / 裂项相消**）：
$$\begin{aligned}
\delta_t^V + \gamma \delta_{t+1}^V + \gamma^2 \delta_{t+2}^V &= \big(r_t + \cancel{\gamma V_\theta(s_{t+1})} - V_\theta(s_t)\big) \\
&\quad + \big(\gamma r_{t+1} + \cancel{\gamma^2 V_\theta(s_{t+2})} - \cancel{\gamma V_\theta(s_{t+1})}\big) \\
&\quad + \big(\gamma^2 r_{t+2} + \gamma^3 V_\theta(s_{t+3}) - \cancel{\gamma^2 V_\theta(s_{t+2})}\big) \\
&= r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \gamma^3 V_\theta(s_{t+3}) - V_\theta(s_t) \\
&= A_\theta^3(s_t, a_t)
\end{aligned}$$

推广到任意 **$k$ 步**：
$$A_\theta^k(s_t, a_t) = \sum_{l=0}^{k-1} \gamma^l \delta_{t+l}^V = r_t + \gamma r_{t+1} + \dots + \gamma^{k-1} r_{t+k-1} + \gamma^k V_\theta(s_{t+k}) - V_\theta(s_t)$$

---

### 五、延伸：这些式子如何推导出图底部的 GAE？

既然前面已经有了 $A_\theta^1, A_\theta^2, A_\theta^3, \dots$，选哪一个步数 $k$ 最好呢？
* $k$ 小（比如 $A^1$）：方差小，但高度依赖网络 $V_\theta$ 准不准，偏差大；
* $k$ 大（比如看到回合结束）：不怎么依赖 $V_\theta$，偏差小，但累计了很多随机奖励，方差大。

于是 **GAE（Generalized Advantage Estimation）** 的做法是：**我全都要，给不同步数的 $A^k$ 按 $\lambda^{k-1}$ 做指数加权平均**（前面乘以 $1-\lambda$ 是为了让所有权重之和等于 $1$，即 $(1-\lambda)(1+\lambda+\lambda^2+\cdots)=1$）：

$$A_t^{\text{GAE}} = (1-\lambda)\left(A_\theta^1 + \lambda A_\theta^2 + \lambda^2 A_\theta^3 + \lambda^3 A_\theta^4 + \cdots\right)$$

把上面推出来的 $A^1, A^2, A^3 \dots$ 代入并展开：
$$A_t^{\text{GAE}} = (1-\lambda)\Big[ \delta_t^V + \lambda(\delta_t^V + \gamma\delta_{t+1}^V) + \lambda^2(\delta_t^V + \gamma\delta_{t+1}^V + \gamma^2\delta_{t+2}^V) + \cdots \Big]$$

按 $\delta_t^V, \delta_{t+1}^V, \delta_{t+2}^V$ 合并同类项：
$$\begin{aligned}
A_t^{\text{GAE}} &= (1-\lambda)\Big[ \delta_t^V(1 + \lambda + \lambda^2 + \cdots) + \gamma\delta_{t+1}^V(\lambda + \lambda^2 + \lambda^3 + \cdots) + \gamma^2\delta_{t+2}^V(\lambda^2 + \lambda^3 + \cdots) + \cdots \Big]
\end{aligned}$$

利用等比数列求和公式 $1 + \lambda + \lambda^2 + \cdots = \frac{1}{1-\lambda}$（因为 $0 \le \lambda < 1$），括号里的 $(1-\lambda)$ 刚好全部消掉：
$$\begin{aligned}
A_t^{\text{GAE}} &= (1-\lambda)\left[ \delta_t^V \cdot \frac{1}{1-\lambda} + \gamma\delta_{t+1}^V \cdot \frac{\lambda}{1-\lambda} + \gamma^2\delta_{t+2}^V \cdot \frac{\lambda^2}{1-\lambda} + \cdots \right] \\
&= \delta_t^V + (\gamma\lambda)\delta_{t+1}^V + (\gamma\lambda)^2\delta_{t+2}^V + \cdots \\
&= \sum_{l=0}^{\infty} (\gamma\lambda)^l \delta_{t+l}^V
\end{aligned}$$

这就是你在几乎所有 PPO 代码和论文里最终看到的 GAE 公式！其中：
* 当 $\lambda = 0$ 时，退化为 $A_\theta^1 = \delta_t^V$（只看 1 步，低方差、高偏差）；
* 当 $\lambda = 1$ 时，退化为 $A_\theta^\infty = \sum_{l=0}^{\infty}\gamma^l \delta_{t+l}^V = \sum_{l=0}^{\infty}\gamma^l r_{t+l} - V_\theta(s_t)$（蒙特卡洛到底，无偏差、高方差）。

### 回答 · gemini-4-hydrogen · 2026-12-28 16:11:35 → 2026-12-28 16:12:00

这套公式的推导非常巧妙，核心用到了强化学习里的两个概念：**用价值函数 $V$ 近似动作价值 $Q$（自举/Bootstrapping）**，以及数学上的**裂项相消**。

下面一步步带你从最原始的定义推导到图中的公式（以及图底下的 GAE）：

---

### 第一步：从“优势函数”的原始定义出发

优势函数 $A(s_t, a_t)$ 的严格定义是：
$$A(s_t, a_t) = Q(s_t, a_t) - V(s_t)$$
* **$V(s_t)$**：在状态 $s_t$ 下，按当前策略正常走下去的**平均预期总奖励**。
* **$Q(s_t, a_t)$**：在状态 $s_t$ 下，**先强制执行动作 $a_t$**，之后再按当前策略走下去的预期总奖励。

**遇到的问题**：在 PPO 中，Critic 神经网络只拟合了 $V_\theta(s)$，并没有单独再训一个 $Q(s, a)$ 网络。那怎么计算 $Q(s_t, a_t)$ 呢？

---

### 第二步：用“真实奖励 + $V_\theta$ 估值”去近似 $Q(s_t, a_t)$

回忆一下总回报的定义：$Q(s_t, a_t)$ 本质上是未来所有折扣奖励的期望：
$$Q(s_t, a_t) = \mathbb{E}\left[ r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \gamma^3 r_{t+3} + \dots \right]$$

既然我们已经走了一段轨迹（拿到了真实的奖励 $r_t, r_{t+1}, \dots$），我们可以选择**往后看 $k$ 步真实奖励**，再把第 $k$ 步之后的未来统统交给神经网络 $V_\theta$ 来估算：

* **只看 1 步**（用 $V_\theta(s_{t+1})$ 代替后面的所有未来）：
  $$Q^{(1)}(s_t, a_t) \approx r_t + \gamma V_\theta(s_{t+1})$$
* **看 2 步**（用真实 $r_t, r_{t+1}$，再用 $V_\theta(s_{t+2})$ 代替更后面的未来）：
  $$Q^{(2)}(s_t, a_t) \approx r_t + \gamma r_{t+1} + \gamma^2 V_\theta(s_{t+2})$$
* **看 3 步**：
  $$Q^{(3)}(s_t, a_t) \approx r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \gamma^3 V_\theta(s_{t+3})$$

---

### 第三步：代入 $A = Q - V$，用“凑项”推出图里的公式

首先，把 1 步近似代入 $A = Q - V$，直接就得到了 **$\delta_t^V$** 和 **$A_\theta^1$**：

#### 1. 推导 $A_\theta^1(s_t, a)$：
$$A_\theta^1(s_t, a) = Q^{(1)} - V_\theta(s_t) = r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t)$$
我们把这个“1步差值”直接命名为 $\delta_t^V$：
$$\delta_t^V \triangleq r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t)$$
所以：
$$A_\theta^1(s_t, a) = \delta_t^V$$

---

#### 2. 推导 $A_\theta^2(s_t, a)$：
把 2 步近似代入 $A = Q - V$：
$$A_\theta^2(s_t, a) = r_t + \gamma r_{t+1} + \gamma^2 V_\theta(s_{t+2}) - V_\theta(s_t)$$
**关键技巧**：在式子中间**一减一加**一个 $\gamma V_\theta(s_{t+1})$（相当于加上 $0$，等式不变）：
$$A_\theta^2(s_t, a) = \underbrace{\left[ r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t) \right]}_{\delta_t^V} + \gamma \underbrace{\left[ r_{t+1} + \gamma V_\theta(s_{t+2}) - V_\theta(s_{t+1}) \right]}_{\delta_{t+1}^V}$$
你看，括号里刚好凑出了两个 $\delta$！于是得到图中的第二行：
$$A_\theta^2(s_t, a) = \delta_t^V + \gamma \delta_{t+1}^V$$

---

#### 3. 推导 $A_\theta^3(s_t, a)$：
把 3 步近似代入 $A = Q - V$：
$$A_\theta^3(s_t, a) = r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \gamma^3 V_\theta(s_{t+3}) - V_\theta(s_t)$$
同理，我们在里面同时**一减一加** $\gamma V_\theta(s_{t+1})$ 和 $\gamma^2 V_\theta(s_{t+2})$，重新分组：
$$\begin{aligned}
A_\theta^3(s_t, a) &= \left[ r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t) \right] \\
&\quad + \gamma \left[ r_{t+1} + \gamma V_\theta(s_{t+2}) - V_\theta(s_{t+1}) \right] \\
&\quad + \gamma^2 \left[ r_{t+2} + \gamma V_\theta(s_{t+3}) - V_\theta(s_{t+2}) \right] \\
&= \delta_t^V + \gamma \delta_{t+1}^V + \gamma^2 \delta_{t+2}^V
\end{aligned}$$
*(你也可以反过来验证：把 $\delta_t^V + \gamma \delta_{t+1}^V + \gamma^2 \delta_{t+2}^V$ 展开，中间的 $+\gamma V_\theta(s_{t+1})$ 和 $-\gamma V_\theta(s_{t+1})$、$+\gamma^2 V_\theta(s_{t+2})$ 和 $-\gamma^2 V_\theta(s_{t+2})$ 会全部**裂项相消**，只剩下真实奖励和首尾两项。)*

以此类推，看 $k$ 步的优势函数就是：
$$A_\theta^k(s_t, a) = \sum_{l=0}^{k-1} \gamma^l \delta_{t+l}^V$$

---

### 第四步（延伸）：怎么从这组公式推出图底的 GAE？

截图最下面露出了 **Generalized Advantage Estimation (GAE)**。既然已经推到这里，顺便把最后一步也连通：

因为 $A_\theta^1$（看1步）方差小但偏差大，$A_\theta^\infty$（看到结束）偏差小但方差大，GAE 的做法是**把 $A_\theta^1, A_\theta^2, A_\theta^3, \dots$ 全部按权重 $\lambda^{k-1}$ 做指数加权平均**（前面的 $1-\lambda$ 是为了让所有权重之和等于 $1$，因为 $\sum_{k=1}^\infty (1-\lambda)\lambda^{k-1} = 1$）：

$$A_t^{\text{GAE}} = (1 - \lambda)\left( A_\theta^1 + \lambda A_\theta^2 + \lambda^2 A_\theta^3 + \dots \right)$$

把上面推出来的 $\delta$ 表达式代入进去：
$$A_t^{\text{GAE}} = (1 - \lambda)\Big[ \delta_t^V + \lambda(\delta_t^V + \gamma\delta_{t+1}^V) + \lambda^2(\delta_t^V + \gamma\delta_{t+1}^V + \gamma^2\delta_{t+2}^V) + \dots \Big]$$

按 $\delta_t^V, \delta_{t+1}^V, \delta_{t+2}^V \dots$ 合并同类项：
* **$\delta_t^V$ 的系数**：$(1-\lambda)(1 + \lambda + \lambda^2 + \dots) = (1-\lambda) \cdot \frac{1}{1-\lambda} = 1$
* **$\delta_{t+1}^V$ 的系数**：$(1-\lambda)\gamma(\lambda + \lambda^2 + \lambda^3 + \dots) = (1-\lambda)\gamma\lambda(1 + \lambda + \lambda^2 + \dots) = \gamma\lambda$
* **$\delta_{t+2}^V$ 的系数**：$(1-\lambda)\gamma^2(\lambda^2 + \lambda^3 + \dots) = (\gamma\lambda)^2$

最后所有的 $(1-\lambda)$ 全部消掉了，就得到了极其简洁的 **GAE 最终公式**：
$$A_t^{\text{GAE}} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}^V$$

这就是为什么教程里要先列 $\delta_t^V$ 和 $A^1, A^2, A^3$，目的就是为了用它们合出最终的 GAE 公式。

## 第 3 轮 · 提问 · 2026-12-28 16:18:40

乱码了

### 回答 · gemini-4-hydrogen · 2026-12-28 16:18:40 → 2026-12-28 16:19:08

抱歉，刚才的公式格式在当前界面没有正常渲染。下面改用**纯文字 + 基础数学符号**重新给你推导一遍，保证清晰不乱码。

---

### 一、先看起点：优势函数是什么？

优势函数 **A(s_t, a)** 的定义是：

> **A(s_t, a) = Q(s_t, a) - V(s_t)**

* **V(s_t)**：在状态 s_t 下，按当前策略正常走下去的**平均预期总奖励**。
* **Q(s_t, a)**：在状态 s_t 下，**先执行特定动作 a**，之后再走下去的预期总奖励。

**遇到的问题**：PPO 中通常只训练一个估计 V_θ(s) 的价值网络，没有单独训练 Q 网络。所以我们需要用**“实际拿到的奖励 r” + “价值网络 V_θ 对剩余未来的估计”**来近似代替 Q(s_t, a)。

---

### 二、用“向前看 k 步”来近似 Q(s_t, a)

理论上，从第 t 步开始的总奖励是无穷级数：
> r_t + γ·r_(t+1) + γ²·r_(t+2) + γ³·r_(t+3) + ...

我们可以选择只看前面 k 步的真实奖励，后面的未来交给神经网络 V_θ 去估算：

* **只看 1 步**：Q¹ ≈ r_t + γ·V_θ(s_(t+1))
* **向前看 2 步**：Q² ≈ r_t + γ·r_(t+1) + γ²·V_θ(s_(t+2))
* **向前看 3 步**：Q³ ≈ r_t + γ·r_(t+1) + γ²·r_(t+2) + γ³·V_θ(s_(t+3))

*(注意：这里右上角的 1、2、3 表示“向前看几步”，不是次方。)*

---

### 三、代入 A = Q - V，推导出图中的公式

#### 1. 推导图中的第 1、2 行：δ_t^V 和 A_θ¹

把“看 1 步”的 Q¹ 代入 A = Q - V：

> A_θ¹(s_t, a) = Q¹ - V_θ(s_t) = **r_t + γ·V_θ(s_(t+1)) - V_θ(s_t)**

我们直接给这个“1 步差值”起个名字叫 **δ_t^V**（即 TD 误差）：

> **δ_t^V = r_t + γ·V_θ(s_(t+1)) - V_θ(s_t)**

所以图中的第二行就是：

> **A_θ¹(s_t, a) = δ_t^V**

---

#### 2. 推导图中的第 3 行：A_θ²

把“看 2 步”的 Q² 代入 A = Q - V：

> A_θ²(s_t, a) = r_t + γ·r_(t+1) + γ²·V_θ(s_(t+2)) - V_θ(s_t)

**核心技巧**：在式子中间**同时加上和减去**一个 `γ·V_θ(s_(t+1))`（等于加了个 0，值不变），然后重新分组：

> A_θ²(s_t, a)
> = [ r_t + γ·V_θ(s_(t+1)) - V_θ(s_t) ] + [ γ·r_(t+1) + γ²·V_θ(s_(t+2)) - γ·V_θ(s_(t+1)) ]

把后一个中括号里的公因式 `γ` 提出来：

> = [ r_t + γ·V_θ(s_(t+1)) - V_θ(s_t) ] + γ · [ r_(t+1) + γ·V_θ(s_(t+2)) - V_θ(s_(t+1)) ]

观察两个中括号：
* 左边括号正好就是 **δ_t^V**
* 右边括号正好就是下一时刻的 **δ_(t+1)^V**

于是得到图中的第三行：

> **A_θ²(s_t, a) = δ_t^V + γ·δ_(t+1)^V**

---

#### 3. 推导图中的第 4 行：A_θ³

把“看 3 步”的 Q³ 代入 A = Q - V：

> A_θ³(s_t, a) = r_t + γ·r_(t+1) + γ²·r_(t+2) + γ³·V_θ(s_(t+3)) - V_θ(s_t)

用同样的方法，在中间同时一加一减 `γ·V_θ(s_(t+1))` 和 `γ²·V_θ(s_(t+2))`，拆分重组为三组：

* 第 1 组：`r_t + γ·V_θ(s_(t+1)) - V_θ(s_t)`  =  **δ_t^V**
* 第 2 组：`γ · [ r_(t+1) + γ·V_θ(s_(t+2)) - V_θ(s_(t+1)) ]`  =  **γ · δ_(t+1)^V**
* 第 3 组：`γ² · [ r_(t+2) + γ·V_θ(s_(t+3)) - V_θ(s_(t+2)) ]`  =  **γ² · δ_(t+2)^V**

加起来就是图中的第四行：

> **A_θ³(s_t, a) = δ_t^V + γ·δ_(t+1)^V + γ²·δ_(t+2)^V**

*(你也可以反过来验证：把这三组展开相加，中间的 `V_θ(s_(t+1))` 和 `V_θ(s_(t+2))` 会正负抵消——即数学上的“裂项相消”，最后只剩真实奖励和首尾两项。)*

---

### 四、延伸：如何从它们推导出图片底下的 GAE？

为什么要列 A¹、A²、A³……这么多式子？
* **步数少（如 A¹）**：波动小（方差小），但太依赖 V_θ 猜得准不准（偏差大）。
* **步数多**：用的是真实奖励（偏差小），但整条轨迹的随机波动很大（方差大）。

**GAE（广义优势估计）** 的思路是：把 A¹、A²、A³……全部按权重 **λ**(0到1之间) 做指数加权平均：

> A_GAE = (1 - λ) · ( A_θ¹ + λ·A_θ² + λ²·A_θ³ + ... )
*(前面的 1 - λ 是归一化系数，因为 1 + λ + λ² + ... = 1 / (1 - λ)，乘上去保证所有权重加起来正好等于 1。)*

把上面推导出的 δ 表达式代进去：

> A_GAE = (1 - λ) · [ δ_t^V + λ·(δ_t^V + γ·δ_(t+1)^V) + λ²·(δ_t^V + γ·δ_(t+1)^V + γ²·δ_(t+2)^V) + ... ]

按每一项 δ 合并同类项（利用等比数列求和公式 `1 + λ + λ² + ... = 1 / (1 - λ)`）：
* **δ_t^V** 的系数：(1 - λ) · (1 + λ + λ² + ...) = **1**
* **δ_(t+1)^V** 的系数：(1 - λ) · γ · (λ + λ² + λ³ + ...) = (1 - λ) · γλ · (1 + λ + λ² + ...) = **γλ**
* **δ_(t+2)^V** 的系数：(1 - λ) · γ² · (λ² + λ³ + ...) = **(γλ)²**

所有的 `(1 - λ)` 全部约掉，最终得到极其简洁的 GAE 最终公式：

> **A_GAE = δ_t^V + (γλ)·δ_(t+1)^V + (γλ)²·δ_(t+2)^V + (γλ)³·δ_(t+3)^V + ...**

## 第 4 轮 · 提问 · 2026-12-28 16:23:43

讲讲咋来的

![msg07_1_66815fca.png](attachments/msg07_1_66815fca.png)

### 回答 · gemini-4-hydrogen · 2026-12-28 16:23:43 → 2026-12-28 16:24:25

这张图把前面推出来的 **GAE** 和**神经网络的实际训练**接在一起了（目前展示的是标准 **Actor-Critic / A2C** 的完整框架，也是 PPO 的直接前身）。

先看图里新出现的两大块：**左边第 3 行的策略梯度公式**，以及**右边红色节点和它的 Label 公式**。下面一步步讲清楚它们是怎么来的。

---

### 一、先看一眼整体网络结构（为什么都叫 θ？）

你看底下的图：
* 输入是马里奥的游戏画面（状态 **s**）。
* 经过中间蓝色的共享网络层提取特征后，分出了**两个输出头**：
  1. **蓝色输出头（Actor，策略网络）**：经过 softmax 输出每个动作的概率，比如 left(0.2)、up(0.1)、right(0.7)，这就是公式里的 **P_θ(a|s)**。
  2. **红色神经元（Critic，价值网络）**：输出一个单独的数值，用来给当前画面打分（预测未来总奖励），这就是前面公式里的 **V_θ(s)**。

因为蓝色和红色共享了前面同一套网络参数，所以作者把它们的参数下标统一写成 **θ**。

---

### 二、左边第 3 行公式是怎么来的？（策略梯度）

公式长这样：
> **(1/N) · Σ(n=1 到 N) Σ(t=1 到 T_n) A_θ^GAE(s_n^t, a_n^t) · ∇log P_θ(a_n^t | s_n^t)**

*(注：图里下标 `n` 表示第 n 局游戏，`N` 是总共玩了多少局，`T_n` 是第 n 局一共走了多少步，上标 `t` 是第几步。)*

这个公式的核心目的是：**用梯度上升（最大化奖励）来更新网络参数 θ，让好动作的概率变大。** 它的推导只需要 4 步：

#### 第 1 步：定义优化目标
设一局游戏的完整轨迹叫 **τ**（包含从头到尾所有的状态和动作），这局游戏拿到的总奖励叫 **R(τ)**。
我们希望**平均总奖励（期望）J(θ)** 越大越好：

> J(θ) = E[ R(τ) ] = Σ_τ P_θ(τ) · R(τ)
*(意思是：把每条可能走出的轨迹的概率，乘以这条轨迹的总奖励，全部加起来。)*

#### 第 2 步：对参数 θ 求导（核心技巧：Log-Derivative Trick）
为了最大化 J(θ)，我们要对 θ 求梯度 **∇J(θ)**：

> ∇J(θ) = Σ_τ ∇P_θ(τ) · R(τ)

**卡壳的地方**：环境是随机的，我们根本没法把所有可能的轨迹 τ 全算一遍（算不出那个 Σ_τ），只能玩几局游戏采样求平均。但采样求平均的前提是式子得写成 `Σ P_θ(τ) · (某个东西)` 的期望形式，现在前面是 `∇P_θ(τ)` 而不是 `P_θ(τ)`，没法采样！

**数学魔法**：回忆微积分里的对数求导公式 `∇log f(x) = ∇f(x) / f(x)`，两边同乘 `f(x)` 就得到：

> **∇P_θ(τ) = P_θ(τ) · ∇log P_θ(τ)**

把它代回梯度公式里：

> ∇J(θ) = Σ_τ P_θ(τ) · R(τ) · ∇log P_θ(τ) = **E[ R(τ) · ∇log P_θ(τ) ]**

你看，通过这个技巧，梯度成功变回了“期望 E[...]”的形式，这意味着我们可以**多玩几局游戏取平均值**来近似它！

#### 第 3 步：把整局轨迹拆成每一步
一局游戏的概率 `P_θ(τ)`，等于第 1 步动作概率 × 第 1 步环境跳转概率 × 第 2 步动作概率 × ……
取 **log** 之后，**连乘变成了连加**：

> log P_θ(τ) = Σ(t=1 到 T) log P_θ(a_t | s_t) + Σ log(环境跳转概率)

因为“环境跳转概率”是由游戏引擎决定的，跟我们的神经网络参数 **θ** 无关，对 θ 求导直接变成 **0** 消掉了！所以只剩下动作概率这一项：

> **∇log P_θ(τ) = Σ(t=1 到 T) ∇log P_θ(a_t | s_t)**

#### 第 4 步：采样求平均 + 把总奖励 R 换成优势 A_GAE
1. **变成有限局平均**：既然不能算无穷期望，那就让马里奥实际玩 **N 局游戏**（第 n 局有 T_n 步），求和再除以 N，就出现了公式最前面的 **`(1/N) · Σ(n=1 到 N) Σ(t=1 到 T_n)`**。
2. **把 R 换成 A_θ^GAE**：如果直接用整局总奖励 R，就算马里奥走了一步臭棋，只要这局最后赢了（R > 0），那步臭棋的概率也会被错误地提高。换成 **A_θ^GAE** 后：
   * 如果这一步比平均水平**好**（A_GAE > 0），梯度更新方向就是 `+∇log P_θ`，**提高**这个动作的概率；
   * 如果这一步比平均水平**差**（A_GAE < 0），梯度方向反过来，**降低**这个动作的概率。

这就完整得到了图里第 3 行的梯度公式！

---

### 三、右边红点 & Label 公式是怎么来的？（训练价值网络 V_θ）

再看图右边的红色公式：
> **Label = Σ(t'=t 到 T_n) γ^(t'-t) · r_(t')^n**

#### 1. 为什么要训这个红点？
前面计算 `δ_t^V` 和 `A_θ^GAE` 时，都用到了 `V_θ(s_t)` 和 `V_θ(s_(t+1))`。
但刚初始化的神经网络根本不知道“当前马里奥这个画面值多少分”，所以必须专门训一个输出头（就是那个红点）来精准预测每个画面的价值 `V_θ(s)`。

#### 2. 怎么训？—— 用真实折扣回报当“标准答案（Label）”
训练 `V_θ(s)` 本质上是一个**监督学习（回归问题）**：让网络猜的值 `V_θ(s_n^t)` 尽量靠近真实值 `Label`（损失函数就是两者的均方误差 `(V_θ(s_n^t) - Label)²`）。

那么第 n 局、第 t 步画面真实的价值（Label）是多少呢？
答案很简单：**直接看第 n 局游戏里，从第 t 步开始，一直到游戏结束（第 T_n 步），马里奥实际一共拿到了多少折扣奖励！**

把公式 `Σ(t'=t 到 T_n) γ^(t'-t) · r_(t')^n` 展开看看就秒懂了：
* 当 `t' = t` 时：`γ^0 · r_t^n` = **r_t^n**（当前这一步拿到的奖励）
* 当 `t' = t+1` 时：`γ^1 · r_(t+1)^n` = **γ · r_(t+1)^n**（下一步奖励打个折）
* 当 `t' = t+2` 时：`γ^2 · r_(t+2)^n` = **γ² · r_(t+2)^n**（下两步奖励打两次折）
* ……一直加到第 `T_n` 步游戏结束为止。

这一串真实加出来的总和，就是监督学习里用来教红点 `V_θ(s)` 学会打分的标准答案 **Label**（在强化学习里常记为回报 **G_t**）。

---

### 四、总结：这一页 PPT 的完整运行流程

1. **玩游戏收集数据**：让马里奥跑完 N 局游戏，记录下每一步的画面 s、动作 a、奖励 r。
2. **算红点的 Label，训 Critic**：用右边红色公式算出每一步往后实际的折扣总奖励作为 Label，训练红点 `V_θ(s)` 学会正确估计局面分。
3. **算 δ 和 A_GAE**：把红点算出来的局面分代入最上面两个公式，求出每一步动作到底比平均水平好多少（`A_θ^GAE`）。
4. **更新蓝色策略头（Actor）**：把 `A_θ^GAE` 代入第 3 行策略梯度公式，沿着梯度方向更新参数 θ，让高优势动作的概率（比如 right）越来越大。

*(注：这一页讲到这里其实是经典的 **A2C 算法**；视频再往后讲，为了解决“策略梯度更新步子迈太大容易训崩”的问题，就会把第 3 行里的 `∇log P_θ` 改造成带新旧策略比值和 `clip` 裁剪的损失函数，那一步就是 **PPO** 了。)*

## 第 5 轮 · 提问 · 2026-12-28 16:24:51

Latex排版谢谢

### 回答 · gemini-4-hydrogen · 2026-12-28 16:24:51 → 2026-12-28 16:26:05

好的，下面用标准的 LaTeX 公式重新为你排版这一页的推导过程（避免复杂换行宏，确保正常显示）：

---

### 一、先看整体网络结构（为什么都用 $\theta$）

看图底部的神经网络结构：
* 输入是马里奥的游戏画面（状态 $s$）。
* 经过中间蓝色共享网络层提取特征后，分出**两个输出头**：
  1. **蓝色输出头（Actor，策略网络）**：经过 $\mathrm{softmax}$ 输出各个动作的概率，例如 $\mathrm{left}(0.2)$、$\mathrm{up}(0.1)$、$\mathrm{right}(0.7)$，对应公式中的 $P_\theta(a \mid s)$。
  2. **红色神经元（Critic，价值网络）**：输出一个标量数值，用于评估当前画面的预期未来总奖励，对应公式中的 $V_\theta(s)$。

因为两个输出头共享前面的特征提取网络，所以作者将网络参数统一记为 $\theta$。

---

### 二、左边第 3 行公式是怎么来的？（策略梯度）

图中的策略梯度公式为：

$$
\frac{1}{N} \sum_{n=1}^{N} \sum_{t=1}^{T_n} A_\theta^{\mathrm{GAE}}(s_n^t, a_n^t) \nabla \log P_\theta(a_n^t \mid s_n^t)
$$

其中 $n$ 表示第 $n$ 局游戏（共玩 $N$ 局），$T_n$ 表示第 $n$ 局的总步数，$t$ 表示时间步。它的推导分为 4 步：

#### 第 1 步：定义优化目标
设一局游戏的完整轨迹为 $\tau$，该轨迹获得的总奖励为 $R(\tau)$。我们的目标是最大化预期总奖励 $J(\theta)$：

$$
J(\theta) = \mathbb{E}_{\tau \sim P_\theta}[R(\tau)] = \sum_{\tau} P_\theta(\tau) R(\tau)
$$

#### 第 2 步：对 $\theta$ 求导（对数求导技巧）
为了用梯度上升最大化 $J(\theta)$，对 $\theta$ 求梯度：

$$
\nabla J(\theta) = \sum_{\tau} \nabla P_\theta(\tau) R(\tau)
$$

由于无法穷举所有可能的轨迹 $\tau$，必须把式子改写成**期望 $\mathbb{E}[\cdot]$** 的形式才能通过采样来近似。利用微积分恒等式 $\nabla \log f(x) = \frac{\nabla f(x)}{f(x)}$，即：

$$
\nabla P_\theta(\tau) = P_\theta(\tau) \nabla \log P_\theta(\tau)
$$

代入梯度公式中，得到：

$$
\nabla J(\theta) = \sum_{\tau} P_\theta(\tau) R(\tau) \nabla \log P_\theta(\tau) = \mathbb{E}_{\tau \sim P_\theta}\left[ R(\tau) \nabla \log P_\theta(\tau) \right]
$$

#### 第 3 步：将整条轨迹展开为每一步
轨迹概率 $P_\theta(\tau)$ 是每一步动作概率与环境状态转移概率的连乘；取对数 $\log$ 后，连乘变成连加。由于**环境状态转移概率与策略参数 $\theta$ 无关**，对 $\theta$ 求导后直接为 $0$，于是只剩下动作概率项：

$$
\nabla \log P_\theta(\tau) = \sum_{t=1}^{T} \nabla \log P_\theta(a_t \mid s_t)
$$

#### 第 4 步：采样平均，并将 $R(\tau)$ 替换为优势 $A_\theta^{\mathrm{GAE}}$
1. **用采样代替期望**：实际让智能体玩 $N$ 局游戏（第 $n$ 局有 $T_n$ 步），求平均即可得到 $\frac{1}{N}\sum_{n=1}^{N}\sum_{t=1}^{T_n}$。
2. **替换为优势估计 $A_\theta^{\mathrm{GAE}}$**：如果直接用整局总奖励 $R(\tau)$，即使某一步走得不好，只要整局赢了也会被错误奖励。换成 $A_\theta^{\mathrm{GAE}}(s_n^t, a_n^t)$ 后：
   * 若 $A_\theta^{\mathrm{GAE}} > 0$（动作优于平均水平），梯度方向会**增大**该动作概率；
   * 若 $A_\theta^{\mathrm{GAE}} < 0$（动作差于平均水平），梯度方向会**减小**该动作概率。

最终就得到了图中的公式：

$$
\nabla J(\theta) \approx \frac{1}{N} \sum_{n=1}^{N} \sum_{t=1}^{T_n} A_\theta^{\mathrm{GAE}}(s_n^t, a_n^t) \nabla \log P_\theta(a_n^t \mid s_n^t)
$$

---

### 三、右边红点与 $\mathrm{Label}$ 公式是怎么来的？（训练价值网络）

图中右侧的红色公式为：

$$
\mathrm{Label} = \sum_{t'=t}^{T_n} \gamma^{t'-t} r_{t'}^n
$$

#### 1. 为什么要计算这个 $\mathrm{Label}$？
在计算 TD 误差 $\delta_t^V = r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t)$ 和优势 $A_\theta^{\mathrm{GAE}}$ 时，都需要价值网络 $V_\theta(s)$ 给状态打分。因此必须训练这个红色节点，让它尽量准确地预测每个状态的未来累计奖励。

#### 2. $\mathrm{Label}$ 的含义与训练方式
训练 $V_\theta(s)$ 本质上是一个**有监督回归任务**。对于第 $n$ 局、第 $t$ 步的状态 $s_n^t$，它最直接的“标准答案（$\mathrm{Label}$）”就是**从第 $t$ 步开始直到本局结束（第 $T_n$ 步），实际获得的折扣奖励总和**：

$$
\mathrm{Label} = r_t^n + \gamma r_{t+1}^n + \gamma^2 r_{t+2}^n + \dots + \gamma^{T_n - t} r_{T_n}^n
$$

训练时，只需最小化网络预测值 $V_\theta(s_n^t)$ 与真实回报 $\mathrm{Label}$ 之间的均方误差（MSE）：

$$
\mathcal{L}_V(\theta) = \frac{1}{N} \sum_{n=1}^{N} \sum_{t=1}^{T_n} \left( V_\theta(s_n^t) - \mathrm{Label} \right)^2
$$

---

### 四、整页流程串联

1. **交互采样**：运行策略玩 $N$ 局游戏，收集每一步的 $(s_n^t, a_n^t, r_t^n)$。
2. **训练 Critic（红点）**：用右边公式算出每一步的 $\mathrm{Label}$，通过 MSE 损失更新 $V_\theta(s)$。
3. **计算优势值**：利用 $V_\theta(s)$ 算出每一步的 $\delta_t^V$，再进一步算出 $A_\theta^{\mathrm{GAE}}(s_n^t, a_n^t)$。
4. **更新 Actor（蓝色策略头）**：将 $A_\theta^{\mathrm{GAE}}$ 代入左边第 3 行策略梯度公式更新参数 $\theta$，提高高优势动作的概率。

*(注：这一页推导完的是 **A2C（Advantage Actor-Critic）** 框架；后续加上新旧策略概率比值与 $\mathrm{clip}$ 截断，就是完整的 **PPO** 算法。如果你需要直接可编译的 `.tex` 源码文件，告诉我一声我再发你。)*

## 第 6 轮 · 提问 · 2026-12-28 20:06:48

根据文稿画图：## 1. 强化学习的基础概念：以超级玛丽为例

**环境（Environment）**：运行中的超级玛丽，既包括你看到的游戏画面，也包括你看不到的游戏后台程序。它负责产生画面、根据你的动作切换画面、生成敌人和奖励、决定游戏是否结束等等。我们不了解 Environment 的实现细节，只能通过它设计的规则与它交互。

**智能体（Agent）**：它观察环境，并根据自己的策略做出动作，争取尽可能多的游戏得分。人玩的时候，这个策略由你给出；强化学习就是让程序自己学出一个策略，尽可能多地获得环境给的奖励。

**状态（State）与观测（Observation）**：State 是游戏当前的状态，Agent 根据当前状态做决策。Observation 是 State 的一部分：有的游戏里 Agent 的视野不是全视野，只能看到整个状态的一部分。在超级玛丽里，可以近似认为 State 等于 Observation，后面统一用 State。

**动作（Action）与动作空间（Action Space）**：Action 就是 Agent 做出的动作。在超级玛丽里，Agent 根据当前 State 和策略决定做什么动作；动作有向左、向右、跳跃（对应按键 up），所以动作空间是 `{left, right, up}`。

**奖励（Reward）**：Agent 做出动作后，环境给它奖励或惩罚。例如吃到金币给 10 分，吃到蘑菇给 20 分，被怪物打死得 −100 分，通关得 100 分。reward 的值可以参考游戏里的实际计分，也可以完全由你自己定义。最终 Agent 会尽可能让得到的 reward 之和最大。reward 定义的好坏，很大程度上会影响模型训练。

**策略（Policy）**：策略函数 π 的输入是 State，输出是 Action 的概率分布。比如给定状态 s_t，策略给出向左的概率 0.1、跳跃 0.2、向右 0.7。在强化学习训练和推理时，一般并不直接执行概率最大的动作，而是按概率分布采样动作。原因有两点：第一，训练时要让模型探索各种动作的可能性，才能学到更好的策略；第二，推理时保持输出多样性也很有价值——玩剪刀石头布不能每次都出同一种拳，大模型聊天时同一个问题每次回答得一模一样也有些无趣。（不过，下棋、解数学题这类追求最优解的任务，推理时通常取概率最大的动作。）

**轨迹（Trajectory）**：一般记作 τ，表示一连串状态和动作的序列，也被叫作 episode 或 rollout。游戏初始状态是 s₀，Agent 做出动作 a₀，状态切换到 s₁，然后做出 a₁，依此类推，直到游戏结束。下一个状态 s_{t+1} 与上一个状态 s_t 和动作 a_t 有关。状态转移有两种：一种是确定性的，给定 s_t 和 a_t 就唯一得到 s_{t+1}——比如大语言模型生成时，状态是已生成的 token 序列，当前动作是生成下一个 token，生成后序列加上新 token，就成为下一个状态；另一种是不确定的，比如开宝箱，宝箱里的宝物是随机的。

**回报（Return）**：从当前时刻到游戏结束的 reward 累积和。Return 很重要：在每一个状态 s_t，Agent 不应追求当前这一步的 reward 最大，而应追求 Return 最大，也就是要有长远考虑。

![msg11_1_4c7cd9be.png](attachments/msg11_1_4c7cd9be.png)

![msg11_2_12ac0b2f.png](attachments/msg11_2_12ac0b2f.png)

### 回答 · gemini-4-hydrogen · 2026-12-28 20:06:48 → 2026-12-28 20:09:07

已根据你的文稿和截图绘制了两张配图，分别展示**核心概念交互闭环**与**轨迹和回报的时序关系**：

1. **第一张图（智能体与环境交互架构）**
   * **Environment（环境）**：即运行中的超级玛丽，负责切换游戏画面、生成敌人与奖励、判定游戏是否结束，并向外提供 **State / Observation**（在超级玛丽中两者可近似等同）以及 **Reward**。
   * **Agent（智能体）**：接收画面与奖励后，通过内部的 **策略函数 $\pi$** 计算动作空间 `{left, up, right}` 的概率分布，再通过**按概率采样**（兼顾训练探索与输出多样性）输出具体 **Action** 作用于环境。

2. **第二张图（轨迹 Trajectory 与回报 Return）**
   * **轨迹 $\tau$**：记录从初始状态 $s_0$ 出发，经采样动作 $a_0$ 转移到 $s_1$，直至游戏结束的完整交互序列（episode / rollout）。
   * **状态转移方式**：分为**确定性转移**（如大模型逐个生成 token，给定状态与动作即可唯一确定下一状态）与**随机性转移**（如开宝箱或随机刷怪，下一状态服从概率分布）。
   * **回报 Return**：是从当前时刻直到游戏结束的所有 Reward 累积和，提醒智能体不能只看眼前一步得分，而要追求长期累计回报最大化。

本轮生成的交互图：

- [rl_mario_interaction](widgets/01_rl_mario_interaction.html)
- [rl_trajectory_and_return](widgets/02_rl_trajectory_and_return.html)
