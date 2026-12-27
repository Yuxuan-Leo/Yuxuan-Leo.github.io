# π*0.6 后续学习规划 & 跨模型分段解读任务包

> **设计目标**：你已经完成了**摘要、引言、六步闭环直觉、第 3 步裁判 $V$ 训练（`recap-judge-v.html`）以及第 4 步优势对账推演**。  
> 下面把论文 `arXiv:2511.14759v2` 剩下的核心内容切分为 **5 个逻辑自洽、互不重叠的解读模块（Module A ~ E）**，并附带**可直接复制给其他模型的标准化 Prompt**（内置了你现有的符号约定与防误导约束，避免别的模型改乱符号或重复讲你已经懂的部分），最后给出你网页笔记 `pi-star-0.6.html` 的章节补全蓝图。

---

## 一、五步走学习路线图（先攻哪块、为什么这么排）

> **更新说明（已补读团队全部 6 份 π0.6 会话存档）**：团队成员其实已经通过 `pi06-flow-example-chat` 与 `pi06-step2-chat`（R39–40）打通了 **π0.6/π*0.6 的前向架构、$\ell$ vs $\hat{\ell}$、262K 词表、KI 红叉正解与 860M Flow Matching 小脑内部算子**。因此下面 Module B 只需聚焦“**原论文 Appendix A-C 的 ELBO 数学推导 + 与 $\pi_{0.5}$/KI 源码口径核对**”，其余模块 A/C/D/E 仍是团队完全未覆盖的空白区！

```
[已完成] 摘要/引言 + 裁判V训练(201档) + 优势A/I直觉 + 4B VLM与860M小脑前向结构(团队存档)
   │
   ▼
【Module A】理论地基：为什么优势条件化能替代策略梯度？（§III + §IV-B + §A-E）
   │  解决：KL正则化最优解 → 贝叶斯公式消掉 p(I|A) → 30% Dropout 与真·CFG 推导
   ▼
【Module B】架构内核：π0.6 到 π*0.6 的网络结构与损失函数（§V-A + §V-B + §A-C）
   │  解决：Gemma 3 4B + 860M Flow Matching + FAST 离散动作 + KI 红叉真相 + ELBO 损失
   ▼
【Module C】工程飞轮：三阶段训练配方、人工救场与防漂移（§IV-C Alg.1 + §V-D + §A-F）
   │  解决：预训练离线RL(N=T) → SFT(锁I=True) → 多轮真机迭代(N=50) + 退回底座重训
   ▼
【Module D】实验与对比：为什么 RECAP 完胜 PPO 和 AWR？（§II + §VI-A~C + §A-D）
   │  解决：5档纵向对比 + SPO+CoVLA 版 PPO 困境 + 多轮吞吐/成功率曲线 + 零救场消融
   ▼
【Module E】局限与迁移：论文边界及与你港中深 Capstone 项目的结合（§VII + Capstone）
      解决：三大局限 + 如何迁移到「多具身 Agent 个性化导航研究」汇报与方案设计
```

### 模型分工建议（按各模块特性分配给别的模型）
- **擅长严密数学推导的模型**（如推理型大模型）：优先喂 **Module A**（贝叶斯改写 + CFG 梯度推导）和 **Module B**（Flow Matching 的 ELBO 下界推导 Appendix A-C）。
- **擅长系统工程与论文精读归纳的模型**（长上下文强模型）：优先喂 **Module C**（Algorithm 1 全生命周期数据流与超参细节）和 **Module D**（实验图表与 PPO/AWR 对比分析）。
- **擅长科研头脑风暴与方案迁移的模型**：喂 **Module E**（结合你的多具身个性化导航 Capstone 提炼汇报亮点）。

---

## 二、可直接复制的「跨模型解读 Prompt 包」

> **使用方式**：把原论文 PDF（`https://arxiv.org/pdf/2511.14759`）或本地文件 `https://arxiv.org/html/2511.14759` 上传/提供给目标模型，然后直接复制对应模块的 Prompt 发送即可。

---

### 📦 Module A Prompt：正则化 RL 策略提取推导 & 真·CFG 机制（对应 §III, §IV-B, §A-E）

```markdown
我正在精读 Physical Intelligence 的论文《π*0.6: a VLA That Learns From Experience》(arXiv:2511.14759v2)。
我已经完全掌握了：
1. RECAP 的六步宏观闭环；
2. 670M 分布式价值函数 V_φ 的奖励定义（Eq.5）、201 档离散化与交叉熵监督训练（§IV-A Eq.1）；
3. N=50 步优势估计 A_t = \sum_{k=t}^{t+49} r_k + V(o_{t+50}, \ell) - V(o_t, \ell) 及二值指示符 I_t = 1(A_t > \epsilon_\ell) 的计算过程。

以上内容请不要重复科普。请你严格基于原论文 **§III (Preliminaries)**、**§IV-B (Policy extraction via advantage conditioning)** 和 **Appendix A-E (Using CFG for test-time policy improvement with \beta > 1)**，用零跳步的规范 LaTeX 公式为我深度解读以下 4 个问题：

1. 【从 KL 正则化 RL 到改进保证】：§III 中带参考策略 \pi_{ref} 的正则化目标是怎么给出经典闭式解 \hat{\pi}(a|o) \propto \pi_{ref}(a|o)\exp(A/\beta) 的？论文紧接着引用的单调改进形式 \hat{\pi}(a|o) \propto \pi_{ref}(a|o) p(I|A)^\beta 为什么能保证 J(\hat{\pi}) \ge J(\pi_{ref})？
2. 【贝叶斯改写妙处（Eq.2 → Eq.3）】：§IV-B 如何用贝叶斯公式把难以直接建模的改进概率 p(I|A(o,a)) 改写成 \pi_{ref}(a|I,o,\ell) / \pi_{ref}(a|o,\ell)，从而得到 Eq.(2) 和无需重要性采样权重的监督学习目标 Eq.(3)？
3. 【30% 条件 Dropout 与真·CFG 推导（Eq.12–13）】：请严格核对原论文 §V-B、§A-E 与 §A-F——训练时如何用 30% 概率随机丢弃 I_t 来替代超参 \alpha？测试时 \beta=1 与 \beta>1 (CFG) 分别对应什么采样方式？注意核对 Eq.(13) 中 CFG 是“条件 I=True 减去无条件（省略 I_t）”而不是“减去 I=False”，并解释这两种写法在概率意义上的区别。
4. 【为什么主要靠 \epsilon_\ell 而不是调大 \beta】：结合 §IV-B 脚注 2 和 §A-E，解释为什么调大测试时 CFG 权重 \beta 会带来两个具体弊端（动作支撑集边缘化 + 无法影响自回归部分），而训练期调节阈值 \epsilon_\ell 更稳健？

要求：保持符号与原论文严格一致（\mathbf{o}_t, \ell, \pi_{\mathrm{ref}}, A^{\pi_{\mathrm{ref}}}, I_t, \epsilon_\ell, \beta），每步推导写清物理直觉。
```

---

### 📦 Module B Prompt：$\pi_{0.6} \to \pi^*_{0.6}$ 模型架构、KI 红叉真相与 ELBO 损失（对应 §V-A, §V-B, §A-C）

```markdown
我正在精读《π*0.6: a VLA That Learns From Experience》(arXiv:2511.14759v2)。我已掌握价值函数 V_φ 训练和优势指示符 I_t 的计算，请不要重复。

请你严格依据原论文 **§V-A (The \pi_{0.6} model)**、**§V-B (From \pi_{0.6} to \pi^*_{0.6} with advantage conditioning)**、**Fig. 3** 以及 **Appendix A-C (Computing the log-likelihood for policy improvement, Eq.6–9)**，为我深度拆解模型架构与训练损失：

1. 【\pi_0 → \pi_{0.5} → \pi_{0.6} → \pi^*_{0.6} 演进】：\pi_{0.6} 相比 \pi_{0.5} 做了哪三项升级？\pi^*_{0.6} 又在此基础上改了哪里（精确到文本 token `"Advantage: positive"` / `"Advantage: negative"` 插入在序列的哪个位置，为什么必须放在子任务 \hat{\ell} 之后、动作之前）？
2. 【双路动作与双频推理】：详细说明输入 \mathbf{o}_t = [\mathbf{X}_t^1..\mathbf{X}_t^n, \mathbf{q}_t]、\ell = \ell_t + s，以及三类输出——高层子任务文本 \hat{\ell}、FAST 离散动作 token a^\ell_{t:t+H}、860M 动作专家连续动作块 \mathbf{a}_{t:t+H} 的自回归因式分解公式。训练期和推理期这三者分别怎么运行（为什么推理期不依赖 a^\ell，且 \hat{\ell} 可以低频运行）？
3. 【Knowledge Insulation (KI) 红叉真相纠偏】：很多人误以为 Fig.3 里的 stop-gradient 意味着“重训时完全冻结 4B Gemma 3 VLM 骨干，只训练 860M 动作专家”。请对照 §V-A 和 Fig.3 澄清：stop-gradient 到底挡在哪两个模块之间？4B VLM 在训练时依然接收哪些损失的梯度？为什么既要训 FAST 离散动作又要挡住 Flow Matching 连续动作梯度？
4. 【Flow Matching 作为对数似然下界（Eq.4 & Appendix A-C Eq.6–9）】：连续流匹配没有闭式对数似然，论文在 Appendix A-C 是如何借单步高斯扩散视角导出 ELBO 下界（含加噪公式 \mathbf{a}^{\eta,\omega} = \eta\mathbf{a} + (1-\eta)\omega 与权重 w(\eta)），最终与离散动作交叉熵合并成 Eq.(4) / Eq.(9) 的？请一步步推给我看。
```

---

### 📦 Module C Prompt：Algorithm 1 三阶段全流程、人工救场与防漂移工程配方（对应 §IV-C, §V-D, §A-F）

```markdown
我正在精读《π*0.6: a VLA That Learns From Experience》(arXiv:2511.14759v2)。请聚焦原论文 **§IV-C (Algorithm 1)**、**§V-D (Pre-training, data collection, and learning from experience)** 和 **Appendix A-F (Additional algorithm details)**，把 RECAP 从通用预训练到下游真机迭代的完整工程流水线讲透：

1. 【Algorithm 1 逐行精读（三阶段数据流）】：
   - 阶段 1（Lines 1–2 离线 RL 预训练）：如何在多任务多机器人海量数据 D_{demo} 上训出 V_{pre} 和 \pi_{pre}？为什么 **Appendix A-F** 里预训练算优势用 N=T（单次调用 V），而下游微调（post-training）改用 N=50（双次调用 V）？各自的方差/计算量权衡是什么？
   - 阶段 2（Lines 3–5 下游任务初始化）：拿到下游任务示范 D_\ell 后，训 \pi_\ell^0 时为什么要把所有示范的 I_t 强制固定为 True（退化为 SFT），而不用 V_\ell^0 筛掉慢示范？
   - 阶段 3（Lines 6–10 多轮真机迭代）：每轮数据池 D_\ell 是只用最新一轮数据，还是累积历史所有数据（Dataset Aggregation）？
2. 【防漂移关键技巧】：为什么 Algorithm 1 的第 8–9 行和 §V-D 明确规定每轮更新 V_\ell^k 和 \pi_\ell^k 时都要**从预训练检查点 V_{pre}、\pi_{pre} 重新微调**，而不是接着上一轮 \pi_\ell^{k-1} 微调？如果连续链式微调会发生什么问题？
3. 【Human-gated DAgger 人工遥操作救场的真实角色】：在真机采集中，自主轨迹与人工救场轨迹如何配合（参考 §A-F 各任务的样本配比，如 Cafe 414 条自主 + 429 条纠正，T-shirt 纯自主 0 纠正）？为什么论文在 §V-D 说“单靠人工干预本身无法提供最优监督、甚至提不了整体速度”，必须靠干预（救大错、破探索瓶颈，强制 I_t=True）+ 自主经验 RL（抠速度与细节）结合？
4. 【任务门槛 \epsilon_\ell 的分位数设定逻辑】：梳理 §A-F 中预训练（30%）、常规微调（40%）、简单叠衣提速（10%）三种正样本比例背后的调参逻辑。
```

---

### 📦 Module D Prompt：实验体系、为什么完胜 PPO 与 AWR、多轮消融解读（对应 §II, §VI, §A-D）

```markdown
我正在精读《π*0.6: a VLA That Learns From Experience》(arXiv:2511.14759v2)。请依据 **§II (Related Work)**、**§VI (Experimental Evaluation, Fig.5–12)** 以及 **Appendix A-D (PPO implementation, Eq.10–11)**，为我系统解读实验设计与核心结论：

1. 【硬件平台、五大评测任务与双指标】：概括 Fig.5 双臂 50Hz 平台配置、§VI-A 五个具体评测任务（3 种叠衣变体、双份浓缩咖啡、工厂纸箱组装）的时间上限与难点，以及为什么必须同时看 **Throughput（每小时成功件数）** 和 **Success Rate（成功率）**？
2. 【纵向 5 档消融阶梯（Fig.7 & Fig.8）】：对比 `Pre-trained \pi_{0.5}` → `Pre-trained \pi_{0.6}` → `RL pre-trained \pi^*_{0.6}` → `\pi^*_{0.6} offline RL + SFT` → `\pi^*_{0.6} (Full RECAP)` 这五档模型。特别解释：为什么 `offline RL pre-trained + SFT` 比普通监督预训练 + SFT 更好？加上真机经验后在哪些任务上提升最剧烈？
3. 【横向策略提取大比拼：为什么 RECAP 远超 AWR 与 PPO？（Fig.11 & Appendix A-D）】：
   - AWR 输在哪里？（为什么成功率尚可，但吞吐量/速度远低于 RECAP？）
   - 论文在 Appendix A-D 是怎么大费周章给 Flow-Matching VLA 实现 PPO（SPO+CoVLA 变体，Eq.11，拆成自回归项 \epsilon_{ar} 和流匹配项 \epsilon_{flow}）的？为什么即便给了基线同样的高质量数据，离线/微批设置下的 PPO 依然受困于极小的信任域约束（\eta=0.01）而难以提升？
4. 【多轮迭代动态（Fig.9–10）与定向消除失败模式（Fig.12）】：
   - 为什么多轮迭代中 T 恤折叠第 1 轮成功率就到顶、第 2 轮主要涨吞吐，而纸箱组装第 1 轮吞吐反而先降、第 2 轮才翻倍？
   - Fig.12 严苛领口朝上实验中，在**完全没有人工救场和额外示范**的情况下，纯靠两轮 RL 把成功率推到 97% 说明了什么？
```

---

### 📦 Module E Prompt：论文局限性与港中深 Capstone「多具身个性化导航」迁移（对应 §VII + 项目结合）

```markdown
我正在学习《π*0.6: a VLA That Learns From Experience》(arXiv:2511.14759v2)，同时我在参与香港中文大学（深圳）的 Capstone 项目《多具身 Agent 个性化导航研究》（前期还梳理过 Model-free MC/TD、PPO、GroundAgent 和 VLA-Harness）。

请你结合论文 **§VII (Discussion and Future Work)** 与全篇方法论，帮我做两部分深度总结：

1. 【π*0.6 与 RECAP 的三大真实边界】：深入剖析作者在 §VII 坦承的三个局限——① 非全自主（人工结果标注、人工救场、人工重置场景 reset）、② 探索机制朴素（依赖策略自身随机性与人工干预的贪心探索，若初始策略太差会怎样？）、③ 迭代式离线更新（iterated offline RL）而非实时在线并发 RL——以及学术界有哪些潜在改进方向？
2. 【向「多具身 Agent 个性化导航」的迁移启发】：如果我们要在具身导航 / 个性化导航偏好对齐中借鉴 RECAP 的思想，请从以下维度给出具体可落地的思路对比（对比直接用 PPO 或 DPO）：
   - 奖励与分布式价值函数设计（如何把“到达耗时 + 碰撞/违规惩罚 + 用户个性化导航偏好满足度”编码成类似 [-1, 0] 的分布式价值预测？）；
   - 优势条件化（Advantage Conditioning）在连续轨迹/速度控制导航 VLA 中的应用（如何把用户接管纠正路线与自主探索路线统一进 `Advantage: positive/negative` 框架？）；
   - 与 VLA-Harness（冻结 VLA + 外部记忆引导 Agent）相比，RECAP（端到端条件化重训内部策略）各自的适用场景与互补方式。
```

---

## 三、你的网页笔记（`pi-star-0.6.html`）后续补全蓝图

目前你的 [pi-star-0.6.html](https://yuxuan-leo.github.io/nano-coding/huawei-nav-preference/pi-star-0.6.html) 目录只有 `1. 摘要`、`2. 引言`（外加独立子页 `recap-judge-v.html`）。等别的模型按上面 5 个模块解读完，你可以按如下结构把网页目录补齐成一篇完整的精品论文精讲页：

1. **`1. 摘要` & `2. 引言`**（✅ 已有，保持现状）
2. **`3. RECAP 核心算法`**：
   - `3.1 分布式裁判模型 V`（直接挂载/链接你已做好的 `recap-judge-v.html`）
   - `3.2 N 步优势对账与二值标签 I_t`（把你在对话第 4、15、18 轮打磨好的 4.1+4.2→4.3 交互图沉淀成正式小节，补上预训练 $N=T$ vs 微调 $N=50$ 对比框）
   - `3.3 优势条件化策略提取与 CFG`（使用 Module A 纠偏后的 Eq.2–3 和真·CFG 公式）
3. **`4. π*0.6 模型架构与三阶段训练`**（源自 Module B + Module C：序列拼装图、KI 红叉正解、Algorithm 1 防漂移飞轮）
4. **`5. 真机实验与 PPO/AWR 对比`**（源自 Module D：三大任务、吞吐 vs 成功率、为什么在流匹配 VLA 上完胜 PPO 与 AWR）
5. **`6. 局限性与对本项目（个性化具身导航）的启发`**（源自 Module E：完美扣回你们港中深 Capstone 主线！）
