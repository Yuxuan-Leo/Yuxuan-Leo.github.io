/* LeetCode 动图清单
 * 每次加题：把动图放进 leetcode/assets/，在下面数组里加一条对象即可。
 *
 * {
 *   id:    1,                                  // 题号
 *   title: "Two Sum",                          // 题名
 *   tag:   "哈希",                              // 分类（会出现在筛选条上）
 *   media: "assets/two-sum.gif",               // gif / webp / mp4，相对本页
 *   note:  "边扫边查补数，命中即返回。O(n) / O(n)。", // 一句话思路 + 复杂度
 *   url:   "https://leetcode.cn/problems/two-sum/"
 * }
 */
window.LEETCODE = [
  {
    id: "",
    title: "困惑度 PPL：从 Loss 到「等效骰子」",
    tag: "PPL",
    path: ["大模型", "评测指标", "困惑度(PPL)"],
    method: "",
    demo: "assets/ml/ppl.html?v=20261213-1",
    brief: "先看九步图解的前 6 步（第 6 步把 PPL 换成「等效几面骰子」，名字一下就懂），再到第二个实验里亲手调概率：正确词给得越低，PPL 越高。",
    steps: [
      "交叉熵只问一句：正确词拿到了多少概率 p，Loss = −ln p",
      "整句先对每步 Loss 求平均，再取指数：PPL = exp(平均 Loss)",
      "等价于几何平均的倒数，越接近 1 越准",
      "第 6 步：PPL = k 就像在 k 个等概率候选里瞎猜——PPL 100 就是 100 面骰子",
      "第二个实验可调「单步 / 三词平均」「均匀 1/3 / 押宝猫 85% / 偏心狗 96%」"
    ],
    note: "前 6 步讲「是什么、为什么叫这个名字」，后 3 步是信息论、工程仪表盘与「PPL 低 ≠ 模型好用」的两大陷阱。",
    created: "2026-12-13 18:10",
    updated: "2026-12-13 18:10"
  },
  {
    id: "",
    title: "Pixel2Mesh：单图到 3D 网格",
    tag: "Pixel2Mesh",
    path: ["大模型", "计算机视觉", "三维重建"],
    method: "",
    demo: "assets/cv/pixel2mesh/index.html?v=20261215-9",
    brief: "一张 2D 图 → CNN 多层特征 → 椭球模板 → 射线采样 → 图卷积拉扯 ΔV → 边中点细分 → 损失优化；含 01 3D 实时变形演示、02 六步逐帧动画、03 AI 出的考点动图（消融实验 + H2 拓扑限制）。",
    steps: [
      "CNN 提多层特征板，固定椭球模板放到相机前（156 顶点）",
      "感知池化：顶点沿射线穿过多层特征采样（1280 维 + 3 维）",
      "图卷积输出逐顶点位移 ΔV，把网格拉向物体表面",
      "边中点细分 156 → 628 → 2466，再用 CD + 正则损失优化",
      "六步逐帧版把 CNN 特征 → V/H 初始化 → 池化 → 形变 → 反池化 → 损失串成一条线"
    ],
    note: "核心直觉：不经过体素或点云，直接在网格顶点上采样图像特征并逐级变形；看 01 的射线采样和视角对齐，02 快速过六步流程。",
    created: "2026-12-15 09:10",
    updated: "2026-12-15 09:25"
  },
  {
    id: "",
    title: "Frustum PointNets：2D 框到 3D 框",
    tag: "Frustum PointNets",
    path: ["大模型", "计算机视觉", "2D-3D"],
    method: "",
    demo: "assets/cv/frustum_pointnets.html?v=20261217-1",
    brief: "从 2D 检测框出发，按相机内参展开对称 3D 视锥，用 PointNet 逐点分割滤掉墙点和地面，再用 T-Net 校正中心并回归 7 维 Amodal 3D 框；全片用 0.5m×1.7m 行人和 fx=100 的手算几何贯穿。",
    steps: [
      "2D 检测框 [45,55]×[33,67]（10×34）在光轴 Z=5m 处展开对称视锥 X/Z∈[−0.05,+0.05]",
      "视锥内 800 个点输入 PointNet：共享 MLP 提局部特征，Max Pooling 聚全局，逐点判前景/背景，滤掉 Z=20m 墙点后剩 260 个行人点",
      "减去前景点均值做中心化，T-Net 预测残差 Δc，把中心拉回行人几何中心",
      "从校正后的点云回归 7 维 Amodal 框 (x,y,z,l,w,h,θ)，结合尺寸先验补全遮挡区域",
      "置换不变性来自共享 MLP（每点独立）与按通道 Max Pooling（与点顺序无关）",
      "串成答题骨架：视锥范围 → 逐点去墙 → 中心化校正 → 完整 7 参数 → 置换不变性（各 2 分），并注明 2D 漏检会令后续全失效"
    ],
    note: "俯视图里 A(0,0,5) 与墙点 D(0,0,20) 同投 (50,50)，B(0.5,0,5) 投在 u=60 被剔除；视锥 X/Z∈[−0.05,+0.05] 与像素框 [45,55] 严格自洽。",
    created: "2026-12-17 10:15",
    updated: "2026-12-17 10:15",
    links: []
  },
  {
    id: "",
    title: "RANSAC：原理与九步手算",
    tag: "RANSAC",
    path: ["大模型", "计算机视觉", "图像拼接"],
    method: "",
    demo: "assets/cv/ransac.html?v=20261213-1",
    brief: "上半页讲原理（问题定义 → 五步迭代 → 关键公式 → 流程图 → 应用），下半页用五个匹配点手算一遍：抽样、拟合、数内点、重估、输出。",
    steps: [
      "随机抽最小样本 s 个点，估一个候选模型 M",
      "用距离阈值 τ 数内点，内点最多者更新为 M_best",
      "迭代次数 N = log(1−p) / log(1−wˢ)，w 越大迭代越少",
      "最后用最佳一致集做一次最小二乘重估，输出 M_best 与内点集"
    ],
    note: "横向排版：原理部分一屏铺开，举例部分与散点图并排；两节各有独立标题。",
    created: "2026-12-13 08:40",
    updated: "2026-12-13 08:40"
  },
  {
    id: "",
    title: "R-CNN 家族：R-CNN / Fast / Faster",
    tag: "R-CNN",
    path: ["大模型", "计算机视觉", "目标检测和分割"],
    method: "",
    demo: "assets/detection/rcnn-family.html?v=20261218-1",
    brief: "上方「理论讲解」用 2×2 卡片墙并排 R-CNN、Fast R-CNN、Faster R-CNN 与 RPN 输出详解；下方「RPN 的过程」用 17 步动画串起 RoI Pool → RoI Align → RPN。",
    steps: [
      "R-CNN：选择性搜索出约 2000 个候选框，逐个裁剪送 CNN",
      "Fast R-CNN：整图一次卷积，RoI pooling 把每个候选对齐到同一尺寸",
      "Faster R-CNN：RPN 直接在共享特征图上出候选框，再走 RoI 头",
      "右下是 RPN 输出详解：7×7×512 → 分类 2k + 回归 4k",
      "下方 RPN 的过程（17 步）：RoI Pool 的投影/snap/2×2 bins/max pool 与错位问题 → RoI Align 的规则采样/双线性插值 → RPN 的 anchors/objectness/box 回归/K anchors/top-300 proposals"
    ],
    note: "上方四份原件并排成 2×2 卡片墙，各保留分步动画；下方 RPN 的过程动画位于 assets/detection/roi-pool-align-rpn.html。",
    created: "2026-12-12 15:30",
    updated: "2026-12-18 20:35"
  },
  {
    id: "",
    title: "DETR：集合预测目标检测",
    tag: "DETR",
    path: ["大模型", "计算机视觉", "目标检测和分割"],
    method: "",
    demo: "assets/detection/detr.html?v=20261212-1",
    brief: "CNN 主干 → Transformer 编解码 → 二分匹配做集合预测，跳过锚框与 NMS，直接输出一组 (class, box)。",
    steps: [
      "主干提特征并压平成一串 token，加位置编码",
      "编码器建模全局关系，解码器用 N 个 object query 交叉注意力",
      "每个 query 预测一个 (类别, 框)，训练用匈牙利匹配一一对齐",
      "推理直接取预测，不需要 NMS"
    ],
    note: "对照 R-CNN 家族：从「候选框 + 后处理」一路走到「集合预测 + 匹配」。",
    created: "2026-12-12 15:30",
    updated: "2026-12-12 15:30"
  },
  {
    id: "",
    title: "YOLO：单阶段检测",
    tag: "YOLO",
    path: ["大模型", "计算机视觉", "目标检测和分割"],
    method: "",
    demo: "assets/detection/yolo.html?v=20261212-1",
    brief: "把检测当成一次回归：整图划成 S×S 网格，每个格子直接出 B 个框和置信度，单次前向即可预测。",
    steps: [
      "输入整图，一次前向得到 S×S×(B×5+C) 的张量",
      "每个格子负责中心落在其中的目标",
      "置信度 = 有目标的概率 × IoU，训练直接回归框坐标",
      "推理只做阈值筛选与 NMS，速度优先"
    ],
    note: "与两阶段 / 集合预测路线并列：速度、精度、后处理三者的取舍。",
    created: "2026-12-12 15:30",
    updated: "2026-12-12 15:30"
  },
  {
    id: "",
    title: "CNN 参数计算",
    tag: "CNN",
    path: ["大模型", "计算机视觉", "CNN"],
    method: "",
    demo: "assets/cnn/cnn-params.html?v=20261212-1",
    brief: "从一个 3×3 核的 10 个参数出发，解释卷积为什么省参数：同一套权重在所有空间位置复用，核数只按输出通道增长。",
    steps: [
      "一个 3×3 核 + 1 个偏置 = 10 个参数",
      "窗口滑动时复用同一套权重，使用次数增加但参数不变",
      "4 个输出通道 = 4 个核 = 40 个参数",
      "全连接每个输出独立连接全部输入，参数量随 H×W 爆炸"
    ],
    note: "最后一帧把 256 讲清楚：它是 4 个卷积核输出的 8×8 张量叠起来的元素总数，不是参数量；页面底部附 Flatten 演示，逐格展开 4×64 并拼成 256 维向量。",
    created: "2026-12-12 10:24",
    updated: "2026-12-12 10:24",
    links: []
  },
  {
    id: "",
    title: "CNN 卷积流水线",
    tag: "CNN",
    path: ["大模型", "计算机视觉", "CNN"],
    method: "卷积",
    demo: "assets/cnn/cnn-pipeline.html?v=20261212-1",
    brief: "把 Conv2d → 池化 → 展平 → 全连接 的尺寸与通道变化一步步走完，每一步都给出公式和 shape 推导。",
    steps: [
      "输入张量按 NCHW 排布，先看通道与空间尺寸",
      "每个卷积核在输入上滑动，跨通道逐项乘加得到输出特征图",
      "输出尺寸由卷积核大小、padding、stride 决定",
      "池化下采样、展平成一维、全连接输出类别分数"
    ],
    note: "把 CNN 的前向过程拆成四段动画，适合和 PyTorch 的 nn.Conv2d 参数逐项对上。",
    created: "2026-12-12 08:00",
    updated: "2026-12-12 08:00",
    links: []
  },
  {
    id: "3",
    title: "无重复字符的最长子串",
    path: ["LeetCode", "滑动窗口", "双指针"],
    tag: "滑动窗口",
    method: "双指针",
    demo: "assets/leetcode/sliding-window-3.html?v=20261211-1",
    brief: "用左右指针维护一个没有重复字符的窗口：右端不断扩张，遇到重复就把左端跳到重复字符的下一位，全程 O(n)。",
    steps: [
      "右指针 r 逐个前进，把 s[r] 放进窗口",
      "用哈希表记录每个字符最后一次出现的位置",
      "若 s[r] 上次出现的位置在窗口内，左指针跳到该位置 + 1",
      "每步用 r - l + 1 更新最长窗口长度"
    ],
    note: "本题是滑动窗口的经典题：窗口内保持「无重复」这个不变量；参考题解区的滑动窗口写法，和 209 的收缩逻辑正好互补。",
    created: "2026-12-11 11:05",
    updated: "2026-12-11 11:05",
    links: [
      { label: "题目 · 3 无重复字符的最长子串", url: "https://leetcode.cn/problems/longest-substring-without-repeating-characters/description/" },
      { label: "题解 · 滑动窗口合集", url: "https://leetcode.cn/problems/longest-substring-without-repeating-characters/solutions/" }
    ]
  },
  {
    id: "209",
    title: "长度最小的子数组",
    path: ["LeetCode", "滑动窗口", "双指针"],
    tag: "滑动窗口",
    method: "双指针",
    demo: "assets/leetcode/sliding-window-209.html?v=20261211-1",
    brief: "在正整数数组里找和 ≥ target 的最短连续子数组：枚举右端点、累加和，一旦够 target 就收缩左端点，全程 O(n)。",
    steps: [
      "右端点 r 逐个右移，把 nums[r] 加进窗口和",
      "窗口和 ≥ target 时，先更新最短长度，再左移 l 收缩",
      "收缩到刚好不够 target 为止，继续右移 r",
      "每个元素最多进出窗口一次，所以是 O(n)"
    ],
    note: "参考题解：LeetCode 209 官方题解区的滑动窗口写法（前缀和 + 二分是另一条 O(n log n) 路线）。",
    created: "2026-12-11 10:15",
    updated: "2026-12-11 10:15",
    links: [
      { label: "题目 · 209 长度最小的子数组", url: "https://leetcode.cn/problems/minimum-size-subarray-sum/" },
      { label: "题解 · 滑动窗口", url: "https://leetcode.cn/problems/minimum-size-subarray-sum/solutions/1959532/biao-ti-xia-biao-zong-suan-cuo-qing-kan-k81nh/" }
    ]
  },
  {
    id: "",
    title: "策略梯度与 REINFORCE",
    tag: "强化学习",
    path: ["大模型", "强化学习"],
    method: "策略梯度",
    demo: "assets/rl/rl-combined.html?v=20261210-1",
    brief: "策略网络直接学「在状态 s 下每个动作被选中的概率」；从目标函数、对数梯度技巧到 REINFORCE，十二帧把公式一步步推出来，并对照 DQN 讲清差别。",
    steps: [
      "策略网络输出动作概率 πθ(a|s)，目标是让期望回报 J(θ) 尽量大",
      "轨迹太多算不完，就用当前策略采 N 条轨迹求平均来估计期望",
      "用 log 技巧把「轨迹概率的梯度」改写成可采样的期望，环境项对 θ 无梯度",
      "加完蒙特卡洛采样流程，就是 REINFORCE：跑完整回合，用回报加权更新 log π"
    ],
    note: "讲解主线参考《强化学习 · 策略网络》4.1–4.3；REINFORCE 的例子参考 Zachary Huang 的 10 分钟讲解。",
    created: "2026-12-10 11:30",
    updated: "2026-12-10 11:30",
    links: [
      { label: "视频 · 策略网络 4.1–4.3", url: "https://www.bilibili.com/video/BV1nz5t6nEYX/?share_source=copy_web&vd_source=074f1c2ffec58bf8808e36b31db2165e" },
      { label: "视频 · 10 分钟理解 REINFORCE", url: "https://www.bilibili.com/video/BV1MMxq6XEYB/?p=2&share_source=copy_web&vd_source=074f1c2ffec58bf8808e36b31db2165e" }
    ]
  },
  {
    id: "",
    title: "手把手「发明」线段树",
    path: ["LeetCode", "树", "线段树"],
    tag: "树",
    method: "线段树",
    demo: "assets/ds/invent-segment-tree.html?v=20261210-3",
    brief: "从「怎样不逐格检查、还能跳过整块区间」这个需求出发，二分拆分、建树、单点修改与查询，八步把线段树一步步「发明」出来。",
    steps: [
      "先明确需求：无序数组中反复查询「最左边 ≥ X 的数在哪里」，逐格扫太慢",
      "把区间二分拆开，用节点存「这个区间里够不够格」的信息，整块合格才继续往下",
      "建树是把每个区间的信息自底向上合并；修改只沿一条链更新祖先",
      "查询时用二分 + 整块跳过，把 O(n) 压到 O(log n)"
    ],
    note: "参考力扣周赛 440 的线段树讲解视频；每步都配一个小例子，可以先看动画再回看结论。",
    created: "2026-12-10 10:10",
    updated: "2026-12-10 10:10",
    links: [
      { label: "视频 · 从二分角度发明线段树", url: "https://www.bilibili.com/video/BV15gRaYZE5o/?share_source=copy_web" }
    ]
  },
  {
    id: "",
    title: "DQN 训练过程",
    tag: "强化学习",
    path: ["大模型", "强化学习"],
    method: "DQN",
    demo: "assets/rl/rl-dqn.html?v=20261209-3",
    brief: "从环境交互到目标网络：七步拆开 DQN 的采样、回放、目标 Q 计算与参数更新；下面附经验回放的六帧专题解释。",
    steps: [
      "智能体与环境交互，把 (s, a, r, s′, done) 存进经验回放池",
      "从回放池随机采样一批 transition，打散样本之间的相关性",
      "用目标网络算目标 Q：r + γ·max Q_target(s′, a′)，降低自举带来的震荡",
      "对在线网络做一次梯度更新，并定期把参数同步给目标网络"
    ],
    note: "参考《RethinFun 强化学习》3.1「DQN 原理及核心机制：经验回放 / 目标网络」；下面 02 单独展开经验回放为什么必要。",
    created: "2026-12-09 20:30",
    updated: "2026-12-09 20:30",
    links: [
      { label: "视频 · DQN 原理与核心机制", url: "https://www.bilibili.com/video/BV1rkQcBPE8q/?share_source=copy_web&vd_source=074f1c2ffec58bf8808e36b31db2165e" }
    ]
  },
  {
    id: "",
    title: "主成分分析 PCA",
    path: ["机器学习"],
    tag: "机器学习",
    method: "PCA",
    demo: "assets/ml/pca-combined.html?v=20261209-26",
    brief: "从「找一条让数据摊得最开的方向」出发，走到协方差矩阵、特征分解与降维；下面附一道手算例题和一份可直接对照的代码实现 + 五个面试追问。",
    steps: [
      "先看中心化后的数据：哪个方向上的投影方差最大，那个方向就是第一主成分",
      "第二个主成分与第一个正交，方差次之；协方差矩阵的特征向量给出的就是这些方向",
      "特征值大小对应各方向的方差，按特征值从大到小排序",
      "取前 k 个特征向量组成投影矩阵，把数据投上去，就完成了降维"
    ],
    note: "推导有几处偏啰嗦（尤其特征分解那几步），按需跳过即可；赶时间可以直接看 3 分钟速通例题。",
    created: "2026-12-09 09:10",
    updated: "2026-12-09 09:10",
    links: [
      { label: "视频 · 直观理解 PCA", url: "https://www.bilibili.com/video/BV1E5411E71z/" },
      { label: "视频 · 3 分钟速通例题", url: "https://www.bilibili.com/video/BV1gUvYBaEDP/" }
    ]
  },
  {
    tag: "机器学习",
    method: "优化器",
    title: "优化器公式",
    demo: "assets/ml/optimizers.html?v=20261213-1",
    brief: "SGD、动量法、AGD（Nesterov）、RMSProp、Adam、AdamW：更新式、几何直觉与轨迹动画。",
    created: "2026-12-07"
  },
  {
    id: "207",
    title: "课程表",
    path: ["LeetCode", "图", "DFS"],
    tag: "图",
    method: "DFS",
    demo: "assets/leetcode/course-schedule-207.html",
    brief: "给你 numCourses 门课和先修关系 prerequisites，判断能不能修完所有课程。它等价于在有向图里找环：DFS 三色标记——白色未访问、灰色在当前递归路径上、黑色已完成，一旦走到灰色节点就说明有环。",
    io: [
      { label: "示例 1", input: "numCourses = 2, prerequisites = [[1,0]]", output: "true" },
      { label: "示例 2", input: "numCourses = 2, prerequisites = [[1,0],[0,1]]", output: "false" }
    ],
    note: "每个节点至多进入一次，O(V + E) 时间 / O(V + E) 空间。",
    created: "2026-12-07 11:15",
    updated: "2026-12-07 11:15",
    links: [
      { label: "LeetCode 207", url: "https://leetcode.cn/problems/course-schedule/" },
      { label: "三色标记题解", url: "https://leetcode.cn/problems/course-schedule/solutions/2992884/san-se-biao-ji-fa-pythonjavacgojsrust-by-pll7/" }
    ]
  },
  {
    id: "LCR 194",
    title: "二叉树的最近公共祖先 II",
    path: ["LeetCode", "树", "二叉树"],
    tag: "树",
    demo: "assets/leetcode/lca-68-ii.html",
    brief: "给定一棵二叉树和其中两个节点 p、q，返回它们的最近公共祖先（LCA）。递归的写法就是：左右子树各自去找，哪边找到了就往上抛；两边都找到，当前节点就是答案。",
    example: "assets/leetcode/lca-example.png",
    exampleCap: "示例 1 的树",
    io: { input: "root = [3,5,1,6,2,0,8,null,null,7,4]\np = 5, q = 1", output: "3" },
    steps: [
      "终止条件：root 为空，或 root 就是 p / q —— 直接返回 root",
      "递归左右：left = 左子树结果，right = 右子树结果",
      "合并：左右都非空说明 p、q 分居两侧，当前节点即答案；否则返回非空的那一边"
    ],
    note: "递归自底向上，每个节点只访问一次。O(n) / O(h)，h 为树高。",
    created: "2026-12-07 00:15",
    updated: "2026-12-07 08:32",
    links: [
      { label: "LCR 194", url: "https://leetcode.cn/problems/er-cha-shu-de-zui-jin-gong-gong-zu-xian-lcof/description/" },
      { label: "236", url: "https://leetcode.cn/problems/lowest-common-ancestor-of-a-binary-tree/" }
    ]
  },
  {
    id: "200",
    title: "岛屿数量",
    path: ["LeetCode", "图", "DFS"],
    tag: "图",
    method: "DFS",
    demo: "assets/leetcode/islands-200.html",
    brief: "给你一个由 '1'（陆地）和 '0'（水）组成的二维网格，岛屿由水平或垂直方向相邻的陆地连接而成，求岛屿数量。这里用 DFS 把连通块整块淹掉。",
    steps: [
      "遍历每个格子，遇到 '1' 就从这里开始一次 DFS",
      "DFS 把当前陆地改成 '0'（淹掉），再向上下左右四个方向递归",
      "每触发一次新的 DFS，岛屿数 +1；越界或遇到水就返回"
    ],
    io: [
      {
        label: "例 1",
        input: "grid = [['1','1','1','1','0'],\n        ['1','1','0','1','0'],\n        ['1','1','0','0','0'],\n        ['0','0','0','0','0']]",
        output: "1"
      },
      {
        label: "例 2",
        input: "grid = [['1','1','0','0','0'],\n        ['1','1','0','0','0'],\n        ['0','0','1','0','0'],\n        ['0','0','0','1','1']]",
        output: "3"
      }
    ],
    note: "每个格子最多被访问一次。O(m·n) 时间，O(m·n) 递归栈最坏情况。注意：visit 数组要在插旗前就置为 true（一进 dfs 就标记），否则同一格会被重复访问，甚至爆栈。",
    created: "2026-12-07 09:00",
    updated: "2026-12-07 09:00",
    links: [
      { label: "200", url: "https://leetcode.cn/problems/number-of-islands/description/" },
      { label: "参考 · 插旗法", url: "https://leetcode.cn/problems/number-of-islands/solutions/2965773/ba-fang-wen-guo-de-ge-zi-cha-shang-qi-zi-9gs0/" }
    ]
  },
  {
    id: "994",
    title: "腐烂的橘子",
    path: ["LeetCode", "图", "BFS"],
    tag: "图",
    method: "BFS",
    demo: "assets/leetcode/oranges-994.html",
    brief: "网格里 0 是空格、1 是新鲜橘子、2 是腐烂橘子。每分钟，腐烂橘子会把上下左右的新鲜橘子变烂。求全部腐烂所需的最少分钟数，不可能则返回 -1。",
    steps: [
      "先把所有腐烂橘子同时入队（多源），这就是第 0 分钟",
      "每轮处理「当前层」全部橘子，把邻居变烂并放进下一层，轮数 +1",
      "队列空了还剩下新鲜橘子 → 返回 -1；否则答案是最后一层的分钟数"
    ],
    io: [
      {
        label: "例 1",
        input: "grid = [[2,1,1],\n        [1,1,0],\n        [0,1,1]]",
        output: "4"
      },
      {
        label: "例 2",
        input: "grid = [[2,1,1],\n        [0,1,1],\n        [1,0,1]]",
        output: "-1（左下角橘子永远烂不了）"
      }
    ],
    note: "多源 BFS：所有腐烂源同时出发。注意这里有个“扩散时间差”——一轮 BFS 代表经过 1 分钟，答案是层数而不是步数；最后一层入队后还要再 +1 才算这一分钟过完。O(m·n) 时间。",
    created: "2026-12-07 10:20",
    updated: "2026-12-07 10:20",
    links: [
      { label: "994", url: "https://leetcode.cn/problems/rotting-oranges/description/" },
      { label: "参考", url: "https://leetcode.cn/problems/rotting-oranges/description/" }
    ]
  },
  {
    id: "1091",
    title: "二进制矩阵中的最短路径",
    path: ["LeetCode", "图", "BFS"],
    tag: "图",
    method: "BFS",
    demo: "assets/leetcode/shortest-path-binary-matrix-1091.html?v=20261208-1",
    brief: "n×n 的 0/1 矩阵，0 可通行、1 是墙，允许八邻域移动，求从左上角到右下角的最短路径长度。BFS 一层层向外扩，第一次到达终点就是最短；访问时直接把 grid 写成距离，省掉单独的 visited 数组。",
    io: [
      { label: "示例 1", input: "grid = [[0,1],[1,0]]", output: "2" },
      { label: "示例 2", input: "grid = [[0,0,0],\n        [1,1,0],\n        [1,1,0]]", output: "4" }
    ],
    note: "每个格子至多入队一次，O(n²) 时间 / O(n²) 空间。注意起点与终点本身是 1 时要直接返回 -1。",
    created: "2026-12-08 13:20",
    updated: "2026-12-08 13:20",
    links: [
      { label: "LeetCode 1091", url: "https://leetcode.cn/problems/shortest-path-in-binary-matrix/description/" },
      { label: "参考题解", url: "https://leetcode.cn/problems/shortest-path-in-binary-matrix/solutions/4053311/xue-xi-bfsling-shen-de-jie-fa-by-pensive-o0f4/" }
    ]
  },
  {
    id: "CSC5001",
    title: "最大流与最小割",
    path: ["LeetCode", "图", "网络流"],
    tag: "图",
    method: "网络流",
    demo: "assets/graph/network-flow-mincut.html?v=20261208-12",
    brief: "把流网络、残量网络、增广路径到最小割的整套流程串起来：每条割边的容量逐条算，红圈标出当前割，再枚举其他分法对照，验证最大流 = 最小割。不需要背代码，跟着动图把流程走一遍即可。",
    steps: [
      "看残量网络里还能不能找到增广路径（BFS、DFS 都可以，只影响找路径的顺序）",
      "有增广路径就沿路径推流并更新残量；找不到时，当前的流就是最大流",
      "从源点在残量网络里做一次可达标记，可达集合 S 与不可达集合 T 之间连边切开，就是最小割",
      "逐条累加割边容量，换一种分法再算一遍，数值始终等于最大流"
    ],
    note: "参考 CSC5001「最大流与最小割」slides。这里只看流程与直觉，不需要掌握具体代码实现。",
    created: "2026-12-08 14:05",
    updated: "2026-12-08 14:05",
    links: []
  },
  {
    id: "",
    title: "最短路：Bellman-Ford 与 Floyd-Warshall",
    path: ["LeetCode", "图", "最短路"],
    tag: "图",
    method: "",
    demo: "assets/graph/shortest-path/index.html?v=20261220-1",
    brief: "两页放在一起：上面 Bellman-Ford 以 s 为源点，i=0…5 逐轮放宽「最多允许 i 条边」，i=6 多算一轮发现 a→b→c→a 负权环；下面 Floyd-Warshall 依次允许 a、b、c、d、e 作为中转点（k 在最外层），k=5 时主对角线变负，检出负权环。中间重点标出：Bellman-Ford 对每个顶点各跑一次，就是全源最短路径。",
    steps: [
      "Bellman-Ford 状态 D(i,v)：从源点 s 到 v、最多用 i 条边的最短路；初始 D(0,s)=0，其余为 ∞",
      "用上一行松弛：s→a=5，a→b=8，b→c=2 / b→d=12，c→a 降到 4、c→e=7，最后 b 降到 7",
      "多算第 n 轮（i=6）：c、d 继续变小 → 存在从 s 可达的负权环 a→b→c→a",
      "全源：对每个顶点各跑一次 Bellman-Ford 就得到所有点对最短路；重复 |V| 次，代价 O(|V|·|E|) → O(|V|²·|E|)",
      "Floyd-Warshall 状态 D^k(s,t)：只允许经过 a…第 k 个中转点；k=0 初始为邻接矩阵，k 必须在最外层",
      "k=1…5 依次经 a、b、c、d、e 更新；k=5 时主对角线出现负值（D^5(v,v)<0）→ 负权环"
    ],
    note: "两页的图与边权各自独立（Bellman-Ford 用 s,a,b,c,d,e 的 6 点图，Floyd-Warshall 用 a,b,c,d,e 的 5 点图），是讲义第 5 页与第 12 页的两个例子，不要混用。单次 Bellman-Ford 是 O(|V|·|E|)，Floyd-Warshall 是 O(|V|³)。",
    created: "2026-12-20 08:40",
    updated: "2026-12-20 08:40",
    links: []
  },
  {
    id: "",
    title: "图像增强、平移与锐化：四个 3×3 核",
    path: ["大模型", "计算机视觉", "图像增强和锐化"],
    tag: "图像增强和锐化",
    method: "",
    demo: "assets/cv/kernel2i_blur_combo.html?v=20261218-1",
    brief: "一共就两种图像变换形式——图像平移和清晰（模糊），其余变化都是这两者的叠加。全片用同一张 10×5 灰度图，让四个 3×3 卷积核逐个滑动对比输出：① 中心 2δ 把每个像素增强 2 倍；② 核放在右列 → 先右移 1 格再增强；③ (1/9)·𝟙 九格平均 → 盒式模糊；④ ② 的结果减去 ③ 的模糊 → 先右移再减模糊（变清晰）。",
    steps: [
      "① 中心 2δ → 输出 2I，每个像素增强 2 倍；② 2δ 核放在右列 → 先右移 1 格，再图像增强（×2）",
      "③ (1/9)·𝟙 全 1 核 → 9 格平均，得到盒式模糊 Blur(I)",
      "④ P2 结合：先右移 1 格，再减模糊（变清晰）→ 2·f(x−1, y) − Blur(I)"
    ],
    note: "顶部总结：一共就两种图像变换形式（图像平移，清晰（模糊）），所有的变化都是这两种变化的叠加。③ 的模糊核与 ④ 的锐化核都由这两个基本操作组合而来。",
    created: "2026-12-18 16:44",
    updated: "2026-12-18 16:44",
    links: []
  }

];
