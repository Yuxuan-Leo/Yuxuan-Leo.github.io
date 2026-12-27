# π*0.6（RECAP）本地学习记忆档案

> **更新时间**：2026-12-27（已补读团队全部 6 个 π0.6 会话存档 + 3 个内嵌子动图）  
> **所属上下文**：港中深（CUHK-SZ）Capstone 项目「多具身 Agent 个性化导航研究」· `2. π系列 / 2.1 π*0.6`  
> **原始论文**：Physical Intelligence, *$\pi^*_{0.6}$: a VLA That Learns From Experience*（[arXiv:2511.14759v2](https://arxiv.org/pdf/2511.14759)）  
> **本地原始素材存档**：
> - 主对话 18 轮（Yuxuan Liu）：[pi06_recap_chat_18rounds.md](https://yuxuan-leo.github.io/tmp/chat-archive/#/u/yuxuan-liu/c/pi06-recap-chat)（`pi06-recap-chat`）
> - 团队其他 5 份关联会话存档（均在 `sources/extra_chats/`）：
>   - [pi06-anim-material-chat.md](https://yuxuan-leo.github.io/tmp/chat-archive/#/u/yuxuan-liu/c/pi06-anim-material-chat)（Yuxuan Liu，24 轮：第 3 步 $R_k$、$L_{\max}/T/k$、50Hz vs 10Hz、均匀 201 档刻度、$C_{\mathrm{fail}}$）
>   - [pi06-step4-chat.md](https://yuxuan-leo.github.io/tmp/chat-archive/#/u/wang-mengran/c/pi06-step4-chat)（Meng，18 轮：第 4 步通俗拆解、`q_t`、加权期望 vs `argmax`）
>   - [latex-layout-chat.md](https://yuxuan-leo.github.io/tmp/chat-archive/#/u/ruochen-zhao/c/latex-layout-chat)（Zhang，27 轮：咖啡杯接杯对账、`t+50 > T` 截断归零、$A_t$ 不是 Loss 不求梯度）
>   - [pi06-flow-example-chat.md](https://yuxuan-leo.github.io/tmp/chat-archive/#/u/siyue-wang/c/pi06-flow-example-chat)（Wang，24 轮：第 5 步 4B VLM 内部序列、$\ell$ vs $\hat{\ell}$ 辨析、SigLIP/256 桶/FAST 分词、262K 词表双用途、KV 缓存与 KI）
>   - [pi06-step2-chat.md](https://yuxuan-leo.github.io/tmp/chat-archive/#/u/peiyuan-fan/c/pi06-step2-chat)（Fan，40 轮：前 37 轮信息隔离与交叉熵对 $z_b$ 求导；第 39–40 轮已打通 KI 红叉正解 & 860M Flow Matching 小脑内部 AdaRMS/混合注意力/10 步欧拉 ODE）
> - 网页笔记快照：[pi_star_06_notes_snapshot.md](https://yuxuan-leo.github.io/nano-coding/huawei-nav-preference/pi-star-0.6.html)（源自 `pi-star-0.6.html` 及 `recap-judge-v.html`）
> - 论文全文对照稿：[arxiv_2511_14759_paper.md](https://arxiv.org/pdf/2511.14759)（含正文 §I–§VII 与附录 §A-A–§A-F 全部公式）

---

## 一、论文全景学习进度对照表

将你的**网页笔记** + **18 轮对话存档**与原论文 `arXiv:2511.14759v2` 逐节比对后，当前进度如下：

| 论文模块 | 对应章节 | 当前状态 | 你已有的积累 / 缺失点说明 |
| :--- | :--- | :---: | :--- |
| **摘要 & 引言** | Abstract, §I | ✅ 已成稿 | `pi-star-0.6.html` 已完成精译，并配有图 1 中文重绘图、图 2 三任务六阶段动画、图 3 RECAP 六步总览动图。 |
| **相关工作定位** | §II | 🔴 未覆盖 | 模仿学习复合误差、HG-DAgger 干预、为何此前 VLA+RL（离散动作/高斯策略/在线 PPO/DPO）难以扩展到流匹配大模型与长时程灵巧操作。 |
| **RL 与正则化策略提取基础** | §III | 🟡 半覆盖 | 对话覆盖了 $N$-step 优势公式直觉；但未展开 **KL 正则化最优策略** $\hat{\pi}(\mathbf{a}\mid\mathbf{o}) \propto \pi_{\mathrm{ref}}(\mathbf{a}\mid\mathbf{o})\,p(I\mid A)^{\beta}$ 的单调改进理论保证 $\mathcal{J}(\hat{\pi})\ge\mathcal{J}(\pi_{\mathrm{ref}})$。 |
| **分布式价值函数 $V_\varphi$ 训练** | §IV-A, §V-C, §A-B | ✅ 已深挖 | 子页 `recap-judge-v.html` 已拆成 4 步 + 8 张交互动图（倒推 $R_k(\tau)$、遮蔽未来与步数 $k$ 的信息隔离、670M Gemma 3 投 201 档分布、交叉熵与 Softmax 梯度拔河）。仅差 Fig. 4 / Fig. 13 价值曲线可视化案例解读。 |
| **优势算账与二值条件打标** | §IV-B(前半), §A-F | 🟡 刚打通直觉 | 18 轮对话重点死磕区（第 4、7、8、15–18 轮）：4.1 加权期望算 $V(\mathbf{o}_t), V(\mathbf{o}_{t+50})$ + 4.2 累加 50 帧 $r_k$ + 4.3 算 $A_t$ 并对比 $\epsilon_\ell$ 得 $I_t$。**尚未整理进网页笔记，且缺预训练 $N=T$ vs 微调 $N=50$ 及动态分位数 $\epsilon_\ell$ 细节。** |
| **优势条件化策略提取与 CFG** | §IV-B(后半), §A-E | ⚠️ 需纠偏重梳 | 对话第 10–13 轮涉及，但**聊天模型把 CFG 公式写错了**（写成了减 $I=0$，实际论文是 30% Dropout 无条件项、正条件减无条件，且默认 $\beta=1$ 主要靠 $\epsilon_\ell$）。 |
| **$\pi_{0.6} \to \pi^*_{0.6}$ 模型架构与损失** | §V-A, §V-B, §A-C | 🟡 团队已打通结构（缺 ELBO 推导） | 团队后续会话（`pi06-flow-example-chat` & `pi06-step2-chat` R39–40）**已纠正了旧对话的“冻结大脑”误解**，打通了因果序列 $[\mathbf{o}_t,\ell]\to\hat{\ell}\to I_t\to(a^\ell,\mathbf{a})$、$\ell$ vs $\hat{\ell}$、262K 词表与 KI 红叉、860M 小脑 AdaRMS + 混合注意力 + 10 步欧拉 ODE；**仍缺 Appendix A-C（Eq. 6–9）的 Flow Matching ELBO 对数似然下界严密推导**。 |
| **三阶段训练流水线与防漂移** | §IV-C (Alg. 1), §V-D, §A-F | 🔴 未覆盖 | ① 预训练就跑离线 RECAP（$V_{\mathrm{pre}}, \pi_{\mathrm{pre}}$）→ ② 下游示范锁 $I=\mathrm{True}$ 做 SFT（$\pi_\ell^0$）→ ③ 多轮真机采集 + 人工救场强制 $I=\mathrm{True}$ + **每轮退回预训练底座重微调防漂移**。 |
| **实验评估、PPO/AWR 对比与消融** | §VI-A~C, §A-D | 🔴 未覆盖 | 双臂硬件设置、三大任务（叠衣 3 变体/咖啡/纸箱）、5 档纵向基线对比、横向对比 AWR 与 SPO+CoVLA 版 PPO（Eq. 11）、多轮迭代曲线、零救场定向消除衣领朝下失败模式（97% 成功率）。 |
| **讨论、局限性与 Capstone 迁移** | §VII | 🔴 未覆盖 | 三大局限（人工判成败与重置、贪心探索、离线分批而非实时在线 RL）及对「多具身 Agent 个性化导航」的借鉴点。 |

---

## 二、核心纠偏备忘录（必看：演示图/对话简化 vs 论文原意）

在让其他模型继续解读剩余章节前，请务必以原论文以下 **5 条事实**为准，防止延续前面聊天记录中的简化偏差：

### 1. 红叉（Stop-Gradient）≠ 冻结 4B 大脑 VLM
- **对话简化说法**：第 5 步重训时 4B Gemma 3 大脑完全冻结（$\nabla_\phi \mathcal{L} = 0$），只训练 860M 小脑。
- **论文真实机制（§V-A, §V-B, Fig. 3）**：采用 **Knowledge Insulation (KI)** 配方。模型完整输出序列按自回归顺序为：
  $$[\mathbf{o}_t,\ \ell] \longrightarrow \underbrace{\hat{\ell}}_{\text{高层子任务文本}} \longrightarrow \underbrace{\texttt{"Advantage: positive/negative"}}_{I_t\text{ 文本前缀}} \longrightarrow \Big(\underbrace{a^\ell_{t:t+H}}_{\text{FAST 离散动作 token}},\ \underbrace{\mathbf{a}_{t:t+H}}_{\text{860M Flow-Matching 连续动作块}}\Big)$$
  - **红叉挡的是什么**：只阻断 860M 连续流匹配动作专家回传给 4B VLM 的梯度，防止扩散噪声梯度破坏 VLM 的语义与视觉表征。
  - **4B VLM 仍在训练什么**：VLM 依然通过交叉熵端到端训练子任务预测 $\log\pi_\theta(\hat{\ell}\mid\mathbf{o}_t,\ell)$、FAST 离散动作 $\log p_\theta(a^\ell_{t:t+H}\mid I_t,\mathbf{o}_t,\ell,\hat{\ell})$ 以及网页多模态图文协同数据。因为 $I_t$ 插在 $\hat{\ell}$ **之后**，优势条件只调控动作（离散+连续），不干扰高层子任务推理 $\hat{\ell}$。

### 2. CFG 引导不是「$I=1$ 减去 $I=0$」，而是「正条件减去无条件」
- **对话第 10–13 轮偏差**：写成了 $\tilde{\mathbf{v}} = \mathbf{v}(I=1) + \beta(\mathbf{v}(I=1) - \mathbf{v}(I=0))$。
- **论文真实机制（§IV-B Eq. 2–3, §V-B, §A-E Eq. 12–13, §A-F）**：
  - 训练时以 **30% 的概率随机丢弃（Dropout）优势指示符 $I_t$**，让同一个模型同时学会**无条件策略** $\pi_\theta(\mathbf{a}\mid\mathbf{o}_t,\ell)$ 和**条件策略** $\pi_\theta(\mathbf{a}\mid I_t,\mathbf{o}_t,\ell)$。
  - 推理时**默认 $\beta = 1$**（即直接输入 `Advantage: positive` 采样，不开 CFG）。
  - 若开启测试时 CFG（$\beta \in [1.5, 2.5]$），速度场/梯度引导式为：
    $$\nabla_{\mathbf{a}}\log\pi_\theta(\mathbf{a}\mid\mathbf{o}_t,\ell) + \beta\Big(\nabla_{\mathbf{a}}\log\pi_\theta(\mathbf{a}\mid I_t=\mathrm{True},\mathbf{o}_t,\ell) - \nabla_{\mathbf{a}}\log\pi_\theta(\mathbf{a}\mid\mathbf{o}_t,\ell)\Big)$$
  - 论文特意指出：过大的 $\beta$ 会把动作推向分布支撑集边缘（导致机械臂动作过猛），且 CFG 无法作用于自回归 token 部分；因此 RECAP **主要靠训练期的任务阈值 $\epsilon_\ell$ 来提纯策略**，$\beta$ 仅作温和辅助。

### 3. 预训练与下游微调使用的是两种不同的优势估计（$N=T$ vs $N=50$）
- **预训练阶段（§A-F）**：令 $N = T$，直接用整条轨迹真实总回报减去当前估值：
  $$A^{\pi}(\mathbf{o}_t, \mathbf{a}_t) = \sum_{t'=t}^{T} r_{t'} - V^{\pi}(\mathbf{o}_t)$$
  这样每条样本只需调用 **1 次** 670M 价值函数即可在训练 VLA 时动态（on-the-fly）算出优势，省去双倍推理开销。
- **下游后训练/微调阶段（§III, §A-F）**：才使用你在对话里精抠的 **$N = 50$（50Hz 下即 1 秒）多步优势估计**，调用 **2 次** 价值函数（头尾 $\mathbf{o}_t$ 与 $\mathbf{o}_{t+50}$）以降低方差：
  $$A^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \mathbf{a}_t, \ell) = \sum_{k=t}^{t+49} r_k + V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{t+50}, \ell) - V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \ell)$$

### 4. 多轮迭代时不是「接着上一轮模型继续微调」，而是「每轮退回预训练底座」
- **论文 §IV-C Algorithm 1 (Lines 8–9) & §V-D**：在第 $k$ 轮采集完新真机轨迹并合入数据池 $\mathcal{D}_\ell$ 后，价值函数 $V_\ell^k$ 和策略 $\pi_\ell^k$ 都是**从预训练检查点 $V_{\mathrm{pre}}$ 和 $\pi_{\mathrm{pre}}$ 重新出发**在全量累积数据 $\mathcal{D}_\ell$ 上微调，而不是从上一轮的 $\pi_\ell^{k-1}$ 连续微调——这是防止多轮 RL 自举出现**策略漂移（drift）**的关键工程技巧。

### 5. 门槛阈值 $\epsilon_\ell$ 不是死板的 $0$，而是按任务目标调节的分位数
- **论文 §V-D & §A-F**：
  - **预训练**：取该任务示范数据优势分布的上位 **30%**（即约 30% 样本标 `Advantage: positive`）；
  - **下游微调常规任务**：取每轮评估数据中约 **40%** 为 `Advantage: positive`；
  - **简单高成功率但偏慢的任务（T 恤短裤折叠）**：严卡到仅前 **10%** 为 `Advantage: positive`，专门筛选极快轨迹以突破遥操作速度瓶颈。

---

## 三、团队新增会话关键知识沉淀（补读 5 份存档后）

1. **边界与直觉防坑（`pi06-anim-material-chat` & `latex-layout-chat`）**：
   - **$L_{\max}$ 是人为超时红线，不是正常平均用时**：$T < L_{\max}$ 只代表“未超时结束”，真正的“比正常快”要靠和 $V$ 记住的平均水平对比（体现在 $A_t$ 上）。
   - **采样范围是 $0 \sim T$，不是 $0 \sim L_{\max}$**：且训练时随机 mini-batch 抽帧（或 10Hz 降采样），不需要按顺序塞入整条 50Hz 视频。
   - **201 档刻度严格均匀**：端点写法为 $v(b) = -1 + 0.005\,b$（$b=0,\dots,200$，间距 0.005）。
   - **早停截断（$t+50 > T$）**：终点奖励已计入 $\sum_{k=t}^T r_k$，此时截断项 **$V_{\text{后}} = 0$**，避免重复计算。
   - **$A_t$ 不是 Loss**：绝不对 $A_t$ 或裁判 $V$ 求梯度；它只是离线贴文本标签 $I_t$ 的尺子，策略更新完全靠纯监督误差（交叉熵 + Flow Matching MSE）。
2. **第 5 步 4B VLM 内部细节（`pi06-flow-example-chat`，注：底层编码来自 $\pi_{0.5}$ / KI / Gemma 3 文档）**：
   - **$\ell$ vs $\hat{\ell}$**：$\ell$ = 顾客点单（整集固定总指令，无 Loss，只做条件）；$\hat{\ell}$ = 厨师拆步（随画面跳变的预测子任务，有交叉熵 Loss，放 $I_t$ 前面以免被好坏拨片干扰）。
   - **262K 词表双用途**：输入侧当字典查 Embedding；输出侧当考卷算 Logits（部署期仅用于低频生成 $\hat{\ell}$，FAST 动作 token 头彻底闲置，实现 *Train Fast, Run Fast*）。
   - **KV 缓存导出规则**：只打包前 3 段 $[\mathbf{o}_t,\ell,\hat{\ell},I_t]$ 的每层 $(\mathbf{K}^{(l)}, \mathbf{V}^{(l)})$，**剔除第 4 段 FAST token $a^\ell$** 并套 `stop_gradient`。
   - **注意公式编号校对**：`pi06-flow-example-chat` 曾口误将条件因式分解称为“Eq. (4)”；实际 `arXiv:2511.14759v2` 中 §V-A 为无编号无条件分解，**Eq. (4)** 是 §V-B 条件 ELBO 下界，**Eq. (6)**（§A-C）才是完整条件因式分解。
3. **第 5/6 步 860M Flow Matching 小脑内部细节（`pi06-step2-chat` R39–40）**：
   - **两个“时间”**：去噪进度 $\eta \in [0, 1]$（$\eta=0$ 纯噪声，$\eta=1$ 真动作） vs 动作序列下标 $h=0\dots 49$（RoPE 区分）。
   - **时间注入方式**：不再把 $\eta$ 塞进 Token 序列，而是通过正弦编码 + Time MLP 生成 `adarms_cond`，逐层喂给 **AdaRMSNorm** $(\gamma, \beta, g)$。
   - **混合注意力**：动作 Token 做 $\mathbf{K}_{\mathrm{all}} = [\mathrm{sg}(\mathbf{K}_b), \mathbf{K}_a]$，同时完成“只读交叉查大脑”和“未来 50 步内部全双向对齐”。
   - **训练 vs 推理**：训练每次 1 步前向回归 $(\omega - \mathbf{a})$；推理固定复用大脑 KV 缓存、锁死 $I_t\equiv 1$，从纯噪声做 **10 步欧拉积分**（$\mathbf{a}^{(s+1)} = \mathbf{a}^{(s)} - \Delta\eta \cdot f_\theta$）。

---

## 四、第 17–18 轮卡点速记锚点（30 秒复盘第 4 步）

你在会话末尾追问了“4.1 和 4.2 到底在干嘛、怎么算”，记住这个**会计收支对账模型**即可永不混淆：

1. **三个数字各司其职**：
   - **1000 帧** = 整条视频总长度（每走 1 帧记 1 笔时间账 $r_k = -0.001$，共 1000 笔账）；
   - **201 档** = 裁判打分的刻度尺精度（把 $[-1, 0]$ 等分为 $b=0\dots 200$，每格分值 $v(b)=\frac{b}{200}-1$）；
   - **50 帧（1 秒）** = 评价一小段动作好不好的考核窗口（50Hz 控制频率下，50 步动作正好跨越 $\mathbf{o}_t \to \mathbf{o}_{t+50}$）。
2. **两本账一收一支**：
   - **4.1 算收益（毛利 $\Delta V$）**：把第 $500$ 帧照片喂给 670M 裁判，201 格概率加权平均得 $V(\mathbf{o}_{500}) = -0.500$；把 1 秒后的第 $550$ 帧照片喂给**同一个裁判**，加权平均得 $V(\mathbf{o}_{550}) = -0.320$。相减得净推进 $\Delta V = (-0.320) - (-0.500) = +0.180$（推进了 180 步等效进度）。
   - **4.2 算成本（开销 $\sum r_k$）**：翻开真机日志，把第 $500\sim 549$ 帧这 50 步的账直接相加（严禁求平均）：正常未完就是 $50 \times (-0.001) = -0.050$；若中途砸杯则加上大罚金 $-C_{\mathrm{fail}}$。
   - **4.3 算净利（优势 $A_{500}$）**：$A_{500} = -0.050 + 0.180 = +0.130 > \epsilon_\ell \Rightarrow I_{500}=1$（快稳好动作）；若 1 秒只推进 20 步（$+0.020$），扣掉耗时 $-0.050$ 净亏 $-0.030 \Rightarrow I_{500}=0$（慢吞吞磨蹭动作被精准剔入错题桶）。

---

## 五、统一符号字典（供你和后续其他模型统一口径）

| 符号 | 含义 | 备注 / 数值口径 |
| :--- | :--- | :--- |
| $\mathbf{o}_t = [\mathbf{X}_t^1, \dots, \mathbf{X}_t^n, \mathbf{q}_t]$ | 第 $t$ 步观测（多视角相机图像 + 关节/夹爪状态 $\mathbf{q}_t$） | 真机实验为 3 路相机（1 主视角 + 2 手腕） |
| $\ell = \ell_t + s$ | 语言输入（任务总指令 $\ell_t$ + 调制元数据 $s$） | 如 `"make me an espresso"` |
| $\hat{\ell}$ | VLM 预测的下一步高层子任务文本 | 推理频率低于 50Hz 动作块生成频率 |
| $\mathbf{a}_{t:t+H}$ / $a^\ell_{t:t+H}$ | 连续动作块（50Hz Flow Matching）/ FAST 离散动作 token | $a^\ell$ 仅训练期作为 KI 辅助目标，不输入给动作专家 |
| $r_t, T_{\max}, C_{\mathrm{fail}}$ | 即时奖励、任务最大步长、失败终局大罚金 | 原式未结束帧为 $-1$，按 $T_{\max}$ 归一化后为 $-1/T_{\max}$ |
| $R_t(\tau), R_t^B(\tau)$ | 从 $t$ 到终局 $T$ 的真实经验回报、离散化后的目标档位 | $B = 201$，对应归一化区间 $(-1, 0)$ |
| $p_\varphi(V=b\mid\mathbf{o}_t,\ell), v(b)$ | 670M 裁判输出的第 $b$ 档概率、第 $b$ 档刻度值 | $b\in\{0,\dots,200\},\ v(b)=\frac{b}{200}-1$ |
| $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t,\ell)$ | 连续局面价值（201 档概率加权期望） | $\sum_{b=0}^{200} p_\varphi(V=b\mid\mathbf{o}_t,\ell)\,v(b)$ |
| $A^{\pi_{\mathrm{ref}}}(\mathbf{o}_t,\mathbf{a}_t,\ell)$ | 动作优势估计 | 预训练 $N=T$；微调 $N=50$ |
| $\epsilon_\ell, I_t$ | 任务优势门槛阈值、二值改进指示符 | $I_t = \mathbb{1}(A > \epsilon_\ell)$，人工救场强制 $I_t = \mathrm{True}$ |
| $\beta$ | 策略锐化 / 测试时 CFG 引导系数 | 默认部署 $\beta=1$；CFG 实验 $\beta\in[1.5, 2.5]$ |
