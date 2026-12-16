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

## 补记（2026-12-16）· AIR5011 期末回忆第 2 版

- 用户补充 8 张同学回忆截图并备注：**中间几张对应大题；最后一张提到的 PDF 指最后做的复习 PDF**。
- 新增来源：同学 B（大题：Transformer encoder/decoder 与 BERT/GPT-2 的 encoder-only/decoder/encoder-decoder 归类；「VI bird v bird」如何融合图像特征；GCN/图神经网络；Faster R-CNN；LSTM 的门与简化版两个门；word2vec 疑似 CBOW/Skip-gram）、同学 C（选择题：词袋模型、Word2Vec、TP 公式计算、CNN 层数与参数量/步长与填充/给定步长卷积核输入填充计算输出，并说「都是选择」）、闺蜜（ViT、GNN，\"我感觉就是我做的这个pdf里的\"）。
- 题型口径调整：原按「16 单选 + 6 多选」记录，现按用户备注暂改为 **16 道选择题 + 6 道大题（16+6，待确认）**；选择题中既有单选也有多选（QKV 为多选、GRU 为单选）。计算内容（卷积输出/参数量、TP 公式）都来自选择题回忆，仍不单独设计算题板块。
- cuhksz/AIR5011/exam回忆/AIR5011 期末考试回忆.{md,tex,pdf} 同步更新：PDF 6 页 → 10 页，新增「§2 大题回忆」、附录 B（同学 B 语音转写）、附录 C（同学 C 逐条）、附录 D（闺蜜）；附录 A 增至 66 条（补尾句「ok」）。原话不纠错，存疑词（VI bird v bird、多远、迭代器计算、work to victor 等）均保留原文并标待确认。
- cuhksz 提交 10fcdd4 已推送 origin/main；站点无页面/data 改动，无需 Pages 校验。

## 补记（2026-12-16）· AIR5011 期末回忆第 3 次小幅补充

- 同学 A 又补了一道单选：「还考了一个 vitberd 的代表模型是什么」；「单选」；「选项我记得 C 是 GPT-2」。
- MD/TeX/PDF 已更新：P1 选择题摘要、§1.6 单选条目、§2.2 交叉引用、附录 A 增至 69 条、待补清单加入 vitberd 原文确认；PDF 仍 10 页。
- 「vitberd」按原话保留（疑似 ViLBERT / ViT-BERT 等），未擅自判定；后续口述确认再改。
- cuhksz 新提交已推送 origin/main。

## 补记（2026-12-16）· AIR5011 期末回忆：第 2 题选项补充

- 同学 A 补充第 2 题（训练/测试错误率都高、早停还是加大学习率）的选项记忆：「第二题选项我记得」→「AC，是overfiting，然后后面加一个方法」。
- MD/TeX/PDF 已更新：§1.1 单选 2 补入该原话，附录 A 增至 71 条；PDF 由 10 页增至 11 页。
- cuhksz 新提交已推送 origin/main。

## 补记（2026-12-16）· AIR5011 期末回忆：第 2 题 B 选项

- 同学 A 再补一句：「B是unfitting，早停」。第 2 题已知选项：A/C = overfitting + 方法；B = unfitting，早停（D 待补）。
- MD/TeX/PDF 已更新：§1.1 单选 2 补入，附录 A 增至 72 条；PDF 仍 11 页。
- cuhksz 新提交已推送 origin/main。
