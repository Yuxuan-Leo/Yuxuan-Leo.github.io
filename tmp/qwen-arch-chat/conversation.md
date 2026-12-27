# Qwen 模型架构图绘制

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`b2a7a1a2-13be-4953-ba46-49e13292e3ba`  
> 导出时间：2026-12-27 08:00:27（北京时间）  
> 最后更新：2026-12-24 09:21:50（北京时间）  
> 13 轮提问、4 次回答、12 个交互图、6 个附件

---

## 第 1 轮 · 提问 · 2026-12-24 08:24:44

https://siyuan-harry.github.io/zh/research/qwen38-from-scratch/ 给我画出这个大模型的架构图 越详细越好 代码要嵌入图片，公式排版用Latex

### 回答 · kimi-k3.1-pro · 2026-12-24 08:24:44 → 2026-12-24 09:14:35

我先读一下这篇文章，确认它实现的具体模块、张量维度和公式，再画成一张包含关键代码与公式的详细架构图。

文章的主线已经确认：每 4 层是「3 个 Gated DeltaNet + 1 个 Gated Attention」，后接 Dense SwiGLU 或 Sparse MoE，并在训练时加入 MTP。接下来我会把总图和各核心模块拆开画，避免一张图密到看不清。

下面按「总架构 → Gated DeltaNet → Gated Attention / RoPE → FFN / MoE → MTP / 训练目标」拆成 5 张图。张量统一记为：\(B\)=batch，\(T\)=序列长度，\(D=d_{\text{model}}\)，\(V\)=词表大小；代码均取自文章对应仓库的核心实现并嵌入图中。

第二张展开 3/4 层使用的 Gated DeltaNet：重点看两条路径——一条产生 \(q,k,v\)，另一条产生输出门 \(z\)、写入强度 \(\beta\) 和对数衰减 \(g\)。状态 \(S\) 的方向按仓库源码统一为 \(d_k\times d_v\)。

你说得对，前面画得太像“文字流程板”，**网络拓扑、分支合流和残差连接不够直观**。我现在重画：用计算节点和连线明确画出主干、每层两条残差边，以及各模块内部真正的计算图；代码缩小为图内侧栏，不再拿大段文字充当结构图。

先把最复杂的 Gated DeltaNet 也改成真正的计算图：上面是投影与卷积分支，中间是状态读写、误差修正、rank-1 更新和跨 token 状态回路，下面是门控归一化与输出投影。

明白。这次不再只画模块名，而是下沉到**矩阵级施工图**：把 \(QK^\top\)、\(T\times T\) 因果注意力矩阵、GDN 的 \(d_k\times d_v\) 状态矩阵、Chunk 内的 \(C\times C\) 三角矩阵，以及 MoE 的 \(N\times E\) 路由矩阵都画出来。你按每张图的输入 shape、算子、输出 shape 顺序，就能逐层实现和单测。

接着是 GDN 最关键、也最容易写错的部分：先给逐 token 的参考递推，再给训练用的 Chunk 并行公式。下面的 \(U,W,P,Q_d,K_d\) 与仓库中间变量一一对应，可以据此先写慢版，再写分块版并逐项对拍。

你说得对，**符号图纸不等于能实现**。我换一种方式：先固定一组能跑通的微小配置，把每一步的shape全部写成具体数字；随后给你完整的模型代码和对拍测试。这样你能先跑通，再按同一套 shape 规则放大，而不是靠猜维度。

明白，这次按你给的参考重做成一套**有严格先后顺序的交互式图解 deck**，不再零散补图：从原始文本、Tokenizer、Embedding 开始，逐层进入 GDN、Full Attention、Dense/MoE、LM Head、MTP 和总损失；每一步同时保留输入、预处理、矩阵 shape、公式、代码和输出。先读取你给的排版规范，再按它组织页面。

这次我按参考规范做成**20 页可步进的完整 deck**，并加入三个实用能力：**Dense/MoE 视图切换、矩阵/Shape 检查表、可点击的完整实现 Trace**。顺序固定为“输入处理 → 主干 → 两种 Mixer → 两种 FFN → 输出头 → MTP → 总损失 → 对拍验证”；光点只用于指示当前数据流，手动翻页会暂停，避免排版和动画抢阅读顺序。

是我理解偏了。你要的是**用矩阵、网格、向量、头堆叠、分支与合流把网络“画出来”**，不是把 Shape 和说明文字换个卡片装起来。下面不再解释，直接给一张从输入到损失的完整图形版。

报错已定位：上一版动态拼接 SVG 的脚本里有几处参数缺少逗号，还有一处字符串内直接换行。为避免同类问题，这版我改成**静态内联 SVG 大图 + 独立轻量翻页引擎**，不再动态拼接图形字符串；重画为 12 幅连续图，图形的阅读顺序就是网络的计算顺序。

可以。这次重点修三件事：**长公式不再塞进 SVG 坐标里**，改用数学排版；**连线与文字分区**，消除遮挡；同时纠正两个容易误导的画法——Dense/MoE 明确画成“二选一”，主 LM Head 与 MTP 明确画成从主干状态分出的“并行分支”。

可以。这次把“中间过程”改成 6 个具体场景：Embedding 查表、注意力矩阵、Delta 记忆读写、Chunk 并行、MoE 路由、MTP 时间对齐。还会修正上一版一个容易误导的地方：**GDN 的 q、k、v 是从同一个卷积结果并行 split，绝不是 q→k→v 串联。** 公式以 LaTeX 源码编写并在图内做数学排版。

目前已完成：

- 阅读原文章及对应源码，核对各模块顺序与计算细节。
- 修复交互 deck 中的 JavaScript 语法错误。
- 绘制主干、输入嵌入、GDN、Gated Attention、MoE、MTP 与训练损失等多版架构图。
- 最新版将关键中间过程拆成 **6 个直观场景**，补充矩阵、状态更新、路由连线、图内代码，以及由 LaTeX 源码生成的数学排版。

尚未完成：把这些内容整合成一套**统一美观、无遮挡的最终版**，并逐页检查公式渲染、连线和移动端布局；目前尚未实际执行浏览器验收。

你可以回复 **“continue”**，我会基于最新版继续整合，不再从文字提纲重来。

本轮生成的交互图：

- [qwen38_overall_architecture](widgets/01_qwen38_overall_architecture.html)
- [qwen38_gated_deltanet_detail](widgets/02_qwen38_gated_deltanet_detail.html)
- [qwen38_full_network_topology](widgets/03_qwen38_full_network_topology.html)
- [qwen38_deltanet_computation_graph](widgets/04_qwen38_deltanet_computation_graph.html)
- [qwen38_attention_matrix_blueprint](widgets/05_qwen38_attention_matrix_blueprint.html)
- [qwen38_deltanet_matrix_chunk_blueprint](widgets/06_qwen38_deltanet_matrix_chunk_blueprint.html)
- [qwen38_concrete_shape_walkthrough](widgets/07_qwen38_concrete_shape_walkthrough.html)
- [qwen38_zero_to_one_interactive_deck](widgets/08_qwen38_zero_to_one_interactive_deck.html)
- [qwen38_complete_visual_anatomy](widgets/09_qwen38_complete_visual_anatomy.html)
- [qwen38_zero_to_one_interactive_deck_v2](widgets/10_qwen38_zero_to_one_interactive_deck_v2.html)
- [qwen38_polished_visual_math](widgets/11_qwen38_polished_visual_math.html)
- [qwen38_intuitive_latex_processes](widgets/12_qwen38_intuitive_latex_processes.html)

## 第 2 轮 · 提问 · 2026-12-24 08:30:45

再详细，网络结构 也没画 你就会写文字吗 还国模第一呢 倒数第一吧

## 第 3 轮 · 提问 · 2026-12-24 08:37:22

再详细， 你就会写文字不画网络矩阵什么的不 越详细越好 拿出你最强的水平 要我能从0到1 搓出来，

## 第 4 轮 · 提问 · 2026-12-24 08:41:30

还不够详细 也不够直观 也不能从0到一搓出来

## 第 5 轮 · 提问 · 2026-12-24 08:45:32

而且你只画gated attention吗 ，全部都画输入也画 怎么处理什么的也画 我都说了 要保留所有细节啊 排版参考这个，一定要注意顺序，可以参考https://github.com/Yuxuan-Leo/cuhksz/tree/main/%E5%85%B6%E4%BB%96%E8%B5%84%E6%96%99/Skill/ppt-to-interactive-deck 并加入一些你的新能力 要学会批判思考啊

![msg05_1_7d4fd5d8.png](attachments/msg05_1_7d4fd5d8.png)

## 第 6 轮 · 提问 · 2026-12-24 08:48:41

你就给我罗列一些数字谁愿意看 xd 我问你 是不是听不懂话呢

![msg06_1_77254633.png](attachments/msg06_1_77254633.png)

## 第 7 轮 · 提问 · 2026-12-24 08:55:38

上面的「qwen38_zero_to_one_interactive_deck」图运行出错：Failed to execute 'replaceChild' on 'Node': missing ) after argument list。请修正后重新画。

## 第 8 轮 · 提问 · 2026-12-24 08:56:19

多画图多画图你不会画可以上网找找skill什么的 网路要直观美观 且通俗易懂

## 第 9 轮 · 提问 · 2026-12-24 09:01:16

有进步，但是有些挡住了然后公式可以用Latex排版，图可以再美化且正确和直观一点呢

![msg09_1_31d44982.png](attachments/msg09_1_31d44982.png)

## 第 10 轮 · 提问 · 2026-12-24 09:06:59

可以画的再好看点？中间过程可以画的再直观点公式用LATEX排版啊

![msg10_1_6f4846af.png](attachments/msg10_1_6f4846af.png)

![msg10_2_417e1848.png](attachments/msg10_2_417e1848.png)

![msg10_3_3fb14794.png](attachments/msg10_3_3fb14794.png)

## 第 11 轮 · 提问 · 2026-12-24 09:14:45

再画一个大图 描述数据流动 怎么从token到最后的输出形成完整的闭环

### 回答 · glm-5.3-flash · 2026-12-24 09:14:45 → 2026-12-24 09:21:25 · aborted

## 第 12 轮 · 提问 · 2026-12-24 09:21:28

不是大图是动图打错了

### 回答 · glm-5.3-flash · 2026-12-24 09:21:28 → 2026-12-24 09:21:33 · aborted

## 第 13 轮 · 提问 · 2026-12-24 09:21:50

再画一个动图 描述数据流动 怎么从token到最后的输出形成完整的闭环

- 附件：[【强化学习：广义优势估计GAE】逐词打分策略实例精讲！.pdf](attachments/note_2dc17318.html)

### 回答 · glm-5.3-flash · 2026-12-24 09:21:50 → 2026-12-24 09:22:00 · aborted
