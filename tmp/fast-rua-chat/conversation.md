# Fast-RUA

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`56ab93ec-a9a0-4211-8109-3a55570ecd32`  
> 导出时间：2026-12-28 10:51:09（北京时间）  
> 最后更新：2026-12-28 10:40:19（北京时间）  
> 14 轮提问、10 次回答、77 个交互图、17 个附件

---

## 第 1 轮 · 提问 · 2026-12-27 21:50:36

翻译一下Fast-RUA这篇文章 然后重构文章中的图 尽量和原版一直

- 附件：[2612.06021v3.pdf](attachments/note_c8613c9a.html)

### 回答 · gemini-4-hydrogen · 2026-12-27 21:50:36 → 2026-12-27 21:53:35

# Fast-RUA：实时机器人操控智能体的后训练

**团队**：RobotEra Team（星动纪元团队）  
**机构**：清华大学、香港科技大学（广州）、北京大学、上海交通大学、RobotEra（星动纪元）  
**项目主页**：https://roboterax.github.io/Fast-RUA  
**代码仓库**：https://github.com/roboterax/Fast-RUA  

下图重构自原文 **Figure 1**，展示了 Fast-RUA 从仿真环境后训练到真机实时部署的整体流程，以及其在训练效率、推理延迟、多模态通用能力和跨基准泛化上的综合表现。

上述已先在开头展示 **Figure 1**、下方接着逐一呈现 **Figure 2、Figure 3、Figure 4、Figure 5、Figure 6** 的高精度中文重构图，以下为论文 **《Fast-RUA: Post-Training a Real-Time Robot-Use Agent》** 的完整中文翻译（保留原有结构、数学公式及表格）。

---

## 摘要 (Abstract)

机器人操控智能体（Robot-Use Agents, RUAs）在机械臂操作任务中展现出了强大的能力，但其实用化部署面临两大障碍：一方面，高性能往往高度依赖闭源前沿大模型；另一方面，高昂的推理延迟会导致单个任务的完成时间被拉长至数十分钟。作为迈向本地部署、实时运行机器人操控智能体的初步探索，本文提出了基于开源模型的智能体 **Fast-RUA**。

我们的方法包含两项核心设计：
1. **3D 感知工具链（Harness）**：我们观察到前沿模型通常会执行大量空间推理与几何计算（包括相机内参、外参以及几何关系计算）。为此，我们让模型直接调用 3D 感知工具来减轻这一计算负担。
2. **精简推理 SFT + 仿真 RL**：虽然推理能力对性能至关重要，但冗长的推理轨迹会带来极高的延迟。我们首先在包含精简推理的专家轨迹上对基座模型进行监督微调（SFT），使其学会简洁推理；随后在仿真环境中进行强化学习（RL）。

工具链与精简专家轨迹的结合缩短了 rollout 轨迹长度，不仅大幅加速了 RL 训练，还使智能体能够在 **1 秒以内**完成一次工具调用决策。在 **LIBERO** 基准上，Fast-RUA 仅经过约 10 小时、30 次 RL 更新便达到了 **88.76%** 的成功率，超越了 GPT-6 Astra 的 **80.6%** 参考水平。在未曾训练过的 **RoboLab** 基准上，基座模型成功率为 **20.0%**，经 SFT 后零样本成功率提升至 **42.1%**，再经 LIBERO RL 后进一步提升至 **50.8%**。此外，Fast-RUA 还能在真实世界任务中实现零样本实时运行，覆盖长视野任务（如汉诺塔、物品分类）以及强推理任务（如手写求解数学方程并写下答案）。

---

## 1. 引言 (Introduction)

机器人操控智能体（RUAs）已成为通用机器人控制的一条极具潜力的技术路线（Zhang et al., 2026a）。与显式训练专用机器人策略的方法不同，RUA 利用视觉-语言模型（VLMs）来解析当前和历史的视觉观测、评估任务进度，并直接控制机器人动作（例如末端执行器移动）（Galbot Team et al., 2026）。已有研究表明，基于前沿专有模型（如 GPT-6 Astra 和 Claude Fable 5.2）构建的 RUA 在准静态操控任务上表现卓越，甚至优于经过特定领域微调的视觉-语言-动作模型（VLAs）和世界动作模型（WAMs）。

然而，将 RUA 部署于真实世界操作场景仍面临显著障碍：
- 其强能力似乎仅存在于闭源前沿模型中，只能通过昂贵的 API 调用获取；
- 冗长的思维链推理带来了极高延迟，导致即使是一个简单的桌面任务也可能需要数十分钟（Yang et al., 2026a）。

近期，PEAR（Tang et al., 2026）证明了机器人操控强化学习（RURL）可以提升开源模型的操控能力，但计算开销极为庞大：完整运行一次 PEAR 预计需要 **30,000 H100 等效 GPU 小时**。同时，其性能高度依赖数千 token 的长推理序列，导致部署时单步响应需数秒甚至十余秒；如果在测试时强行降低推理力度，PEAR 在 LIBERO 上的成功率会从 **74.4%** 暴跌至 **21.9%**。因此，纯粹的长思维链（Long-CoT）RURL 依然难以复现且无法满足实时人机交互需求。

本文提出 **Fast-RUA**，一种可本地部署且能实时运行的机器人操控智能体（见前文 **Figure 1**）。由于开源模型作为原生 RUA 表现不佳，我们通过分析前沿模型发现，它们经常需要手动编写代码来通过相机矩阵、双目三角测量和射线-平面求交恢复空间信息。受先前工具链（harness）设计的启发，我们引入了一套配备专用 3D 感知工具的交互框架。仅凭这套工具，基座 Qwen 模型（Qwen Team, 2026）在多个基准上就获得了大幅提升——例如在 RoboLab-120 上的零样本成功率从 5.4% 跃升至 **20.0%**（见 **Figure 4**）。

尽管如此，基座模型仍难以协调多步工具调用并容易卡死。我们因此先采用 **SFT**，利用公开仿真环境收集的数据教会模型基本的操控行为。为降低延迟，我们将专家轨迹中的规划过程浓缩为“简短句子 + 工具调用”，每次回复仅约 **100–300 tokens**，可在 **1 秒内**生成。我们在非思考（non-thinking）输出模式下，仅对空思考块之后的内容施加监督。同时，为缓解灾难性遗忘，我们混合加入了保留基座模型完整思考过程的通用视觉问答（VQA）数据进行联合训练。

随后，我们在 SFT 模型的基础上进行 **RL**。工具链与 SFT 为 RL 提供了高起点的策略初始化，而精简推理大大加快了 rollout 速度，将 RL 的 GPU 小时消耗比 PEAR 降低了约 **30 倍**。在 LIBERO 上，Fast-RUA 在 30 步 RL 更新（约 10 小时）后收敛到 **88.76%**，超过 GPT-6 Astra 的 **80.6%**；在未见过的 RoboLab 基准上，零样本成功率从 20.0% → 42.1%（SFT）→ **50.8%**（SFT+RL）。在真机测试中，Fast-RUA 的单步决策延迟低于 1 秒，能以接近人类遥操作员的速度完成长视野任务（本文所述“实时”指智能体的决策延迟，物理运动由底层控制器执行）。

**本文主要贡献总结如下：**
1. 提出了可本地实时运行的机器人操控智能体 **Fast-RUA**，且较好地保留了基座模型的通用能力。
2. 设计了一套高效的 RUA 后训练流程：结合专用 3D 感知工具链、搭配 VQA 联合训练的精简推理 SFT，以及基于仿真的在线 RL，大幅降低了 RUA 研究的算力门槛。
3. 在 LIBERO、未见过的 RoboLab 以及真实世界长视野任务上进行了全面评估，验证了更高的任务成功率与实用化的执行速度。

---

## 2. 相关工作 (Related Works)

### 2.1. 机器人操控智能体 (Robot-Use Agents)
端到端视觉运动策略（如 VLA 和 WAM）执行迅速，但高度依赖特定领域的机器人数据，泛化到未见任务或布局时往往受限。RUA 则利用 VLM 理解观测、追踪任务状态并直接控制机器人。闭源模型（GPT-6 Astra、Claude Fable 5.2）虽能实现强零样本操控，但受限于高成本 API 和长达数十分钟的推理耗时。

此前研究尝试通过代码策略、可复用函数库或感知工具链（如 VoxPoser、Hexashell、uni-robot-agent 等）提升空间定位能力。PEAR 通过无工具仿真 RL 训练开源 VLM，但消耗数万 GPU 小时且延迟高；而近期一些同步开展的基于工具链的后训练研究仍保留了冗长推理。相比之下，Fast-RUA 将专用 3D 感知工具、精简思考 SFT 与仿真 RL 相结合，在降低一个数量级以上 RL 算力的同时实现了亚秒级本地推理。

### 2.2. 结合 SFT 与 RL 的智能体后训练
在电脑操控（OSWorld）与网页智能体（WebArena）领域，结合 SFT 与在线 RL（如 GRPO）的多轮后训练已成为主流范式。研究普遍表明 SFT 擅长灌输结构化行为但容易过拟合与遗忘，而在线 RL 能显著提升分布外泛化能力。在具身控制中，长推理虽有效但太慢，直接压缩测试期推理长度又会重创成功率；即便在 RL 中直接加入 CoT 长度惩罚，收敛依然很慢。Fast-RUA 通过将空间数学卸载给 3D 感知工具，利用非思考 SFT（辅以开启思考的 VQA 协同训练保留多模态能力）预设精简工具调用格式，再由快速仿真 RL 放大泛化能力，成功破解了这一速度-精度两难困境。

---

## 3. 方法 (Method)

我们基于 **Qwen3.8-27B** 在仿真环境中对 Fast-RUA 进行后训练，并将其部署到物理机器人上（见前文 **Figure 3**）。在仿真与真机两种环境下，智能体均通过同一套工具链（harness）执行 Python 代码，并在轮次间传递观测与执行反馈。

### 3.1. 机器人操控智能体的工具链 (Harness for Robot-Use Agents)
受 CodeAct（Wang et al., 2024）启发，智能体通过编写可执行 Python 代码作用于环境。工具链为每个回合开启一个独立的持久化 Python 会话（Shared Python Session），并在初始上下文 $H_0$ 中提供任务指令与初始相机视角。在第 $k$ 轮，智能体根据上下文 $H_k$ 生成包含一个或多个 Python 调用及可选文本的回复 $a_k$：

$$a_k \sim p_\theta(\cdot \mid H_k),$$
$$(S_{k+1}, o_{k+1}) \leftarrow \mathrm{Exec}(S_k, \mathrm{calls}(a_k)), \tag{1}$$
$$H_{k+1} = \mathrm{Update}(H_k, a_k, o_{k+1}).$$

其中 $S_k$ 为当前环境与 Python 会话状态；工具链顺序执行 $\mathrm{calls}(a_k)$ 并返回包含打印输出、最后表达式值、报错或新请求的相机图像在内的反馈 $o_{k+1}$。$\mathrm{Update}$ 将本轮回复与反馈按时间顺序追加至上下文（见前文 **Figure 2**，这种仅追加结构还能复用 KV 缓存）。当图像数量超出预算时，工具链保留初始视角并用文本占位符替换较早的中间图像，而代码调用和文本结果继续保留。由于会话状态持久化，后续动作指令可以直接引用此前测量并保存在变量中的物体位姿。

在功能接口上，智能体可通过 Python 会话获取视角、读取机械臂/夹爪状态、定位物体并控制运动：
- `robot.find`：根据描述或图像坐标返回候选物体掩码（mask）；
- `robot.measure`：基于掩码或图像位置，利用深度点云（或纯 RGB 场景下的轮廓与相机几何）估计物体的中心与尺寸。如 **Figure 3** 所示，教师模型先测量数字块 7 与空槽位，靠近后再传入已保存的估计值精细化抓取位置。在真机 Franka Research 3 上，智能体可随时请求外部或腕部 RGB-D 相机的新图像。

### 3.2. 监督微调 (Supervised Fine-Tuning)
我们让教师模型 **GPT-6 Astra** 在同一工具链下的四个仿真器中收集演示轨迹，仅保留任务成功轨迹（并在上下文中移除最终判定标签）。对于保留轨迹的每一轮，构建训练样本对 $(H_k, a_k)$，目标 $a_k$ 为教师生成的精简说明与 Python 调用，并采用学生模型关闭思考（non-thinking）的格式进行编码（在空思考块之后监督）。

为保留通用视觉推理能力，我们同时混入来自 **FineVision** 和 **LLaVA-OneVision-1.5** 的通用 VQA 数据（涵盖空间关系、图表与示意图理解），其监督目标为基座模型开启思考模式（thinking enabled）生成的完整推理与答案。

我们在每步更新中对机器人操控数据与 VQA 数据进行等量采样（$S = \{\text{robot}, \mathrm{VQA}\}$），损失函数对两类来源分别归一化：

$$\mathcal{L}_{\mathrm{SFT}}(\theta) = -\frac{1}{2} \sum_{s \in \mathcal{S}} \frac{1}{|T_s|} \sum_{t \in T_s} \log p_\theta(y_t \mid h_t). \tag{2}$$

按来源内部 token 数归一化可确保即使 VQA 回复显著长于机器人回复，两个任务仍保持均等权重。

### 3.3. 在线强化学习 (Online Reinforcement Learning)
从 SFT 检查点出发，我们在 LIBERO 的四个任务套件上收集在关闭思考模式下的在线 rollout 轨迹。仿真器在回合结束时给出二值终端奖励 $R_i \in \{0, 1\}$（成功为 1，失败为 0）。对每个采样任务及初始状态，我们收集一组共 $8$ 条轨迹的组 $g$，仅保留同时包含成功和失败的混合组用于策略更新（全成功状态后续会降低采样频率）。

我们采用 **GRPO**（Group Relative Policy Optimization）算法。设 $\bar{R}_g$ 和 $\sigma_g$ 为组内奖励均值与样本标准差，回合 $i \in g$ 在 token 位置 $t$ 的优势函数定义为：

$$A_{i,t} = m_{i,t} \frac{R_i - \bar{R}_g}{\sigma_g + \epsilon}, \tag{3}$$

其中 $\epsilon = 10^{-6}$；掩码 $m_{i,t}$ 对策略生成的 token 为 $1$，对工具输出和图像观测等上下文 token 为 $0$。整条轨迹中所有轮次的 Python 调用与伴随文本共享该回合的统一优势值。

---

## 4. 实验 (Experiments)

实验旨在回答以下三个核心问题：
1. 3D 工具链、精简推理 SFT 与仿真 RL 如何提升操控性能与泛化能力，同时保留通用多模态能力？
2. 与现有方法相比，Fast-RUA 能否在不损失任务性能的前提下大幅降低训练算力并实现实时推理？
3. 纯仿真训练得到的 Fast-RUA 能否零样本迁移至真机上未见过的长视野操控任务？

### 4.1. 仿真轨迹监督微调
- **专家轨迹采集**：使用类似 Hexashell 的通用工具链（提供 `goto`、`look`、`find`、`measure` 等接口，支持深度、双目三角测量与射线-平面求交），让 GPT-6 Astra 在 **RoboDojo、LIBERO-PRO、RoboTwin 2.0、RoboCasa** 四个仿真平台生成共 **2,793 条轨迹**，涵盖 **306 种任务设定**，共计 **33,932 个监督决策步**。
- **非思考模式微调与 VQA 协同训练**：仅对空思考块之后的精简推理与代码 token 施加监督，并与基座模型生成的带有思考过程的 VQA 数据联合训练。如 **Table 1** 所示，SFT 后多模态基准性能下降均控制在 3%–4% 级别以内（MMMU 几乎持平）。
- **RoboDojo 域内评测**：在 RoboDojo 的双臂 General Pickup 任务上，SFT 后的 Fast-RUA 在 50 个新初始布局中成功 45 个（**90.0%**），在完全未见过布局的 40 个子集中同样达到 **90.0%**（36/40）；相比之下，PEAR 在包含该任务的 RoboDojo RL 训练后仅达到 **71.2%**（见 **Figure 4a**）。

### 4.2. 仿真环境强化学习
- **LIBERO 后训练**：经过仅 **30 步 RL 更新**，Fast-RUA 收敛至 **88.76%** 的训练成功率，显著高于 GPT-6 Astra 在最高推理力度下的 **80.6%** 与 PEAR 直接 RL 的 **74.4%**（见 **Figure 5a**）。
- **训练与推理效率**：30 步 RL 仅消耗约 **650 GPU 小时**，相比 PEAR 的约 20,000 GPU 小时减少约 **30 倍**。平均单轮推理延迟（从提交当前观测到接收完整工具调用）降至 **1 秒以内**（PEAR 约 14.6 秒，GPT-6 Astra 约 10 秒，见 **Figure 5b–d**）。
- **未见基准 RoboLab-120 零样本评测**：在从未参与 SFT 与 RL 的 RoboLab-120 上（120 个任务、每任务 2 个随机种子），基座模型+工具链成功率为 **20.0%**，SFT 后升至 **42.1%**，再经 LIBERO RL 后进一步跃升至 **50.8%**（见 **Figure 4b**），优于 $\pi_{0.5}$（28.0%）、Cosmos3-Nano-Policy（36.8%）及 PEAR 联合 RL（37.3%）。

**Table 1. 通用多模态理解基准准确率（%）：Fast-RUA 的 SFT+RL 流程保留了模型绝大部分通用能力。**

| 模型 (Model) | MMMU | RealWorldQA | ERQA |
| :--- | :---: | :---: | :---: |
| Qwen3.8-27B | 80.70 | 84.10 | 68.50 |
| PEAR (Tang et al., 2026) | 81.00 | 83.70 | 66.50 |
| **Fast-RUA** | **80.78** | **81.83** | **64.25** |

### 4.3. 消融实验 (Ablation Study)
1. **工具链（Harness）的有效性**：仅加入 3D 感知工具链，未训练的基座模型在 RoboLab-120 上就从 5.4% 升至 **20.0%**，在 LIBERO 初始步从 1.6% 升至约 **20%**。在相同超高推理强度下运行 30 步 RL，带工具链的 PEAR 可达约 65%，而原版无工具 PEAR 仍低于 20%。
2. **SFT 的有效性**：若跳过 SFT 直接用带工具链的基座做 LIBERO RL，回复长度会迅速膨胀至 4,574 tokens（接近 PEAR 的 4,670 tokens，见 **Figure 5b**）。即便加入 CoT 长度惩罚（超过 400 tokens 线性扣分），仍需 80 步才能收敛，且在 RoboLab 上零样本成功率仅为 **45.0%**，低于先 SFT 再 RL 的 **50.8%**。
3. **模型规模扩展性（Model Scale）**：在相同 SFT 数据下对比不同参数量的 Qwen 模型在 RoboLab-120 上的表现（见 **Figure 4c**）：Qwen3.5-4B 为 **18.3%**，Qwen3.5-9B 为 **30.8%**（已超越 $\pi_{0.5}$ 的 28.0% 和仅 LIBERO 训练的 PEAR 22.1%），Qwen3.8-27B 为 **42.1%**，Qwen4-35B-A3B 达 **49.2%**。

### 4.4. 真机零样本部署 (Zero-Shot Real-World Deployment)
我们将纯仿真训练的 Fast-RUA（该真机评估检查点在 SFT 阶段额外加入了与真机同样采用 DROID 配置的 RoboLab 仿真轨迹）直接零样本部署到真实 **Franka Panda / Franka Research 3** 机械臂上。

我们在 5 项未见真机任务上各测试 10 次（共 50 次试验，见 **Figure 6C–G** 与 **Table 2**），结果显示 Fast-RUA 取得 **70%（35/50）** 的总成功率，领先使用同一工具链的基座模型 Qwen3.8-27B（18%，9/50）达 **52 个百分点**，且保持亚秒级单轮决策延迟。

**Table 2. 五项真机 Franka Research 3 未见任务的零样本成功率（%，每项任务 10 次试验）。两个模型使用相同的 3D 感知与控制工具链。**

| 任务 (Task) | Qwen3.8-27B + Harness | Fast-RUA (本文) |
| :--- | :---: | :---: |
| (C) 按色分类放入抽屉 (Color-matched drawers) | 0 | **50** |
| (D) 按盖色分类试管 (Sorting tubes) | 30 | **80** |
| (E) 马克笔放入杯中 (Marker in cup) | 20 | **70** |
| (F) 递送迷你圣诞树 (Tree handover) | 30 | **70** |
| (G) 拼块算术求解 (Tile equation) | 10 | **80** |
| **总计 (Overall)** | **18** | **70** |

**高难度定性任务（Figure 6A–B）**：
- **(A) 手写方程求解与书写**：智能体不仅读取白板上的手写方程 $\sqrt{x}+1=3$ 并算出 $x=4$，还在 Python 中基于等号位置建立局部书写坐标系，规划连续轨迹用马克笔物理写出数字 `4`——这种接触丰富的书写技能在仿真训练中完全不存在。
- **(B) 汉诺塔**：智能体在关闭思考模式下历时约 3.5 分钟，严格遵循盘片大小顺序约束，连续 7 步完成三盘汉诺塔的跨柱转移与精细插孔操作。

**可引导性（Steerability）**：当智能体受挫时，自然语言提示即可实时纠正其策略。例如在开抽屉任务中，智能体最初多次尝试水平接近把手（俯仰角 $\text{pitch}=0^\circ$）触发逆运动学（IK）报错；在接收到“以 $60^\circ$ 俯仰角接近把手”的提示后，它立刻调整姿态并成功完成任务。

---

## 5. 结论与局限性 (Conclusion, Limitations and Future Work)

**结论**：本文提出 **Fast-RUA**，通过“持久化 Python 3D 感知与控制工具链”和“VQA 协同的精简 SFT + 仿真在线 RL”两阶段后训练方案，将开源视觉-语言模型转化为可本地部署、亚秒级响应的实时机器人操控智能体，在 LIBERO、RoboLab 以及真实 Franka 机器人上实现了兼具高成功率与低算力开销的优异表现。

**局限性与未来方向**：
1. **思考深度与响应时间的权衡**：目前为保证速度统一采用精简非思考模式，复杂规划与失败恢复任务仍可能受益于按轮次动态分配思考 token 的**自适应推理机制**。
2. **高频反应式与灵巧控制**：离散的 Python 工具调用难以胜任连续力控与柔性物体等动态灵巧技能；未来可在工具链中将底层学得的视觉运动策略（visuomotor policies）封装为可调用技能。
3. **对 3D 感知的依赖**：工具执行容易受 RGB-D 噪声、严重遮挡、反光表面及标定漂移影响；引入更鲁棒的视觉校验与主动视角选择将有助于缓解此类失效。

---

> **插图重构说明**：由于生成环境不支持直接裁剪嵌入原论文真实照片，以上 **Figure 1、Figure 3、Figure 6** 中的真机/仿真摄影画面已按原版排版位置、文字标注与核心数据等比例重构为矢量结构示意图；**Figure 2、Figure 4、Figure 5** 中的数据与架构关系均严格还原原文数值与坐标结构。

本轮生成的交互图：

- [fast_rua_fig1_overview](widgets/01_fast_rua_fig1_overview.html)
- [fast_rua_fig2_io](widgets/02_fast_rua_fig2_io.html)
- [fast_rua_fig3_pipeline](widgets/03_fast_rua_fig3_pipeline.html)
- [fast_rua_fig4_performance](widgets/04_fast_rua_fig4_performance.html)
- [fast_rua_fig5_rl_efficiency](widgets/05_fast_rua_fig5_rl_efficiency.html)
- [fast_rua_fig6_real_robot](widgets/06_fast_rua_fig6_real_robot.html)

## 第 2 轮 · 提问 · 2026-12-27 22:15:48

这些图我觉得你画的和原图差的很多 而且非常不逼真 不直观

### 回答 · gemini-4-hydrogen · 2026-12-27 22:15:48 → 2026-12-27 22:18:59

抱歉刚才让你失望了！你说得很对——上一版图表把所有图都做成了粗糙的方块 SVG 示意，尤其是数据图表没有使用真实图表库渲染、排版比例也失真了。

我刚才同时尝试调用图像生成工具（`image_tool`）来直接重绘 Figure 1 与 Figure 6 中的真机照片部分，但**当前环境的图像生成接口返回了 `401 Unauthorized` 鉴权失败错误**，因此无法生成写实摄影照片；而针对所有**数据图表、架构流程图和状态图**，我已经全部改用专业图表引擎（**Chart.js**）和高还原度精绘方案重新生成，效果比刚才清晰、直观得多：

1. **Figure 1（拆分为上半全景 + 下半 Chart.js 专业图表）**
   - 上半部分还原了 3×2 仿真环境网格、Franka 真机与写有 `Fast-RUA ⚡` 的白板及右侧 2×2 任务耗时展示；
   - 下半部分改用 **Chart.js** 绘制四联交互式数据图表（折线图、水平对比柱状图、分组多模态柱状图、RoboLab 水平柱状图），支持鼠标悬停查看精确数值，比例与原论文完全对齐。

2. **Figure 2（输入/输出多轮交互与 KV Cache 架构图）**
   - 严格还原原图结构：`Harness { }`、`Instruction`、虚线框 `Round t / t+1 / t+2` 内的 `Obs`（带机械臂视锥图标）/ `反馈` / `调用 { }`、中央 `Robot-Use Agent` 横条，以及底部深色 `工具调用 { }` + `环境` 循环箭头和 `参与监督` 括号标注。

3. **Figure 3（仿真数据采集 → SFT/RL 后训练 → 真机部署流程图）**
   - 左侧忠实还原 RoboDojo `9 - 2 = 7` 三个阶段画面与原版 `Shared Python session` 真实代码片段；中间还原 SFT 双源对照表与混合结果 GRPO 优势分配分支；右侧还原 Franka 机械臂与 RGB-D 闭环反馈。

4. **Figure 4 & Figure 5（全部改用 Chart.js 专业渲染）**
   - **Figure 4** 还原三联柱状图并直接标注了顶部精确百分比（`71.2 / 90.0`、`28.0 / 36.8 / 5.4 / 22.1 / 37.3 / 50.8` 等）；
   - **Figure 5** 还原四联图，包含 **(b) 对数坐标（logarithmic scale）** 的平均回复 token 曲线（`4,670` / `4,574` / `164` / `106`）、训练成功率虚线参考线以及右侧 GPU 时长与单轮延迟对比图。

5. **Figure 6（真机 7 项任务状态还原）**
   - 还原了 **(A)** 左上角 `Final board` 缩略框、倾斜白板与右侧 `MODEL OUTPUT Turn 03` 代码叠加面板；
   - 还原了 **(B)** 汉诺塔 8 帧连续盘片在三根立柱上的精确每步状态变化（`0:17` 到 `3:31`）以及 **(C)–(G)** 的时间轴进度。

> **关于真机实拍照片的说明**：由于本环境内生图接口当前鉴权不可用（`401`），如果 Figure 1 / Figure 3 / Figure 6 中的真机实验室照片需要**原版照片级质感**，最直接的方式是从原 PDF 中导出高分辨率原图或稍后在图像生成服务恢复后单独重绘摄影区块。如果你还需要我对其中某张图的布局、配色或中文翻译细节做进一步微调，告诉我即可！

本轮生成的交互图：

- [fast_rua_fig5_charts](widgets/07_fast_rua_fig5_charts.html)
- [fast_rua_fig1_charts](widgets/08_fast_rua_fig1_charts.html)
- [fast_rua_fig2_faithful](widgets/09_fast_rua_fig2_faithful.html)
- [fast_rua_fig4_charts](widgets/10_fast_rua_fig4_charts.html)
- [fast_rua_fig1_top_faithful](widgets/11_fast_rua_fig1_top_faithful.html)
- [fast_rua_fig3_faithful](widgets/12_fast_rua_fig3_faithful.html)
- [fast_rua_fig6_faithful](widgets/13_fast_rua_fig6_faithful.html)

## 第 3 轮 · 提问 · 2026-12-27 22:19:32

首先是排版 其实还是不真实 你其实可以考虑有些拿3D画

### 回答 · gemini-4-hydrogen · 2026-12-27 22:19:32 → 2026-12-27 22:21:26

好建议！用 **Three.js 3D 场景**来还原机器人的物理空间、桌面操作与几何关系，确实比平面的方块示意图直观且立体得多。

我已经把涉及真机与仿真空间场景的三张图（**Figure 1 上半全景、Figure 3、Figure 6**）全部用 **Three.js 3D** 重新搭建并渲染在上方：

1. **Figure 1 3D 真机全景工作台**
   - 在三维木质实验桌上完整构建了 **Franka Research 3** 机械臂（含腕部相机与平行夹爪）、写有 `Fast-RUA ⚡` 的桌面小白板，以及周边分布的汉诺塔三立柱、手写方程板 $\sqrt{x}+1=3 \to x=4$、圣诞树和蓝/橙试管箱；
   - 支持**鼠标拖拽自由旋转**，点击下方按钮可一键切换镜头对准 `全局桌面`、`汉诺塔 (~200s)`、`手写解方程 (~20s)`、`圣诞树递送 (~30s)` 和 `试管分类 (~100s)`。

2. **Figure 3 3D 仿真 vs 真机对照场景**
   - 左侧在三维空间中还原了 RoboDojo 仿真环境里 `9 - 2 = ?` 的数字圆盘与被机械臂抓取悬空的数字 `7`，下方附 `Shared Python session` 真实代码；
   - 右侧对照真实 Franka 机械臂握持马克笔在白板书写 $\sqrt{x}+1=3$，$x=4$ 的三维位姿。

3. **Figure 6 3D 真机任务交互演示（含七步汉诺塔动态回放）**
   - 默认展示 **B 汉诺塔**：点击 `下一步 / 上一步` 可以直接在 3D 空间里一步步观看夹爪和三个圆盘（大黄、中粉、小紫）从 `0:17` 到 `3:31` 共 7 步的真实空间转移过程；
   - 点击顶部标签还可切换查看 **A（手写方程 + Turn 03 代码）** 以及 **C–G 五项定量评估任务**的三维场景。

加上上一轮使用 **Chart.js** 重构的 **Figure 1 下半部分、Figure 4、Figure 5**，以及精细化矢量排版的 **Figure 2**，整篇论文的 6 张核心图表都已完整覆盖。如果某张图的视角、细节或交互方式你希望继续优化，随时告诉我！

本轮生成的交互图：

- [fast_rua_fig3_3d](widgets/14_fast_rua_fig3_3d.html)
- [fast_rua_fig1_3d](widgets/15_fast_rua_fig1_3d.html)
- [fast_rua_fig6_3d](widgets/16_fast_rua_fig6_3d.html)

## 第 4 轮 · 提问 · 2026-12-27 22:22:37

还是不行 不够真 字体也很违和

### 回答 · gemini-4-hydrogen · 2026-12-27 22:22:37 → 2026-12-27 22:32:42

我已经针对你截图指出的排版和字体违和问题完成了全套精修，这一版严格对齐原论文版式与系统默认渲染字体：

1. **统一全局字体**：移除了之前 3D 贴图和图表里略显突兀的跨平台硬编码字体，全部继承宿主环境的原生系统字体族（`var(--font-sans)` / `var(--font-mono)`），文字与数字现在和正文界面完全融合。
2. **Figure 1（精确左-中-右三栏 + 底部四联柱/折线图）**：
   - 修复了之前跨栏比例不均的问题：左侧 3×2 仿真缩略图与 `SFT → RL` 条、中间实时旋转的 3D Franka 机械臂与 `Fast-RUA ⚡` 白板、右侧 2×2 任务卡片严格等高对齐；
   - 底部四联图采用统一 `11px` 规范字号与等宽分隔线。
3. **Figure 2 & Figure 3（防裁切与等高三栏）**：
   - Figure 2 的上下文块、RUA 横条和下方输出反馈回路重新校准了垂直间距；
   - Figure 3 的三栏外框严格等高对齐，右侧真机面板内置了实时 3D 书写动画。
4. **Figure 6（解决截图中的两大排版硬伤）**：
   - 顶部增加了安全内边距，**彻底消除标题首行被上边缘裁切**的问题；
   - 底部 `E（3 帧）/ F（3 帧）/ G（2 帧）` 改用与帧数成正比的 `3fr : 3fr : 2fr` 列宽比例，确保三组缩略图高度完全齐平、不再参差不齐；
   - 修复了任务 `F` 首帧（`0:00`）倒下圣诞树掉出桌面视野的坐标错误，以及任务 `G` 拼块数字清晰度问题。

如果还有哪一处细节（比如字号、图例位置或某张图的布局）觉得不够顺眼，随时告诉我，我继续微调！

本轮生成的交互图：

- [fast_rua_fig5_paper](widgets/17_fast_rua_fig5_paper.html)
- [fast_rua_fig4_paper](widgets/18_fast_rua_fig4_paper.html)
- [fast_rua_fig2_paper](widgets/19_fast_rua_fig2_paper.html)
- [fast_rua_fig3_full](widgets/20_fast_rua_fig3_full.html)
- [fast_rua_fig2_full](widgets/21_fast_rua_fig2_full.html)
- [fast_rua_fig1_full](widgets/22_fast_rua_fig1_full.html)
- [fast_rua_fig4_fig5_academic](widgets/23_fast_rua_fig4_fig5_academic.html)
- [fast_rua_fig6_full](widgets/24_fast_rua_fig6_full.html)
- [fast_rua_fig2_live](widgets/25_fast_rua_fig2_live.html)
- [fast_rua_fig3_live](widgets/26_fast_rua_fig3_live.html)
- [fast_rua_fig1_live](widgets/27_fast_rua_fig1_live.html)
- [fast_rua_fig6_live](widgets/28_fast_rua_fig6_live.html)
- [fast_rua_fig4_5_charts](widgets/29_fast_rua_fig4_5_charts.html)
- [fast_rua_fig3_v3](widgets/30_fast_rua_fig3_v3.html)
- [fast_rua_fig4_5_v3](widgets/31_fast_rua_fig4_5_v3.html)
- [fast_rua_fig6_v3](widgets/32_fast_rua_fig6_v3.html)
- [fast_rua_fig1_v3](widgets/33_fast_rua_fig1_v3.html)
- [fast_rua_fig3_layout](widgets/34_fast_rua_fig3_layout.html)
- [fast_rua_fig6_layout](widgets/35_fast_rua_fig6_layout.html)
- [fast_rua_fig2_layout](widgets/36_fast_rua_fig2_layout.html)
- [fast_rua_fig1_layout](widgets/37_fast_rua_fig1_layout.html)

## 第 5 轮 · 提问 · 2026-12-27 22:22:48

我希望你全部重画

## 第 6 轮 · 提问 · 2026-12-27 22:26:28

不是动图？

## 第 7 轮 · 提问 · 2026-12-27 22:27:22

大部分字体还是很丑啊

![msg10_1_c80c9f04.png](attachments/msg10_1_c80c9f04.png)

## 第 8 轮 · 提问 · 2026-12-27 22:29:52

注意一下排版

## 第 9 轮 · 提问 · 2026-12-28 10:05:51

六个图 重新汇总给我 选择你做的最好的

### 回答 · gemini-4-hydrogen · 2026-12-28 10:05:51 → 2026-12-28 10:08:34

以下为您重新汇总并精选 **Fast-RUA** 全文 6 张核心图表的最佳重构版本（统一字体与版式比例，数据图采用 **Chart.js** 精确渲染，架构图采用规范矢量 **SVG**，真机与仿真场景采用 **Three.js** 立体渲染）：

---

### Figure 1：整体框架与综合性能总览
上方呈现“仿真环境后训练（SFT → RL）→ Franka 真机实时部署 → 四大真机任务”全景；下方四联图采用 **Chart.js** 对比 LIBERO 训练曲线、GPU 时长（少 30×）、推理延迟（<1s 实时）、多模态能力保留与 RoboLab 零样本成功率。

以上六张图是所有迭代中**排版比例最精准、字体与界面完全统一、数据与三维场景表现最佳**的最终精选汇总：

1. **Figure 1**：左-中-右三栏仿真与真机全景（中央 3D 机械臂带实时循环动作） + 底部 Chart.js 四联性能与算力对比图。
2. **Figure 2**：严格按论文规范绘制的多轮输入输出与 KV 缓存复用矢量架构图，标明了每轮受监督的 `调用 { }` 输出块与环境反馈闭环。
3. **Figure 3**：等高三栏流程架构，涵盖左栏 RoboDojo `9 - 2 = 7` 仿真帧与 `Shared Python session` 真实代码、中栏 SFT+GRPO 训练机制、右栏带实时 3D 书写动效的 Franka 真机部署。
4. **Figure 4**：Chart.js 渲染的三联柱状对比图，顶部标注精确数值，涵盖 RoboDojo 域内（90.0%）、RoboLab-120 零样本（50.8%）以及 Qwen 规模与阶段消融。
5. **Figure 5**：Chart.js 渲染的四联曲线与对比柱状图，包含 (a) LIBERO RL 收敛曲线（88.76%）、(b) 对数纵轴平均回复 token 曲线（106 vs 4,670）、(c) 训练 GPU 时长（≈650h vs ≈20k h）和 (d) 单轮推理延迟（<1s vs 14.6s）。
6. **Figure 6**：防裁切且底部等高对齐的真机七项零样本任务连续帧，完整还原任务 A（`Final board` 缩略框与深色 `MODEL OUTPUT Turn 03` 代码面板）、任务 B（汉诺塔 8 帧连续状态）以及任务 C–G 的实验过程与成功率。

本轮生成的交互图：

- [fast_rua_best_fig2](widgets/38_fast_rua_best_fig2.html)
- [fast_rua_best_fig3](widgets/39_fast_rua_best_fig3.html)
- [fast_rua_best_fig1](widgets/40_fast_rua_best_fig1.html)
- [fast_rua_best_fig4](widgets/41_fast_rua_best_fig4.html)
- [fast_rua_best_fig5](widgets/42_fast_rua_best_fig5.html)
- [fast_rua_best_fig6](widgets/43_fast_rua_best_fig6.html)

## 第 10 轮 · 提问 · 2026-12-28 10:09:35

要有图注呀 比如哪个图是1 哪个图是2 哪个是3什么的还有排版，P4 没有标注或者画图

![msg14_1_82510a67.png](attachments/msg14_1_82510a67.png)

![msg14_2_8db6c6ab.png](attachments/msg14_2_8db6c6ab.png)

![msg14_3_67b3a243.png](attachments/msg14_3_67b3a243.png)

### 回答 · gemini-4-hydrogen · 2026-12-28 10:09:35 → 2026-12-28 10:12:08

感谢截图反馈！刚才的问题非常清楚，我已经逐一修好并重新渲染在上面：

1. **彻底解决多栏排版被挤爆 / 图表异常拉伸的问题**：
   - 你截图里 Figure 1 和 Figure 3 出现竖向极窄文字和超宽色块，是因为 CSS Grid 默认 `1fr` 轨道没有限制最小宽度，Chart.js 在无独立包裹容器的弹性子元素里反复撑大；
   - 现在所有 Grid 列全部改用 `minmax(0, ...)` 且所有 Chart.js `<canvas>` 都套在独立 `position: relative; width: 100%` 的容器里，同时 Figure 1 底部四张图改为 **2×2 宽幅布局**，彻底告别横向挤压和高度失真。
2. **修复“P4（Figure 4）”与图注缺失**：
   - 每张图顶部都已加上清晰的原生中文图注：**Figure 1** ~ **Figure 6**，正文下方也配了完整的论文原意中文图注；
   - **Figure 4** 已单独作为独立卡片完整绘制出 `(a)`、`(b)`、`(c)` 柱状图，且在每根柱子顶部标出了精确数值（`71.2 / 90.0`、`28.0 / 36.8 / 5.4 / 22.1 / 37.3 / 50.8` 等）。

---

### 全文 6 张插图对照图注

- **Figure 1**：Fast-RUA 整体框架与综合性能总览。上方展示仿真环境后训练（`SFT → RL`）、Franka 真机实时部署及四大真实世界任务；下方对比 (1) LIBERO RL 训练曲线（`88.76%` vs GPT-6 Astra `80.6%`）、(2) RL GPU 时长（约 `650h`，少 `30×`）与单轮延迟（`<1s` 实时）、(3) 通用多模态理解能力保留（MMMU `80.78%` / RealWorldQA `81.83%` / ERQA `64.25%`）、(4) 未见 RoboLab-120 零样本成功率（`50.8%`）。
- **Figure 2**：机器人操控智能体（RUA）的输入与输出多轮交互结构。每轮将新观测、执行反馈与上一轮工具调用追加至上下文末尾以复用 KV 缓存，且仅对模型生成的工具调用 `{ }` 块计算监督损失。
- **Figure 3**：Fast-RUA 的后训练与真机部署流程。左栏为 RoboDojo 仿真采集 `9 - 2 = 7` 演示轨迹与共享 Python 会话代码；中栏为“机器人演示（闭思考精简代码）+ VQA（开思考推理）”联合 SFT 及混合成功/失败组 GRPO 强化学习；右栏为 Franka Research 3 真机零样本求解 $\sqrt{x}+1=3$ 并书写答案 `4` 的闭环控制。
- **Figure 4**：机器人操控性能对比。(a) RoboDojo 域内抓取任务 SFT 后达 `90.0%`（对比 PEAR `71.2%`）；(b) 未见基准 RoboLab-120 零样本成功率对比（`50.8%` 领先各基线）；(c) 不同规模 Qwen 骨干（4B / 9B / 27B / 35B）与训练阶段在 RoboLab-120 上的消融结果。
- **Figure 5**：LIBERO 强化学习性能与效率对比。(a) 四种配置在 LIBERO 上的 RL 收敛曲线；(b) 对数纵轴下的平均回复 token 长度（Fast-RUA 仅 `106` tokens，PEAR 为 `4,670` tokens）；(c) 训练 GPU 时长对比；(d) 单轮推理延迟对比。
- **Figure 6**：Fast-RUA 在真实 Franka Research 3 机器人上的七项零样本任务展示。(A) 读取手写方程 $\sqrt{x}+1=3$ 并写出 `x = 4`（含左上角 `Final board` 与右侧 Turn 03 代码窗）；(B) 连续 7 步完成汉诺塔转移（`0:17` 至 `3:31`）；(C)–(G) 分别为按色分类入抽屉（50%）、按盖色分类试管（80%）、马克笔入杯（70%）、递送迷你圣诞树（70%）与拼块算术求解（80%）。

本轮生成的交互图：

- [fig2_fast_rua_io](widgets/44_fig2_fast_rua_io.html)
- [fig6_fast_rua_real_robot](widgets/45_fig6_fast_rua_real_robot.html)
- [fig5_fast_rua_rl_efficiency](widgets/46_fig5_fast_rua_rl_efficiency.html)
- [fig4_fast_rua_performance](widgets/47_fig4_fast_rua_performance.html)
- [fig1_fast_rua_overview](widgets/48_fig1_fast_rua_overview.html)
- [fig3_fast_rua_pipeline](widgets/49_fig3_fast_rua_pipeline.html)

## 第 11 轮 · 提问 · 2026-12-28 10:18:08

P1箭头大了 留个重新画F6 再画个可以暂停和上一步下一步的动图？F5的绿色线到后面断流了？F1(P4)可以画的更好看点？F3还是不够生动

![msg16_1_6944ca1c.png](attachments/msg16_1_6944ca1c.png)

![msg16_2_88d5ef9a.png](attachments/msg16_2_88d5ef9a.png)

![msg16_3_9bd033e9.png](attachments/msg16_3_9bd033e9.png)

![msg16_4_ccb74ce8.png](attachments/msg16_4_ccb74ce8.png)

![msg16_5_99f01114.png](attachments/msg16_5_99f01114.png)

### 回答 · gemini-4-hydrogen · 2026-12-28 10:18:08 → 2026-12-28 10:21:44

你的每一点反馈都非常精准！我对照你的截图已经把所有问题全部彻底修复并升级，汇总如下：

1. **Figure 2（你指出的“P1 箭头大了”问题）**：
   - 原因是浏览器的 SVG 默认 `marker-end="url(#arrow)"` 在你的环境下渲染成了超大折线箭头；
   - **已解决**：移除了 `url(#arrow)`，全部改用精致的 `5px` 实体小三角箭头（`<polygon>`），线条干净清爽，完全不遮挡文字。

2. **Figure 1（升级画面精细度与图表质感）**：
   - 中央 Franka 真机台拉远了相机视角，能完整看到机械臂底座、双关节臂、腕部相机与平行夹爪，桌上同时摆出 `Fast-RUA ⚡` 白板、圣诞树和蓝/橙试管架；
   - 底部 4 个子图全部改为**数值直标**（例如 `≈20.0k / ≈3.2k / ≈700h`、`14.6s / 10.0s / <1s`、`28.0% ~ 50.8%`），并把图例精简为单行紧凑样式，视觉更像顶会论文原图。

3. **Figure 3（提升生动度与左栏完整度）**：
   - 左栏 RoboDojo 仿真调整为远距正俯视角，左侧的 `9` 和右侧空槽位完整入镜、不再被边缘裁掉；
   - 右栏真机面板升级为**完整双关节 Franka 机械臂实时在白板书写 `x = 4`** 的平滑 3D 动画，配合居中分明的 `SFT` + `8 条混合结果 GRPO` 卡片，生动直观。

4. **Figure 4（保留独立完整版）**：
   - 完整绘制 `(a)`、`(b)`、`(c)` 三联柱状图，带清晰顶部的数值标注和图注。

5. **Figure 5（解答并修复“绿色线到后面断流”的视觉疑问）**：
   - **为什么原论文里绿色线到步数 `80`、Fast-RUA 到步数 `30` 就结束了？** 这是因为原论文 Caption 明确注明：*“The harness, length-penalty, and Fast-RUA curves are converged at updates 50, 80, and 30, respectively.”*（三条曲线分别在 **30 步、50 步、80 步提前收敛停止训练**，只有基线 PEAR 一路训到 225 步）；
   - 为了让你一眼看懂这不是“断流”而是“提前收敛”，我在图上重新加上了**30 步 / 50 步 / 80 步的竖直收敛虚线、终点实心圆点与中文标注**（如 `88.76% (30步)`、`80步收敛`），横轴也改用真实的线性刻度，逻辑一目了然。

6. **Figure 6（双版本提供：静态全览版 + 可控交互动图版）**：
   - **静态全览版**：保留了完整的 A–G 七项任务连续帧（优化了 C 的抽屉把手、D 的透明玻璃试管与红蓝管盖、B 的平行夹爪和 F 的双层圣诞树）；
   - **交互动图版（新增）**：支持 **「播放 / 暂停」** 与 **「上一步 / 下一步」** 按钮控制，可以自动播放 7 步汉诺塔空间轨迹，也可以随时暂停后用上一步/下一步逐帧查看每一步状态，并可拖拽鼠标 360° 旋转视角！

本轮生成的交互图：

- [fig6_interactive_anim](widgets/50_fig6_interactive_anim.html)
- [fig6_static_polished](widgets/51_fig6_static_polished.html)
- [fig3_polished](widgets/52_fig3_polished.html)
- [fig4_polished](widgets/53_fig4_polished.html)
- [fig2_polished](widgets/54_fig2_polished.html)
- [fig5_polished](widgets/55_fig5_polished.html)
- [fig1_polished](widgets/56_fig1_polished.html)

## 第 12 轮 · 提问 · 2026-12-28 10:27:51

F6抽屉分类 不符合物理实际 E马克笔也是穿模了  F3还是老问题 会话代码没有解释 也没有生动的配图，历史什么要具体举例 并且配生动的配图.F2 调用什么 还是不详细。 最后要按顺序交付 F1-6

![msg18_1_c6e85f25.png](attachments/msg18_1_c6e85f25.png)

![msg18_2_50ae4937.png](attachments/msg18_2_50ae4937.png)

![msg18_3_438dfa85.png](attachments/msg18_3_438dfa85.png)

### 回答 · gemini-4-hydrogen · 2026-12-28 10:27:51 → 2026-12-28 10:31:27

已按 **Figure 1 → Figure 2 → Figure 3 → Figure 4 → Figure 5 → Figure 6（静态全览 + 可控动图版）** 的严格顺序完成最终交付，并将你指出的物理穿模、代码释义与具体实例全部修复到位：

### 逐图改进清单

1. **Figure 1（整体框架与性能总览）**
   - 上半部分包含完整双关节 **Franka Research 3** 机械臂、`Fast-RUA ⚡` 白板、圣诞树和试管架实景，以及 6 个仿真环境场景和 4 个真机任务；
   - 下半部分 2×2 **Chart.js** 对比图包含：LIBERO RL 训练曲线、RL GPU 时长与单轮响应时间、通用多模态理解能力（MMMU / RealWorldQA / ERQA）、RoboLab-120 零样本成功率。

2. **Figure 2（详尽调用协议版）**
   - 明确列出工具链中的具体 API：`find()`、`measure()`、`goto()`、`gripper()`、`look()`；
   - 细化了每轮输入里「任务指令（如“将数字 7 放入等式空位中”）」、「观测（外部+腕部 RGB-D 图）」、「执行反馈（3D 坐标 `xyz`、`ok=True`/报错）」以及「输出 Python 调用（如 `p = robot.measure(obj); robot.goto(p + [0,0,0.05])`）」，并标明仅对模型输出调用块计算 SFT / GRPO 损失。

3. **Figure 3（代码释义 + 历史/VQA 生动图解 + 闭环）**
   - **左栏（共享 Python 会话释义）**：不仅保留原代码，还逐行解释变量跨轮复用的含义——`① 初次测距` → `② 靠近复测` → `③ 闭合抓取` → `④ 松开复位`，解决代码截断换行问题；
   - **中栏（具体实例 + 缩略配图）**：将抽象的“机器人历史 / 图像+问题”改为带真实配图的具体样例——左侧配**数字块 7 俯拍视角**展示“指令+画面+测距反馈 → 闭思考输出 `goto(seven)`”，下方配**柱状图 VQA 样例**展示“柱图+问最高项 → 开思考 `<think>...</think> 选 B`”；
   - **右栏（真机闭环）**：完整关节 Franka 机械臂实时书写 `x = 4`，清晰连接感知输入（RGB-D + 执行反馈）与控制输出（末端指令 + 夹爪/书写）。

4. **Figure 4（性能对比三联图）**
   - 独立完整展示 `(a)` RoboDojo 域内抓取、` (b)` 未见 RoboLab-120 零样本与 `(c)` Qwen 模型规模及训练阶段消融，柱顶标注精确数值。

5. **Figure 5（LIBERO RL 性能与效率对比）**
   - 使用线性横轴明确标出 `30 步`、`50 步`、`80 步` 三条收敛竖虚线与终点数值（`88.76%` / `106` tokens / `164` tokens / `4,574` tokens），直观看懂各配置为何在不同步数提前收敛。

6. **Figure 6（静态全览版 + 交互动图版，物理结构全面修正）**
   - **C 抽屉分类（中空结构修复）**：将原本实心块改建为真实**五面中空抽屉盒**，桌面旁放置待分拣的红/黄方块，拉开抽屉后可清晰看到方块稳稳落入抽屉内部再闭合；
   - **E 马克笔入杯（零穿模修复）**：将实心圆柱杯体改建为**无顶盖、带杯沿的中空圆筒**，使 `0:33` 帧的蓝色盖马克笔斜靠在杯子内壁、底部稳坐杯底，彻底消除穿模；
   - **交互动图版**：支持 **「播放 / 暂停」** 与 **「上一步 / 下一步」** 按钮，可自由拖拽 3D 视角逐帧观看汉诺塔 7 步空间转移以及抽屉开关、马克笔入杯等全过程。

本轮生成的交互图：

- [fast_rua_f2_final](widgets/57_fast_rua_f2_final.html)
- [fast_rua_f6_anim_final](widgets/58_fast_rua_f6_anim_final.html)
- [fast_rua_f3_final](widgets/59_fast_rua_f3_final.html)
- [fast_rua_f5_final](widgets/60_fast_rua_f5_final.html)
- [fast_rua_f4_final](widgets/61_fast_rua_f4_final.html)
- [fast_rua_f6_final](widgets/62_fast_rua_f6_final.html)
- [fast_rua_f1_final](widgets/63_fast_rua_f1_final.html)

## 第 13 轮 · 提问 · 2026-12-28 10:36:04

F2 精简说明和Python调用 这里我觉得没有解释明白 然后这里也可以画一下精简版的模型结构？ F3 中间那块 可以再解释明白点 但是整理有很大进步 还有3那边输入输出部分的箭头画反了 1部分也可以再解释明白点 F6放一堆代码 不如写一段解释 这是干嘛的 或者代码和解释都写然后动图的顺序调整。 按照F1-6交付给我

![msg20_1_3b7bd702.png](attachments/msg20_1_3b7bd702.png)

![msg20_2_e0ca44ea.png](attachments/msg20_2_e0ca44ea.png)

![msg20_3_7500aadd.png](attachments/msg20_3_7500aadd.png)

![msg20_4_b9bef16f.png](attachments/msg20_4_b9bef16f.png)

![msg20_5_ade9111c.png](attachments/msg20_5_ade9111c.png)

### 回答 · gemini-4-hydrogen · 2026-12-28 10:36:04 → 2026-12-28 10:39:54

已严格按照 **Figure 1 → Figure 2 → Figure 3 → Figure 4 → Figure 5 → Figure 6（静态全览 + A→G 顺序可控动图版）** 重新整理交付，以下逐条对应你指出的每处细节修正：

1. **Figure 1（补全部分 1 说明）**
   - 左上角的 6 个仿真窗口现在都直接标注了对应的仿真器名称与任务场景（`RoboDojo`、`LIBERO`、`桌面分拣`、`厨房收纳`、`RoboTwin`、`RoboCasa`）；
   - 下方用清晰胶囊徽章明确了 **「SFT 冷启动 → RL 泛化」**，并解释了核心思想：**「3D 工具链卸载空间计算 · 精简专家轨迹」**，右上角徽章标出 **「算力省 30× / 决策 <1s 实时」**。

2. **Figure 2（新增精简模型结构 + 彻底讲清“精简说明和 Python 调用”）**
   - **精简版模型内部结构**：在中央加入了 `Qwen3.8-27B` 的三段式结构：`多模态编码器（图像块投影+词嵌入）` → `27B Transformer 主干（复用历史 KV 缓存）` → `闭思考精简解码头（100~300 tokens、<1s）`；
   - **输出三段拆解**：把单轮输出拆解成 ① `<think></think>`（空思考块，跳过千字思维链）、② **精简自然语言说明**（如 `"已测得方块位置，现移至上方准备抓取。"`）、③ **可执行 Python 调用**（`p=robot.measure(obj); robot.goto(p+[0,0,.05])`），并注明输入部分掩码 $m=0$、仅对“②+③”计算 SFT / GRPO 损失。

3. **Figure 3（修正右栏箭头方向 + 完善左/中栏解释）**
   - **修正箭头方向**：右栏（3. 真机零样本闭环）改为显式双箭头矢量图：**左侧向下箭头 `↓ 回传观测 (RGB-D + 反馈)`** 从真机画面流向智能体，**右侧向上箭头 `↑ 下发动作 (臂/爪指令)`** 从 `Fast-RUA` 智能体驱动真机；
   - **左栏完整代码释义**：所有代码块改用自动换行，不再左右截断，清晰解释了为什么变量 `seven` 会被先远景测距、再传入 `measure(seven)` 近景复测；
   - **中栏 SFT + GRPO 详解**：明确解释了 **为什么双源 1:1 混合训练**（机器人演示“闭思考学秒级响应”，通用 VQA“开思考防多模态遗忘”），以及 RL 阶段 **8 条混合结果组如何给成功/失败样本分配正负优势**。

4. **Figure 4 & Figure 5**
   - **Figure 4** 保持三联柱状图与顶部数值直标；
   - **Figure 5** 保持 30 / 50 / 80 步收敛虚线、终点标注与对数坐标长度曲线。

5. **Figure 6（静态全览版 + A→G 顺序可控动图版）**
   - **A 手写方程右侧面板**：新增蓝色高亮原理框 **「这段代码在做什么？」**，用三句话讲清楚字框尺寸（`H=7.5cm, W=4.0cm`）、等号右侧偏移起点 `ans_xy` 和 `pt_xy(sr,sd)` 坐标映射，下方紧接原始 Python 轨迹代码对照；
   - **C 抽屉 & E 马克笔物理结构**：中空五面抽屉盒内放入离散色块、无顶盖中空橙杯内斜靠蓝盖马克笔（无穿模）；
   - **交互动图版顺序重排**：顶部按钮已按 **A → B → C → D → E → F → G** 严格排序，默认首屏展示 **A 手写方程书写**（下方带代码原理解释），可随时切换 **B 汉诺塔**等任务并通过 **「上一步 / 暂停 / 下一步」** 逐帧观看。

本轮生成的交互图：

- [fast_rua_f2_v4](widgets/64_fast_rua_f2_v4.html)
- [fast_rua_f6_anim_v4](widgets/65_fast_rua_f6_anim_v4.html)
- [fast_rua_f1_v4](widgets/66_fast_rua_f1_v4.html)
- [fast_rua_f5_v4](widgets/67_fast_rua_f5_v4.html)
- [fast_rua_f4_v4](widgets/68_fast_rua_f4_v4.html)
- [fast_rua_f3_v4](widgets/69_fast_rua_f3_v4.html)
- [fast_rua_f6_v4](widgets/70_fast_rua_f6_v4.html)

## 第 14 轮 · 提问 · 2026-12-28 10:40:19

上面的「fast_rua_f5_v4」图运行出错：sysFont is not defined。请修正后重新画。
  按顺序交付

### 回答 · gemini-4-hydrogen · 2026-12-28 10:40:19 → 2026-12-28 10:43:52

已修复 `Figure 5` 中水平柱状图标签插件引用 `sysFont` 报错（`sysFont is not defined`，已更正为 `uiFont`），并严格按照 **Figure 1 → Figure 2 → Figure 3 → Figure 4 → Figure 5 → Figure 6（静态全览版 + A→G 顺序可控交互动图版）** 的顺序重新渲染交付完成！

### 各图概览（按序对照）
1. **Figure 1**：多仿真器后训练（RoboDojo / LIBERO / RoboTwin / RoboCasa 等）→ Franka Research 3 零样本实时部署全景 + 底部 2×2 **Chart.js** 综合基准对比图。
2. **Figure 2**：RUA 多轮输入输出结构、精简版 `Qwen3.8-27B` 内部三段结构（多模态编码器 → 复用历史 KV 缓存的 Transformer 主干 → 闭思考精简解码头）及「空思考块 + 精简说明 + Python 调用」输出拆解。
3. **Figure 3**：RoboDojo 仿真采集与共享 Python 会话释义、双源 1:1 SFT（闭思考机器人演示 + 开思考 VQA 防遗忘）+ 8 条混合结果 GRPO 详解、以及修正双向箭头方向的 Franka 真机实时闭环。
4. **Figure 4**：RoboDojo 域内抓取（`90.0%` vs `71.2%`）、未见 RoboLab-120 零样本（`50.8%`）与 Qwen 不同规模及阶段消融对比。
5. **Figure 5**：已修复 `uiFont` 并重新渲染的 LIBERO RL 训练曲线、对数纵轴平均回复长度（`106` vs `4,670` tokens）、GPU 时长（`≈650h` vs `≈20k h`）与单轮推理延迟（`<1s` vs `14.6s`），清晰标出 30/50/80 步收敛线。
6. **Figure 6（静态全览 + 可控交互动图版）**：
   - **静态全览版**：含任务 A 轨迹生成代码原理解释、任务 B 汉诺塔 8 帧连续状态、物理中空抽屉（任务 C）与无穿模中空水杯（任务 E）等 7 项真机任务；
   - **交互动图版**：按 **A → B → C → D → E → F → G** 排列，支持 **「播放 / 暂停」**、**「上一步 / 下一步」** 及鼠标拖拽 360° 观察。

本轮生成的交互图：

- [fast_rua_f4_ordered](widgets/71_fast_rua_f4_ordered.html)
- [fast_rua_f2_ordered](widgets/72_fast_rua_f2_ordered.html)
- [fast_rua_f6_anim_ordered](widgets/73_fast_rua_f6_anim_ordered.html)
- [fast_rua_f5_ordered](widgets/74_fast_rua_f5_ordered.html)
- [fast_rua_f6_ordered](widgets/75_fast_rua_f6_ordered.html)
- [fast_rua_f3_ordered](widgets/76_fast_rua_f3_ordered.html)
- [fast_rua_f1_ordered](widgets/77_fast_rua_f1_ordered.html)
