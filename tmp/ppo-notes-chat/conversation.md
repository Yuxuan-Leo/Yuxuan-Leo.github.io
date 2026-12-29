# PPO笔记右边含义

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`b1be2e4c-0f07-4c1a-8bfa-36bc4a429ae1`  
> 导出时间：2026-12-29 11:18:00（北京时间）  
> 最后更新：2026-12-29 10:36:49（北京时间）  
> 11 轮提问、11 次回答、7 个交互图、12 个附件

---

## 第 1 轮 · 提问 · 2026-12-29 09:10:32

右边的是什么意思  # 零基础学习强化学习算法：PPO

- 视频：[BV1iz421h7gb](https://www.bilibili.com/video/BV1iz421h7gb/) · UP 主「RethinkFun」
- 时长：31 分 01 秒（1861s），单 P
- 来源：B 站无官方/CC 字幕、也无自动字幕，本文字幕由本地 **faster-whisper large-v3**（CUDA int8_float16）识别后整理
- 原始产物：`transcript.jsonl`（分段）、`transcript_timed.txt`（带时间戳）、`transcript_plain.txt`（无时间戳纯文本）
- 说明：ASR 有少量同音字/符号误识别，已按上下文修正（如「py」→「π」、「sigma」→「δ」、「theta 套」→「θ」、「大圆/大元模型」→「大语言模型」、「tri-tribe」→「trajectory」、「PPOR」→「PPO」；「log 底数为 1」应为「底数大于 1」）

---

这个视频假设你已经具备机器学习和深度学习的基础知识，但没有接触过强化学习。它只讲学习 PPO 算法所必需的强化学习知识，目的是让你在最短时间内理解 PPO 背后的思想与实现细节。

## 1. 强化学习的基础概念：以超级玛丽为例

**环境（Environment）**：运行中的超级玛丽，既包括你看到的游戏画面，也包括你看不到的游戏后台程序。它负责产生画面、根据你的动作切换画面、生成敌人和奖励、决定游戏是否结束等等。我们不了解 Environment 的实现细节，只能通过它设计的规则与它交互。

**智能体（Agent）**：它观察环境，并根据自己的策略做出动作，争取尽可能多的游戏得分。人玩的时候，这个策略由你给出；强化学习就是让程序自己学出一个策略，尽可能多地获得环境给的奖励。

**状态（State）与观测（Observation）**：State 是游戏当前的状态，Agent 根据当前状态做决策。Observation 是 State 的一部分：有的游戏里 Agent 的视野不是全视野，只能看到整个状态的一部分。在超级玛丽里，可以近似认为 State 等于 Observation，后面统一用 State。

**动作（Action）与动作空间（Action Space）**：Action 就是 Agent 做出的动作。在超级玛丽里，Agent 根据当前 State 和策略决定做什么动作；动作有向左、向右、跳跃（对应按键 up），所以动作空间是 `{left, right, up}`。

**奖励（Reward）**：Agent 做出动作后，环境给它奖励或惩罚。例如吃到金币给 10 分，吃到蘑菇给 20 分，被怪物打死得 −100 分，通关得 100 分。reward 的值可以参考游戏里的实际计分，也可以完全由你自己定义。最终 Agent 会尽可能让得到的 reward 之和最大。reward 定义的好坏，很大程度上会影响模型训练。

**策略（Policy）**：策略函数 π 的输入是 State，输出是 Action 的概率分布。比如给定状态 s_t，策略给出向左的概率 0.1、跳跃 0.2、向右 0.7。在强化学习训练和推理时，一般并不直接执行概率最大的动作，而是按概率分布采样动作。原因有两点：第一，训练时要让模型探索各种动作的可能性，才能学到更好的策略；第二，推理时保持输出多样性也很有价值——玩剪刀石头布不能每次都出同一种拳，大模型聊天时同一个问题每次回答得一模一样也有些无趣。（不过，下棋、解数学题这类追求最优解的任务，推理时通常取概率最大的动作。）

**轨迹（Trajectory）**：一般记作 τ，表示一连串状态和动作的序列，也被叫作 episode 或 rollout。游戏初始状态是 s₀，Agent 做出动作 a₀，状态切换到 s₁，然后做出 a₁，依此类推，直到游戏结束。下一个状态 s_{t+1} 与上一个状态 s_t 和动作 a_t 有关。状态转移有两种：一种是确定性的，给定 s_t 和 a_t 就唯一得到 s_{t+1}——比如大语言模型生成时，状态是已生成的 token 序列，当前动作是生成下一个 token，生成后序列加上新 token，就成为下一个状态；另一种是不确定的，比如开宝箱，宝箱里的宝物是随机的。

**回报（Return）**：从当前时刻到游戏结束的 reward 累积和。Return 很重要：在每一个状态 s_t，Agent 不应追求当前这一步的 reward 最大，而应追求 Return 最大，也就是要有长远考虑。

## 2. 期望复习与强化学习的目标

先复习统计学里期望的定义。老师告诉你，小明考试有 20% 的概率考 80 分、80% 的概率考 90 分，那么期望是 `0.2×80 + 0.8×90 = 88` 分。另一种办法是让小明考 N 次，然后统计平均成绩。准确地说，期望是每个可能结果的概率与其结果值乘积之和：`E[X] = Σ_x x·P(x)`。它约等于从分布 P 中采样 X，采样 N 次后求平均；这里是约等于，因为只有当 N 趋于无穷大时才真正相等。

那么强化学习的目的是什么？就是训练一个策略神经网络 π_θ，在所有状态 s 下给出相应的 action，让得到的 return 的期望最大。换一种说法：训练一个策略神经网络 π_θ，在所有可能的 trajectory 中，让得到的 return 的期望最大。

用数学写出来：trajectory τ 服从分布 p_θ，θ 是我们要训练的策略网络参数；游戏的 trajectory 由我们的决策网络决定。我们希望神经网络在参数 θ 的作用下，τ 获得的 return 的期望尽可能大。按照期望的定义：

`J(θ) = E_{τ~p_θ}[R(τ)] = Σ_τ R(τ)·p_θ(τ)`

其中 R(τ) 是整条轨迹的 return。

## 3. 策略梯度：让高回报的动作更常出现

怎么让这个期望尽可能大？可以用梯度上升。我们先计算梯度。能改变的只有神经网络的参数（环境给的 reward 我们改不了），所以对 θ 求梯度。接下来做一个数学变换：乘以 `p_θ(τ)` 再除以 `p_θ(τ)`，把 `∇_θ p_θ(τ)` 凑成 `p_θ(τ)·∇_θ log p_θ(τ)`。这样就出现了数学期望的形式。于是可以把期望写成约等于采样 N 条轨迹求平均的形式，从而去掉概率值的部分；再用 log 函数的求导公式，可以化简为：

`∇_θ J(θ) = E_{τ~π_θ}[ R(τ) · Σ_t ∇_θ log π_θ(a_t|s_t) ]`

为什么轨迹的概率能这样写？这里假设下一个状态完全由当前状态和当前动作决定（状态转移与 θ 无关），那么一条 trajectory 的概率，就是这条轨迹里所有状态下给出对应 action 的概率的连乘：

`p_θ(τ) = ∏_t π_θ(a_t|s_t)`

log 内的连乘等于 log 的连加，于是 `∇_θ log p_θ(τ) = Σ_t ∇_θ log π_θ(a_t|s_t)`。整理后的最终表达式，就是用这个梯度乘以学习率，去更新神经网络里的参数——这就是 **policy gradient**（策略梯度算法）。

去掉对 θ 的求导，看看整理后的目标表达式：

`J(θ) 的目标项 ≈ E_{τ~π_θ}[ R(τ) · Σ_t log π_θ(a_t|s_t) ]`

它的意义很直观，由两部分构成：第一部分是一条 trajectory 得到的 return；第二部分是每一步根据当前 state 做出 action 的概率，然后取对数。因为 log 的底数大于 1，它是单调递增的，所以这个表达式的直观意义是：如果一条 trajectory 得到的 return 大于 0，就增大这条 trajectory 里所有状态下采取当前 action 的概率；如果 return 小于 0，就减小这些状态下采取当前 action 的概率。

## 4. 实际训练循环与 on-policy 的问题

实际怎么训练一个 policy network？首先定义 loss 函数——在需要最大化的目标函数前加负号，让优化器去最小化它。我们定义一个卷积神经网络，输入是当前游戏画面（state），经过卷积处理后，输出层有三个神经元，经 softmax 后代表三个动作的概率，这就是 loss 里概率的部分。然后让这个神经网络连续玩 N 场游戏，得到 N 条 trajectory 和 N 场的 return，这就是 loss 里 return 的部分。注意：每一步的 action 是按概率采样出来的，不是取最大值。这样 loss 里需要的值就都有了，可以做一个 batch 的训练，更新 policy 网络。更新完网络，再玩 N 场游戏采集数据，再训练一个 batch，这样往复循环。

这种更新策略叫作 **on-policy**：采集数据用的 policy 和训练的 policy 是同一个。问题在于大部分时间都在采集数据，训练非常慢。这正是 PPO 算法要解决的问题。

## 5. 降低方差：return-to-go、折扣与 baseline

刚才的直观意义还有改进空间。

**第一点**：是否增大或减小在状态 s 下做动作 a 的概率，应该看做了这个动作**之后**到游戏结束累积的 reward，而不是整条 trajectory 累积的 reward。因为一个动作只能影响它后面的 reward，不能影响它之前的。

**第二点**：这是对第一点的一点修正——一个动作可以对接下来 reward 产生影响，但可能只影响接下来几步，而且影响会逐步衰竭；后面的 reward 更多是由它当时的动作影响的。

针对这两点修改公式：第一，对 reward 求和不是对整个 trajectory 求和，而是从当前步 t 到 trajectory 结束求和；第二，引入衰减因子 γ（γ<1），距离当前步 t 越远，当前动作对 reward 的影响越小，于是下一步 reward 乘 γ，下下步乘 γ²，依此类推。修改后的 return 记作 R_t：

`R_t = r_t + γ·r_{t+1} + γ²·r_{t+2} + …`

总的思想是让 R_t 尽可能表现当前动作对整个 trajectory return 的影响，去掉其他因素的影响。

还有一种情况会影响算法稳定性，那就是“好的局势”和“坏的局势”。比如在好的局势下，不论你做什么动作都能得到正的 reward；反过来在坏的局势下，不论做什么动作都会得到负 reward。以好的局势为例，所有动作都能得到正的 reward，算法就会增加所有动作的概率——reward 大的动作概率增加得多一些，但这样训练很慢。最好是让相对好的动作概率增加、相对差的动作概率减小，训练就会快很多。办法是给所有动作的 return 都减去一个 baseline，这样就能反映动作相对其他动作的价值了。对于坏的局势也一样：只要 baseline 选得合适，即使在好的局势和坏的局势下，动作得到的 return 也会变成有正有负。于是我们在公式里再减去一个 baseline：

`A ≈ R_t − baseline`

这个 baseline 怎么确定？后面会讲，它也需要用神经网络来估算。这就是 **actor-critic** 算法：用来做动作的神经网络是 actor，负责做动作，就像体操运动员；给体操运动员的动作打分裁判是 critic 网络，用来评估 actor 动作的好坏。

## 6. 价值函数、优势函数与 GAE

### 6.1 动作价值、状态价值、优势函数

前面每一步 action 的 return，都是累加它后面的 reward 并逐步衰减，但这也是通过具体采样得到的值。具体采样有个问题：需要无限多次才能准确反映当前 action 的好坏；如果只采样一条 trajectory，方差很大，训练不稳定。能不能有一个函数帮我们估计这个 action 可以得到 return 的期望？这就是 **动作价值函数**（action value function）：

`Q_θ(s,a) = E[ return | s_t=s, a_t=a ]`

它反映一个动作的价值。另一个是 **状态价值函数**（state value function）：

`V_θ(s) = E[ return | s_t=s ]`

它表示在状态 s 下，不论做任何动作，得到的 return 的期望值，反映这个状态的价值。

最后一个概念是 **优势函数**（advantage function）：在状态 s 下做出动作 a，比其他动作能带来多少优势，公式就是动作价值函数减去状态价值函数：

`A_θ(s,a) = Q_θ(s,a) − V_θ(s)`

这很好理解：做出某一个具体动作得到的回报，比这个状态的期望回报多出的差值，就是这个动作相对其他动作的优势。原来公式里“当前动作带来的 return 减去 baseline”，实际上就是想表达优势函数的意思。有了优势函数的定义，就可以进一步替换之前公式里的 return − baseline。

### 6.2 多步优势估计与 δ_t

下面看怎么计算优势函数。由定义它是动作价值函数减去状态价值函数，所以先看 Q 和 V 的关系。这个等式也很好理解：

`Q(s_t,a_t) = r_t + γ·V(s_{t+1})`

在 s_t 时刻做出动作 a_t，期望得到的 return 等于这一步得到的 reward r_t，加上衰减系数 γ 乘以下一个状态 s_{t+1} 的状态价值。把它代入优势函数：

`A(s_t,a_t) = Q(s_t,a_t) − V(s_t) = r_t + γ·V(s_{t+1}) − V(s_t)`

这样，原来需要训练两个神经网络（拟合动作价值函数和状态价值函数），现在变成只需要训练一个代表状态价值的函数就可以了。上面是对 reward 进行一步采样：因为在动作价值函数里状态和动作都是固定的，得到的 reward 也是固定的，所以上面公式推导都是等号。

下面想对状态价值函数也进行 action 和 reward 采样。对 trajectory 下一步的 action 和 reward 进行采样，s_{t+1} 的状态价值函数就约等于 r_{t+1} 加上 γ 乘以 s_{t+2} 的状态价值函数，依此类推。于是优势函数可以一步采样、两步采样、三步采样，或者全部采样。采样的步数越多，方差越大，但偏差越小；采样的步数越少，越多的 return 由状态价值函数估算，越能反映 return 的期望，方差越小，但系统偏差越大。

为了让式子简洁，定义一个中间变量 δ_t（TD 误差）：

`δ_t = r_t + γ·V(s_{t+1}) − V(s_t)`

它表示在 t 步执行特定动作带来的优势；那么 δ_{t+1} 表示在 t+1 步采取特定动作带来的优势。把一步采样、两步采样、三步采样的优势公式用 δ_t 表示后，可以写成简洁的递归形式：

`A^{(k)}_t = δ_t + γ·δ_{t+1} + γ²·δ_{t+2} + … + γ^{k−1}·δ_{t+k−1}`

= `(Σ_{i=0}^{k−1} γ^i·r_{t+i}) + γ^k·V(s_{t+k}) − V(s_t)`

这里可以暂停下来进行推导。

### 6.3 GAE：小孩子才做选择，我全都要

那么计算优势函数时，应该采样几步呢？**GAE** 的答案是：“小孩子才做选择，我全都要。”它给一步采样、两步采样、三步采样分配不同的权重，然后把它们加和，来表示最终的 GAE 优势函数。比如 λ 取 0.9 时，一步采样的权重为 0.1，两步采样为 0.09，三步采样为 0.081（即权重 `(1−λ)·λ^{k−1}`）。把 δ_t 表达式代入 GAE，整理时会发现其中有等比数列，用等比数列求和公式后得到：

`A^{GAE(γ,λ)}_t = Σ_{l=0}^{∞} (γλ)^l · δ_{t+l}`

它表示在状态 s_t 时做动作 a_t 的优势，并平衡了采样不同步数带来的方差与偏差问题。

### 6.4 来之不易的几个公式与价值网络

到这里，几个核心公式：

1. δ_t：`δ_t = r_t + γ·V(s_{t+1}) − V(s_t)`
2. GAE 优势函数：`A_t = Σ_{l=0}^{∞} (γλ)^l·δ_{t+l}`
3. 策略梯度的优化目标：`J(θ) ≈ E[ Σ_t A_t · log π_θ(a_t|s_t) ]`（让这个函数值越大越好）

状态价值函数用一个神经网络来拟合，一般它可以和策略函数共用网络参数，只是最后一层不同：状态价值函数的最后一层只要输出一个单一的值，代表当前状态的价值即可。怎么训练价值网络？统计从当前步到 trajectory 结束的所有 reward 的衰减加和作为 label，衰减系数由 γ 控制，让价值网络去拟合这个 return 值即可。

## 7. PPO：用重要性采样复用数据

有了上面的知识准备，可以来学 PPO 了。

之前讲过 on-policy 训练模式：采集数据用的策略和训练的策略是同一个。这带来的问题是采集的数据只能用一次就得丢弃，重新采集再训练，训练速度非常慢。如果训练用的模型和采集数据的模型不是同一个，并且采集的数据可以多次用来训练，就能大大提高训练速度。

先看一个例子。老师针对小明的表现表扬或批评小明：如果老师表扬小明，小明就加强被表扬的行为；如果批评小明，小明就减少被批评的行为。这就是 on-policy 训练过程，因为老师表扬/批评的是小明，小明调整的也是小明自己言行的 policy。那对于其他同学呢？他们能根据老师对小明的表扬或批评，调整自己言行的 policy 吗？当然可以：同学们可以参考老师对小明的批评或表扬，调整自己的 policy，这就是 **off-policy**。如果老师批评小明上课玩手机，你上课玩手机的概率比小明还多，那你调整自己玩手机行为的幅度就应该比小明更大；如果你玩手机的概率比小明少，调整幅度就比小明小一些。

**重要性采样**。我们想求 `f(x)` 的期望，其中 x 服从分布 p：

`E_{x~p}[f(x)] = Σ_x f(x)·p(x)`

如果只能从分布 q 采样，就乘以 `q(x)` 再除以 `q(x)`，等式不变：

`E_{x~p}[f(x)] = Σ_x f(x)·(p(x)/q(x))·q(x) = E_{x~q}[ f(x)·p(x)/q(x) ]`

其含义是：在 q 分布下采样，计算 `f(x)·p(x)/q(x)` 的期望，结果等于在 p 分布下采样计算 f(x) 的期望。进一步，转化后的期望约等于：x 服从 q 分布，采样 N 条记录然后求平均。这里有一个前提：在 p(x)>0 的 x 上必须有 q(x)>0；而且 p 和 q 差别很大时，重要性权重的方差会很大，训练会不稳定。

**用旧策略的数据更新新策略**。用重要性采样来更新目标函数的梯度公式，就可以把 on-policy 训练替换成 off-policy 训练。用一个参考策略（旧策略，记作 θ′）来采样，计算参考策略 θ′ 的优势函数，然后用它来更新训练策略 θ；只需要在公式里加上重要性采样系数：

`r_t(θ) = π_θ(a_t|s_t) / π_θ′(a_t|s_t)`

这个公式也很符合直觉。用老师教育学生的例子：θ′ 是小明的策略，θ 是你的策略，θ′ 的优势函数就是老师对小明的批评或表扬。你不能直接拿老师对小明言行的批评或表扬来更新你自己的言行准则——比如小明上课玩手机被老师批评，小明玩手机的概率是 10%，你玩手机的概率是 20%，那么你在更新自己玩手机这个行为时，强度应该是小明的二倍才对。

接着根据 log 函数的求导公式，把表达式整理后就是带重要性权重的梯度：

`∇_θ J(θ) = E_{τ~π_θ′}[ Σ_t r_t(θ)·A^{π_θ′}(s_t,a_t)·∇_θ log π_θ(a_t|s_t) ]`

这个公式是梯度公式；去掉求梯度并在前面加上负号，就变成 PPO 算法的 loss 函数（原始形式）：

`L(θ) = −E_{τ~π_θ′}[ Σ_t r_t(θ)·A^{π_θ′}(s_t,a_t) ]`

可以看到：用参考策略 θ′ 进行数据采样、计算优势函数，然后用训练策略 θ 做某个动作的概率除以参考策略 θ′ 做该动作的概率，来调整优势函数。这样既可以用参考策略采样，采样的数据还能多次训练 policy 网络，解决了 on-policy 训练效率太低的问题。

**限制新旧策略的差距**。但有一个限制：参考策略不能和训练策略在同一状态下给出的动作概率分布差别太大。还是用老师教育学生举例：老师对和你差不多的学生的教育和批评，对你是最有价值的；如果你是一个优秀学生，老师对一个坏学生的批评对你的意义就不大。比如一个坏学生每次考试都交白卷，老师批评他不该交白卷，这个批评对你没有参考意义，因为你交白卷的概率为零，已经没什么可调整的了；老师表扬这个差学生“这节课虽然没听课，但也没骂老师”，这个表扬对你也没有参考意义，因为你从来不会骂老师。

怎么给 loss 增加“训练策略不能和参考策略分布相差太大”这个约束？一种办法是加上 **KL 散度**的约束。KL 散度是描述两个概率分布相似程度的量化指标：两个概率分布完全一致，KL 散度为 0；分布越不一致，KL 散度值越大。通过系数 β 来调整 KL 散度约束的大小。

PPO 还有另一种实现：用 **截断（clip）函数**替代 KL 散度，防止训练策略和参考策略偏差过大。这个 loss 由两部分构成（分别对应红色部分和蓝色部分），最后取这两部分中较小的那个值：

- 红色部分是原始公式：`r_t(θ)·A_t`
- 蓝色部分是截断函数：`clip( r_t(θ), 1−ε, 1+ε )·A_t`，其中把比例 `π_θ/π_θ′` 截在 `[1−ε, 1+ε]` 之间（小于 1−ε 就返回 1−ε，大于 1+ε 就返回 1+ε，在区间内则返回它本身）

即：

`L^{CLIP}(θ) = E[ min( r_t(θ)·A_t, clip(r_t(θ),1−ε,1+ε)·A_t ) ]`

取负号后就是优化器要最小化的 loss。这限制了 `π_θ` 和 `π_θ′` 的概率值不能相差太大。如果 ε 取 0.2：当优势函数值为正时，就应当调整 `π_θ` 让它尽可能大；但当 `π_θ` 已经调整到是 `π_θ′` 的 1.2 倍时，就不能再往上调整了。同样，如果优势函数为负值，就让 `π_θ` 尽可能小；但当它小到 `π_θ′` 的 0.8 倍时，就不能再小了。

## 8. 结尾

好了，今天就讲到这里。如果这个视频对你有帮助，请点赞支持。下一个视频，我会深入 Hugging Face 强化学习的源码，讲解如何对大语言模型进行强化学习。我们下期见。

![msg00_1_f6739143.png](attachments/msg00_1_f6739143.png)

### 回答 · gemini-4-hydrogen · 2026-12-29 09:10:32 → 2026-12-29 09:10:51

图片右边列出的 $A_\theta^1, A_\theta^2, A_\theta^3, \dots, A_\theta^T$ 对应你文字稿中 **6.2 节的「多步优势估计」**（分别是一步采样、两步采样、三步采样……直到全部采样的优势函数）。

注意：右上角的 $1, 2, 3, \dots, T$ **不是次方（幂）**，而是上标编号，代表**「往前真实采样多少步的奖励 $r$，剩下的再交给价值网络 $V_\theta$ 来估算」**。

---

### 1. 右边每一行是怎么从左边推出来的？

优势函数 $A_\theta(s_t, a)$ 的核心思想是：**「执行动作 $a$ 后的真实/估算总回报」减去「当前状态的平均期望回报 $V_\theta(s_t)$」**。右边的式子就是把左边的第 3 条公式不断往后「套娃展开」：

* **$A_\theta^1(s_t, a)$（1 步采样）**：直接照搬左边第 2 条公式。
  $$A_\theta^1 = \underbrace{r_t}_{\text{真实采样 1 步}} + \underbrace{\gamma V_\theta(s_{t+1})}_{\text{后面的靠 }V_\theta\text{ 估}} - V_\theta(s_t)$$
  只看当前这一步拿到的真实奖励 $r_t$，从下一步 $s_{t+1}$ 开始的未来收益全部让神经网络 $V_\theta(s_{t+1})$ 去猜。

* **$A_\theta^2(s_t, a)$（2 步采样）**：把左边第 3 条近似公式 $V_\theta(s_{t+1}) \approx r_{t+1} + \gamma V_\theta(s_{t+2})$ 代入 $A_\theta^1$：
  $$A_\theta^2 = r_t + \gamma \big(r_{t+1} + \gamma V_\theta(s_{t+2})\big) - V_\theta(s_t) = \underbrace{r_t + \gamma r_{t+1}}_{\text{真实采样 2 步}} + \underbrace{\gamma^2 V_\theta(s_{t+2})}_{\text{从 }t+2\text{ 起靠 }V_\theta\text{ 估}} - V_\theta(s_t)$$

* **$A_\theta^3(s_t, a)$（3 步采样）**：继续用同样的方法把 $V_\theta(s_{t+2}) \approx r_{t+2} + \gamma V_\theta(s_{t+3})$ 展开：
  $$A_\theta^3 = \underbrace{r_t + \gamma r_{t+1} + \gamma^2 r_{t+2}}_{\text{真实采样 3 步}} + \underbrace{\gamma^3 V_\theta(s_{t+3})}_{\text{从 }t+3\text{ 起靠 }V_\theta\text{ 估}} - V_\theta(s_t)$$

* **$A_\theta^T(s_t, a)$（全部采样，直到游戏结束）**：一直展开到游戏结束（$T$ 时刻之后游戏结束了，没有后续状态价值了）：
  $$A_\theta^T = \underbrace{r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \dots + \gamma^T r_T}_{\text{全程真实采样，不用 }V_\theta\text{ 猜未来}} - V_\theta(s_t)$$
  这就回到了第 5 节的 `R_t - baseline`（这里 $V_\theta(s_t)$ 就是 baseline）。  
  *(小细节：严格来说最后一项的 $\gamma$ 指数是剩余步数 $T-t$，即 $\gamma^{T-t} r_T$，UP 主这里为了省事沿用了从 $0$ 数起的写法记成 $\gamma^T$，理解成「一路衰减到终点」即可。)*

---

### 2. 为什么要写这一组公式？

这一页 PPT 是为了引出**「方差（Variance）与偏差（Bias）的权衡」**，以及紧接着 6.3 节的 **GAE**：

| 估计方式 | 真实采样步数 | 依赖神经网络 $V_\theta$ 估算的程度 | 优缺点 |
| :--- | :--- | :--- | :--- |
| **$A_\theta^1$（步数少）** | 只有 1 步 | 很高 | **方差小**（比较稳），但 $V_\theta$ 没训准时**偏差大** |
| **$A_\theta^T$（步数多）** | 直到终点 | 几乎不依赖（只减了个基线） | **偏差小**（都是真实得分），但一路随机性累积导致**方差大**（震荡剧烈） |

既然选 $1$ 步、$2$ 步还是 $T$ 步各有优缺点，后面的 **GAE（6.3 节）** 就干脆把右边的 $A_\theta^1, A_\theta^2, A_\theta^3, \dots, A_\theta^T$ 按不同权重全部加权平均起来，从而同时兼顾稳定性和准确性。

## 第 2 轮 · 提问 · 2026-12-29 09:28:31

A GAE 是怎么推导出来的

![msg02_1_d00982f3.png](attachments/msg02_1_d00982f3.png)

### 回答 · gemini-4-hydrogen · 2026-12-29 09:28:31 → 2026-12-29 09:28:52

整个 $A^{GAE}$ 的推导分**三步**，每一步用到的都是中学数学（错位相消和等比数列求和），我们一步步拆开看：

---

### 第一步：为什么 $A_\theta^1, A_\theta^2, A_\theta^3$ 可以写成 $\delta^V$ 的相加？（望远镜相消）

先看截图中第一行定义的 **TD 误差** $\delta_t^V$：
$$\delta_t^V = r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t)$$

* **$A_\theta^1$**：正好就是 $\delta_t^V$ 本身：
  $$A_\theta^1 = r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t) = \delta_t^V$$

* **$A_\theta^2$**：我们把 $\delta_t^V$ 和 $\gamma \delta_{t+1}^V$ 加起来看看会发生什么：
  $$\begin{aligned}
  \delta_t^V + \gamma \delta_{t+1}^V &= \Big[ r_t + \color{#e74c3c}{\gamma V_\theta(s_{t+1})} - V_\theta(s_t) \Big] + \gamma \Big[ r_{t+1} + \gamma V_\theta(s_{t+2}) - \color{#e74c3c}{V_\theta(s_{t+1})} \Big] \\
  &= r_t + \color{#e74c3c}{\gamma V_\theta(s_{t+1})} - V_\theta(s_t) + \gamma r_{t+1} + \gamma^2 V_\theta(s_{t+2}) - \color{#e74c3c}{\gamma V_\theta(s_{t+1})} \\
  &= r_t + \gamma r_{t+1} + \gamma^2 V_\theta(s_{t+2}) - V_\theta(s_t)
  \end{aligned}$$
  中间的 $\gamma V_\theta(s_{t+1})$ 一正一负**正好抵消了**！剩下的结果恰好就是上一张图里的 $A_\theta^2$。

* **$A_\theta^3$**：同理，加上 $\gamma^2 \delta_{t+2}^V$ 后，$\gamma^2 V_\theta(s_{t+2})$ 也会抵消掉，得到：
  $$A_\theta^3 = \delta_t^V + \gamma \delta_{t+1}^V + \gamma^2 \delta_{t+2}^V$$

依此类推，任意 $k$ 步的优势函数都可以写成：
$$A_\theta^k = \sum_{l=0}^{k-1} \gamma^l \delta_{t+l}^V$$

---

### 第二步：为什么要定义成 $(1 - \lambda)(A_\theta^1 + \lambda A_\theta^2 + \lambda^2 A_\theta^3 + \cdots)$？

这一步**不是推导出来的，而是人为设计的加权平均**。

既然 $A_\theta^1, A_\theta^2, A_\theta^3, \dots$ 各有优缺点（步数少方差小但偏差大，步数多偏差小但方差大），我们就想把它们**按权重加权平均**起来，而且希望**越往后的步数权重按指数衰减**（每多一步乘一个系数 $\lambda$，其中 $0 < \lambda < 1$）。

那么各步的相对权重是：$1,\; \lambda,\; \lambda^2,\; \lambda^3, \dots$。

但做**加权平均**有一个要求：**所有权重加起来必须等于 $1$**。
根据无穷等比数列求和公式（首项为 $1$，公比为 $\lambda$）：
$$1 + \lambda + \lambda^2 + \lambda^3 + \cdots = \frac{1}{1 - \lambda}$$

所以，为了让总权重等于 $1$，我们在最前面乘上它的倒数 **$(1 - \lambda)$** 进行归一化：
$$(1 - \lambda)(1 + \lambda + \lambda^2 + \cdots) = (1 - \lambda) \cdot \frac{1}{1 - \lambda} = 1$$

这就是截图最下面那个定义式的由来（比如 $\lambda = 0.9$ 时，权重依次是 $0.1,\; 0.09,\; 0.081, \dots$，全部加起来正好是 $1$）：
$$A_\theta^{GAE} = (1 - \lambda)\left(A_\theta^1 + \lambda A_\theta^2 + \lambda^2 A_\theta^3 + \cdots\right)$$

---

### 第三步：把 $\delta^V$ 代入，化简成最终的 $A^{GAE}$ 公式

把第一步的 $A_\theta^1, A_\theta^2, A_\theta^3, \dots$ 全部换成 $\delta^V$ 的形式，代入第二步的式子中：

$$A_\theta^{GAE} = (1 - \lambda)\Big[ \underbrace{(\delta_t)}_{A_\theta^1} + \lambda\underbrace{(\delta_t + \gamma\delta_{t+1})}_{A_\theta^2} + \lambda^2\underbrace{(\delta_t + \gamma\delta_{t+1} + \gamma^2\delta_{t+2})}_{A_\theta^3} + \cdots \Big]$$

*(为了书写简洁，下面把 $\delta_t^V$ 简写为 $\delta_t$)*

现在我们**合并同类项**，把包含 $\delta_t$、$\delta_{t+1}$、$\delta_{t+2}$ 的项分别拎出来：

1. **提取 $\delta_t$ 的系数**（从 $A_\theta^1$ 开始每一项都有 $\delta_t$）：
   $$(1 - \lambda)(1 + \lambda + \lambda^2 + \lambda^3 + \cdots)\,\delta_t = (1 - \lambda) \cdot \frac{1}{1 - \lambda}\,\delta_t = \mathbf{1 \cdot \delta_t}$$

2. **提取 $\delta_{t+1}$ 的系数**（从 $A_\theta^2$ 开始每一项都有 $\gamma \delta_{t+1}$）：
   $$(1 - \lambda)(\lambda + \lambda^2 + \lambda^3 + \cdots)\,\gamma \delta_{t+1} = (1 - \lambda)\lambda(1 + \lambda + \lambda^2 + \cdots)\,\gamma \delta_{t+1} = \mathbf{(\gamma\lambda)\,\delta_{t+1}}$$

3. **提取 $\delta_{t+2}$ 的系数**（从 $A_\theta^3$ 开始每一项都有 $\gamma^2 \delta_{t+2}$）：
   $$(1 - \lambda)(\lambda^2 + \lambda^3 + \cdots)\,\gamma^2 \delta_{t+2} = (1 - \lambda)\lambda^2(1 + \lambda + \cdots)\,\gamma^2 \delta_{t+2} = \mathbf{(\gamma\lambda)^2\,\delta_{t+2}}$$

……依此类推，把它们全部加起来，最前面烦人的 $(1-\lambda)$ 刚好全部被等比数列求和消掉了！最终就得到了 **GAE 的核心公式**：

$$A_t^{GAE} = \delta_t + (\gamma\lambda)\delta_{t+1} + (\gamma\lambda)^2\delta_{t+2} + \cdots = \sum_{l=0}^{\infty} (\gamma\lambda)^l \delta_{t+l}^V$$

---

### 💡 一点直观理解与代码小彩蛋

从最终公式 $A_t^{GAE} = \sum_{l=0}^{\infty} (\gamma\lambda)^l \delta_{t+l}^V$ 可以很清楚地看出两个极端情况：
* 当 **$\lambda = 0$** 时：只剩第一项 $A_t^{GAE} = \delta_t = A_\theta^1$（纯粹用 1 步 TD，方差最小但偏差最大）。
* 当 **$\lambda = 1$** 时：$A_t^{GAE} = \sum_{l=0}^{\infty} \gamma^l \delta_{t+l} = A_\theta^T$（全轨迹采样，偏差最小但方差最大）。
* 实际中常取 $\lambda \in [0.9, 0.99]$（如 $0.95$），在两者之间取得平衡。

**代码里怎么算？** 因为从这个公式能直接看出递推关系：
$$A_t^{GAE} = \delta_t + \gamma\lambda A_{t+1}^{GAE}$$
所以写 PPO 代码时不需要真的跑两层循环算加权平均，只要**从轨迹最后一步倒着往前遍历**，一行递推就能把每一步的 $A_t^{GAE}$ 算出来。

## 第 3 轮 · 提问 · 2026-12-29 09:30:15

![msg04_1_2449ef21.png](attachments/msg04_1_2449ef21.png)

### 回答 · gemini-4-hydrogen · 2026-12-29 09:30:15 → 2026-12-29 09:30:27

抱歉，刚才那一段公式渲染乱码了（`\begin{aligned}` 和高亮语法在网页里没解析出来）。这里用清晰的单行公式重新写一遍 **$A_\theta^2$ 的推导**：

* **$A_\theta^2$**：把 $\delta_t^V$ 和 $\gamma \delta_{t+1}^V$ 分别展开再相加：

$$\delta_t^V = r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t)$$

$$\gamma \delta_{t+1}^V = \gamma r_{t+1} + \gamma^2 V_\theta(s_{t+2}) - \gamma V_\theta(s_{t+1})$$

把上面两个式子直接相加：

$$\delta_t^V + \gamma \delta_{t+1}^V = r_t + \gamma V_\theta(s_{t+1}) - V_\theta(s_t) + \gamma r_{t+1} + \gamma^2 V_\theta(s_{t+2}) - \gamma V_\theta(s_{t+1})$$

注意到式子里的 **$+\gamma V_\theta(s_{t+1})$** 和 **$-\gamma V_\theta(s_{t+1})$** 一正一负**正好抵消了**！消掉之后剩下的就是上一张图里的 $A_\theta^2$：

$$\delta_t^V + \gamma \delta_{t+1}^V = r_t + \gamma r_{t+1} + \gamma^2 V_\theta(s_{t+2}) - V_\theta(s_t) = A_\theta^2$$

* **$A_\theta^3$** 同理，再往后加一项 $\gamma^2 \delta_{t+2}^V$，就会把 $\gamma^2 V_\theta(s_{t+2})$ 消掉，变成：

$$A_\theta^3 = \delta_t^V + \gamma \delta_{t+1}^V + \gamma^2 \delta_{t+2}^V$$

（后面的第二步和第三步公式都是单行写法，如果有哪一段也渲染乱了可以再告诉我！）

## 第 4 轮 · 提问 · 2026-12-29 09:57:43

紧凑下排版 帮我汇总刚才推导的过程 紧凑点 然后 html 形式

### 回答 · gemini-4-hydrogen · 2026-12-29 09:57:43 → 2026-12-29 09:58:09

下面是一份**单页紧凑版 HTML** 汇总，全部公式采用纯 HTML/CSS 排版（不依赖外部 LaTeX 引擎，浏览器打开即可清晰显示，也不会出现渲染乱码）：

```html title="gae_derivation.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>GAE 优势函数紧凑推导汇总</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    background: #f6f8fa;
    color: #1f2328;
    font-size: 13px;
    line-height: 1.5;
    padding: 16px;
  }
  .container {
    max-width: 920px;
    margin: 0 auto;
    background: #fff;
    border: 1px solid #d0d7de;
    border-radius: 8px;
    padding: 16px 20px;
  }
  h1 {
    font-size: 16px;
    border-bottom: 2px solid #0969da;
    padding-bottom: 6px;
    margin-bottom: 12px;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  h1 span { font-size: 12px; font-weight: normal; color: #656d76; }
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 12px;
  }
  @media (max-width: 720px) { .grid { grid-template-columns: 1fr; } }
  .card {
    border: 1px solid #d8dee4;
    border-radius: 6px;
    padding: 10px 12px;
    background: #fbfcfd;
  }
  .card.full { grid-column: 1 / -1; }
  .card-title {
    font-size: 13px;
    font-weight: 700;
    color: #0969da;
    margin-bottom: 6px;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .badge {
    background: #ddf4ff;
    color: #0969da;
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 10px;
  }
  .math {
    font-family: "Cambria Math", "Times New Roman", Georgia, serif;
    font-size: 14px;
    background: #fff;
    border: 1px solid #eaeef2;
    border-radius: 4px;
    padding: 6px 10px;
    margin: 5px 0;
    overflow-x: auto;
    white-space: nowrap;
  }
  .math-highlight {
    background: #f0f7ff;
    border-color: #9ecbff;
    font-weight: 600;
  }
  .cancel {
    color: #cf222e;
    text-decoration: line-through;
    background: #ffebe9;
    padding: 0 2px;
    border-radius: 2px;
  }
  .note { color: #57606a; font-size: 12px; margin-top: 4px; }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    margin-top: 6px;
  }
  th, td {
    border: 1px solid #d8dee4;
    padding: 4px 8px;
    text-align: left;
  }
  th { background: #f3f4f6; font-weight: 600; }
  ul { padding-left: 16px; margin-top: 4px; }
  li { margin-bottom: 3px; }
  sub, sup { font-size: 0.72em; line-height: 0; }
  .frac {
    display: inline-flex;
    flex-direction: column;
    vertical-align: middle;
    text-align: center;
    font-size: 0.85em;
    margin: 0 2px;
  }
  .frac > span:first-child { border-bottom: 1px solid #1f2328; padding: 0 3px; }
  .frac > span:last-child { padding: 0 3px; }
</style>
</head>
<body>
<div class="container">
  <h1>
    GAE（广义优势估计）推导紧凑汇总
    <span>多步采样 → TD 误差展开 → 指数加权 → 最终递推式</span>
  </h1>

  <div class="grid">
    <!-- 背景：多步优势估计 -->
    <div class="card">
      <div class="card-title"><span class="badge">0</span> 多步优势函数 A<sub>&theta;</sub><sup>k</sup>（上标为采样步数）</div>
      <p>利用 V<sub>&theta;</sub>(s<sub>t+1</sub>) &approx; r<sub>t+1</sub> + &gamma;V<sub>&theta;</sub>(s<sub>t+2</sub>) 不断向后展开：</p>
      <div class="math">A<sub>&theta;</sub><sup>1</sup> = r<sub>t</sub> + &gamma;V<sub>&theta;</sub>(s<sub>t+1</sub>) &minus; V<sub>&theta;</sub>(s<sub>t</sub>)</div>
      <div class="math">A<sub>&theta;</sub><sup>2</sup> = r<sub>t</sub> + &gamma;r<sub>t+1</sub> + &gamma;<sup>2</sup>V<sub>&theta;</sub>(s<sub>t+2</sub>) &minus; V<sub>&theta;</sub>(s<sub>t</sub>)</div>
      <div class="math">A<sub>&theta;</sub><sup>T</sup> = r<sub>t</sub> + &gamma;r<sub>t+1</sub> + &hellip; + &gamma;<sup>T&minus;t</sup>r<sub>T</sub> &minus; V<sub>&theta;</sub>(s<sub>t</sub>)</div>
      <p class="note"><strong>权衡：</strong>步数越少方差小但偏差大（依赖 V<sub>&theta;</sub>）；步数越多偏差小但方差大。</p>
    </div>

    <!-- 第一步：望远镜相消 -->
    <div class="card">
      <div class="card-title"><span class="badge">1</span> 用 TD 误差 &delta; 表示 A<sub>&theta;</sub><sup>k</sup>（望远镜相消）</div>
      <p>定义单步 TD 误差：<strong>&delta;<sub>t</sub> = r<sub>t</sub> + &gamma;V<sub>&theta;</sub>(s<sub>t+1</sub>) &minus; V<sub>&theta;</sub>(s<sub>t</sub>)</strong>，则：</p>
      <div class="math">A<sub>&theta;</sub><sup>1</sup> = &delta;<sub>t</sub></div>
      <div class="math">
        &delta;<sub>t</sub> + &gamma;&delta;<sub>t+1</sub> = [r<sub>t</sub> + <span class="cancel">&gamma;V<sub>&theta;</sub>(s<sub>t+1</sub>)</span> &minus; V<sub>&theta;</sub>(s<sub>t</sub>)] + [&gamma;r<sub>t+1</sub> + &gamma;<sup>2</sup>V<sub>&theta;</sub>(s<sub>t+2</sub>) <span class="cancel">&minus; &gamma;V<sub>&theta;</sub>(s<sub>t+1</sub>)</span>] = A<sub>&theta;</sub><sup>2</sup>
      </div>
      <div class="math">一般地：A<sub>&theta;</sub><sup>k</sup> = &delta;<sub>t</sub> + &gamma;&delta;<sub>t+1</sub> + &gamma;<sup>2</sup>&delta;<sub>t+2</sub> + &hellip; + &gamma;<sup>k&minus;1</sup>&delta;<sub>t+k&minus;1</sub></div>
      <p class="note">中间相邻项的 &gamma;<sup>i</sup>V<sub>&theta;</sub>(s<sub>t+i</sub>) 一正一负全部抵消。</p>
    </div>

    <!-- 第二步：加权平均定义 -->
    <div class="card">
      <div class="card-title"><span class="badge">2</span> 设计指数加权平均（归一化）</div>
      <p>为兼顾各步优势，按权重 1, &lambda;, &lambda;<sup>2</sup>, &hellip;（0 &lt; &lambda; &lt; 1）对所有 A<sub>&theta;</sub><sup>k</sup> 加权平均。</p>
      <p>因无穷等比数列之和为：</p>
      <div class="math">
        1 + &lambda; + &lambda;<sup>2</sup> + &lambda;<sup>3</sup> + &hellip; = <span class="frac"><span>1</span><span>1 &minus; &lambda;</span></span>
      </div>
      <p>故乘以 <strong>(1 &minus; &lambda;)</strong> 使总权重和为 1，得到 GAE 定义式：</p>
      <div class="math">A<sub>&theta;</sub><sup>GAE</sup> = (1 &minus; &lambda;)(A<sub>&theta;</sub><sup>1</sup> + &lambda;A<sub>&theta;</sub><sup>2</sup> + &lambda;<sup>2</sup>A<sub>&theta;</sub><sup>3</sup> + &hellip;)</div>
    </div>

    <!-- 第三步：合并同类项化简 -->
    <div class="card">
      <div class="card-title"><span class="badge">3</span> 代入 &delta; 并合并同类项</div>
      <div class="math">A<sub>&theta;</sub><sup>GAE</sup> = (1 &minus; &lambda;)[&delta;<sub>t</sub> + &lambda;(&delta;<sub>t</sub> + &gamma;&delta;<sub>t+1</sub>) + &lambda;<sup>2</sup>(&delta;<sub>t</sub> + &gamma;&delta;<sub>t+1</sub> + &gamma;<sup>2</sup>&delta;<sub>t+2</sub>) + &hellip;]</div>
      <ul>
        <li><strong>&delta;<sub>t</sub> 的系数：</strong>(1 &minus; &lambda;)(1 + &lambda; + &lambda;<sup>2</sup> + &hellip;) = <strong>1</strong></li>
        <li><strong>&delta;<sub>t+1</sub> 的系数：</strong>(1 &minus; &lambda;)(&lambda; + &lambda;<sup>2</sup> + &hellip;)&gamma; = (1 &minus; &lambda;)&middot;<span class="frac"><span>&lambda;</span><span>1&minus;&lambda;</span></span>&middot;&gamma; = <strong>&gamma;&lambda;</strong></li>
        <li><strong>&delta;<sub>t+l</sub> 的系数：</strong>同理消去 (1 &minus; &lambda;)，得 <strong>(&gamma;&lambda;)<sup>l</sup></strong></li>
      </ul>
      <div class="math math-highlight">
        最终公式：A<sub>t</sub><sup>GAE</sup> = &Sigma;<sub>l=0</sub><sup>&infin;</sup> (&gamma;&lambda;)<sup>l</sup> &delta;<sub>t+l</sub> = &delta;<sub>t</sub> + (&gamma;&lambda;)&delta;<sub>t+1</sub> + (&gamma;&lambda;)<sup>2</sup>&delta;<sub>t+2</sub> + &hellip;
      </div>
    </div>

    <!-- 结论与工程实现 -->
    <div class="card full">
      <div class="card-title"><span class="badge">4</span> 物理意义与代码递推实现</div>
      <table>
        <thead>
          <tr>
            <th style="width:22%">超参数 / 实现</th>
            <th style="width:32%">等价形式</th>
            <th>含义与特点</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>&lambda; = 0</strong></td>
            <td>A<sub>t</sub><sup>GAE</sup> = &delta;<sub>t</sub> = A<sub>&theta;</sub><sup>1</sup></td>
            <td>退化为 1 步 TD 误差，方差最小、偏差最大</td>
          </tr>
          <tr>
            <td><strong>&lambda; = 1</strong></td>
            <td>A<sub>t</sub><sup>GAE</sup> = &Sigma;<sub>l=0</sub><sup>&infin;</sup> &gamma;<sup>l</sup>&delta;<sub>t+l</sub> = A<sub>&theta;</sub><sup>T</sup></td>
            <td>退化为全轨迹蒙特卡洛回报减基线，偏差最小、方差最大</td>
          </tr>
          <tr>
            <td><strong>代码反向递推</strong>（常用 &lambda;&approx;0.95）</td>
            <td><strong>A<sub>t</sub><sup>GAE</sup> = &delta;<sub>t</sub> + &gamma;&lambda; A<sub>t+1</sub><sup>GAE</sup></strong></td>
            <td>无需两层循环，从轨迹终点 t = T 倒序遍历一次即可 O(T) 算出全部优势</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
</body>
</html>
```

你可以直接保存为 `.html` 文件并用浏览器打开（支持桌面双栏/手机单栏自适应，打印成 PDF 也正好是一页）。

## 第 5 轮 · 提问 · 2026-12-29 09:58:10

渲染出来呀

### 回答 · gemini-4-hydrogen · 2026-12-29 09:58:10 → 2026-12-29 09:58:42

上面已经把紧凑排版好的 GAE 推导汇总直接渲染出来。你可以拖动底部的 $\gamma$ 和 $\lambda$ 滑块，实时观察不同取值下 $A^k$ 的权重分配以及最终 $\delta_{t+l}$ 衰减系数的变化。

本轮生成的交互图：

- [gae_derivation_summary](widgets/01_gae_derivation_summary.html)

## 第 6 轮 · 提问 · 2026-12-29 10:06:59

细化过程

![msg10_1_faf8a20f.png](attachments/msg10_1_faf8a20f.png)

### 回答 · gemini-4-hydrogen · 2026-12-29 10:06:59 → 2026-12-29 10:07:29

上面把你截图里「多步优势 $A_\theta^1 \to A_\theta^2 \to A_\theta^3 \to A_\theta^T$」的逐层代入展开过程细化渲染出来了，并用颜色标出了每一步是如何把尾部的价值函数 $V_\theta(s_{t+i})$ 替换成 $r_{t+i} + \gamma V_\theta(s_{t+i+1})$ 的。

你可以点底部的 `k=1`、`k=2`、`k=3`、`k=4` 按钮，直观对比不同采样步数下**「真实采样的奖励项」**与**「价值网络估算的剩余项」**是怎么此消彼长的。

本轮生成的交互图：

- [multi_step_advantage_derivation](widgets/02_multi_step_advantage_derivation.html)

## 第 7 轮 · 提问 · 2026-12-29 10:12:33

Ok 融入到这个图中

![msg12_1_dd5edcbd.png](attachments/msg12_1_dd5edcbd.png)

### 回答 · glm-5.3-flash · 2026-12-29 10:12:33 → 2026-12-29 10:15:10

已把细化过程融合进原图的版式里，与截图的排布一一对应：

- **左列**保留原图的三个基本定义（$Q_\theta(s_t,a)$ 的一步展开、$A=Q-V$ 的代回、$V_\theta(s_{t+1})$ 的递推近似式），并各自加了一句说明。
- **右列**保留原图的 $A_\theta^1 \to A_\theta^2 \to A_\theta^3 \to \cdots \to A_\theta^T$ 阶梯，但**在每一行之间插入了「代入哪一项、乘开几个 $\gamma$」的过渡说明**，正好补上原图跳步的地方。
- 三种颜色区分公式成分：**青色 = 真实采样的 $r$**、**紫色 = $V_\theta$ 估算项**、**珊瑚色 = 基线 $-V_\theta(s_t)$**。点顶部的「全部 / r / V / 基线」按钮可以只高亮某一类成分，追踪它从 $A^1$ 到 $A^T$ 的变化。
- 右侧的「偏差↓ 方差↑」蓝色双箭头也照搬了原图，对应「步数越少偏差越大、方差越小」的权衡。

这样看图时就能顺着左右两列同时理解：左列给规则，右列做代入，最右的箭头解释为什么最后还需要 GAE 来折中。

本轮生成的交互图：

- [advantage_slide_full_derivation](widgets/03_advantage_slide_full_derivation.html)

## 第 8 轮 · 提问 · 2026-12-29 10:16:17

这个融入 进去包括之前的详细过程 P2 不要写 P3 不要写， 不要人云亦云 你也要有自己的思考

![msg14_1_90cdb40a.png](attachments/msg14_1_90cdb40a.png)

![msg14_2_78804e0a.png](attachments/msg14_2_78804e0a.png)

![msg14_3_49c937dc.png](attachments/msg14_3_49c937dc.png)

### 回答 · gemini-4-hydrogen · 2026-12-29 10:16:17 → 2026-12-29 10:17:15

这次把所有步骤彻底打通成一张完整的推导视图，没有照搬原视频 PPT 里含糊或跳过的地方，顺便把原图中的几处数学不严谨也修正了：

1. **左列把「多步展开规则」和「TD 误差 $\delta^V$」放到一起**：
   - 原图把 $Q_\theta(s_t,a)=r_t+\gamma V_\theta(s_{t+1})$ 写成了等号，实际上只要奖励或状态转移带有随机性（哪怕只是同一条采样轨迹上的单次采样），它和 $V_\theta(s_{t+1})\approx r_{t+1}+\gamma V_\theta(s_{t+2})$ 一样，在单步采样层面都是**近似**（期望意义下才相等），所以这里统一标清了采样近似与适用前提。
2. **右列直接把 $A_\theta^k$ 的奖励展开与 $\delta^V$ 的望远镜相消并排对照**：
   - 每一步都能直接看到：为什么「把 $V_\theta(s_{t+1})$ 展开成 $r_{t+1}+\gamma V_\theta(s_{t+2})$」和「在 $A^1$ 后面加上 $\gamma \delta_{t+1}^V$」在代数上是同一件事——因为中间的 $+\gamma V_\theta(s_{t+1})$ 和 $-\gamma V_\theta(s_{t+1})$ 正好消掉。
   - 修正了原图末尾把终点的折扣指数写成 $\gamma^T$ 的笔误，明确写成相对于当前步 $t$ 的剩余步数 $\gamma^{T-t} r_T$（终止状态 $V_\theta(s_{T+1})=0$）。
3. **补全了第 4 块「GAE 的通项合并与特例边界」**：
   - 相比之前只算 $\delta_t$、$\delta_{t+1}$ 前两项，这里直接写出任意第 $l$ 项 $\delta_{t+l}^V$ 的系数提取通式：$(1-\lambda)\cdot\frac{\lambda^l}{1-\lambda}\cdot\gamma^l = (\gamma\lambda)^l$。
   - 这里也有个值得注意的边界细节：严格在**有限长轨迹**（$T$ 步结束）里，$\sum_{k=1}^\infty (1-\lambda)\lambda^{k-1} A_\theta^k$ 把超过终点 $T$ 的项都看作等于 $A_\theta^T$，此时无穷级数求和才恰好收束到 $\sum_{l=0}^{T-t}(\gamma\lambda)^l \delta_{t+l}^V$，也因此当 $\lambda\to 1$ 时才完美退化回全轨迹的 $A_\theta^T$（滑块限制到 `0.99` 也是避免 $(1-\lambda)$ 出现除零直觉误解）。

你可以通过顶部的 `r / V / 基线` 筛选按钮和底部的 $\gamma, \lambda$ 滑块对照着看每一项是怎么抵消和衰减的。

本轮生成的交互图：

- [gae_complete_derivation_unified](widgets/04_gae_complete_derivation_unified.html)

## 第 9 轮 · 提问 · 2026-12-29 10:19:41

P1 到 P2 要有一个箭头指向

![msg16_1_85825384.png](attachments/msg16_1_85825384.png)

![msg16_2_120af13b.png](attachments/msg16_2_120af13b.png)

### 回答 · glm-5.3-flash · 2026-12-29 10:19:41 → 2026-12-29 10:21:37

已在顶部定义式 $A_\theta(s_t,a_t) = Q_\theta(s_t,a_t) - V_\theta(s_t)$ 与下方推导区之间加了一个**向下的强调箭头**，旁边标注了这一步变换的含义：「代入 Q 的一步采样展开 → 得到 1 步优势估计 $A_\theta^1$ → 再逐层向后展开」。

这样整张图的阅读动线就完整了：

1. **起点（P1）**：优势函数的定义式 $A = Q - V$；
2. **↓ 箭头**：代入 $Q_\theta(s_t,a_t) \approx r_t + \gamma V_\theta(s_{t+1})$；
3. **左列（P2）**：得到 $A_\theta^1$ 的展开式与各步 TD 误差 $\delta^V$ 的定义；
4. **右列（P3）**：$A^1 \to A^2 \to A^3 \to A^T$ 逐层代入展开，与望远镜相消一一对应；
5. **底部（P4）**：GAE 指数加权归一化、合并同类项得最终公式，以及 $\gamma,\lambda$ 滑块实时验证。

顶部的高亮筛选按钮（r / V / 基线）对全图生效，可以顺着箭头追踪每一类项从定义式一路流向 GAE 最终式的过程。

本轮生成的交互图：

- [gae_complete_derivation_unified_v2](widgets/05_gae_complete_derivation_unified_v2.html)

## 第 10 轮 · 提问 · 2026-12-29 10:25:37

不会画曲线箭头么 而且抠搜的

### 回答 · glm-5.3-flash · 2026-12-29 10:25:37 → 2026-12-29 10:28:42

这次换成了真正的**贝塞尔曲线箭头**（SVG 动态绘制，非硬编码坐标），并且整体放宽了排版：

- **三条曲线主线**把四个阶段串成完整动线：
  - **P1 → P2**：从定义式 $A=Q-V$ 出发，曲线标注「代入 Q 的一步采样展开」；
  - **P2 → P3**：横向曲线从左列跨到右列，标注「望远镜相消」（正好对应左右两列是同一件事的两种视角）；
  - **P3 → P4**：汇入 GAE 加权平均，标注「GAE 加权平均」。
- 每条线都有**起点圆点 + 曲线 + 实心箭头 + 居中标签胶囊**，标签随曲线中点自动定位，窗口缩放/内容变化时通过 `ResizeObserver` 实时重算路径，不会错位。
- 间距放宽到 72px、公式字号加大到 13–14px，行间留白更舒展，不再是挤在一起的紧凑样式。

交互保持不变：顶部「r / V / 基线」高亮筛选全图生效，P4 的 $\gamma,\lambda$ 滑块可实时看权重 $0.1, 0.09, 0.081\dots$ 与衰减系数 $(\gamma\lambda)^l$ 的变化。

本轮生成的交互图：

- [gae_derivation_flow_v3](widgets/06_gae_derivation_flow_v3.html)

## 第 11 轮 · 提问 · 2026-12-29 10:36:49

箭头的起始和末尾 要是图片中的

![msg20_1_0f681656.png](attachments/msg20_1_0f681656.png)

![msg20_2_9cf7da88.png](attachments/msg20_2_9cf7da88.png)

### 回答 · glm-5.3-flash · 2026-12-29 10:36:49 → 2026-12-29 10:39:08

现在箭头不再连接整张卡片，而是**精确锚定到你指定的两个公式框上**（锚定框用高亮描边标出）：

1. **起点**：顶部定义式 `A_θ(s_t,a_t) = Q_θ(s_t,a_t) − V_θ(s_t)` 这个框本身 → **末尾**：P2 中代入后的 `A_θ(s_t,a_t) ≈ r_t + γV_θ(s_{t+1}) − V_θ(s_t)` 公式框，曲线沿右侧绕行。
2. **起点**：P2 里的 `δ_{t+1}^V = r_{t+1} + γV_θ(s_{t+2}) − V_θ(s_{t+1})` 公式框 → **末尾**：P3 的 `k=2` 展开步骤框（δ 相消正是发生在这一步），横向曲线跨越两列。
3. **起点**：P3 的 `k 步通式 / A_θ^T` 框 → **末尾**：P4 的 GAE 加权定义式 `A^GAE = (1−λ)(A^1 + λA^2 + …)`，纵向曲线向下汇入。

三条曲线均由脚本根据两个锚点框的实时位置计算端点与贝塞尔控制点（起点带圆点、终点实心箭头、中点挂标签），窗口缩放或内容换行时自动重绘，端点始终贴着公式框边缘。

本轮生成的交互图：

- [gae_derivation_flow_v4](widgets/07_gae_derivation_flow_v4.html)
