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
    id: "LCR 194",
    title: "二叉树的最近公共祖先 II",
    tag: "树",
    demo: "assets/lca-68-ii.html",
    brief: "给定一棵二叉树和其中两个节点 p、q，返回它们的最近公共祖先（LCA）。递归的写法就是：左右子树各自去找，哪边找到了就往上抛；两边都找到，当前节点就是答案。",
    example: "assets/lca-example.png",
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
  // 示例（把上面的对象取消注释、换成自己的文件即可）：
  // { id: 1, title: "Two Sum", tag: "哈希", media: "assets/two-sum.gif",
  //   note: "边扫边查补数，命中即返回。O(n) / O(n)。",
  //   url: "https://leetcode.cn/problems/two-sum/" }
  ,{
    id: "200",
    title: "岛屿数量",
    tag: "图",
    demo: "assets/islands-200.html",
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
    note: "每个格子最多被访问一次。O(m·n) 时间，O(m·n) 递归栈最坏情况。",
    created: "2026-12-07 09:00",
    updated: "2026-12-07 09:00",
    links: [
      { label: "200", url: "https://leetcode.cn/problems/number-of-islands/description/" },
      { label: "参考 · 插旗法", url: "https://leetcode.cn/problems/number-of-islands/solutions/2965773/ba-fang-wen-guo-de-ge-zi-cha-shang-qi-zi-9gs0/" }
    ]
  }

];
