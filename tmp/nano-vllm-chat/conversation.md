# nana-vllm代码流程与功能解读

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`6db2757d-f26c-438c-a194-7619af8f720b`  
> 导出时间：2026-12-27 08:00:28（北京时间）  
> 最后更新：2026-12-24 09:11:16（北京时间）  
> 42 轮提问、40 次回答、28 个交互图、2 个附件

---

## 第 1 轮 · 提问 · 2026-12-21 08:15:47

详细解读nana-vllm ，从代码流程 到功能实现 越详细越好 说明越多越好，拿出你的全部实力

### 回答 · kimi-k3.1-pro · 2026-12-21 08:15:47 → 2026-12-21 08:25:20

我先确认你指的是哪个 **nana-vllm** 项目及其代码版本，再按“整体架构 → 启动流程 → 推理链路 → 核心模块 → 关键源码 → 示例走读”的顺序展开，避免把它和 **nano-vllm / vLLM** 混淆。

检索结果里没有发现主流项目叫 **nana-vllm**；与描述最吻合的是 **GeeeekExplorer/Nano-vLLM**（一个用精简代码实现 vLLM 核心机制的离线推理引擎）。下面我先按这个项目解读；如果你说的是另一个仓库，把链接发来即可，我再按对应版本重讲。

为了避免只做概念介绍，我会同时核对引擎调度、KV Cache、模型执行与采样等源码。

源码主干已经核对到具体提交：我将以 **2026-04-26 的 main 提交 `bb823b3`** 为基准。这个版本已经包含 **Chunked Prefill（分块预填充）修复与重构**，所以不能只按 2025 年流传的“早期 1200 行版本”来讲；尤其调度器和 BlockManager 的行为已有变化。

先给出一张总图，建立后面逐行源码讲解所需的整体坐标：

两条主线已经完成源码交叉核对：一条是调度与 KV Block 生命周期，另一条是 ModelRunner、FlashAttention、Qwen3 和 CUDA Graph。现在正在收尾核对公开 API、默认配置与基准测试口径；随后直接给出完整长文。

# Nano-vLLM 深度源码解读：从请求进入到 Token 输出

> 你说的 **nana-vllm**，我按开源项目 **GeeeekExplorer/Nano-vLLM** 理解。  
> 本文基于官方 `main` 当前指向的提交 **`bb823b3e06983d71485a8e1f23715ebd87d98ef8`**，该提交发布于 2026-04-26，包含 Chunked Prefill 修复与重构。[固定代码快照](https://github.com/GeeeekExplorer/nano-vllm/tree/bb823b3e06983d71485a8e1f23715ebd87d98ef8)  
> 网上很多文章分析的是 2025 年早期版本，尤其是 `scheduler.py` 和 `block_manager.py`，已经与当前代码不同。

---

## 一、先给出最核心的结论

Nano-vLLM 不是简单的 Hugging Face `generate()` 封装，而是一个精简但完整的 **LLM 离线推理引擎**。

它自己实现了：

1. 请求与序列状态管理；
2. Prefill / Decode 两阶段推理；
3. Continuous Batching 连续批处理；
4. Chunked Prefill 分块预填充；
5. Paged KV Cache 分页 KV 缓存；
6. Prefix Caching 前缀缓存；
7. KV 不足时的请求抢占与重新计算；
8. FlashAttention 可变长注意力；
9. Triton KV Cache 写入内核；
10. Tensor Parallelism 张量并行；
11. `torch.compile` 算子编译；
12. Decode CUDA Graph 捕获与重放；
13. 温度采样、EOS 和最大长度停止。

但它又刻意省略了生产系统的大量功能，因此代码非常适合学习：

- 只保留同步离线批处理；
- 模型执行类硬编码为 Qwen3；
- 没有 OpenAI API Server；
- 没有流式输出；
- 没有复杂采样参数；
- 没有通用模型注册系统；
- 没有多节点、流水线并行、LoRA、投机解码等生产能力。

可以把它理解为：

> **用尽可能少的代码，把 vLLM 最核心的“调度—显存—执行—采样”闭环跑通。**

---

# 二、项目结构与模块职责

```text
nanovllm/
├── __init__.py
├── llm.py
├── config.py
├── sampling_params.py
│
├── engine/
│   ├── llm_engine.py
│   ├── sequence.py
│   ├── scheduler.py
│   ├── block_manager.py
│   └── model_runner.py
│
├── models/
│   └── qwen3.py
│
├── layers/
│   ├── activation.py
│   ├── attention.py
│   ├── embed_head.py
│   ├── layernorm.py
│   ├── linear.py
│   ├── rotary_embedding.py
│   └── sampler.py
│
└── utils/
    ├── context.py
    └── loader.py
```

| 模块 | 核心职责 |
|---|---|
| `llm.py` | 用户门面，`LLM` 直接继承 `LLMEngine` |
| `config.py` | 模型、批大小、显存、TP、KV Block 等配置 |
| `sampling_params.py` | 温度、最大输出长度、是否忽略 EOS |
| `llm_engine.py` | 请求接入、推理循环、结果收集与文本解码 |
| `sequence.py` | 一条请求的全部状态 |
| `scheduler.py` | Prefill/Decode 调度、连续批处理、抢占、停止 |
| `block_manager.py` | KV 物理块分配、释放、共享、前缀哈希 |
| `model_runner.py` | GPU 模型执行、KV 分配、TP 进程、CUDA Graph |
| `qwen3.py` | Qwen3 Transformer 前向计算 |
| `attention.py` | KV 写入和 FlashAttention 调用 |
| `linear.py` | 列并行、行并行、QKV 融合线性层 |
| `embed_head.py` | 词表并行 Embedding 和 LM Head |
| `context.py` | 向模型层隐式传递本步注意力元数据 |
| `loader.py` | 加载并切分 Safetensors 权重 |
| `sampler.py` | 温度采样 |

官方源码入口：[nanovllm 目录](https://github.com/GeeeekExplorer/nano-vllm/tree/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm)

---

# 三、理解 Nano-vLLM 前，必须理解 Prefill 和 Decode

自回归语言模型计算的是：

\[
p(x_{t+1}\mid x_0,x_1,\ldots,x_t)
\]

假设 Prompt 有 \(P\) 个 token：

```text
x0, x1, ..., x(P-1)
```

模型先根据整个 Prompt 生成第一个输出 token：

```text
y0
```

再根据：

```text
x0, x1, ..., x(P-1), y0
```

生成：

```text
y1
```

如此反复。

## 3.1 Prefill：处理整个 Prompt

Prefill 阶段一次输入 Prompt 中尚未处理的 token：

```text
输入：x0 ... x(P-1)
输出：y0
```

它有两个任务：

1. 为 Prompt 的每一层、每一个位置计算 K/V，并写入 KV Cache；
2. 取最后一个位置的隐藏状态，经过 LM Head 和采样器，生成第一个输出 token。

Prefill 通常计算量较大，尤其是长 Prompt。

---

## 3.2 Decode：每次只处理一个新 Token

生成 `y0` 后，下一步不需要重新输入整个 Prompt，只需要输入：

```text
y0
```

同时读取之前缓存的 K/V，生成：

```text
y1
```

下一歩输入 `y1`，生成 `y2`。

因此 Decode 的典型形态是：

```text
一个请求
一次前向
一个输入 token
一个输出 token
```

KV Cache 避免了重复计算历史 token 的 K/V。

---

## 3.3 Nano-vLLM 中一个容易混淆的时间线

假设 Prompt 长度为 \(P\)。

### Prefill 后

```text
seq.token_ids 长度 = P + 1
```

因为第一个生成 token 已经追加。

但此时：

```text
num_cached_tokens = P
```

第一个生成 token 虽然已经被采样出来，却还没有送入模型，因此它自己的 K/V 尚未计算。

### 第一次 Decode

输入的是：

```python
seq.last_token
```

位置是：

```python
len(seq) - 1
```

也就是第一个生成 token 的位置 \(P\)。

该步完成后：

- 第一个生成 token 的 K/V 被写入；
- 采样出第二个生成 token；
- `num_cached_tokens` 变为 \(P+1\)。

这个“**先采样出 token，下一步才计算它的 KV**”的错位关系，是读懂代码的关键。

---

# 四、初始化流程：`LLM(...)` 到底做了什么

用户入口非常简单：

```python
class LLM(LLMEngine):
    pass
```

所以真正的逻辑全部位于 [`llm_engine.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/engine/llm_engine.py)。

完整初始化链路如下：

```text
LLM(model_path, **kwargs)
│
├─ 1. 筛选 Config 字段
├─ 2. 构造 Config
├─ 3. 设置 Sequence.block_size
├─ 4. 启动 TP rank 1 ... rank N-1
├─ 5. 创建主进程 rank 0 ModelRunner
│   │
│   ├─ 初始化 NCCL
│   ├─ 设置 CUDA 设备
│   ├─ 设置默认 dtype 和默认设备
│   ├─ 创建 Qwen3ForCausalLM
│   ├─ 加载 Safetensors 权重
│   ├─ 创建 Sampler
│   ├─ Warmup
│   ├─ 计算并分配 KV Cache
│   └─ 可选：捕获 Decode CUDA Graph
│
├─ 6. 加载 AutoTokenizer
├─ 7. 从 tokenizer 取得 EOS
├─ 8. 创建 Scheduler
└─ 9. 注册退出清理函数
```

## 4.1 配置参数的筛选

`LLMEngine.__init__` 先读取 `Config` 的 dataclass 字段，再从用户参数中筛选：

```python
config_fields = {field.name for field in fields(Config)}
config_kwargs = {
    k: v for k, v in kwargs.items()
    if k in config_fields
}
config = Config(model, **config_kwargs)
```

这意味着：

> 未识别的关键字参数会被静默忽略，而不是立即报错。

排障时如果发现某个参数“不生效”，首先要检查名字是否准确。

---

## 4.2 为什么 Scheduler 必须在 ModelRunner 后创建

Scheduler 创建 BlockManager 时需要：

```python
config.num_kvcache_blocks
```

但这个值不是用户预先给出的，而是在 `ModelRunner.allocate_kv_cache()` 中：

1. 先加载模型；
2. 再 Warmup；
3. 测量当前和峰值显存；
4. 计算剩余显存能够容纳多少 KV Block；
5. 最后写回 `config.num_kvcache_blocks`。

所以初始化顺序不能随意交换：

```text
模型与 Warmup
    ↓
确定 KV Block 数
    ↓
Scheduler / BlockManager
```

---

## 4.3 多卡时为什么要先启动 Worker

当：

```python
tensor_parallel_size > 1
```

主进程通过 `torch.multiprocessing` 的 `spawn` 上下文启动其他 rank。

每个 rank 都拥有自己的 `ModelRunner`，并绑定一张 GPU：

```python
torch.cuda.set_device(rank)
```

NCCL 地址固定为：

```text
tcp://localhost:2333
```

因此当前实现是：

- 单机；
- 单节点；
- 每张 GPU 一个进程；
- 通过 NCCL 做集合通信；
- 不是多节点分布式推理。

---

# 五、`generate()` 的完整执行流程

用户调用：

```python
outputs = llm.generate(prompts, sampling_params)
```

内部可以概括为：

```python
把所有请求加入 waiting 队列

while waiting 或 running 非空:
    seqs, is_prefill = scheduler.schedule()

    token_ids = model_runner.call(
        "run",
        seqs,
        is_prefill
    )

    scheduler.postprocess(
        seqs,
        token_ids,
        is_prefill
    )

    收集本步完成的请求

按 seq_id 排序
把 completion token_ids 解码成文本
返回结果
```

对应源码仍为 [`llm_engine.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/engine/llm_engine.py)。

## 5.1 请求接入

```python
def add_request(self, prompt, sampling_params):
    if isinstance(prompt, str):
        prompt = self.tokenizer.encode(prompt)

    seq = Sequence(prompt, sampling_params)
    self.scheduler.add(seq)
```

支持两种输入：

- `str`：内部调用 tokenizer；
- `list[int]`：已经编码好的 token ID。

注意：

> Nano-vLLM 不会自动应用聊天模板。

如果使用 Qwen Chat 模型，需要像官方 `example.py` 一样先执行：

```python
tokenizer.apply_chat_template(
    [{"role": "user", "content": prompt}],
    tokenize=False,
    add_generation_prompt=True,
)
```

否则输入的只是普通文本，不一定符合模型训练时的对话格式。[官方示例](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/example.py)

---

## 5.2 一个 Engine Step 只做三件大事

```python
def step(self):
    seqs, is_prefill = self.scheduler.schedule()
    token_ids = self.model_runner.call(
        "run", seqs, is_prefill
    )
    self.scheduler.postprocess(
        seqs, token_ids, is_prefill
    )
```

即：

```text
调度
  ↓
执行
  ↓
提交状态
```

这是整个项目最重要的抽象。

### Scheduler 不负责模型计算

它只决定：

- 哪些请求执行；
- 执行 Prefill 还是 Decode；
- 每个请求处理多少 token；
- KV Block 是否足够；
- 是否需要抢占。

### ModelRunner 不负责请求生命周期

它只负责：

- 把 Sequence 转成 GPU 张量；
- 运行模型；
- 返回采样 token。

### Postprocess 负责让状态与 GPU 结果一致

它负责：

- 推进已缓存 token 数；
- 注册完整 KV Block 的哈希；
- 将新 token 加入 Sequence；
- 检查 EOS 和最大输出长度；
- 释放已完成请求的 KV Block。

---

## 5.3 返回值

虽然源码类型注解写了 `list[str]`，实际返回的是：

```python
[
    {
        "text": "...",
        "token_ids": [...]
    }
]
```

并且：

- 只包含 completion，不包含 Prompt；
- 按请求提交顺序返回；
- 不是 vLLM 的 `RequestOutput`；
- 所有请求结束后统一 decode；
- 没有逐 token 流式输出。

---

# 六、Sequence：一条请求的全部状态

源码：[`sequence.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/engine/sequence.py)

## 6.1 状态机

只有三个状态：

```python
WAITING
RUNNING
FINISHED
```

正常生命周期：

```text
WAITING
   │
   │ 完整 Prompt 已调度
   ▼
RUNNING
   │
   │ EOS 或达到 max_tokens
   ▼
FINISHED
```

被抢占时：

```text
RUNNING
   │
   │ KV 不足，释放 Block
   ▼
WAITING
   │
   │ 重新 Prefill
   ▼
RUNNING
```

一个特殊点是：

> Chunked Prefill 尚未完成时，Sequence 仍然处于 `WAITING`，即使它已经执行过一部分 GPU 前向计算。

所以 `WAITING` 并不严格等于“完全没运行过”，而更接近“尚未具备正常 Decode 条件”。

---

## 6.2 核心字段

| 字段 | 含义 |
|---|---|
| `seq_id` | 全局递增序列 ID |
| `status` | WAITING / RUNNING / FINISHED |
| `token_ids` | Prompt 与已生成 token 的完整序列 |
| `last_token` | 下一步 Decode 要输入的 token |
| `num_tokens` | 当前总长度 |
| `num_prompt_tokens` | 原始 Prompt 长度 |
| `num_cached_tokens` | 当前已经写好 KV 的序列前缀长度 |
| `num_scheduled_tokens` | 本步需要计算的 token 数 |
| `is_prefill` | 多进程序列化时判断是否发送完整 token 列表 |
| `block_table` | 逻辑 KV Block 到物理 Block ID 的映射 |
| `temperature` | 采样温度 |
| `max_tokens` | 最大生成 token 数 |
| `ignore_eos` | 是否忽略 EOS 停止 |

### `num_cached_tokens` 的名字容易产生误解

它不只是“Prefix Cache 命中的 token 数”。

在请求运行过程中，它实际上表示：

> **当前 Block Table 所管理的 KV 中，已经连续计算到哪里。**

例如：

- 初始 Prefix Cache 命中 512 个 token：它为 512；
- 又完成 128 个 Prompt token 的 Prefill：它变为 640；
- Decode 计算完一个新 token 的 KV：它再增加 1。

---

## 6.3 Block 相关属性

设 Block 大小为 \(B\)。

```python
num_blocks = ceil(num_tokens / B)
```

最后一个 Block 中的 token 数：

```python
last_block_num_tokens =
    num_tokens - (num_blocks - 1) * B
```

取得第 \(i\) 个逻辑 Block 对应的 token：

```python
token_ids[i*B : (i+1)*B]
```

这些接口同时服务于：

- BlockManager 分配；
- Prefix Hash；
- ModelRunner 构造 slot mapping。

---

## 6.4 自定义序列化：多卡通信的重要优化

TP 时，rank 0 要把 Sequence 发送给其他 worker。

Prefill 需要完整 token 列表，因此发送：

```text
num_tokens
num_prompt_tokens
num_cached_tokens
num_scheduled_tokens
block_table
完整 token_ids
```

Decode 只需要最后一个 token，因此只发送：

```text
上述计数与 block_table
last_token
```

这样避免每一步都把完整 Prompt 和历史输出复制给所有 worker。

这也是为什么当前代码专门维护 `seq.is_prefill`：

- Prefill：传完整 token IDs；
- Decode：只传 `last_token`；
- 被抢占后重新 Prefill：重新标记为 Prefill，确保完整序列再次传输。

---

# 七、Scheduler：整个引擎的大脑

源码：[`scheduler.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/engine/scheduler.py)

Scheduler 持有两个队列：

```python
self.waiting = deque()
self.running = deque()
```

每次 `schedule()` 只返回两种批次之一：

```python
(seqs, True)   # Prefill
(seqs, False)  # Decode
```

## 7.1 最关键的结论：一个 Step 不混合 Prefill 和 Decode

当前逻辑是：

```text
只要本步成功调度了 Prefill
    立即返回 Prefill Batch

否则
    才调度 Decode Batch
```

因此它支持：

- Continuous Batching；
- Chunked Prefill；

但不支持：

> 在同一次模型前向中，同时执行新请求的 Chunked Prefill 和老请求的 Decode。

这也是它与更复杂生产调度器的重要区别。

---

# 八、Prefill 调度详解

Prefill 调度受两个限制：

```python
max_num_seqs
max_num_batched_tokens
```

前者限制序列条数，后者限制本步实际计算的 Prompt token 数。

## 8.1 首次调度一条 Sequence

如果：

```python
not seq.block_table
```

说明尚未给它分配 KV Block。

此时调用：

```python
num_cached_blocks = block_manager.can_allocate(seq)
```

它同时完成两件事：

1. 检查可复用的前缀 Block；
2. 检查免费 Block 是否足够。

若返回 `-1`，表示无法分配，本轮停止继续接纳 Prefill。

否则，真正需要计算的 token 数为：

```python
num_tokens =
    seq.num_tokens
    - num_cached_blocks * block_size
```

---

## 8.2 继续 Chunked Prefill

如果 Block Table 已存在，则说明：

- 这是一个尚未完成的 Chunked Prefill；
- 或者被抢占后重新进入 Prefill 的请求。

需要计算的剩余长度为：

```python
num_tokens =
    seq.num_tokens - seq.num_cached_tokens
```

本轮实际调度：

```python
seq.num_scheduled_tokens =
    min(num_tokens, remaining_budget)
```

---

## 8.3 为什么“只有本批第一条请求允许 Chunk”

代码中有：

```python
if remaining < num_tokens and scheduled_seqs:
    break
```

含义是：

- 如果当前请求是本批第一条，即使它超过 token 预算，也可以切一块执行；
- 如果前面已经有其他请求，而当前请求剩余部分不能完整放入预算，就停止，不把它切成小块塞进去。

这样做简化了调度逻辑，同时避免一个大批次里出现大量零散 Chunk。

---

## 8.4 什么时候从 WAITING 进入 RUNNING

只有满足：

```python
seq.num_cached_tokens
+ seq.num_scheduled_tokens
== seq.num_tokens
```

才说明现有 token 的 Prefill 已全部调度完毕。

此时：

```text
waiting.popleft()
status = RUNNING
running.append(seq)
```

否则它仍留在 `waiting` 队首，下个 Step 继续处理。

---

# 九、Chunked Prefill 的一个完整例子

假设：

```text
block_size = 256
max_num_batched_tokens = 600
```

有两个请求：

```text
A：Prompt 长度 1000
B：Prompt 长度 200
```

## Step 1：A 被切成 600 tokens

```text
A：
start = 0
scheduled = 600
num_cached_tokens：0 → 600
```

因为还没有处理完 1000 个 token：

```text
A 仍然留在 WAITING
```

虽然模型也会计算 A 第 600 个位置的 logits，并采样出一个 token，但这个 token 没有用。

Postprocess 会直接跳过它：

```python
if is_prefill and seq.num_cached_tokens < seq.num_tokens:
    continue
```

所以：

> 中间 Chunk 的采样属于额外开销，结果被丢弃；只有最后一个 Chunk 的采样才会成为真正的输出 token。

---

## Step 2：A 剩余 400，B 恰好占 200

```text
A：调度 400，达到 1000，进入 RUNNING
B：调度 200，达到 200，进入 RUNNING
```

本批总 token：

```text
400 + 200 = 600
```

模型分别取：

- A 第 999 个 Prompt token 的隐藏状态；
- B 第 199 个 Prompt token 的隐藏状态；

然后分别采样出它们的第一个输出 token。

---

## Step 3：没有等待请求，执行 Decode

```text
A：输入上一个生成 token，生成一个 token
B：输入上一个生成 token，生成一个 token
```

这就是连续批处理：

- 每一步重新组织 Batch；
- 完成的请求退出；
- 新请求可以在后续 Step 加入；
- 不要求所有请求同时开始、同时结束。

但由于 Prefill 优先，如果此时又有新请求进入，下一歩可能暂停 A/B 的 Decode，先执行新请求的 Prefill。

---

# 十、Decode 调度与 KV Block 追加

Decode 时，每个被调度序列固定：

```python
seq.num_scheduled_tokens = 1
```

然后检查是否需要新的物理 Block。

## 10.1 为什么条件是 `len(seq) % block_size == 1`

假设 `block_size=256`。

当：

```text
len(seq) = 257
```

说明当前已有 256 个历史 token，以及一个等待送入模型的最新 token。

这个最新 token 的位置是：

```text
256
```

它恰好是第二个 Block 的第一个位置：

```text
逻辑 Block = 256 // 256 = 1
块内 offset = 256 % 256 = 0
```

所以需要追加一个新 Block。

一般情况下：

```text
len(seq) % B == 1
```

表示：

> 当前最后那个待计算 token，正好落入一个新 Block 的起始位置。

---

# 十一、抢占：KV 不够时怎么办

Decode 时如果必须分配新 Block，但免费 Block 不足，Scheduler 会执行抢占。

优先：

```python
self.preempt(self.running.pop())
```

即从运行队列尾部取一个请求抢占。

`preempt()` 做四件事：

```python
seq.status = WAITING
seq.is_prefill = True
block_manager.deallocate(seq)
waiting.appendleft(seq)
```

## 11.1 抢占不会删除已经生成的文本

Sequence 的：

```text
token_ids
num_prompt_tokens
num_tokens
```

仍然保留。

被释放的是：

- 物理 KV Block；
- Block Table；
- 当前 KV 进度。

之后请求重新获得资源时，会把：

```text
Prompt + 已生成 Completion
```

看作已有 token 序列，重新 Prefill，恢复 KV，再采样下一个 token。

因此这是：

> **重计算式抢占，而不是把 KV 换出到 CPU。**

优点是实现简单；代价是长序列被抢占后重新计算成本较高。

---

# 十二、Postprocess：GPU 结果如何写回请求状态

每个 Step 的模型输出，最终由 `postprocess()` 提交。

顺序非常重要：

```text
1. hash_blocks(seq)
2. num_cached_tokens += num_scheduled_tokens
3. num_scheduled_tokens = 0
4. 如果是未完成的中途 Prefill，直接跳过
5. 否则 append_token(token_id)
6. 检查 EOS / max_tokens
7. 完成则释放 Block 并从 running 删除
```

## 12.1 停止条件

```python
if (
    (not seq.ignore_eos and token_id == eos)
    or seq.num_completion_tokens == seq.max_tokens
):
    ...
```

注意：

- EOS 会先被追加，再判断是否停止；
- 所以 EOS ID 会保留在 `completion_token_ids` 中；
- `ignore_eos=True` 只是禁止 EOS 判停；
- 即使忽略 EOS，仍受 `max_tokens` 限制。

---

# 十三、BlockManager：分页 KV Cache 的实现

源码：[`block_manager.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/engine/block_manager.py)

## 13.1 为什么需要 Paged KV Cache

最直观的做法是：给每个请求分配一段连续 KV 显存。

问题是：

- 请求长度不同；
- 输出长度事先未知；
- 请求不断完成和到达；
- 容易产生显存碎片；
- 预留最长长度会浪费大量显存。

Nano-vLLM 把 KV Cache 切成固定大小的物理 Block。

每条序列只保存：

```python
block_table = [
    physical_block_id_0,
    physical_block_id_1,
    ...
]
```

逻辑上连续的 token，物理上不必连续。

---

## 13.2 地址转换公式

对于 token 位置 \(t\)：

\[
logical\_block = \left\lfloor t/B \right\rfloor
\]

\[
offset = t \bmod B
\]

\[
physical\_block =
block\_table[logical\_block]
\]

最终物理槽位：

\[
slot = physical\_block \times B + offset
\]

例如：

```text
block_table = [7, 2, 11]
block_size = 256
```

位置 300：

```text
logical_block = 300 // 256 = 1
offset        = 300 % 256  = 44
physical      = block_table[1] = 2
slot          = 2 * 256 + 44 = 556
```

模型计算 Attention 时，通过 Block Table 找到历史 K/V。

---

## 13.3 每个 Block 的元数据

```python
class Block:
    block_id
    ref_count
    hash
    token_ids
```

| 字段 | 用途 |
|---|---|
| `block_id` | 物理块编号 |
| `ref_count` | 多少条 Sequence 正在共享 |
| `hash` | 完整前缀块的链式哈希 |
| `token_ids` | 用于哈希碰撞后的逐 token 校验 |

BlockManager 还维护：

```python
blocks
hash_to_block_id
free_block_ids
used_block_ids
```

---

# 十四、KV Cache 张量的真实布局

在 `ModelRunner.allocate_kv_cache()` 中：

```python
self.kv_cache = torch.empty(
    2,
    num_hidden_layers,
    num_kvcache_blocks,
    block_size,
    num_kv_heads_per_rank,
    head_dim,
)
```

即：

\[
[2,\ L,\ N_{blocks},\ B,\ H_{kv}^{local},\ D]
\]

各维含义：

| 维度 | 含义 |
|---|---|
| `2` | K 和 V |
| `L` | Transformer 层数 |
| `Nblocks` | 物理 Block 数 |
| `B` | 每 Block token 槽位数 |
| `Hkv_local` | 当前 TP rank 的 KV Head 数 |
| `D` | Head Dimension |

随后每一层 Attention 获得自己的视图：

```python
module.k_cache = self.kv_cache[0, layer_id]
module.v_cache = self.kv_cache[1, layer_id]
```

所以每层看到的是：

\[
[N_{blocks},\ B,\ H_{kv}^{local},\ D]
\]

源码：[`model_runner.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/engine/model_runner.py)

---

## 14.1 每个 Block 需要多少显存

每 rank 的单个 Block 字节数：

\[
block\_bytes =
2 \times L \times B \times H_{kv}^{local}
\times D \times dtype\_size
\]

其中：

- `2`：K/V；
- `L`：层数；
- `B`：Block 大小；
- `dtype_size`：BF16/FP16 通常为 2 字节。

举例，仅为了演示公式，假设：

```text
L = 28
B = 256
Hkv_local = 8
D = 128
BF16 = 2 bytes
```

则：

```text
2 × 28 × 256 × 8 × 128 × 2
= 29,360,128 bytes
= 28 MiB / Block
```

注意：

> Paged KV Cache 主要改善显存分配与共享，不会凭空减少每个 token 本身的 K/V 字节数。

---

## 14.2 自动计算 Block 数

代码使用：

```python
num_kvcache_blocks = (
    total * gpu_memory_utilization
    - used
    - peak
    + current
) // block_bytes
```

其中：

- `total`：GPU 总显存；
- `used = total - free`：当前整卡已使用显存；
- `peak`：Warmup 后 PyTorch 峰值分配；
- `current`：当前 PyTorch 分配；
- `block_bytes`：每个 KV Block 的字节数。

可以把它理解为：

```text
目标显存预算
－ 当前设备占用
－ Warmup 期间超出当前状态的额外峰值
＝ 留给 KV Cache 的空间
```

Warmup 放在 KV 分配之前，正是为了让模型加载、编译和首次执行的峰值体现出来。

---

# 十五、Prefix Caching：如何复用相同前缀

Prefix Caching 的目标是：

```text
请求 A 已经计算过一段 Prefix 的 KV
请求 B 拥有完全相同的 Prefix
则 B 不必重新计算这段 Prefix
```

例如：

```text
共同系统提示词
共同长文档
共同 Few-shot 示例
共同 Agent 工具描述
```

都可以受益。

---

## 15.1 只缓存完整 Block

假设 Block 大小为 256：

```text
Block 0：256 tokens，完整，可哈希复用
Block 1：256 tokens，完整，可哈希复用
Block 2：87 tokens，不完整，不复用
```

不完整块不参与 Prefix Cache，原因包括：

- 它还可能继续追加；
- 共享后写入会更复杂；
- 需要通用 Copy-on-Write；
- 哈希内容不稳定。

因此 Nano-vLLM 选择：

> 只共享完整且之后不再修改的块。

---

## 15.2 链式哈希

计算方式近似为：

\[
h_0 = xxh64(token\_bytes_0)
\]

\[
h_i =
xxh64(
bytes(h_{i-1})
\parallel token\_bytes_i
)
```

代码还会检查：

```python
block.token_ids == token_ids
```

因此具有两层保护：

1. 哈希快速定位；
2. 原始 token 比较防止哈希碰撞造成错误复用。

为什么需要把前一个 Block 的哈希加入当前 Block？

因为下面两个 Block 虽然自身 token 一样，但前文不同：

```text
序列 A：[Prefix X] + [Block T]
序列 B：[Prefix Y] + [Block T]
```

它们的 KV 不能直接共享。

链式哈希使 Block 的身份不仅取决于自身 token，还取决于完整前缀。

---

## 15.3 为什么故意不复用 Prompt 的最后一个 Block

`can_allocate()` 使用：

```python
for i in range(seq.num_blocks - 1):
```

也就是最多检查到最后一个 Block 之前。

即使最后一个 Block 是满块，也不直接全部复用。

这样可以保证：

> 至少还要对最后一个 Prompt Block 做一次 Prefill，从而得到最后位置的 Hidden State 和 Logits，采样下一个 token。

如果把整个 Prompt 的 KV 都复用而完全不做模型前向，就还需要额外机制取得“下一个 token 的 logits”。

Nano-vLLM 用“保留最后一个 Block 重算”避开了这个问题。

---

## 15.4 引用计数与释放

分配一个已被其他请求使用的缓存 Block：

```text
ref_count += 1
```

请求结束或抢占时：

```text
ref_count -= 1
```

只有变成 0 才加入免费队列。

请求结束后：

- Block 的物理资源变为可分配；
- 但 `hash` 和 `token_ids` 暂时保留；
- 后续请求仍可能“复活”这个缓存 Block；
- 真正物理复用时才清理旧哈希并重置元数据。

因此：

> 请求完成不等于 Prefix Cache 立即清空。

它也没有独立的 TTL、容量策略接口或严格 LRU 管理器。

---

## 15.5 它是不是 Copy-on-Write

严格来说，当前代码没有通用的“写入共享块时复制”的函数。

它之所以安全，是因为：

1. 只共享完整块；
2. 完整块不再修改；
3. 最后一个可写块总是单独分配；
4. 新 Block 边界到来时再追加物理块。

所以可以说它实现了**前缀共享的写时复制效果**，但不要把它理解为一个完整通用的 COW BlockManager。

---

# 十六、ModelRunner：把 Sequence 转成 GPU 输入

这是连接“调度世界”和“模型世界”的桥梁。

每次 `run()`：

```python
if is_prefill:
    input_ids, positions = prepare_prefill(seqs)
else:
    input_ids, positions = prepare_decode(seqs)

temperatures = prepare_sample(seqs)
logits = run_model(...)
token_ids = sampler(...)
reset_context()
```

---

# 十七、Prefill 输入准备：可变长 Token  packing

对批次中的第 \(i\) 条序列：

```python
start = seq.num_cached_tokens
q_i = seq.num_scheduled_tokens
end = start + q_i
k_i = end
```

含义：

- `start`：此前已经有 KV 的位置；
- `q_i`：本轮新计算 token 数；
- `end`：本轮结束位置；
- `k_i`：Attention 可见的上下文长度。

实际输入：

```python
input_ids.extend(seq[start:end])
positions.extend(range(start, end))
```

假设：

```text
A：start=256，q=128
B：start=0，q=100
```

则输入拼接为：

```text
A[256:384] + B[0:100]
```

总共 228 个 token，而不是 padding 成两个等长序列。

## 17.1 `cu_seqlens_q`

记录每条序列 Query 的累计边界：

```text
cu_seqlens_q = [0, 128, 228]
```

## 17.2 `cu_seqlens_k`

记录每条序列 Key/Value 的累计上下文边界：

```text
A 的上下文长度 = 384
B 的上下文长度 = 100

cu_seqlens_k = [0, 384, 484]
```

FlashAttention 利用这些边界，在展平张量中识别不同序列。

---

## 17.3 什么时候需要 Block Table

```python
if cu_seqlens_k[-1] > cu_seqlens_q[-1]:
    block_tables = prepare_block_tables(seqs)
```

即：

\[
\sum k_i > \sum q_i
\]

说明至少一条序列存在此前缓存的 KV。

此时不能只把本步新计算的 K/V 传给 Attention，还需要通过 Block Table 读取历史 KV。

如果没有历史缓存：

- Query 数等于 Key 数；
- 可以直接使用本步 Q/K/V；
- 不需要 Block Table。

---

## 17.4 Slot Mapping

`slot_mapping[i]` 表示：

> 本步第 \(i\) 个 token 的 K/V 应该写入哪个物理槽位。

构造时会处理：

- 起始块内偏移；
- 跨 Block；
- 最后一个不完整 Block；
- 不同请求的不同 Block Table。

最终它是一维 `int32` 张量，与本步 token 一一对应。

---

# 十八、Decode 输入准备

Decode 每条序列只有一个 token：

```python
input_ids.append(seq.last_token)
positions.append(len(seq) - 1)
context_lens.append(len(seq))
```

Slot 为：

```python
seq.block_table[-1] * block_size
+ seq.last_block_num_tokens - 1
```

各字段含义：

| 字段 | Decode 中的意义 |
|---|---|
| `input_ids` | 每条序列最新生成、尚未计算 KV 的 token |
| `positions` | 该 token 的位置 |
| `context_lens` | 写入当前 token 后可见的上下文长度 |
| `slot_mapping` | 当前 token 的 KV 写入位置 |
| `block_tables` | 读取历史 KV 的物理映射 |

所有输入先构造为 pinned CPU tensor，再：

```python
.cuda(non_blocking=True)
```

以减少主机到设备传输的同步开销。

---

# 十九、Context：隐式传递 Attention 元数据

源码：[`context.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/utils/context.py)

`Context` 包含：

```python
is_prefill
cu_seqlens_q
cu_seqlens_k
max_seqlen_q
max_seqlen_k
slot_mapping
context_lens
block_tables
```

执行前：

```python
set_context(...)
```

Attention 和 LM Head 内部：

```python
context = get_context()
```

执行结束：

```python
reset_context()
```

这样 Qwen 模型的每一层不必接收七八个额外参数。

代价是：

- 这是每进程的全局状态；
- 不是线程安全设计；
- 不适合同一进程内并发执行多个独立推理上下文；
- 模型计算强依赖“先设置 Context”的调用约定。

---

# 二十、Attention：KV 写入与 FlashAttention

源码：[`attention.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/layers/attention.py)

## 20.1 Triton 写 KV Cache

输入 K/V 形状：

\[
[N,\ H_{kv}^{local},\ D]
\]

Triton Kernel 每个 program 处理一个 token：

```text
1. 读取 slot_mapping[idx]
2. 如果 slot == -1，直接返回
3. 读取该 token 的所有 KV Head × HeadDim
4. 写入 k_cache[slot] 和 v_cache[slot]
```

`-1` 主要用于 CUDA Graph 中的 padding 位置，避免无效写入。

一个槽位中的：

\[
H_{kv}^{local}\times D
\]

个元素连续存放，因此 Kernel 可以使用连续偏移读写。

---

## 20.2 普通 Prefill

没有历史 KV 时：

```python
flash_attn_varlen_func(
    q, k, v,
    cu_seqlens_q=...,
    cu_seqlens_k=...,
    causal=True,
)
```

形状大致为：

```text
Q：[total_new_tokens, num_q_heads_local, head_dim]
K：[total_new_tokens, num_kv_heads_local, head_dim]
V：[total_new_tokens, num_kv_heads_local, head_dim]
```

FlashAttention 根据 `cu_seqlens` 区分序列，并应用因果掩码。

---

## 20.3 有 Prefix Cache 的 Prefill

有历史 KV 时：

```python
k, v = k_cache, v_cache
```

然后仍调用 `flash_attn_varlen_func`，但额外传入：

```python
block_table=context.block_tables
```

此时：

- Query 只包含本轮新 token；
- K/V 来自分页缓存；
- 当前新 token 的 K/V 已在调用前写入缓存；
- Attention 同时读取历史与当前 KV；
- `causal=True` 保证每个 Query 只看允许的位置。

---

## 20.4 Decode

Decode 调用：

```python
flash_attn_with_kvcache(
    q.unsqueeze(1),
    k_cache,
    v_cache,
    cache_seqlens=context_lens,
    block_table=block_tables,
    causal=True,
)
```

Query 形状：

\[
[batch,\ 1,\ H_q^{local},\ D]
\]

每条序列只有一个 Query 位置，但可以根据不同 `context_lens` 和 Block Table 读取不同长度、不同物理布局的历史。

因此 Nano-vLLM 的“PagedAttention”更准确地说，是：

> **分页 KV Cache + Block Table + FlashAttention 分页读取能力。**

它不是把 vLLM 的 PagedAttention CUDA 源码搬过来。

---

# 二十一、Qwen3 模型前向计算

源码：[`qwen3.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/models/qwen3.py)

整体结构：

```text
VocabParallelEmbedding
        ↓
L × Qwen3DecoderLayer
        ↓
Final RMSNorm
        ↓
ParallelLMHead
        ↓
Sampler
```

---

## 21.1 Embedding

输入：

\[
input\_ids:[N]
\]

输出：

\[
hidden\_states:[N,H]
\]

其中：

- \(N\)：本步 token 数；
- \(H\)：隐藏维大小。

多卡时采用词表并行，后面单独说明。

---

## 21.2 QKV 投影

```python
qkv = self.qkv_proj(hidden_states)
q, k, v = qkv.split(...)
```

随后 reshape：

```text
Q：[N, Hq_local, D]
K：[N, Hkv_local, D]
V：[N, Hkv_local, D]
```

如果模型没有 QKV bias，则启用：

```python
q = q_norm(q)
k = k_norm(k)
```

这是逐 Head、在 `head_dim` 维上的 RMSNorm。

然后：

```python
q, k = rotary_emb(positions, q, k)
```

最后进入 Attention。

---

## 21.3 RoPE 旋转位置编码

源码：[`rotary_embedding.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/layers/rotary_embedding.py)

预计算：

```python
inv_freq = 1 / base ** (
    arange(0, rotary_dim, 2) / rotary_dim
)
```

再计算所有位置的：

```text
cos
sin
```

缓存形状：

\[
[max\_position,\ 1,\ D]
\]

根据 `positions` 取出后，在 Head 维广播。

旋转采用前后半维形式：

\[
x = [x_1,x_2]
\]

\[
y_1 = x_1\cos - x_2\sin
\]

\[
y_2 = x_2\cos + x_1\sin
\]

最后：

\[
y = [y_1,y_2]
\]

计算时转 FP32，完成后恢复原 dtype。

`get_rope()` 使用 `lru_cache(1)`，各层可共享相同的位置编码缓存，避免每层重复存储一份大型 cos/sin 表。

---

## 21.4 Attention 输出投影

Attention 输出：

\[
[N,\ H_q^{local},\ D]
\]

展平为：

\[
[N,\ H_q^{local}D]
\]

通过：

```python
o_proj
```

映射回：

\[
[N,H]
\]

TP 时 `o_proj` 是 RowParallelLinear，各 rank 计算部分结果，再 AllReduce 求和。

---

## 21.5 MLP

结构为：

```text
gate_up_proj
      ↓
chunk(gate, up)
      ↓
SiLU(gate) × up
      ↓
down_proj
```

数学上：

\[
MLP(x)=
W_{down}
\left(
SiLU(W_{gate}x)
\odot
W_{up}x
\right)
\]

TP 时：

- `gate_up_proj` 按输出维切分；
- `down_proj` 按输入维切分；
- 最后 AllReduce。

---

## 21.6 为什么 DecoderLayer 返回 `hidden_states, residual`

标准 Pre-Norm Transformer 可以写成：

\[
a = x + Attention(Norm_1(x))
\]

\[
y = a + MLP(Norm_2(a))
\]

Nano-vLLM 不总是显式执行完整的 `x + ...`，而是返回：

```text
hidden_states = 当前子层输出
residual      = 等待累加的残差
```

下一层通过融合 RMSNorm：

```text
hidden_states += residual
residual = 累加结果
hidden_states = RMSNorm(hidden_states)
```

最后模型末尾再做一次同样的处理。

好处是：

- 残差加法与 RMSNorm 可以融合；
- 减少中间张量；
- 减少 Kernel Launch；
- 更适合 `torch.compile`。

RMSNorm 的均方计算和残差累加使用 FP32，最后再转回原 dtype。[`layernorm.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/layers/layernorm.py)

---

# 二十二、LM Head：Prefill 为什么只取部分 Hidden State

模型主体对 Prefill 的所有新 token 都产生 Hidden State。

但采样下一个 token 只需要每条序列本段最后一个位置。

因此：

```python
last_indices = context.cu_seqlens_q[1:] - 1
x = x[last_indices]
```

例如：

```text
cu_seqlens_q = [0, 128, 228]
```

则取：

```text
index 127
index 227
```

得到：

\[
[num\_seqs,H]
\]

再计算 logits。

Decode 时每条序列本来就只有一个 token，所以直接使用全部 Hidden State。

如果模型配置：

```python
tie_word_embeddings = True
```

则 LM Head 与 Embedding 共享权重。

源码：[`embed_head.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/layers/embed_head.py)

---

# 二十三、Sampler：看起来奇怪，实际是 Gumbel-Max

源码：[`sampler.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/layers/sampler.py)

核心代码逻辑：

```python
logits = logits.float() / temperature
probs = softmax(logits)

random = Exponential(1)
token = argmax(probs / random)
```

即：

\[
token =
\arg\max_i
\frac{p_i}{E_i}
\]

其中：

\[
E_i\sim Exponential(1)
\]

为什么等价于类别采样？

取对数不改变 argmax：

\[
\arg\max_i
\left(
\log p_i-\log E_i
\right)
\]

指数随机变量可以写成：

\[
E_i=-\log U_i,\qquad U_i\sim Uniform(0,1)
\]

因此：

\[
-\log E_i
=
-\log(-\log U_i)
\]

后者服从标准 Gumbel 分布，于是：

\[
\arg\max_i(\log p_i+G_i)
\]

这正是 **Gumbel-Max 类别采样**。

优点是可以用 Tensor 运算和 `argmax` 完成采样，并交给 `torch.compile` 优化。

---

## 23.1 当前采样功能非常有限

`SamplingParams` 只有：

```python
temperature = 1.0
max_tokens = 64
ignore_eos = False
```

并要求：

```python
temperature > 1e-10
```

所以：

- 不支持 `temperature=0` 的 Greedy；
- 没有 Top-K；
- 没有 Top-P；
- 没有 Min-P；
- 没有 Repetition Penalty；
- 没有 Stop 字符串；
- 没有多个 EOS；
- 没有 Beam Search；
- 没有 Logprobs；
- 没有 `n>1` 多候选输出。

源码：[`sampling_params.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/sampling_params.py)

---

# 二十四、Tensor Parallelism：模型如何切到多张 GPU

源码：[`linear.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/layers/linear.py)

## 24.1 Column Parallel：按输出维切分

用于：

- QKV Projection；
- Gate/Up Projection。

若权重为：

\[
W:[output,input]
\]

则按 `output` 维切给不同 rank。

每个 rank：

```text
输入相同 x
只计算自己负责的输出列
```

---

## 24.2 QKV 融合与切分

原始 Safetensors 通常分别保存：

```text
q_proj
k_proj
v_proj
```

Nano-vLLM 模型中使用：

```text
qkv_proj
```

加载时通过：

```python
packed_modules_mapping = {
    "q_proj": ("qkv_proj", "q"),
    "k_proj": ("qkv_proj", "k"),
    "v_proj": ("qkv_proj", "v"),
}
```

把 Q/K/V 权重写入融合参数的相应区域，并根据 rank 切分 Head。

要求：

- Attention Head 数能被 TP 数整除；
- KV Head 数能被 TP 数整除。

---

## 24.3 Row Parallel：按输入维切分

用于：

- Attention `o_proj`；
- MLP `down_proj`。

每个 rank 计算部分输出：

\[
y_r = x_rW_r
\]

最终：

\[
y=\sum_r y_r
\]

通过：

```python
dist.all_reduce(y)
```

得到完整结果。

Bias 只由 rank 0 添加，避免重复累加。

---

## 24.4 词表并行 Embedding

每个 rank 只保存一段词表：

```text
rank 0：[0, V/TP)
rank 1：[V/TP, 2V/TP)
...
```

对输入 token：

1. 判断是否属于本 rank；
2. 属于则转换为本地词表索引；
3. 不属于则查出的结果最终掩码为 0；
4. 各 rank AllReduce 求和。

由于一个 token 只属于一个 rank，求和后就是正确 Embedding。

---

## 24.5 Parallel LM Head

每个 rank 先计算本地词表 logits：

\[
[S,\ V/TP]
\]

再 Gather 到 rank 0，并沿最后一维拼接：

\[
[S,\ V]
\]

只有 rank 0 执行 Sampler，得到最终 token IDs。

---

# 二十五、多进程 Worker 如何同步执行

多卡时，rank 0 创建：

```text
1 MiB SharedMemory
固定名字：nanovllm
```

其他 rank 连接这块共享内存并进入循环：

```text
等待 Event
    ↓
读取方法名和参数
    ↓
执行同名 ModelRunner 方法
    ↓
继续等待
```

例如 rank 0 调用：

```python
model_runner.call("run", seqs, is_prefill)
```

它会：

1. 将 `["run", seqs, is_prefill]` pickle；
2. 写入共享内存；
3. 设置各 worker 的 Event；
4. 自己也执行 `run()`；
5. 各 rank 在模型内部通过 NCCL 同步。

这是一个非常精简的“命令广播”机制。

局限也很明显：

- 共享内存名固定；
- NCCL 端口固定；
- 同机多个 Engine 实例可能冲突；
- 1 MiB 容量限制了可序列化消息大小；
- 不是通用 RPC 框架；
- 不适合多节点。

---

# 二十六、权重加载流程

源码：[`loader.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/utils/loader.py)

流程：

```text
遍历模型目录下的 *.safetensors
        ↓
safe_open(..., "pt", "cpu")
        ↓
逐个读取 tensor
        ↓
是否属于 packed_modules_mapping？
        │
        ├─ 是：调用参数自定义 weight_loader
        │      融合并切分 QKV、Gate/Up
        │
        └─ 否：默认 param.data.copy_()
               或由并行层 weight_loader 切分
```

模型参数已经在 GPU 上创建，权重则按 tensor 从 CPU 文件读入并复制。

特点：

- 支持标准分片 Safetensors；
- 不依赖加载整个 Hugging Face 模型；
- 通过参数上的 `weight_loader` 完成 TP 切分；
- 不支持任意 `.bin/.pt` 权重流程；
- 不支持通用模型架构自动转换；
- 模型路径必须是本地目录。

---

# 二十七、Warmup 到底做了什么

`warmup_model()` 构造假序列：

```python
seq_len = min(
    max_num_batched_tokens,
    max_model_len
)
```

然后创建全 0 token：

```python
Sequence([0] * seq_len)
```

设置：

```python
seq.num_scheduled_tokens = seq_len
```

执行一次 Prefill。

目的包括：

1. 触发 CUDA Kernel 初始化；
2. 触发 FlashAttention 初始化；
3. 触发 `torch.compile` 编译；
4. 触发 Sampler 编译；
5. 测量首次执行峰值显存；
6. 避免把首次编译开销全部留给真实请求。

此时：

- Block Table 为空；
- KV Cache 尚未分配；
- Attention 不写 KV；
- 主要用于执行路径和显存预热。

---

# 二十八、CUDA Graph：为什么只优化 Decode

Decode 每一步的形状相对稳定：

```text
每条序列一个 token
Batch Size 是唯一主要变化
```

Prefill 则高度动态：

- 序列数变化；
- 每个 Prompt 长度变化；
- Chunk 长度变化；
- Query/Key 长度变化；
- Block Table 形状变化。

因此 Nano-vLLM：

- Prefill 始终直接执行；
- Decode 尽量使用 CUDA Graph；
- `enforce_eager=True` 时禁用 Graph；
- Decode batch 大于 512 时直接执行。

## 28.1 捕获哪些 Batch Size

```python
graph_bs = [1, 2, 4, 8] + list(
    range(16, max_bs + 1, 16)
)
```

默认最大：

```python
max_bs = min(max_num_seqs, 512)
```

即：

```text
1, 2, 4, 8, 16, 32, 48, ...
```

从大到小捕获，并共享 Graph Memory Pool。

---

## 28.2 静态输入缓冲区

Graph 捕获时创建固定地址的：

```text
input_ids
positions
slot_mapping
context_lens
block_tables
outputs
```

Graph Replay 时不能换一套任意地址的新张量，而是：

1. 把真实数据复制进静态 Buffer；
2. 选择能容纳当前 Batch 的最小 Graph；
3. 多余位置做 padding；
4. `slot_mapping` 多余位置填 `-1`；
5. `context_lens` 多余位置清零；
6. `graph.replay()`；
7. 只读取真实 Batch 范围的输出。

例如真实 batch 为 5，则选择 batch 8 的 Graph：

```text
5 条真实序列 + 3 条 padding
```

这会用少量多余计算换取更稳定的图执行。

---

## 28.3 为什么 LM Head 和 Sampler 不在 Graph 中

捕获的是：

```python
self.model(...)
```

也就是 Transformer 主体。

Replay 后再执行：

```python
self.model.compute_logits(...)
sampler(...)
```

因此：

- Attention、MLP、Embedding 等主体计算被图化；
- LM Head 和采样仍在图外；
- 多卡 logits gather 和 rank 0 采样也更容易保留原有流程。

CUDA Graph 主要减少：

- Python 启动开销；
- 大量小 Kernel 的 Launch 开销；
- Decode 小批量时的 CPU 瓶颈。

它不会改变 Attention 的渐近计算复杂度。

另外：

> `enforce_eager=True` 只是禁用 CUDA Graph，不代表所有 `torch.compile` 装饰器都失效。

---

# 二十九、性能为什么可能接近甚至超过 vLLM

Nano-vLLM 的性能来自多组机制叠加。

## 29.1 GPU 计算层面

- FlashAttention 降低 Attention 中间显存和 HBM 访问；
- 可变长 packing 避免 Batch Padding；
- Decode 一次处理多条序列，提高 GPU 利用率；
- TP 将矩阵计算切到多卡；
- Triton Kernel 高效写入 KV。

## 29.2 显存层面

- Paged KV Cache 降低连续分配需求；
- 根据真实长度逐步追加 Block；
- 相同完整前缀可以共享；
- 请求结束后 Block 可复用。

## 29.3 CPU 与 Kernel Launch 层面

- `torch.compile` 优化 RMSNorm、RoPE、SiLU、Sampler；
- Decode CUDA Graph 减少 Launch 开销；
- 精简同步调度路径；
- 没有复杂 Serving 功能带来的额外分支；
- pinned memory + non-blocking H2D。

## 29.4 Prefix Cache 层面

如果大量请求共享长前缀：

```text
没有 Prefix Cache：
N 个请求都计算同一前缀

有 Prefix Cache：
前缀计算一次，其余请求复用完整 Block
```

但如果请求几乎都不共享前缀，这项优化自然不会明显生效。

---

# 三十、官方 Benchmark 应该怎样解读

官方 README 给出的测试条件是：

- RTX 4070 Laptop，8GB；
- Qwen3-0.6B；
- 256 个请求；
- 输入长度随机 100–1024；
- 输出长度随机 100–1024。

结果：

| 引擎 | 输出 Token | 时间 | 吞吐 |
|---|---:|---:|---:|
| vLLM | 133,966 | 98.37s | 1361.84 tok/s |
| Nano-vLLM | 133,966 | 93.41s | 1434.13 tok/s |

来源：[官方 README Benchmark](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/README.md)

这个结果只能说明该特定测试下 Nano-vLLM 表现很好，不能推出“普遍快于 vLLM”。

因为 `bench.py` 还有这些特点：

1. 输入是随机 token IDs，不是自然语言；
2. `ignore_eos=True`，强制生成指定长度；
3. 开启 CUDA Graph；
4. 先做一次额外生成进行预热，预热不计时；
5. 吞吐分子是输出 token 数；
6. 没有报告 TTFT；
7. 没有报告单请求延迟；
8. 没有报告不同并发下的 P99；
9. 没有完整列出 vLLM、CUDA、驱动等版本组合；
10. 主要衡量离线批量吞吐，而不是在线 Serving 能力。

因此更准确的结论是：

> Nano-vLLM 证明了精简实现也可以在特定离线负载上达到很高吞吐，但性能优势不是跨模型、跨硬件、跨负载的普遍保证。

---

# 三十一、主要配置项与调优含义

源码：[`config.py`](https://github.com/GeeeekExplorer/nano-vllm/blob/bb823b3e06983d71485a8e1f23715ebd87d98ef8/nanovllm/config.py)

| 参数 | 默认值 | 实际作用 |
|---|---:|---|
| `model` | 必填 | 本地模型目录 |
| `max_num_batched_tokens` | 16384 | 单次 Prefill 的新计算 token 预算 |
| `max_num_seqs` | 512 | 单次调度批次的序列数上限 |
| `max_model_len` | 4096 | 与模型最大位置长度取最小值 |
| `gpu_memory_utilization` | 0.9 | KV Cache 显存预算目标 |
| `tensor_parallel_size` | 1 | TP rank 数，限制 1–8 |
| `enforce_eager` | False | 是否禁用 Decode CUDA Graph |
| `kvcache_block_size` | 256 | 每物理块 token 数，必须是 256 的倍数 |
| `num_kvcache_blocks` | -1 | 后续根据显存自动计算 |
| `eos` | -1 | 后续由 tokenizer 写入 |

## 31.1 `max_num_batched_tokens`

调大：

- 一次可处理更多 Prompt token；
- 可能减少 Chunk 数；
- 可能提高大批量 Prefill 效率；
- 但 Warmup 和激活峰值可能增加；
- 留给 KV Cache 的显存可能减少。

调小：

- 降低单次 Prefill 峰值；
- 长 Prompt 会分更多 Chunk；
- 中间 Chunk 仍会产生无用 logits 和采样开销。

## 31.2 `max_num_seqs`

影响：

- 单批 Decode 序列数；
- Prefill 序列数；
- CUDA Graph 最大捕获 batch；
- 并发能力和图缓冲区大小。

它是“单批上限”，不要简单理解为整个系统任意时刻严格的运行请求总上限。

## 31.3 `kvcache_block_size`

较大 Block：

- Block Table 更短；
- 元数据更少；
- 但最后一个 Block 的内部浪费可能更多；
- Prefix Cache 粒度更粗。

当前要求必须是 256 的倍数，不能随意设成很小的块。

## 31.4 `max_model_len`

它会参与：

- Warmup 长度；
- CUDA Graph Block Table 最大列数；
- 与 HF 模型位置长度取最小值。

但当前 `add_request()` 没有完整的输入长度校验，因此不能把它当作可靠的越界防护。

---

# 三十二、当前版本的局限与容易踩的坑

下面这些对于真正阅读、修改或使用源码非常重要。

## 32.1 模型与硬件

- 模型执行类硬编码为 `Qwen3ForCausalLM`；
- 虽然结构上对 Qwen2/Qwen3 式稠密模型有兼容痕迹，但不能视为通用模型引擎；
- 不支持 MoE、多模态等任意架构自动接入；
- 依赖 NVIDIA GPU、CUDA、NCCL、FlashAttention；
- 没有 CPU 后端；
- 没有多节点流水线并行。

## 32.2 API

- 同步离线接口；
- 没有流式生成；
- 没有异步请求调度；
- 没有 HTTP Server；
- 不会自动套 Chat Template；
- 不自动从 Hub 下载模型；
- 返回值不是 vLLM `RequestOutput`。

## 32.3 采样

- 不允许标准 `temperature=0` Greedy；
- 没有 Top-P/Top-K；
- 没有 Stop 字符串；
- 没有复杂停止条件；
- 没有 Logprobs；
- 没有并行采样多个候选。

## 32.4 调度

- Prefill 严格优先，可能暂停现有 Decode；
- 单步不混合 Prefill 和 Decode；
- 抢占采用重新 Prefill，而不是 KV Swap；
- 中间 Prefill Chunk 会计算并丢弃一次采样结果；
- 调度策略主要是简单 FCFS，没有复杂优先级、公平性和 SLO 控制。

## 32.5 多进程

- NCCL 地址固定为 `localhost:2333`；
- SharedMemory 名固定为 `nanovllm`；
- 同机多实例可能冲突；
- SharedMemory 只有 1 MiB；
- 使用 `spawn`，自行编写多卡脚本时应保留：

```python
if __name__ == "__main__":
    main()
```

## 32.6 健壮性边界

从源码路径看，以下情况没有完整防护：

- 空 Prompt 会在 `token_ids[-1]` 处失败；
- 没有充分检查 Prompt 是否超过 `max_model_len`；
- `max_tokens <= 0` 没有完善校验；
- Prompt 列表和 SamplingParams 列表不等长时，`zip` 可能静默截断；
- 极端 KV 不足路径可能落到 `assert scheduled_seqs`，而不是友好的资源错误；
- 非标准 `max_num_seqs` 下，应检查 CUDA Graph bucket 是否覆盖所有实际 batch；
- `Context` 是全局执行状态，不适合同进程多线程重入。

这些不影响它作为教学项目的价值，但意味着不能直接等同于生产级 vLLM。

---

# 三十三、Nano-vLLM 与 vLLM 的本质区别

| 维度 | Nano-vLLM | vLLM |
|---|---|---|
| 目标 | 学习、精简、离线推理 | 通用生产推理与 Serving |
| 代码规模 | 很小，容易通读 | 大型、多层抽象 |
| 模型支持 | 当前执行路径高度集中 | 大量模型架构 |
| 调度 | 简洁 Prefill 优先 | 更复杂的生产调度能力 |
| API | 同步 `generate()` | 离线、异步、Serving 等 |
| 流式输出 | 无 | 有 |
| 采样功能 | 很少 | 丰富 |
| 分布式 | 精简单机 TP | 更完整的分布式能力 |
| 扩展性 | 修改源码直接 | 配置、插件与多层接口 |
| 适合场景 | 读源码、做实验、二次开发 | 实际部署与复杂负载 |

Nano-vLLM 也不是“所有东西都从零写”：

它仍依赖：

- PyTorch；
- Transformers 的 Config/Tokenizer；
- Safetensors；
- FlashAttention；
- Triton；
- NCCL；
- xxhash。

它真正自己展示的是：

> 如何把这些底层组件组织成一个高吞吐推理引擎。

---

# 三十四、推荐的源码阅读顺序

## 第一遍：先读请求闭环

按顺序：

```text
llm.py
→ llm_engine.py
→ sequence.py
→ scheduler.py
```

读完应该能回答：

- 请求如何进入队列；
- 每一步执行哪些请求；
- Prefill 和 Decode 如何切换；
- 新 token 如何加入 Sequence；
- 请求什么时候结束。

## 第二遍：读显存与执行

```text
block_manager.py
→ model_runner.py
→ context.py
→ attention.py
```

重点理解四个映射：

```text
token position
→ logical block
→ physical block
→ slot
```

以及：

```text
Sequence
→ input_ids / positions / Context
→ FlashAttention
→ sampled token
```

## 第三遍：读模型和并行

```text
qwen3.py
→ linear.py
→ embed_head.py
→ loader.py
→ sampler.py
```

重点看：

- Q/K/V 如何融合；
- 权重如何按 rank 切分；
- Row Parallel 为什么需要 AllReduce；
- 词表 Embedding 如何跨 rank 还原；
- Prefill 为什么只取每段最后 Hidden State；
- 采样为什么使用指数随机数。

## 第四遍：读性能优化

重点放回 `model_runner.py`：

```text
warmup_model
allocate_kv_cache
capture_cudagraph
run_model
```

理解：

- 为什么 Warmup 在 KV 分配之前；
- 为什么 Graph 只捕获 Decode；
- 为什么 Replay 必须复制进静态 Buffer；
- 为什么 padding slot 要是 `-1`。

---

# 三十五、最后用一条链路记住整个项目

```text
Prompt
  ↓ tokenizer
Sequence(token_ids)
  ↓ 加入 waiting
Scheduler 选择 Prefill / Decode
  ↓
BlockManager 分配物理 KV Block
  ↓
ModelRunner 构造：
input_ids、positions、slot_mapping、block_tables
  ↓
Qwen3 Embedding
  ↓
每层：
RMSNorm → QKV → Q/K Norm → RoPE
→ 写 KV Cache → FlashAttention
→ O Proj → Residual
→ MLP → Residual
  ↓
Final RMSNorm
  ↓
LM Head 取需要的最后位置
  ↓
Sampler 生成 token
  ↓
Scheduler.postprocess：
注册完整 Block Hash
推进 KV 进度
追加 token
检查 EOS / max_tokens
  ↓
下一 Decode 使用 last_token
  ↓
全部完成后 tokenizer.decode
  ↓
[{"text": ..., "token_ids": ...}]
```

最精简地说，Nano-vLLM 的全部设计可以归纳成三句话：

1. **Scheduler 决定下一步算什么。**
2. **BlockManager 决定历史 KV 放在哪里、哪些可以共享。**
3. **ModelRunner 决定如何把这些请求高效地变成一次 GPU 前向计算。**

只要真正读懂这三条主线，剩下的 Qwen3、FlashAttention、TP、Torch Compile 和 CUDA Graph，都是在这一条主干上的具体实现与性能增强。

本轮生成的交互图：

- [nano_vllm_end_to_end_architecture](widgets/01_nano_vllm_end_to_end_architecture.html)

## 第 2 轮 · 提问 · 2026-12-21 08:18:27

<agent-message from="engine-scheduler-researcher">
<task-id>30e3b0a7-71bf-4ce8-8849-3c31b2295c96</task-id>
<status>completed</status>
<summary>Subagent engine-scheduler-researcher completed.</summary>
<result>**结论：当前 `main`（页面所见 HEAD 为 2026-04-26 的 `bb823b3`）已支持 chunked prefill，调度与缓存逻辑明显不同于早期“约 1200 行”版本；不能直接套用旧文。以下均为官方源码静态核对，未做 GPU 运行验证。**

### 1. 初始化与 LLM API
- `nanovllm/llm.py` 中 `LLM(LLMEngine): pass`，无额外封装；`__init__.py` 仅导出 `LLM`、`SamplingParams`。
- `LLMEngine.__init__`：筛选 `Config` 字段（未知 kwargs 被静默忽略）→ 构造 `Config` → 设置类变量 `Sequence.block_size` → spawn TP rank 1…N-1 → rank0 `ModelRunner` → tokenizer → 写入 `config.eos` → 创建 `Scheduler` → 注册 `atexit.exit`。
- `ModelRunner` 内依次为 NCCL/CUDA 初始化、加载模型、warmup、按显存计算 `num_kvcache_blocks` 并分配 KV、可选 CUDA Graph；因此 Scheduler 必须在其后创建。[llm_engine.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/engine/llm_engine.py) [model_runner.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/engine/model_runner.py)
- API 是离线同步批处理：`generate(prompts, sampling_params, use_tqdm=True)`；字符串在 `add_request` 中直接 `tokenizer.encode`，不会自动套 chat template。单一 SamplingParams 会复制，返回按 `seq_id` 排序的 `[{&quot;text&quot;:..., &quot;token_ids&quot;:...}]`；源码返回注解 `list[str]` 不准确。SamplingParams 仅 `temperature=1.0,max_tokens=64,ignore_eos=False`，且禁止 temperature≈0 的 greedy。[sampling_params.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/sampling_params.py)

### 2. `add_request/generate/step`
- `add_request`：构造 `Sequence` 后 `scheduler.add(seq)`，进入 `waiting` 队尾，不返回 request id。
- `generate`：先一次性加入全部请求，再循环 `step()`，直到 waiting/running 均空；prefill 吞吐按本步实际 scheduled tokens，decode 按序列数统计。
- `step`：`schedule()` → `model_runner.call(&quot;run&quot;, seqs, is_prefill)` → `postprocess()` → 收集本步完成序列的完整 completion。TP 时经 shared memory/pickle 分发；`Sequence.__getstate__` 在 prefill 传完整 token_ids，decode 仅传 last_token 等必要状态。

### 3. 调度、continuous batching 与抢占
[scheduler.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/engine/scheduler.py)

- **严格 prefill 优先，单步不混合 prefill/decode。** waiting 非空时，按 FCFS、最多 `max_num_seqs`，累计不超过 `max_num_batched_tokens`；只有本批第一条允许 chunked prefill，后续请求必须完整剩余 prefill 放得下，否则停止。首条即使超长也执行 `min(remaining_tokens, remaining_budget)`。
- 首次分配调用 `can_allocate/allocate`；续 chunk 用 `num_tokens-num_cached_tokens`。只有最后一块 prompt 被调度后才 `WAITING→RUNNING` 并移入 running；部分 chunk 后仍留 waiting。只要本轮有 prefill 就直接返回，否则才 decode。
- decode 每序列恰一个 token，受 `max_num_seqs` 限制；每步重新从两个 deque 组批，故完成即可退出、等待请求下一步可加入，构成 continuous batching，但新 prefill 会暂停 decode。
- KV 不足时，`can_append` 失败：先 `preempt(running.pop())` 抢占队尾；无人可抢则抢占当前 seq。`preempt` 置 WAITING、`is_prefill=True`、释放全部 blocks、`waiting.appendleft`。已有 completion 不删除，之后把 prompt+completion 整体重新 prefill，再采样下一 token。
- `postprocess` 先 `hash_blocks`、增加 `num_cached_tokens`、清零 scheduled；非最后 prefill chunk 直接 `continue`（该次 sampled token 被丢弃）。最后 chunk/decode 才 append token；遇 EOS（除非 ignore）或 completion==max_tokens，则 FINISHED、deallocate、从 running 删除。

### 4. Sequence 状态与字段
[sequence.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/engine/sequence.py)

仅 `WAITING/RUNNING/FINISHED`。核心字段：`seq_id`（全局递增，warmup 也消耗）、`token_ids/last_token`、`num_tokens/num_prompt_tokens`、`num_cached_tokens`（实际表示已写好 KV 的前缀长度，不只是缓存命中）、`num_scheduled_tokens`、`is_prefill`、`block_table`、temperature/max_tokens/ignore_eos。派生属性包括 completion 长度及切片、`num_blocks=ceil(num_tokens/B)`、末块长度、`block(i)`。`append_token` 同步更新 token_ids、last_token、num_tokens。

### 5. KV block、prefix hash、共享与回收
[block_manager.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/engine/block_manager.py)

- 初始所有 id 在 `free_block_ids`；Block 保存 `ref_count/hash/token_ids`。`_allocate_block` 从左侧 pop，若自身旧 hash 仍在映射中则删除，再 reset；`_deallocate_block` 从 used 移除并加入 free 队尾。
- `can_allocate` 从 `h=-1` 开始，仅扫描 `range(seq.num_blocks-1)`，即**永不直接复用 prompt 最后一块**（即使它是满块），确保最后 prefill 仍产生 logits。链式哈希为 `xxh64(prefix_hash 的 8 字节 little-endian || np.array(block_token_ids).tobytes())`；首块无 prefix bytes。查表后还逐 token 比较，防哈希碰撞误命中；首次 miss 即停止延长命中前缀。
- `num_new_blocks` 初始为全部需求；命中且块正被使用时才减一（仅增引用）；命中但块在 free 中仍需“复活”并占一个 free 名额。free 不足返回 `-1`。`allocate` 对命中块增 ref/复活，其余全部新分配，并设 `num_cached_tokens=hits*B`。
- decode 仅当 `len(seq)%B==1` 时需要并追加新块；`hash_blocks` 在 postprocess 中只登记本轮已经计算且已填满的块，写入 `hash_to_block_id[h]=block_id`。
- **没有通用 copy-on-write/write-triggered copy 函数。** 其安全性来自“只共享已满、之后不改写的完整前缀块，最后可写块总新分配”及 `ref_count`；称 COW 只能算设计效果，不能描述成 vLLM 那样显式写时复制。
- 完成或抢占时逆序 ref--，归零才释放；但 free block 的 hash/token_ids 保留，供之后命中，直到物理复用时清映射并 reset。因此“请求结束”不是清空 prefix cache，也无独立 TTL/LRU 淘汰器。

### 6. 边界与版本差异
- 空 token prompt 会在 `token_ids[-1]` 崩溃；未见 prompt/max_model_len 长度校验。SamplingParams 列表与 prompts 不等长会被 `zip` 静默截断。`max_tokens&lt;=0` 未校验，不能可靠按长度结束。单序列占满 KV 且 decode 需要新块时，自抢占后可能触发 `assert scheduled_seqs`；此为源码路径推断。
- 2025-06 `cde3fc2` 旧版：无 `num_scheduled_tokens/is_prefill`，整个 prompt 必须一次满足 token budget；`can_allocate` 仅返回 bool，缓存查找/哈希混在 `allocate/may_append`，postprocess 不区分 chunk。2026-04-13 `8d63a98` 引入 chunked prefill，随后 `f64d821`、`9fa256a` 修复调度及 cache-hit；吞吐统计也改为实际 scheduled tokens。README 的“约 1200 行”不能代表这些新语义。[版本历史](https://github.com/GeeeekExplorer/nano-vllm/commits/main) [旧版 scheduler](https://github.com/GeeeekExplorer/nano-vllm/blob/cde3fc22c2694ba8052f7df0b5e05ef7e10c8603/nanovllm/engine/scheduler.py)</result>
</agent-message>

## 第 3 轮 · 提问 · 2026-12-21 08:18:39

<agent-message from="model-runner-researcher">
<task-id>78d461fb-4f81-4569-9f9a-19c67ea8f410</task-id>
<status>completed</status>
<summary>Subagent model-runner-researcher completed.</summary>
<result>## 源码基线与记号

官方 `main` 当前对应提交 `bb823b3e06983d71485a8e1f23715ebd87d98ef8`（[提交页](https://github.com/GeeeekExplorer/nano-vllm/commit/bb823b3e06983d71485a8e1f23715ebd87d98ef8)）。以下仅依据源码。记 `P=TP world size`，`H=hidden_size`，`D=head_dim`，`h/k=本 rank 的 Q/KV head 数`，`L=层数`，`S=序列数`，`N=本步 token 数`，`Bs=KV block_size`，`I=intermediate_size`。

### 1. Worker、设备、TP 与权重加载

- `LLMEngine` 用 `torch.multiprocessing.spawn` 语境启动 rank 1…P-1，再在主进程构造 rank 0；每个 worker 是独立 `ModelRunner`（[llm_engine.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/engine/llm_engine.py)）。
- 每个 rank 执行 `dist.init_process_group(&quot;nccl&quot;, &quot;tcp://localhost:2333&quot;)`、`cuda.set_device(rank)`，随后把默认 dtype 设为 HF config dtype、默认设备设为 CUDA，再构造硬编码的 `Qwen3ForCausalLM`、加载权重、建 Sampler、warmup、分配 KV、可选 capture graph。多卡时 rank 0 创建 1 MiB 共享内存，其他 rank attach 后进入 `loop()`；rank 0 用 pickle 写入“方法名+参数”并触发 Event，各 rank 同步执行同一方法，集合通信由层内 NCCL 完成（[model_runner.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/engine/model_runner.py)）。
- `load_model` 遍历本地目录全部 `*.safetensors`，CPU 读取后复制进各 rank 参数；`packed_modules_mapping` 将 q/k/v 合入 `qkv_proj`，gate/up 合入 `gate_up_proj`（[loader.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/utils/loader.py)）。Column/QKV/embedding 按输出维切词表或 head，RowParallel 按输入维切分并 `all_reduce`；没有流水线并行。

### 2. KV Cache、warmup、CUDA Graph

- 全局 cache 形状为 **`[2,L,num_blocks,Bs,k,D]`**，即 K/V、层、物理块、块内槽位、本地 KV head、head dim；每层 Attention 获得视图 `k_cache/v_cache=[num_blocks,Bs,k,D]`。物理槽号统一为 `block_id*Bs+offset`。
- 单块字节数为 `2*L*Bs*k*D*dtype.itemsize`；块数按  
  `(total*gpu_memory_utilization-used-peak+current)//block_bytes` 计算。分配发生在 warmup 后，因此把模型及编译/运行的峰值显存纳入预算。
- `warmup_model` 构造长度为 `min(max_num_batched_tokens,max_model_len)` 的零 token 序列并跑一次 prefill；此时 block table 为空、Attention cache 也是空张量，所以不写 KV。
- Graph 仅用于 **decode**，prefill 始终 eager，`enforce_eager` 或 batch&gt;512 也 eager。按 `[1,2,4,8,16,…]` bucket 从大到小 capture，共享 memory pool；静态缓冲区包括 input/positions、slot_mapping、context_lens、block_tables 和 `[max_bs,H]` 的 hidden outputs。**只 capture `self.model`，不 capture lm_head/采样**。replay 前拷贝实际 batch 元数据，padding 的 slot 置 -1、context length 置 0； replay 后对 `outputs[:bs]` 计算 logits。

### 3. prefill/decode 元数据与 FlashAttention

所有 ID/位置/元数据均先建 pinned CPU tensor，再 `cuda(non_blocking=True)`，存入全局 `Context`。

- **Prefill/chunked prefill**：第 i 序列 `start=num_cached_tokens`、`q_i=num_scheduled_tokens`、`end=start+q_i`、`k_i=end`。只输入 `seq[start:end]`，故 `input_ids/positions=[N]`，`N=Σq_i`；`cu_seqlens_q/k=[S+1]` 分别累计 `q_i/k_i`，另存二者最大值。slot_mapping 覆盖本步新写入的 `[start,end)`，跨块逐段展平。只要 `Σk_i&gt;Σq_i`，即为前缀/已缓存 KV，构造 `[S,max_blocks]` block table；短行补 -1。
- **Decode**：每序列恰好一个 `last_token`，故 `N=S=B`；position=`len(seq)-1`，`context_lens=len(seq)`，slot 为 `block_table[-1]*Bs+last_block_num_tokens-1`，block table 总是存在。
- Attention 先用 Triton kernel 将 `[N,k,D]` 的 K/V 按 slot 写入 cache，打平单槽连续维度 `k*D`；-1 槽直接跳过（[attention.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/layers/attention.py)）。
- 普通 prefill 调 `flash_attn_varlen_func(q,k,v)`：Q 为 `[N,h,D]`，新 K/V 为 `[N,k,D]`，使用两组 varlen 边界、`causal=True`、`softmax_scale=D^-1/2`。有 prefix 时把 K/V 参数换成整份 paged cache，并传 block table，由同一调用读取历史及当前 KV。
- Decode 调 `flash_attn_with_kvcache(q.unsqueeze(1),k_cache,v_cache)`：Q=`[B,1,h,D]`，cache=`[num_blocks,Bs,k,D]`，配 `cache_seqlens=[B]`、block table 和 causal mask；输出保留 decode 的 singleton 序列维。

### 4. Qwen3 每层计算、RoPE 与归一化

主路径见 [qwen3.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/models/qwen3.py)：

1. embedding 得 `[N,H]`。首层直接 RMSNorm；后续层用 fused `x+=residual → RMSNorm`，同时保存新的 residual。
2. QKV 投影后按 `[hD,kD,kD]` 切分，得到 Q=`[N,h,D]`、K/V=`[N,k,D]`。源码在 **无 qkv_bias** 时启用逐 head 的 `q_norm/k_norm`，归一化维为 D。
3. RoPE 预计算 `inv_freq=[D/2]`、位置频率 `[max_position,D/2]`，`cos_sin_cache=[max_position,1,D]`；按 positions 取出 `[N,1,D]`，在 head 维广播。Q/K 转 FP32，最后一维等分成 `(x1,x2)`，计算 `(x1 cos-x2 sin, x2 cos+x1 sin)` 后拼回并恢复原 dtype；不是 interleaved 实现。`rope_scaling` 字典仅读取可能的 `rope_theta`，且要求 `rotary_dim==D`（[rotary_embedding.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/layers/rotary_embedding.py)）。
4. Attention 输出 flatten 成 `[N,hD]`，经 RowParallel `o_proj` 回 `[N,H]` 并跨 TP 求和。
5. post-attention norm 将 Attention 输出加 residual 后归一化；MLP 为 `gate_up=[N,2I/P]`，`SiLU(gate)*up=[N,I/P]`，再 down projection 至 `[N,H]`。层返回的是“MLP 输出、累加 residual”，最终模型 norm 再吸收 residual。RMSNorm 的均值平方和残差加法均以 FP32 计算。

### 5. lm_head、采样与后处理

- prefill 时 `ParallelLMHead` 用 `cu_seqlens_q[1:]-1` 只取每序列本段最后 hidden，得到 `[S,H]`；decode 使用全部 `[B,H]`。每 rank 先产生本地 vocab logits，再 gather 到 rank 0 并沿 vocab 拼接为 `[S,V]` 或 `[B,V]`；启用 tie embeddings 时 lm_head 与 embedding 共享权重。
- Sampler 仅 rank 0 执行：FP32 logits 除以 `temperature[:,None]`、softmax，再计算 `argmax(probs/Exponential(1))`，即 Gumbel-max 类别采样（[sampler.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/layers/sampler.py)）。当前参数只有 temperature/max_tokens/ignore_eos，明确禁止近零温度的 greedy 用法，没有 top-k/top-p。
- `Scheduler.postprocess` 先 hash 完整 KV blocks、推进 `num_cached_tokens`；**未完成 chunked prefill 时直接 continue，不追加本次采样 token**。完整 prefill/decode 才 append token，随后按 EOS（可忽略）或 `max_tokens` 完成、释放 blocks；最终输出仅含 completion token IDs，再由 tokenizer decode（[scheduler.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/engine/scheduler.py)）。</result>
</agent-message>

## 第 4 轮 · 提问 · 2026-12-21 08:20:20

<agent-message from="api-performance-researcher">
<task-id>c4fad763-220f-44fc-8b89-6e2b19c9beb7</task-id>
<status>completed</status>
<summary>Subagent api-performance-researcher completed.</summary>
<result>**结论：**截至 2026-12-21，`main` 指向 `bb823b3`（2026-04-26）。它已不是最初公开的约 1200 行版本：新增张量并行、Qwen2 兼容、chunked prefill，并有多轮前缀缓存/位置/TP 修复；但仍是面向 **Qwen2/Qwen3 式模型、单机 CUDA、离线批推理**的教学实现，不是完整 vLLM。[当前快照](https://github.com/GeeeekExplorer/nano-vllm/tree/bb823b3e06983d71485a8e1f23715ebd87d98ef8)

### 1. 入口、安装与快速开始
`nanovllm/__init__.py` 仅导出 `LLM`、`SamplingParams`；`llm.py` 是 `class LLM(LLMEngine): pass`，实际逻辑全在 `engine/llm_engine.py`。[引擎源码](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/engine/llm_engine.py)

```bash
pip install git+https://github.com/GeeeekExplorer/nano-vllm.git
huggingface-cli download --resume-download Qwen/Qwen3-0.6B \
  --local-dir ~/huggingface/Qwen3-0.6B/ \
  --local-dir-use-symlinks False
```

`pyproject.toml`：包版本 0.2.0，Python `&gt;=3.10,&lt;3.13`；依赖 `torch&gt;=2.4`、`triton&gt;=3.0`、`transformers&gt;=4.51`、`flash-attn`、`xxhash`。源码还要求 NVIDIA CUDA/NCCL；模型参数必须是**本地目录**，不能直接传 Hub ID。[安装/示例](https://github.com/GeeeekExplorer/nano-vllm/blob/main/README.md) · [依赖](https://github.com/GeeeekExplorer/nano-vllm/blob/main/pyproject.toml)

```python title=&quot;quickstart.py&quot;
from nanovllm import LLM, SamplingParams

llm = LLM(&quot;/YOUR/MODEL/PATH&quot;, enforce_eager=True, tensor_parallel_size=1)
sp = SamplingParams(temperature=0.6, max_tokens=256)
outputs = llm.generate([&quot;Hello, Nano-vLLM.&quot;], sp)
print(outputs[0][&quot;text&quot;], outputs[0][&quot;token_ids&quot;])
```

多进程 TP 下脚本应像官方 `example.py` 一样使用 `if __name__ == &quot;__main__&quot;:`，因为 worker 采用 `spawn`。

### 2. 配置默认值及关系
[Config](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/config.py)：

- `max_num_batched_tokens=16384`：单次 prefill token 预算；`max_num_seqs=512`：prefill/decode 序列上限。
- `max_model_len=4096`：初始化时取 `min(用户值, hf_config.max_position_embeddings)`。
- `gpu_memory_utilization=0.9`；`tensor_parallel_size=1`，限制 1–8；`enforce_eager=False`。
- `kvcache_block_size=256`，必须为 256 的倍数；`num_kvcache_blocks=-1`、`hf_config=None`、`eos=-1` 都是派生状态，不是可靠的的用户覆盖项：分别由显存公式、`AutoConfig`、tokenizer 重写。
- KV 块数按每 rank 的  
  `(total×utilization-used-peak+current)//block_bytes` 计算；`block_bytes=2×layers×block_size×(kv_heads/world_size)×head_dim×dtype_size`。
- 当前允许 `max_num_batched_tokens &lt; max_model_len`，长 prefill 可分块；CUDA Graph 只覆盖 decode，batch≤512，超出或 `enforce_eager=True` 回退 eager。

`SamplingParams`：`temperature=1.0`、`max_tokens=64`、`ignore_eos=False`；强制 `temperature&gt;1e-10`，**禁止 temperature=0 的 greedy**。采样为温度缩放后 softmax，再用指数随机数实现 Gumbel-max；无 top-p/top-k、stop 字符串、logprobs、beam 等参数。

### 3. tokenize、chat template 与返回值
- 字符串走 `AutoTokenizer(use_fast=True).encode(prompt)`；`list[int]` 原样构造 `Sequence`。
- 引擎**不会自动应用聊天模板**。官方示例先执行  
  `tokenizer.apply_chat_template([{&quot;role&quot;:&quot;user&quot;,&quot;content&quot;:p}], tokenize=False, add_generation_prompt=True)`，再把字符串交给 `generate`。
- `generate` 同步跑完全部请求，按请求顺序返回；类型注解虽写 `list[str]`，实际是  
  `[{&quot;text&quot;: tokenizer.decode(completion_ids), &quot;token_ids&quot;: completion_ids}]`，不含 prompt，不是 vLLM `RequestOutput`。
- EOS 先追加再判停，故会留在 `token_ids`；`ignore_eos=True` 仅禁止 EOS 判停，仍受 `max_tokens` 限制；最终统一 decode，无流式输出。

### 4. 权重、Context 与 TP 生命周期
[loader.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/utils/loader.py) 非递归遍历 `*.safetensors`，以 CPU `safe_open` 逐 tensor 拷贝到已建在 GPU 的参数；`q/k/v_proj→qkv_proj`、`gate/up_proj→gate_up_proj` 经 `packed_modules_mapping` 找自定义 `weight_loader`，其余默认 `param.data.copy_`。TP loader 再按 rank 切列/行；不支持 `.bin/.pt` 或任意 HF 架构自动映射。

[ModelRunner](https://github.com/GeeeekExplorer/nano-vllm/blob/main/nanovllm/engine/model_runner.py) 每个 rank 都执行：NCCL `tcp://localhost:2333` 初始化→`cuda:set_device(rank)`→构造硬编码 `Qwen3ForCausalLM`→加载权重→warmup→分配 KV→可选捕获 CUDA Graph。TP&gt;1 时 rank0 创建 1MiB、固定名 `nanovllm` 共享内存，其他 spawn rank 附着后进入事件循环；`call(&quot;run&quot;)` 将方法名和精简后的 `Sequence` pickle 到 SHM、设置 Event，各 rank 同步跑模型，NCCL 完成 embedding/row all-reduce 与 logits gather，仅 rank0 采样并返回 token。退出时广播 `exit`、关闭/unlink SHM、释放 graphs、同步 CUDA、销毁 process group，主进程 join worker。固定端口/SHM 名意味着同机多实例可能冲突，也不是多节点方案。

`utils/context.py` 是每进程全局隐式参数：`is_prefill`、`cu_seqlens_q/k`、`max_seqlen_q/k`、`slot_mapping`、`context_lens`、`block_tables`。`prepare_*` 设置，Attention/ParallelLMHead 读取，run 后 reset；因此不是线程安全/可重入 API。prefill 用 FlashAttention varlen，decode 用 `flash_attn_with_kvcache`，Triton kernel 按 `slot_mapping` 写分页 KV。

### 5. 调度、性能与明确限制
Scheduler 每步二选一：优先 prefill（仅队首序列允许 chunked），否则每序列一 token decode；显存不足会抢占、释放并重 prefill。BlockManager 以 xxhash 链式哈希完整块并校验 token，支持跨请求前缀复用。性能机制包括分页 KV/前缀缓存、FlashAttention、Triton 写缓存、RoPE 与 sampler 的 `torch.compile`、decode CUDA Graph、TP、pinned-memory 异步 H2D。限制：无 serving/API server、流式、贪心、任意模型、CPU、多节点、量化/LoRA/投机解码；模型类虽硬编码 Qwen3，但有官方 Qwen2 兼容分支，不能外推至其他架构。

README 唯一官方数字：**RTX 4070 Laptop 8GB、Qwen3-0.6B、256 请求、输入/输出各随机 100–1024 tokens**，两者均输出 133,966 tokens：vLLM `98.37s / 1361.84 tok/s`，Nano-vLLM `93.41s / 1434.13 tok/s`。[bench.py](https://github.com/GeeeekExplorer/nano-vllm/blob/main/bench.py) 使用随机 token id、`temperature=.6`、`ignore_eos=True`、CUDA Graph，预热不计时，吞吐仅为 `Σmax_tokens/耗时`。未提供 vLLM/CUDA/驱动版本，且数字发表于 2025-06，不能视为当前 main 的复测或可泛化结论。

### 6. 端到端调用图
`LLM(...)` → `LLMEngine.__init__/Config` → 各 rank `ModelRunner`（建模→loader→warmup→KV→graphs）→ tokenizer/Scheduler；  
`generate` → `add_request(encode|ids)` → `Sequence/waiting` → 循环 `step` → `schedule(prefill/chunk 或 decode)` → `ModelRunner.call(&quot;run&quot;)`/SHM 广播 → `prepare_* + set_context` → Qwen layers/Attention 写读 KV → LMHead 取各序列末位 logits → rank0 `Sampler` → `postprocess(append/hash blocks/EOS或max_tokens)` → 下一 decode 使用 `last_token` → 全部完成排序 → `tokenizer.decode` → 上述 dict 列表。

### 7. 与最初约 1200 行版的差异
以首个写明 “under 1,200 lines”的 `135d1b3`（2025-06-13，v0.1.0）为基线：初版无实际 TP、无 chunked prefill，batch token 默认 32768、CUDA Graph 上限 256、允许 temperature=0 greedy；当前依次加入 TP/spawn/SHM、warmup 显存核算、Graph 上限 512、0-based decode position 修复、编译采样并禁止 greedy、Qwen2 兼容、chunked prefill 及缓存修复，Python 下限升至 3.10，依赖由 `nvidia-ml-py` 转为 `xxhash`。`llm.py` 门面、导出结构、loader/context 基本设计未变，主要是 dataclass `slots=True` 与外围重构；README 的“约 1200 行”只是近似描述，不能用来认定代码仍与初版相同。[初版](https://github.com/GeeeekExplorer/nano-vllm/tree/135d1b38a2cdefd041ef7d3f86bc50875247b383) · [chunked-prefill 提交](https://github.com/GeeeekExplorer/nano-vllm/commit/8d63a98c03805e54e9a422fd83fff7a4780c17dc)</result>
</agent-message>

## 第 5 轮 · 提问 · 2026-12-21 12:17:35

乱码了

### 回答 · kimi-k3.1-pro · 2026-12-21 12:17:35 → 2026-12-21 12:18:00 · aborted

## 第 6 轮 · 提问 · 2026-12-21 12:18:22

后面有些乱码 然后你为啥不画图 图文并茂 你就这点本事？

### 回答 · kimi-k3.1-pro · 2026-12-21 12:18:22 → 2026-12-21 12:24:43

你说得对，是我没处理好：后半段的公式和符号可能出现显示异常，而且只有一张总图，确实不符合你要的“详细源码图解”。

我现在重做：**不用复杂公式，统一用纯中文、代码字段和多张结构图**；每张图只讲一个机制，图后紧跟源码走读。

# 重制版：Nano-vLLM 多图源码解读

## 1. 先看整个引擎怎样转起来

核心就是不断重复：**调度一批序列，执行一次模型，提交生成结果**。

对应源码就是 `llm_engine.py` 中的 `step()`：

```python
seqs, is_prefill = scheduler.schedule()
token_ids = model_runner.call("run", seqs, is_prefill)
scheduler.postprocess(seqs, token_ids, is_prefill)
```

这里最重要的设计是：

- `Scheduler` 不执行模型，只决定“算什么”；
- `ModelRunner` 不管理请求生命周期，只负责“怎么算”；
- `postprocess` 把 GPU 结果写回 Sequence；
- 每一步要么是 Prefill，要么是 Decode，不混在同一次前向中。

---

## 2. Prefill 和 Decode 到底差在哪里

很多源码细节看不懂，都是因为这两个阶段的输入、KV 写入和输出时机没有分清。

用一个不含数学符号的时间线表示：

| 阶段 | 模型输入 | 本步写入的 KV | 本步输出 |
|---|---|---|---|
| Prefill | 原始 Prompt | Prompt 对应的 KV | 第一个生成 token |
| 第一次 Decode | 第一个生成 token | 第一个生成 token 的 KV | 第二个生成 token |
| 第二次 Decode | 第二个生成 token | 第二个生成 token 的 KV | 第三个生成 token |

所以，Prefill 刚结束时会出现：

```text
token_ids 已经追加了第一个生成 token
num_cached_tokens 仍然只覆盖原始 Prompt
```

到下一步 Decode，第一个生成 token 才被送入模型并写入 KV。

Prefill 还有一个细节：`ParallelLMHead` 会根据 `cu_seqlens_q` 找出每条序列本段的最后一个位置，只对这些位置计算 logits。Chunked Prefill 的中间块也会做一次采样，但 `postprocess` 发现 Prompt 尚未处理完，就会丢弃这个采样结果。

---

## 3. Scheduler 怎样组织多个请求

下面继续使用之前的例子：

```text
max_num_batched_tokens = 600

请求 A：Prompt 长度 1000
请求 B：Prompt 长度 200
请求 C：第三步之后才到达
```

这张图还说明了三件事：

1. **第一步**：A 只处理 600 个 token，仍留在 `waiting`；
2. **第二步**：A 处理剩余 400，B 使用剩余预算 200，二者在同一个 Prefill Batch；
3. **第四步**：新请求 C 到达后，Prefill 优先，A/B 的 Decode 暂停一步。

所谓 Continuous Batching，就是每一步都重新组织当前批次，而不是让所有请求一起开始、一起结束。

如果 Decode 需要新 KV Block，但免费块不足，当前实现会抢占运行队列尾部的请求：

```text
保留 token_ids
释放 block_table 和 KV Block
状态改回 WAITING
之后重新 Prefill
```

所以它采用的是“重计算恢复”，不是把 KV 换出到 CPU。

---

## 4. Paged KV Cache：逻辑连续，物理不连续

`Sequence.block_table` 就是逻辑块到物理块的映射表。

默认 `block_size = 256` 时，位置 `t` 的地址计算就是：

```python
logical_index = t // 256
offset = t % 256
physical_id = seq.block_table[logical_index]
slot = physical_id * 256 + offset
```

例如 `t = 300`：

```text
logical_index = 1
offset = 44
physical_id = block_table[1] = 2
slot = 2 * 256 + 44 = 556
```

模型刚算出的 K/V，通过 `slot_mapping` 写给 Triton Kernel；历史 K/V 则通过 `block_tables` 交给 FlashAttention 读取。

KV Cache 的整体形状是：

```text
[2, 层数, 物理块数, block_size, 当前rank的KV头数, head_dim]
```

其中最前面的 `2` 分别表示 K 和 V。每个 Attention 层只拿到自己那一层的 K Cache 和 V Cache 视图。

---

## 5. Prefix Cache：两个请求怎样共享前缀

前缀缓存不是按“字符串是否相似”判断，而是按**完整 Block 的 token 内容和前序哈希**判断。

这里对应 `block_manager.py` 的几个关键动作：

```text
compute_hash
    根据完整块的 token 内容和前一块哈希计算链式哈希

can_allocate
    查找连续命中的前缀块，同时检查免费块是否足够

allocate
    命中块增加 ref_count，未命中块分配新的物理块

hash_blocks
    新计算内容形成完整块后，登记哈希和 token_ids

deallocate
    减少 ref_count，降到零后放回免费队列
```

还有两个容易忽略的设计：

- 哈希命中后还会比较原始 `token_ids`，防止哈希碰撞导致错误复用；
- `can_allocate` 只检查到最后一个逻辑块之前，最后一块保留重算，从而获得最后位置的 logits。

---

## 6. Prefill 输入怎样拼成一个 Batch

Nano-vLLM 不把不同长度的序列补成同样长度，而是把真正要计算的 token 展平拼接。

上图中的数字是这样来的：

```text
A 本轮 Query 长度 = 128
A 可见 Key 长度   = 256 + 128 = 384

B 本轮 Query 长度 = 100
B 可见 Key 长度   = 100
```

因此：

```text
Query 总数 = 128 + 100 = 228
Key 总数   = 384 + 100 = 484
```

因为 Key 总数大于 Query 总数，说明存在历史 KV，需要传入 `block_tables`。

`prepare_prefill()` 同时构造：

- `input_ids`：本轮真正计算的 token；
- `positions`：各 token 的原始位置；
- `cu_seqlens_q`：每条序列在 Query 拼接张量中的边界；
- `cu_seqlens_k`：每条序列的上下文边界；
- `slot_mapping`：新 K/V 写入哪个物理槽位；
- `block_tables`：需要历史 KV 时提供物理块映射。

---

## 7. Qwen3 每层到底执行什么

对应 `models/qwen3.py`，一层 DecoderLayer 可以拆成下面几步：

1. **输入 RMSNorm**：先归一化，再进入 Attention；
2. **QKV Projection**：一次矩阵乘法得到 Q、K、V，然后拆分；
3. **Q/K Norm**：没有 QKV bias 时，对 Q、K 按 Head 做 RMSNorm；
4. **RoPE**：根据 `positions` 给 Q、K 加旋转位置信息；
5. **Attention**：写入当前 K/V，再读取可见历史计算注意力；
6. **O Projection**：把多头结果映射回隐藏维；
7. **Post Attention RMSNorm**：同时完成残差累加和归一化；
8. **MLP**：计算 `SiLU(gate) * up`，再经过 `down_proj`；
9. **返回 hidden_states 和 residual**：把残差加法融合进下一次 RMSNorm。

最后的 Sampler 看起来是：

```python
probs = softmax(logits / temperature)
token = argmax(probs / exponential_random)
```

它不是随便写的随机 trick，而是 Gumbel-Max 采样的一种实现，等价于按 `probs` 做类别采样。

---

## 8. 多卡 Tensor Parallelism 怎样切模型

核心不是把不同层放到不同卡，而是让每张卡计算同一层的一部分，再同步结果。

不同线性层的切分方式如下：

| 模块 | 切分方式 | 通信 |
|---|---|---|
| `qkv_proj` | 按输出 Head 和输出通道切分 | 本地计算 |
| `gate_up_proj` | 按中间维输出切分 | 本地计算 |
| `o_proj` | 按输入通道切分 | AllReduce |
| `down_proj` | 按输入通道切分 | AllReduce |
| Embedding | 按词表范围切分 | 掩码后 AllReduce |
| LM Head | 按词表切分 logits | Gather 到 rank 0 |

权重加载器同时负责融合和切分：

```text
q_proj、k_proj、v_proj
    合并进 qkv_proj

gate_proj、up_proj
    合并进 gate_up_proj
```

多卡进程之间，rank 0 通过共享内存广播 `run` 命令和精简后的 Sequence；真正的模型分片同步由 NCCL 完成。Decode 时只向 worker 发送 `last_token`，不会反复发送完整历史。

---

## 9. Decode CUDA Graph 怎样执行

CUDA Graph 的关键不是“重新计算一套模型”，而是把固定形状的模型执行过程提前录制，后续重复播放。

初始化时，`capture_cudagraph()` 会准备固定地址的输入和输出缓冲区，并捕获这些 Decode batch：

```text
1、2、4、8、16、32、48……
```

真实 batch 不等于图大小，就选择能容纳它的最小图。例如 batch 为 5，就选择 batch 8 的图，多余三个位置作为无效输入：

- `slot_mapping` 填 `-1`，避免写 KV；
- `context_lens` 清零；
- 最终只读取前五个真实输出。

它只图化 Transformer 主体，LM Head 和 Sampler 仍在图外执行。

Prefill 不使用这套图，因为 Prefill 的序列数、token 数、上下文长度和 Chunk 形状变化太大。`enforce_eager=True` 只是关闭 CUDA Graph，RMSNorm、RoPE、SiLU、Sampler 上的 `torch.compile` 仍然存在。

---

# 九张图和源码文件的对应关系

| 图 | 重点源码 |
|---|---|
| 主执行循环 | `engine/llm_engine.py` |
| Prefill 与 Decode | `engine/model_runner.py`、`layers/embed_head.py` |
| 连续批处理时间线 | `engine/scheduler.py` |
| 分页 KV 地址映射 | `engine/block_manager.py`、`layers/attention.py` |
| Prefix Cache | `engine/block_manager.py` |
| Prefill 输入拼接 | `engine/model_runner.py`、`utils/context.py` |
| Qwen3 前向路径 | `models/qwen3.py` |
| Tensor Parallelism | `layers/linear.py`、`layers/embed_head.py`、`utils/loader.py` |
| CUDA Graph | `engine/model_runner.py` |

把整条主线压缩成一段源码化描述，就是：

```text
LLM.generate
    创建 Sequence 并放入 waiting

Scheduler.schedule
    优先组织 Prefill
    没有 Prefill 时组织 Decode
    必要时进行 Chunk 或 Preempt

BlockManager
    查找可复用前缀
    分配和释放物理 Block
    维护 block_table、哈希和引用计数

ModelRunner
    准备 input_ids 和 positions
    准备 slot_mapping 和 block_tables
    设置本轮 Context

Qwen3 + Attention
    逐层计算隐藏状态
    写入当前 K/V
    通过 FlashAttention 读取历史 K/V

LM Head + Sampler
    取需要的最后位置
    计算 logits
    采样新 token

Scheduler.postprocess
    注册新的完整前缀块
    推进 num_cached_tokens
    将 token 加入 token_ids
    检查 EOS 和 max_tokens

所有请求完成
    按提交顺序解码并返回 text 与 token_ids
```

这版已经去掉了复杂数学排版，并把核心机制拆成了九张图。如果你那边仍有某一处乱码，直接截那一小块给我，我会按具体渲染问题修复，不再让你整篇重读。

本轮生成的交互图：

- [nano_vllm_main_loop_redrawn](widgets/02_nano_vllm_main_loop_redrawn.html)
- [nano_vllm_prefill_decode_redrawn](widgets/03_nano_vllm_prefill_decode_redrawn.html)
- [nano_vllm_scheduler_timeline](widgets/04_nano_vllm_scheduler_timeline.html)
- [nano_vllm_paged_kv_mapping](widgets/05_nano_vllm_paged_kv_mapping.html)
- [nano_vllm_prefix_cache_sharing](widgets/06_nano_vllm_prefix_cache_sharing.html)
- [nano_vllm_prefill_token_packing](widgets/07_nano_vllm_prefill_token_packing.html)
- [nano_vllm_qwen3_forward_path](widgets/08_nano_vllm_qwen3_forward_path.html)
- [nano_vllm_tensor_parallel_flow](widgets/09_nano_vllm_tensor_parallel_flow.html)
- [nano_vllm_cuda_graph_replay](widgets/10_nano_vllm_cuda_graph_replay.html)

## 第 7 轮 · 提问 · 2026-12-23 08:17:56

def generate_samples(prompts, model, max_length, max_new_tokens, n_samples_per_prompt, micro_rollout_batch_size):
    samples_list = []
    model.eval()
    all_prompts = sum([[prompt]*n_samples_per_prompt for prompt in prompts], [])
    for i in range(0, len(all_prompts), micro_rollout_batch_size):
        prompts = all_prompts[i:i+micro_rollout_batch_size]
        inputs = actor_tokenizer(prompts, padding='max_length', max_length=max_length, truncation=True, return_tensors='pt')
        input_ids = inputs['input_ids']
        seqs = model.generate(**inputs.to(device), 
                            max_new_tokens = max_new_tokens, 
                            eos_token_id = eos_token_id, 
                            pad_token_id = pad_token_id)
        if seqs.size(1) >= max_new_tokens + max_length:
            seqs = seqs[:, :max_new_tokens + max_length]
        else:
            seqs = torch.cat([seqs, torch.full((seqs.size(0), max_new_tokens + max_length - seqs.size(1)), fill_value=pad_token_id, device=seqs.device)], dim=1)
            
        attention_mask = (seqs.ne(pad_token_id)).to(dtype=torch.long)
        ans = seqs[:, input_ids.size(1):]
        action_mask = ans.ne(pad_token_id).to(dtype=torch.long)
       

        samples = Samples(
            seqs=seqs,
            attention_mask=attention_mask,
            action_mask=action_mask,
            num_actions=action_mask.size(1),
            packed_seq_lens=None,
            response_length=action_mask.float().sum(dim=-1),
            total_length=attention_mask.float().sum(dim=-1),
        )
        samples_list.append(samples)

    return samples_list 下面是完整代码from transformers import AutoModelForCausalLM, AutoModel, AutoModelForSequenceClassification, AutoTokenizer
from dataclasses import dataclass
from pathlib import Path
from typing import Optional, Union, Tuple
import random
import torch
import torch.nn.functional as F
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from torch.utils.tensorboard import SummaryWriter

# 构建dataset
class PromptDataset(Dataset):
    def __init__(self, prompts, tokenizer, apply_chat_template=False):
        self.prompts = prompts
        self.tokenizer = tokenizer
        
        self.final_prompts = []
        
        for prompt in prompts:
            if apply_chat_template:
                content = [{"role": "user", "content": prompt}]
                prompt = self.tokenizer.apply_chat_template(content, tokenize=False, add_generation_prompt=True)
            else:
                prompt = self.tokenizer.bos_token + prompt
                
            self.final_prompts.append(prompt)
        
        
    def __len__(self):
        return len(self.prompts)
    
    def __getitem__(self, index):
        return self.final_prompts[index]

# 价值（评论家）模型，用于预测每一步（生成token）的动作产生的收益，使用演员模型进行初始化，并外加一个回归头，输出shape为：(batch_size, seq_len， 1)
class Critic(nn.Module):
    def __init__(self, base_model):
        super().__init__()
        self.base_model = base_model
        self.base_model.eval()
        self.value_head = nn.Linear(base_model.config.hidden_size, 1)
        
    def forward(self, input_ids, attention_mask, num_actions):
        
        
        hidden_state = self.base_model(input_ids, attention_mask=attention_mask).last_hidden_state
        value_model_output = self.value_head(hidden_state.to(self.value_head.weight.dtype))
        values = value_model_output.squeeze(-1)[:, :-1][:, -num_actions:]
        return values



def compute_policy_loss(log_probs, old_log_probs, advantages, action_mask=None, clip_eps=0.2):
    ratio = (log_probs - old_log_probs).exp()
    surr1 = ratio * advantages
    surr2 = ratio.clamp(1.0 - clip_eps, 1.0 + clip_eps) * advantages
    loss = -torch.min(surr1, surr2)
    if action_mask is None:
        return loss.mean(-1).mean()
    return ((loss * action_mask).sum(-1) / action_mask.sum(-1)).mean()


def compute_value_loss(values, old_values, returns, action_mask=None, clip_eps: float = None):
    if clip_eps is not None:
        values_clipped = old_values + (values - old_values).clamp(-clip_eps, clip_eps)
        surr1 = (values_clipped - returns) ** 2
        surr2 = (values - returns) ** 2
        loss = torch.max(surr1, surr2)
    else:
        loss = (values - returns) ** 2
        
    if action_mask is None:
        return loss.mean(-1).mean()
    return ((loss * action_mask).sum(-1) / action_mask.sum(-1)).mean()


class ExperienceBuffer:
    def __init__(self, limit):
        self.limit = limit
        self.buffer = []
    
    def append(self, experiences):
        batch = [{} for _ in range(len(experiences))]
        keys = (
        "seqs",
        "action_log_probs",
        "values",
        "returns",
        "advantages",
        "attention_mask",
        "action_mask",
        "num_actions"
    )
        for key in keys:
            for i, experience in enumerate(experiences):
                value = getattr(experience, key)
                batch[i][key] = value
          
        self.buffer.extend(batch)
        if len(self.buffer) >= self.limit:
            self.buffer = self.buffer[len(self.buffer)-self.limit:]
        
    def get_batches(self, batch_size):
        return random.sample(self.buffer, batch_size)
    
    def clear(self):
        self.buffer = []
        
    def __len__(self):
        return len(self.buffer)
    
    def __getitem__(self, index):
        return self.buffer[index]
    

@dataclass
class Samples:
    seqs: torch.Tensor
    attention_mask: Optional[torch.LongTensor]
    action_mask: Optional[torch.BoolTensor]
    num_actions: Union[int, torch.Tensor]
    packed_seq_lens: Optional[torch.Tensor]
    response_length: torch.Tensor
    total_length: torch.Tensor

@dataclass
class Experience:

    seqs: torch.Tensor
    action_log_probs: torch.Tensor
    values: torch.Tensor
    returns: Optional[torch.Tensor]
    advantages: Optional[torch.Tensor]
    attention_mask: Optional[torch.LongTensor]
    action_mask: Optional[torch.BoolTensor]
    reward: torch.Tensor
    response_length: torch.Tensor
    total_length: torch.Tensor
    num_actions: Union[int, torch.Tensor]
    kl: Optional[torch.Tensor] = None

def compute_approx_kl(
    log_probs: torch.Tensor,
    ref_log_probs: torch.Tensor,
    action_mask: Optional[torch.Tensor] = None,
):

    log_ratio = log_probs.float() - ref_log_probs.float()
    if action_mask is not None:
        log_ratio = log_ratio * action_mask

    return log_ratio

# A(t) = R(t) + gam*V(t+1) - V(t)
# gae:A(t) = R(t) + gam*V(t+1) - V(t) + gam*lam*A(t+1)
# 最后一个时刻的未来优势和未来收益为0：A(T+1) = 0, V(T+1) = 0,  则A(T) = R(T) - V(T), 得出A(T)
# A(T-1) = R(T-1) + gam*V(T) - V(T-1) + gam*lam*A(T) 知道A(T)可计算A(T-1) 依次类推
# returns(t) = A(t) + V(t) = = R(t) + gam * (V(t+1) + lam * A(t+1))
def get_advantages_and_returns(
        values: torch.Tensor,
        rewards: torch.Tensor,
        action_mask: torch.Tensor,
        gamma: float,
        lambd: float):
    
    lastgaelam = 0
    advantages_reversed = []
    response_length = rewards.size(1)
    
    if action_mask is not None:
        values = action_mask * values
        rewards = action_mask * rewards

    for t in reversed(range(response_length)):
        nextvalues = values[:, t + 1] if t < response_length - 1 else 0.0
        delta = rewards[:, t] + gamma * nextvalues - values[:, t]
        lastgaelam = delta + gamma * lambd * lastgaelam
        advantages_reversed.append(lastgaelam)
    advantages = torch.stack(advantages_reversed[::-1], dim=1)
    returns = advantages + values
    return advantages.detach(), returns

def generate_samples(prompts, model, max_length, max_new_tokens, n_samples_per_prompt, micro_rollout_batch_size):
    samples_list = []
    model.eval()
    all_prompts = sum([[prompt]*n_samples_per_prompt for prompt in prompts], [])
    for i in range(0, len(all_prompts), micro_rollout_batch_size):
        prompts = all_prompts[i:i+micro_rollout_batch_size]
        inputs = actor_tokenizer(prompts, padding='max_length', max_length=max_length, truncation=True, return_tensors='pt')
        input_ids = inputs['input_ids']
        seqs = model.generate(**inputs.to(device), 
                            max_new_tokens = max_new_tokens, 
                            eos_token_id = eos_token_id, 
                            pad_token_id = pad_token_id)
        if seqs.size(1) >= max_new_tokens + max_length:
            seqs = seqs[:, :max_new_tokens + max_length]
        else:
            seqs = torch.cat([seqs, torch.full((seqs.size(0), max_new_tokens + max_length - seqs.size(1)), fill_value=pad_token_id, device=seqs.device)], dim=1)
            
        attention_mask = (seqs.ne(pad_token_id)).to(dtype=torch.long)
        ans = seqs[:, input_ids.size(1):]
        action_mask = ans.ne(pad_token_id).to(dtype=torch.long)
       

        samples = Samples(
            seqs=seqs,
            attention_mask=attention_mask,
            action_mask=action_mask,
            num_actions=action_mask.size(1),
            packed_seq_lens=None,
            response_length=action_mask.float().sum(dim=-1),
            total_length=attention_mask.float().sum(dim=-1),
        )
        samples_list.append(samples)

    return samples_list


def compute_rewards(kl, r, action_mask, kl_ctl, clip_reward_value):

        kl_divergence_estimate = -kl_ctl * kl
        rewards = kl_divergence_estimate

        ends = action_mask.sum(1)
        
        if not isinstance(clip_reward_value, torch.Tensor):
            clip_reward_value = torch.tensor(clip_reward_value).to(r.device)
    
        reward_clip = torch.clamp(r, -clip_reward_value,
                                  clip_reward_value)
        batch_size = r.size(0)
        for j in range(batch_size):
            rewards[j, :ends[j]][-1] += reward_clip[j, 0]

        return rewards

def generate_experiences(samples_list):

    actor_model.eval()
    ref_model.eval()
    reward_model.eval()
    critic_model.eval()

    experiences = []
    
    for samples in samples_list:
        seqs = samples.seqs
        attention_mask = samples.attention_mask
        action_mask = samples.action_mask
        num_actions = samples.num_actions
        with torch.no_grad():
            # 计算策略模型输出token的概率
            output = actor_model(seqs, attention_mask=attention_mask)
            logits = output.logits
            log_probs = F.log_softmax(logits[:, :-1, :], dim=-1)
            log_probs_labels = log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            action_log_probs = log_probs_labels.squeeze(-1)[:, -num_actions:]
            #计算参考模型输出token的概率
            ref_output = ref_model(seqs, attention_mask=attention_mask)
            ref_logits = ref_output.logits
            ref_log_probs = F.log_softmax(ref_logits[:, :-1, :], dim=-1)
            ref_log_probs_labels = ref_log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            ref_action_log_probs = ref_log_probs_labels.squeeze(-1)[:, -num_actions:]
            # 计算价值
            value = critic_model.forward(seqs, attention_mask, num_actions).to(device)
            # 转换成文本
            seq_texts = actor_tokenizer.batch_decode(seqs, skip_special_tokens=True)
            # 计算奖励模型的奖励值
            reward_model_inputs = reward_tokenizer(seq_texts, return_tensors="pt", padding=True)
            r = reward_model(**reward_model_inputs.to(device)).logits # 奖励模型的输出，相当于生成最后一个token的奖励（结果奖励模型）
            # 计算kl散度
            kl = compute_approx_kl(
                    action_log_probs,
                    ref_action_log_probs,
                    action_mask=action_mask).to(device)
            # 计算实际奖励
            rewards = compute_rewards(kl, r, action_mask, kl_ctl=0.1, clip_reward_value=0.2)
            # 计算优势和回报
            advantages, returns = get_advantages_and_returns(value, rewards, action_mask, gamma=0.1, lambd=0.2)
        # actor_model.train()
        # critic_model.train()

        experiences.append(Experience(seqs,
                    action_log_probs.detach(),
                    value.detach(),
                    returns.detach(),
                    advantages.detach(),
                    attention_mask,
                    action_mask,
                    r.detach(),
                    samples.response_length,
                    samples.total_length,
                    num_actions,
                    kl.detach(),
        ))

    return experiences

@dataclass
class BufferItem:

    seqs: torch.Tensor
    action_log_probs: torch.Tensor
    values: torch.Tensor
    returns: torch.Tensor
    advantages: torch.Tensor
    attention_mask: torch.Tensor
    action_mask: torch.Tensor
    num_actions: Union[int, torch.Tensor]

def collate_fn(batch):

    seqs = []
    action_log_probs = []
    values = []
    returns = []
    advantages = []
    attention_mask = []
    action_mask = []
    
    for x in batch:
        seqs.append(x['seqs'])
        action_log_probs.append(x['action_log_probs'])
        values.append(x['values'])
        returns.append(x['returns'])
        advantages.append(x['advantages'])
        attention_mask.append(x['attention_mask'])
        action_mask.append(x['action_mask'])

    seqs = torch.cat(seqs, dim=0)
    action_log_probs = torch.cat(action_log_probs, dim=0)
    values = torch.cat(values, dim=0)
    returns = torch.cat(returns, dim=0)
    advantages = torch.cat(advantages, dim=0)
    attention_mask = torch.cat(attention_mask, dim=0)
    action_mask = torch.cat(action_mask, dim=0)
    
    return BufferItem(seqs, action_log_probs, values, returns, advantages, attention_mask, action_mask, action_mask.size(1))
    
def train_step(experience, steps):
    
    actor_model.train()
    optimizer_actor.zero_grad()

    
    sequences = experience.seqs
    old_action_log_probs = experience.action_log_probs
    advantages = experience.advantages
    num_actions = experience.num_actions
    attention_mask = experience.attention_mask
    action_mask = experience.action_mask
    old_values = experience.values
    returns = experience.returns
    
    logits = actor_model(
            sequences,
            attention_mask=attention_mask).logits
    
    log_probs = F.log_softmax(logits[:, :-1, :], dim=-1)
    log_probs_labels = log_probs.gather(dim=-1, index=sequences[:, 1:].unsqueeze(-1))
    action_log_probs = log_probs_labels.squeeze(-1)[:, -num_actions:]
  

    
    policy_loss = compute_policy_loss(action_log_probs, old_action_log_probs, advantages,action_mask=action_mask)
    policy_loss.backward()
    optimizer_actor.step()  
    writer.add_scalar("policy_loss", policy_loss.item(), steps)
    
    critic_model.train()
    optimizer_critic.zero_grad()
    values = critic_model.forward(sequences, attention_mask, num_actions)
    value_loss = compute_value_loss(values, old_values, returns, action_mask)
    value_loss.backward()
    optimizer_critic.step()
    writer.add_scalar("value_loss", value_loss.item(), steps)
    print(f"step: {steps}  policy_loss: {policy_loss.item():.4f}  value_loss: {value_loss.item():.4f}")
    

def train():
    # 初始化经验池
    buffer = ExperienceBuffer(limit=100)
    steps = 0
    for episode in range(episodes):
        for rand_prompts in prompts_dataloader:
            # 生成样本（获取模型推理结果）
            samples = generate_samples(rand_prompts, actor_model, max_length, max_new_tokens, n_samples_per_prompt, micro_rollout_batch_size)
            # 生成经验（获取优势、奖励、回报等）
            experiences = generate_experiences(samples)
            buffer.append(experiences)
            dataloader = DataLoader(buffer, batch_size=micro_train_batch_size, shuffle=True, collate_fn=collate_fn)
            torch.cuda.empty_cache()
            for epoch in range(max_epochs):
                for experience in dataloader:
                    train_step(experience, steps)
                    steps += 1
            
            buffer.clear()
        
            torch.cuda.empty_cache()
            

if __name__ == "__main__":
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    # 一共迭代多少轮
    episodes = 3
    # 生成一次经验，训练的轮数
    max_epochs = 5
    # 一次从提示词数据集中取多少条数据用于生成经验
    rollout_batch_size = 8
    # 一次取多少条数据生成经验（生成经验需要多个模型推理，对显存要求高）
    micro_rollout_batch_size = 2
    # 一个提示词生成多少个样本
    n_samples_per_prompt = 2
    # 生成的最大长度，相当于最大动作数，数值越大，模型探索的可能性越多
    max_new_tokens = 50
    # 最大长度
    max_length = 256
    # 实际训练的batch_size大小，一次取多少条数据用于更新参数
    micro_train_batch_size = 2
    # TensorFlow 2.18 在 Windows 中文路径下创建 TensorBoard 目录会失败
    log_dir = Path.home() / '.tensorboard' / 'ppo_from_scratch'
    log_dir.mkdir(parents=True, exist_ok=True)
    writer = SummaryWriter(str(log_dir))
    # 策略模型
    actor_model = AutoModelForCausalLM.from_pretrained('Qwen/Qwen2.5-0.5B-Instruct').to(device)
    # 参考模型
    ref_model = AutoModelForCausalLM.from_pretrained('Qwen/Qwen2.5-0.5B-Instruct').to(device)
    # 奖励模型
    reward_model = AutoModelForSequenceClassification.from_pretrained(
        'OpenAssistant/reward-model-deberta-v3-large-v2', use_safetensors=True
    ).to(device)
    actor_tokenizer = AutoTokenizer.from_pretrained('Qwen/Qwen2.5-0.5B-Instruct')
    reward_tokenizer = AutoTokenizer.from_pretrained('OpenAssistant/reward-model-deberta-v3-large-v2')
    # 价值模型
    critic_model = Critic(actor_model.base_model).to(device)
    
    # 初始化优化器
    optimizer_actor = torch.optim.Adam(actor_model.parameters(), lr=0.00005)
    optimizer_critic = torch.optim.Adam(critic_model.parameters(), lr=0.00005)
    
    # 填充方式为左填充
    actor_tokenizer.padding_side = 'left'
    eos_token_id = actor_tokenizer.eos_token_id
    pad_token_id = actor_tokenizer.pad_token_id
    prompt_list = [
        '请问1+1等于多少？',
        'PowerShell，如何知道BIOS中的虚拟化是否已禁用',
        '为什么人们喜欢在水族馆里游泳，而不是在游泳池里？',
        '你是一位营销专家。为Instagram reels写30个带有营销技巧的脚本。',
        '你是一位营销专家。为Instagram reels写30个带有营销技巧的脚本。',
        '你是一位营销专家。为Instagram reels写30个带有营销技巧的脚本。',
        '为什么所有的镜子都是矩形的？',
        '我们在受感染的植物根部可以找到哪一种，臭氧还是金子？'
    ]
    prompts_dataset = PromptDataset(prompt_list, actor_tokenizer, apply_chat_template=True)
    prompts_dataloader = DataLoader(prompts_dataset, batch_size=rollout_batch_size, shuffle=True)
   
    train()
    

参考https://liu567may.github.io/How-Agentic-Companion/visualizations/chapter01/demo/ 这个 做generate_sample动图

### 回答 · kimi-k3.1-pro · 2026-12-23 08:17:56 → 2026-12-23 08:22:43

我先看一下参考页面的动画形式，再把你这段 `generate_samples` 拆成“提示词复制、微批分片、左侧填充、逐 token 生成、定长补齐、掩码构造、Samples 封装”几个可播放阶段。动画会对应你这份 PPO 代码，而不是画成通用的文本生成示意图。

我按参考页面的形式做成：**左侧动态执行区 + 右侧源码同步高亮 + 播放、暂停、单步和速度控制**。

为了能看清 token，动画将参数缩小为 `max_length=6`、`max_new_tokens=4`，但流程与你的代码一致；同时特意选择了“两个样本都提前遇到 EOS”的情况，这样可以演示你代码里的 **右侧补 PAD 分支**。

动画里展示的是你这段函数最关键的执行路径，尤其是 **提前 EOS、批量补齐和掩码构造**。

## 对应你的真实参数，张量尺寸如下

你的配置是：

```text
rollout_batch_size = 8
n_samples_per_prompt = 2
micro_rollout_batch_size = 2
max_length = 256
max_new_tokens = 50
```

因此一次 `generate_samples`：

| 阶段 | 结果 |
|---|---|
| 原始 Prompt | 8 条 |
| 复制后的 `all_prompts` | 16 条 |
| 微批数量 | 8 个 |
| 每个微批序列数 | 2 |
| 最终 `seqs` | `[2, 306]` |
| `attention_mask` | `[2, 306]` |
| `ans` | `[2, 50]` |
| `action_mask` | `[2, 50]` |
| `num_actions` | 固定为 `50` |
| `response_length` | `[2]`，每项最大为 50 |
| `total_length` | `[2]`，每项最大为 306 |
| 最终 `samples_list` | 包含 8 个 `Samples` |

其中：

```text
306 = max_length + max_new_tokens
    = 256 + 50
```

## 动画重点表现的三个细节

### 1. 为什么可以固定从第 256 列切回答

你设置了：

```python
actor_tokenizer.padding_side = 'left'
```

并使用：

```python
padding='max_length'
```

所以无论原始 Prompt 长短，输入都被整理成：

```text
[左侧 PAD][真实 Prompt，末尾对齐到第 256 列]
```

生成结果直接接在后面，因此：

```python
ans = seqs[:, input_ids.size(1):]
```

始终能切出 Prompt 后的回答区域。

### 2. 为什么提前 EOS 后仍然可能有 50 列

如果至少一条序列达到 `max_new_tokens`，`generate` 返回的宽度通常已经是 306，代码进入：

```python
seqs = seqs[:, :306]
```

如果所有序列都提前 EOS，返回宽度小于 306，代码进入 `else`，在右侧补 PAD。

所以 `action_mask.shape[1]` 始终是 50，但每条样本的真实回答长度由：

```python
response_length = action_mask.float().sum(dim=-1)
```

单独记录。

### 3. EOS 会被计入动作长度

动画按你当前 Qwen2.5 的配置，将 EOS 和 PAD 视为不同 token：

```python
action_mask = ans.ne(pad_token_id)
```

因此：

```text
[正常 token, EOS, PAD, PAD]
```

对应的掩码是：

```text
[1, 1, 0, 0]
```

EOS 属于模型实际生成的动作，所以计入 `response_length`；后面的 PAD 只是对齐用，不属于动作。

另外，你复制同一个 Prompt 两次，并不保证得到两个不同回答：当前调用没有显式设置 `do_sample`，是否随机探索取决于模型的 `generation_config`。如果希望 PPO 中同一个 Prompt 的多个 rollout 具有差异性，通常需要明确配置 `do_sample=True` 以及相应的温度等采样参数。

本轮生成的交互图：

- [generate_samples_rollout_animation](widgets/11_generate_samples_rollout_animation.html)

## 第 8 轮 · 提问 · 2026-12-23 08:24:31

输入也说明白

### 回答 · kimi-k3.1-pro · 2026-12-23 08:24:31 → 2026-12-23 08:27:02

对，上一版默认你已经知道 `prompts` 是什么，直接从函数内部开始演了，输入来源确实没讲完整。

现在补上前置过程：**原始字符串怎样经过 `PromptDataset` 和 `DataLoader`，变成 `generate_samples` 的输入；六个显式参数和五个隐式全局输入分别是什么。**

下面把输入再用你的真实代码逐项对应一遍。

## 1. `prompts`：不是原始问题，也不是 Token

最开始的输入是普通字符串：

```python
prompt_list[0] = '请问1+1等于多少？'
```

经过 `PromptDataset`：

```python
content = [
    {"role": "user", "content": prompt}
]

prompt = actor_tokenizer.apply_chat_template(
    content,
    tokenize=False,
    add_generation_prompt=True
)
```

这里发生了两次转换：

```text
普通字符串
    ↓
user 角色的消息字典
    ↓ apply_chat_template
符合 Qwen 聊天格式的完整字符串
```

关键是：

```python
tokenize=False
```

所以 `PromptDataset.final_prompts` 中保存的仍然是**字符串**，不是 token ID。

然后：

```python
prompts_dataloader = DataLoader(
    prompts_dataset,
    batch_size=8,
    shuffle=True
)
```

每次训练迭代得到：

```python
rand_prompts
```

它大致是：

```python
[
    "模板化后的 Prompt 3",
    "模板化后的 Prompt 0",
    "模板化后的 Prompt 6",
    ...
]
```

最终原样传入：

```python
generate_samples(
    rand_prompts,
    actor_model,
    max_length,
    max_new_tokens,
    n_samples_per_prompt,
    micro_rollout_batch_size
)
```

所以函数里的：

```python
prompts
```

具体就是：

```text
类型：list[str]
长度：8
内容：已经应用聊天模板的完整提示字符串
顺序：被 DataLoader 打乱
```

---

## 2. 六个显式参数分别控制什么

| 参数 | 你的真实值 | 准确含义 |
|---|---:|---|
| `prompts` | 8 条字符串 | 本轮 rollout 的模板化 Prompt |
| `model` | `actor_model` | 当前策略模型，负责生成回答 |
| `max_length` | 256 | tokenizer 编码后 Prompt 区域的固定宽度 |
| `max_new_tokens` | 50 | 每条序列最多新生成多少 token |
| `n_samples_per_prompt` | 2 | 每条 Prompt 生成几个 rollout |
| `micro_rollout_batch_size` | 2 | 每次调用 `model.generate` 处理几条序列 |

最容易混淆的是以下三个参数。

### `max_length=256`

它只作用于：

```python
actor_tokenizer(
    prompts,
    padding='max_length',
    max_length=max_length,
    truncation=True
)
```

因此它限制的是**输入 Prompt 区域**，不是最终整个序列长度。

最终序列最大长度是：

```text
256 + 50 = 306
```

### `n_samples_per_prompt=2`

它决定总 rollout 数：

```python
all_prompts = sum(
    [[prompt] * 2 for prompt in prompts],
    []
)
```

得到：

```text
8 条原始 Prompt
× 每条复制 2 次
= 16 条生成请求
```

这里不是调用 HF 的 `num_return_sequences`，而是手动复制 Prompt，再分别生成。

### `micro_rollout_batch_size=2`

它只决定每次前向生成多少条：

```text
16 条请求，每次处理 2 条
一共调用 8 次 model.generate
```

它不会把总样本数变成 2，也不会减少最终经验数量，主要用于控制生成阶段的显存峰值。

---

## 3. 函数还依赖四个重要的外部输入

除了签名中的六个参数，函数还直接读取这些全局变量：

| 外部变量 | 作用 |
|---|---|
| `actor_tokenizer` | 将字符串编码成 `input_ids` 和 `attention_mask` |
| `device` | 指定模型输入和生成结果所在设备 |
| `eos_token_id` | 告诉 `generate` 生成哪个 token 可以结束 |
| `pad_token_id` | 填充序列，同时用于构造掩码 |

其中：

```python
actor_tokenizer.padding_side = 'left'
```

决定了 Prompt 采用左填充：

```text
[PAD, PAD, ..., 真实 Prompt token]
```

这样做是为了让不同长度 Prompt 的最后一个真实 token 都对齐到第 256 列，新生成 token 才能统一接在后面。

---

## 4. 真正传给 `model.generate` 的输入

每次微批有两条字符串：

```python
prompts = [P0, P0]
```

经过 tokenizer 后，核心输入为：

```text
input_ids:
    shape  = [2, 256]
    dtype  = torch.long
    device = cuda

attention_mask:
    shape  = [2, 256]
    dtype  = torch.long
    device = cuda
```

`attention_mask` 用来告诉模型：

- 左侧哪些位置只是 PAD；
- 哪些位置是真实 Prompt。

调用：

```python
model.generate(
    **inputs.to(device),
    max_new_tokens=50,
    eos_token_id=eos_token_id,
    pad_token_id=pad_token_id
)
```

可以展开理解为：

```python
model.generate(
    input_ids=input_ids,
    attention_mask=attention_mask,
    max_new_tokens=50,
    eos_token_id=eos_token_id,
    pad_token_id=pad_token_id
)
```

`model.generate` 原始返回：

```text
seqs.shape = [2, L]
```

其中：

```text
256 < L <= 306
```

随后你的代码通过截断或右侧补 PAD，把它统一为：

```text
seqs.shape = [2, 306]
```

另外，`max_length=256` 同时启用了 `truncation=True`：超长 Prompt 会被截断。截断方向由 `actor_tokenizer.truncation_side` 决定，它和 `padding_side` 是两个独立配置；使用长 Chat Prompt 时，需要确认没有把末尾的 assistant 生成起始标记截掉。

本轮生成的交互图：

- [generate_samples_input_flow](widgets/12_generate_samples_input_flow.html)

## 第 9 轮 · 提问 · 2026-12-23 08:29:43

all_prompts = sum([[prompt]*n_samples_per_prompt for prompt in prompts], [])
 这个是在干什么画动图演示 (一定要贴近真实代码) 一步步debug形式那种

### 回答 · kimi-k3.1-pro · 2026-12-23 08:29:43 → 2026-12-23 08:33:02

可以。这一行最容易看错的地方是：**它不是直接复制成 16 条，也不是先调用 `sum`；Python 会先完整执行列表推导式，得到“8 个长度为 2 的小列表”，然后 `sum(..., [])` 再把这些小列表依次拼接成一个长度为 16 的列表。**

下面按真实求值顺序做成 Debug 动画。`P0` 到 `P7` 分别代表你的 8 条完整模板化 Prompt；`piece`、`nested`、`result` 只是为了观察执行过程添加的调试名称，不是源代码里真实存在的变量。

这一行可以精确拆成两个阶段。

## 第一阶段：列表推导式先完整执行

原代码：

```python
[[prompt] * n_samples_per_prompt for prompt in prompts]
```

注意最外层是方括号，所以它是一个**列表推导式**，不是生成器表达式。

当你的参数为：

```python
n_samples_per_prompt = 2
len(prompts) = 8
```

它先构造出下面这个临时列表：

```python
[
    [P0, P0],
    [P1, P1],
    [P2, P2],
    [P3, P3],
    [P4, P4],
    [P5, P5],
    [P6, P6],
    [P7, P7],
]
```

这里：

- 外层列表有 8 个元素；
- 每个元素又是一个长度为 2 的小列表；
- `P0` 等符号代表完整的 Prompt 字符串；
- 此时还没有调用 `sum`；
- 更没有调用模型生成回答。

## 第二阶段：`sum` 逐个拼接小列表

第二个参数：

```python
[]
```

是 `sum` 的初始值。因此这里的“求和”实际上是列表拼接：

```python
result = []

result = result + [P0, P0]
# [P0, P0]

result = result + [P1, P1]
# [P0, P0, P1, P1]

result = result + [P2, P2]
# [P0, P0, P1, P1, P2, P2]
```

一直执行到：

```python
result = result + [P7, P7]
```

最终返回：

```python
all_prompts = [
    P0, P0,
    P1, P1,
    P2, P2,
    P3, P3,
    P4, P4,
    P5, P5,
    P6, P6,
    P7, P7,
]
```

所以它的作用可以概括为：

```text
每条 Prompt 连续重复两次
再将所有重复结果拍平成一层列表
8 条 Prompt 最终变成 16 条生成请求
```

原始 `prompts` 不会被修改，`all_prompts` 是新生成的列表。

把原代码拆成两行，逻辑会看得更直接：

```python
nested = [
    [prompt] * n_samples_per_prompt
    for prompt in prompts
]

all_prompts = sum(nested, [])
```

而它也只拍平一层列表，不会递归拍平任意深度。第二个参数 `[]` 不能省略，否则默认从数字 `0` 开始，尝试执行 `0 + [P0, P0]` 就会报类型错误。

本轮生成的交互图：

- [all_prompts_sum_list_debug](widgets/13_all_prompts_sum_list_debug.html)

## 第 10 轮 · 提问 · 2026-12-23 08:41:06

我觉得你的讲解很好，然后把这个画动图就行 言简意赅点

## 第一阶段：列表推导式先完整执行

原代码：

```python
[[prompt] * n_samples_per_prompt for prompt in prompts]
```

注意最外层是方括号，所以它是一个**列表推导式**，不是生成器表达式。

当你的参数为：

```python
n_samples_per_prompt = 2
len(prompts) = 8
```

它先构造出下面这个临时列表：

```python
[
    [P0, P0],
    [P1, P1],
    [P2, P2],
    [P3, P3],
    [P4, P4],
    [P5, P5],
    [P6, P6],
    [P7, P7],
]
```

这里：

- 外层列表有 8 个元素；
- 每个元素又是一个长度为 2 的小列表；
- `P0` 等符号代表完整的 Prompt 字符串；
- 此时还没有调用 `sum`；
- 更没有调用模型生成回答。

## 第二阶段：`sum` 逐个拼接小列表

第二个参数：

```python
[]
```

是 `sum` 的初始值。因此这里的“求和”实际上是列表拼接：

```python
result = []

result = result + [P0, P0]
# [P0, P0]

result = result + [P1, P1]
# [P0, P0, P1, P1]

result = result + [P2, P2]
# [P0, P0, P1, P1, P2, P2]
```

一直执行到：

```python
result = result + [P7, P7]
```

最终返回：

```python
all_prompts = [
    P0, P0,
    P1, P1,
    P2, P2,
    P3, P3,
    P4, P4,
    P5, P5,
    P6, P6,
    P7, P7,
]
```

所以它的作用可以概括为：

```text
每条 Prompt 连续重复两次
再将所有重复结果拍平成一层列表
8 条 Prompt 最终变成 16 条生成请求
```

原始 `prompts` 不会被修改，`all_prompts` 是新生成的列表。

把原代码拆成两行，逻辑会看得更直接：

```python
nested = [
    [prompt] * n_samples_per_prompt
    for prompt in prompts
]

all_prompts = sum(nested, [])
```

而它也只拍平一层列表，不会递归拍平任意深度。第二个参数 `[]` 不能省略，否则默认从数字 `0` 开始，尝试执行 `0 + [P0, P0]` 就会报类型错误。

### 回答 · kimi-k3.1-pro · 2026-12-23 08:41:06 → 2026-12-23 08:42:24

好，直接看两阶段动画：

核心就是：**先生成 8 个 `[Pi, Pi]` 小列表，再由 `sum(..., [])` 逐个拼接，最终得到 16 条 Prompt；原列表不变。**

本轮生成的交互图：

- [all_prompts_two_stage_animation](widgets/14_all_prompts_two_stage_animation.html)

## 第 11 轮 · 提问 · 2026-12-23 08:43:02

for i in range(0, len(all_prompts), micro_rollout_batch_size):
        prompts = all_prompts[i:i+micro_rollout_batch_size]
        inputs = actor_tokenizer(prompts, padding='max_length', max_length=max_length, truncation=True, return_tensors='pt')
        input_ids = inputs['input_ids']
        seqs = model.generate(**inputs.to(device), 
                            max_new_tokens = max_new_tokens, 
                            eos_token_id = eos_token_id, 
                            pad_token_id = pad_token_id)
        if seqs.size(1) >= max_new_tokens + max_length:
            seqs = seqs[:, :max_new_tokens + max_length]
        else:
            seqs = torch.cat([seqs, torch.full((seqs.size(0), max_new_tokens + max_length - seqs.size(1)), fill_value=pad_token_id, device=seqs.device)], dim=1)
            
        attention_mask = (seqs.ne(pad_token_id)).to(dtype=torch.long)
        ans = seqs[:, input_ids.size(1):]
        action_mask = ans.ne(pad_token_id).to(dtype=torch.long) 好这个是在干什么逐行画动图

### 回答 · kimi-k3.1-pro · 2026-12-23 08:43:02 → 2026-12-23 08:45:55

按真实参数演示：`all_prompts=16`、微批为 `2`、Prompt 宽度为 `256`、最多新增 `50`。默认走“提前 EOS，需要补 PAD”的 `else` 分支，也可以切换到 `if` 分支。

这段代码的目的就是：**逐微批生成回答，并统一得到 `seqs [2,306]`、`attention_mask [2,306]`、`ans [2,50]` 和 `action_mask [2,50]`。**

本轮生成的交互图：

- [generate_microbatch_line_by_line](widgets/15_generate_microbatch_line_by_line.html)

## 第 12 轮 · 提问 · 2026-12-23 08:51:15

inputs = actor_tokenizer(prompts, padding='max_length', max_length=256, truncation=True, return_tensors='pt')单独画动图演示下这个的过程

### 回答 · kimi-k3.1-pro · 2026-12-23 08:51:15 → 2026-12-23 08:52:43

按你当前代码演示：微批是 `[P0, P0]`，假设每条编码后为 38 个 token；格子仅画前后少量，真实张量宽度仍是 256。

最终得到两个 **`[2,256]`** 的张量：`input_ids` 和 `attention_mask`。此时仍在 CPU，下一行 `inputs.to(device)` 才移动到 GPU。

本轮生成的交互图：

- [actor_tokenizer_padding_animation](widgets/16_actor_tokenizer_padding_animation.html)

## 第 13 轮 · 提问 · 2026-12-23 09:04:35

input_ids = inputs['input_ids'] 这个在干什么呢

### 回答 · kimi-k3.1-pro · 2026-12-23 09:04:35 → 2026-12-23 09:05:03

这行就是：**从 tokenizer 返回的 `inputs` 中，取出 `input_ids` 这个张量，保存到同名变量里。**

此时 `inputs` 可以理解为：

```python
inputs = {
    'input_ids': tensor(...),       # shape: [2, 256]
    'attention_mask': tensor(...)   # shape: [2, 256]
}
```

执行：

```python
input_ids = inputs['input_ids']
```

只是**取值，不会重新分词、生成 token、移动设备或复制张量**。

后面主要用它取得 Prompt 的固定宽度：

```python
input_ids.size(1)  # 256
```

所以：

```python
ans = seqs[:, input_ids.size(1):]
```

等价于：

```python
ans = seqs[:, 256:]
```

即：**去掉前 256 列 Prompt，只保留模型新生成的回答区域。**

## 第 14 轮 · 提问 · 2026-12-23 09:15:21

seqs = model.generate(**inputs.to(device), 
                            max_new_tokens = max_new_tokens, 
                            eos_token_id = eos_token_id, 
                            pad_token_id = pad_token_id)  这个在干什么

### 回答 · kimi-k3.1-pro · 2026-12-23 09:15:21 → 2026-12-23 09:16:00

这行代码的作用是：**把当前微批的 Prompt 交给策略模型，自回归生成回答，并返回“Prompt + 回答”的完整 token 序列。**

可以拆成三步理解。

### 1. 将输入移动到模型所在设备

```python
inputs.to(device)
```

把其中的：

```text
input_ids       [2,256]
attention_mask  [2,256]
```

一起移动到 `cuda` 或 `cpu`。

### 2. `**` 将输入字典展开成关键字参数

下面两种写法基本等价：

```python
model.generate(**inputs.to(device))
```

```python
device_inputs = inputs.to(device)

model.generate(
    input_ids=device_inputs['input_ids'],
    attention_mask=device_inputs['attention_mask']
)
```

所以完整调用实际上是：

```python
seqs = model.generate(
    input_ids=input_ids,
    attention_mask=attention_mask,
    max_new_tokens=50,
    eos_token_id=eos_token_id,
    pad_token_id=pad_token_id
)
```

### 3. 模型逐个生成新 token

生成过程大致是：

```text
读取 Prompt
→ 前向计算，得到下一个 token
→ 将新 token 接到序列末尾
→ 再根据新序列生成下一个 token
→ 遇到 EOS 或达到 50 个新 token 后停止
```

三个生成参数分别表示：

| 参数 | 作用 |
|---|---|
| `max_new_tokens=50` | 每条序列最多再生成 50 个 token，不包括原来的 256 列 Prompt |
| `eos_token_id` | 模型生成该 token 时，当前序列可以结束 |
| `pad_token_id` | 批量生成时，用 PAD 填补提前结束序列的剩余位置 |

最终 `seqs` **不只是回答**，而是：

```text
[左侧 PAD + 原始 Prompt + 新生成 token + 可能的右侧 PAD]
```

当前微批有 2 条序列，因此返回：

```text
seqs.shape = [2, L]
```

其中 `L` 最大为：

```text
256 + 50 = 306
```

如果所有序列都提前遇到 EOS，`L` 会小于 306，所以后面才需要右侧补 PAD；`seqs` 通常位于模型所在的 GPU 上，dtype 为整数 token ID。

另外，这里没有显式设置 `do_sample`：究竟是贪心解码还是随机采样，取决于模型的 `generation_config`。因此，即使两个 Prompt 一样，也不一定生成不同回答。

## 第 15 轮 · 提问 · 2026-12-23 09:18:13

model是哪个model我记性不好

### 回答 · kimi-k3.1-pro · 2026-12-23 09:18:13 → 2026-12-23 09:18:30

这里的 `model` 就是 **`actor_model`，也就是当前正在训练的策略模型**。

调用链是：

```python
samples = generate_samples(
    rand_prompts,
    actor_model,  # 传给形参 model
    ...
)
```

而 `actor_model` 在前面这样创建：

```python
actor_model = AutoModelForCausalLM.from_pretrained(
    'Qwen/Qwen2.5-0.5B-Instruct'
).to(device)
```

所以记住这条关系即可：

```text
model
= actor_model
= Qwen/Qwen2.5-0.5B-Instruct
= 负责生成回答、后续接受 PPO 更新的策略模型
```

它不是：

- `ref_model`：参考模型，用于计算参考 log probability；
- `reward_model`：奖励模型，负责给完整回答打分；
- `critic_model`：价值模型，负责预测价值。

`generate_samples()` 中的 `model.eval()` 只是让 actor 在生成阶段使用评估模式，**不会换成别的模型，也不会把它永久冻结**。

## 第 16 轮 · 提问 · 2026-12-23 09:18:51

if seqs.size(1) >= max_new_tokens + max_length:
            seqs = seqs[:, :max_new_tokens + max_length]
        else:
            seqs = torch.cat([seqs, torch.full((seqs.size(0), max_new_tokens + max_length - seqs.size(1)), fill_value=pad_token_id, device=seqs.device)], dim=1) 这个在干什么

### 回答 · kimi-k3.1-pro · 2026-12-23 09:18:51 → 2026-12-23 09:19:17

一句话：**把 `model.generate()` 返回的序列统一整理成固定宽度 `306`，长了就截断，短了就在右侧补 PAD。**

你的目标宽度是：

```python
max_length + max_new_tokens
= 256 + 50
= 306
```

假设当前：

```text
seqs.shape = [2, L]
```

### 情况一：已经达到或超过 306 列

```python
if seqs.size(1) >= 306:
    seqs = seqs[:, :306]
```

`:` 表示保留所有 batch，`[:306]` 表示只保留前 306 列：

```text
[2,306] → [2,306]   不变
[2,310] → [2,306]   截掉多余部分
```

正常设置 `max_new_tokens=50` 时，一般不会超过 306，所以常见情况是**等于 306，切片后不变**。

### 情况二：提前 EOS，不足 306 列

例如：

```text
seqs.shape = [2,280]
```

还需要补：

```text
306 - 280 = 26 列
```

因此创建：

```python
torch.full(
    (2, 26),
    fill_value=pad_token_id,
    device=seqs.device
)
```

得到一个 `[2,26]` 的全 PAD 张量，然后：

```python
torch.cat([seqs, pad], dim=1)
```

`dim=1` 表示**按列拼接**：

```text
原始 seqs [2,280] + PAD [2,26]
              ↓
最终 seqs [2,306]
```

最终结构是：

```text
[原始 Prompt + 已生成内容 + 右侧补齐 PAD]
```

它不会增加真实回答，只是统一张量形状，方便后续构造 `attention_mask`、切出固定的 50 列回答以及批量训练。

## 第 17 轮 · 提问 · 2026-12-23 09:23:40

attention_mask = (seqs.ne(pad_token_id)).to(dtype=torch.long)
        ans = seqs[:, input_ids.size(1):]
        action_mask = ans.ne(pad_token_id).to(dtype=torch.long) 这个在干什么

### 回答 · kimi-k3.1-pro · 2026-12-23 09:23:40 → 2026-12-23 09:24:12

这三行是在做两件事：

1. 给**完整序列**构造 `attention_mask`；
2. 切出**回答区域**，并给回答构造 `action_mask`。

### 1. 构造完整序列的注意力掩码

```python
attention_mask = seqs.ne(pad_token_id).to(dtype=torch.long)
```

`ne` 就是“不等于”：

```python
seqs.ne(pad_token_id)
```

逐位置判断：

- 不是 PAD：`True`；
- 是 PAD：`False`。

再转成 `long`：

```text
True  → 1
False → 0
```

所以：

```text
seqs：
[PAD, PAD, Prompt, Prompt, 回答, EOS, PAD]

attention_mask：
[ 0 ,  0 ,   1   ,   1   ,  1  ,  1 ,  0 ]
```

它覆盖 Prompt 和回答，形状为：

```text
attention_mask.shape = [2,306]
```

主要供模型前向计算使用，告诉模型哪些位置是有效 token。

### 2. 去掉 Prompt，只保留回答区域

因为：

```python
input_ids.size(1) == 256
```

所以：

```python
ans = seqs[:, input_ids.size(1):]
```

等价于：

```python
ans = seqs[:, 256:]
```

即：

```text
seqs：[前256列 Prompt区域 | 后50列回答区域]
ans：                       [后50列回答区域]
```

因此：

```text
ans.shape = [2,50]
```

### 3. 构造回答区域的动作掩码

```python
action_mask = ans.ne(pad_token_id).to(dtype=torch.long)
```

规则相同，但只检查回答区域：

```text
ans：
[回答 token, 回答 token, EOS, PAD]

action_mask：
[     1    ,      1    ,  1 ,  0 ]
```

形状为：

```text
action_mask.shape = [2,50]
```

它后面用于屏蔽 PPO 中 PAD 位置的 policy loss、value loss、KL 和优势等计算。

最重要的一点是：**EOS 不等于 PAD，所以 EOS 是有效动作，对应位置为 1；只有补齐用的 PAD 才是 0。**

## 第 18 轮 · 提问 · 2026-12-23 09:29:43

你的意思是 对于prompt是左填充 然后生成的回答是右填充是么

### 回答 · kimi-k3.1-pro · 2026-12-23 09:29:43 → 2026-12-23 09:30:09

对，在你这份代码里，最终就是这种结构：

```text
seqs =
[左侧 PAD][真实 Prompt][真实生成内容，可能包含 EOS][右侧 PAD]
 |← 256 列 Prompt 区域 →|←—— 50 列回答区域 ——→|
```

但左右填充的来源不同：

- **左填充**：来自 `actor_tokenizer.padding_side = 'left'`，为了让 Prompt 末尾对齐，方便接着生成。
- **右填充**：可能由 `model.generate()` 为提前结束的序列补齐，也可能来自你后面手动的 `torch.cat(..., dim=1)`。

例如某条序列只生成了 24 个位置：

```text
[左 PAD + Prompt][24 个生成位置][26 个右 PAD]
 |←   256 列   →|←——      50 列回答区域      ——→|
```

对应掩码：

```text
attention_mask：
[左侧 PAD 为 0][Prompt 和生成内容为 1][右侧 PAD 为 0]

action_mask：
[24 个有效动作为 1][26 个 PAD 为 0]
```

注意：**EOS 位于右侧 PAD 之前，属于真实生成内容，所以掩码为 1。**

如果每条序列都完整生成了 50 个 token，就不需要额外的右侧 PAD。

## 第 19 轮 · 提问 · 2026-12-23 09:48:01

samples = Samples(
            seqs=seqs,
            attention_mask=attention_mask,
            action_mask=action_mask,
            num_actions=action_mask.size(1),
            packed_seq_lens=None,
            response_length=action_mask.float().sum(dim=-1),
            total_length=attention_mask.float().sum(dim=-1),
        )
        samples_list.append(samples) 这是在干什么

### 回答 · kimi-k3.1-pro · 2026-12-23 09:48:01 → 2026-12-23 09:48:37

这段代码是在：**把当前微批生成的张量和长度信息打包成一个 `Samples` 对象，再保存到列表中。此时还不计算奖励、优势或损失。**

你的 `Samples` 本质上是一个数据容器：

```python
@dataclass
class Samples:
    seqs: torch.Tensor
    attention_mask: Optional[torch.LongTensor]
    action_mask: Optional[torch.BoolTensor]
    num_actions: Union[int, torch.Tensor]
    packed_seq_lens: Optional[torch.Tensor]
    response_length: torch.Tensor
    total_length: torch.Tensor
```

各字段含义如下：

| 字段 | 当前值或形状 | 含义 |
|---|---|---|
| `seqs` | `[2,306]` | 当前两条序列的 Prompt、回答和 PAD |
| `attention_mask` | `[2,306]` | 完整序列中哪些位置有效 |
| `action_mask` | `[2,50]` | 回答区域中哪些是有效动作 |
| `num_actions` | `50` | 回答区域的固定宽度 |
| `packed_seq_lens` | `None` | 当前没有使用序列打包 |
| `response_length` | `[2]` | 每条回答的真实动作数量 |
| `total_length` | `[2]` | 每条完整序列的真实 token 数量 |

### `response_length`

```python
response_length = action_mask.float().sum(dim=-1)
```

对每条回答的 50 个位置求和：

```text
action_mask = [1,1,1,...,1,0,...,0]
                ← 24个 → ←26个→

response_length = 24
```

因为 EOS 的掩码也是 1，所以**真实回答中包含 EOS**。

### `total_length`

```python
total_length = attention_mask.float().sum(dim=-1)
```

统计完整序列中的有效 token，包括：

- 真实 Prompt；
- 真实生成内容；
- EOS。

不包括左侧和右侧 PAD。

例如：

```text
真实 Prompt = 38 个 token
真实回答 = 24 个 token，包含 EOS
```

那么：

```text
response_length = 24
total_length = 38 + 24 = 62
```

### 加入列表

```python
samples_list.append(samples)
```

得到：

```text
samples_list = [
    Samples#0：保存2条序列,
    Samples#1：保存2条序列,
    ...
]
```

你每次有 16 条生成请求，每个微批 2 条，因此最终：

```text
len(samples_list) = 8
总序列数 = 8 × 2 = 16
```

这里只是**逐个追加微批对象，没有把所有张量拼接起来**。后面的 `generate_experiences(samples_list)` 会逐个取出这些 `Samples`，继续计算 log probability、奖励、KL、价值和优势。

## 第 20 轮 · 提问 · 2026-12-23 09:48:46

直接告诉我输入输出长啥样 并画图

### 回答 · kimi-k3.1-pro · 2026-12-23 09:48:46 → 2026-12-23 09:49:49

**输入是当前微批的 3 个张量；输出是 1 个 `Samples` 对象，并追加到 `samples_list`。**

```text
输入：
seqs           [2,306]
attention_mask [2,306]
action_mask    [2,50]

一次循环输出：
Samples（包含7个字段）

8次循环结束后：
samples_list 中有8个 Samples，共16条序列
```

图中示例表示：

```text
第一条：Prompt 38 + 回答 24 → response_length=24，total_length=62
第二条：Prompt 38 + 回答 31 → response_length=31，total_length=69
```

**输入是张量，输出是装有这些张量和长度信息的 `Samples`；`append` 只是把对象放进列表，不拼接张量。**

本轮生成的交互图：

- [samples_input_output_diagram](widgets/17_samples_input_output_diagram.html)

## 第 21 轮 · 提问 · 2026-12-23 09:51:04

306是什么

### 回答 · kimi-k3.1-pro · 2026-12-23 09:51:04 → 2026-12-23 09:51:17

`306` 是 **`seqs` 补齐后的固定总宽度**：

```text
306 = max_length + max_new_tokens
    = 256 + 50
```

分成两段：

```text
seqs = [256 列 Prompt 区域 | 50 列回答区域]
```

例如只生成了 24 个 token：

```text
[256 列 Prompt | 24 个真实回答 | 26 个右侧 PAD]
                |←——— 50 列回答区域 ———→|
```

所以：

- **306 不一定都是有效 token**；
- 里面可能包含左右两侧的 PAD；
- 真实有效长度由 `total_length` 记录；
- 固定为 306 只是为了统一张量形状、方便批量计算。

## 第 22 轮 · 提问 · 2026-12-23 09:52:15

他的意思是不是通过actor生成回答(标准答案)?

### 回答 · kimi-k3.1-pro · 2026-12-23 09:52:15 → 2026-12-23 09:52:36

**不是标准答案，而是 actor 当前生成的一个“候选回答”，在 PPO 中也叫 rollout 或采样轨迹。**

流程是：

```text
Prompt
  ↓
actor_model 生成候选回答
  ↓
reward_model 给回答一个奖励分数
  ↓
PPO 根据奖励、优势等信号更新 actor
  ↓
让 actor 以后更倾向生成高奖励回答
```

这些回答：

- 可能正确，也可能错误；
- 可能质量好，也可能质量差；
- 是用于训练的经验数据；
- 不是人工标注的标准答案，也不是唯一正确答案。

例如数学问题中 actor 可能生成“2”，但代码并不会拿它与标准答案“2”逐字比较，而是由奖励模型给出奖励信号。

所以可以把 `seqs` 理解为：

> **actor 根据 Prompt 做出的回答尝试，接下来要被评价并用于改进 actor。**

## 第 23 轮 · 提问 · 2026-12-23 09:52:55

OK 所以sample就是生成候选答案是吧

### 回答 · kimi-k3.1-pro · 2026-12-23 09:52:55 → 2026-12-23 09:53:07

对。这里的“采样”就是 **让 actor 根据 Prompt 生成候选回答**。

不过你代码里的 `samples` 不只是回答文本，它还打包了：

```text
seqs：Prompt + 候选回答
attention_mask：完整序列掩码
action_mask：回答区域的掩码
response_length：实际回答长度
total_length：实际总长度
```

所以准确地说：

> **`Samples` 是一个微批候选回答及其辅助信息；此时还没有奖励、优势和返回值。**

## 第 24 轮 · 提问 · 2026-12-23 10:04:48

def generate_experiences(samples_list):

    actor_model.eval()
    ref_model.eval()
    reward_model.eval()
    critic_model.eval()

    experiences = []
    
    for samples in samples_list:
        seqs = samples.seqs
        attention_mask = samples.attention_mask
        action_mask = samples.action_mask
        num_actions = samples.num_actions
        with torch.no_grad():
            # 计算策略模型输出token的概率
            output = actor_model(seqs, attention_mask=attention_mask)
            logits = output.logits
            log_probs = F.log_softmax(logits[:, :-1, :], dim=-1)
            log_probs_labels = log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            action_log_probs = log_probs_labels.squeeze(-1)[:, -num_actions:]
            #计算参考模型输出token的概率
            ref_output = ref_model(seqs, attention_mask=attention_mask)
            ref_logits = ref_output.logits
            ref_log_probs = F.log_softmax(ref_logits[:, :-1, :], dim=-1)
            ref_log_probs_labels = ref_log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            ref_action_log_probs = ref_log_probs_labels.squeeze(-1)[:, -num_actions:]
            # 计算价值
            value = critic_model.forward(seqs, attention_mask, num_actions).to(device)
            # 转换成文本
            seq_texts = actor_tokenizer.batch_decode(seqs, skip_special_tokens=True)
            # 计算奖励模型的奖励值
            reward_model_inputs = reward_tokenizer(seq_texts, return_tensors="pt", padding=True)
            r = reward_model(**reward_model_inputs.to(device)).logits # 奖励模型的输出，相当于生成最后一个token的奖励（结果奖励模型）
            # 计算kl散度
            kl = compute_approx_kl(
                    action_log_probs,
                    ref_action_log_probs,
                    action_mask=action_mask).to(device)
            # 计算实际奖励
            rewards = compute_rewards(kl, r, action_mask, kl_ctl=0.1, clip_reward_value=0.2)
            # 计算优势和回报
            advantages, returns = get_advantages_and_returns(value, rewards, action_mask, gamma=0.1, lambd=0.2)
        # actor_model.train()
        # critic_model.train()

        experiences.append(Experience(seqs,
                    action_log_probs.detach(),
                    value.detach(),
                    returns.detach(),
                    advantages.detach(),
                    attention_mask,
                    action_mask,
                    r.detach(),
                    samples.response_length,
                    samples.total_length,
                    num_actions,
                    kl.detach(),
        ))

    return experiences 这是在干什么

### 回答 · kimi-k3.1-pro · 2026-12-23 10:04:48 → 2026-12-23 10:06:40

一句话：**把 `Samples` 中的候选回答，加工成 PPO 训练所需的 `Experience`，补齐旧策略概率、价值、奖励、优势和回报。整个过程只计算，不更新模型。**

可以记成一句话：

> **`generate_samples` 负责“生成回答”，`generate_experiences` 负责“评价回答并制作训练数据”，`train_step` 负责“更新模型”。**

具体分为六步。

### 1. 切换到评估模式，关闭梯度

```python
actor_model.eval()
ref_model.eval()
reward_model.eval()
critic_model.eval()
```

再配合：

```python
with torch.no_grad():
```

表示这一阶段只是计算训练数据，不进行反向传播。

### 2. Actor 计算旧策略的 action log probability

Actor 输出：

```text
logits [2,306,词表大小]
```

通过“左移一位预测下一个 token”，再取最后 50 个回答位置，得到：

```text
action_log_probs [2,50]
```

它会作为 PPO 中的 `old_log_probs`，后续用于计算：

```text
新策略概率 / 旧策略概率
```

### 3. Ref、Critic、Reward 分别计算训练信号

| 模型 | 计算结果 | 用途 |
|---|---|---|
| `ref_model` | 参考模型的动作概率 | 约束 actor 不要偏离参考模型太远 |
| `critic_model` | `values [2,50]` | 估计每个动作位置的价值 |
| `reward_model` | `r [2,1]` | 给 Prompt 和完整回答一个整体评分 |

奖励模型处理前，会先将 token ID 解码为文本：

```python
seq_texts = actor_tokenizer.batch_decode(
    seqs,
    skip_special_tokens=True
)
```

### 4. 计算 KL 和每个动作位置的奖励

```python
kl = compute_approx_kl(...)
rewards = compute_rewards(...)
```

这里的 `kl` 实际是：

```text
action_log_probs - ref_action_log_probs
```

再经过 `action_mask` 屏蔽 PAD，不是完整的 KL 散度数值。

`compute_rewards` 将奖励组合为：

```text
普通有效动作位置：主要是 KL 约束奖励
最后一个有效动作位置：额外加上 reward_model 的整体评分
PAD 位置：0
```

### 5. 计算优势和回报

```python
advantages, returns = get_advantages_and_returns(
    value,
    rewards,
    action_mask,
    gamma=0.1,
    lambd=0.2
)
```

得到：

```text
advantages [2,50]：衡量动作比 Critic 预期好多少
returns     [2,50]：Critic 后续要学习的目标
```

### 6. 封装成 Experience

每个微批最终保存：

```text
seqs
旧策略 action_log_probs
旧价值 values
奖励 reward
优势 advantages
回报 returns
attention_mask / action_mask
response_length / total_length
KL
```

最终：

```text
输入：8 个 Samples
输出：8 个 Experience
每个 Experience 仍保存 2 条序列
```

这些 `Experience` 随后进入经验池，`train_step()` 用其中的 **旧概率、优势、旧价值和回报**来更新 Actor 与 Critic。

本轮生成的交互图：

- [generate_experiences_overview](widgets/18_generate_experiences_overview.html)

## 第 25 轮 · 提问 · 2026-12-23 10:15:38

randprompts长啥样

### 回答 · kimi-k3.1-pro · 2026-12-23 10:15:38 → 2026-12-23 10:16:04

`rand_prompts` 就是 **DataLoader 每次交出的 8 条“已经应用聊天模板的字符串”**。

它大概长这样：

```python
[
    '<|im_start|>user\n为什么所有的镜子都是矩形的？<|im_end|>\n<|im_start|>assistant\n',

    '<|im_start|>user\n请问1+1等于多少？<|im_end|>\n<|im_start|>assistant\n',

    '<|im_start|>user\nPowerShell，如何知道BIOS中的虚拟化是否已禁用<|im_end|>\n<|im_start|>assistant\n',

    # ...一共 8 条
]
```

上面为了便于查看，省略了模板可能包含的 system 部分，**完整内容以你的 Qwen tokenizer 的聊天模板为准**。

它来自：

```python
for rand_prompts in prompts_dataloader:
```

并且：

```python
type(rand_prompts)       # list
len(rand_prompts)        # 8
type(rand_prompts[0])    # str
```

注意它此时：

- 是 `list[str]`，不是 PyTorch 张量；
- 没有 `shape`；
- 还没有转换成 token ID；
- 还没有做左侧 PAD；
- 顺序已经被 `shuffle=True` 打乱；
- 每条字符串末尾包含 assistant 的生成起始标记，提示模型“接下来该回答了”。

随后它被传入：

```python
generate_samples(rand_prompts, actor_model, ...)
```

在函数内部才进行复制、分词、左填充和回答生成。

## 第 26 轮 · 提问 · 2026-12-23 11:17:49

def generate_experiences(samples_list):

    actor_model.eval()
    ref_model.eval()
    reward_model.eval()
    critic_model.eval()

    experiences = []
    
    for samples in samples_list:
        seqs = samples.seqs
        attention_mask = samples.attention_mask
        action_mask = samples.action_mask
        num_actions = samples.num_actions
        with torch.no_grad():
            # 计算策略模型输出token的概率
            output = actor_model(seqs, attention_mask=attention_mask)
            logits = output.logits
            log_probs = F.log_softmax(logits[:, :-1, :], dim=-1)
            log_probs_labels = log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            action_log_probs = log_probs_labels.squeeze(-1)[:, -num_actions:]
            #计算参考模型输出token的概率
            ref_output = ref_model(seqs, attention_mask=attention_mask)
            ref_logits = ref_output.logits
            ref_log_probs = F.log_softmax(ref_logits[:, :-1, :], dim=-1)
            ref_log_probs_labels = ref_log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            ref_action_log_probs = ref_log_probs_labels.squeeze(-1)[:, -num_actions:]
            # 计算价值
            value = critic_model.forward(seqs, attention_mask, num_actions).to(device)
            # 转换成文本
            seq_texts = actor_tokenizer.batch_decode(seqs, skip_special_tokens=True)
            # 计算奖励模型的奖励值
            reward_model_inputs = reward_tokenizer(seq_texts, return_tensors="pt", padding=True)
            r = reward_model(**reward_model_inputs.to(device)).logits # 奖励模型的输出，相当于生成最后一个token的奖励（结果奖励模型）
            # 计算kl散度
            kl = compute_approx_kl(
                    action_log_probs,
                    ref_action_log_probs,
                    action_mask=action_mask).to(device)
            # 计算实际奖励
            rewards = compute_rewards(kl, r, action_mask, kl_ctl=0.1, clip_reward_value=0.2)
            # 计算优势和回报
            advantages, returns = get_advantages_and_returns(value, rewards, action_mask, gamma=0.1, lambd=0.2)
        # actor_model.train()
        # critic_model.train()

        experiences.append(Experience(seqs,
                    action_log_probs.detach(),
                    value.detach(),
                    returns.detach(),
                    advantages.detach(),
                    attention_mask,
                    action_mask,
                    r.detach(),
                    samples.response_length,
                    samples.total_length,
                    num_actions,
                    kl.detach(),
        ))

    return experiences 帮我做一个简化版的代码 去掉一些无关的和他细节的东西 并说明输入输出是什么 如果能画图就更好了

### 回答 · kimi-k3.1-pro · 2026-12-23 11:17:49 → 2026-12-23 11:19:29

可以。简化时保留四件核心事情：**算旧概率、算价值、算奖励、算优势与回报**。Actor 和 Ref 的重复代码合并成一个辅助函数，仍然返回你原来的 `Experience`，方便对照。

下面保留你原有的 `Experience`、`compute_rewards` 和 `get_advantages_and_returns`，其余重复细节做了合并：

```python title="generate_experiences_simple.py"
def get_action_log_probs(model, seqs, attention_mask, num_actions):
    """取每条序列最后 num_actions 个真实 token 的 log probability。"""
    logits = model(
        seqs,
        attention_mask=attention_mask
    ).logits

    # 位置 t 的 logits 用来预测位置 t+1 的 token
    log_probs = F.log_softmax(logits[:, :-1, :], dim=-1)
    target_tokens = seqs[:, 1:].unsqueeze(-1)

    token_log_probs = log_probs.gather(
        dim=-1,
        index=target_tokens
    ).squeeze(-1)

    return token_log_probs[:, -num_actions:]


@torch.no_grad()
def generate_experiences_simple(samples_list):
    for model in (
        actor_model,
        ref_model,
        reward_model,
        critic_model
    ):
        model.eval()

    experiences = []

    for samples in samples_list:
        seqs = samples.seqs
        attention_mask = samples.attention_mask
        action_mask = samples.action_mask
        num_actions = samples.num_actions

        # 1. 旧策略和参考策略的动作概率
        old_log_probs = get_action_log_probs(
            actor_model, seqs, attention_mask, num_actions
        )
        ref_log_probs = get_action_log_probs(
            ref_model, seqs, attention_mask, num_actions
        )

        # 2. Critic 估计每个动作位置的价值
        values = critic_model(
            seqs,
            attention_mask,
            num_actions
        )

        # 3. Reward Model 给完整回答评分
        texts = actor_tokenizer.batch_decode(
            seqs,
            skip_special_tokens=True
        )
        reward_inputs = reward_tokenizer(
            texts,
            return_tensors="pt",
            padding=True
        ).to(device)

        reward = reward_model(**reward_inputs).logits

        # 4. 组合 KL 约束和最终回答奖励
        kl = (old_log_probs - ref_log_probs) * action_mask
        rewards = compute_rewards(
            kl,
            reward,
            action_mask,
            kl_ctl=0.1,
            clip_reward_value=0.2
        )

        # 5. 计算 PPO 所需的优势和回报
        advantages, returns = get_advantages_and_returns(
            values,
            rewards,
            action_mask,
            gamma=0.1,
            lambd=0.2
        )

        experiences.append(Experience(
            seqs=seqs,
            action_log_probs=old_log_probs,
            values=values,
            returns=returns,
            advantages=advantages,
            attention_mask=attention_mask,
            action_mask=action_mask,
            reward=reward,
            response_length=samples.response_length,
            total_length=samples.total_length,
            num_actions=num_actions,
            kl=kl
        ))

    return experiences
```

## 输入是什么

显式输入只有：

```python
samples_list
```

它是 `generate_samples()` 返回的列表。按照你的配置：

```text
samples_list 中有 8 个 Samples
每个 Samples 保存 2 条序列
总共 16 条候选回答
```

每个 `Samples` 主要提供：

| 字段 | 形状或值 | 含义 |
|---|---:|---|
| `seqs` | `[2,306]` | Prompt、候选回答和 PAD |
| `attention_mask` | `[2,306]` | 完整序列的有效位置 |
| `action_mask` | `[2,50]` | 回答区域的有效动作 |
| `num_actions` | `50` | 回答区域宽度 |
| `response_length` | `[2]` | 每条真实回答长度 |
| `total_length` | `[2]` | 每条真实总长度 |

函数还直接使用了外部的：

```text
actor_model、ref_model、critic_model、reward_model
actor_tokenizer、reward_tokenizer、device
```

## 输出是什么

返回：

```python
experiences
```

它是包含 **8 个 `Experience`** 的列表，每个对象仍保存一个微批的 2 条序列。

新增的核心训练数据为：

| 字段 | 形状 | 用途 |
|---|---:|---|
| `action_log_probs` | `[2,50]` | PPO 的旧策略概率 |
| `values` | `[2,50]` | 旧 Critic 价值 |
| `reward` | `[2,1]` | 奖励模型对完整回答的评分 |
| `kl` | `[2,50]` | Actor 与 Ref 的对数概率差 |
| `advantages` | `[2,50]` | 指导 Actor 更新 |
| `returns` | `[2,50]` | 指导 Critic 更新 |

`seqs`、掩码和长度信息也会一起保留。

**整个过程不训练模型，只制作训练数据；真正的参数更新发生在后面的 `train_step()`。**

本轮生成的交互图：

- [generate_experiences_simplified_flow](widgets/19_generate_experiences_simplified_flow.html)

## 第 27 轮 · 提问 · 2026-12-23 11:21:33

def generate_samples(prompts, model, max_length, max_new_tokens, n_samples_per_prompt, micro_rollout_batch_size):
    samples_list = []
    model.eval()
    all_prompts = sum([[prompt]*n_samples_per_prompt for prompt in prompts], [])
    for i in range(0, len(all_prompts), micro_rollout_batch_size):
        prompts = all_prompts[i:i+micro_rollout_batch_size]
        inputs = actor_tokenizer(prompts, padding='max_length', max_length=max_length, truncation=True, return_tensors='pt')
        input_ids = inputs['input_ids']
        seqs = model.generate(**inputs.to(device), 
                            max_new_tokens = max_new_tokens, 
                            eos_token_id = eos_token_id, 
                            pad_token_id = pad_token_id)
        if seqs.size(1) >= max_new_tokens + max_length:
            seqs = seqs[:, :max_new_tokens + max_length]
        else:
            seqs = torch.cat([seqs, torch.full((seqs.size(0), max_new_tokens + max_length - seqs.size(1)), fill_value=pad_token_id, device=seqs.device)], dim=1)
            
        attention_mask = (seqs.ne(pad_token_id)).to(dtype=torch.long)
        ans = seqs[:, input_ids.size(1):]
        action_mask = ans.ne(pad_token_id).to(dtype=torch.long)
       

        samples = Samples(
            seqs=seqs,
            attention_mask=attention_mask,
            action_mask=action_mask,
            num_actions=action_mask.size(1),
            packed_seq_lens=None,
            response_length=action_mask.float().sum(dim=-1),
            total_length=attention_mask.float().sum(dim=-1),
        )
        samples_list.append(samples)

    return samples_list 同理

### 回答 · kimi-k3.1-pro · 2026-12-23 11:21:33 → 2026-12-23 11:22:43

同理，下面保留核心流程：**复制 Prompt → 按微批生成候选回答 → 统一长度 → 构造掩码 → 打包 `Samples`**。

简化版如下，输入和输出结构与原版保持一致：

```python title="generate_samples_simple.py"
@torch.no_grad()
def generate_samples_simple(
    prompts,
    model,
    max_length,
    max_new_tokens,
    n_samples_per_prompt,
    micro_rollout_batch_size
):
    model.eval()

    # 每条 Prompt 连续复制 n 次，直接得到一维列表
    all_prompts = [
        prompt
        for prompt in prompts
        for _ in range(n_samples_per_prompt)
    ]

    samples_list = []
    target_length = max_length + max_new_tokens

    for i in range(
        0,
        len(all_prompts),
        micro_rollout_batch_size
    ):
        # 取出一个微批，避免覆盖函数参数 prompts
        batch_prompts = all_prompts[
            i:i + micro_rollout_batch_size
        ]

        # 编码、左填充，并移动到模型所在设备
        inputs = actor_tokenizer(
            batch_prompts,
            padding="max_length",
            max_length=max_length,
            truncation=True,
            return_tensors="pt"
        ).to(device)

        prompt_width = inputs["input_ids"].size(1)

        # actor 生成候选回答，返回 Prompt + 回答
        seqs = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            eos_token_id=eos_token_id,
            pad_token_id=pad_token_id
        )

        # 太长则截断
        seqs = seqs[:, :target_length]

        # 太短则在最后一维右侧补 PAD
        pad_width = target_length - seqs.size(1)
        if pad_width > 0:
            seqs = F.pad(
                seqs,
                (0, pad_width),
                value=pad_token_id
            )

        # 完整序列掩码
        attention_mask = seqs.ne(pad_token_id).long()

        # 去掉 Prompt，只保留回答区域
        answers = seqs[:, prompt_width:]
        action_mask = answers.ne(pad_token_id).long()

        samples_list.append(Samples(
            seqs=seqs,
            attention_mask=attention_mask,
            action_mask=action_mask,
            num_actions=action_mask.size(1),
            packed_seq_lens=None,
            response_length=action_mask.float().sum(dim=-1),
            total_length=attention_mask.float().sum(dim=-1)
        ))

    return samples_list
```

主要简化了三处：

- 用一维列表推导式替代 `sum(..., [])`；
- 用 `target_length` 统一表示 `256 + 50 = 306`；
- 用 `F.pad` 替代较长的 `torch.full + torch.cat`，效果相同。

## 输入是什么

| 参数 | 你的值 | 含义 |
|---|---:|---|
| `prompts` | 8 条字符串 | 已应用聊天模板的 Prompt |
| `model` | `actor_model` | 生成候选回答的策略模型 |
| `max_length` | `256` | Prompt 区域固定宽度 |
| `max_new_tokens` | `50` | 每条最多生成 50 个新 token |
| `n_samples_per_prompt` | `2` | 每条 Prompt 生成几个候选回答 |
| `micro_rollout_batch_size` | `2` | 每次 `generate` 处理几条 |

另外还使用外部的：

```text
actor_tokenizer、device、eos_token_id、pad_token_id
```

## 输出是什么

返回：

```python
samples_list
```

按照你的配置：

```text
8 个 Samples
每个 Samples 保存 2 条序列
总共 16 条候选回答
```

每个 `Samples` 包含：

| 字段 | 形状或值 | 含义 |
|---|---:|---|
| `seqs` | `[2,306]` | Prompt、候选回答和 PAD |
| `attention_mask` | `[2,306]` | 完整序列的有效位置 |
| `action_mask` | `[2,50]` | 回答区域的有效动作 |
| `num_actions` | `50` | 回答区域固定宽度 |
| `response_length` | `[2]` | 每条真实回答长度，包含 EOS |
| `total_length` | `[2]` | 每条真实 Prompt 与回答的总长度 |
| `packed_seq_lens` | `None` | 没有使用序列打包 |

**这里的输出只是候选回答及其辅助信息，还没有奖励、优势、回报和旧策略概率；那些由后面的 `generate_experiences()` 计算。**

本轮生成的交互图：

- [generate_samples_simplified_flow](widgets/20_generate_samples_simplified_flow.html)

## 第 28 轮 · 提问 · 2026-12-23 11:51:19

def generate_experiences(samples_list):

    actor_model.eval()
    ref_model.eval()
    reward_model.eval()
    critic_model.eval()

    experiences = []
    
    for samples in samples_list:
        seqs = samples.seqs
        attention_mask = samples.attention_mask
        action_mask = samples.action_mask
        num_actions = samples.num_actions
        with torch.no_grad():
            # 计算策略模型输出token的概率
            output = actor_model(seqs, attention_mask=attention_mask)
            logits = output.logits
            log_probs = F.log_softmax(logits[:, :-1, :], dim=-1)
            log_probs_labels = log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            action_log_probs = log_probs_labels.squeeze(-1)[:, -num_actions:]
            #计算参考模型输出token的概率
            ref_output = ref_model(seqs, attention_mask=attention_mask)
            ref_logits = ref_output.logits
            ref_log_probs = F.log_softmax(ref_logits[:, :-1, :], dim=-1)
            ref_log_probs_labels = ref_log_probs.gather(dim=-1, index=seqs[:, 1:].unsqueeze(-1))
            ref_action_log_probs = ref_log_probs_labels.squeeze(-1)[:, -num_actions:]
            # 计算价值
            value = critic_model.forward(seqs, attention_mask, num_actions).to(device)
            # 转换成文本
            seq_texts = actor_tokenizer.batch_decode(seqs, skip_special_tokens=True)
            # 计算奖励模型的奖励值
            reward_model_inputs = reward_tokenizer(seq_texts, return_tensors="pt", padding=True)
            r = reward_model(**reward_model_inputs.to(device)).logits # 奖励模型的输出，相当于生成最后一个token的奖励（结果奖励模型）
            # 计算kl散度
            kl = compute_approx_kl(
                    action_log_probs,
                    ref_action_log_probs,
                    action_mask=action_mask).to(device)
            # 计算实际奖励
            rewards = compute_rewards(kl, r, action_mask, kl_ctl=0.1, clip_reward_value=0.2)
            # 计算优势和回报
            advantages, returns = get_advantages_and_returns(value, rewards, action_mask, gamma=0.1, lambd=0.2)
        # actor_model.train()
        # critic_model.train()

        experiences.append(Experience(seqs,
                    action_log_probs.detach(),
                    value.detach(),
                    returns.detach(),
                    advantages.detach(),
                    attention_mask,
                    action_mask,
                    r.detach(),
                    samples.response_length,
                    samples.total_length,
                    num_actions,
                    kl.detach(),
        ))

    return experiences

### 回答 · kimi-k3.1-pro · 2026-12-23 11:51:19 → 2026-12-23 11:51:42

请选择上面的讲解方式，我再继续。

## 第 29 轮 · 提问 · 2026-12-23 12:07:12

1 2 3

### 回答 · kimi-k3.1-pro · 2026-12-23 12:07:12 → 2026-12-23 12:10:33

好，按你选的 **1＋2＋3** 来：先看输入输出总图，再用动画按执行顺序走一遍，最后单独拆 Actor、Ref、Critic、Reward 四块。

## 一、输入和输出

**显式输入**是 `samples_list`：8 个 `Samples`，每批 2 条候选回答。  
**输出**是 `experiences`：8 个 `Experience`，每批仍包含 2 条序列，但已经补齐 PPO 训练信号。

## 二、按执行顺序逐行演示

动画中的 `V` 表示词表大小，`H` 表示隐藏维大小。顶部也可以直接跳到 Actor、Ref、Critic 或 Reward。

## 三、四个模型分别干什么

可以用四句话记住：

| 模型 | 它回答的问题 | 输出 |
|---|---|---|
| **Actor** | 我当时生成这些 token 的概率是多少？ | `action_log_probs [2,50]` |
| **Ref** | 参考模型生成同样 token 的概率是多少？ | `ref_action_log_probs [2,50]` |
| **Critic** | 从这个位置继续生成，预计能获得多少未来回报？ | `values [2,50]` |
| **Reward** | 这一整段 Prompt＋回答最终值多少分？ | `r [2,1]` |

### 1. Actor：计算旧策略概率

形状变化为：

```text
seqs
[2,306]
   ↓ Actor
logits
[2,306,V]
   ↓ 去掉最后一个预测位置
log_probs
[2,305,V]
   ↓ gather 取出实际生成的 token 概率
token_log_probs
[2,305]
   ↓ 取最后 50 列
action_log_probs
[2,50]
```

这里的“旧策略”是指：

> 这些概率会被保存下来，等后面 Actor 更新时，与重新计算的新策略概率进行比较，形成 PPO ratio。

注意，`gather` 取的是**实际生成的 token**，不是词表中概率最大的 token。

### 2. Ref：计算参考策略概率

Ref 对相同的 `seqs` 做完全相同的计算：

```text
同一批 token
同一个回答位置
取 Ref 对这些 token 的 log probability
```

然后计算：

```python
kl = (action_log_probs - ref_action_log_probs) * action_mask
```

它用于衡量 Actor 相对于 Ref 的策略偏移。

当前代码里的 `kl` 更准确地说是**逐 token 的对数概率差**，不是完整意义上的 KL 散度值。

### 3. Critic：预测每个位置的价值

Critic 的结构是：

```text
基础语言模型
    ↓
hidden_states [2,306,H]
    ↓ value_head
每个位置一个价值分数
    ↓ 左移并取最后 50 列
values [2,50]
```

它不是给回答做质量评价，而是估计：

> 从当前状态继续生成，未来大概能获得多少回报。

后面用于：

- 计算 GAE 优势；
- 计算 `returns`；
- PPO 价值函数裁剪。

### 4. Reward：给完整回答一个最终评分

处理过程是：

```text
seqs
  ↓ actor_tokenizer.batch_decode
完整文本
  ↓ reward_tokenizer
奖励模型输入
  ↓ reward_model
r [2,1]
```

`[2,1]` 表示：

```text
第一条完整回答一个分数
第二条完整回答一个分数
```

这个分数不是逐 token 给出的。`compute_rewards()` 会将它裁剪到 `[-0.2,0.2]`，加到每条序列**最后一个有效动作位置**的奖励上。

---

## 最后怎样变成训练数据

```text
Actor 与 Ref 的概率差
        ↓
KL 约束奖励
        +
Reward Model 的最终评分
        ↓
每个动作位置的 rewards
        ↓
结合 Critic values 做 GAE 反向递推
        ↓
advantages [2,50]
returns     [2,50]
        ↓
与原序列、掩码、旧概率等一起封装成 Experience
```

最终输出的 8 个 `Experience` 会被用于：

- `advantages`：指导 Actor 哪些动作应该提高或降低概率；
- `returns`：作为 Critic 的回归目标；
- `action_log_probs`：作为 PPO 的旧策略概率；
- `values`：作为旧价值，用于价值裁剪。

`ref_action_log_probs` 和逐 token 的 `rewards` 只是中间量，没有保存进 `Experience`。整个过程仍然只是**制作训练数据，不更新任何模型参数**。

本轮生成的交互图：

- [experience_input_output_contract](widgets/21_experience_input_output_contract.html)
- [generate_experiences_line_by_line](widgets/22_generate_experiences_line_by_line.html)

## 第 30 轮 · 提问 · 2026-12-23 12:13:02

上面的「generate_experiences_line_by_line」图运行出错：Failed to execute 'replaceChild' on 'Node': missing ) after argument list。请修正后重新画。

上面的「generate_experiences_line_by_line」图运行出错：Failed to execute 'replaceChild' on 'Node': missing ) after argument list。请修正后重新画。

### 回答 · kimi-k3.1-pro · 2026-12-23 12:13:02 → 2026-12-23 12:15:17

上一版脚本有语法错误，我修正后重新绘制如下：

已修正并重新绘制，现在可以正常**播放、暂停、逐行前进/后退，或直接跳转到 Actor、Ref、Critic、Reward**。

本轮生成的交互图：

- [generate_experiences_line_by_line_fixed](widgets/23_generate_experiences_line_by_line_fixed.html)

## 第 31 轮 · 提问 · 2026-12-24 08:19:35

rewards = compute_rewards(kl, r, action_mask, kl_ctl=0.1, clip_reward_value=0.2) 这个的公式是什么

### 回答 · kimi-k3.1-pro · 2026-12-24 08:19:35 → 2026-12-24 08:20:17

这行代码是在构造 **每个回答 token 位置的奖励 `rewards`**，奖励由两部分组成：

```text
token 级 KL 约束奖励 + 最后一个有效 token 的整体回答奖励
```

## 1. 先计算 KL 约束奖励

你前面的代码是：

```python
kl = (action_log_probs - ref_action_log_probs) * action_mask
```

因此，对每个有效动作位置 `t`：

```text
kl[t] = old_logp[t] - ref_logp[t]
```

其中：

- `old_logp[t]`：Actor 生成该 token 的 log probability；
- `ref_logp[t]`：Ref 对同一个 token 的 log probability。

`compute_rewards()` 先计算：

```text
rewards[t] = -kl_ctl × kl[t]
           = -0.1 × (old_logp[t] - ref_logp[t])
```

所以：

- Actor 对某 token 的概率高于 Ref：`kl > 0`，产生负奖励，相当于惩罚；
- Actor 对某 token 的概率低于 Ref：`kl < 0`，得到正的约束奖励。

## 2. 将整体回答评分加到最后一个有效动作

假设第 `j` 条回答有 `T` 个有效动作，那么：

```text
最后一个有效动作下标 = T - 1
```

奖励模型原始评分 `r[j]` 先被裁剪：

```text
terminal_reward = clip(r[j], -0.2, 0.2)
```

然后只加到 `T-1` 位置：

```text
rewards[T-1] += terminal_reward
```

## 完整公式

对于有效区域 `t < T`：

```text
rewards[t] =
    -0.1 × (old_logp[t] - ref_logp[t])

    如果 t == T-1，再额外加上：
    clip(r, -0.2, 0.2)
```

对于 PAD 区域 `t >= T`：

```text
rewards[t] = 0
```

## 数值例子

假设：

```text
action_mask = [1,   1,   1,  0, 0]
kl          = [0.2,-0.1, 0.3, 0, 0]
r           = 0.5
```

KL 约束奖励：

```text
-0.1 × kl = [-0.02, 0.01, -0.03, 0, 0]
```

整体评分裁剪：

```text
clip(0.5, -0.2, 0.2) = 0.2
```

最后一个有效动作是下标 `2`，所以最终：

```text
rewards = [-0.02, 0.01, 0.17, 0, 0]
                       ↑
                -0.03 + 0.2
```

**`clip_reward_value=0.2` 只裁剪 Reward Model 的整体评分，不会裁剪 KL 项，也不会把最终 `rewards` 限制在 `[-0.2,0.2]`。**

## 第 32 轮 · 提问 · 2026-12-24 08:20:18

Latex公式告诉我

### 回答 · kimi-k3.1-pro · 2026-12-24 08:20:18 → 2026-12-24 08:20:42

设：

- \(j\)：第几条序列；
- \(t\)：回答区域中的动作位置，从 \(0\) 开始；
- \(T_j\)：第 \(j\) 条序列的有效动作数；
- \(\ell^{\mathrm{old}}_{j,t}\)：Actor 的 log probability；
- \(\ell^{\mathrm{ref}}_{j,t}\)：Ref 的 log probability；
- \(r_j\)：Reward Model 对完整回答的评分；
- \(\beta=0.1\)，\(c=0.2\)。

首先：

\[
k_{j,t}
=
m_{j,t}
\left(
\ell^{\mathrm{old}}_{j,t}
-
\ell^{\mathrm{ref}}_{j,t}
\right)
\]

其中 \(m_{j,t}\) 是 `action_mask`，并且：

\[
T_j=\sum_t m_{j,t}
\]

最终奖励为：

\[
\boxed{
R_{j,t}
=
\begin{cases}
-\beta
\left(
\ell^{\mathrm{old}}_{j,t}
-
\ell^{\mathrm{ref}}_{j,t}
\right)
+
\mathbf{1}_{\{t=T_j-1\}}
\operatorname{clip}(r_j,-c,c),
& t<T_j
\\[10pt]
0,
& t\geq T_j
\end{cases}
}
\]

代入你的参数 \(\beta=0.1\)、\(c=0.2\)：

\[
R_{j,t}
=
-0.1
\left(
\ell^{\mathrm{old}}_{j,t}
-
\ell^{\mathrm{ref}}_{j,t}
\right)
+
\mathbf{1}_{\{t=T_j-1\}}
\operatorname{clip}(r_j,-0.2,0.2)
\]

其中指示函数：

\[
\mathbf{1}_{\{t=T_j-1\}}
=
\begin{cases}
1,&t=T_j-1\\
0,&\text{其他位置}
\end{cases}
\]

表示 **Reward Model 的整体评分只加到最后一个有效动作位置**。

## 第 33 轮 · 提问 · 2026-12-24 08:31:18

为啥R由两部分组成

### 回答 · kimi-k3.1-pro · 2026-12-24 08:31:18 → 2026-12-24 08:31:51

因为这两个部分负责**两个不同的目标**：

> **Reward Model 奖励负责“让回答变好”，KL 约束负责“别让新模型偏离原模型太远”。**

## 1. 整体回答奖励：告诉模型“什么是好回答”

\[
\operatorname{clip}(r_j,-0.2,0.2)
\]

这是 Reward Model 对完整回答的评价，例如：

- 回答是否有帮助；
- 是否符合人类偏好；
- 是否答非所问；
- 是否流畅、合理。

它回答的是：

> **这段回答最终有多好？**

如果只有 KL，没有这部分奖励，Actor 只会被要求“靠近 Ref”，却没有动力把回答写得更好。

## 2. KL 奖励：防止为了高奖励而变得异常

\[
-\beta
\left(
\ell^{\mathrm{old}}_{j,t}
-
\ell^{\mathrm{ref}}_{j,t}
\right)
\]

它比较 Actor 和 Ref 对同一个 token 的预测概率，约束 Actor 不要一下子偏离参考模型太多。

如果只有 Reward Model 奖励，没有 KL，Actor 可能会：

- 找到奖励模型的漏洞，也就是 reward hacking；
- 生成奇怪但碰巧能取得高分的文本；
- 语言风格和能力发生剧烈变化；
- 训练波动过大，甚至崩溃。

它回答的是：

> **为了提高奖励，模型是不是变得太离谱了？**

## 为什么整体奖励只放在最后一个 token

因为 Reward Model 只有看到完整回答后，才能给出整体评价：

```text
写回答的过程中：还不知道整段回答是否完整、合理
回答结束后：才能给整段回答评分
```

所以代码将整体评分加到最后一个有效动作：

\[
t=T_j-1
\]

如果把它加到每个 token，一条回答有 \(T\) 个 token，整体评分就会被重复计算约 \(T\) 次，还会不合理地改变不同长度回答的奖励尺度。

虽然评分只加在末尾，后面的 **GAE 反向递推**会将这个终局信号传播到前面的动作，因此前面的 token 也能参与学习。

一句话总结：

```text
Reward Model：指引优化方向——什么样的回答更好
KL 约束：控制变化幅度——不要偏离参考模型太远
```

两者结合，就是：

> **既希望回答越来越好，又希望模型训练稳定、保持原有基本能力。**

## 第 34 轮 · 提问 · 2026-12-24 08:40:02

advantages, returns = get_advantages_and_returns(value, rewards, action_mask, gamma=0.1, lambd=0.2) 这个的公式是什么

### 回答 · kimi-k3.1-pro · 2026-12-24 08:40:02 → 2026-12-24 08:40:50

这行代码使用的是 **GAE（Generalized Advantage Estimation，广义优势估计）**，输入是：

- \(V_t\)：Critic 对第 \(t\) 个位置的价值估计；
- \(R_t\)：上一步 `compute_rewards()` 得到的奖励；
- \(\gamma=0.1\)：折扣因子；
- \(\lambda=0.2\)：GAE 的递推系数。

## 1. 计算 TD 残差

\[
\boxed{
\delta_t
=
R_t+\gamma V_{t+1}-V_t
}
\]

代入 \(\gamma=0.1\)：

\[
\delta_t=R_t+0.1V_{t+1}-V_t
\]

它表示：

> 当前实际奖励加上下一状态价值，与 Critic 当前预测之间差多少。

## 2. 从后向前递推 Advantage

边界条件为：

\[
\hat A_T=0,\qquad V_T=0
\]

然后：

\[
\boxed{
\hat A_t
=
\delta_t+\gamma\lambda\hat A_{t+1}
}
\]

代入参数：

\[
\gamma\lambda=0.1\times0.2=0.02
\]

所以：

\[
\boxed{
\hat A_t=\delta_t+0.02\hat A_{t+1}
}
\]

展开后等价于：

\[
\boxed{
\hat A_t
=
\sum_{k=0}^{T-1-t}
(\gamma\lambda)^k\delta_{t+k}
}
\]

也就是：

\[
\hat A_t
=
\delta_t
+0.02\delta_{t+1}
+0.02^2\delta_{t+2}
+\cdots
\]

## 3. 计算 Returns

代码中：

\[
\boxed{
G_t=\hat A_t+V_t
}
\]

其中 \(G_t\) 就是 `returns`，作为 Critic 后续训练的回归目标。

它还可以写成：

\[
\boxed{
G_t
=
R_t+\gamma
\left(
V_{t+1}+\lambda\hat A_{t+1}
\right)
}
\]

代入参数：

\[
G_t
=
R_t+0.1
\left(
V_{t+1}+0.2\hat A_{t+1}
\right)
\]

## 最后一个有效动作

在最后一个有效位置 \(T-1\)，因为：

\[
V_T=0,\qquad \hat A_T=0
\]

所以：

\[
\delta_{T-1}=R_{T-1}-V_{T-1}
\]

\[
\hat A_{T-1}=R_{T-1}-V_{T-1}
\]

\[
G_{T-1}
=
\hat A_{T-1}+V_{T-1}
=
R_{T-1}
\]

## `action_mask` 的作用

计算前，代码先执行：

\[
V_t\leftarrow V_t\,m_t,
\qquad
R_t\leftarrow R_t\,m_t
\]

其中 \(m_t\) 是 `action_mask`。因此 PAD 位置的价值和奖励都变成 0，不参与有效训练。

简单理解：

- **`advantages`**：告诉 Actor 这个动作比 Critic 预期好多少；
- **`returns`**：告诉 Critic 这个状态的价值应该调整成多少。

你当前的 \(\gamma\lambda=0.02\)，所以未来位置的 TD 残差衰减得非常快，当前 Advantage 主要由眼前一两步决定。

## 第 35 轮 · 提问 · 2026-12-24 08:47:09

画图 展示一下GAE的流程 动图 公式用Latex排版

### 回答 · kimi-k3.1-pro · 2026-12-24 08:47:09 → 2026-12-24 08:49:54

动画先固定：

\[
R=(0,0,0,1),\qquad V=(0,0,0,0),\qquad \gamma=0.1,\qquad \lambda=0.2
\]

这样最容易观察终局奖励怎样从右向左传播。通用递推公式是：

\[
\delta_t=R_t+\gamma V_{t+1}-V_t
\]

\[
\hat A_t=\delta_t+\gamma\lambda\hat A_{t+1}
=\delta_t+0.02\hat A_{t+1}
\]

\[
G_t=\hat A_t+V_t
\]

这个示例中，终局奖励每向前传播一步，就乘一次：

\[
\gamma\lambda=0.02
\]

所以：

\[
\hat A_3=1
\]

\[
\hat A_2=0.02\times1=0.02
\]

\[
\hat A_1=0.02\times0.02=0.0004
\]

\[
\hat A_0=0.02\times0.0004=0.000008
\]

也就是：

\[
\boxed{
\hat A_0=(\gamma\lambda)^3\delta_3
=0.02^3\times1
=0.000008
}
\]

由于示例中 \(V_t=0\)，所以：

\[
G_t=\hat A_t+V_t=\hat A_t
\]

真实训练时 Critic 的 \(V_t\) 通常不为零，因此每一步都要先计算：

\[
\delta_t=R_t+0.1V_{t+1}-V_t
\]

再递推：

\[
\hat A_t=\delta_t+0.02\hat A_{t+1},
\qquad
G_t=\hat A_t+V_t
\]

本轮生成的交互图：

- [gae_backward_recursion_animation](widgets/24_gae_backward_recursion_animation.html)

## 第 36 轮 · 提问 · 2026-12-24 08:54:13

恢复到之前的吧 这版我还是你自己愿意看吗不满意

![msg67_1_7f8bb986.png](attachments/msg67_1_7f8bb986.png)

### 回答 · kimi-k3.1-pro · 2026-12-24 08:54:13 → 2026-12-24 08:54:43 · aborted

## 第 37 轮 · 提问 · 2026-12-24 08:54:54

你自己愿意看吗

![msg69_1_2912038a.png](attachments/msg69_1_2912038a.png)

### 回答 · kimi-k3.1-pro · 2026-12-24 08:54:54 → 2026-12-24 08:57:20

不愿意。这版太密、太小，像一张调试表，**公式、动画和重点没有形成一条视觉主线**，我也不满意。

我撤回这种布局，恢复之前的 **“左侧主演示＋右侧公式卡片”** 风格，并把每一步只聚焦到一个位置。

这版只保留一条主线：**当前算哪一个位置、公式如何代入、奖励怎样传向左一位**。不再把所有变量同时塞在小格子里。

本轮生成的交互图：

- [gae_visual_recursion_restored](widgets/25_gae_visual_recursion_restored.html)

## 第 38 轮 · 提问 · 2026-12-24 08:58:13

举一个例子 假设我啥都不会 用真实场景 输入输出是什么意思

### 回答 · kimi-k3.1-pro · 2026-12-24 08:58:13 → 2026-12-24 08:58:33 · aborted

### 回答 · gemini-4-hydrogen · 2026-12-24 08:58:37 → 2026-12-24 08:59:36

我们完全不讲公式，就拿你代码里的第一道题：**“请问1+1等于多少？”** 来打个比方。

假设 AI 回答了三个词，后面还跟着一个用来对齐长度的空白格子：

```text
第 0 步：说出“答案”
第 1 步：说出“是”
第 2 步：说出“2”     ← 终于答对了！裁判给最后一步打了 1.00 分
第 3 步：PAD          ← 空白占位符，AI 实际没说话
```

你可以把训练过程想象成**“学生答题 + 老师估分 + 赛后复盘”**：

- **Actor（学生）**：负责一个词一个词往外说答案。
- **Critic（老师）**：在学生每说出一个词时，当场猜“按目前这样说下去，最后大概能拿多少分？”
- **GAE（赛后复盘）**：等整句话说完了、裁判总分也出来了，**从后往前复盘每一步说得好不好**。

---

## 一、输入是什么意思？（复盘前交上去的四样东西）

```python
advantages, returns = get_advantages_and_returns(
    value,        # 输入 1：老师每一步的“事前猜测”
    rewards,      # 输入 2：每一步“实际拿到手的分”
    action_mask,  # 输入 3：哪几步是真说话，哪几步是空白
    gamma=0.1,    # 输入 4：后面的好坏传到前面打几折
    lambd=0.2     # 输入 4：复盘看多远的记忆系数
)
```

把上面那个回答代进去，输入长这样：

| 步数 | 说出的词 | `value`（老师事前猜测） | `rewards`（实际到手得分） | `action_mask`（是否真说话） |
|---|---|---:|---:|---:|
| 第 0 步 | 答案 | 猜 `0.00` 分 | 过程分 `0.00` | `1`（真词） |
| 第 1 步 | 是 | 猜 `0.02` 分 | 过程分 `0.00` | `1`（真词） |
| 第 2 步 | 2 | 猜 `0.50` 分 | 终局分 `1.00` | `1`（真词） |
| 第 3 步 | PAD | 随便什么数 | 随便什么数 | `0`（空白，全部清零） |

**简单记输入：**
- `value` 是**事前猜的分数**（写之前心里没底，瞎猜或估的）。
- `rewards` 是**事后实际拿到的分数**（裁判打完分后才知道）。
- `action_mask` 用来把最后的空白格屏蔽掉，免得 AI 被空白格误导。

---

## 二、输出是什么意思？（复盘完拿到的两张成绩单）

GAE 从第 2 步倒着算回第 0 步后，输出两个和回答一样长的列表：

### 1. `advantages` —— “这一步比事前预料的好多少？”（超常发挥度）

它算出来是：

```text
[ +0.0028,  +0.04,  +0.50,  0 ]
   “答案”    “是”    “2”    PAD
```

它代表**惊喜程度**：

- **正数（比如 `+0.50`）**：老师原本只猜值 `0.50` 分，结果实际拿了 `1.00` 分，**比预料的好太多了！**
- **如果是负数（比如 `-0.30`）**：实际拿分比事前预料的还差，属于**发挥失常**。

**它拿去干嘛？—— 专门用来教 Actor（学生）。**  
正数越大，就越鼓励学生：“刚才说出‘2’这一步太棒了，以后遇到这类题，更要大胆说出这个词！”；前面的“是”和“答案”因为给最终答对做了铺垫，也分别分到了 `+0.04` 和 `+0.0028` 的小功劳。

---

### 2. `returns` —— “复盘之后，这一步实际值多少分？”（修正后的标准答案）

它算出来是：

```text
[ 0.0028,  0.06,  1.00,  0 ]
  “答案”   “是”   “2”   PAD
```

看最后第 2 步“2”就最明显了：
- 老师事前只猜它值 **`0.50` 分**；
- 赛后复盘一看，它直接拿了 **`1.00` 分**；
- 所以 `returns` 告诉老师：“别猜 `0.50` 了，这一步**其实值 `1.00` 分**！”

**它拿去干嘛？—— 专门用来教 Critic（老师）。**  
后面训练时，Critic 会拿自己的猜测 `0.50` 去和 `1.00` 对比，慢慢把自己的估分能力调准。第 1 步原本猜 `0.02`，复盘觉得值 `0.06`，也是拿 `0.06` 当老师的新目标。

---

### 3. 为什么第 3 步 PAD 输出全是 `0`？

因为 `action_mask` 在第 3 步是 `0`，表示这格只是把句子对齐用的空白占位符，AI 并没有真正选择说这个词。所以复盘直接跳过它，既不表扬也不批评，不让空白格污染训练。

---

## 一句话总结

- **输入**：每一步**事前猜的分数**（`value`）+ **实际拿到的分数**（`rewards`）。
- **输出**：
  - `advantages` = **惊喜多少**（实际比猜的好多少）→ 用来告诉 **Actor** 以后多说哪些词、少说哪些词；
  - `returns` = **实际值多少分**（事前猜的 + 惊喜）→ 用来告诉 **Critic** 下次估分要往哪改。

本轮生成的交互图：

- [gae_plain_example_diagram](widgets/26_gae_plain_example_diagram.html)

## 第 39 轮 · 提问 · 2026-12-24 08:59:50

中间过程为啥不画

### 回答 · gemini-4-hydrogen · 2026-12-24 08:59:50 → 2026-12-24 09:00:48

补上了！上面这张动画专门把中间每一步“**先算当场落差，再接住后面传回的功劳，最后修正总分**”的倒推过程演了一遍。

如果你仔细看这几个数字怎么来的，其实每一步就固定干三件事：

1. **算落差（$\delta$）**：`实际拿到的分 + 0.1 × 下一步原来的猜分 - 自己原本的猜分`。  
   比如第 1 步说出“是”时，本来只猜 `0.02`，但说完后进入第 2 步、第 2 步本身值 `0.50`（打一折变成 `0.05`），落差就是 `0 + 0.05 - 0.02 = +0.03`。
2. **接功劳（$A$）**：`自己的落差 + 0.02 × 后一步的惊喜`。  
   第 2 步“2”的惊喜是 `+0.50`，它把 `2%`（也就是 `+0.01`）传给前一步“是”，所以“是”的总惊喜就是 `+0.03 + 0.01 = +0.04`。
3. **定真值（$G$）**：`原来的猜分 + 总惊喜`。  
   “是”原本猜 `0.02`，加上惊喜 `+0.04`，复盘后就觉得它实际值 `0.06` 分。

第 0 步“答案”也是按完全一样的套路，从第 1 步接过 `2%` 的功劳，算出 `+0.0028`。你可以点上面的“下一步”一步步对照着看。

本轮生成的交互图：

- [gae_plain_intermediate_process](widgets/27_gae_plain_intermediate_process.html)

## 第 40 轮 · 提问 · 2026-12-24 09:03:43

你为啥解释的这么绕

### 回答 · gemini-4-hydrogen · 2026-12-24 09:03:43 → 2026-12-24 09:04:02

确实是我讲绕了。刚才为了硬套你代码里的 `gamma=0.1`、`lambd=0.2`，还把 $\delta$、$A$、$G$ 三个公式全塞进来，搞出一堆 `0.0028` 这种小数，把最简单的道理淹没了。

忘掉刚才那些小数，用人话、拿整数只讲一遍：

假设 AI 回答分 3 步，最后拿了 **100 分**（`rewards`）。  
系统一开始猜它只能拿 **60 分**（`value`）。

**GAE 就干一件事：算“实际比猜的多了多少”，然后从最后一步往前分功劳。**

1. **最后一步**：实际 100 − 猜的 60 ＝ **+40 分**（超常发挥！）
2. **前一步**：功劳往前传一点，分到 **+20 分**
3. **第一步**：再往前传一点，分到 **+10 分**

**最后给你两个输出：**

- **`advantages` = `[+10, +20, +40]`（每步超常发挥多少）**  
  拿去教 **Actor（说话的）**：正数说明这几步选得好，以后继续这么说；如果是负数，说明不如预期，以后少这么说。
- **`returns` = 原猜分 + advantages = `[70, 80, 100]`（实际值多少分）**  
  拿去教 **Critic（猜分的）**：你之前猜 60 分猜低了，复盘完实际值这么多，下次猜准点！

至于你代码里的 `gamma=0.1` 和 `lambd=0.2`，说白了就只是规定**“功劳往前传时要打几折”**（传得越往前剩得越少），核心逻辑就上面这几句话。

## 第 41 轮 · 提问 · 2026-12-24 09:05:33

画图

### 回答 · gemini-4-hydrogen · 2026-12-24 09:05:33 → 2026-12-24 09:06:24

一张图看清全部流程：

- **输入**：第 1、2、3 步原本都猜 **60**，答完后第 3 步实际拿了 **100**。
- **中间**：第 3 步比猜的多了 **+40**，从后往前分别给第 2 步、第 1 步分功劳（**+20**、**+10**）。
- **输出**：
  - `advantages`（`[+10, +20, +40]`）→ 拿去教 **Actor** 多说好词；
  - `returns`（`[70, 80, 100]`）→ 拿去教 **Critic** 下次猜准分数。

本轮生成的交互图：

- [gae_simple_integer_flow](widgets/28_gae_simple_integer_flow.html)

## 第 42 轮 · 提问 · 2026-12-24 09:11:16

猜什么

### 回答 · gemini-4-hydrogen · 2026-12-24 09:11:16 → 2026-12-24 09:11:35

猜的是：**“照现在这么写下去，等整句话全写完，裁判最终会给多少分？”**

这个“猜分数”的工作，代码里由 **`critic_model`（价值模型）** 来干，算出来的就是 **`value`**。

拿“请问1+1等于多少？”举例，Critic 每一步看着当前写出的内容去猜最终总分：

1. AI 刚写出 **`“答案”`**  
   Critic 看着 `“请问1+1等于多少？答案”`，心里猜：**“照这开头，写完大概值 60 分。”**
2. AI 接着写出 **`“是”`**  
   Critic 看着 `“请问1+1等于多少？答案是”`，心里猜：**“照这势头，写完大概值 60 分。”**
3. AI 写完 **`“2”`**  
   等全写完了，**Reward Model（真裁判）** 终于出场打分：**100 分！**

---

**为什么要多此一举先“猜”一个分？**

因为训练需要对比。如果只知道最后拿了 100 分，不知道原本预期多少，就不知道这步到底算不算超常发挥：

- 原本只猜 **60 分**，实际拿了 **100 分** $\rightarrow$ **比预料好 40 分**（值得大力表扬！）
- 如果原本猜 **99 分**，实际拿了 **100 分** $\rightarrow$ **才多 1 分**（正常发挥，微调就行）
- 如果原本猜 **80 分**，实际拿了 **50 分** $\rightarrow$ **比预料差 30 分**（说明写歪了，要惩罚）

一句话：**`value` 就是 Critic 盯着“半成品回答”提前押宝的预期最终得分。**
