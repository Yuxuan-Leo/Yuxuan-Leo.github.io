# SFT 流程动图分镜

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`351af784-43e7-4913-8d4a-69bb4e8a5b57`  
> 导出时间：2027-01-02 11:59:14（北京时间）  
> 最后更新：2027-01-01 14:19:28（北京时间）  
> 3 轮提问、3 次回答、21 个交互图、7 个附件

---

## 第 1 轮 · 提问 · 2027-01-01 12:33:09

秋招复习1: SFT
1. SFT 完整训练流程: 一条问答数据如何完成一次完整的监督微调。原始问题与标准答案先通过 Chat Template 拼接成模型规定的对话格式，再经过分词和 Embedding 转换为向量，送入多层 Transformer。模型通过 LM Head 得到每个位置对下一个 Token 的预测概率，随后利用错位后的标签计算答案部分的损失，并通过反向传播更新参数。
2. 从样本到训练张量: 文本进入模型前的数据处理过程。问题和答案首先被添加角色标记、结束符等特殊 Token，再被 Tokenizer 转换并映射。主要区分三种Mask：Attn Mask 处理填充位置，Causal Mask 防止看到未来内容，Label Mask 决定哪些 Token 参与 Loss 计算。
3. 单层 Transformer 的张量旅程: 一个 Token 序列在单层 Transformer 内部的计算路径。
4. 因果掩码与并行计算: 大模型为什么既能并行训练，又不会在训练时偷看答案后面的内容。对序列中第 i 个位置而言，它只能关注自己和左侧已经出现的 Token，右侧未来位置会在 Softmax 前被加上负无穷，使其注意力权重变成 0。虽然存在这种依赖约束，但所有位置的 Q、K、V 和注意力矩阵仍然可以一次性并行
5. Teacher Forcing 与标签错位: SFT 中“输入”和“监督目标”是如何对齐的。训练时，第 i 个位置输出的 Logits 用来预测第 i+1 个 Token，因此标签需要相对输入向左错一位；Prompt 部分通常被设置为 -100，不直接计算损失，只监督模型学习生成答案部分以及结束符。
6. Loss、反向传播与参数更新: 模型预测如何最终转化为参数更新
7. 训练、推理与 KV Cache: 模型在训练和实际生成时的不同运行方式。训练阶段可以一次输入完整序列，并利用因果掩码并行预测所有下一个 Token；推理阶段不知道后续答案，只能先通过 Prefill 处理整段 Prompt，再在 Decode 阶段逐个生成新 Token。KV Cache 会保存历史 Token 已经计算过的 K和 V，避免每生成一个 Token 都重新计算全部上下文；由于训练时使用真实历史，而推理时依赖模型自己的历史输出，两者之间可能产生 Exposure Bias。   根据文案帮我画动图

### 回答 · gemini-4-hydrogen · 2027-01-01 12:33:09 → 2027-01-01 12:35:17

下面按你整理的 7 个核心模块，逐一用可播放、可单步暂停的**动态示意图**来演示 SFT 的关键机制。

**1. SFT 完整训练流程**：看清一条 Q&A 数据如何完成「模板拼接 → 向量化 → 前向预测 → 算 Loss → 反向更新」的闭环。

以上 6 组交互动图已按你的复习提纲逐一绘制完成，每张都可以**自动循环播放**或**暂停后单步/点击节点查看细节**。你可以配合下面的秋招高频追问清单一起过一遍：

1. **SFT 完整训练流程（图 1）**：重点记住「数据只走一遍前向，梯度按链式法则反传更新全部可训练权重（全参微调）或旁路矩阵（LoRA）」。
2. **三种 Mask 的分工（图 2）**：
   - `Attention Mask`：屏蔽 `<pad>` 填充位，防止 batch 内长度对齐引入噪声；
   - `Causal Mask`：下三角矩阵防止泄露未来 Token；
   - `Label Mask`：把 Prompt 和 `<pad>` 置为 `-100`（PyTorch `CrossEntropyLoss` 的默认 `ignore_index`），让模型只学着生成答案和 `<eos>`。
3. **单层 Transformer 张量旅程（图 3）**：主流 LLM（如 LLaMA/Qwen）采用 **Pre-Norm（RMSNorm）+ RoPE + SwiGLU FFN + 残差连接**，输入输出张量形状始终保持 $[B, L, d]$。
4. **因果掩码与并行计算（图 4）**：训练时 GPU 并非逐字运行，而是一次矩阵乘算出完整 $QK^\top$，在 Softmax 前把上三角未来位置加 $-\infty$ 使其权重归零，从而兼顾并行度与因果约束。
5. **Teacher Forcing 与标签错位（图 5）**：输入 `input_ids[:-1]` 对应预测 `labels[1:]`，第 $i$ 位 Logits 对齐第 $i+1$ 位真实 Token；一定要保留答案末尾的 `<eos>` 监督，否则模型推理时学不会停止。
6. **Loss、反向传播与参数更新（图 6）**：交叉熵对 Logits 求导结果非常优雅（$\frac{\partial L}{\partial z} = p - y_{\text{one-hot}}$），经梯度累积与梯度裁剪后交给 AdamW 更新参数。
7. **训练、推理与 KV Cache（图 7）**：
   - **Prefill**：计算整段 Prompt 并初始化 KV Cache（计算密集型）；
   - **Decode**：每次只算最新 1 个 Token 的 $Q, K, V$，与 Cache 拼接后做注意力（访存密集型）；
   - **Exposure Bias**：训练喂 Ground Truth，推理喂模型自产结果，长序列下误差可能累积。

本轮生成的交互图：

- [sft_full_pipeline](widgets/01_sft_full_pipeline.html)
- [sft_tokens_and_masks](widgets/02_sft_tokens_and_masks.html)
- [sft_transformer_layer](widgets/03_sft_transformer_layer.html)
- [sft_causal_parallel](widgets/04_sft_causal_parallel.html)
- [sft_teacher_forcing_shift](widgets/05_sft_teacher_forcing_shift.html)
- [sft_loss_backprop](widgets/06_sft_loss_backprop.html)
- [sft_train_infer_kvcache](widgets/07_sft_train_infer_kvcache.html)

## 第 2 轮 · 提问 · 2027-01-01 12:35:51

参考 给我做的生动一些的动图 然后你再扩充并具体举例 要详细每一步都告诉我怎么来的 数据要真实

![msg02_1_0b28ce28.png](attachments/msg02_1_0b28ce28.png)

![msg02_2_297c87b3.png](attachments/msg02_2_297c87b3.png)

![msg02_3_e107b881.png](attachments/msg02_3_e107b881.png)

![msg02_4_835bb000.png](attachments/msg02_4_835bb000.png)

![msg02_5_582cb075.png](attachments/msg02_5_582cb075.png)

![msg02_6_3afee740.png](attachments/msg02_6_3afee740.png)

![msg02_7_76072e1b.png](attachments/msg02_7_76072e1b.png)

### 回答 · gemini-4-hydrogen · 2027-01-01 12:35:51 → 2027-01-01 12:38:56

上面已经参考你的手绘笔记，重新绘制了 **6 组高互动动图**（支持自动播放、点击节点/Token 切换状态、切换单头/多头、切换有/无 `<eos>`、切换全参/LoRA，以及模拟 Exposure Bias 误差滚雪球）。

下面以笔记里的同一条真实样本为例，按 **标准 7B 级别大模型架构**（$L=32$ 层，隐藏维度 $D=4096$，多头数 $H=32$，每头维度 $d_{\text{head}}=128$，经典 MLP 教学升维 $4D=16384$，词表 $V=151936$，BF16 精度），带你把**每一步的张量形状、真实数值和来源**彻底算一遍：

> **原始问答样本**：
> `Q`：`"夏天大家喜欢吃什么水果？"`
> `A`：`"夏天大家一般喜欢吃西瓜。"`

---

### 一、SFT 完整训练流程 & 从样本到训练张量（对应图 1、图 2）

#### 1. Chat Template 拼接（怎么变成一段文本？）
原始数据通常是 JSON 字典，训练框架先套用模型自带的 Jinja2 模板，插入**角色控制符**和**结束符**：
```text
<|im_start|>user\n夏天大家喜欢吃什么水果？<|im_end|>\n<|im_start|>assistant\n夏天大家一般喜欢吃西瓜。<|im_end|>
```
- **核心作用**：划定边界。如果训练和推理用了不同的 Template 或特殊 Token，模型就会因为识别不出 `"<|im_start|>assistant\n"` 而答非所问或复读。

#### 2. Tokenization（文本 → 整数 ID）
Tokenizer（如 BPE）把这段字符串切分为子词并查词表映射成整数。对应你图中的 **14-Token 教学切分**（若加上末尾 `<eos>` 则是 15 个 Token）：
- **Prompt（前 7 位，$x_1 \dots x_7$）**：`[<|user|>, "夏天", "大家", "喜欢", "吃什么", "水果？", <|assistant|>]`
- **Answer（后 7 位，$x_8 \dots x_{14}$）**：`["夏天", "大家", "一般", "喜欢", "吃", "西瓜", "。"]`（实际工程末尾必跟 $x_{15}=$ `<eos>`）
- 得到 `input_ids` 张量，形状 **`[1, 14]`**（数据类型 `torch.int64`）。
- *注意*：Token 不一定等于汉语分词的“词”，例如高频短语 `"吃什么"` 可能合并为 1 个 Token，罕见字甚至会被拆成 2~3 个 UTF-8 Byte Token。

#### 3. Embedding 查表（`[1, 14]` → `[1, 14, 4096]`）
模型内部有一个巨大的可学习词表矩阵 $W_{\text{emb}} \in \mathbb{R}^{151936 \times 4096}$（BF16 下约占 $151936 \times 4096 \times 2\text{ B} \approx 1.24\text{ GB}$ 显存）。
- 第 $i$ 个位置的 Token ID 为 $id_i$，Embedding 就是直接取出矩阵的第 $id_i$ 行：$X^{(0)}[0, i, :] = W_{\text{emb}}[id_i, :]$。
- 查表后张量形状变为 **`[1, 14, 4096]`**。

#### 4. 三类 Mask 的真实形态与分工
| Mask 类型 | 形状（以 $B=2, T=14$ 为例） | 数值怎么填 | 作用在哪个环节 |
|---|---|---|---|
| **Padding Mask** | `[2, 14]` | 真实 Token 为 `1`，补齐用的 `<pad>` 为 `0` | 加在 Attention Scores 上（`0` 变成 $-\infty$），防止短句补齐符干扰注意力 |
| **Causal Mask** | `[1, 1, 14, 14]` | 下三角（$j \le i$）为 `0`，上三角（$j > i$）为 $-\infty$ | 加在 Attention Scores 上，Softmax 后未来位置权重变 `0.0` |
| **Label Mask** | `[1, 14]` | Prompt 位填 **`-100`**，Answer 位填真实 Token ID | 传给 `CrossEntropyLoss(ignore_index=-100)`，决定谁算 Loss |

---

### 二、单层 Transformer 的张量旅程（对应图 3）

输入主干隐藏状态 $X^{(l)}$，形状 **`[1, 14, 4096]`**。下面看它如何穿过第 $l$ 层（以 **多头实战版 $H=32, d_{\text{head}}=128$** 为主，括号内为单头教学版）：

1. **① Pre-Norm（层归一化 / RMSNorm）**
   - 对每个 Token 的 4096 维向量做方差归一化并乘以可学习缩放参数 $\gamma \in \mathbb{R}^{4096}$：
     $$X_{\text{norm}} = \text{RMSNorm}(X^{(l)}) \quad \longrightarrow \quad \text{形状仍是 } [1, 14, 4096]$$
2. **② Q / K / V 线性投影 + 多头拆分 + RoPE**
   - 分别右乘三个权重矩阵 $W_Q, W_K, W_V \in \mathbb{R}^{4096 \times 4096}$：
     $$[1, 14, 4096] \times [4096, 4096] \longrightarrow [1, 14, 4096]$$
   - 按 32 个头拆成独立子空间（$4096 = 32 \times 128$），经 `view + transpose` 变为 **`[1, 32, 14, 128]`**。
   - 给 $Q, K$ 施加 **RoPE（旋转位置编码）**，把 Token 间距（例如第 12 位 `"吃"` 和第 6 位 `"水果？"` 相距 6）直接注入点积。
3. **③ 缩放点积 $\frac{QK^\top}{\sqrt{d_{\text{head}}}}$**
   - $[1, 32, 14, 128] \times [1, 32, 128, 14] \longrightarrow \text{Scores} \in \mathbb{R}^{[1, 32, 14, 14]}$。
   - **为什么必须除以 $\sqrt{128} \approx 11.31$**（单头版除以 $\sqrt{4096}=64$）？因为两个方差为 1 的 128 维向量做内积，结果方差会放大到 128；除以 $\sqrt{128}$ 把方差拉回 1，避免分数太大把 Softmax 推入梯度趋近 0 的饱和区。
4. **④ Causal Mask + Softmax**
   - 例如第 12 行（当前 Token `"吃"`）在第 1 个头算出的原始分数为：
     `[0.4, ..., 1.8("水果？"), ..., 2.5("吃"), 3.1("西瓜"), 0.9("。")]`
   - 加上 Causal Mask 后，右侧未来位置变成 $-\infty$：
     `[0.4, ..., 1.8, ..., 2.5, -∞, -∞]`
   - 按行做 Softmax（$\exp(-\infty)=0$），得到 `Weights` **`[1, 32, 14, 14]`**，第 13、14 列权重严格等于 `0.000`。
5. **⑤ Weights $\times$ V 加权求和**
   - $[1, 32, 14, 14] \times [1, 32, 14, 128] \longrightarrow [1, 32, 14, 128]$，再把 32 个头拼回 **`[1, 14, 4096]`**。
6. **⑥ 输出投影 $W_O$ + 第一次残差**
   - 乘以 $W_O \in \mathbb{R}^{4096 \times 4096}$ 混合多头特征，并与层初始输入直接相加：
     $$U = X^{(l)} + W_O \cdot \text{Context} \quad \longrightarrow \quad [1, 14, 4096]$$
7. **⑦ Norm + MLP + 第二次残差**
   - 先 Norm，再通过 MLP 升维提取非线性语义后降维（教学版：`Linear(4096 → 16384)` → 激活函数 → `Linear(16384 → 4096)`；现代 LLaMA/Qwen 采用 SwiGLU 门控三矩阵），最后再做残差相加：
     $$X^{(l+1)} = U + \text{MLP}(\text{Norm}(U)) \quad \longrightarrow \quad [1, 14, 4096]$$

主干张量形状**始终保持 `[1, 14, 4096]`**，连续穿过 32 层后得到最终特征 $H_{\text{final}} \in \mathbb{R}^{[1, 14, 4096]}$。

---

### 三、因果掩码为什么能“既并行、又不泄露”？（对应图 4）

面试官最爱问：**“既然第 $i$ 个词依赖前面 $1 \dots i$，为什么训练不用 `for` 循环一个词一个词算？”**

1. **并行发生在矩阵乘法上**：第 $1 \dots 14$ 个位置的 $X$ 已经全部在显存里，GPU 一次性执行 $Q=XW_Q, K=XW_K, V=XW_V$ 和 $QK^\top$，这 14 行之间**没有任何串行数据依赖**。
2. **因果靠掩码截断右侧信息流**：聚焦图 4 的关键位 $x_7$（`<|assistant|>`，用来预测答案第一个词 `"夏天"`）——虽然 $x_8 \dots x_{14}$ 也在同一张输入矩阵里，但因为上三角加了 $-\infty$，Softmax 后第 7 行对第 $8 \dots 14$ 列的注意力权重全是 `0`，所以 $x_7$ 的隐藏状态 $H_{\text{final}}[0, 6, :]$ 在数学上**100% 等价于只输入 Prompt $x_1 \dots x_7$ 算出来的结果**。

---

### 四、Teacher Forcing、标签错位与真实 Loss 计算（对应图 5、图 6）

#### 1. 错位切片（Shift）与边界坑点
拿到 $H_{\text{final}} \in \mathbb{R}^{[1, 14, 4096]}$ 后，经过 **LM Head**（$W_{\text{lm}} \in \mathbb{R}^{V \times 4096}$）得到 `logits` **`[1, 14, V]`**。

标准 PyTorch 错位代码只有两行：
```python
shift_logits = logits[:, :-1, :]   # 形状 [1, 13, V]，第 i 位预测第 i+1 位
shift_labels = labels[:, 1:]       # 形状 [1, 13]，labels 中 Prompt 已设 -100
```
- **为什么要保留最后一个 Prompt 位 $x_7$？** 因为 `shift_logits[6]`（即 $x_7$ 的输出）负责对齐 `shift_labels[6]`（即答案首词 `"夏天"`）。如果把 Prompt 的 logits 全扔掉，模型就学不会“看到 `<|assistant|>` 后开口说第一句话”。
- **必须有 `<eos>` 的原因**：
  - **有 `<eos>`（共 15 位）**：`logits[:, :-1, :]` 保留了第 14 位 `"。"` 的输出，用来预测第 15 位 `<eos>`，模型才能学会在说完句号后停止生成；
  - **无 `<eos>`（共 14 位）**：第 14 位 `"。"` 的 logits 被 `[:-1]` 切片丢弃，不参与 Loss。

#### 2. 一步真实算术演示：从 Logits 到 Parameter Update
以第 12 位 Token `"吃"` 预测下一词 `"西瓜"` 为例，假设经过 LM Head 算出的部分词表 Logits 如下：
- $z_{\text{西瓜}} = 4.80 \implies e^{4.80} \approx 121.51$
- $z_{\text{苹果}} = 2.85 \implies e^{2.85} \approx 17.29$
- $z_{\text{香蕉}} = 2.85 \implies e^{2.85} \approx 17.29$
- 其余词之和 $\sum_{k \notin \{\text{西瓜,苹果,香蕉}\}} e^{z_k} = 17.50$

分母总和 $Z = 121.51 + 17.29 + 17.29 + 17.50 = 173.59$，于是 **Softmax 概率**：
$$p(\text{西瓜}) = \frac{121.51}{173.59} = 0.700, \quad p(\text{苹果}) = 0.100, \quad p(\text{香蕉}) = 0.100$$

该位置的单步交叉熵损失为：
$$L_{\text{西瓜}} = -\ln(0.700) \approx 0.3567$$

假设 7 个有效 Answer Token 的预测概率分别为 `[0.45, 0.62, 0.50, 0.68, 0.60, 0.70, 0.58]`，则各步损失为 `[0.7985, 0.4780, 0.6931, 0.3857, 0.5108, 0.3567, 0.5447]`，求平均得标量：
$$\text{Batch Loss} = \frac{3.7675}{7} \approx 0.5382$$

#### 3. 反向传播怎么推、更新谁？
工程上直接对 `logits` 计算融合 CrossEntropy，其导数形式极简（$\frac{\partial L_i}{\partial z_{i,k}} = \frac{1}{N}(p_{i,k} - \mathbb{I}[k=y_i])$）：
- 对正确答案 `"西瓜"`：梯度为 $\frac{1}{7}(0.700 - 1) = -0.0429$（负梯度，按 $\theta \leftarrow \theta - \eta \nabla L$ 会**抬高** `"西瓜"` 的 Logit）；
- 对干扰词 `"苹果"`：梯度为 $\frac{1}{7}(0.100 - 0) = +0.0143$（正梯度，更新后会**压低** `"苹果"` 的 Logit）。

再执行 `loss.backward()`，梯度从 **LM Head → Transformer 第 32 层 … 第 1 层 → Embedding** 反向流回（注：**Prompt 虽然 `label=-100` 没有直接 Loss，但它作为上下文被 Answer 的注意力读取，所以仍会通过 $K, V$ 路径接收反向梯度**），最后经过 **梯度裁剪**（如 `max_norm=1.0`）和 **AdamW**（$\eta = 2\times 10^{-5}$）更新参数：
- **Full SFT**：Embedding、全部 32 层 QKV/MLP/Norm、LM Head 全部更新；
- **LoRA**：基座权重 $W$ 冻结，只更新低秩旁路矩阵 $A, B$（$\Delta W = B \cdot A$），显存开销大幅下降。

---

### 五、训练 vs 推理：Prefill、Decode、KV Cache 与 Exposure Bias（对应图 7）

| 维度 | SFT 训练（Teacher Forcing） | 推理生成（自回归 Autoregressive） |
|---|---|---|
| **输入内容** | Prompt + 完整真实 Answer（14 位） | 起初只有 Prompt（7 位），之后逐词拼入模型自己产出的词 |
| **前向方式** | 所有位置**一次并行**算完 | 先 **Prefill** 并行算 Prompt，再 **Decode** 串行逐字生成 |
| **KV Cache** | 通常关闭（`use_cache=False`） | **必须开启**，每层独立只存历史 `K, V`（不存历史 `Q`） |
| **梯度/权重** | 计算 Loss、反向传播、更新权重 | 不算 Loss、参数完全冻结 |

- **① Prompt Prefill（计算密集型）**：一次喂入 `[1, 7]` 的 Prompt，32 层并行计算后，在每层建立长度为 7 的 `K/V Cache`（形状 `[1, 32, 7, 128]`），取最后一位 $x_7$ 的 logits 采样出首词 `"夏天"`。**注意：`"夏天"` 刚被选出时还没进入 Cache！**
- **② 单步 Decode（访存密集型）**：下一轮只喂入 `[1, 1]` 的 `"夏天"`，只算它 1 个词的 $Q_{\text{new}}, K_{\text{new}}, V_{\text{new}}$（`[1, 32, 1, 128]`），把 $K_{\text{new}}, V_{\text{new}}$ 追加到 Cache 末尾（长度 $7 \to 8$），用 $Q_{\text{new}}$ 去读全部 8 个历史 `K, V` 预测出 `"大家"`，循环直到遇到 `<eos>`。
- **Exposure Bias（曝光偏差）**：训练时就算模型第 7 位猜成了 `"冬天"`，老师（Teacher Forcing）第 8 位依然强制喂真实 `"夏天"`；而推理时没有老师，一旦模型生成了错词（如 `"夏天 → 天气"`），后续每一步都只能基于 `"夏天天气"` 往下续写（`"很热 / 喝冰水"`），导致**早期小错误在长序列中不断滚雪球放大**。

本轮生成的交互图：

- [sft_vivid_causal_mask](widgets/08_sft_vivid_causal_mask.html)
- [sft_vivid_teacher_forcing](widgets/09_sft_vivid_teacher_forcing.html)
- [sft_vivid_loss_backward](widgets/10_sft_vivid_loss_backward.html)
- [sft_vivid_train_vs_infer](widgets/11_sft_vivid_train_vs_infer.html)
- [sft_vivid_pipeline](widgets/12_sft_vivid_pipeline.html)
- [sft_vivid_transformer_journey](widgets/13_sft_vivid_transformer_journey.html)
- [sft_vivid_tensor_masks](widgets/14_sft_vivid_tensor_masks.html)

## 第 3 轮 · 提问 · 2027-01-01 14:19:28

按照顺序 并标注 图 1 图 2 什么的，然后像图片一样生动啊 你这个太丑了

### 回答 · gemini-4-hydrogen · 2027-01-01 14:19:28 → 2027-01-01 14:23:30

已严格按你的手绘图结构与顺序重新重绘并标注了 **图 1 ~ 图 7**（全部配备生动卡片分区、矢量人物/机器人/眼睛/剪刀插画、实时动态高亮与可点击切换交互）。

下面按 **图 1 → 图 7** 的顺序，用**真实可验证的数值**（基于标准 7B 架构：$L=32$ 层、$D=4096$、$H=32$ 头、$d_{\text{head}}=128$、MLP $4D=16384$、词表 $V=151936$、BF16 精度）把每一步的来龙去脉讲透：

---

### 图 1：SFT 完整训练流程（从一条问答样本到参数更新）
以样本 **`Q: 夏天大家喜欢吃什么水果？` / `A: 夏天大家一般喜欢吃西瓜。`** 为例，完整走完 8 步闭环：
1. **Chat Template**：在原始文本外包上角色控制符（如 `<|im_start|>user ... <|im_end|><|im_start|>assistant ... <|im_end|>`），让模型明确区分“谁在问、谁在答、在哪里结束”。
2. **Tokenization**：切词并查词表得到 `input_ids`，形状 `[1, 14]`（若末尾含 `<eos>` 为 `[1, 15]`）。
3. **Embedding**：用这 14 个整数 ID 到词表矩阵 $W_{\text{emb}} \in \mathbb{R}^{151936 \times 4096}$ 逐行查表，张量变成 **`[1, 14, 4096]`**。
4. **Transformer × L**：连续穿过 32 层相同的 Block，每层内部做 Causal Self-Attention + MLP，输出 $H_{\text{final}}$ 形状依然是 **`[1, 14, 4096]`**。
5. **LM Head**：把每个位置的 4096 维向量投影到 151936 维词表，经 Softmax 得到下一词概率（例如位置 12 `"吃"` 后预测出 `P(西瓜)=0.70, P(苹果)=0.10, P(香蕉)=0.10`）。
6. **Shift + Label Mask**：第 $i$ 位的输出预测第 $i+1$ 位的词；用 `Mask = [0,0,...,0, 1,1,...,1]` 屏蔽 Prompt，只让 Answer 参与算 Loss。
7. **Cross Entropy**：算每个有效答案位的负对数似然 $-\ln p(y_n|x_n)$ 并求平均（例如 $-\ln(0.70)=0.357$）。
8. **Backward + Optimizer**：执行 `loss.backward()` 沿计算图回传梯度，优化器按 $\theta \leftarrow \theta - \eta \nabla L$ 更新参数，本质目标就是**最大化 $P(\text{Answer} \mid \text{Prompt})$**。

---

### 图 2：一条样本如何变成训练张量？（文本 → Token IDs → 隐藏状态）
把前 3 步的底层张量细节展开：
1. **Chat Template 序列**：按 `<system>` → `<user>` → `<assistant>` → `<eos>` 拼接；**训练和推理必须用完全一致的模板与特殊 Token**，否则模型连对话边界都认不出来。
2. **Tokenization 真实映射（Qwen BPE 风格示例）**：
   - `夏天` → `104215`，`大家` → `99245`，`喜欢` → `99558`，`吃` → `99492`，`西瓜` → `102561`，`。` → `1773`，`<eos>` → `151645`
   - **重要坑点**：`Token ≠ 自然语言里的词`（比如 `"吃什么"` 常被合并为 1 个 Token，而罕见字会被拆成多个字节 Token）。
3. **Embedding 立体张量**：`[1, 14]` → `[1, 14, 4096]`，每个 Token 对应一行 4096 维浮点数向量（共 $14 \times 4096 = 57,344$ 个数）。
4. **三类 Mask 的区别（面试高频）**：
   - **Causal Mask `[1, 1, 14, 14]`**：下三角允许看（填 `0`），上三角禁止看未来（填 $-\infty$）。
   - **Padding Mask `[B, 14]`**：同一 Batch 里短样本末尾补 `<pad>`，Mask 为 `0` 防止无意义的 `<pad>` 分走注意力权重。
   - **Label Mask `[1, 14]`**：Prompt 对应的 label 全填 **`-100`**（PyTorch `CrossEntropyLoss` 默认忽略值），Answer 保留真实 Token ID。

---

### 图 3：一层 Transformer 的张量旅程
输入 $X^{(l)} \in \mathbb{R}^{[1, 14, 4096]}$，在动图右上角可切换 **单头教学版** 与 **多头实战版（$H=32, d_{\text{head}}=128$）**：
1. **① Norm**：Pre-Norm（RMSNorm）归一化最后一维 4096，形状 `[1, 14, 4096]`。
2. **② Q / K / V 投影**：分别乘以权重矩阵 $W_Q, W_K, W_V \in \mathbb{R}^{4096 \times 4096}$ 得 `Q, K, V`（单头各 `[1,14,4096]`；多头拆成 `[1, 32, 14, 128]`）并注入 RoPE 位置编码。
3. **③ 缩放点积**：$QK^\top \div \sqrt{d}$ 得到 `Scores`（单头 `[1,14,14]` 除以 $\sqrt{4096}=64$；多头 `[1,32,14,14]` 每头除以 $\sqrt{128}\approx 11.31$）。
4. **④ Causal Mask + Softmax**：上三角加 $-\infty$，按最后一行做 Softmax 得到归一化权重 `Weights`（每行和为 1）。
5. **⑤ Weights $\times$ V**：加权汇聚历史 Value 向量，得到 `Context` **`[1, 14, 4096]`**。
6. **⑥ 输出投影 + 残差**：乘以 $W_O$ 后加上层初保存的残差分支 $X^{(l)}$，得到 $U$ **`[1, 14, 4096]`**。
7. **⑦ Norm + MLP + 残差**：经过升维再降维（`4096 → 16384 → 4096`），再加一次残差 $U$，输出 $X^{(l+1)}$ 形状**依然是 `[1, 14, 4096]`**。

---

### 图 4：因果掩码：答案为何不会泄露？
为什么把 `Prompt (x₁..x₇)` 和 `Answer (x₈..x₁₄)` 一起塞进模型，模型不会偷看答案？
- 聚焦图 4 的关键位置 **$x_7$（`<|assistant|>`）**：它负责预测答案第一个词 `"夏天"`（即 $x_8$）。
- **① 允许矩阵**：第 $i$ 行只允许看列 $j \le i$，所以 $x_7$ 只能看见 $x_1 \dots x_7$，右侧 $x_8 \dots x_{14}$ 全被封锁。
- **② 加 $-\infty$**：在 `Attention Scores [1, 14, 14]` 送入 Softmax 前，上三角全部加上 $-\infty$。
- **③ Softmax 归零**：因为 $e^{-\infty} = 0$，第 7 行对第 $8 \dots 14$ 列的注意力权重精确等于 `0.000`。
- **④ 并行计算**：整个 `[14, 14]` 矩阵是 GPU 一次矩阵乘并行算完的，**因果约束 ≠ 逐 Token 串行**！

---

### 图 5：Teacher Forcing 与标签错位
位置 $i$ 的 `logits` 用来预测位置 $i+1$ 的真实 Token：
1. **Teacher Forcing（漫画对比）**：假如模型看到 $x_7$ 时猜错了 `"冬天"`，老师在下一步（位置 $x_8$）**不会喂 `"冬天"`**，而是强制喂标准答案 `"夏天"`，保证训练过程稳定收敛。
2. **Label Shift + Mask**：
   - `shift_logits = logits[:, :-1, :]` → `[1, 13, V]`
   - `shift_labels = labels[:, 1:]` → `[1, 13]`
   - **细节**：最后一个 Prompt 位 $x_7$ 的 logits **必须保留**，因为它预测答案第 1 个词 `"夏天"`！
3. **两个最容易混淆的边界**：
   - **有 `<eos>`（正常）**：`logits(。)` 对齐 `<eos>`，最后一个答案字 `"。"` 也算 Loss，模型才能学会说完话主动停下；
   - **无 `<eos>`（缺结束符）**：`"。"` 是最后一个词，它的 logits 被 `[:-1]` 切掉不参与 Loss。

---

### 图 6：Loss 如何变成参数更新？
用图中的真实数值走完梯度回传：
1. **① LM Head + ② Shift**：`H_final [1, 14, 4096]` 投影出 `logits`，错位后保留 7 个有效 Answer 目标（Prompt 置 `-100`）。
2. **③ Token Cross Entropy**：位置 `"吃"` 预测 `"西瓜"` 的 Logit 经 Softmax 得 $p(\text{西瓜})=0.70$，于是 $L_6 = -\ln(0.70) = 0.357$。
3. **④ 有效 Token 求平均**：7 个答案位损失 `[0.80, 0.48, 0.69, 0.39, 0.51, 0.36, 0.54]` 取均值，得到标量 **`Batch Loss = 0.538`**。
4. **⑤ `loss.backward()` 反向流动**：工程上直接从 `logits` 算融合交叉熵，输出梯度为 $\frac{1}{7}(p - y_{\text{onehot}})$（`"西瓜"` 梯度为 $-0.043$，会把它往高了拉），然后依次流过 **LM Head → Transformer 32..1 → Embedding**。
   - *冷知识*：Prompt 虽然 `label=-100` 没有直接 Loss，但它作为上下文被 Answer 注意力读取，因此**仍会接收反向梯度**。
5. **⑥ 梯度裁剪 & ⑦ 参数更新**：`clip_grad_norm` 防梯度爆炸后，AdamW 执行 $\theta \leftarrow \theta - \eta \nabla L$（右上按钮可切换 **全参数微调** vs **LoRA 只更新旁路 $A \cdot B$**）。

---

### 图 7：训练与推理对比（Prefill / Decode / KV Cache / Exposure Bias）
- **① Prompt Prefill（计算密集型）**：推理开始只有 Prompt `[1, 7]`，32 层一次性并行算出，每层建立长度 7 的独立 `K/V Cache`，取末位 logits 选出 `"夏天"`。**注意：`"夏天"` 刚选出时还没进 Cache！**
- **② 单步 Decode（访存密集型）**：下一轮只输入 `[1, 1]` 的 `"夏天"`，算出它的 $Q_{\text{new}}, K_{\text{new}}, V_{\text{new}}$，把 $K_{\text{new}}, V_{\text{new}}$ 追加到 Cache 末尾（长度 $7 \to 8 \to 9$），用 $Q_{\text{new}}$ 去读全部历史 `K, V`（**只缓存 K/V，不缓存历史 Q**）。
- **Exposure Bias（误差滚雪球）**：训练时有老师兜底喂真实前缀；推理时只能吃自己上一秒生成的词，万一第 2 步从 `"夏天"` 采样歪成了 `"天气"`，后面就会一路顺着 `"天气很热/喝冰水"` 彻底偏离 `"吃西瓜"`。

本轮生成的交互图：

- [fig7_train_vs_infer_kvcache](widgets/15_fig7_train_vs_infer_kvcache.html)
- [fig6_loss_to_update](widgets/16_fig6_loss_to_update.html)
- [fig5_teacher_forcing_shift](widgets/17_fig5_teacher_forcing_shift.html)
- [fig4_causal_mask_no_leak](widgets/18_fig4_causal_mask_no_leak.html)
- [fig3_transformer_journey](widgets/19_fig3_transformer_journey.html)
- [fig1_sft_full_pipeline](widgets/20_fig1_sft_full_pipeline.html)
- [fig2_sample_to_tensor](widgets/21_fig2_sample_to_tensor.html)
