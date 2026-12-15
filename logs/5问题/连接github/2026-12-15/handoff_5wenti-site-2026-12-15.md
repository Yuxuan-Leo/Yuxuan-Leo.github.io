# Handoff · 5问题 / 连接github · 2026-12-15

## 仓库与路径
- 个人站点：`https://github.com/Yuxuan-Leo/Yuxuan-Leo.github.io`，本地 `E:\temp\5问题\_gh\site`，线上 <https://yuxuan-leo.github.io/>；动画子站 <https://yuxuan-leo.github.io/leetcode/>
- 课程资料库：`https://github.com/Yuxuan-Leo/cuhksz`，本地 `E:\temp\5问题\_gh\cuhksz`（含 AIR5058 / DDA5001-DAI / DDA5001-LiXiao / CSC5041 / AIR5011 / CSC5001 / CIE6004，README 有版权与使用声明）
- 日志目录约定：`logs/<项目>/<日期>/`（本目录即 `logs/5问题/连接github/2026-12-15/`）

## 站点结构（leetcode 子站）
- `index.html` + `styles.css` + `app.js`：列表筛选（一级 tag / 二级 tag / 方法 chips / 三级 path），卡片点击进详情（iframe 嵌入）。
- `data.js`：`window.LEETCODE = [ { id, title, tag, path:["大模型","计算机视觉","三维重建"], method, demo, brief, steps[], note, created, updated } ]`。
  - 新条目：`method:""` 时不出现方法 chip 行；同一 path 下若全是空 method，方法行整行隐藏（如「三维重建」）。
  - 演示页放 `leetcode/assets/<域>/<主题>/` 或 `assets/cv/<主题>/`；多段合并用自写 wrapper `index.html`，双 iframe 读 `#widget-root` 高度自适应。
  - version 约定：改 asset 后在 data.js 里 `?v=YYYYMMDD-N`，同时把 index.html 的 `data.js?v=` 一起 bump，推送后线上校验字符串。
- 当前 `三维重建` 仅一条：`Pixel2Mesh：单图到 3D 网格`，wrapper `assets/cv/pixel2mesh/index.html?v=20261215-3`（01 实时演示 + 02 六步动画，已去掉 演示/3D动画 方法标签）。
- 其他已收录：PPL（大模型/评测指标）、RANSAC（CV/图像拼接）、R-CNN 家族 / DETR / YOLO（CV/目标检测和分割）、CNN 参数 / CNN 卷积流水线（CV/CNN）、优化器公式（机器学习/优化器）、PCA、强化学习 策略梯度/DQN、线段树、LeetCode 题解动图等 22 条。

## 推送与校验经验
- 网络偶发失败：`git push` 重试 8–20 次；遇 `rejected/non-fast-forward` 先 `git pull --rebase origin main` 再重试。
- 校验：等 Pages 构建 16–48 秒，用 `curl` 查 `data.js` 新字符串 + 各 asset HTTP 200；GitHub API 匿名有限流。
- 本地预览：`python -X utf8 -m http.server <port>`，CDP 截图注意 URL 用完整路径（`/leetcode/?x=`）。

## 未完成 / 注意
- 会话原始 `*.jsonl.zstd` 未导出（DSH 会话目录被保护），logs 里只有 summary/handoff。
- PPL 页、优化器页、Pixel2Mesh 合并页均已线上验证 200；无未提交改动。
- 版权：课程资料仓库仅校内学习使用，勿放公开站点；站点里的动画均为手写 HTML，可直接公开。
