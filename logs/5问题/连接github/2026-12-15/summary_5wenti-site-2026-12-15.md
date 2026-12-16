# 会话日志 · 2026-12-15（补记 2026-12-13~14 的 PPL / CSC5001，以及 Pixel2Mesh）

## 站点（Yuxuan-Leo.github.io）
- 实验页：https://yuxuan-leo.github.io/leetcode/
- 本次新增：`assets/cv/pixel2mesh/demo.html`（3D 实时变形演示，936 KB 单文件）、`assets/cv/pixel2mesh/animation.html`（六步逐帧 3D 动画，47 KB）
- 分类：大模型 / 计算机视觉 / **三维重建**（新增三级），方法标签 `演示`、`3D动画`，tag `Pixel2Mesh`，共 2 条
- `data.js` / `index.html` 版本：`20261215-2`

## 前两轮补记
- PPL（2026-12-13）：`assets/ml/ppl.html` 包装 `ppl-guide.html`（九步图解）+ `ppl-explorer.html`（分布实验）；分类 大模型/评测指标/困惑度(PPL)，提交 ba59d17
- 优化器（2026-12-13）：`assets/ml/optimizers.html` 新增 AdaGrad，重写 Adam（偏差修正）/AdamW（解耦衰减 + 合并式），7 卡两列，提交 44f2f2d
- CSC5001（2026-12-14，仓库 cuhksz）：归档 `CSC5001/`（Content、Assessment Scheme、Projects、exam回忆），MD5 去重删 53 个副本/无关文件（d041d94）；`Final Review/` 三份复习课材料 + README 考试范围（ac006c4）

## 补记（2026-12-16）
- CSC5041：助教发的 `final exam reference.zip` 归档到 cuhksz `CSC5041/Final Exam Reference/`（三套参考卷 + 评分细则/答案 + Quiz 1/2 标准答案），并新增 `2025-2026 期末试卷解析.md`；更新两级 README；cuhksz 提交 `0de4eeb` 已推送。助教说只有 2025-2026 卷真能参考，卷首为 SJTU 参考卷。
- AIR5011：把 `bb2/AIR5011` 的 `一些QA.txt`、`AIR5011_期末复习讲义_完整版(1).pdf` 并入 cuhksz，复习 PDF 统一收进 `复习手册/`；新增 `exam回忆/AIR5011 期末考试回忆.md`、`.tex`、`.pdf`（6 页，P1 题目与分值、附录 65 条原话、待补清单）；更新两级 README；cuhksz 提交 `4c8a933` 已推送。

## 约定
- 新条目一律 `assets/<方向>/<子目录>/`，`data.js` 写相对路径并带 `?v=日期-序号`；`index.html` 同步 bump `data.js?v`
- 经验：`/leetcode/?` 本地截图别用相对路径；`git push` 被拒先 `pull --rebase origin main`
