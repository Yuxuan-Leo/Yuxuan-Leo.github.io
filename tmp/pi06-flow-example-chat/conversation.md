# 细化 pi0.6 流程举例

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`7f8491df-a74c-46de-a2d5-4c86e68b3b68`  
> 导出时间：2026-12-27 12:58:05（北京时间）  
> 最后更新：2026-12-27 12:53:16（北京时间）  
> 24 轮提问、25 次回答、20 个交互图、17 个附件

---

## 第 1 轮 · 提问 · 2026-12-27 10:09:44

https://yuxuan-leo.github.io/tmp/chat-archive/#/u/ruochen-zhao/c/latex-layout-chat/r/27 这个是别人之前的聊天记录，pi0.6这个具体流程 我还不是很满意：不够举例 不够细节

![msg00_1_d8643cb6.png](attachments/msg00_1_d8643cb6.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 10:09:44 → 2026-12-27 10:11:34

我理解你的不满——之前那张图确实偏“概念海报”，只写了“取好样本 / 算流匹配 Loss / 红叉阻断梯度”，但既没有把 **输入张量的具体长相** 摆出来，也没有把 **一个真实样本带着具体数字在模型里怎么算、Loss 算出来是多少、为什么不删差样本以及 30% 无条件丢弃到底怎么用** 跑通一遍。

下面先通过一个可交互的**带具体数值的 5 步重训沙盘**，把“好样本 ($I_t=1$) / 差样本 ($I_t=0$) / 30% 无条件丢弃”三种情况的**输入（Input）→ 中间计算（Process）→ 输出（Output）**逐层拆开；接着补上模型序列位置和梯度流向的细节剖析。

---

### 一、以“做咖啡第 722 帧”为例，完整跑通第 5 步的 5 个微操

假设我们正在对“做意式浓缩咖啡（`make espresso`）”任务做离线重训（真机已停机，670M 裁判 $V$ 已在第 4 步给所有录像帧打完标签并退场）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。现在从离线池里抽出两条对比鲜明的训练样本（机器人双臂各 6 自由度 + 夹爪 = 14 维，控制频率 50 Hz，每次预测未来 $H=50$ 步即 1 秒的动作块）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

#### 1. 从样本池抽出带标签的四元组 $(\mathbf{o}_t, \ell, I_t, \mathbf{a}_{t:t+H})$
* **好样本 A（$t=722$，快稳推进）**：
  * $\mathbf{o}_{722}$：底座+左右腕 3 张 $224\times 224\times 3$ 相机图 + 14 维当前关节位置 $\mathbf{q}_{722} = [0.18, -0.62, \dots, 0.90]$。
  * $\ell$：`"make espresso"`。
  * $I_{722} = 1$：第 4 步算出 $A_{722} = +0.230 > \varepsilon_\ell(0.020)$（或是人类专家接管救场的片段，系统强制置 $I_t=1$），因此带上文本条件串 `"Advantage: positive"` [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
  * $\mathbf{a}_{722:772}$：真实的 $50 \times 14$ 维动作块，假设第 1 步前两个关节增量为 $[+0.080, -0.120, \dots]$。
* **差样本 B（$t=510$，原地磨蹭）**：
  * 几乎相同的机器面前画面 $\mathbf{o}_{510}$，但机械臂在接下来 1 秒内原地犹豫抖动，第 1 步增量为 $[+0.010, +0.020, \dots]$。
  * 第 4 步算出 $A_{510} = -0.130 \le \varepsilon_\ell$，于是贴上 `"Advantage: negative"`（$I_{510}=0$）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* **30% 概率的无条件分支（对应论文 Eq. 3）**：
  * 训练时对同一批数据以一定概率**随机丢弃 $I_t$ 标签**（不输入 `"Advantage: ..."`），只保留 $(\mathbf{o}_t, \ell, \mathbf{a}_{t:t+H})$，用来同时训练无条件平均策略 $\pi_\theta(\mathbf{a}_t \mid \mathbf{o}_t, \ell)$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

#### 2. 4B 大脑 VLM 前向推理：为什么“先规划 $\hat{\ell}$，再插条件拨片 $I_t$”？

4B 的 Gemma 3 VLM 并不是一口气乱读所有输入，而是严格按下面这张序列顺序处理（论文 §V-A、§V-B）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

1. **看现场与任务 $\mathbf{o}_t, \ell$**：编码 3 路图像和关节状态，读懂 `"make espresso"`。
2. **预测子任务文本 $\hat{\ell}$**：先自回归吐出当前阶段要干嘛，比如 `"pick up the coffee cup"`（移杯到萃取口）。
3. **在 $\hat{\ell}$ 之后插入优势开关 $I_t$**：把 `"Advantage: positive"`（或 `negative`）接在 $\hat{\ell}$ 的**后面** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
   * **为什么位置这么讲究？** 根据自回归因果掩码，排在后面的 $I_t$ **看不见、也改不了**前面已经生成的 $\hat{\ell}$，只影响排在它后面的动作生成概率 $\log \pi_\theta(\mathbf{a}_{t:t+H}, a^\ell_{t:t+H} \mid I_t, \mathbf{o}_t, \ell, \hat{\ell})$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。也就是说，“要干什么事（高层规划）”不会因为切换好/坏动作模式而乱套。
4. **并行输出两样东西**：
   * 给 860M 小脑准备的 **Key/Value 注意力缓存 $\mathbf{h}_t$**（里面已经携带了视觉理解 + 子任务 $\hat{\ell}$ + 拨片 $I_t$）；
   * 离散化后的 FAST 动作 token 预测，计算离散分支交叉熵 $-\log p_\theta(a^\ell_{t:t+H} \mid I_t, \mathbf{o}_t, \ell, \hat{\ell})$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

#### 3. 860M 小脑动作专家：带具体数字的流匹配去噪（Flow Matching）

拿到 4B 大脑给的只读 KV 缓存 $\mathbf{h}_t$ 后，860M 的动作专家开始训练连续动作的去噪速度场 $f_\theta$（论文 Eq. 4）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

1. **随机采噪与线性插值加噪**：
   * 从 $[0,1]$ 随机采时间进度 $\eta = 0.40$，从标准正态分布采样高斯噪声 $\omega$（假设前两维采到 $[+0.150, -0.450]$）。
   * 按公式 $\mathbf{a}^{\eta,\omega} = \eta \mathbf{a} + (1-\eta)\omega$ 把真实动作和纯噪声掺在一起：
     * **好样本 A 的第 1 步前两维**：
       $$a_0^{\eta,\omega} = 0.40 \times (+0.080) + 0.60 \times (+0.150) = \mathbf{+0.122}$$
       $$a_1^{\eta,\omega} = 0.40 \times (-0.120) + 0.60 \times (-0.450) = \mathbf{-0.318}$$
     * **差样本 B 的第 1 步前两维**：
       $$a_0^{\eta,\omega} = 0.40 \times (+0.010) + 0.60 \times (+0.150) = \mathbf{+0.094}$$
2. **算目标速度 $\mathbf{v}_{\text{target}} = \omega - \mathbf{a}$**（注意论文定义下 $\eta=1$ 为真值动作、$\eta=0$ 为纯噪声，目标速度方向是 $\omega - \mathbf{a}$）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
   * **好样本 A 目标速度**：$[0.150 - 0.080,\; -0.450 - (-0.120)] = \mathbf{[+0.070,\; -0.330]}$
   * **差样本 B 目标速度**：$[0.150 - 0.010,\; -0.450 - 0.020] = \mathbf{[+0.140,\; -0.470]}$
3. **小脑前向预测速度场 $f_\theta$**：
   860M 专家读取 $\mathbf{a}^{\eta,\omega}$ 并通过交叉注意力 Attend 到大脑的 KV 缓存 $\mathbf{h}_t$：
   * 当缓存里带 `"Advantage: positive"` 时，专家输出 $f_\theta \approx [+0.072, -0.340]$（贴近好动作方向）；
   * 当缓存里带 `"Advantage: negative"` 时，专家输出 $f_\theta \approx [+0.138, -0.460]$（贴近磨蹭动作方向）。

---

#### 4. 算流匹配 Loss：好坏样本**等权**算误差，绝不乘以 $A_t$

把预测速度 $f_\theta$ 和目标速度 $(\omega - \mathbf{a})$ 做均方误差（论文 Eq. 4）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

$$\mathcal{L}_{\text{FM}}(\theta) = \alpha_\eta \left\| (\omega - \mathbf{a}_{t:t+H}) - f_\theta\big(\mathbf{a}^{\eta,\omega}_{t:t+H},\; I_t,\; \mathbf{o}_t,\; \ell,\; \hat{\ell}\big) \right\|^2$$

* **算一笔具体账**：以好样本 A 前两维为例（设 $\alpha_\eta = 1$）：
  $$\text{误差} = (0.070 - 0.072)^2 + (-0.330 - (-0.340))^2 = (-0.002)^2 + (0.010)^2 = 0.000104$$
  对全部 $50 \times 14 = 700$ 个动作维度求平均，得到一个清晰的标量 $\mathcal{L}_{\text{FM}} \approx 0.0412$。
* **和传统 RL（如 AWR / PPO）最大的区别**：
  1. **公式里根本没有乘以 $A_t = +0.230$ 或 $-0.130$**：$A_t$ 在第 4 步变成 $I_t$ 后就彻底退场了，这里就是纯粹稳定的**条件监督学习** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
  2. **好坏样本权重完全一致**：传统 AWR 用 $\exp(A_t/\beta)$ 当权重，会把 $I_t=0$ 的差样本权重压到接近 $0$（等价于删掉）；而 RECAP **故意用同样权重把差样本塞给 $I_t=0$ 分支去拟合**，让小脑看清“同一种咖啡机画面下，磨蹭归 $I=0$，快稳归 $I=1$”，彻底隔离坏动作 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

#### 5. 梯度分账更新（Knowledge Insulation 知识隔离红叉）

最后一步反向传播更新权重时，有一个极其关键的“红叉拦截”（见下方架构图）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

1. **860M 小脑专家（$\nabla_\theta \mathcal{L}_{\text{FM}}$ 正常更新）**：接收流匹配误差梯度，微调自身 860M 权重 $\theta_{\text{exp}}$，进一步拉大 $I=1$ 与 $I=0$ 两种条件下的运动速度场差距。
2. **4B 大脑 VLM（流匹配梯度被 Stop-Gradient 红叉彻底挡住）**：因为流匹配动作损失在训练初期带有大量随机高斯噪声 $\omega$，如果让这股噪声梯度顺着 KV 缓存反传回 4B Gemma 3 大脑，会破坏预训练好的视觉理解和多模态语言规划能力；4B 大脑只通过离散的文字子任务 $\hat{\ell}$ 和离散 FAST token $a^\ell$ 的交叉熵进行温和的协同训练（论文 §V-A）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
3. **670M 裁判 $V$**：全程冻结，本阶段不参与任何前向和反向传播 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 二、补充：第 5 步重训完，第 6 步真机部署怎么用上“30% 丢弃”？

上面第 1 步之所以要随机丢弃一部分 $I_t$，是为了在真机部署（第 6 步，撤掉裁判 $V$）时有两种模式可选（论文 §V-B、附录 A-E）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [lrypcy](https://lrypcy.github.io/2026/11/06/pi-vla-07-recap/#1)：

* **标准模式（$\beta = 1$，论文默认）**：直接给模型喂 `Advantage: positive`（锁死 $I_t=1$），小脑按训练好的高优势分布 50 Hz 输出快稳动作。
* **CFG 锐化模式（$\beta > 1$）**：在去噪每一步同时前向算一遍**带 $I_t=1$ 的速度场 $f_\theta^{\text{pos}}$** 和**不带标签的无条件速度场 $f_\theta^{\text{uncond}}$**，然后做外推合成：
  $$f_{\text{CFG}} = f_\theta^{\text{uncond}} + \beta \cdot \big(f_\theta^{\text{pos}} - f_\theta^{\text{uncond}}\big)$$
  相当于把生成的动作**主动推离数据集的平庸平均水平**（$\beta$ 过大时动作会变得过于激进，因此论文大多通过调节阈值 $\varepsilon_\ell$ 配合 $\beta=1$ 即可取得最好效果）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [Robotics_Notebooks](https://github.com/ImChong/Robotics_Notebooks/blob/main/wiki/entities/paper-rcl-2511-14759-0-6-a-vla-that-learns-from-experience.md#1)。

*（注：如果你接下来想看真机多轮迭代时，每一轮为什么都要“回到预训练 checkpoint 重新微调”而不是在上一轮专家上接着训，也可以告诉我，我继续给你拆这一步的工程细节。）*

本轮生成的交互图：

- [pi06_step5_concrete_flow](widgets/01_pi06_step5_concrete_flow.html)
- [pi06_ki_architecture_sequence](widgets/02_pi06_ki_architecture_sequence.html)

## 第 2 轮 · 提问 · 2026-12-27 10:14:24

好像还不如之前的吧  首先讲解应该是加了这个我很满意但还是不够细节，其次没有生动的图 比如P1 或者专家什么你画个大脑之类的，再者 符号和公式用Latex排版你还要我说几遍

![msg02_1_6a54d846.png](attachments/msg02_1_6a54d846.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 10:14:24 → 2026-12-27 10:15:59

这次我把你要的**三件事**全部拉齐重做了：
1. **图里有生动的矢量插画与动态轨迹**（取杯处 $\rightarrow$ 咖啡机的实景双轨迹动画、**4B 大脑图标**、**860M 小脑齿轮图标**、**Flow Matching 速度场曲率动画**、**Stop-Gradient 红叉拦截与数据流小圆点**）；
2. **图内和正文的数学符号全部严格用 LaTeX / 衬线斜体上下标排版**（$\mathbf{o}_t$、$\ell$、$\hat{\ell}$、$I_t$、$\mathbf{a}_{t:t+H}$、$\mathbf{a}^{\eta,\omega}$、$f_\theta$、$\mathcal{L}_{\mathrm{FM}}$、$\nabla_\theta$、$A_t$、$\varepsilon_\ell$），绝不保留 `o_t`、`a_t` 这类下划线写法；
3. **补足到底层张量维度与算术级别的具体例子**，而且把**第 5 步重训 + 第 6 步真机上机（含 CFG 和回预训练起点防漂移）**也做成可切换的沙盘。

你可以点上方沙盘里的 **好样本 ($I_t=1$) / 差样本 ($I_t=0$) / 丢弃标签 ($\varnothing$) / 第 6 步上机 ($I_t\equiv 1$)**，对照着下面这份“像素与数字级”拆解来看：

---

### 一、先看一个具体真实现场：第 722 帧到底长什么样？

假设双臂机器人在 50 Hz 控制频率下做浓缩咖啡，每个动作维度是 **14 维**（左臂 6 关节 + 左夹爪 1 维 + 右臂 6 关节 + 右夹爪 1 维），每次预测未来 $H = 50$ 步（1 秒）的动作块 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。现在后台录像池里同时存着两条**起始画面几乎一模一样**的切片：

* **好样本 A（$t = 722$，快稳移杯）**：
  * **观测 $\mathbf{o}_{722}$**：3 张 $224\times 224\times 3$ 图像（底座全局相机看到桌上的纸杯与咖啡机 + 左腕特写 + 右腕特写）＋ 14 维关节向量 $\mathbf{q}_{722} = [0.18, -0.62, 1.04, \dots, 0.90]$。
  * **任务 $\ell$**：`"make espresso"`。
  * **第 4 步给的开关 $I_{722}$**：因为未来 50 帧价值净涨、算出优势 $A_{722} = +0.230 > \varepsilon_\ell(0.020)$，贴上文本 **`"Advantage: positive"`**（$I_{722}=1$）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。*(若是人类专家中途接管救场的片段，不管 $A_t$ 算多少，系统强制设为 $I_t = 1$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。)*
  * **动作真值 $\mathbf{a}_{722:772} \in \mathbb{R}^{50\times 14}$**：弧线干净利落（如图左下角绿色实线），第 1 步前两维关节增量为 $[+0.080,\; -0.120]$。

* **差样本 B（$t = 510$，原地磨蹭）**：
  * 几乎相同的机器面前画面 $\mathbf{o}_{510}$，但机械臂来回试探晃动（如左下角红色虚线），第 1 步增量只有 $[+0.010,\; +0.020]$。
  * 第 4 步算出 $A_{510} = -0.130 \le 0.020$，贴上 **`"Advantage: negative"`**（$I_{510}=0$）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 二、为什么模型里“4B 大脑”和“860M 小脑”必须分家、按顺序跑？

#### 1. 4B 大脑 VLM（Gemma 3）里的序列排放玄机
在 $\pi^{*}_{0.6}$ 的前向序列里，Token 严格按以下因果顺序排列（论文 §V-A、§V-B）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

$$\underbrace{\big[\mathbf{X}_t^1, \mathbf{X}_t^2, \mathbf{X}_t^3, \mathbf{q}_t\big]}_{\mathbf{o}_t} \;\longrightarrow\; \ell \;\longrightarrow\; \hat{\ell} \;\longrightarrow\; I_t \;\longrightarrow\; \begin{cases} a^\ell_{t:t+H} & \text{（大脑预测离散 FAST token）} \\ \mathbf{a}_{t:t+H} & \text{（小脑预测连续 50 Hz 动作）} \end{cases}$$

1. **大脑先看 $\mathbf{o}_t, \ell$，自回归吐出子任务 $\hat{\ell}$**：比如 `"pick up the coffee cup"`（先把杯子拿到萃取口）。
2. **在 $\hat{\ell}$ 之后，才插入拨片 $I_t$**：因为 Transformer 使用因果掩码（Causal Mask），排在后面的 `"Advantage: positive"` **绝对看不见、也无法反向影响**前面已经生成完的子任务 $\hat{\ell}$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
   * **直白效果**：不管你拨 $I_t=1$ 还是 $I_t=0$，4B 大脑依然清醒地知道“我现在该拿咖啡杯”，不会因为 $I_t=0$ 就突然把咖啡杯扔掉；$I_t$ 只控制“拿到杯子时**动作有多快、有多稳**”。
3. **大脑同时输出两条信息**：
   * 离散动作支路：用 FAST 分词器把动作块离散成 $a^\ell_{t:t+H}$，计算交叉熵损失 $-\log p_\theta(a^\ell_{t:t+H} \mid I_t, \mathbf{o}_t, \ell, \hat{\ell})$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)；
   * 连续动作支路：把各层注意力算完的 **Key/Value 缓存 $\mathbf{h}_t$** 暴露给旁边的 860M 小脑读取 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

#### 2. 860M 小脑专家（Flow Matching）具体怎么算数字？
860M 小脑是一组专管 50 Hz 运动的扩散/流匹配权重 $\theta_{\text{exp}}$（完全不接收离散 token $a^\ell$，两条动作预测线彼此独立）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。以采样时间步 $\eta = 0.40$、高斯噪声 $\omega \sim \mathcal{N}(\mathbf{0}, \mathbf{I})$（设前两维抽到 $[+0.150, -0.450]$）为例：

1. **线性加噪得到带噪动作 $\mathbf{a}^{\eta,\omega}_{t:t+H} = \eta\,\mathbf{a}_{t:t+H} + (1-\eta)\,\omega$**（论文 Eq. 4）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
   * 好样本 A 第 1 步前两维：$0.40\times(+0.080) + 0.60\times(+0.150) = \mathbf{+0.122}$，第二维 $0.40\times(-0.120) + 0.60\times(-0.450) = \mathbf{-0.318}$。
   * 差样本 B 第 1 步前两维：$0.40\times(+0.010) + 0.60\times(+0.150) = \mathbf{+0.094}$。
2. **算出真实目标速度场 $\mathbf{v}_{\text{target}} = \omega - \mathbf{a}_{t:t+H}$**[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
   * 好样本 A：$\mathbf{v}_{\text{target}}^{\text{good}} = [0.150 - 0.080,\; -0.450 - (-0.120)] = \mathbf{[+0.070,\; -0.330]}$。
   * 差样本 B：$\mathbf{v}_{\text{target}}^{\text{bad}} = [0.150 - 0.010,\; -0.450 - 0.020] = \mathbf{[+0.140,\; -0.470]}$。
3. **小脑看着大脑 KV 缓存 $\mathbf{h}_t$ 预测速度场 $f_\theta$**：
   * 缓存里写着 `"Advantage: positive"` 时，小脑输出 $f_\theta \approx [+0.072,\; -0.340]$；
   * 缓存里写着 `"Advantage: negative"` 时，小脑输出 $f_\theta \approx [+0.138,\; -0.460]$。

---

### 三、算流匹配 Loss 与“红叉梯度分账”：为什么比 PPO / AWR 稳得多？

整个动作部分的目标函数（结合论文 Eq. 3 与 Eq. 4）是[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

$$\mathcal{L}(\theta) = \mathbb{E}_{\eta,\omega}\Big[-\log p_\theta\big(a^\ell_{t:t+H} \mid I_t, \mathbf{o}_t, \ell, \hat{\ell}\big) + \alpha_\eta \big\|(\omega - \mathbf{a}_{t:t+H}) - f_\theta(\mathbf{a}^{\eta,\omega}_{t:t+H}, I_t, \mathbf{o}_t, \ell, \hat{\ell})\big\|^2\Big]$$

再加上按固定比例丢弃 $I_t$ 的无条件项（$\pi_\theta(\mathbf{a}_t \mid \mathbf{o}_t, \ell)$）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

1. **先算这笔具体的误差账（设 $\alpha_\eta = 1$）**：
   * 好样本 A 前两维平方差：$(0.070 - 0.072)^2 + (-0.330 + 0.340)^2 = 0.000104$，700 维求平均得 $\mathcal{L}_{\text{FM}} = 0.0412$。
   * 差样本 B 算得 $\mathcal{L}_{\text{FM}} = 0.0580$。
   * **核心洞察**：你看公式里**没有出现优势数值 $A_t = +0.230$ 或 $-0.130$**，也没有用 $\exp(A_t/\beta)$ 给样本加权 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。好坏样本**等权进批**，只是各自被送进 $I_t=1$ 和 $I_t=0$ 两个抽屉里分别拟合。
2. **反向传播时的三模块梯度账本（Knowledge Insulation，知识隔离）**：
   * **860M 小脑专家（$\nabla_\theta \mathcal{L}_{\text{FM}}$ 正常更新）**：用这股干净的回归梯度更新 $\theta_{\text{exp}}$，把“快稳直达 ($I_t=1$)”和“磨蹭犹豫 ($I_t=0$)”两条动作流形彻底拉开 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
   * **4B 大脑 VLM（流匹配梯度被 Stop-Gradient 红叉彻底归零）**：如果不画红叉拦截，小脑在早期带随机噪声 $\omega$ 算出的剧烈梯度会顺着 KV 缓存倒灌进 4B Gemma 3，把多模态图文理解与子任务推理洗坏；所以 4B 大脑只通过上方的离散子任务 $\hat{\ell}$ 和离散 FAST token $a^\ell$ 的交叉熵损失温和更新（论文 §V-A）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
   * **670M 裁判 $V$（完全退场）**：只在第 4 步离线推理贴完 $I_t$，第 5 步重训和第 6 步真机部署都不参与 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 四、第 5 步训完之后，第 6 步真机部署和下一轮迭代怎么闭环？

1. **真机部署（撤掉裁判 $V$，锁死 $I_t \equiv 1$）**：
   * 在真机上按 50 Hz 跑 $\pi^{*}_{0.6}$ 时，直接把输入拨片锁死为 `"Advantage: positive"`（对应论文 Eq. 2 的 $\beta = 1$）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)；
   * 小脑从纯高斯噪声 $\omega \sim \mathcal{N}(\mathbf{0}, \mathbf{I})$ 出发，跑几步 ODE 去噪积分就能输出绿色弧线的高优势动作块。如果开启训练时“丢弃标签”学来的无条件分支 $f_\theta^{\text{uncond}}$，还可以用 CFG 公式 $f_\theta^{\text{uncond}} + \beta(f_\theta^{\text{pos}} - f_\theta^{\text{uncond}})$（$\beta > 1$）进一步放大好动作与平庸动作的差距（论文实测主要靠调整阈值 $\varepsilon_\ell$ 配合 $\beta=1$ 即可避免动作过激）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [Robotics_Notebooks](https://github.com/ImChong/Robotics_Notebooks/blob/main/wiki/entities/paper-rcl-2511-14759-0-6-a-vla-that-learns-from-experience.md#1)。
2. **下一轮迭代要“回预训练底座”重训（Algorithm 1）**：
   * 真机跑完新的一批成功/失败录像和人工救场片段后，把新数据并入池子 $\mathcal{D}_\ell$，重新微调 670M 裁判 $V_\ell^k$ 和策略 $\pi_\ell^k$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
   * 关键工程细节：论文明确指出每次迭代都**从预训练好的通用底座 $(V_{\text{pre}}, \pi_{\text{pre}})$ 重新微调**，而不是在上一轮专家 $\pi_\ell^{k-1}$ 上继续增量微调，从而防止多轮自举发生策略漂移或遗忘 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

本轮生成的交互图：

- [pi06_step5_illustrated_latex](widgets/03_pi06_step5_illustrated_latex.html)

## 第 3 轮 · 提问 · 2026-12-27 10:16:18

把你这些解释尽量都嵌入到图里好么 还有你多思考 不要立马给我图片 多思考

### 回答 · gemini-4-hydrogen · 2026-12-27 10:16:18 → 2026-12-27 10:18:07

这次把刚才所有解释的**机制细节、具体数值、张量形状、因果顺序、红叉原理、第 6 步 CFG 和回预训练底座重训**全部直接**嵌进了同一张大图的各个模块内部**，不再只在图外写长文。

你可以在图内直接切换顶部 4 种运行状态与 6 个阶段高亮：
* **① 好样本（$I_t=1$）** vs **② 差样本（$I_t=0$）**：直接在框内实时演算同一个时间步 $\eta=0.40$、同一噪声 $\omega_0=+0.150$ 下，快稳样本（$a_0=+0.080 \to a^{0.4}=+0.122 \to \mathcal{L}_{\mathrm{FM}}=0.0412$）与磨蹭样本（$a_0=+0.010 \to a^{0.4}=+0.094 \to \mathcal{L}_{\mathrm{FM}}=0.0580$）如何**等权算误差**并被归档进不同条件分支，同时下方取杯轨迹动画同步切换成绿色直达或红色折返。
* **③ 30% 丢弃（$\varnothing$）** & **④ 第 6 步上机 / CFG**：展示随机剥离 $I_t$ 如何让同一个 860M 小脑学出平均参考策略 $f_{\mathrm{uncond}}$，从而在第 6 步撤掉裁判 $V$、锁死 $I_t\equiv 1$ 时既支持 $\beta=1$ 稳健输出，也支持 $\beta>1$ 的 CFG 锐化；右下角同步嵌进了每轮迭代回 $(V_{\mathrm{pre}}, \pi_{\mathrm{pre}})$ 重训以防漂移的完整闭环。

*(如果图里文字字号、某一块的具体公式推导或某一步的算例你希望再放大拆开，或者需要导出成独立的 LaTeX / TikZ 论文图，告诉我具体要改哪一块即可。)*

本轮生成的交互图：

- [pi06_step5_master_embedded_diagram](widgets/04_pi06_step5_master_embedded_diagram.html)

## 第 4 轮 · 提问 · 2026-12-27 10:23:12

排版和内容可以更好

### 回答 · gemini-4-hydrogen · 2026-12-27 10:23:12 → 2026-12-27 10:24:39

这次重新做了**彻底的排版重构与内容加厚**：把之前硬塞在单张 680 px SVG 里挤成一团的四个框，改成了**“2×2 双行宽幅主流程 + 独立跨层隔离桥 + 底部双栏对照/部署闭环”**。这样每个阶段宽度从一百多像素翻倍到三百多像素，文字会自动换行、不重叠、不截断，所有解释（张量形状、具体算例、因果顺序原因、红叉梯度分账、AWR 对比、CFG 与回预训练底座原因）全部直接嵌在对应步骤里随情景切换更新，不再依赖图外长文补充。

你可以按下面三条线在图里直接对照看：
1. **上行（1 → 2）**：离线混池怎么抽出具体的 $(\mathbf{o}_t, \ell, I_t, \mathbf{a}_{t:t+50})$ 四元组，送进 4B 大脑后为什么必须按 $[\mathbf{o}_t, \ell] \to \hat{\ell} \to I_t \to \text{动作}$ 的因果顺序排列，以及它如何同时分出离散 FAST 交叉熵与只读 KV 缓存 $\mathbf{h}_t$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
2. **中间桥 + 下行（3 → 4）**：左行前向传递只读 KV 缓存 $\mathbf{h}_t$、右行用 Stop-Gradient 红叉拦截动作噪声梯度；860M 小脑如何对同一个 $\eta=0.40$、$\omega_0=+0.150$ 算出加噪动作与速度场，以及 $\mathcal{L}_{\mathrm{FM}}$ 如何不乘 $A_t$、等权算账并完成三模块梯度分账 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
3. **底部（5 & 6）**：左侧把“为什么好坏样本要一起喂、对比 AWR 权重归零、30% 随机丢弃”直接放到咖啡机双轨迹对比里讲清；右侧把第 6 步锁死 $I_t\equiv 1$ 部署、可选 CFG $\beta>1$ 锐化、以及下一轮为何必须回到 $(V_{\mathrm{pre}}, \pi_{\mathrm{pre}})$ 重新微调以防漂移（Algorithm 1）完整闭环 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

本轮生成的交互图：

- [pi06_step5_clean_master_diagram](widgets/05_pi06_step5_clean_master_diagram.html)

## 第 5 轮 · 提问 · 2026-12-27 10:28:46

12排版 3再详细和生动

![msg08_1_7dab8214.png](attachments/msg08_1_7dab8214.png)

![msg08_2_5f152362.png](attachments/msg08_2_5f152362.png)

![msg08_3_3ea472b4.png](attachments/msg08_3_3ea472b4.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 10:28:46 → 2026-12-27 10:29:50

感谢你直接截图指出具体卡顿与排版 Bug！我排查了刚才那几处，已经逐一修好并加强：

1. **修复了你第 1、2 张截图里的“SVG 内 `<tspan>` 被 HTML 错位解析”问题**：之前在 `<svg>` 里面的 `<text>` 中混写了 HTML 的 `<sub>` 或不规范 `<tspan>` 闭合，导致浏览器把 `f_θ ≈ ω − a` 和 `I_t = 1` 拆碎挤出了 SVG 框外。现在所有图文说明、算例公式全部放到正常的自适应 HTML 容器中用标准 `<sub> / <sup>` + 衬线数学字体排版，SVG 内部只保留纯矢量图形和单行短标签，再也不会文字错位、溢出或被切行。
2. **修复了第 3 张图“非高亮卡片字色发灰太淡”的问题**：把非当前步的透明度从 `0.42` 提高到 `0.78`，并统一使用清晰的边框对比，保证你同屏对比查看 1～6 步时所有文字都清楚可读。
3. **重点把“第 3 步：860M 小脑专家（Flow Matching）”做得更生动、更细节**：
   * 左侧画了完整的**流匹配三层去噪演化图（$\eta=0$ 纯随机噪声折线 $\rightarrow \eta=0.40$ 半混合带噪轨迹 $\rightarrow \eta=1$ 平滑目标弧线）**，并配上了**实线绿色真值速度箭头 $\omega - \mathbf{a}$** 与**虚线珊瑚色预测速度箭头 $f_\theta$** 实时沿着轨迹追踪对比；
   * 右侧新增了三格步进卡片（**① 线性加噪 $\mathbf{a}^{0.4,\omega}$ → ② 真值目标方向 $\omega-\mathbf{a}$ → ③ 小脑预测 $f_\theta$**），把第 1 步两维关节怎么乘、怎么减、小脑怎么交叉查询 KV 缓存 $\mathbf{h}_t$ 的细节全部摊开在画面里。

本轮生成的交互图：

- [pi06_step5_master_v2](widgets/06_pi06_step5_master_v2.html)

## 第 6 轮 · 提问 · 2026-12-27 10:34:27

一个Block一行吧

![msg10_1_bbe9f926.png](attachments/msg10_1_bbe9f926.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 10:34:27 → 2026-12-27 10:35:35

已改为**一个 Block 一行（全宽单列纵向流水线）**，彻底消灭了并排挤压导致的换行破碎：

* **全宽舒展排版**：第 1～6 步每个 Block 独占整行、左右留足空间，第 3 步里面的“① 线性插值加噪 → ② 计算真值速度 → ③ 小脑交叉预测”三张小卡再也不会把数字竖着折断，右上角标签也不会挤成圆圈换行；同时去掉了非当前步的 `dim` 淡化，所有 6 步同屏阅读都清晰锐利。
* **第 1 步和第 5 步的咖啡机轨迹动图**：展开到 210 px / 280 px 宽，文字和曲线各自独立排布不遮挡。
* **第 3 步的流匹配矢量动图**：左侧 236 px 宽的演化图完整展示 $\eta=0 \to \eta=0.40 \to \eta=1$ 的轨迹去噪与双箭头速度场追赶，右侧并行给出三步卡片、内部机制讲解以及逐维关节数值对照。

本轮生成的交互图：

- [pi06_step5_fullwidth_rows](widgets/07_pi06_step5_fullwidth_rows.html)

## 第 7 轮 · 提问 · 2026-12-27 10:37:49

文字 可以再多加一些 用于辅助理解你的文字

### 回答 · gemini-4-hydrogen · 2026-12-27 10:37:49 → 2026-12-27 10:38:29

下面这份**“逐 Block 深度伴读文字”**与上面的 6 行全宽图一一对应。你可以一边看着图里的动图和数字，一边对照下面的白话直觉、具体算例和“为什么必须这么设计”来吃透 $\pi^{*}_{0.6}$ 的 RECAP 重训与部署全流程。

---

### 第 1 步：离线混池抽样——“把学霸笔记、自己错题和教练救场全部倒进同一个题库”

#### 1. 池子里到底混了什么数据？
当真机停机进入后台重训时，数据池 $\mathcal{D}_\ell$ 里并不是单一来源的“完美示范”，而是三类异构经验的混合体 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
* **人类遥操作示范**：最初用来冷启动的数据，动作正确但往往偏谨慎、速度不算最快；
* **策略自主试错（Autonomous Rollouts）**：上一代模型自己上真机跑出来的录像，既有“突然比人类还顺滑的快稳片段”，也有“原地磨蹭、甚至抓偏打翻的失败片段”；
* **专家人工接管救场（Human-gated DAgger Interventions）**：真机跑到一半眼看要出事（比如咖啡杯歪了快倒），人类遥操作员立刻接手把它扶正。

#### 2. 抽出来的四元组 $(\mathbf{o}_t, \ell, I_t, \mathbf{a}_{t:t+50})$ 具体长什么样？
以图里**“做双份浓缩咖啡（`make espresso`）”**的真实双臂机器人平台为例（双臂各 6 自由度 + 1 维平行夹爪 = 14 维，控制频率 **50 Hz**，每次预测未来 $H=50$ 步即 1 秒的动作块）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
* **好样本 A（$t=722$，快稳直达）**：
  * 观测 $\mathbf{o}_{722} = [\mathbf{X}_{722}^1, \mathbf{X}_{722}^2, \mathbf{X}_{722}^3, \mathbf{q}_{722}]$：包含 3 张 $224\times 224\times 3$ 图像（底座全局相机 + 左腕特写 + 右腕特写）和 14 维当前关节位置 $\mathbf{q}_{722} = [0.18, -0.62, \dots, 0.90]$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
  * 任务 $\ell$：`"make espresso"`。
  * 开关标签 $I_{722}$：在前面第 4 步，670M 裁判 $V$ 算出这 1 秒让进度净赚、优势 $A_{722} = +0.230$，超过了任务门槛 $\varepsilon_\ell = 0.020$（数据集中价值预测的 30% 分位数），因此贴上 $I_{722} = 1$，文本化为 **`"Advantage: positive"`** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。*(若是人类接管救场的片段，不管当时 $A_t$ 算多少，系统都直接强制设 $I_t = 1$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。)*
  * 真值动作块 $\mathbf{a}_{722:772} \in \mathbb{R}^{50\times 14}$：未来 50 帧的真实关节目标轨迹。假设第 1 步前两维增量为 $\mathbf{a}_0 = [+0.080,\; -0.120]$，代表机械臂果断朝咖啡机萃取口抬升推进。
* **差样本 B（$t=510$，原地磨蹭）**：
  * 几乎相同的机器面前画面 $\mathbf{o}_{510}$，但机械臂原地试探晃动，第 1 步增量只有 $\mathbf{a}_0 = [+0.010,\; +0.020]$。第 4 步算出 $A_{510} = -0.130 \le 0.020$，被贴上 $I_{510} = 0$（**`"Advantage: negative"`**）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 第 2 步：4B 大脑 VLM（Gemma 3）——“先把主意定好，再把动作开关贴在主意后面”

如果把整台机器人比作一个人，**4B 参数的 Gemma 3 VLM 就是大脑（前额叶 + 视觉皮层）**，负责看懂图片、理解人类指令，并决定下一步该做哪件子任务 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [论文速读](https://www.cnblogs.com/FrostDust/p/19234476)。

#### 1. 为什么序列顺序必须严格排成 $[\mathbf{o}_t, \ell] \to \hat{\ell} \to I_t \to \text{动作}$？
这是 $\pi^{*}_{0.6}$ 设计里最巧妙的细节之一。在自回归 Transformer 里，后面的 Token 可以看到前面，但**前面的 Token 看不到后面（因果注意力掩码）**：
* 大脑先看画面 $\mathbf{o}_t$ 和大任务 $\ell$（`"make espresso"`），**先吐出子任务规划 $\hat{\ell}$**（例如 `"移杯到萃取口"` / `"pick up the coffee cup"`）；
* **在这之后**，系统才把拨片字符串 `"Advantage: positive"`（或 `negative`）接在 $\hat{\ell}$ 后面 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* **这样排的好处是什么？** 无论拨片 $I_t$ 是 $1$ 还是 $0$，排在前面的 $\hat{\ell}$ 在生成时**根本看不见 $I_t$**！所以，差样本里的 `"Advantage: negative"` 绝不会干扰大脑的判断力——大脑依然清醒地知道“现在该把杯子移向萃取口”，$I_t$ **只影响后面动作生成时“动作是快稳还是磨蹭”** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

#### 2. 4B 大脑算完之后，吐出哪两样东西？
1. **给自己的离散动作头**：用 FAST 分词器把动作块离散化为文本式 Token $a^\ell_{t:t+H}$，算一遍自回归交叉熵损失 $-\log p_\theta(a^\ell_{t:t+H} \mid I_t, \mathbf{o}_t, \ell, \hat{\ell})$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
2. **给小脑的只读 KV 缓存 $\mathbf{h}_t$**：大脑每一层算完的注意力 Key 和 Value 矩阵被保存下来，打包成上下文 $\mathbf{h}_t$（里面融合了“三路画面里杯子在哪 + 要移杯到萃取口 + 当前要求 `positive` 还是 `negative`”），递给旁边的 860M 小脑 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 中间隔离桥：Knowledge Insulation（知识隔离）——“前向只读递纸条，反向红叉挡脏水”

在把 $\mathbf{h}_t$ 交给小脑的同时，工程上插了一道 **Stop-Gradient 红叉拦截**（源于 PI 团队的 Knowledge Insulation 配方）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
* **为什么非拦不可？** 4B 大脑是靠海量的网页多模态图文和语言规划预训练出来的“通才”，语义理解非常金贵；而下面的 860M 小脑训练时要往动作里掺大量随机高斯噪声 $\omega$，早期去噪误差的梯度非常剧烈、充满噪声。如果不拦住，这股“动作噪声梯度”顺着 KV 缓存倒灌进 4B 大脑，很快就会把 Gemma 3 的图文感知和规划能力洗坏！
* **分道扬镳的更新机制**：流匹配梯度被红叉彻底截断（$\nabla_{\mathrm{FM}\to\mathrm{VLM}} = 0$）；4B 大脑只通过自身离散子任务 $\hat{\ell}$ 和离散 FAST token $a^\ell$ 的温柔交叉熵来做协同微调，既保持语义不崩，又让表征适应机器人控制 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 第 3 步：860M 小脑动作专家（Flow Matching）——“看着大脑给的笔记，把颤抖的乱线拉回丝滑弧线”

**860M 的 Action Expert 就是小脑（运动皮层）**：它不管“为什么做咖啡”，只专精一件事——以 **50 Hz** 的高频输出精准、平滑的双臂 14 维关节轨迹 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [论文速读](https://www.cnblogs.com/FrostDust/p/19234476)。而且它**不看离散 FAST token $a^\ell$**，连续动作和离散动作是两条平行独立分支 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

图里左侧画出了 Flow Matching 的物理画面，具体计算分三小步（我们以好样本 A 的第 1 步 $\mathbf{a}_0 = [+0.080, -0.120]$、采样时间 $\eta=0.40$、随机噪声 $\omega_0 = [+0.150, -0.450]$ 为例）：

1. **① 线性插值加噪（图里橙色波浪线 $\eta=0.40$）**：
   论文规定 $\eta=0$ 是纯高斯噪声 $\omega$（图里灰色锯齿折线），$\eta=1$ 是丝滑的真实动作 $\mathbf{a}$（图里青绿色平滑弧线）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。按比例混出中间态 $\mathbf{a}^{\eta,\omega} = \eta\mathbf{a} + (1-\eta)\omega$：
   * 关节 0：$0.40\times(+0.080) + 0.60\times(+0.150) = \mathbf{+0.122}$
   * 关节 1：$0.40\times(-0.120) + 0.60\times(-0.450) = \mathbf{-0.318}$
2. **② 算出真值“拉力方向”（图里绿色实线箭头 $\omega - \mathbf{a}$）**：
   想要从 $\eta=0$ 的噪声一路积分到 $\eta=1$ 的真值，或者从真值加噪方向看，速度场目标是 $\mathbf{v}_{\text{target}} = \omega - \mathbf{a}$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
   * 关节 0：$0.150 - 0.080 = \mathbf{+0.070}$
   * 关节 1：$-0.450 - (-0.120) = \mathbf{-0.330}$
3. **③ 小脑交叉查询 KV 缓存并预测速度场 $f_\theta$（图里珊瑚色虚线箭头）**：
   小脑把带噪动作 $\mathbf{a}^{0.4,\omega}$ 和时间进度 $\eta=0.40$ 送进网络，通过交叉注意力去“看”大脑给的 KV 缓存 $\mathbf{h}_{722}$：
   * 当它看到缓存里贴着 **`"Advantage: positive"`** 时，它预测出 $f_\theta = [+0.072,\; -0.340]$，几乎贴合好样本的真值速度；
   * 换成差样本 B（$I_{510}=0$，$\mathbf{a}_0=[+0.010, +0.020]$）时，小脑看到缓存里写着 **`"Advantage: negative"`**，会故意预测出 $f_\theta = [+0.138,\; -0.460]$，精准拟合“磨蹭晃动”的那一套速度场，把坏模式安全隔离在 $I_t=0$ 抽屉里。

---

### 第 4 步：纯监督 Loss 与三模块梯度分账——“用做高数回归的稳态，完成强化学习的野心”

把预测速度和目标速度相减求均方误差，再加上离散 FAST token 损失，就是完整的策略重训目标（论文 Eq. 4）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

$$\mathcal{L}(\theta) = \mathbb{E}_{\eta,\omega}\Big[-\log p_\theta\big(a^\ell_{t:t+H} \mid I_t, \mathbf{o}_t, \ell, \hat{\ell}\big) + \alpha_\eta \big\|(\omega - \mathbf{a}_{t:t+H}) - f_\theta(\mathbf{a}^{\eta,\omega}_{t:t+H}, I_t, \mathbf{o}_t, \ell, \hat{\ell})\big\|^2\Big]$$

* **先看数字**：以好样本 A 前两维为例（$\alpha_\eta=1$），误差平方和为 $(0.070-0.072)^2 + (-0.330+0.340)^2 = 0.000104$，对 $50\times 14 = 700$ 维求平均得 $\mathcal{L}_{\mathrm{FM}} = 0.0412$；差样本 B 同理算得 $\mathcal{L}_{\mathrm{FM}} = 0.0580$。
* **最关键的一点——公式里绝不乘以 $A_t$！**
  * **传统 PPO**：要算 $\log \pi_\theta(\mathbf{a}_t\mid\mathbf{o}_t)$ 并乘以 $A_t$，但 Flow Matching 模型经过多步 ODE 采样很难写出解析的精确 $\log \pi_\theta$，在 4B 大模型上极易训崩 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
  * **RECAP**：$A_t$ 在第 4 步拿来跟门槛 $\varepsilon_\ell$ 比完大小、贴完 $I_t$ 标签后就**功成身退**了！第 5 步重训的 Loss 里没有任何奖励或优势系数，本质上是**100% 稳定的纯条件监督回归** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* **反向传播分账清晰明了**：
  * **860M 小脑 $\theta_{\text{exp}}$**：$\nabla_\theta \mathcal{L}_{\mathrm{FM}}$ 正常回传更新，专门打磨动作控制；
  * **4B 大脑 VLM**：$\nabla_{\mathrm{FM}} = 0$（红叉挡住），仅靠离散文字/token 协同更新；
  * **670M 裁判 $V$**：在第 4 步把全部样本标完 $I_t$ 后就**冻结退场**，本步根本不启动 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 第 5 步机理：为什么好坏样本要“等权一起喂”，还要故意“30% 丢弃 $I_t$”？

#### 1. 为什么不能像 AWR 那样把坏样本扔掉？
很多同学会问：“既然我们部署时只想做快稳动作，训练时直接把 $I_t=0$ 的差样本删掉、只用 $I_t=1$ 的好样本训练不就行了吗？”
* **传统 AWR（Advantage Weighted Regression）** 就是用 $\exp(A_t/\beta)$ 给样本加权，相当于把 $A_t$ 很小的坏样本权重压到接近 $0$（变相删题）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* **缺点**：如果只看“正确答案”，当真机自己运行手滑偏了一点点时，模型根本不知道“什么叫磨蹭、什么叫快要打翻”。RECAP 让好样本与差样本**等权进批**，在同一张取杯处现场 $\mathbf{o}_{722}$ 下，用 $I_t=1$ 和 $I_t=0$ 显式拉开上方绿色直达弧线和下方红色折返线的差距——模型对**“什么是对、什么是错”的对比边界**会清晰得多 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

#### 2. 为什么要以 30% 概率随机丢掉辛辛苦苦贴上的 $I_t$？
根据论文推导（Eq. 2 和 Eq. 3）与训练细节（§V-B），训练时有 **30% 的概率**会把 `"Advantage: positive/negative"` 这段文字直接抹掉，只留 $(\mathbf{o}_t, \ell, \mathbf{a}_{t:t+50})$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
* 这相当于逼着同一个 860M 小脑同时学会两个分布：
  1. **无条件平均策略 $\pi_\theta(\mathbf{a}_t \mid \mathbf{o}_t, \ell)$**（图里第 3 种场景算出的折中平均速度场 $f_{\mathrm{uncond}} \approx [+0.104, -0.395]$）；
  2. **条件优势策略 $\pi_\theta(\mathbf{a}_t \mid I_t, \mathbf{o}_t, \ell)$**（好样本 $f_{\mathrm{pos}}$ 与差样本 $f_{\mathrm{neg}}$）。
* 两者都有了，部署时才能在行为策略的“平均场”和“正优势场”之间做矢量外推（即 Classifier-Free Guidance）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 第 6 步与下一轮闭环：锁死 $I_t \equiv 1$ 上机，以及为什么“下一轮要回到预训练底座重训”？

#### 1. 真机上机（裁判 $V$ 彻底下岗，只留策略干活）
* 在真机部署时，机器人要按 50 Hz 实时反应，既看不到未来结局，也没必要再跑 670M 裁判 $V$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* 此时人为把拨片**恒定锁死在 $I_t \equiv \text{True}$（`"Advantage: positive"`）**：
  * 4B 大脑以较低频率刷新高层子任务 $\hat{\ell}$，并把带 $I_t\equiv 1$ 的 KV 缓存供小脑高频复用 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)；
  * 860M 小脑从纯高斯噪声 $\omega \sim \mathcal{N}(\mathbf{0}, \mathbf{I})$ 出发，跑约 10 步 ODE 去噪积分即可吐出 50 步丝滑动作块 [The π series](http://note.zhangyidi.tech/Papers/RobotLearning/pi_series/#__codelineno-2-10#1)。
* **$\beta=1$ 还是 CFG $\beta>1$？** 借助第 5 步学的无条件分支，推理时可以用 CFG 公式 $f_{\mathrm{CFG}} = f_{\mathrm{uncond}} + \beta(f_{\mathrm{pos}} - f_{\mathrm{uncond}})$ 把动作进一步推离平庸均值；不过论文附录 A-E 实测发现，过大的 $\beta$ 会让动作撞向边界、变得激进，且影响不到离散部分，所以**通过合理设置门槛 $\varepsilon_\ell$（30% 分位）配合默认 $\beta=1$（直接锁死 $I_t=1$ 采样）就已稳健翻倍吞吐** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [Robotics_Notebooks](https://github.com/ImChong/Robotics_Notebooks/blob/main/wiki/entities/paper-rcl-2511-14759-0-6-a-vla-that-learns-from-experience.md#1)。

#### 2. 下一轮迭代的防漂移秘诀（Algorithm 1）
真机用当前策略 $\pi_\ell^{k-1}$ 跑了一轮后，把新采回来的成功/失败录像和人类专家救场片段（强制标 $I_t=1$）全部倒进池子 $\mathcal{D}_\ell$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。注意：
* 下一轮更新裁判 $V_\ell^k$ 和策略 $\pi_\ell^k$ 时，**论文并不是在上一轮专家 $\pi_\ell^{k-1}$ 的权重上继续增量微调，而是每次都回到预训练底座 $(V_{\mathrm{pre}}, \pi_{\mathrm{pre}})$ 重新微调** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)！
* 这样做的目的是**防止多轮在线自举出现分布漂移（Drift）和灾难性遗忘**——让每一次升级都在最稳固的通用物理与多模态底座上吸收全量最新经验，从而把做咖啡、叠复杂衣物、组装纸箱的吞吐量提升 2 倍以上、失败率砍半 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

## 第 8 轮 · 提问 · 2026-12-27 10:39:22

画图 并嵌入到上面 我的意思上面的动图的配图还不够多

### 回答 · gemini-4-hydrogen · 2026-12-27 10:39:22 → 2026-12-27 10:41:06

已经把 **第 1～6 步每一行都配上了专属的 270 px 宽动态矢量插图**，并且把刚才的全部文字细节和数字推演直接嵌进对应的配图与卡片右侧：

1. **第 1 步配图**：上方展示三源混池（人类遥操作示范 + 策略自主试错 + 专家接管救场强制置 $I_t=1$），左下是咖啡机双轨动图，右下专门画出观测张量 $\mathbf{o}_t$ 的 **3 路相机图 ($224\times 224$) + 14 维关节条形图 + $50\times 14$ 动作块**。
2. **第 2 步配图**：把 4B Gemma 3 大脑内部的**因果注意力掩码**画出来——用红叉弧线标出排在后面的 $I_t$ 绝对不能反向修改已经生成的子任务规划 $\hat{\ell}$，只能顺向调制后面动作；下方分出离散 FAST token $a^\ell$ 与动态流向的只读 KV 缓存 $\mathbf{h}_t$。
3. **第 3 步配图**：保留并升级了 $\eta=0 \to \eta=0.40 \to \eta=1$ 三层流匹配去噪轨迹 + 双箭头实时速度场追赶，并在底部加上了 **860M 小脑 Cross-Attention** 查询大脑 $\mathbf{h}_t$（随场景切换而实时更新文本）的模块图，右侧配套详尽的逐维算例。
4. **第 4 步配图**：上半部分直接画柱状对比图（传统 AWR 把差样本权重压成 $\approx 0$ 丢弃 vs RECAP $I_t=1$ 与 $I_t=0$ 等权进批），下半部分画出反向传播梯度流向的三块分账（小脑更新 / 大脑红叉 $\nabla_{\mathrm{FM}}=0$ / 裁判冻结退场）。
5. **第 5 步配图**：上方是咖啡机取杯处同现场的双轨迹对比动画，下方画出同一个 860M 小脑把动作空间划成 **$I_t=0$ 磨蹭抽屉 / $\varnothing$ 30% 丢弃混合平均抽屉 / $I_t=1$ 快稳抽屉** 并标明各自具体的速度向量数值。
6. **第 6 步配图**：上方画出了真机推理时的 **CFG 矢量外推动画**（从平均场 $f_{\mathrm{uncond}}$ 经 $f_{\mathrm{pos}}$ 推向 $\beta>1$），下方画出了 **Algorithm 1 防漂移闭环**——新采经验池 $\mathcal{D}_\ell$ 绕开上一轮专家、直接流回通用预训练底座 $(V_{\mathrm{pre}}, \pi_{\mathrm{pre}})$ 重新微调的架构图。

本轮生成的交互图：

- [pi06_step5_rich_illustrated](widgets/08_pi06_step5_rich_illustrated.html)

## 第 9 轮 · 提问 · 2026-12-27 10:51:17

第一步就是说明输入来源是吧

![msg16_1_f1026569.png](attachments/msg16_1_f1026569.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 10:51:17 → 2026-12-27 10:51:38

**是的，完全没错！** 第 1 步的核心作用就是**把“离线重训这一步的原料从哪来、长什么样、怎么带的标签”一次性交代清楚**。

对照你们前面那张“大流程（第 1～6 步）”来看，图里的 **第 1 步** 对应的是大流程里**第 5 步（离线重训）的起点**——此时第 4 步的 670M 裁判 $V$ 刚给所有历史录像打完好坏标签，现在真机停机，开始从样本池里抽数据喂给策略网络。

具体来说，第 1 步其实一口气回答了**三个关于“输入来源”的问题** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

1. **数据从哪几个渠道汇进来？（三源混池 $\mathcal{D}_\ell$）**
   * **人类遥操作示范**：最开始用来教机器人的标准操作录像（正确但速度往往偏保守）。
   * **策略自主试错（Autonomous Rollouts）**：上一轮模型 $\pi_\ell^{k-1}$ 自己在真机上跑出来的录像，**成功和失败的都留着**（里面既藏着比人还快的偶然好动作，也藏着磨蹭、抓偏、摔杯的坏动作）。
   * **专家人工救场（Human-gated DAgger Interventions）**：真机跑着跑着快出事时，人类操作员临时接管把它拉回正轨的纠错片段。

2. **标签 $I_t$ 是怎么附到这些录像上的？**
   * **示范 & 自主试错片段**：由刚训好的 670M 裁判 $V$ 算出 50 步前瞻优势 $A_t$，再跟该任务的门槛 $\varepsilon_\ell$（价值预测的 30% 分位数）比较——超过就贴 $I_t = 1$（`"Advantage: positive"`），没超过就贴 $I_t = 0$（`"Advantage: negative"`）。
   * **人工救场片段**：论文特意规定**不看 $A_t$，无条件强制置为 $I_t = 1$**，确保专家教机器人“如何化险为夷”的动作一定被当作正样本学习 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
   * **30% 随机丢弃**：真正抽进训练批时，还会以 30% 的概率把 $I_t$ 标签剥掉（变成无条件分支 $\varnothing$），顺便教会模型整体平均行为先验 $\pi_\theta(\mathbf{a}_t \mid \mathbf{o}_t, \ell)$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

3. **最后打包送进第 2 步模型的，具体是哪 4 样东西？**
   即四元组 $(\mathbf{o}_t, \ell, I_t, \mathbf{a}_{t:t+50})$：
   * $\mathbf{o}_t$：当前帧的 **3 路相机图**（底座 + 双腕，$224\times 224\times 3$）＋ **14 维关节与夹爪状态 $\mathbf{q}_t$**；
   * $\ell$：任务文字指令（如 `"make espresso"`）；
   * $I_t$：条件拨片（`positive` / `negative` / 丢弃为空）；
   * $\mathbf{a}_{t:t+50}$：接下来 1 秒（50 步）的**真值动作块**（$50\times 14$ 维），它会分成两路——一路离散成 FAST token $a^\ell$ 留在 4B 大脑算交叉熵，另一路拿去第 3 步给 860M 小脑加噪算流匹配速度场。

*(注：如果是最初的**大规模预训练阶段**，除了机器人数据，还会混入网页多模态图文数据做 co-training；而图中展示的是针对特定下游任务的**后训练迭代阶段**，主要从上述三源任务池 $\mathcal{D}_\ell$ 抽样 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。)*

## 第 10 轮 · 提问 · 2026-12-27 10:52:05

那你用文字讲解一下这个的过程  重点强调一下输入输出处理过程

![msg18_1_755a6190.png](attachments/msg18_1_755a6190.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 10:52:05 → 2026-12-27 10:52:34

这一步（**第 2 步：4B 大脑 VLM**）在整个重训流水线里扮演的是**“信息总编与语义中枢”**：它把第 1 步抽出来的多模态原始原料“翻译”成高层规划和注意力记忆，然后分两条路交给自己算离散损失、以及交给第 3 步的 860M 小脑去生成连续动作 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

下面严格按照 **输入（Input）→ 中间处理过程（Processing）→ 输出（Output）** 三个阶段，以咖啡任务 $t=722$ 帧为例把它的内部数据流彻底拆开：

---

### 一、输入（Input）：4B 大脑具体吃进哪些东西？

在第 1 步从混池里抽到四元组 $(\mathbf{o}_{722}, \ell, I_{722}, \mathbf{a}_{722:772})$ 后，喂给 4B Gemma 3 主干的输入按数据类型分成三块 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

1. **多模态当前观测 $\mathbf{o}_{722}$**：
   * **视觉输入**：3 路 $224 \times 224 \times 3$ 相机图像（底座全局视角 + 左手腕视角 + 右手腕视角），能看清桌上的咖啡杯、机械臂位置以及咖啡机萃取口；
   * **本体感知状态**：14 维浮点向量 $\mathbf{q}_{722} = [0.18, -0.62, \dots, 0.90]$（双臂各 6 个关节角 + 左右平行夹爪开合度）。
2. **任务文本与开关拨片 $(\ell, I_{722})$**：
   * **全局任务指令 $\ell$**：`"make espresso"`（也可附带任务元数据）；
   * **优势开关 $I_{722}$**：由第 4 步裁判算出的文本标签——好样本/救场片段喂 **`"Advantage: positive"`**，差样本喂 **`"Advantage: negative"`**（另外以 30% 概率不喂这段文本，做无条件训练）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
3. **训练期携带的两份“参考答案”（仅用于 Teacher-Forcing 监督，不给小脑看）**：
   * **子任务真值文本 $\hat{\ell}$**：比如 `"移杯到萃取口"`（`"pick up the coffee cup"`）；
   * **离散动作真值 $a^\ell_{722:772}$**：把第 1 步的 $50 \times 14$ 连续动作块 $\mathbf{a}_{722:772}$ 用 **FAST 分词器**压缩编码成一串离散 token [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 二、中间处理过程（Processing）：4B 大脑内部依次干了哪 4 件事？

#### 1. 模态编码与 Token 对齐
* 3 张图像经过视觉编码器切块（Patchify）变成视觉 token；
* 14 维关节向量 $\mathbf{q}_{722}$ 经过线性投影对齐到与文本相同的隐藏维度；
* 文本 $\ell$、$\hat{\ell}$、$I_{722}$ 经分词器映射为词嵌入。至此，图片、关节、文字全部变成同一条 Transformer 输入序列里的向量。

#### 2. 严格按“因果顺序”排座次 + 因果注意力掩码（核心机制）
所有 Token **绝不能乱序拼接**，必须严格排成如下自回归序列（论文 §V-A、§V-B）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

$$\underbrace{[\mathbf{o}_{722},\; \ell]}_{\text{① 现场与大任务}} \;\longrightarrow\; \underbrace{\hat{\ell}}_{\text{② 子任务规划}} \;\longrightarrow\; \underbrace{I_{722}}_{\text{③ 条件拨片}} \;\longrightarrow\; \underbrace{a^\ell_{722:772}}_{\text{④ 离散动作 token}}$$

在 Transformer 的**下三角因果掩码（Causal Mask）**下，**右边的词可以回头看左边，左边的词绝对看不见右边**：
* **② 看 ①**：模型根据画面 $\mathbf{o}_{722}$ 和 `"make espresso"` 推理当前该做什么，得出子任务 $\hat{\ell} = \text{"移杯到萃取口"}$。
* **② 看不见 ③（红叉弧线隔离）**：因为 $I_{722}$ 排在 $\hat{\ell}$ **后面**，所以不管你是好样本 (`positive`) 还是差样本 (`negative`)，$\hat{\ell}$ 的预测完全不受 $I_{722}$ 影响！这保证了无论开关怎么拨，大脑的高层规划（“下一步去拿杯子”）绝对稳固、不会发疯 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* **④ 可以同时看 ① + ② + ③（绿色箭头调制）**：排在后面的动作位置能同时看到“现场画面 + 要移杯子 + 开关 $I_{722}$”，因此 $I_t$ **只精准调节动作的好坏风格**，实现式（4）的条件因子分解 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
  $$\log \pi_\theta\big(\mathbf{a}_{t:t+H}, a^\ell_{t:t+H}, \hat{\ell} \mid I_t, \mathbf{o}_t, \ell\big) = \log \pi_\theta(\hat{\ell}\mid \mathbf{o}_t, \ell) + \log \pi_\theta(a^\ell_{t:t+H}\mid I_t, \mathbf{o}_t, \ell, \hat{\ell}) + \log \pi_\theta(\mathbf{a}_{t:t+H}\mid I_t, \mathbf{o}_t, \ell, \hat{\ell})$$

#### 3. 两条动作分支的“互相隔离”
注意截图右下角的细节：**大脑算的离散 FAST token $a^\ell$，并不喂给第 3 步的 860M 小脑** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)！
* **为什么要把 $a^\ell$ 和小脑隔开？** 如果训练时让小脑依赖离散 token $a^\ell$，那么真机部署时 860M 小脑就必须等 4B 大脑把几百个自回归离散动作 token 吐完才能动，控制频率根本跑不到 50 Hz！
* 让离散 $a^\ell$ 和连续 $\mathbf{a}$ 在给定 $(I_t, \mathbf{o}_t, \ell, \hat{\ell})$ 后**互相独立预测**：训练时 $a^\ell$ 用来给 4B 大脑提供干净的动作语义监督；推理时直接跳过 $a^\ell$，小脑就能立刻起跑 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

#### 4. 提取前缀 KV 缓存并挂上“知识隔离”标记
4B Gemma 3 把序列前三段 $[\mathbf{o}_{722}, \ell, \hat{\ell}, I_{722}]$ 穿过全部 Transformer 层后，每一层都会留下对应的 **Key / Value 注意力缓存 $\mathbf{h}_{722}$**；同时在输出给第 3 步的接口上挂载 **Stop-Gradient**（为后面第 4～5 步阻断连续动作噪声梯度反传做准备）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 三、输出（Output）：4B 大脑最终吐出什么？流向哪里？

前向跑完，第 2 步一共吐出**两路完全不同去向的结果**：

1. **输出分支 ①（留在 4B 大脑内部，用来算离散交叉熵 Loss）**：
   * **子任务规划损失**：$-\log \pi_\theta(\hat{\ell} \mid \mathbf{o}_{722}, \ell)$，训练大脑看图说话规划下一步；
   * **离散 FAST 动作损失**：$-\log p_\theta(a^\ell_{722:772} \mid I_{722}, \mathbf{o}_{722}, \ell, \hat{\ell})$。
   * *作用*：在后面的反向传播中，**4B 大脑只接收这两项温和的离散交叉熵梯度**，用来对齐视觉感知、子任务和好坏开关的语义，完全不被流匹配高斯噪声破坏（Knowledge Insulation）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

2. **输出分支 ②（跨模块送往第 3 步 860M 小脑的“只读上下文笔记”）**：
   * **KV 缓存激活 $\mathbf{h}_{722}$**：它是一个只读的注意力特征缓存，里面已经浓缩好了 **4 样关键信息**：
     1. 现场在哪（3 路相机图 + 14 维关节 $\mathbf{q}_{722}$）；
     2. 总目标是什么（`"make espresso"`）；
     3. 当前这一步要干嘛（$\hat{\ell} = \text{"移杯到萃取口"}$）；
     4. 这一次该用什么风格去动（$I_{722}=1$ `positive` / $I_{722}=0$ `negative` / $\varnothing$ 无条件）。
   * *去向*：直接连入第 3 步的 860M 流匹配专家，供小脑的交叉注意力层反复查询，把带噪动作精确拉回对应的动作流形 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 四、一表对比：三种场景下第 2 步的输入输出差异

| 场景切换 | 第 2 步拨片输入 $I_t$ | 大脑子任务规划 $\hat{\ell}$ | 输出给小脑的 KV 缓存 $\mathbf{h}_t$ |
| :--- | :--- | :--- | :--- |
| **① 好样本 ($t=722$)** | `"Advantage: positive"` | `"移杯到萃取口"`（不受 $I_t$ 影响） | 视觉 + 移杯规划 + **`positive` 锚点** |
| **② 差样本 ($t=510$)** | `"Advantage: negative"` | `"移杯到萃取口"`（规划依然准确） | 视觉 + 移杯规划 + **`negative` 锚点** |
| **③ 30% 丢弃 ($\varnothing$)** | *（整段删除，不输入）* | `"移杯到萃取口"` | 视觉 + 移杯规划 + **无开关（平均先验）** |

*(注：到了**第 6 步真机部署**时，第 2 步的前向流程几乎完全一样，唯一区别是：$\hat{\ell}$ 由大脑自己低频自回归生成，$I_t$ 人为恒定锁死为 `"Advantage: positive"`，且完全不计算输出分支 ① 的 FAST token，只把 KV 缓存 $\mathbf{h}_t$ 供 860M 小脑 50 Hz 高频复用 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。)*

## 第 11 轮 · 提问 · 2026-12-27 10:57:31

这一步（**第 2 步：4B 大脑 VLM**）在整个重训流水线里扮演的是**“信息总编与语义中枢”**：它把第 1 步抽出来的多模态原始原料“翻译”成高层规划和注意力记忆，然后分两条路交给自己算离散损失、以及交给第 3 步的 860M 小脑去生成连续动作 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

下面严格按照 **输入（Input）→ 中间处理过程（Processing）→ 输出（Output）** 三个阶段，以咖啡任务 $t=722$ 帧为例把它的内部数据流彻底拆开：

---

### 一、输入（Input）：4B 大脑具体吃进哪些东西？

在第 1 步从混池里抽到四元组 $(\mathbf{o}_{722}, \ell, I_{722}, \mathbf{a}_{722:772})$ 后，喂给 4B Gemma 3 主干的输入按数据类型分成三块 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

1. **多模态当前观测 $\mathbf{o}_{722}$**：
   * **视觉输入**：3 路 $224 \times 224 \times 3$ 相机图像（底座全局视角 + 左手腕视角 + 右手腕视角），能看清桌上的咖啡杯、机械臂位置以及咖啡机萃取口；
   * **本体感知状态**：14 维浮点向量 $\mathbf{q}_{722} = [0.18, -0.62, \dots, 0.90]$（双臂各 6 个关节角 + 左右平行夹爪开合度）。
2. **任务文本与开关拨片 $(\ell, I_{722})$**：
   * **全局任务指令 $\ell$**：`"make espresso"`（也可附带任务元数据）；
   * **优势开关 $I_{722}$**：由第 4 步裁判算出的文本标签——好样本/救场片段喂 **`"Advantage: positive"`**，差样本喂 **`"Advantage: negative"`**（另外以 30% 概率不喂这段文本，做无条件训练）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
3. **训练期携带的两份“参考答案”（仅用于 Teacher-Forcing 监督，不给小脑看）**：
   * **子任务真值文本 $\hat{\ell}$**：比如 `"移杯到萃取口"`（`"pick up the coffee cup"`）；
   * **离散动作真值 $a^\ell_{722:772}$**：把第 1 步的 $50 \times 14$ 连续动作块 $\mathbf{a}_{722:772}$ 用 **FAST 分词器**压缩编码成一串离散 token [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 二、中间处理过程（Processing）：4B 大脑内部依次干了哪 4 件事？

#### 1. 模态编码与 Token 对齐
* 3 张图像经过视觉编码器切块（Patchify）变成视觉 token；
* 14 维关节向量 $\mathbf{q}_{722}$ 经过线性投影对齐到与文本相同的隐藏维度；
* 文本 $\ell$、$\hat{\ell}$、$I_{722}$ 经分词器映射为词嵌入。至此，图片、关节、文字全部变成同一条 Transformer 输入序列里的向量。

#### 2. 严格按“因果顺序”排座次 + 因果注意力掩码（核心机制）
所有 Token **绝不能乱序拼接**，必须严格排成如下自回归序列（论文 §V-A、§V-B）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

$$\underbrace{[\mathbf{o}_{722},\; \ell]}_{\text{① 现场与大任务}} \;\longrightarrow\; \underbrace{\hat{\ell}}_{\text{② 子任务规划}} \;\longrightarrow\; \underbrace{I_{722}}_{\text{③ 条件拨片}} \;\longrightarrow\; \underbrace{a^\ell_{722:772}}_{\text{④ 离散动作 token}}$$

在 Transformer 的**下三角因果掩码（Causal Mask）**下，**右边的词可以回头看左边，左边的词绝对看不见右边**：
* **② 看 ①**：模型根据画面 $\mathbf{o}_{722}$ 和 `"make espresso"` 推理当前该做什么，得出子任务 $\hat{\ell} = \text{"移杯到萃取口"}$。
* **② 看不见 ③（红叉弧线隔离）**：因为 $I_{722}$ 排在 $\hat{\ell}$ **后面**，所以不管你是好样本 (`positive`) 还是差样本 (`negative`)，$\hat{\ell}$ 的预测完全不受 $I_{722}$ 影响！这保证了无论开关怎么拨，大脑的高层规划（“下一步去拿杯子”）绝对稳固、不会发疯 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* **④ 可以同时看 ① + ② + ③（绿色箭头调制）**：排在后面的动作位置能同时看到“现场画面 + 要移杯子 + 开关 $I_{722}$”，因此 $I_t$ **只精准调节动作的好坏风格**，实现式（4）的条件因子分解 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
  $$\log \pi_\theta\big(\mathbf{a}_{t:t+H}, a^\ell_{t:t+H}, \hat{\ell} \mid I_t, \mathbf{o}_t, \ell\big) = \log \pi_\theta(\hat{\ell}\mid \mathbf{o}_t, \ell) + \log \pi_\theta(a^\ell_{t:t+H}\mid I_t, \mathbf{o}_t, \ell, \hat{\ell}) + \log \pi_\theta(\mathbf{a}_{t:t+H}\mid I_t, \mathbf{o}_t, \ell, \hat{\ell})$$

#### 3. 两条动作分支的“互相隔离”
注意截图右下角的细节：**大脑算的离散 FAST token $a^\ell$，并不喂给第 3 步的 860M 小脑** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)！
* **为什么要把 $a^\ell$ 和小脑隔开？** 如果训练时让小脑依赖离散 token $a^\ell$，那么真机部署时 860M 小脑就必须等 4B 大脑把几百个自回归离散动作 token 吐完才能动，控制频率根本跑不到 50 Hz！
* 让离散 $a^\ell$ 和连续 $\mathbf{a}$ 在给定 $(I_t, \mathbf{o}_t, \ell, \hat{\ell})$ 后**互相独立预测**：训练时 $a^\ell$ 用来给 4B 大脑提供干净的动作语义监督；推理时直接跳过 $a^\ell$，小脑就能立刻起跑 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

#### 4. 提取前缀 KV 缓存并挂上“知识隔离”标记
4B Gemma 3 把序列前三段 $[\mathbf{o}_{722}, \ell, \hat{\ell}, I_{722}]$ 穿过全部 Transformer 层后，每一层都会留下对应的 **Key / Value 注意力缓存 $\mathbf{h}_{722}$**；同时在输出给第 3 步的接口上挂载 **Stop-Gradient**（为后面第 4～5 步阻断连续动作噪声梯度反传做准备）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 三、输出（Output）：4B 大脑最终吐出什么？流向哪里？

前向跑完，第 2 步一共吐出**两路完全不同去向的结果**：

1. **输出分支 ①（留在 4B 大脑内部，用来算离散交叉熵 Loss）**：
   * **子任务规划损失**：$-\log \pi_\theta(\hat{\ell} \mid \mathbf{o}_{722}, \ell)$，训练大脑看图说话规划下一步；
   * **离散 FAST 动作损失**：$-\log p_\theta(a^\ell_{722:772} \mid I_{722}, \mathbf{o}_{722}, \ell, \hat{\ell})$。
   * *作用*：在后面的反向传播中，**4B 大脑只接收这两项温和的离散交叉熵梯度**，用来对齐视觉感知、子任务和好坏开关的语义，完全不被流匹配高斯噪声破坏（Knowledge Insulation）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

2. **输出分支 ②（跨模块送往第 3 步 860M 小脑的“只读上下文笔记”）**：
   * **KV 缓存激活 $\mathbf{h}_{722}$**：它是一个只读的注意力特征缓存，里面已经浓缩好了 **4 样关键信息**：
     1. 现场在哪（3 路相机图 + 14 维关节 $\mathbf{q}_{722}$）；
     2. 总目标是什么（`"make espresso"`）；
     3. 当前这一步要干嘛（$\hat{\ell} = \text{"移杯到萃取口"}$）；
     4. 这一次该用什么风格去动（$I_{722}=1$ `positive` / $I_{722}=0$ `negative` / $\varnothing$ 无条件）。
   * *去向*：直接连入第 3 步的 860M 流匹配专家，供小脑的交叉注意力层反复查询，把带噪动作精确拉回对应的动作流形 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 四、一表对比：三种场景下第 2 步的输入输出差异

| 场景切换 | 第 2 步拨片输入 $I_t$ | 大脑子任务规划 $\hat{\ell}$ | 输出给小脑的 KV 缓存 $\mathbf{h}_t$ |
| :--- | :--- | :--- | :--- |
| **① 好样本 ($t=722$)** | `"Advantage: positive"` | `"移杯到萃取口"`（不受 $I_t$ 影响） | 视觉 + 移杯规划 + **`positive` 锚点** |
| **② 差样本 ($t=510$)** | `"Advantage: negative"` | `"移杯到萃取口"`（规划依然准确） | 视觉 + 移杯规划 + **`negative` 锚点** |
| **③ 30% 丢弃 ($\varnothing$)** | *（整段删除，不输入）* | `"移杯到萃取口"` | 视觉 + 移杯规划 + **无开关（平均先验）** |

*(注：到了**第 6 步真机部署**时，第 2 步的前向流程几乎完全一样，唯一区别是：$\hat{\ell}$ 由大脑自己低频自回归生成，$I_t$ 人为恒定锁死为 `"Advantage: positive"`，且完全不计算输出分支 ① 的 FAST token，只把 KV 缓存 $\mathbf{h}_t$ 供 860M 小脑 50 Hz 高频复用 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。)*  OK 你把你说的话单独做个动图我看看

### 回答 · gemini-4-hydrogen · 2026-12-27 10:57:31 → 2026-12-27 10:58:33

已把刚才讲解 **第 2 步（4B 大脑 VLM）** 的全部内容单独做成一张**三行全宽、配齐动态流向与注意力矩阵图解的专属动图**，严格按 **输入（Input）→ 内部处理（Process）→ 输出（Output）** 拆开：

1. **第 1 行（Input 输入集结）**：左侧画出多视角观测 $\mathbf{o}_t$（3 张 $224^2$ 图 + 14 维关节 $\mathbf{q}_t$）、任务与拨片 $(\ell, I_t)$ 以及训练期参考答案 $(\hat{\ell}, \text{FAST } a^\ell)$ 三股数据流汇聚进模态编码器（Patchify / Linear Proj / Tokenizer）的动画。
2. **第 2 行（Process 内部处理）**：重点画出了**$4\times 4$ 下三角因果掩码矩阵**——红色高亮格直观标明“生成第 2 步子任务规划 $\hat{\ell}$ 时，严格屏蔽第 3 步拨片 $I_t$”，而第 4 步动作位置才同时受 $I_t$ 调制；下方紧接着画出为什么离散头 $a^\ell$ 必须用红叉和 860M 小脑隔离（否则小脑得苦等自回归吐完几百个 token，无法实现 50 Hz 控制）。
3. **第 3 行（Output 双路输出）**：动态展示 4B 大脑前向完毕后的两条分流——上方分支留在内部算温和离散交叉熵保护语义，下方分支把“现场位置 + 总目标 + 子任务 + 动作风格”四层信息浓缩成只读 KV 缓存 $\mathbf{h}_t$，越过 Stop-Gradient 红叉隔离墙送往第 3 步 860M 小脑。

你可以点击顶部按钮在 **① 好样本 ($I_{722}=1$)、② 差样本 ($I_{510}=0$)、③ 30% 丢弃 ($\varnothing$)、④ 第 6 步真机上机 ($I_t\equiv 1$)** 之间实时切换，对比观察矩阵调制格与两路输出的变化。

本轮生成的交互图：

- [pi06_step2_brain_vlm_animated](widgets/09_pi06_step2_brain_vlm_animated.html)

## 第 12 轮 · 提问 · 2026-12-27 10:59:58

第一步是变成token是吧

![msg22_1_6db74753.png](attachments/msg22_1_6db74753.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 10:59:58 → 2026-12-27 11:01:22

**是的！** 你抓得很准——你截图里的“第 1 步（模态编码）”本质上就是把**图片、关节状态、文本指令、开关拨片和参考动作**全部翻译成 **4B Gemma 3 Transformer 能看懂的统一 Token 序列（嵌入向量）**。

不过严格按 $\pi_{0.5} / \pi^{*}_{0.6}$ 和 Knowledge Insulation 的工程实现来抠细节，**不同模态变成 Token 的方式不太一样**，尤其是“14 维关节状态 $\mathbf{q}_t$”这里有一个很容易搞混的小细节 [Knowledge Insulating Vision-Language-Action Models](https://huggingface.co/buckets/huggingchat/papers-content/tree/2505/2505.23705.md?code=true#2), [huggingface.co/papers/2607.04988.md](https://huggingface.co/papers/2607.04988.md)：

1. **3 路相机图像 $\mathbf{X}_t^1, \mathbf{X}_t^2, \mathbf{X}_t^3 \;\to\;$ 视觉 Token（Continuous Visual Tokens）**
   * 送进 Gemma 3 自带的 **SigLIP 视觉编码器**，先按图像块（Patch）切分、做投影，变成一组与大模型隐藏维度一致的连续视觉 Token 序列 [Gemma 3 技术报告](https://blog.csdn.net/qq_44681809/article/details/146551251), [Aman's AI Journal](https://aman.ai/primers/ai/VLM/)。

2. **文本指令 $\ell$、拨片 $I_t$、子任务真值 $\hat{\ell}$ $\;\to\;$ 离散文本 Token**
   * 直接过 Gemma 3 的 **SentencePiece 分词器**（262K 词表），把 `"make espresso"`、`"Advantage: positive"`、`"移杯到萃取口"` 切成离散 Token ID 再查 Embedding 表 [Welcome Gemma 3](https://huggingface.co/blog/gemma3)。

3. **14 维关节与夹爪状态 $\mathbf{q}_t \;\to\;$ 怎么变成 Token？（注意在 $\pi_{0.5} / \pi^{*}_{0.6}$ 里的特殊处理！）**
   * **在早期的 $\pi_0$ 里**，确实是用线性层（Linear Projection）把连续的 14 维向量直接投影成 1 个 Token 塞进 VLM；
   * **但在 $\pi_{0.5}$ 以及 $\pi_{0.6} / \pi^{*}_{0.6}$ 的 Knowledge Insulation 配方里**，论文专门对比了三种表示（文本离散态、特殊 Token 离散态、连续线性投影），并发现直接把关节状态**每维均匀离散成 256 个分桶（bins）并编码成离散文本/特殊 Token 塞进 VLM 序列**（比如把 `[0.18, -0.62, ...]` 变成 `"151 49 ..."`），能让 4B 大脑更好地把本体状态当作语言上下文来推理（而连续状态或线性投影则直接给动作专家用或按特定变体处理）[Knowledge Insulating Vision-Language-Action Models](https://huggingface.co/buckets/huggingchat/papers-content/tree/2505/2505.23705.md?code=true#2), [huggingface.co/papers/2607.04988.md](https://huggingface.co/papers/2607.04988.md)！
   * *(顺便说一句，我上一张图里左侧方块写了个笼统的 `Linear Proj`，如果要更严谨地对应 $\pi_{0.5}/\pi_{0.6}$ 的实际做法，把 $\mathbf{q}_t$ 离散分桶进序列才是主干 VLM 最地道的编码方式！)*

4. **训练期的参考动作块 $\mathbf{a}_{t:t+50} \;\to\;$ 离散动作 Token（FAST Tokenizer）**
   * 把 $50 \times 14$ 的连续关节动作矩阵做离散余弦变换（DCT）+ 量化 + BPE 压缩，压成一小串紧凑的离散 **FAST Token $a^\ell_{t:t+50}$**，拼在序列末尾作为大模型监督信号 [Knowledge Insulating Vision-Language-Action Models](https://huggingface.co/buckets/huggingchat/papers-content/tree/2505/2505.23705.md?code=true#2), [huggingface.co/papers/2607.04988.md](https://huggingface.co/papers/2607.04988.md)。

---

**一句话总结你截图里的第一步：**
是的，它就是一个**“多模态统一 Token 化流水线”**——把相机图像（SigLIP Patch）、机器人关节状态（256 桶离散 Token）、任务文字与优势拨片（Gemma 3 Tokenizer）、以及训练动作真值（FAST Tokenizer）全部转成同维度的 Token 向量并排成一条队列，这样后面的 4B Gemma 3 Transformer 才能用同一套自回归因果注意力一起处理它们 [Knowledge Insulating Vision-Language-Action Models](https://huggingface.co/buckets/huggingchat/papers-content/tree/2505/2505.23705.md?code=true#2), [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

## 第 13 轮 · 提问 · 2026-12-27 11:02:08

这一步的输入输出是啥

![msg24_1_f6487222.png](attachments/msg24_1_f6487222.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 11:02:08 → 2026-12-27 11:02:35

如果你把第 2 步拆成 **“① 变成 Token → ② 过 4B 大脑主干（你截的这张图）→ ③ 吐出结果分流”**，那你截出来的这一步（**4B Gemma 3 Transformer 前向计算**）的输入和输出非常明确：

它吃进去的是**刚才第 1 步刚拼好的 Token 向量序列**，吐出来的是**给大模型自己算词表误差的 Logits** 以及 **给 860M 小脑读的只读 KV 缓存 $\mathbf{h}_t$** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [Knowledge Insulating Vision-Language-Action Models](https://arxiv.org/html/2505.23705#1)。

具体拆分如下（继续沿用咖啡任务 $t=722$ 帧的例子）：

---

### 一、这一步的【输入 Input】是什么？

它不再是原始像素或原始文字，而是第 1 步编码好、**严格按因果顺序排好队的 Token 嵌入向量序列 $\mathbf{E}$**，加上一张**注意力掩码矩阵 $\mathbf{M}$**：

1. **按顺序排好的 4 段 Token 向量序列 $\mathbf{E} \in \mathbb{R}^{L \times d}$**：
   $$\mathbf{E} = \Big[\;\underbrace{\mathbf{E}(\mathbf{o}_{722}, \ell)}_{\text{① 现场视觉 + 关节桶 + "make espresso"}} \;\Big|\; \underbrace{\mathbf{E}(\hat{\ell})}_{\text{② "移杯到萃取口"}} \;\Big|\; \underbrace{\mathbf{E}(I_{722})}_{\text{③ "Advantage: positive"}} \;\Big|\; \underbrace{\mathbf{E}(a^\ell_{722:772})}_{\text{④ FAST 离散动作 token}}\;\Big]$$
   * *(注：上面是**训练期**把 4 段一起喂进去做并行 Teacher-Forcing；如果是**真机部署期**，没有第 ④ 段，第 ② 段 $\hat{\ell}$ 也不是事先喂的，而是现场自回归吐出来的 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。)*

2. **下三角因果注意力掩码 $\mathbf{M} \in \{0, -\infty\}^{L \times L}$**（就是你截图左侧画的那个 $4\times 4$ 矩阵）：
   * 它强制规定：**第 ② 段 $\hat{\ell}$ 在计算时，第 ③ 段 $I_{722}$ 的位置被填成 $-\infty$（屏蔽）**；
   * 只有第 ④ 段在计算时，才能同时看到 ① + ② + ③ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 二、这一步的【输出 Output】是什么？

序列穿过 4B Gemma 3 的全部 Transformer 层之后，在出口处一分为二，吐出两样完全不同的张量 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

#### 输出 1：送往 4B 大脑词表头（LM Head）的隐藏状态与预测 Logits（留在内部）
* **具体东西**：提取序列中对应 **第 ② 段（$\hat{\ell}$）** 和 **第 ④ 段（$a^\ell_{722:772}$）** 的最后一层隐藏向量，经过线性词表投影头，输出每个 Token 位置对整个词表的概率分布（Logits）：
  * $\hat{\ell}$ 位置的预测分布：用来算“子任务规划”的交叉熵损失 $-\log \pi_\theta(\hat{\ell}\mid \mathbf{o}_{722}, \ell)$；
  * $a^\ell$ 位置的预测分布：用来算“离散动作”的交叉熵损失 $-\log p_\theta(a^\ell_{722:772}\mid I_{722}, \mathbf{o}_{722}, \ell, \hat{\ell})$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* **去向**：留在 4B 大脑内部算离散交叉熵 Loss（**真机部署时这路直接跳过不算**）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

#### 输出 2：送往第 3 步 860M 小脑的“前缀只读 KV 缓存 $\mathbf{h}_{722}$”
* **具体东西**：把 **第 ① + ② + ③ 段**（即 $[\mathbf{o}_{722},\; \ell,\; \hat{\ell},\; I_{722}]$）在 Gemma 3 **每一层 Transformer** 算出来的 **Key 和 Value 矩阵（KV Cache）** 打包抽出：
  $$\mathbf{h}_{722} = \Big\{\big(\mathbf{K}^{(l)}_{[\mathbf{o},\ell,\hat{\ell},I]},\; \mathbf{V}^{(l)}_{[\mathbf{o},\ell,\hat{\ell},I]}\big)\Big\}_{l=1}^{N_{\text{layers}}}$$
* **两个关键过滤/保护操作**（截图下半部分与右侧第 4 点）：
  1. **剔除第 ④ 段 $a^\ell$**：绝对不把 FAST 离散动作 token 的 KV 放进 $\mathbf{h}_{722}$ 里，确保 860M 小脑完全不依赖离散动作，真机才能直接 50 Hz 起跑 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)；
  2. **套上 `stop_gradient(...)`（红叉隔离）**：只准 860M 小脑去“读”这份 KV 缓存做前向计算，反向传播时梯度传到这层接口直接归零，绝不倒灌回 4B 大脑 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [Knowledge Insulating Vision-Language-Action Models](https://huggingface.co/buckets/huggingchat/papers-content/tree/2505/2505.23705.md?code=true#1)。

---

### 一句话串起前后三格的“交接棒”

* **第 1 格（变成 Token）**：原始图文/关节/文本 $\;\Longrightarrow\;$ **排好队的向量序列 $\mathbf{E}$**
* **第 2 格（你截的这步）**：**向量序列 $\mathbf{E}$ ＋ 因果掩码 $\mathbf{M}$** $\;\Longrightarrow\;$ **① 离散词表 Logits（内部算 CE） ＋ ② 带红叉的只读 KV 缓存 $\mathbf{h}_t$（不含 $a^\ell$）**
* **第 3 格（输出去向）**：把这两份输出分别交给 **4B 自身优化器（离散 CE）** 和 **第 3 步 860M 小脑专家（只读条件 $\mathbf{h}_t$）**。

## 第 14 轮 · 提问 · 2026-12-27 11:03:35

OK 那你之前完整的这个图 输入输出不明白 我觉得你这个文字解释的挺明白的  你参考一下重新改一下图

![msg26_1_b9cd11e7.png](attachments/msg26_1_b9cd11e7.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 11:03:35 → 2026-12-27 11:04:57

已经把整张动图严格按照你认可的**“三格交接棒”逻辑（第 1 格变 Token $\to$ 交接棒 ① $\to$ 第 2 格过 4B 主干与掩码 $\to$ 交接棒 ② $\to$ 第 3 格双路输出去向）**重画完成，每一格右侧都明确标出了 **输入 Input / 处理 Process / 输出 Output** 三栏：

1. **第 1 格（多模态变成 Token 序列）**：
   * 左侧画出 4 条原始模态（3 路相机图 $\to$ **SigLIP Patch**、14 维关节 $\to$ **256 桶离散化**、文本与拨片 $\to$ **Gemma 3 分词**、动作块 $\to$ **FAST 压缩**）动态汇成右侧按因果排好座次的 4 段队列 $\mathbf{E} = [\mathbf{E}(\mathbf{o}_t,\ell) \mid \mathbf{E}(\hat{\ell}) \mid \mathbf{E}(I_t) \mid \mathbf{E}(a^\ell)] \in \mathbb{R}^{L\times d}$；
   * 同步把关节状态编码修正为 $\pi_{0.5} / \pi^{*}_{0.6}$ 实际使用的 **256 桶均匀离散化**。
2. **交接棒 ① ＋ 第 2 格（过 4B Gemma 3 主干与掩码）**：
   * 输入就是刚才排好队的 $\mathbf{E}$ 和下三角因果掩码 $\mathbf{M}$；
   * 中间画出扫描中的 $4\times 4$ 掩码矩阵（红框直观标出生成 $\hat{\ell}$ 时屏蔽 $I_t$ 为 $-\infty$），并在出口处把第 ④ 段 FAST token $a^\ell$ 剔除、挂上 `stop_gradient`；
   * 输出一分为二：**词表 Logits**（② 和 ④ 位置）＋ **不含 $a^\ell$ 且带红叉的前缀只读 KV 缓存 $\mathbf{h}_t$**。
3. **交接棒 ② ＋ 第 3 格（双路输出各自去向）**：
   * 上路 **词表 Logits** 流向 **4B 自身优化器**算温和离散交叉熵（真机部署时切换按钮可看到这一路直接跳过）；
   * 下路包含“现场 / 总目标 / 规划 / 风格”4 层笔记的 **KV 缓存 $\mathbf{h}_t$** 流向 **860M 小脑专家**的 Cross-Attention，连线上用红叉标明反传梯度归零，只准前向只读。

本轮生成的交互图：

- [pi06_step2_io_handoff_v2](widgets/10_pi06_step2_io_handoff_v2.html)

## 第 15 轮 · 提问 · 2026-12-27 11:12:28

改改符号 成Latex 然后挺多符号我看着别扭

### 回答 · glm-5.3-flash · 2026-12-27 11:12:28 → 2026-12-27 11:17:05

已全面排查并统一了数学排版，重点修掉了你看着别扭的三类问题：

1. **统一数学字体族**：所有公式改用专门的数学衬线字体栈（`Cambria Math → STIX Two Math → Latin Modern → Times`），变量斜体（$\mathbf{o}_t$、$\ell$、$I_t$、$a^\ell$、$\mathbf{h}_t$、$f_\theta$）、向量/矩阵正粗体（$\mathbf{E}$、$\mathbf{M}$、$\mathbb{R}$、$\mathbb{N}$）严格区分，不再混用普通无衬线字体导致符号气质不统一。
2. **修正上下标基线错位**：之前 `<sub>` 嵌 `<sup>`（如 $a_{t:t+H}^{\ell}$、$\mathbf{V}^{(l)}$）会出现下标悬挂、上标下沉的错位感；现在用相对定位精调了 sub/sup 的垂直偏移，嵌套上下标（$\mathbf{h}_{722} = \{(\mathbf{K}^{(l)}, \mathbf{V}^{(l)})\}_{l=1}^{N}$）也能对齐在同一基线上。
3. **正文与 SVG 内符号全部 LaTeX 化**：右侧 Input/Process/Output 三栏里的公式（如 $\mathbf{E} = [\mathbf{E}(\mathbf{o}_{722},\ell) \mid \mathbf{E}(\hat{\ell}) \mid \mathbf{E}(I_{722}) \mid \mathbf{E}(a_{722:772}^{\ell})]$、$\mathbf{M} \in \{0, -\infty\}^{L\times L}$、$\nabla_{\mathrm{FM}\to\mathrm{VLM}} = 0$、$\omega \sim \mathcal{N}(\mathbf{0}, \mathbf{I})$）全部重排；SVG 图内的短标签也统一改成衬线斜体上下标（如 $\mathbf{q}_t \in \mathbb{R}^{14}$、$\mathbf{a}_{t:t+50}$、$\mathbf{E}(a^{\ell})$），去掉了之前 `a^ℓ`、`Iₜ` 这类半 Unicode 半混合的别扭写法。

切换 **① 好样本 / ② 差样本 / ③ 30% 丢弃 / ④ 第 6 步上机** 四种模式，或点顶部三个格子和“自动播放 3 步”，可以对照检查每格的公式与符号是否已经顺手。如果还有哪个具体符号看着别扭（比如想要 $\hat{\ell}$ 换成 $\ell^{\text{sub}}$、或把 $a^{\ell}$ 换成 $\tilde{a}$ 这类记号偏好），告诉我具体是哪一个，我单独给你调。

本轮生成的交互图：

- [pi06_step2_io_handoff_latex_polish](widgets/11_pi06_step2_io_handoff_latex_polish.html)

## 第 16 轮 · 提问 · 2026-12-27 11:17:52

这俩El有区别么

![msg30_1_ff011a6f.png](attachments/msg30_1_ff011a6f.png)

### 回答 · glm-5.3-flash · 2026-12-27 11:17:52 → 2026-12-27 11:18:24

**有区别，而且是两个完全不同的东西**——帽子 ˆ 就是用来区分它们的：

$$\underbrace{\ell}_{\text{人给的输入}} \quad\neq\quad \underbrace{\hat{\ell}}_{\text{模型自己预测的输出}}$$

| | $\ell$（不带帽子） | $\hat{\ell}$（带帽子） |
| :--- | :--- | :--- |
| **它是什么** | **全局任务指令**（人类输入的 language conditioning） | **模型预测出的“下一步子任务”文本** |
| **例子** | `"make espresso"`（做一杯浓缩咖啡，可附元数据 $s$，论文记作 $\ell = \ell_t + s$） | `"移杯到萃取口"` / `"pick up the coffee cup"` |
| **谁产生** | 人类/任务配置**事先给定**，是序列第 ① 段的**输入** | 4B 大脑**自回归生成**（训练时 Teacher-Forcing 对照真值，真机时模型自己吐），是序列第 ② 段 |
| **在序列 $\mathbf{E}$ 里的位置** | $[\,\mathbf{E}(\mathbf{o}_t, \ell)\,]$ ← 括号**里面**，当条件用 | $\mathbf{E}(\hat{\ell})$ ← 单独占一段，是要被**生成**的对象 |
| **有没有 Loss** | ❌ 没有（它就是条件，不用学） | ✅ 有：$-\log \pi_\theta(\hat{\ell} \mid \mathbf{o}_t, \ell)$（论文 §V-A 的离散输出之一） |
| **因果掩码视角** | 排在最前，谁都能看见 | 排在 $\ell$ 之后、$I_t$ 之前；它看不见后面的 $I_t$，但会被后面的动作看见 |

**为什么要用帽子 ˆ？** 这是统计/机器学习的通用记号习惯：**帽子 = 估计量/预测值**（比如 $\hat{x}$ 是对真值 $x$ 的估计）。这里 $\hat{\ell}$ 表示“大脑根据画面 $\mathbf{o}_t$ 和指令 $\ell$ **猜出来**的当前子任务”，而不是那个已知的原始指令。

**两者的关系（为什么先后顺序不能反）**：$\hat{\ell}$ 是“看图 + 听指令”之后推理出来的中间结论——先有 $\ell = $ `"make espresso"`，大脑看完 $\mathbf{o}_{722}$ 才规划出 $\hat{\ell} = $ `"移杯到萃取口"`；而且因为动作排在 $\hat{\ell}$ **之后**生成，动作专家实际上是被这个预测子任务条件化引导的（论文 §V-A：*actions are generated after $\hat{\ell}$, so action generation is effectively conditioned on this predicted sub-task*）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

一句话记忆：**$\ell$ 是“顾客点单”，$\hat{\ell}$ 是“厨师看单后决定先干哪一步”**——所以序列里一个在括号里当条件，一个单独占一段被生成。

## 第 17 轮 · 提问 · 2026-12-27 11:21:17

OK 那你在完整的图上具体说明一下 多说点

### 回答 · glm-5.3-flash · 2026-12-27 11:21:17 → 2026-12-27 11:26:09

已把 $\ell$（顾客点单）与 $\hat{\ell}$（厨师看单后的决策）的完整对比**直接嵌进了完整六步流程图**里，重点强化在第 2 步 Block：

**第 2 步 Block 新增的内嵌详解（随四种场景实时切换）：**
* **左右双卡对比**：
  * 左卡 $\ell$（不带帽）：全局任务指令 `"make espresso"`——序列第①段的**输入条件**，角色是“顾客点单”，**无 Loss**；
  * 右卡 $\hat{\ell}$（带帽）：模型**自回归生成**的子任务 `"移杯到萃取口"`——第②段的**被生成对象**，角色是“厨师看单后的决策”，**有 CE Loss** $-\log \pi_\theta(\hat{\ell}\mid \mathbf{o}_t,\ell)$。
* **因果链动画条**：$(\mathbf{o}_t, \ell) \to \hat{\ell} \to I_t \to \text{动作}$，动态光点演示“帽子来自看图+听指令后的推理”。
* **掩码可见性小图**：红叉标明 $\hat{\ell}$ 看不见排在后面的 $I_t$（规划绝对稳固）；动作位置才同时看 $\hat{\ell} + I_t$。
* **场景差异文案**：好样本/差样本/30% 丢弃/真机部署四种模式下，右侧 Input/Process/Output 三栏同步更新（例如差样本模式下强调“$\ell$ 同一点单不变、$\hat{\ell}$ 规划依旧准确、只有动作风格换到 $I_t=0$ 反面轨道”；丢弃模式下强调“序列少一段，退化为标准 $\pi_{0.6}$ 前向”）。

其余 5 个 Block（样本池、流匹配、梯度分账、对照与丢弃、部署与回底座）也都把符号统一为 LaTeX 衬线排版，并在 Process 栏里补了与 $\ell/\hat{\ell}$ 衔接的说明（例如第 3 步小脑查询的是 KV 缓存里的 $\hat{\ell}$ 与 $I_t$ 锚点，第 4 步红叉保护的是写有 $\hat{\ell}$ 的大脑）。

本轮生成的交互图：

- [pi06_ell_vs_lhat_embedded](widgets/12_pi06_ell_vs_lhat_embedded.html)

### 回答 · gemini-4-hydrogen · 2026-12-27 11:30:11 → 2026-12-27 11:32:32

我已经把 **$\ell$ 和 $\hat{\ell}$ 的全部差异与配合机制** 直接嵌进了上面这张完整的 6 步架构图里：顶部加了全局对照卡，第 2 步专门画出了“同一句 $\ell$ 下随画面推进切换不同 $\hat{\ell}$”的时间线和 $4\times 4$ 因果掩码矩阵，并把这一对符号一直贯通到了第 3 步小脑查询、第 4 步三项 Loss、第 5 步对比抽屉和第 6 步真机异步刷新。

下面结合完整流程，把 **$\ell$ 和 $\hat{\ell}$ 为什么必须拆成两个符号、各自在 1～6 步（以及前面裁判 $V$）里承担什么角色** 再往深处讲透：

---

### 一、先看一个全局对比：$\ell$、$\hat{\ell}$ 和 $I_t$ 是三层不同时间尺度的“指挥官”

在 $\pi^{*}_{0.6}$ 面对的做浓缩咖啡、叠复杂衣物、折纸箱等长程任务（一条轨迹长达 5～15 分钟）里，策略实际上靠**三层节拍完全不同的语言信号**协同工作 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

1. **最顶层 $\ell$（整集不动的“总任务 / 顾客点单”）**：
   * 论文 §V-A 写成 $\ell = \ell_t + s$，由总任务提示词（如 `"make espresso"`）和附加元数据 $s$ 组成 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
   * 在整段几分钟的录像里，**$\ell$ 从第 0 帧到第 $T$ 帧一个字都不变**。它是条件输入，所以**没有针对 $\ell$ 的预测 Loss**。
2. **中间层 $\hat{\ell}$（随画面跳变的“当前子任务 / 厨师拆步骤”）**：
   * 随着机械臂往前推进，4B 大脑盯着当前三路画面 $\mathbf{o}_t$ 和总指令 $\ell$，自回归吐出眼下该做的这一步（比如 $t=100$ 吐出 `"抓手柄磨豆"`，$t=722$ 吐出 `"移杯到萃取口"`，$t=900$ 吐出 `"按萃取键"`）。
   * 它是一个**需要模型去学的输出**，因此有自己的规划交叉熵损失 $-\log \pi_\theta(\hat{\ell} \mid \mathbf{o}_t, \ell)$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
3. **最底层拨片 $I_t$（50 Hz 逐帧波动的“执行好坏开关 / 驾驶模式”）**：
   * 哪怕都在做同一句 $\hat{\ell} = \text{"移杯到萃取口"}$，机器人这一秒动作是快稳直达（$I_t=1$）还是犹豫晃动（$I_t=0$），完全由 $I_t$ 区分。

---

### 二、顺着完整流程，追踪 $\ell$ 与 $\hat{\ell}$ 在每一步的具体变化

#### 1. 在第 1～2 步（数据准备与 4B 大脑内部）
* **Token 排座次**：第 1 步把四块原料编码成向量序列 $\mathbf{E} = \big[\mathbf{E}(\mathbf{o}_t, \ell) \;\big|\; \mathbf{E}(\hat{\ell}) \;\big|\; \mathbf{E}(I_t) \;\big|\; \mathbf{E}(a^\ell_{t:t+H})\big]$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* **为什么 $\ell$ 放在最左边、$\hat{\ell}$ 放中间、$I_t$ 放后面？**
  * 看图里第 2 步的因果掩码矩阵 $\mathbf{M}$：
    * 第 ② 行的 $\hat{\ell}$ **能看见**第 ① 列的 $(\mathbf{o}_t, \ell)$——这是理所当然的，不知道总任务是 `"make espresso"`，大脑就不可能猜出下一步要移咖啡杯；
    * 第 ② 行的 $\hat{\ell}$ **被红框强制屏蔽掉**第 ③ 列的 $I_t$（权重填 $-\infty$）——这保证了**“该干什么事（$\hat{\ell}$）”与“这一步表现好不好（$I_t$）”彻底解耦** [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。否则训练时见到差样本 $I_t=0$，大脑可能学歪，甚至真机锁死 $I_t=1$ 时为了图快而跳过关键子步骤（比如不压粉直接萃取）。

#### 2. 在第 3 步（860M 小脑如何同时受 $\hat{\ell}$ 和 $I_t$ 指导？）
* 4B 大脑出口处把第 ④ 段的离散 $a^\ell$ 剔除，只把前 3 段 $(\mathbf{o}_t, \ell, \hat{\ell}, I_t)$ 的 KV 缓存 $\mathbf{h}_t$ 交给 860M 小脑 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* **小脑为什么非常需要 $\hat{\ell}$？** 因为 860M 小脑的视野只有眼前 1 秒（$H=50$ 步）的连续轨迹。在长程任务里，有时候画面看起来很像（比如手都悬在咖啡机上方），光靠一句笼统的 $\ell = \text{"make espresso"}$ 根本分不清现在是要去“拿手柄”还是“接咖啡”；大脑给它的 $\hat{\ell} = \text{"移杯到萃取口"}$ 直接帮小脑把搜索范围锁定到了唯一正确的局部动作流形上，然后再按 $I_t=1$ 挑出其中最快最稳的那一条去噪速度场 $f_\theta$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

#### 3. 在第 4 步（三项纯监督 Loss 各管谁？）
把第 2 步（大脑）和第 3 步（小脑）的误差合起来，论文 §V-A 与 Eq. (4) 的完整训练目标其实由**三项独立又互补的纯监督误差**组成 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：
$$\mathcal{L}_{\text{total}}(\theta) = \underbrace{-\log \pi_\theta(\hat{\ell} \mid \mathbf{o}_t, \ell)}_{\text{① 子任务规划 Loss（更新大脑）}} \;+\; \underbrace{-\log p_\theta(a^\ell_{t:t+H} \mid I_t, \mathbf{o}_t, \ell, \hat{\ell})}_{\text{② 离散动作 Loss（更新大脑）}} \;+\; \underbrace{\alpha_\eta \big\|(\omega - \mathbf{a}_{t:t+H}) - f_\theta(\mathbf{a}^{\eta,\omega}_{t:t+H}, I_t, \mathbf{o}_t, \ell, \hat{\ell})\big\|^2}_{\text{③ 流匹配连续 Loss（红叉挡住大脑，只更新小脑）}}$$
*(外加 30% 丢弃 $I_t$ 时的无条件对应项。)*
* 你看这个式子就能彻底分清：
  * **$\ell$** 永远只出现在条件符号 `|` 的**右边**；
  * **$\hat{\ell}$** 先在 ① 里作为**被监督的输出**（在 `|` 左边）训练大脑拆解子任务，接着在 ② 和 ③ 里站到 `|` **右边**，化身指导动作生成的条件 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)！

#### 4. 在第 6 步真机部署（为什么一快一慢异步跑？）
* **训练期**：$\hat{\ell}$ 是数据集里现成标好的文本，直接跟 $\mathbf{o}_t, \ell$ 一起并行喂进大脑（Teacher-Forcing）。
* **真机上机期**：没有真值了，全靠 4B 大脑自己看图生成 $\hat{\ell}$。但 4B 大模型自回归吐词比较慢，而机械臂控制需要 **50 Hz**（每 20 毫秒出一步）。
  * 于是论文利用 $\hat{\ell}$ 变化很慢的物理特性，让 4B 大脑**低频刷新 $\hat{\ell}$**（例如几秒钟换一个子任务阶段时才重算一次并更新 KV 缓存 $\mathbf{h}_t$）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)；
  * 只要 $\hat{\ell}$ 还在当前阶段，860M 小脑就拿着这份缓存**锁死 $I_t\equiv 1$、跳过离散 $a^\ell$**，以 50 Hz 高频狂跑 10 步 ODE 去噪 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [The π series](http://note.zhangyidi.tech/Papers/RobotLearning/pi_series/#__codelineno-2-10#1)。

---

### 三、顺便补一个容易搞混的点：前面算 $A_t$ 的 670M 裁判 $V$ 看的是 $\ell$ 还是 $\hat{\ell}$？

答案是：**裁判 $V(\mathbf{o}_t, \ell)$ 只输入全局指令 $\ell$，预测的是“距离整集任务 $\ell$ 最终成功还剩多少步”**（论文 §V-C）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
* **为什么不以单个子任务 $\hat{\ell}$ 作为 $V$ 的终点？** 因为有些局部动作虽然把当前子任务 $\hat{\ell}$ 做得飞快，但把杯子放歪了导致下一个子任务花双倍时间补救甚至整集失败。让 $V(\mathbf{o}_t, \ell)$ 盯住全局终点 $\ell$，才能确保第 4 步贴出来的 $I_t=1$ 真正服务于整场任务的高吞吐与高成功率！

本轮生成的交互图：

- [pi06_step5_complete_with_ell_detail](widgets/13_pi06_step5_complete_with_ell_detail.html)

## 第 18 轮 · 提问 · 2026-12-27 11:33:07

第一步还是先参考原来的画法吧

![msg35_1_0f96a054.png](attachments/msg35_1_0f96a054.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 11:33:07 → 2026-12-27 11:35:25

已按你的要求调整完成：把 **第 1 步** 还原成你原本喜欢的“三源混池 ＋ 咖啡机轨迹动图 ＋ 观测张量可视化”画法，同时把多模态 Token 化顺延整合进 **第 2 步**，让“数据来源”和“模型内部处理”的边界更清晰：

1. **第 1 步（专注“原料从哪来、长什么样”）**：
   * 保留顶部三源混池（人类遥操作示范、策略自主试错、人工救场强制 $I_t=1$）、左下咖啡机双轨动图，以及右下直观的观测张量 $\mathbf{o}_t$（3 路 $224\times 224$ 图像、14 维关节+夹爪柱状图、$50\times 14$ 维动作块），不再在第一步提前混入编码器细节。

2. **第 2 步拆成 `2A`（Token 化）＋ `2B`（$\ell$ 与 $\hat{\ell}$ 辨析、掩码及分流）**：
   * **上半部分 `2A`**：用“原始输入 $\to$ 编码器 $\to$ 序列 $\mathbf{E}$”三列图，展示图像（SigLIP Patch）、14 维关节 $\mathbf{q}_t$（256 桶离散化）、文本与拨片（Gemma 3 分词）、动作块（FAST 压缩）如何按因果序拼成 $\mathbf{E} = [\mathbf{E}(\mathbf{o}_t,\ell) \mid \mathbf{E}(\hat{\ell}) \mid \mathbf{E}(I_t) \mid \mathbf{E}(a_{t:t+H}^{\ell})]$ [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [Knowledge Insulating Vision-Language-Action Models](https://huggingface.co/buckets/huggingchat/papers-content/tree/2505/2505.23705.md?code=true#2)。
   * **下半部分 `2B`**：把全局总指令 $\ell$（整集固定为 `"make espresso"`）与大脑看图预测的子任务 $\hat{\ell}$（随 $t=100 \to 722 \to 900$ 依次切为 `"抓手柄磨豆" → "移杯到萃取口" → "按萃取键"`）直接画在上方对照条中，紧接 $4\times 4$ 下三角掩码矩阵（屏蔽 $I_t$ 以保护 $\hat{\ell}$）和出口分流（内部算 CE vs 剔除 $a^{\ell}$、套 `stop_gradient` 导出只读 KV 缓存 $\mathbf{h}_t$）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

3. **顺手修齐了整张图里的符号渲染**：
   * 重新校准了 $\hat{\ell}$ 的顶帽定位，以及同时带上下标的 $a_{722:772}^{\ell}$ 对齐基线，并在第 3～6 步延续了同一套符号与具体算例，方便你切换顶部四种场景从头到尾对照追踪。

本轮生成的交互图：

- [pi06_step5_master_refined](widgets/14_pi06_step5_master_refined.html)

## 第 19 轮 · 提问 · 2026-12-27 12:21:30

这个换行看得我不太舒服

![msg37_1_aba232a3.png](attachments/msg37_1_aba232a3.png)

### 回答 · glm-5.3-flash · 2026-12-27 12:21:30 → 2026-12-27 12:28:35

已经把换行问题修好了——你截图里最难受的是 **公式和数字在行尾被硬生生撕开**（比如 `q₇₂₂ = [0.18, −0.62, ..., 0.90] ∈ ℝ¹⁴` 断在半截、`a₇₂₂:₇₇₂ ∈ ℝ⁵⁰ˣ¹⁴` 又孤零零掉到下一行开头）。这次给所有数学表达式整体加了 `white-space: nowrap` 处理，规则变成：

1. **公式作为一个整体参与换行**：像 $\mathbf{q}_{722} = [0.18, -0.62, \dots, 0.90] \in \mathbb{R}^{14}$、$\mathbf{a}_{722:772} \in \mathbb{R}^{50\times 14}$、$\mathbf{E} = [\mathbf{E}(\mathbf{o}_{722}, \ell) \mid \mathbf{E}(\hat{\ell}) \mid \mathbf{E}(I_{722}) \mid \mathbf{E}(a_{722:772}^{\ell})]$ 这类表达式，现在**要么整体留在本行，要么整体挪到下一行**，绝不会再从 `∈`、`=` 或向量中间断裂。
2. **同时把长句改成“叙述 + 公式”节奏**：第 1 步的输入说明从原来一条塞满公式的长句，改成先讲数据来源、再单独一句给数值算例，让每个公式前后都有自然的中文断句点，即使换行也是落在词语边界而不是符号中间。
3. **顺带修掉了之前 $a_{722:772}^{\ell}$ 上下标堆叠时基线偏高的小问题**，并保持 $\hat{\ell}$ 的帽子渲染正确。

现在切换 **① 好样本 / ② 差样本 / ③ 30% 丢弃 / ④ 第 6 步上机** 四种模式（以及点“自动播放 6 步”看流程高亮），文字块里的公式换行都会是干净的了。如果你还觉得某一处断行位置不理想（比如希望某个卡片更宽一点让整句不换行），直接指给我，我按卡片单独调宽度。

本轮生成的交互图：

- [pi06_step5_master_refined_v2](widgets/15_pi06_step5_master_refined_v2.html)

## 第 20 轮 · 提问 · 2026-12-27 12:29:44

子任务 ℓ 也要具体举例

### 回答 · glm-5.3-flash · 2026-12-27 12:29:44 → 2026-12-27 12:37:00

已经把 **$\ell$（总任务）和 $\hat{\ell}$（子任务）的具体举例**补进图中，用的是论文实验评测的三大真实任务（§VI-A）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)：

1. **顶部全局对照卡**：直接列出三大任务的 $\ell \Rightarrow \hat{\ell}$ 全链条——
   * **做咖啡**：$\ell = $ `"make espresso"` ⇒ $\hat{\ell}$ 依次为 `"抓手柄磨豆" → "压粉" → "把手柄锁进萃取口" → "移杯到萃取口" → "按萃取键接咖啡" → "端杯上桌"`；
   * **折纸箱**：$\ell = $ `"assemble the box"` ⇒ `"提起侧板立起箱体" → "折叠小翼" → "贴标签" → "放入料箱"`；
   * **叠衬衫**：$\ell = $ `"fold the button-up shirt"` ⇒ `"抚平领口" → "对齐双袖" → "左右对折" → "叠放到衣堆"`。
2. **第 2B 格升级成三行任务时间线**：每行一个任务（咖啡 / 纸箱 / 衬衫），直观展示**固定的 $\ell$ 下，$\hat{\ell}$ 随画面帧号（$t=100 \to 722 \to 900$ 等）一段段推进切换**——这正是 $\ell$ 与 $\hat{\ell}$ 最本质的区别：一个整集不变，一个随画面步步刷新。
3. **第 3～6 步的文字说明同步举例化**：比如第 3 步讲“大脑已把 5～15 分钟的做咖啡长程任务拆成‘移杯到萃取口’这一子任务 $\hat{\ell}$”；第 6 步讲“真机上 $\hat{\ell}$ 由大脑低频自回归现想：咖啡从磨豆切到移杯再切到萃取，纸箱从立板切到贴标签，衬衫从抚平领口切到左右对折，而 $\ell$ 全程一字不变”。

另外之前关于 **670M 裁判 $V$ 只看 $\ell$ 不看 $\hat{\ell}$** 的补充说明也依然成立：价值函数 $V(\mathbf{o}_t, \ell)$ 预测的是“距离**整场任务**成功还剩多少步”，而不是“当前子任务还差多少”——否则会出现把当前子任务做得飞快、却为下一个 $\hat{\ell}$ 埋雷的假好样本 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

本轮生成的交互图：

- [pi06_step5_master_refined_v3](widgets/16_pi06_step5_master_refined_v3.html)

## 第 21 轮 · 提问 · 2026-12-27 12:37:13

这个是输入对吧，M我也知道 然后下一步怎么处理  具体通过神经网络怎么处理 侧重强调输入和输出是什么 (重点讲解输出是啥 )就画下一步的动图就可以 我一步步看

![msg41_1_8f64a9e1.png](attachments/msg41_1_8f64a9e1.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 12:37:13 → 2026-12-27 12:38:42

**对！你截图里的就是序列 $\mathbf{E}$ 与因果掩码 $\mathbf{M}$ 的输入准备完毕。** 现在这张单独的动图专门只放大“下一步”——也就是 **$\mathbf{E}$ 和 $\mathbf{M}$ 真正送进 4B Gemma 3 神经网络里面算了什么，以及到底吐出了哪两路输出**，共拆成 4 步可点播：

1. **吃进输入（$\mathbf{E}$ 和 $\mathbf{M}$）**：在训练期，4 段序列 $\mathbf{E} \in \mathbb{R}^{L\times d}$ 是一次性并行喂进网络的，而不是一个词一个词生成。
2. **穿过 $N$ 层 Transformer Block（$\text{Softmax}(\mathbf{Q}\mathbf{K}^\top/\sqrt{d_k} + \mathbf{M})\mathbf{V}$）**：
   * 在每一层里，先投影出 $\mathbf{Q}, \mathbf{K}, \mathbf{V}$，算注意力得分时加上掩码 $\mathbf{M}$——因为 $\mathbf{M}$ 在第 ② 行把第 ③ 列 $I_t$ 填成了 $-\infty$，所以不管过多少层，第 ② 段的子任务规划 $\hat{\ell}$ 都融合不到 $I_t$ 的信息；
   * 与此同时，每一层刚算好的前 3 段 $(\mathbf{K}^{(l)}, \mathbf{V}^{(l)})$ 会被旁路存下来 [Gemma 3 · Hugging Face](https://huggingface.co/docs/transformers/model_doc/gemma3), [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
3. **出口左右切分 & 重点拆解 Output 1 vs Output 2（看下方两张并排卡片）**：
   * **Output 1：词表概率 Logits（留在 4B 大脑自己用）**——只取**最后一层**隐状态 $\mathbf{H}^{(N)}$ 乘上词表头 $\mathbf{W}_{\text{lm}} \in \mathbb{R}^{d\times|\mathcal{V}|}$，算出第 ② 段子任务 $\hat{\ell}$ 和第 ④ 段离散 FAST 动作 $a^{\ell}$ 对 262K 词表的预测概率，用来算温和的离散交叉熵 Loss；**这一路绝不传给 860M 小脑**，而且真机部署时直接跳过生成 FAST token [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [Welcome Gemma 3](https://huggingface.co/blog/gemma3)。
   * **Output 2：前缀只读 KV 缓存 $\mathbf{h}_t$（跨模块送往第 3 步 860M 小脑）**——取**全部 $N$ 层**前 3 段（① $\mathbf{o}_t,\ell$ + ② $\hat{\ell}$ + ③ $I_t$）留下的 $\{(\mathbf{K}_{1:L_{\text{pre}}}^{(l)}, \mathbf{V}_{1:L_{\text{pre}}}^{(l)})\}_{l=1}^{N}$，**彻底扔掉第 ④ 段 $a^{\ell}$** 并套上 `stop_gradient(·)` 红叉 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [Knowledge Insulating Vision-Language-Action Models](https://huggingface.co/buckets/huggingchat/papers-content/tree/2505/2505.23705.md?code=true#1)。第 3 步小脑拿着自己的带噪动作 $\mathbf{Q}_{\text{exp}}$ 来和这里的 $\mathbf{K}$ 做匹配、再从 $\mathbf{V}$ 里抽出特征和好坏开关信号。

你可以点顶部 **1 → 2 → 3 → 4** 步（或切换 **① 好样本 / ② 差样本 / ③ 真机部署**）一步步看完这一格，确认彻底看懂之后告诉我，我们再接着放大下一格（**第 3 步：860M 小脑专家拿着 $\mathbf{h}_t$ 具体怎么算 Flow Matching**）！

本轮生成的交互图：

- [pi06_step2b_neural_forward_detail](widgets/17_pi06_step2b_neural_forward_detail.html)

## 第 22 轮 · 提问 · 2026-12-27 12:43:10

![msg43_1_6269cc40.png](attachments/msg43_1_6269cc40.png)

### 回答 · glm-5.3-flash · 2026-12-27 12:43:10 → 2026-12-27 12:46:21

找到病根了：上一版里我为了排版 $a_{722:772}^{\ell}$ 的“上下标堆叠”和 $\hat{\ell}$ 的帽子，用了自定义的绝对定位 span——这类元素在浏览器里会**脱离正常文字流**，于是每遇到一个公式就强制换行，把一句话拆成了你截图里那种“一行一个碎片”的惨状。

这次已彻底重写排版方案：

1. **全部改用原生 HTML `<sub>` / `<sup>` 标签**：像 $a_{722:772}^{\ell}$、$\mathbf{K}^{(l)}_{1:L_{\text{pre}}}$、$\mathbf{W}_{\text{lm}} \in \mathbb{R}^{d\times|\mathcal{V}|}$、$\mathbf{Z} \in \mathbb{R}^{L\times|\mathcal{V}|}$ 这些公式现在跟着文字**自然流式排版**，与中文混排在同一行内，只在句子自然边界换行；
2. **$\hat{\ell}$ 保留 CSS 帽子**但不再使用会断流的堆叠结构，帽子和 $\ell$ 紧贴在一起随文字流动；
3. **输出 1 / 输出 2 两张卡片改成列表式排版**：每条要点（怎么算的 → 物理含义①② → 去向 / 为什么要 K 又要 V → 关键保护）各自成为独立条目，长公式只出现在条目内部，行宽利用率和可读性都恢复正常。

内容本身没变：上半部分仍是 **$\mathbf{E}$ 和 $\mathbf{M}$ 进网络后的 4 步动画**（吃进输入 → 过 $N$ 层 $\text{Softmax}(\mathbf{Q}\mathbf{K}^\top/\sqrt{d_k} + \mathbf{M})\cdot\mathbf{V}$ → 出口切分 → 两路输出汇总），下半部分仍是 **Output 1（词表 Logits，留在 4B 算离散 CE）** 与 **Output 2（前缀只读 KV 缓存 $\mathbf{h}_t$，剔除 $a^{\ell}$、套 `stop_gradient`、送给 860M 小脑）** 的重点对比。你可以切换 ① 好样本 / ② 差样本 / ③ 真机部署 三种模式检查排版。

本轮生成的交互图：

- [pi06_step2b_outputs_flow_fixed](widgets/18_pi06_step2b_outputs_flow_fixed.html)

## 第 23 轮 · 提问 · 2026-12-27 12:50:32

词表是干嘛的 将来要怎么用

![msg45_1_c0c8a697.png](attachments/msg45_1_c0c8a697.png)

### 回答 · glm-5.3-flash · 2026-12-27 12:50:32 → 2026-12-27 12:51:58

**一句话：词表（Vocabulary）就是 4B Gemma 3 内置的一张“262,144 行的双向通用大字典”**——输入侧当**查表字典**用，输出侧当**打分考卷**用。它是大脑能“读懂文字”和“开口说话”的唯一媒介 [Welcome Gemma 3](https://huggingface.co/blog/gemma3)。

对照上面这张双向图，把它讲透：

---

### 一、它是什么：一张 262K 行的大表

Gemma 3 用 SentencePiece 分词器把任何文字切成 token，每个 token 对应词表里的一个**编号 ID**（共约 262,144 条，覆盖多语言文本和特殊符号）[Welcome Gemma 3](https://huggingface.co/blog/gemma3)。在 $\pi^{*}_{0.6}$ 里，FAST 离散动作 token 也是作为**特殊条目**预先加进这张表的 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。

---

### 二、现在（输入侧）：当“查表字典”用——Embedding 查表

序列 $\mathbf{E}$ 里的**每一段文字原料，本质都是拿着 token ID 去词表里“查行号、取向量”**：

* `"make"` → ID 5312 → 取出第 5312 行的 $d$ 维向量；
* `"移杯"` → ID 88037 → 取向量，拼进第 ② 段 $\hat{\ell}$；
* `"positive"` → ID 190886 → 取向量，这就是开关 $I_{722}=1$ 在序列里的真身；
* FAST 动作 token `#4102` → 直接查第 4102 行，拼进第 ④ 段。

所以你之前问的“变成 Token 是吧”，落到实现上就是：**切词 + 查这张大表 + 把查到的向量排队**。

---

### 三、将来（输出侧）：当“打分考卷”用——LM Head 预测下一个词

这就是“将来要怎么用”的核心。网络末层隐向量 $\mathbf{H}^{(N)}$ 乘上词表分类头 $\mathbf{W}_{\text{lm}} \in \mathbb{R}^{d\times|\mathcal{V}|}$，对 **262K 个词各打一个分**，Softmax 后得到“下一个词是谁”的概率分布。在 $\pi^{*}_{0.6}$ 里有三种具体用法：

1. **真机部署时生成子任务 $\hat{\ell}$（最重要的将来用法）**：
   大脑看图后**一个词一个词往外吐**（`"移"` → `"杯"` → `"到"` → …），每吐一个词 = 查一次 262K 分的考卷 + 采样一个答案，再把新词拼回序列继续生成，直到吐出整句“移杯到萃取口”——这是大脑“开口说话”规划子任务的唯一方式 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759)。
2. **训练期预测 FAST 动作 token**：
   第 ④ 段逐位在 262K 词表上算交叉熵 $-\log p_\theta(a^\ell \mid I_t, \mathbf{o}_t, \ell, \hat{\ell})$，给 4B 大脑提供干净的动作语义梯度（Knowledge Insulation 的训练信号）[0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [Knowledge Insulating Vision-Language-Action Models](https://huggingface.co/buckets/huggingchat/papers-content/tree/2505/2505.23705.md?code=true#1)。
3. **部署期 FAST 那部分彻底闲置**：
   真机 50 Hz 控制全靠 860M 小脑连续去噪，大脑**不再吐动作 token**——这正是 “Train Fast, Run Fast”（训练快、跑得快）的由来 [Knowledge Insulating Vision-Language-Action Models](https://arxiv.org/html/2505.23705#1)。

---

### 四、一个容易搞混的点：词表本身 frozen 不动

RECAP 微调时**词表条目（262K 个 ID）一个都不增不减**，变的只是两块**数值权重**：查表用的 Embedding 矩阵、打分用的 LM Head。打个比方：**词表是印刷厂早已刻好的活字盘——字模不换，只是排字工人（模型权重）越练越熟练**。

本轮生成的交互图：

- [pi06_vocab_usage_explained](widgets/19_pi06_vocab_usage_explained.html)

## 第 24 轮 · 提问 · 2026-12-27 12:53:16

举个实际的例子吧

### 回答 · glm-5.3-flash · 2026-12-27 12:53:16 → 2026-12-27 12:54:44

好，用一个**贯穿全程的真实例子**把词表的两面讲透——就盯着一句话：子任务 $\hat{\ell} = $ **“移杯到萃取口”**。

---

### 场景 1（输入侧·查表）：这句话是怎么“变成 Token”的？

大脑要读这句话，先切词、再拿着每个 token 的编号去词表里**查那一行**：

| 文字 | 词表 ID（示意） | 查表取出的行向量 |
| :--- | :--- | :--- |
| “移” | `88037` | $[0.21, -0.44, \dots]$ |
| “杯” | `20714` | $[-0.08, 0.37, \dots]$ |
| “到” | `1450` | $[0.55, -0.12, \dots]$ |
| “萃取” | `91220` | $[-0.33, 0.19, \dots]$ |
| “口” | `3268` | $[0.07, 0.61, \dots]$ |

（真实向量约 2560 维，这里只示意 2 维。）第 ① 段的 `"make espresso"`、第 ③ 段的 `"positive"`、第 ④ 段的 FAST 动作 token 全都是同样的“切词 → 查表 → 取行向量”三步，最后拼成 $\mathbf{E}$——**这就是你之前问的“变成 Token”在词表层面的真身**。

---

### 场景 2（输出侧·打分）：网络看完图后怎么“选下一个词”？

在 $t=722$ 画面下，大脑预测子任务的第一个词时，$\mathbf{H}^{(N)} \times \mathbf{W}_{\text{lm}}$ 给 **262,144 个词各打一个分**，Softmax 后大致长这样：

| 候选词 | 词表 ID | 概率 | 结果 |
| :--- | :--- | :--- | :--- |
| **“移”**（正确答案） | `88037` | **62.4%** | ✔ 采样选中 |
| “拿” | `10398` | 14.1% | 落选 |
| “放” | `76530` | 9.3% | 落选 |
| “压”（属于上一阶段“压粉”） | `54107` | 6.2% | 落选 |
| 其余 262,140 个词 | … | 合计 8.0% | 落选 |

这张表就是**打分考卷的实体**。规划交叉熵 $-\ln(0.624) \approx 0.472$，反向传播做两件事：**抬高 “移”（ID 88037）那一行的得分，压低其他 262,143 个词的得分**——大脑“学会看图说话”的全部机制就这么朴素。

---

### 场景 3（将来·真机部署）：逐词生成整句的循环

真机上没有标准答案了，大脑靠“**打分 → 采样 → 查表 → 拼回 → 再打分**”循环自己往外吐：

$$\text{"移"}\checkmark \to \text{"杯"}\checkmark \to \text{"到"}\checkmark \to \text{"萃"}\checkmark \to \text{"取"}\checkmark \to \text{"口"}\checkmark \to \text{"。"}\checkmark(\text{终止})$$

每吐一个词 = 查一次 262K 分考卷 + 采一个 token + **查表取它的向量** + 拼到序列末尾，再预测下一个词。生成完的整句 $\hat{\ell} = $ “移杯到萃取口” 拼进第 ② 段，与锁死的 $I_t \equiv 1$ 一起写进 KV 缓存 $\mathbf{h}_t$，供 860M 小脑 50 Hz 复用。

---

### 场景 4（FAST 动作 token：词表里的“动作暗号”，训练期专用）

词表里还有一批预训练时加进去的**特殊条目** `FAST_#xxxx`。比如把 50×14 的真实动作块经 DCT + 量化 + BPE 压成约 8 个 token：`FAST_#4102`（编码左臂前几帧关节增量，预测概率 55.8%）、`FAST_#21097`（编码右腕压粉动作，48.3%）……训练期大脑对它们逐位打分算交叉熵；**真机部署时这一路彻底闲置**——50 Hz 连续动作全由小脑去噪生成，这就是 "Train Fast, Run Fast" 的由来 [0.6: a VLA That Learns From Experience](https://arxiv.org/html/2511.14759), [Knowledge Insulating Vision-Language-Action Models](https://arxiv.org/html/2505.23705#1)。

**一句话收尾**：同一张 262K 词表，输入时当**字典**查向量，输出时当**考卷**打分；微调只改“查表的手法”和“打分的品味”，字盘本身一个字都不换。

本轮生成的交互图：

- [pi06_vocab_real_example](widgets/20_pi06_vocab_real_example.html)
