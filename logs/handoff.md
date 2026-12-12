# DSH 会话交接 · 2026-12-12

## 这是什么
- `session-2026-12-12.v4.jsonl.zstd`：DSH v4 会话原始日志（zstd 压缩，约 12.9 MB）
- 本文件：可读交接摘要

解压：
```bash
zstd -d session-2026-12-12.v4.jsonl.zstd -o session.jsonl
# 或 Python: pip install zstandard; zstandard.open(...,'rb').read()
```

## 站点
- 主页 https://yuxuan-leo.github.io/
- 实验页 https://yuxuan-leo.github.io/leetcode/
- 仓库 https://github.com/Yuxuan-Leo/Yuxuan-Leo.github.io （纯静态，无构建）

## 实验页目录约定
- 条目数据：`leetcode/data.js`（`window.LEETCODE` 数组，字段：id/title/brief/tag/tags/method/kind/demo/links/created/updated）
- 资源：`leetcode/assets/<方向>/xxx.html`
  - `leetcode/` 滑动窗口、树、图、线段树、提交记录
  - `cnn/` cnn-pipeline、cnn-params、flatten-256
  - `detection/` rcnn-family(2×2)、rcnn、fast-rcnn、faster-rcnn-12、faster-rcnn-note、detr、yolo
  - `ml/` pca-*（story/worked-example/code-interview/combined）、optimizers
  - `rl/` policy-gradient、maze-reinforce、rl-combined、dqn-process、experience-replay
  - `graph/` network-flow-mincut
  - `ds/` invent-segment-tree
- 三级标签：一级 大模型/LeetCode/机器学习；二级 计算机视觉、强化学习；三级 目标检测和分割、CNN 等
- iframe 内页统一：同源、自适高（postMessage/ResizeObserver）、`data-theme=light`

## 当前列表（18 条）
1. R-CNN 家族 2×2 · detection/rcnn-family.html
2. DETR · detection/detr.html
3. YOLO · detection/yolo.html
4. CNN 参数计算 · cnn/cnn-params.html
5. CNN 卷积流水线 · cnn/cnn-pipeline.html
6. 无重复字符的最长子串 · leetcode/lc3.html
7. 长度最小的子数组 · leetcode/lc209.html
8. 策略梯度与 REINFORCE · rl/policy-gradient.html
9. 手把手「发明」线段树 · ds/invent-segment-tree.html
10. DQN 训练过程 · rl/dqn-process.html
11. 主成分分析 PCA · ml/pca-combined.html
12. 优化器公式 · ml/optimizers.html
13. 二叉树最近公共祖先 · leetcode/lcr194.html
14. 岛屿数量 · leetcode/islands200.html
15. 腐烂的橘子 · leetcode/oranges994.html
16. 最短路径（二进制矩阵） · leetcode/lc1091.html
17. 课程表（三色 DFS） · leetcode/course-schedule-207.html
18. 最大流最小割 · graph/network-flow-mincut.html

## 最近改动
- 新增「目标检测和分割」：R-CNN 家族（2×2 并排）、DETR、YOLO
- Flatten 演示并入 CNN 参数第 ④ 步（单行 256 格，红/绿/浅蓝/深蓝，自动拼接）
- assets 分类归档并同步 data.js，删除调试页
- 部署：commit → push → GitHub Pages 约 40–50 秒生效；校验用 `curl https://yuxuan-leo.github.io/leetcode/data.js`

## 待办
- 无硬性待办；新增动图按上面的目录与字段约定加即可
