# 细化 pi0.6 流程举例

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`7f8491df-a74c-46de-a2d5-4c86e68b3b68`  
> 导出时间：2026-12-27 10:33:40（北京时间）  
> 最后更新：2026-12-27 10:28:46（北京时间）  
> 5 轮提问、5 次回答、6 个交互图、5 个附件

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
