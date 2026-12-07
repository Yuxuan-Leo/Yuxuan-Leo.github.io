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
    url: "https://leetcode.cn/problems/er-cha-shu-de-zui-jin-gong-gong-zu-xian-lcof/description/"
  },
  {
    id: "236",
    title: "二叉树的最近公共祖先",
    tag: "树",
    demo: "assets/lca-68-ii.html",
    brief: "给定一棵二叉树和两个节点 p、q，返回它们的最近公共祖先（LCA）。同一套递归：左右子树各自去找，哪边找到了就往上抛；两边都找到，当前节点就是答案。本题是 LCR 194 的原题版本。",
    example: "assets/lca-example.png",
    exampleCap: "示例 1 的树",
    io: { input: "root = [3,5,1,6,2,0,8,null,null,7,4]\np = 5, q = 1", output: "3" },
    steps: [
      "终止条件：root 为空，或 root 就是 p / q —— 直接返回 root",
      "递归左右：left = 左子树结果，right = 右子树结果",
      "合并：左右都非空说明 p、q 分居两侧，当前节点即答案；否则返回非空的那一边"
    ],
    note: "递归自底向上，每个节点只访问一次。O(n) / O(h)，h 为树高。",
    url: "https://leetcode.cn/problems/lowest-common-ancestor-of-a-binary-tree/"
  }
  // 示例（把上面的对象取消注释、换成自己的文件即可）：
  // { id: 1, title: "Two Sum", tag: "哈希", media: "assets/two-sum.gif",
  //   note: "边扫边查补数，命中即返回。O(n) / O(n)。",
  //   url: "https://leetcode.cn/problems/two-sum/" }
];
