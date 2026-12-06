# LeetCode 动图

把题解过程做成动图，按题归档。页面：<https://yuxuan-leo.github.io/leetcode/>

## 加一道题

1. 动图放到 `leetcode/assets/`（支持 `.gif` / `.webp` / `.mp4` / `.webm`，建议宽度 ≤ 800px、循环、无音轨）。
2. 打开 `leetcode/data.js`，在数组里加一条：

```js
{ id: 1, title: "Two Sum", tag: "哈希",
  media: "assets/two-sum.gif",
  note: "边扫边查补数，命中即返回。O(n) / O(n)。",
  url: "https://leetcode.cn/problems/two-sum/" }
```

3. 提交推送，Pages 一分钟内生效。

- `tag` 会变成顶部的筛选按钮，同一分类的题归到一起。
- `note` 建议一句思路 + 一句复杂度。
- `id` 用来拼 LeetCode 链接文案，可不填 `url`。

## 当前清单

见 `data.js`（页面上为空的分类不会显示）。
