# 会话日志 · 2026-12-12

## 站点
- 主页: https://yuxuan-leo.github.io/
- 实验页: https://yuxuan-leo.github.io/leetcode/
- 仓库: https://github.com/Yuxuan-Leo/Yuxuan-Leo.github.io

## 结构（本次整理后）
- leetcode/data.js —— 18 条条目（大模型/LeetCode/机器学习 一级；计算机视觉/强化学习 二级；目标检测和分割/CNN 三级）
- leetcode/assets/
  - leetcode/ 滑动窗口、树、图、线段树相关单页 + submissions/
  - cnn/ cnn-pipeline、cnn-params、flatten-256
  - detection/ rcnn-family(2×2)、rcnn、fast-rcnn、faster-rcnn-12、faster-rcnn-note、detr、yolo
  - ml/ pca-story、pca-worked-example、pca-code-interview、pca-combined、optimizers
  - rl/ policy-gradient、maze-reinforce、rl-combined、rl-dqn、dqn-process、experience-replay
  - graph/ network-flow-mincut
  - ds/ invent-segment-tree

## 最近改动
- 新增「目标检测和分割」：R-CNN 家族 2×2、DETR、YOLO
- Flatten 演示并入 CNN 参数第 ④ 步，单行 256 格（红/绿/浅蓝/深蓝），自动拼接与 ResizeObserver 自适高
- assets 分类归档，data.js 路径同步；删除调试页

## 备注
- 页面均为静态 HTML，GitHub Pages 直接托管；无构建步骤
- 新条目约定：assets/<方向>/xxx.html，data.js 写 assets/<方向>/xxx.html
