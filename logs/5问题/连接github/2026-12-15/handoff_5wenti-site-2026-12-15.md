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

## 补记（2026-12-16）· CSC5041 数据库参考卷
- 用户转发助教 `final exam reference.zip`（3.1 MB），已归档到 `cuhksz/CSC5041/Final Exam Reference/`：2023-2024 / 2024-2025 / 2025-2026 三套参考卷、`2023 数据库原理与系统期末考试评分细则.docx`、`2024 期末考试答案.pptx`、`2025 期末考试答案.docx`、`Quiz_1_Solutions.pdf`、`Quiz_2_Solutions.pdf`。
- 新增 `2025-2026 期末试卷解析.md`（逐题解析 + 参考答案勘误）与目录 `README.md`；更新 `CSC5041/README.md` 与根 `README.md`（选课攻略里“这里没放”已改为指向该目录）。
- 助教原话：**参考答案很不好，只有 2025-2026 的卷子可以真的参考**；该卷卷首为 **Exam Paper of SJTU (2025-2026-1)**（外校参考卷）。
- cuhksz 提交 `0de4eeb` 已推到 `origin/main`（文件经 GitHub API 核对存在）；站点无页面/data 改动，无需 Pages 校验。
- 推送经验：本机 git 用 credential manager 时 MSYS `sh.exe` 报 `couldn't create signal pipe Win32 error 5`，改用 `GIT_ASKPASS` 指向输出 `gh auth token` 的临时 cmd 脚本并 `-c credential.helper=` 推送成功。

## 补记（2026-12-16）· AIR5011 深度学习资料与期末回忆
- 用户任务：把 `bb2/AIR5011` 的深度学习资料并入库、更新 README、把同学回忆整理成 MD + LaTeX PDF（PDF 第 1 页为题目与分值，暂不加独立计算题板块；后续还会补充细节）。
- cuhksz 改动（提交 `4c8a933` 已推送 `origin/main`）：
  - 新增 `AIR5011/Assignments/一些QA.txt`（Final Project 论文复现问答）。
  - 新增 `AIR5011/复习手册/AIR5011_期末复习讲义_完整版(1).pdf`；把原先散在 `AIR5011/` 根目录的 `DL期末复习手册.pdf`、`DLAndApps Sample Exam 2025(1).pdf` 一并挪入 `复习手册/`（Git 识别为 rename）。
  - 新增 `AIR5011/exam回忆/AIR5011 期末考试回忆.{md,pdf,tex}`：PDF 6 页（XeLaTeX + ctex），P1 为题目与分值速览（题量按「16 单选 + 6 多选」记录，多数题号/分值暂标待补），附录 A 逐条保留 65 条聊天原话；正文不做任何补题、不加计算题板块。
  - 刷新 `AIR5011/README.md`（补全 19 份 Content、更新复习/回忆目录表）与根 `README.md` 的 AIR5011 一行。
- 参考：`AIR5011_期末复习讲义_完整版(1).pdf` 31 页（Topic 1 笔记 + Topic 2–10 全课件 + 22 道模拟题 + 2025 样卷精讲）；`DL期末复习手册.pdf` 97 页。
- 待补：同学回忆的题号、分值、题干/选项、「lom」指标等，用户稍后会继续补充。
- 经验：MiKTeX 的 `xelatex` 配 `ctexart` `fontset=windows` 可直接编译中文；长表格用 `longtable`，编译后删 `.aux/.log/.out` 再提交。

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

## 补记（2026-12-16）· AIR5011 期末回忆：第 2 题 D 选项 + 分值确认
- 同学 A 再补：第 2 题「D是unfitting，加一个方法但是这个是对的方法是哪个方法忘了」；并给出算分原话「16*4+6*6」「分值」→ 即 **16 道选择题×4 分 + 6 道大题×6 分 = 100 分**。
- 依据该算分把大题整理为 6 个主题（推测对应 6 道大题，题号待题干确认）：Transformer encoder/decoder、ViT 特征融合、GCN、Faster R-CNN、LSTM（含简化版）、word2vec；原文把 2.3 拆成 GCN 与 Faster R-CNN 两节并重新编号，P1 表分值改为 4 分/题（64 分）与 6 分/题（36 分）。
- MD/TeX/PDF 已更新：待补清单勾掉题量与分值，新增「第 2 题正确答案与方法」待补；附录 A 增至 75 条（D 选项、16*4+6*6、分值）。PDF 仍 11 页。
- cuhksz 提交 `2cbf216` 已推送 origin/main；站点无页面/data 改动，无需 Pages 校验。

## 补记（2026-12-16）· AIR5011 期末回忆：v4（大题仅 1 道 CNN，其余选择随机顺序自动编号）
- 用户更正：**大题就一个 CNN，剩下的都是单选和多选；随机顺序、自动标号**。此前「中间几张是大题 / 6 道大题」的归类不再采用（原先由「16*4+6*6」推出的「16 选择 + 6 大题 = 100」作废；同学 A 原话「16+6」「16*4+6*6」「分值」保留，拆分口径待确认）。
- 重写 MD/TeX：P1 改为「选择题（单选/多选）+ 1 道 CNN 大题」；新 §1 共 18 条选择题，按随机顺序排列并自动编号（LaTeX `enumerate[label=Q\arabic*.]`，MD 有序列表），逐条标注【单选】/【多选】/【单选/多选待确认】；原 §2 的 6 道「大题」内容（Transformer encoder/decoder、ViT 特征融合、GCN、Faster R-CNN、LSTM 门与简化版、word2vec 等）全部并入选择题；§2 仅保留唯一 CNN 大题（同学 C「告诉你步长、卷积核、输入、填充，让你计算」；同学 A「第三题算卷积输出和参数量」线索），数字/问法/分值待补。
- 附录 A 仍 75 条，附录 B/C/D 原样未动；待补清单更新（勾掉大题数量；新增 CNN 大题题干/分值、16+6 与 16*4+6*6 的拆分、第 2 题答案等）。
- PDF 9 页（xelatex 两次编译通过）；cuhksz 提交 `6da2718` 已推送 origin/main。
- 站点无页面/data 改动，无需 Pages 校验。

## 补记（2026-12-16）· AIR5011 期末回忆：v5（GRU 门题原卷题号线索）
- 同学 A 补充：「gru的两个门好像是第七题吧，在第二张卷子的正面最上方」。
- MD/TeX 已更新：Q3（GRU 两个门）条目与附录 A 增至 76 条；PDF 仍 9 页。
- cuhksz 提交 `55edaff` 已推送 origin/main；站点无页面/data 改动，无需 Pages 校验。

## 补记（2026-12-16）· AIR5011 期末回忆：v6（lom 位置、Transformer/注意力多题、CBOW/负采样）
- 同学 A 补充：「lom 在第二张纸的背面中间第二题（好奇怪的记忆点）」；「transformer 和注意力机制这一块是考了好几题的，具体忘了」；「梯度相关的推导没考」；「除了我提到的两个计算以外别的好像没有公式相关的了」；「CBOW 考了」「负采样也考了」。
- MD/TeX 已更新：Q9（指标计算）补 lom 位置、Q14（Word2Vec）补 CBOW/负采样、§3 整体考情补 Transformer/注意力多题与无梯度推导等；附录 A 增至 88 条；PDF 仍 9 页。
- cuhksz 提交 `79a7a27` 已推送 origin/main；站点无页面/data 改动，无需 Pages 校验。

## 补记（2026-12-16）· AIR5011 期末回忆：v7（CBOW/负采样选项细节）
- 同学 A 再补：「好几题的选项设计负样本正样本」「但是笨人不会所以没记住」（紧接 CBOW / 负采样）。
- MD/TeX 已更新：Q14 补入该细节；附录 A 增至 90 条；PDF 仍 9 页。
- cuhksz 提交 `a4f75ef` 已推送 origin/main；站点无页面/data 改动，无需 Pages 校验。

## 补记（2026-12-16）· AIR5011 期末回忆：v8（删去来源说明、附录与整体考情）
- 用户要求：删掉「素材来源说明（截图那一段）+ 附录 A–D + 整体考情」。
- MD/TeX 已删减：标题下只保留日期/版本行；删除「素材来源…」「本稿只做归类…」「为保护隐私…」「题号…」说明块；删除 §3 整体考情；删除附录 A–D（原 90 条原始对话等）；保留 P1、§1 的 18 条选择题、§2 的 CNN 大题、待补充清单；文中引用附录的句子一并清理。
- PDF 9 页 → 4 页；cuhksz 提交 `64ec63f` 已推送 origin/main；站点无页面/data 改动，无需 Pages 校验。

## 补记（2026-12-16）· AIR5011 期末回忆：v9（补位置编码、MoCo）
- 用户新截图：同学 A 提到「位置编码」「moco考了」「多选」（针对 moco）。
- MD/TeX 已补：Q19【单选/多选待确认】位置编码、Q20【多选】MoCo；P1 摘要加入位置编码、自监督学习（含 MoCo 多选）；版本号改第 9 版。
- PDF 仍为 4 页；cuhksz 提交 `594c917` 已推送 origin/main；站点无页面/data 改动，无需 Pages 校验。

## 补记（2026-12-16）· AIR5011 期末回忆：v10（题型更正：16 单选 + 6 多选 = 100，CNN 归入单选）
- 用户更正：「单选16 多选6……把 CNN 变成单选或者多选，这样分数就是 100 了」。
- 文档改动：P1 明确 **单选 16×4=64，多选 6×6=36，合计 100；无独立大题**；删除 §2 大题回忆；CNN 卷积输出/参数量作为 Q21【单选】（原卷单选第 3 题）；表格改为 单选/多选/合计 三行；清单同步更新；版本第 10 版。
- 本稿已列 21 条回忆（部分可能同题），与 22 题相比尚缺 1 条。
- PDF 4 页；cuhksz 提交 `28d954a` 已推送 origin/main；站点无页面/data 改动，无需 Pages 校验。

## 补记（2026-12-16）· cuhksz 课程文件夹改用「课程代码 + 名称」
- 用户要求：给 GitHub 仓库根目录的课程文件夹标注名字（例：AIR5011 深度学习）。
- 8 个课程文件夹已用 git mv（AIR5011 因临时句柄先逐项移动再删空目录）改名并推送：`AIR5011 深度学习`、`AIR5058 具身智能`、`CIE6004 计算机视觉`、`CSC5001 算法设计与分析`、`CSC5041 数据库导论`、`CSC5051 自然语言处理`、`DDA5001-DAI 机器学习`、`DDA5001-LiXiao 机器学习（李肖）`；`0.资料` 不变。
- 同步更新根 README 结构表/选课攻略路径、AIR5058/CSC5041/DDA5001-LiXiao README 中的目录树与相对链接；全仓 `*.md` 已无旧目录路径引用。
- cuhksz 提交 `6343f19` 已推送 origin/main（远端树已确认）；站点仅日志改动，无页面/data 改动。
- 随后用户补充老师名：`DDA5001-DAI 机器学习` → `DDA5001-DAI 机器学习（代忠祥）`；同步根 README、LiXiao README 链接与该班 README 的教师中文名；cuhksz 提交 `94126ef` 已推送。
- 用户补充选课攻略：根 README「选课攻略（个人向）」新增 AIR5011 深度学习条目——考试占比少（25%），推荐有深度学习基础的同学选，课堂有随机签到分数（26 届最后一次课签到了 5 分）；cuhksz 提交 `e61a3b8` 已推送。
- 用户截图要求去掉根 README 的「参与整理」块与「DDA5001-LiXiao 机器学习（李肖老师班）」重复说明块；cuhksz 提交 `f492079` 已推送。
- 用户补充 CIE6004 选课信息：韩老师口碑反转？倒数第二节课透露考试题；根 README 的 CIE6004 条目已补上这句话；cuhksz 提交 `6aa5364` 已推送。
- 用户要求暂时去掉 GitHub 个人主页（Yuxuan-Leo/Yuxuan-Leo）README 的 Homepage 链接；只保留邮箱；profile 仓库提交 `44d8982` 已推送。站点无改动。
- 用户要求把 `bb1/AIR5023` 传到 cuhksz：新增 `AIR5023 机器人数学基础/`，含 `course_content/`（20 份讲义 + 三次作业题目/答案）、`作业/`（HW1–HW3 解答与 LaTeX）、`开卷参考/`（3 份开卷复习 PDF + `课件译文/` 的 PDF/MD/分篇/逐页/LaTeX）；`_bb_sync/` 按 `.gitignore` 未纳入；重写课程 README 目录说明，根 README 结构表与选课攻略 AIR5023 条目同步更新。cuhksz 提交 `8ccd69f` 已推送。
- 用户补 CIE6004 选课提醒：作业一定认真写，助教真的会一个个看（有同学因此只拿到 80 来分，血亏）；根 README 的 CIE6004 条目已加粗写入；cuhksz 提交 `5a88c72` 已推送。
- 用户指出要的是荧光笔高亮而非加粗；已改为 `<mark>**作业一定认真写**：助教真的会一个个看（有同学因此只拿到 80 来分，血亏）。</mark>`（GitHub 渲染为黄色高亮）；cuhksz 提交 `6eccf96` 已推送。
- 用户 2026-12-16 补 AIR5058 具身智能选课信息：期中占 30 分，有两个仿真、几次作业和一个 pre；根 README 的 AIR5058 条目已追加「期中占 30 分，有两个仿真、几次作业和一个 pre」；cuhksz 提交 `37d6522` 已推送。

- 2026-12-17：用户交来 `frustum_pointnets_2d_to_3d_box_strict.html`，接入站点 `leetcode/assets/cv/frustum_pointnets.html`，分类 `大模型 / 计算机视觉 / 2D-3D`（新建叶子；原文件即按 2D 框→3D 框组织，没有挪到「目标检测和分割」）。排版调整：容器放宽到 1040px、列表/按钮/公式/标题字号整体放大、桌面详情双栏 1.12fr/1fr、SVG 文字 1.1 倍、≤760px 单列（曾因媒体查询放在第一段 style 被后面的 `.fp7-grid` 基础规则覆盖，已移到第二段 style 之后）。`leetcode/data.js` 新增 Frustum 条目（`assets/cv/frustum_pointnets.html?v=20261217-1`），`leetcode/index.html` 的 `data.js?v=` 从 `20261215-8` bump 到 `20261217-1`。站点提交 `1eef83e` 已推送；线上校验 data.js 含 `2D-3D` 字符串、asset 200（41664 bytes）、index 的 `data.js?v=20261217-1` 生效；本地 1280/390 列表与详情无横向溢出。分类判断：放在 `2D-3D` 合理（Frustum PointNets 的起点就是 2D 检测框 + 视锥），但与现有 `目标检测和分割` 有主题交叉，若以后条目变多可考虑在 `2D-3D` 下再细分或把检测类条目归一。

- 2026-12-17：用户发来 `E:\temp\2\课程\具身\AIR5058_Final_`（11 个文件，约 545 MB）：已将原始提交目录上传到 cuhksz `AIR5058 具身智能/Assignments/项目/AIR5058_Final_/`（`report/`、`video/`、`tmp/`）；`code/5058.zip`（543,319,249 字节，约 518 MB）超过 GitHub 单文件限制，放到 Release `air5058-final-large-files`（资产 `5058.zip`，sha256 `a5d647df39617100ba53b59cdea7631db19bf9071f3d7de0d505ea3b778ca9f1`），并已在该目录 README、`code/README.md` 与课程 README 备注原路径为 `AIR5058_Final_/code/5058.zip`；cuhksz 提交 `1e1574b` 已推送。
- 2026-12-17：用户补充 AIR5023 考后评价——考完试了，期末开卷，很多都能抄到，推荐选这门课；已追加到根 README 选课攻略 AIR5023 条目末尾；cuhksz 提交 `51fceee` 已推送。

- 2026-12-18：用户交来 `kernel2i_blur_combo_v2.html`，接入 `leetcode/assets/cv/kernel2i_blur_combo.html`，分类 `大模型 / 计算机视觉 / 图像增强和锐化`（新建叶子；内容就是 3×3 卷积核做平移/增强/模糊/锐化，放「图像增强和锐化」比放进 2D-3D 或目标检测更贴切）。按用户要求改：标题改为「图像增强、平移与锐化」；P2 改为先右移 1 格再 ×2，第 ④ 核改为先右移 1 格再减模糊（变清晰），顶部加总述「一共就两种图像变换形式（图像平移，清晰（模糊）），所有的变化都是这两种变化的叠加」；排版放大（容器 1000px、标题 23px、正文 15.5px、四个面板两行说明、SVG 文字加大、手机 SVG 横向滚动）。`leetcode/data.js` 新增条目（tag `图像增强和锐化`、id/method 留空，按站点偏好不额外加方法标签），`leetcode/index.html` 的 `data.js?v=` 从 `20261217-1` bump 到 `20261218-1`。本地 1280/390 列表与详情均无横向溢出，控制台无错误。
- 2026-12-19：用户要求重新上传 CIE6004（旧 Release 删除重建）。已删除旧 Release cie6004-large-files 并以同名 tag 重建：资产 9 个，全部上传并校验通过（gh API 的 size 与 sha256 digest 均与本地一致）：CIE6004-LectureSlides-PPT.zip（1,027,848,440 B，14 个 PPT）、xiezong-record.MOV（1,600,436,392 B）、group-project.zip.part01–part05（4×1,677,721,600 + 1,278,055,735 = 7,988,942,135 B）、project1-release.tar.gz（586,889,250 B）、ssignment2-release.zip（286,535,405 B）。仓库 CIE6004 计算机视觉/ 共 41 个文件（剩余 40 个文件约 280.8 MB 从 bb1 复制，已排除 PPT/视频/大项目包）；更新根 README、CIE6004 README、三个子项目 README（Release 下载、分卷合并、校验值、资料索引），根 README 结构行改为「PPT、视频与项目大文件放 Release，其余导学材料在库里」；cuhksz 提交 341bb4 已推送（git 需用本机代理 127.0.0.1:7890，命令 git -c http.proxy=http://127.0.0.1:7890 push；推送时提示 submitted.zip 80.96 MB 超 GitHub 推荐 50 MB，但成功）。上传日志 _tmp\cie_release\upload.log。

- 2026-12-19：CIE6004 Release 全部 9 个资产已上传并逐个比对 sha256 digest 与大小，全部一致；Release 说明含 PPT 包、视频、三个项目大包与分卷合并命令/校验值；仓库与 Release 均已验证。补传 handoff 时 git add -A 把之前本地待确认的 R-CNN 家族整合改动一并提交：leetcode/assets/detection/rcnn-family.html（上方「理论讲解」四卡 + 下方「RPN 的过程」新块）、新增 leetcode/assets/detection/roi-pool-align-rpn.html、leetcode/data.js 对应条目与 leetcode/index.html（data.js?v=20261218-2）；cuhksz 远端 341bb4、站点远端 51aab88 均已验证；线上已确认 index data.js?v=20261218-2、data.js 含 R-CNN 家族条目、wrapper 显示两个中文大标题、新页 200（72,805 B）。推送使用 git -c http.proxy=http://127.0.0.1:7890 push。

- 2026-12-19：用户要求把 `CV期末考试回忆题.pdf`（8 页，3,704,059 B）传进 cuhksz，并删掉截图里看到的「笔记」文件夹。已把 PDF 放入 `CIE6004 计算机视觉/考试回忆/CV期末考试回忆题.pdf`；`git rm -r "CIE6004 计算机视觉/Content/笔记"` 删除 11 个文件（ipynb/html/zip/assets，源目录 bb1 保留）；CIE6004 README 删除「笔记/」条目、把误写的「期中/：具身期中回忆」改为「考试回忆/：CV 期末考试回忆题（回忆整理，非官方答案）」，第一段说明改为「考试回忆」；根 README 的 CIE6004 描述改为「PDF/考试回忆/透题/作业提交在仓库」；cuhksz 提交 `c6f3e8e` 已推送并用 GitHub API 验证远端无 `CIE6004 计算机视觉/Content/笔记`、`考试回忆/CV期末考试回忆题.pdf` 存在。

- 2026-12-20：用户指出 CV 考试回忆第 7 题第 2 小问还要补一句「labels 有什么用」。已把 `CIE6004 计算机视觉/考试回忆/CV期末考试回忆题.pdf` 第 7 页的问答题区重新排版，第 2 小问第二行改为「对 frustum 中的每个点进行什么处理？每个点的 labels 有什么用？」（第 1、3 小问原样重排；PDF 仍 8 页，字体子集化后 3,745,263 B）。cuhksz 提交 `d4feef9`（16MB 版）后紧接 `e45c79f` 替换为精简版并推送，远端文件大小 3,745,263 B 已验证。


- 2026-12-20（最短路）：用户发来 `bellman_ford_titled.html` 与 `floyd_warshall_titled.html`，要求放到 `leetcode/图/最短路`，两页放一起，并说明「BF 对每一个顶点做一次就变成全员最短路径」。已新建 `leetcode/assets/graph/shortest-path/`：`bellman-ford.html`、`floyd-warshall.html`（放大字号、max-width 1000、透明底）与 wrapper `index.html`（01 Bellman-Ford → 关键连接金色块 → 02 Floyd-Warshall；关键块写明 BF 每点跑一次 = 全源 O(|V|²|E|)，对比 Floyd 一次 DP O(|V|³)）；`data.js` 在「最大流与最小割」后新增「最短路：Bellman-Ford 与 Floyd-Warshall」条目（path LeetCode/图/最短路，tag 图，method 空，demo `assets/graph/shortest-path/index.html?v=20261220-1`），`index.html` 的 data.js 版本改为 `data.js?v=20261220-1`。站点提交 `7812016` 已推送；Pages 验证：data.js 含新条目（200 / 18752 B），三个页面均 200；线上 Puppeteer 验证桌面/移动筛到「最短路」1 条、详情 iframe 内两页轻量主题、无横向溢出、控制台无错误。


- 2026-12-20（skill）：新增技能 `ppt-to-interactive-deck`（英文 PPT/PDF 课件 → 单文件中文交互 HTML 课件）。本机技能目录 `C:\Users\Administrator\.dsh\skills\ppt-to-interactive-deck\` 已创建并被 DSH 技能目录识别；同时把同一套文件（含 `SKILL.md`、`README.md`、`scripts/extract_slides.py`、`assets/template.html`、`assets/example-output.png`）同步到站点仓库 `skills/ppt-to-interactive-deck/`，方便在线查看/下载。已验证：提取脚本对 PDF（8 页）与 PPTX（117 页）正常；模板的 Tab/翻页/键盘/开关/rAF 动图在桌面与 390px 移动端无溢出、无控制台报错。GitHub 目录：`https://github.com/Yuxuan-Leo/Yuxuan-Leo.github.io/tree/main/skills/ppt-to-interactive-deck`。


- 2026-12-20（skill 位置更正）：用户指出 `ppt-to-interactive-deck` 应放课程资料仓库的 `0.资料/Skill/`，不是站点仓库。已从本站点仓库移除 `skills/ppt-to-interactive-deck/`；现位于 `cuhksz` 仓库的 `0.资料/Skill/ppt-to-interactive-deck/`（cuhksz 提交 `84c8461`，已推送），并在 `0.资料/Skill/README.md`、`0.资料/README.md`、根 `README.md` 补齐索引。新 GitHub 目录：`https://github.com/Yuxuan-Leo/cuhksz/tree/main/0.资料/Skill/ppt-to-interactive-deck`；本机技能目录仍为 `C:\Users\Administrator\.dsh\skills\ppt-to-interactive-deck\`。


- 2026-12-20（改名）：`cuhksz` 仓库把 `0.资料/` 改名为 `其他资料/`（提交 `4e2f59c`）；同步替换了根 README、其他资料 README、Skill README、bb-download README、mail-triage SKILL 中的 6 处路径引用，旧 `0.资料` 无残留。skill 新地址：`https://github.com/Yuxuan-Leo/cuhksz/tree/main/其他资料/Skill/ppt-to-interactive-deck`。


- 2026-12-20（skill 示例）：把 `csc5001_np_all_4_lectures_deck.html`（CSC5001 第 18–21 讲 NP 完全性，4 讲/107 页，83,327 字节）作为完整成品参考加入 skill 的 `assets/example-csc5001-np-4-lectures.html`，并在 `SKILL.md` 与 `README.md` 中注明。本机技能目录与 cuhksz 仓库已同步；cuhksz 提交 `9ba5a24` 已推送，raw 文件 200。示例地址：`https://github.com/Yuxuan-Leo/cuhksz/blob/main/其他资料/Skill/ppt-to-interactive-deck/assets/example-csc5001-np-4-lectures.html`。


- 2026-12-20：按用户要求删除 cuhksz 的 `CIE6004 计算机视觉/Assessment Scheme/`（含 Group_Project_Requirements.docx），并移除 CIE6004 README 中对应条目；cuhksz 提交 `43b3fc7` 已推送，远端目录已确认无 Assessment Scheme。


- 2026-12-20：用户截图指出根 README 的目录树漏了 `ppt-to-interactive-deck`；已在 `其他资料/Skill/` 树补上该行；cuhksz 提交 `89cea4e` 已推送，远端 README 已包含。
- 2026-12-20：用户发来 `DDA5001回忆部分整理.pdf`（111,947 B）与 `原始稿.pdf`（1,503,420 B），要求上传到 DDA5001 机器学习。已按「两个班都放」处理：`DDA5001-DAI 机器学习（代忠祥）/考试回忆/` 与 `DDA5001-LiXiao 机器学习（李肖）/考试回忆/` 各放这两份 PDF；两班 README 的目录树与说明各补一条。cuhksz 提交 `ecc5a74` 已推送，远端 API 已确认 DDA5001-DAI 的 `考试回忆/` 内含两文件（111,947 / 1,503,420 B）。
- 2026-12-20：用户要求把 `DDA5001-LiXiao 机器学习（李肖）` 下的 `Information/` 与 `Tutorial Recordings/` 移入 `Content/`；已用 git mv 完成，README 目录树和 Release 备注改为 `Content/Tutorial Recordings/`；cuhksz 提交 `36bb99c` 已推送，远端 API 确认 `Content/` 下包含 Information 和 Tutorial Recordings。
- 2026-12-20：用户要求把 `DDA5001-DAI 机器学习（代忠祥）` 的 `Information/`、`复习资料/`、`录音转文字/` 移入 `Content/`；已完成 git mv，README 目录树与 `Content/Information`、`Content/录音转文字` 引用同步更新；cuhksz 提交 `19f03d6` 已推送，raw README 已确认新路径。
- 2026-12-20：用户要求把 `DDA5001-LiXiao 机器学习（李肖）` 根目录的两份期末样卷 `DDA5001_26fall_sample_final.pdf` 与 `..._SLU.pdf` 放入 `复习资料/`；已完成 git mv，LiXiao README 的目录树与样卷说明改为 `复习资料/`，DAI README 的样卷说明改为 `Content/Exam Samples/`；cuhksz 提交 `dea46fd` 已推送，raw README 已确认新路径。
- 2026-12-21：继续完善 `ppt-to-interactive-deck` 动图 skill：新增模式 B（双视图同步动图）说明、`assets/template-animation.html`（Bellman-Ford 8 步模板）、`assets/prompt-algo-html.md`（免安装提示词）、`scripts/verify_html.py`（静态自检）；更新 `SKILL.md` 与 `README.md`。模板浏览器测试通过（1280/390 无横向溢出、无控制台错误、键盘/按钮/trace 行交互正常），cuhksz 技能目录已同步，提交 `1f392cb` 已推送；cuhksz 远端 5 个改动文件均确认 200。
- 2026-12-21：用户上传 `CSC5001_算法期末回忆.tex` 与 `.pdf`，要求放到 CSC5001 期末回忆。已放入 `CSC5001 算法设计与分析/exam回忆/`（PDF 289,653 B、tex 9,825 B，并从 PDF 抽出 LaTeX 引用的 `branch_bound_tsp.png` 134,321 B），本地 xelatex 复编译通过；CSC5001 README 的目录树和新增「考试回忆」小节已更新。cuhksz 提交 `c933c3b` 已推送，raw 校验三文件 200（PDF 289,653 B）。
- 2026-12-21：用户认为 `CSC5001 算法设计与分析/Assessment Scheme/`（Project1–4 模板与数据）没必要保留，已用 git rm 删除 38 个文件，并移除 README 目录树中的对应行；cuhksz 提交 `319e909` 已推送，远端目录现为 Content / Final Review / Projects / exam回忆。
- 2026-12-21：用户补充两份期中真题 `midterm(1).pdf`（4 页，2026-10-31 期中考试）与 `midterm_sol(1).pdf`（9 页，Midterm Review & Grade Appeals 讲评/参考答案），要求传到 CSC5001 回忆里。已命名为 `CSC5001_算法期中真题.pdf`（129,537 B）与 `CSC5001_算法期中真题_参考答案.pdf`（158,378 B），放入 `CSC5001 算法设计与分析/exam回忆/`；README 目录树与「考试回忆」清单已更新。cuhksz 提交 `ec573fb` 已推送，远端目录 API 已确认两文件。
- 2026-12-21：用户把 `bb2\AIR5059` 上传到 cuhksz，课程名「AI数学基础」，并补选课信息「AI 方向选的，不做评价；考试占比 60%」，同时要求新开专栏 `nano-coding`（介绍手搓小的基本原理）。已新建 `cuhksz/AIR5059 AI数学基础/`（Content 下 13 讲 lecture PDF、Assignment1–3 及参考答案，共 20 个文件约 6.33 MB；Assignment2 题目从 `bb2\ASSIGNMENTS\AIR5059\02 Assignment 2\题目\assignment2(1).pdf` 补入）并写课程 README；根 README 增加结构行与选课攻略条目 `**AIR5059 AI数学基础**：AI 方向选的，不做评价；考试占比 60%。`；新建 `cuhksz/nano-coding/README.md` 并在根 README 加「专栏：nano-coding（手搓小的基本原理）」段落+结构行。cuhksz 提交 `00e4648` 已推送，raw 校验根 README、课程 README、nano-coding README 均 200 且包含新条目。
- 2026-12-21 更正：用户指出 `nano-coding` 应作为 GitHub 个人主页下的独立仓库，而不是 cuhksz 内的专栏。已新建 public 仓库 https://github.com/Yuxuan-Leo/nano-coding 并本地 clone 到 `E:\temp\5问题\_gh\nano-coding`（README 提交 `19989a5`）；已从 cuhksz 移除 `nano-coding/` 目录与根 README 的专栏段落/结构行（cuhksz 提交 `3836578` 已推送，远端 API 确认根 README 不再提 nano-coding、目录已 404，raw CDN 有缓存延迟）；`_gh\README.md` 本地索引已加入 nano-coding 仓库；本 handoff 同步记录。
- 2026-12-22：在 `nano-coding` 仓库新增 Capstone 项目文件夹 `huawei-nav-preference/`（简介写「港中深 Capstone 项目」），内含中文讲解模板页 `index.html` 与 `README.md`；另新建仓库首页 `index.html`（项目卡片入口）并更新根 README。已开启 GitHub Pages（source main/），站点 https://yuxuan-leo.github.io/nano-coding/ ，项目页 https://yuxuan-leo.github.io/nano-coding/huawei-nav-preference/ 。提交：`24b50b6`（建页）、`bce2ef0`（内联 SVG favicon，消除 404）。线上验证 1280/390 无溢出、无 console 错误、锚点跳转正常。
- 2026-12-22：用户反馈页面必须有中文目录，已新增「00 目录」章节（7 个中文链接卡片，含每章内容提示）、顶部导航加「目录」入口，并把正文里残留的英文标签（Background/Objective/Deliverable/Question 01–04/STEP 01–04）全部换成中文；README 补「讲解网页的中文目录」表；hub 的 Capstone 标识改为「港中深 · Capstone 项目」。nano-coding 提交 `5ab5f88` 已推送；线上页面已确认含 `id="contents"`、7 个 `toc-item`、导航「目录」、无溢出且无报错。
- 2026-12-22：用户上传 `Capstone项目信息_华为汽车.pdf`（208,502 B）与 `Capstone 项目指南（中文翻译）(2).pdf`（215,693 B），要求放进新建的 `huawei-nav-preference/` 文件夹。已复制并去掉文件名中的 `(2)`，最终为 `Capstone项目信息_华为汽车.pdf` 与 `Capstone 项目指南（中文翻译）.pdf`，README 的目录说明已补两行；nano-coding 提交 `de82f74` 已推送。
- 2026-12-22：用户要求去掉项目页所有章节标题、只保留「参考资料」，并加入论文 `Connecting the Dots: Training-Free Visual Grounding via Agentic Reasoning` 的 DOI 超链接 `https://doi.org/10.1609/aaai.v40i9.37709`。已把 `huawei-nav-preference/index.html` 重写为精简页（项目标题 + 唯一章节「参考资料」+ 论文链接），README 同步精简；nano-coding 提交 `d09902e` 已推送。线上验证：仅 1 个 `h2`（参考资料）、1 条 `.ref-title` 链接到该 DOI、无旧章节文案、1280/390 均无横向溢出、无 console 错误。
- 2026-12-22：用户给出团队成员（燕方毅 MAIR 26 级硕士生、刘宇轩 MAIR 26 级硕士生、刘泽轩 24 级 CSE 本科生、李家宝 24 级 SDS 学院本科生、另留 1 个空位给即将到来的人）并附 4 张头像。已在 `huawei-nav-preference/index.html` 新增「团队」章节：4 张成员卡片（头像复制到 `assets/team/`）+ 1 张虚线「虚位以待 / 即将到来的人」卡片；导航加「团队」；README 增加团队表与 assets 说明。nano-coding 提交 `ba420aa` 已推送。线上验证：`h2` 为团队/参考资料，5 张卡片、4 张头像均加载（360px），1280/390 无横向溢出、无 console 错误。
- 2026-12-22：用户要求参考博客布局，并把标题定为「项目概述 / 成员介绍 / 参考资料」，同时整理文件夹。已把 `huawei-nav-preference/` 重构为左侧 sticky 编号目录 + 右侧正文（深色底 + 米白卡片 + 金色章节标题），新增 `assets/css/style.css`、`assets/js/site.js`（目录点击滚动 + 滚动高亮），两份 PDF 移到 `docs/`，并把页面改成三节：项目概述（来自项目信息 PDF 的背景/目标/实验设置/指标与 PDF 下载）、成员介绍（4 位 + 1 空位）、参考资料（论文 DOI 链接）；README 目录说明同步更新。nano-coding 提交 `64f4250`、`c469295` 已推送。线上验证：三个标题正确、侧栏目录锚点点击与高亮正常、5 张成员卡、4 张头像（360px）、两份 PDF 200、CSS/JS 200，1280/390 无横向溢出、无 console 错误。
- 2026-12-22：用户自行重做了 Capstone 页（nano-coding 提交 `389bdee`，单文件 + 交互式 4 条候选路线示意图），随后要求「把这个去掉」。已 `git pull --rebase` 后删除 `<figure class="panel">` 示意图块及其 CSS（示意图面板段）与 JS（ROUTES/PREFS/AGENTS/render 等），hero 改单列，删除 `.thesis` 句子；本地 1280/390 无溢出无报错，nano-coding 提交 `6996b59` 已推送。
- 2026-12-22：用户再次重改页面并删掉「项目概述」正文文字（nano-coding 提交 `06b958e`），随后要求：去掉两个 PDF 的文件框、改成超链接；题目「华为汽车…」改一行并在旁边放华为 Logo。已改为 `.hero-title` flex 行（h1 去 `<br>`、桌面 `white-space:nowrap`、字号 `clamp(17px,2vw,30px)`）+ `assets/img/huawei-logo.svg`（红色花瓣保留、字标改米白 #f4efe4，源文件取 cdn.worldvectorlogo.com huawei-2.svg）；overview 去掉 `.paper` 框，`.doc-links` 去边框改为金色下划线超链接；移除 `.thesis` 文案。nano-coding 提交 `cf4760d` 已推送。线上验证：1280 标题 1 行、Logo 200（57×36 渲染）、概述无 paper 框、两个 PDF 为下划线超链接（target=_blank）、参考资料的 paper 框保留、390 无横向溢出、无 console 错误。
- 2026-12-22：用户要求标题去掉「华为汽车」前缀。已把 `huawei-nav-preference/index.html` 的 `<title>`、`<h1>` 与页脚改为「面向多具身智能体的个性化导航偏好建模研究」，并顺势把 h1 字号放大到 `clamp(20px,2.5vw,38px)`（仍单行 + 右侧华为 Logo）。nano-coding 因 github.com 超时，改用 GitHub Git Data API 提交，最终提交 `e435831`（LF 规范化；前一步 `79f97e6` 是同一改动的 CRLF 版）；本地已 `reset --hard origin/main`。线上验证：标题无「华为汽车」、Logo 200、1280 标题 1 行 / 390 两行、无溢出无报错。
- 2026-12-22：用户要求把「参考资料」里的论文改成跳转到新网页（3.1 子标题 GroundAgent），并新开页面做论文讲解（给了中文摘要）。已新增 `huawei-nav-preference/groundagent.html`：标题「3.1 GroundAgent」，含摘要/关键信息/方法/实验结果/总结与思考（后三节为待补充占位），左侧目录可跳转高亮、可返回 Capstone 页；`index.html` 参考资料标题改为站内跳转（去掉 target=_blank），meta 行加「3.1 GroundAgent · 论文讲解」，DOI 链接保留；`style.css` 加 `.todo` 占位样式与末段去 margin；README 补一行。nano-coding 提交 `2508cc1` 已推送。线上验证：点击参考资料进入 groundagent.html、标题/目录正常、1280/390 无横向溢出、无 console 错误。
- 2026-12-22：用户要求去掉 hero 副标题「港中深（香港中文大学（深圳））Capstone 项目 · 合作方：华为智能汽车解决方案 BU」。已删除 `huawei-nav-preference/index.html` 的 `.sub` 一行（保留左侧「港中深 · Capstone 项目」与页脚副标题）。nano-coding 提交 `d115b21` 已推送。线上验证：该文案不在页面、Logo 正常、1280/390 无横向溢出、无报错。
- 2026-12-22：用户要求题目改为「多具身Agent个性化导航研究」，华为 Logo 放到前面并放大。已把 `huawei-nav-preference/index.html` 的 `<title>`、`<h1>` 与页脚副标题改为「多具身Agent个性化导航研究」，`.hero-title` 里 Logo 移到 h1 之前；`style.css` 中 `.hw-logo` 放大到 `clamp(28px,3.6vw,52px)`（移动端 `clamp(24px,6.4vw,34px)`）；README 一级标题同步。nano-coding 提交 `a4dc1c5` 已推送。线上验证：标题新文案、Logo 在标题左侧且更大（1280 下高 46px）、1280/390 无溢出无报错。
- 2026-12-22：用户要求 GroundAgent 页「关键信息/方法/实验结果/总结与思考」这些先不加。已删除 `groundagent.html` 的 `#highlights`、`#method`、`#results`、`#summary` 四节，左侧目录只保留「1. 摘要」，页面只留摘要四段；README 说明同步。nano-coding 提交 `94707df` 已推送。线上验证：只有 abstract 一节、4 段摘要、1280/390 无溢出无报错。
- 2026-12-22：用户要求把华为 Logo 从正文标题旁移到侧栏品牌区、正文 logo 去掉并调整大小。已把 `index.html` 的 `.hero-title` 中 Logo 删除，在 `index.html` 与 `groundagent.html` 的 `.side-head` 里、「港中深 · Capstone 项目」下方各加一个 `.hw-logo`；`style.css` 中 `.hw-logo` 改为 `margin-top:14px;height:clamp(24px,2.4vw,32px)`，移动端 `height:clamp(22px,5.4vw,28px);margin-top:0;align-self:center`。nano-coding 提交 `177e512` 已推送。线上验证：正文 hero 无 img、侧栏有 logo（1280 下 49×31）、1280/390 无溢出无报错。
- 2026-12-22：用户要求侧栏的「nano-coding.」品牌字与「港中深 · Capstone 项目」小字去掉、华为 Logo 放大。已把 `index.html` 与 `groundagent.html` 的 `.side-head` 改为只放品牌链接包裹的 `<img class="hw-logo">`（保留 `href="../"` 回到 nano-coding 首页），`.hw-logo` 放大为 `height:clamp(34px,3.2vw,46px)`（移动端 `clamp(26px,6.6vw,36px)`）。nano-coding 提交 `4477544` 已推送。线上验证：brand 文本为空、无 `.side-kicker`、侧栏 logo 1280 下 65×41 / 390 下 41×26、无溢出无报错。
- 2026-12-22：用户要求左侧目录加上 3.1 跳转（并要求保留卡片里的 P2 meta 行「3.1 GroundAgent · 论文讲解 · DOI」）。已在 `index.html` 左侧 `.toc` 的「3. 参考资料」下新增 `<a class="sub" href="groundagent.html"><span class="num">3.1</span>GroundAgent</a>`，`style.css` 加 `.toc a.sub` 缩进样式；卡片 ref-meta 行保持原样。nano-coding 提交 `6e7c81d` 已推送。线上验证：目录 4 项、点击 3.1 进入 groundagent.html、meta 行仍在、无溢出无报错。
- 2026-12-22：用户要求 GroundAgent 文章开头放论文链接。已在 `groundagent.html` hero 里 sub 下方新增 `<p class="paper-link"><a href="https://doi.org/10.1609/aaai.v40i9.37709" target="_blank">🔗 论文链接：https://doi.org/10.1609/aaai.v40i9.37709</a></p>`，`style.css` 加 `.paper-link` 样式（自动换行）。nano-coding 提交 `bea77ce` 已推送。线上验证：链接文案与 href 正确、1280/390 无溢出无报错。
- 2026-12-22：用户要求项目概述里两个 PDF 链接改成预览块。已用 PyMuPDF 渲染两份 PDF 首页为缩略图 `assets/docs/capstone-info.png`、`assets/docs/capstone-guide.png`（700×991），`index.html` 的 `.doc-links` 换成 `.doc-grid` 两张 `.doc-card`（缩略图 + 标题，点开原 PDF 新标签），`style.css` 加 `.doc-grid/.doc-card/.doc-thumb/.doc-name`；README 补 `assets/docs/` 一行。nano-coding 提交 `aa9e84e` 已推送。线上验证：两张卡片、缩略图加载成功、1280/390 无溢出无报错。
- 2026-12-22：用户要求 GroundAgent 页题目直接改成第二行论文题目的中文翻译。已把 `groundagent.html` 的 `<h1>` 由 `GroundAgent` 改为「串点成线：基于智能体推理的免训练视觉定位」，`<title>` 同步为「… · 3.1 GroundAgent」，副标题英文原题保留；`style.css` 移动端媒体查询改为 `.hero-title h1,.hero h1`，避免 groundagent 页 h1 在窄屏 `nowrap` 溢出。nano-coding 提交 `431b2c3` 已推送。线上验证：h1 中文翻译、1280 一行 / 390 两行、无横向溢出无报错。
- 2026-12-22：用户要求摘要段落首行缩进。已在 `style.css` 的 `.lede` 加 `text-indent:2em`。nano-coding 提交 `113fff3` 已推送。线上验证：四段 `.lede` 的 text-indent 均为 31px（2em）、1280/390 无溢出无报错。
- 2026-12-22：用户发来 GroundAgent 流程示意图，要求英文译中文、放到 `groundagent.html` 顶部做预览文章块超链接并调整大小。已用 HTML 重绘中文版（5 栏：GPT-4o / 查询：后场的那个人 / 实例 0 / 实例 1 / 候选选择，中文译注）→ Edge 截图生成 `huawei-nav-preference/assets/img/groundagent-figure-zh.jpg`（3300×1516，约 556KB）；`groundagent.html` 在 `</header>` 后加 `.fig-block > a.fig-card`（缩略图 + 文案「GroundAgent 流程示意图（中文重绘）· 点击查看大图」，点击新标签打开原图）；`style.css` 加 `.fig-block/.fig-card/.fig-cap`（max-width 660px，深色卡片样式）。nano-coding 提交 `d3c4fe8` 已推送；线上验证图 200、加载完整、1280 卡片宽 634 / 390 宽 328、无溢出无报错。
- 2026-12-22：用户要求「P1 替换为 P2」（图块说明行换成论文链接）。已把 `.fig-card` 由 `<a>` 改为 `<div>`，图片包进 `.fig-img`（点击仍打开原图），说明行 `.fig-cap` 改为论文链接（DOI），并删掉页首重复的 `.paper-link`；`style.css` 加 `.fig-img{display:block}` 并把 `.fig-cap` margin 重置为 `10px 0 0`。nano-coding 提交 `3870a10` 已推送；线上验证 cap 链接为 DOI、hero 无 paper-link、图加载完整、1280/390 无溢出无报错。
- 2026-12-22：用户要求在 nano-coding 建 `RL/PPO/`，放入其 PPO 手搓 py 代码并写 README + PPO 讲解网页（空内容，README 给网页链接）。已创建 `RL/PPO/ppo_from_scratch.py`（17.7KB，原样保留并 py_compile 通过）、`RL/PPO/README.md`、`RL/README.md`、`RL/PPO/index.html`（空壳页，深色 + 奶油卡片风格，仅标题 + 「讲解内容待补充」）。nano-coding 提交 `752aa1a` 已推送；线上验证页面 200、h1=PPO、README 与 py 原始文件均 200、1280/390 无溢出无报错。
- 2026-12-22：用户要求 nano-coding 根 README 精简。已重写为「一句话定位 + 内容（Capstone、RL·PPO 两条，各带讲解网页链接与目录链接）」；nano-coding 提交 `b384f58` 已推送；线上 raw README 验证 200，含两条链接、旧「这个仓库想做什么」段落已移除。
- 2026-12-22（动画首页）：用户发参考站 ORBIT（单文件动画 landing page），要求 nano-coding 首页做成类似动画网站。重写 `nano-coding/index.html` 为原创同风格落地页（深色 + 金色 #d2a957、Canvas 粒子连线背景、hero 标题逐字上升、滚动揭示、编号分节、三原则带、项目卡两张 Capstone/RL·PPO、更多占位、页脚）；`README.md` 顶部加网站链接；修 `.is-loaded` 选择器为 `html.js.is-loaded`。本地 1440/1280/390 无溢出、无 console 报错。nano-coding 提交 `7ab1951`；线上验证「手搓小的基本原理」、`#field` canvas、`data-reveal`、金色 `#d2a957`、README 链接、Capstone 页 200 均 OK。
- 2026-12-22：nano-coding 新增 `RL/PPO/index.html` 占位页（提交 `7ab1951`）；用户要求「PPO 的页面可以学参考站当背景」，先做了长滚动讲解页，随后用户 m06045 说「暂时不要往后扩展些 还是保持原来内容的空白」，已把 PPO 页还原为原占位内容（RL · PPO / PPO / 讲解内容待补充。）+ 全屏 Canvas 粒子连线背景（暗色、金色 #d2a957、rAF、DPR≤2、reduced-motion 静态）。nano-coding 提交 `0356faf`，线上 200 且 placeholder/canvas 命中、无新章节；本地 1440/390 无溢出无 console 报错。
- 2026-12-22：nano-coding 首页换成牧月 MUYUE 奶酪页风格：从参考站下载 `hero-1920.webp`（259,740 B, 1920×1084）与 `hero-960.webp`（61,350 B），放 `nano-coding/assets/img/`；`nano-coding/index.html` 重写为全屏油画 hero（object-fit cover + 参考站同款遮罩渐变）、eyebrow/大衬线标题/胶囊按钮/三项 facts/滚动提示，配色改为参考站暖色系（--ink #14100c、--cream #f3e9d6、--accent #d8c39a），去掉原 Canvas 粒子背景。nano-coding 提交 `e6f1b8c`；线上 HTML 200 且 hero-1920.webp 引用命中、图片 200 image/webp、无旧 hero__canvas；1440 渲染无 console 报错。
- 2026-12-22：Capstone 页（`nano-coding/huawei-nav-preference/`）hero 换成用户给的气球/平流层舱外景图作背景：原图 2509×874 PNG 转 `assets/img/capstone-hero.webp`（52,656 B，quality 84）+ `capstone-hero.jpg` 备份；`style.css` 新增 `.hero--bg` 圆角横幅（min-height clamp(300px,46vh,440px)，img absolute cover 居中 58%，双渐变遮罩），仅 Capstone 首页用，groundagent.html 不变；移动端 230px。nano-coding 提交 `88942cc` 已推送；线上 HTML 200、capstone-hero.webp 200、CSS 含 .hero--bg、1440/390 无溢出无报错。
- 2026-12-22：nano-coding 首页背景全页延伸为奶酪油画：加 `.page-bg` 固定铺底（hero-1920.webp，50% 55%/cover + 0.34/0.46/0.62 暗纱），`body` 背景改透明让固定层透出（此前 body 背景遮住了负 z-index 背景层）；项目卡片由米白改为深色玻璃（`rgba(24,19,14,.72)` + blur + 暖色描边），kicker/链接改金色、正文改 cream，pill 改半透明白；principles 带与 pending 框同步半透明。nano-coding 提交 `ba922f1` 已推送；线上 HTML 200 且 `.page-bg`/深色卡样式命中，1440/390 无溢出无报错。
- 2026-12-22：Capstone 页背景按用户要求从奶酪改为 ORBIT 地球弧线（用户原话「背景错了 应该是这个」，并给 https://4s2uv0c357hka.space.mcode.cn/）。从 `_tmp/orbit_ref.html` 第一个 img 的 data:image/webp/base64 提取 2400×1355 图（468,102 B）存 `huawei-nav-preference/assets/img/orbit-hero.webp`；`.page-bg` 改为 `url("../img/orbit-hero.webp") 50% 42%/cover` + 暗纱 .50/.62/.82。此前已给 Capstone 页加过 `.page-bg`（奶酪）并把 `.paper`/`.member`/`.doc-card`/`.fig-card` 改成深色玻璃。nano-coding 提交 `20c254b` 已推送；线上 CSS 命中 orbit-hero、图片 200 image/webp；本地 1440/390 无溢出无报错。
- 2026-12-22：Capstone 页侧边栏加玻璃背景以匹配 ORBIT 页背景：`.side` 由 `linear-gradient(rgba(18,19,23,.98),rgba(13,14,17,.98))` 改为 `rgba(18,19,23,.60)→rgba(13,14,17,.72)` + `backdrop-filter: blur(14px) saturate(120%)`（移动端顶栏同步透出）。nano-coding 提交 `79e0cd5` 已推送；线上 CSS 命中；本地 1440/390 无溢出无报错。
- 2026-12-22：GroundAgent 页顶部示意图（中文版）重做：保留英文原图（P1）的 5 张裁剪照片不变，英文全部替换为中文，并按用户给的中文示意图（P2）统一用词：查询「后方场地里的那名球员」、标签「候选 0 投手 / 候选 1 后方球员」、「最终答案：候选 1（正确）✓」，底部补中文图注「图 1：视觉定位任务的定性对比与推理步骤……」。源 HTML `_tmp/groundagent_figure_zh_v2.html`；输出 `huawei-nav-preference/assets/img/groundagent-figure-zh.jpg`（3300×1624，540,836 B）；`groundagent.html` 的 alt 同步更新。nano-coding 提交 `5b43507` 已推送；线上图片 MD5 与本地一致、alt 含新文案。
- 2026-12-22：用户反馈「这个图太小了 放大点」→ `.fig-card` 的 `max-width:660px` 改为 `max-width:none; width:100%`，桌面端图片渲染宽度由 660px 提升到约 932px（正文列宽上限），移动端仍自适应。nano-coding 提交 `31d6fe0` 已推送；1440/390 无溢出无报错。
- 2026-12-22：用户要求示意图按精简中文版填充文字 → 重做 `groundagent-figure-zh.jpg`（3300×1556，414,896 B）：P1 的 5 张原图裁剪不变，文字改为精简版——GPT-4o 面板「直接预测边界框 / 左 0.278 上 0.204 宽 0.267 高 0.318 / 结果：实际误选了前景中的投手」；中列「同一图像与同一文本查询」+「“后方场地里的那名球员”」；绿色组标题「GroundingAgent：先描述候选，再推理选择」；「候选 0 | 投手：白蓝球衣，背号 10 / 位于画面中心，y = 0.409 / 不符合“位于后方”的要求」；「候选 1 | 后方球员：灰黑球衣，JAPAN 字样 / 位于后方，y = 0.718 / 符合查询中的位置与外观」；「候选选择：三步推理 1/2/3 + 最终答案：候选 1（正确）✓」；保留中文图注。源 `_tmp/groundagent_figure_zh_v3.html`。nano-coding 提交 `f0e6655` 已推送；线上图片 MD5 待/已核对，1440/390 无溢出无报错。
- 2026-12-23：PPO 页面重做为交互式工作台（仿 How-Agentic-Companion 的三栏 form，主题保持深色底+米白卡片+金色）：左栏 8 步时间线、中栏 SVG 数据流 + 步骤说明（上一步/播放/下一步/重新开始）+ watch 变量、右栏源码高亮三 tab（输入形式 / PromptDataset / generate_samples，按步骤切换并高亮真实行号 447–458 / 13–34 / 184–217）。讲解内容：prompt_list 8 条（第 4–6 条重复）→ PromptDataset 套 Qwen2.5 chat 模板（tokenize=False，system+user+assistant 前缀；8 条分别 36/43/45/48/48/48/37/47 tokens）→ DataLoader(batch=8, shuffle=True) 每个 epoch 1 个 batch，默认 collate 保持 list[str] → generate_samples 每条复制 2 份（16 条）、切 8 个 micro-batch → tokenizer 左填充 max_length=256、pad=151643，input_ids/attention_mask [2,256] → generate 追加 50 → seqs [2,306]、ans/action_mask [2,50]、Samples。README 更新。nano-coding 提交 `b7c3ea5` 已推送；本地 1440/390 测试无溢出无报错。
- 2026-12-23：PPO 页左侧时间线改为只有「输入形式」一个标题（章节大纲），下面 8 个步骤变成可折叠的子标题列表（details/summary，默认展开，点标题折叠；子项可点击跳转并高亮当前步骤），不再把 8 步作为一级标题。nano-coding 提交 `2583f06` + `ea19aa9`（chevron 间距），已推送。
- 2026-12-23：Capstone 两页（index.html、groundagent.html）背景改为华为项目图 `assets/img/capstone-hero.webp`（原 orbit-hero.webp 不再作为页面底图）；新增右上角白天/黑夜切换按钮（☀/☾，themeToggle，localStorage key `capstone-theme`，默认黑夜）。白天主题：`html[data-theme="day"]` 覆盖变量（--bg #f4eede、--ink #2b2519、--gold #a07c2c 等），page-bg 遮罩改为浅色，侧栏/卡片改米白玻璃，.ref-title 颜色改跟随 --ink。nano-coding 提交 `4c551ea` 已推送，Pages 后验证 CSS 含 capstone-hero、HTML 含 themeToggle、JS 含 theme、两页 200。本 shell 的 curl.exe 返回异常（空/短包），改用 python urllib 验证。
- 2026-12-23：白天主题侧栏改为半透明（`rgba(252,248,239,.34)`→`.46`），使华为背景图在侧栏也透出（此前 .80/.88 近乎盖住背景，用户反馈「白天的侧边没有背景」）。nano-coding 提交 `84d11f3` 已推送，线上 CSS 验证含新值。
- 2026-12-23：按用户偏好把页面背景从华为图改回地球图 `orbit-hero.webp`（保留白天/黑夜切换与白天侧栏半透明）；hero 横幅仍用 `capstone-hero.webp`。nano-coding 提交 `d9e4955`；本地与线上已确认 CSS 引用 orbit-hero.webp。
- 2026-12-23：PPO 页（`RL/PPO/index.html`）背景与 Capstone 页统一：加固定 `.page-bg`（`../../huawei-nav-preference/assets/img/orbit-hero.webp`）与暗色遮罩；三栏面板/顶栏/源码栏改半透明 + backdrop blur 以透出地球底图；右上角加白天/黑夜按钮（`themeToggle`，共享 `capstone-theme` localStorage，与 Capstone 页联动），新增 `html[data-theme="day"]` 浅色变量及面板/代码/SVG 配色覆盖，head 里预置主题避免闪烁。nano-coding 提交 `8771b51` 已推送；本地 1440/390 无溢出无报错，线上页面含 orbit 背景与 toggle。
- 2026-12-23：新增参考资料 3.2 VLA-Harness：新建 `huawei-nav-preference/vla-harness.html`（仿 3.1 页面：eyebrow「3. 参考资料 · 3.2 VLA-Harness」、h1 中文标题「Harness VLA：通过记忆引导智能体将冻结的 VLA 引导为可靠的操作基元」、sub 英文全名 + 论文讲解；章节 1. 摘要 / 2. 开源代码，中文摘要 4 段，代码链接 https://github.com/RLinf/RPent）；`index.html` 侧栏 TOC 加 3.2 子项、参考资料列表加第 2 条（target 链接到 vla-harness.html）；README 补 3.2 条目与文件表。标题过长，vla-harness.html 内联覆盖 `h1{white-space:normal}` 避免横向溢出。nano-coding 提交 `51933dc`（页面/链接）+ `a98d874`（README），线上验证页面 200 且含 Harness VLA、首页含 vla-harness 链接。
- 2026-12-23：PPO 页去掉顶部右侧「交互演示 · 模拟」标签与 second bar 中的数据流 caption（prompt_list → PromptDataset → DataLoader → generate_samples → Samples）。nano-coding 提交 `44685be` 已推送，线上确认两段文案均已移除。
- 2026-12-23：3.2 VLA-Harness 页（`vla-harness.html`）按用户要求去掉 h1 的「Harness VLA：」前缀（标题改为「通过记忆引导智能体将冻结的 VLA 引导为可靠的操作基元」，`<title>` 同步）；该页侧栏 Logo 由华为 SVG 换成上海交通大学校徽 Logo `assets/img/sjtu-logo.png`（取自 sjtu.edu.cn LogoWhite.png，285×83，白天模式用 `filter:brightness(0)` 转深色）。nano-coding 提交 `1791ebb` 已推送；线上确认新 h1 与 sjtu-logo.png(200)。
- 2026-12-23：VLA-Harness 页新增中文版 Figure 1。重建 `_tmp/vlafig/vla_figure_zh.html`（保留原图照片/编码标识符 VLA_ACT、MOVE_TO、SET_GRIPPER、位置/姿态变量，英文说明全部中文化并精简），渲染后裁白边转 JPG → `huawei-nav-preference/assets/img/vla-harness-figure-zh.jpg`（1684×1171，227,650 B）；`vla-harness.html` 加 `.fig-block` 图卡（点图看大图 + 论文链接 https://arxiv.org/abs/2607.08448）。同时按用户意见把页面背景从地球图 `orbit-hero.webp` 改回热气球 `capstone-hero.webp`（`.page-bg` 50% 55%/cover），`RL/PPO/index.html` 同步。nano-coding 提交 `6d8aac4` 已推送；线上验证 css_balloon=True/orbit=False、page_fig=True、图片 200 且 MD5 一致、PPO balloon=True。
- 2026-12-23：VLA-Harness 页侧栏校徽由上海交大换成香港大学（HKU）：从 hku.hk 首页取得官方 SVG（`logo-hku-header-new.svg.webp`，实为 SVG，559.76×108.59，深棕字 #3e1f0c），去 metadata 后存 `assets/img/hku-logo-day.svg`；另把文字笔画改浅色（#f3ead6）做 `assets/img/hku-logo.svg` 供深色底使用；旧 `sjtu-logo.png` 删除。`vla-harness.html` 侧栏放两张 `<img>`，CSS 按 `html[data-theme="day"]` 切换深浅版。nano-coding 提交 `c404183` 已推送；线上验证 page_hku=True、page_sjtu=False、两 SVG 200。
- 2026-12-23：把「论文图英译中」的用户偏好写入 nano-coding 仓库 `docs/figure-zh-preferences.md`，并在根 README「偏好」段与 site 仓库 `NEXT_CHAT_PROMPT.md` 第 8 条互相引用（要点：只翻文字、照片/图形不动，代码标识符不译，长句精简，中文图注）。
- 2026-12-23：VLA-Harness 术语修正：「操作基元/解析基元/基元库」统一改为「操作原语/解析原语/原语库」；中文版图 1 的「机器人状态」三项补中文注解（eef_pos 末端执行器位置、eef_quat 末端执行器姿态（四元数）、gripper_qpos 夹爪开合度（两指关节位置）），重新渲染输出 `vla-harness-figure-zh.jpg`（1684×1171，230,913 B）。nano-coding 提交 `ecbd6de` 已推送，线上验证含「原语」、无「基元」、图 200。
- 2026-12-23：VLA-Harness 页新增「2. 引言（精简版）」（用户提供的 5 段精简引言，基元→原语，vla_act 用 code 样式），开源代码顺延为 3；摘要里 RoboCasa365 提升由误写的 25.4 改为论文与引言一致的 27.1；重绘中文图 1 柱状图：RoboCasa365 改为 π0.5 16.9 / RLDX-1 30.0 / 本文 57.2、+27.1 个百分点，LIBERO-Pro 标注改 +38.6%。nano-coding 提交 `752de25` 已推送，线上校验通过。
- 2026-12-23：VLA-Harness 页「1. 摘要」替换为用户提供的「摘要（精简版）」3 段；按论文/前文统一为「基元→原语」、RoboCasa365 数字 25.4→27.1。nano-coding 提交 `943717f` 已推送；轮询 Pages 后线上确认新摘要已生效、旧段落消失。
- 2026-12-23：nano-coding 根目录 `docs/` 合并进 `assets/docs/`：`docs/figure-zh-preferences.md` 移至 `assets/docs/figure-zh-preferences.md`，根目录不再有独立 `docs/`；nano-coding README 与 site `NEXT_CHAT_PROMPT.md` 链接同步更新。nano-coding 提交 `0610e49` 已推送；raw 校验新路径 200、旧路径 404。
- 2026-12-23：VLA-Harness 页去掉目录与标题里的「（精简版）」（现为「2. 引言」）；引言末尾新增金色左边框「术语说明：原语（primitive，也译作「基元」）」块（`.term-note` 样式，另加 `.paper code` 代码胶囊样式），说明原语是最小操作单元、分解析原语（MOVE_TO/ROTATE/SET_GRIPPER 等）与 VLA 原语（VLA_ACT）。README 目录行同步为「摘要 / 引言 / 开源代码」。nano-coding 提交 `e5b1064` 已推送；线上校验新术语说明在页面、无「精简版」。
- 2026-12-23：VLA-Harness 把原语解释从引言移到新增的「4. 附录」并精简：原语（primitive，也译作「基元」）是最小操作单元/“动作积木”（移动到指定位置、旋转手腕调整姿态、张开或闭合夹爪、松开物体）；分解析原语（MOVE_TO/ROTATE/SET_GRIPPER 等）与 VLA 原语（VLA_ACT）。目录加第 4 项，README 目录行同步。nano-coding 提交 `0d28c8c` 已推送；线上校验附录与目录项存在。
- 2026-12-23：TRAE 2026 年度报告背景素材（此前抓取存于工作区 `_refs/trae-annual-2026`）复制进 `nano-coding/assets/refs/trae-annual-2026/`（sky-background.webp、entry-scenery.webp、loading-title.webp、background-music.mp3、favicon.png、page-shell.html、README 说明）；nano-coding 提交 `593eed7` 已推送，raw 校验 200。
- 2026-12-23：VLA-Harness 页引言末尾新增两段动图并排（`anim-row` 两列，≤760px 单列）：`assets/animations/harness_vla_realistic_animation.html`（Harness VLA 组合执行动图，viewBox 680×334）与 `harness_vla_final_consistent_titles.html`（VLA 直接执行 vs Harness VLA 四步执行，带单步控制，viewBox 680×565）。iframe + 同源脚本：读 `#widget-root` 高度自适配、跟随页面 `data-theme` 同步 iframe 的 `data-theme`（深色 dark / 白天 light），`MutationObserver` 监听 `data-theme`，resize 与 1s 轮询重算高度；新增 `.anim-row/.anim-card` 样式含白天覆盖。本地 1440/390 与白天模式截图正常；nano-coding 提交 `74b6c1c` 已推送；线上确认 `anim-row` 与两个动画 200。
- 2026-12-23：两段动图下方说明：左图（组合执行）下方加 `p.anim-note`「为什么有效：两种方案中 VLA 参数完全相同，区别只在调用方式——规划器负责语义理解与任务安排、运动控制程序负责精确的移动与姿态调整、VLA 只做抓取/放置等局部接触；规划器借助任务记忆（成功步骤）与全局记忆（成功规则、失败模式）决定何时调用 VLA，失败时调整位姿后局部重试，避开长时域与分布外任务、减少误差累积。」卡片改 flex 列布局 + `.anim-row{align-items:stretch}` + `figcaption{margin-top:auto}`，左右两卡等高、图注对齐；本地 1440/390 与白天模式截图正常。nano-coding 提交 `e8c871e`；线上确认 `anim-note` 与 `align-items:stretch`。
- 2026-12-23：VLA-Harness 页：开源代码链接移到论文链接下一行（fig-card 内第二个 `p.fig-cap`，🔗 开源代码：https://github.com/RLinf/RPent），删掉独立「开源代码」章节，TOC 重排为 1.摘要 2.引言 3.附录。nano-coding 提交 `a6eab88` 已推送；线上确认新链接存在、`#code` 已无、TOC 3.附录。
- 2026-12-23：VLA-Harness 引言插图：把用户给的「原语库 / VLA_ACT 内部怎样工作 / 完整任务四步调用」示意图拆成 P1（基础动作库 + VLA_ACT 内部，裁切 1935×870 → `assets/img/vla-intro-p1.png`）和 P2（完整任务中按顺序调用 MOVE_TO/VLA_ACT，1888×439 → `assets/img/vla-intro-p2.png`），在引言第 3 段后把原 `.paper` 切开：`.paper`(p1–p3) → `.intro-figs`（两张 `.fig-card` 上下排）→ `.paper`（新加原语库说明：`原语库：在 Harness VLA 这个框架里可以这样理解：规划器让机器人执行的每一种操作，都必须通过原语库完成。` + p4/p5）。`style.css` 新增 `.intro-figs{display:grid;gap:14px;margin:16px 0}`。本地 1440/390 截图正常；nano-coding 提交 `d89cb29` 推送成功；线上确认 `intro-figs`、原语库文案、两张图 200。
- 2026-12-23：引言示意图改为**单张横向合并图**：按「P2 放到图里」重绘为三栏——左「基础动作库」（VLA_ACT/MOVE_TO/ROTATE/SET_GRIPPER）、中「VLA_ACT 内部怎样工作」（相机图像 + 简短指令 → VLA 模型 → 一小段连续动作 → 停止等下一步）、右「完整任务中，规划器按顺序调用这些工具」改**竖向**四步（① MOVE_TO 移到锅上方 → ② VLA_ACT 抓住锅 → ③ MOVE_TO 移到新水槽上方 → ④ VLA_ACT 把锅放进水槽）；源 HTML `E:\temp\5问题\_tmp\vlafig\intro_diagram.html`，渲染 2000×1035 → `assets/img/vla-intro-diagram.png`。`vla-harness.html` 的 `.intro-figs` 内只留一张 `.fig-card`；删除 `vla-intro-p1.png`/`vla-intro-p2.png`；原语库说明与后续段落不变。nano-coding 提交 `b860980` 推送成功；线上确认 `vla-intro-diagram.png` 200、旧两张 404。
- 2026-12-23：VLA-Harness 引言顺序调整：「原语库」说明从图下方移到图上方（紧接第 3 段、在示意图之前），第二张 `.paper` 只剩 p4/p5。nano-coding 提交 `ed1aed4` 推送成功；线上确认原语库说明先于示意图。
- 2026-12-23：VLA-Harness 引言示意图把「原语库」说明**做进图里**：`E:\temp\5问题\_tmp\vlafig\intro_diagram.html` 加底部 `.note`（分隔线 + 「原语库：在 Harness VLA 这个框架里可以这样理解：规划器让机器人执行的每一种操作，都必须通过原语库完成。」），重渲染 2000×1114（448,901 B）→ `assets/img/vla-intro-diagram.png`；`vla-harness.html` 删除页面上的 `p.lede` 原语库段落，alt 补「图下方注明原语库…」。本地 1440 截图正常；nano-coding 提交 `a6dc1c8` 推送成功；线上确认页面无原语库段、图 200 且 content-length=448901。
- 2026-12-23：VLA-Harness 新增「Harness VLA 框架」章节（TOC 第 3 节；置于引言之后、附录之前）：任务定义与执行过程 / Harness VLA 架构 / 统一的动作接口（表 1 九个动作 + 九行 JSON 调用示例）+ VLA 接触动作；标题不带编号（去掉 `2`、`2.1` 等），去掉引用编号 `[67, 71, 68]`、`[47]` 与悬空的「附录 A/E/B」引用；`style.css` 新增 `.paper h3/h4`、`.formula`、表格、`pre` 样式与白天主题覆盖，并加移动端表格/代码字号规则。本地 1440/390 截图无溢出；nano-coding 提交 `1fca197` 推送成功；线上确认 `#framework`、TOC 第 3 项、表 1、JSON 代码块。
- 2026-12-23：VLA-Harness 顶部「图 1」换用用户提供的新图（1684×1171）：源存 `E:\temp\5问题\_tmp\figure1_new.png`，转 JPEG q92 覆盖 `assets/img/vla-harness-figure-zh.jpg`（273,646 B，旧图 231,123 B），alt 改为描述新图（任务描述/RGB-D/机器人状态、原语库、规划器与两类记忆、LIBERO Pro/RoboCasa365/RoboTwin C2R、双 Franka 真机）；论文/开源代码两行链接不变。本地 1440 截图正常；nano-coding 提交 `b45c076` 推送成功；线上确认新 alt 与图 273,646 B。
- 2026-12-23：纠正：用户要求「文字不动，在 Harness VLA 框架章节下面复制一张图 1 并标注图 1」。已把之前误移到框架首段的图移回页面顶部（恢复顶部 fig-block 与原 alt、论文/开源代码链接），框架章节文字恢复为原文单张 `.paper`（「整体结构如图 1 所示。」不再有链接）；并在框架章节末尾（VLA 接触动作之后、附录之前）新增同图副本 fig-block（`fig-block--inline`），下方 `p.fig-cap` 标注「图 1：Harness VLA 系统概览」。本地 1440 截图正常；nano-coding 提交 `bd66ec5`；线上确认 `vla-harness-figure-zh.jpg` 两处、图注与原文案均正确。
- 2026-12-23：图 1 副本位置更正：按用户「放这里（Harness VLA 框架标题下）」，把 `fig-block--inline` 图 1 副本从框架章节末尾移到 `#framework` 的 `sec-head` 之后、正文 `.paper` 之前；正文与顶部图 1 不动。本地 1440 截图确认；nano-coding 提交 `74e191a`；线上确认副本位于 `#framework` 内且在「整体结构如图 1 所示」之前，图注「图 1：Harness VLA 系统概览」。
- 2026-12-23：VLA-Harness 接入新动图 `harness_vla_loop_animation_v3.html`（回合制执行循环与记忆沉淀，30,730 B，来源 `C:\Users\Administrator\.dsh\attachments\v1\files\99\994f616a...\harness_vla_loop_animation_v3.html`）→ `assets/animations/`；按用户指示放到 2.1「任务定义与执行过程」最后一段（「或者用完规定的步数。」）之后、`<h3>Harness VLA 架构</h3>` 之前：拆成 `.paper` → `.anim-row`（单个 `figure.anim-card`，figcaption「Harness VLA 回合制执行循环与记忆沉淀（可单步）」）→ `.paper`。`.anim-row` 改为 `repeat(auto-fit,minmax(min(100%,320px),1fr))`、`margin:clamp(16px,2.2vw,24px) 0`（单动图占满、两个并排、窄屏自动换行）。用户确认第二个动图（放 2.2 架构最后一段之后）稍后提供。本地 1440/390 截图正常；nano-coding 提交 `a23d622` 推送成功；线上确认动图引用存在且 asset 200（30,730 B）。
- 2026-12-23：版面调整（用户：整体排版居中一点、文本框拉宽或居中）：`huawei-nav-preference/assets/css/style.css` 的 `main` 改为 `width:100%;max-width:1180px;margin:0 auto;padding:0 clamp(20px,4vw,64px)`（原 `max-width:1060px` 左对齐）；index / groundagent / vla-harness 三页共用此 CSS。1920 视口内容居中，1440 下卡片加宽（正文约 1064px），455 窄屏 scrollWidth=clientWidth 无横向溢出（headless 390 截图裁切为窗口最小宽 455 的假象）。nano-coding 提交 `3f823ca` 推送成功；线上确认新样式。
- 2026-12-23：动图位置再调：`harness_vla_loop_animation_v3.html` 从 2.1 末尾移到 `<h3>Harness VLA 架构</h3>` 之后、「这套设计借鉴了编程智能体的工作方式…」段之前（`.paper` 内 `.anim-row`，2.1/2.2 重新合并为同一张 `.paper`）；用户说「这二张动图放到这套这段的上面」，但两次附件仍是同一个 v3 文件（sha 994f616a），第二张动图若不同再补并排。本地 1440 截图正常；nano-coding 提交 `3c14dd7` 推送成功；线上确认 h3 → anim → 段落顺序。
- 2026-12-23：用户问「好像没居中？」+「让段数减少 我不喜欢多段」。1) 本地 1440/1593(dpr1.25) 渲染测量 `main` 在侧栏右侧轨道内居中正常（内容中心≈轨道中心）；判断用户看到偏左是 style.css 被缓存旧版（无 `?v=`），三页 `style.css` 链接统一加 `?v=20261223a`。2) `vla-harness.html` 合并段落：框架导语 2→1、2.1 4→3、2.2 9→4、2.3 表前 4→2、VLA 接触动作 3→1、附录 2→1（lede 总 22 段），文案不改。nano-coding 提交 `74a3b6b`；线上确认 `style.css?v=20261223a` 与合并后的 2.2/2.3 文案。
- 2026-12-23：新动图 `planner_robot_complete_handover_loop (1).html`（31,566 B，sha 33940eb4；7 步：感知输入→记忆检索→规划决策→调用工具→物理执行→结果与写入→闭环反馈）复制到 `assets/animations/planner_robot_complete_handover_loop.html`；`vla-harness.html` 在 2.1「任务定义与执行过程」文末（「…或者用完规定的步数。」之后、`<h3>Harness VLA 架构</h3>` 之前）加 `.anim-row` + `figcaption`「规划器、记忆与动作库控制机器人（完整闭环，可单步）」；动画自带 light/dark `data-theme`，页面脚本同步主题、按 `#widget-root` 自适应高度。本地 1440 截图正常；nano-coding 提交 `04db3e7` 推送成功；线上确认 2.1 文末→动画→2.2 h3 顺序且 asset 200。
- 2026-12-23：`vla-harness.html` 新增第 3 章「实验」（`#experiments`，在框架与附录之间；标题不编号：实验设置/基准测试整体表现/实验分析；`h4` 一、少样本评测 / 二、零样本评测；含表 2–表 6 共 5 张 `.tbl-num` 居中表格，表 5 首列 rowspan；LaTeX 改 HTML `<i>π</i><sub>…</sub>`、`<span class="math"><i>𝒫</i></span>`；3.3 三段「发现一/二/三」；保留正文 57.1%/48.6% 与表 4 57.2%/48.8% 的原文差异，未收录那条编辑注）。CSS 新增 `.paper .tbl-wrap{overflow-x:auto}` 与 `.paper table.tbl-num` 居中/nowrap 规则；三页 CSS 链接 bump 到 `?v=20261223b`；TOC 改为 1 摘要 2 引言 3 框架 4 实验 5 附录。本地 1440 与 390（页面 scrollWidth=390 无溢出）验证；nano-coding 提交 `82545fb` 推送成功；线上确认 `#experiments`、表 6、CSS 版本与 tbl-num 规则。
- 2026-12-23：`planner_robot_complete_handover_loop` 动图从 2.1 文末移到 `<h3>任务定义与执行过程</h3>` 后、首段「本文考虑由刚体物理引擎驱动的机器人操作环境…」之前（用户「这个还是放到段落前吧」）。本地 1440 截图正常；nano-coding 提交 `7409e61` 推送成功；线上确认 h3 → 动图 → 首段顺序。
- 2026-12-23：`harness_vla_results_clean_carousel_final.html`（24,375 B，sha c1184126；5 张表翻页统计图：表 2 标准 LIBERO / 表 3 LIBERO-Pro / 表 4 RoboCasa365 / 表 5 Goal 零样本 / 表 6 RoboTwin C2R，含关键指标卡、总体对比、数值热力矩阵、四面板与零样本哑铃图；自带 `data-theme` + `#widget-root` 760px）复制到 `assets/animations/`；`vla-harness.html` 在第 3 章 `sec-head`（`<h2>实验</h2>`）之后、`.paper` 之前插入 `.anim-row` + `figcaption`「实验结果汇总：表 2–表 6（可翻页）」。本地 1440 截图正常（深色、自适应高度）；nano-coding 提交 `0d7335b` 推送成功；线上确认 实验标题 → 动图 → 首段顺序且 asset 200。
- 2026-12-23：`vla-harness.html` 新增「Flash Mode 与真实世界部署」（`#flash`，在实验与附录之间；标题不编号：h2 Flash Mode 与真实世界部署 / h3 Flash Mode；表 7 LIBERO-Pro 成功率与执行时间（3 行：Codex 高推理 / Codex 无推理 / Flash Mode (max)）；文字按草稿、LaTeX 改 HTML；并把「与第 2 章一致」改为「与 Harness VLA 框架一致」）；TOC 改为 1 摘要 2 引言 3 框架 4 实验 5 Flash Mode 与真实世界部署 6 附录。本地 1440 截图正常；nano-coding 提交 `7e7acd9` 推送成功；线上确认 #flash、表 7、TOC 5/6。
- 2026-12-23：两段新动图接入 Flash 章：①`flash_mode_task_card_flow.html`（17,336 B，sha 5a415a08；离线编译·选卡→部署·重绑定·回放，5 步「上一步/暂停/下一步」）放在 `<h3>Flash Mode</h3>` 之后、首段之前，图注「Flash Mode 任务卡工作流程（可单步）」；②`real_world_online_flash_storyboard.html`（19,667 B，sha ff58714f；四组任务：在线·目标改放 / 在线·抓取恢复 / Flash·倒钢珠 / Flash·擦盘子，上一项/暂停/下一项）放在真实世界段之后、「定性演示中…」段之前，图注「真实世界：在线规划与 Flash Mode 任务示意（可单步切换）」。两动画均自带 data-theme + #widget-root，页面脚本同步主题与自适应高度。本地 1440 截图正常；nano-coding 提交 `747a604` 推送成功；线上确认顺序与 asset 200。
- 2026-12-23：用户给 `flash_pour_receiving_bowl_fixed.html`（15,165 B，sha 4bfd7fb4；左臂持容器、右臂持绿色接碗，容器 38° 倾斜、钢珠落碗、碗内堆珠，阶段「准备倾倒/容器倾斜/钢珠落入接碗/完成倾倒」）要求「接碗那一帧给修一下 替换成这个」：把 `real_world_online_flash_storyboard.html` 的 Flash·倒钢珠场景整套换成修正版——新增 `#rw-pour` 组（静态双臂+杯+茶色接碗+`#rw-pour-heap`+12 颗珠），`ui()` 在 idx=2 隐藏原共享机械臂/底座/杯/8 珠并显示 `#rw-pour`，`render()` 的 idx=2 改按 0→38°→0 倾斜、o=12 等 q 落珠公式与阶段文案；其余 3 个场景回归截图正常。nano-coding 提交 `7f356b2` 推送成功；线上确认 `rw-pour-bowl`/`rw-pour-heap`/`钢珠落入接碗` 存在。
- 2026-12-23：用户复核截图发现倒钢珠仍是旧画面（阶段条仍「钢珠：容器 → 接碗」、无接碗）——原因是 iframe 文件 URL 未变、被浏览器按 `Cache-Control: max-age=600` 缓存旧版（15:13 首次加载、15:17 才提交修正；线上新旧数据实测已含 `rw-pour-bowl`/`钢珠落入接碗`）。已在 `vla-harness.html` 把 iframe src 改为 `real_world_online_flash_storyboard.html?v=20261223c` 强制刷新，nano-coding 提交 `378acd8`；线上确认带版 URL 内容为修正版并让用户强刷。
- 2026-12-23：`vla-harness.html` 新增「相关工作」（`#related`，在 Flash 与附录之间；h3 VLA 模型 / LLM 驱动的多模态智能体 / 程序化与工具使用型机器人智能体；段落按偏好合并为该节 5 段：导语 + 3 小节）与「结论与局限」（`#conclusion`，2 段：框架意义+实验结论 / 局限+未来工作）；LaTeX π 改 HTML；TOC 改为 1 摘要 2 引言 3 Harness VLA 框架 4 实验 5 Flash Mode 与真实世界部署 6 相关工作 7 结论与局限 8 附录。本地 1440 截图正常；nano-coding 提交 `45beffe` 推送成功；线上确认 #related/#conclusion、h3 标题与 TOC 8。
- 2026-12-23：`harness_vla_related_work_conclusion_map.html`（17,892 B，sha e9c9c15c；研究逻辑图，4 步：VLA 分工 / 智能体原则 / 核心结论 / 局限与未来，四段标签 + 上一步/暂停/下一步）复制到 `assets/animations/`；`vla-harness.html` 在「相关工作」`sec-head` 后、`.paper` 前插入 `.anim-row`，图注「研究逻辑图：VLA 分工 → 智能体原则 → 核心结论 → 局限与未来（可单步）」。本地 1440 截图正常；nano-coding 提交 `0933cb3` 推送成功；线上确认「相关工作」标题 → 动图 → 导语顺序且 asset 200。
- 2026-12-23：新增回答风格偏好 `nano-coding/assets/docs/answer-conciseness-preferences.md`（言简意赅/抓重点：结论前置、3～5 条要点、代码只给类型/Shape/核心作用/坑点、默认不展开 + 可复制偏好块）；`nano-coding/README.md` 偏好节加链接；`NEXT_CHAT_PROMPT.md` 第 9 条加同一链接。nano-coding 提交 `43a75d9` 推送成功；线上确认文档 200 且 README 含链接。
- 2026-12-23：用户要求把洛克王国宠物名单传到 GitHub `Yuxuan-Leo/Yuxuan-Leo`（本地 `_gh/profile-readme`）：在 `洛克记录/洛克王国宠物名单.md` 放入 md（背包 6 条 + 仓库 43 页 509 条，工作区原稿 `E:\temp\5问题\洛克记录\洛克王国宠物名单.md` 同源）；profile-readme 提交 `79ff642` 推送成功，raw 文件 200 且内容含「巴哈姆特」「极星彩熊」。
- 2026-12-23：洛克记录新增 `26-12-23 天梯赛技能组合.md`（用户给的 15 魔力框架七套阵容 + 当前背包拆法 + 不适合硬组体系 + 培养/练习优先级），放 `_gh/profile-readme/洛克记录/` 并提交 `7cd7177` 推送成功；raw 200。
- 2026-12-23：`洛克记录/26-12-23 天梯赛技能组合.md`（profile-readme `d3fb152`）并入「技能搭配」长文：新增「## 二、技能搭配（四技能配招 · 首发出招 · 常见失误）」共 12 节（开始前三个细节 / 五张通用辅助卡 / 各队配招与开局连招 / 自由多核与机械双核 / 培养装备技能摆放 / 练习顺序 / 最简速查版），标题按层级降级（原 # → ###、## → ####、### → #####、#### → ######），全文约 19,793 字；raw 200 校验含「技能搭配（四技能配招」「孤爪一闪＋蓄力冲锋」「最后给你一个最简实战速查版」。
- 2026-12-24：`nano-coding/assets/docs/answer-conciseness-preferences.md` 增加第 5 条偏好「格式统一：报告和文字统一用 LaTeX 记法书写数学符号、公式与变量」，可复制偏好块补第 4 条；nano-coding 提交 `63536a6` 推送成功。
- 2026-12-24：GroundingAgent 页加引言与动图：`groundagent.html` 升 `style.css?v=20261224a`，TOC 加「2. 引言」，`#abstract` 后新增 `#intro`（前三段 → 动图 图 1 → 静态图副本 图 2 → 后段正文 + `<ul>` 四条优势 + `<ol>` 三条贡献）；正文「如图 1 所示」改「如图 2 所示」，粘贴文字里的图 1 图注改编号为图 2；页尾加 iframe 主题同步与高度自适应脚本。新动图 `assets/animations/visual_grounding_match_combined.html`（912,109 B，three.js 可拖动 3D 场景，`#widget-root` max-width 720，`#combo` min-width 620 窄屏内部横向滚动）。`style.css` 增加 `.paper ul, .paper ol`、`.paper li`、金色 `::marker`。本地 1440/真 390（iframe 探针 scrollWidth=390 无横向溢出；Edge `--window-size=390` 截图会因最小窗口宽被截断，须用 iframe 方式测真 390）均正常。nano-coding 提交 `932bf78` 推送成功；线上确认 `#intro`、图 1/图 2、`如图 2 所示`、CSS、列表及动图 200（912,109 B）。顶部原静态图（论文链接下）未编号，正文图注为图 1（动图）、图 2（静态图）。
- 2026-12-24：动图改到「引言」标题下方（`<h2>引言</h2>` 后、第一段之前）；去掉静态图里烘焙的「图 1：…」字幕（`groundagent-figure-zh.jpg` 3300×1556 → 3300×1395，裁掉底部字幕带），页面 figcaption 保留「图 2：…」；`answer-conciseness-preferences.md` 增第 6 条（少说废话、问题进 handoff），`NEXT_CHAT_PROMPT.md` 增第 10 条。nano-coding 提交 `a6e77a0`；线上确认 引言 h2 → 动图 → 第一段顺序，图 200 425,934 B。
- 2026-12-24：Capstone 页面目录调整：新增「3. π系列」，其下 `3.1 π*0.6`（中文题名「π*0.6：从经验中学习的 VLA」，英文原题 π*0.6: a VLA That Learns From Experience，论文链接 https://arxiv.org/pdf/2511.14759）；原「3. 参考资料」改为「4. 参考资料」，子项改为 4.1 GroundAgent / 4.2 VLA-Harness（index TOC + ref-meta、groundagent.html 与 vla-harness.html 的 eyebrow 与 title 同步）。新增 `pi-star-0.6.html`（题名 + 论文链接，暂无正文）；index 增加 `#pi-series` 章节；README 同步。nano-coding 提交 `b4c47cd` 推送成功；线上确认 3. π系列、3.1 π*0.6、4. 参考资料、4.1/4.2 及 pi 页 200。
- 2026-12-24：π*0.6 页加图 1：用户给出的「π*0.6 与 RECAP 方法完整中文重绘图」SVG（viewBox 680×358，素材模板见 `E:\temp\5问题\_tmp\pi06fig\fig.html`，浅色 palette 变量取自 `assets/animations/harness_vla_loop_animation_v3.html` 第 3–18 行）经 Edge headless 2x 渲染、裁边、缩到 2000×1048（529,110 B）存为 `assets/img/pi-star-0.6-figure-zh.png`；`pi-star-0.6.html` 在 `</header>` 后加 `.fig-block > .fig-card > a.fig-img(img) + p.fig-cap`「图 1：π*0.6 与 RECAP 方法完整中文重绘图」，点击可看大图；本地 1440/390 截图无溢出。nano-coding 提交 `7a299ec` 推送成功；线上确认页面含图与标题、图 200 且 content-length=529110。
- 2026-12-24：按用户「参考资料变成其他论文」，把站点第 4 节「参考资料」整体改名为「其他论文」：`index.html` 左侧目录与 `<h2>`、`groundagent.html` / `vla-harness.html` 的 eyebrow 与页脚「返回其他论文」、`README.md` 标题与目录说明；锚点 `#references` 未改。nano-coding 提交 `1806825` 推送成功；线上确认首页与两篇论文页都无「参考资料」字样、目录/标题均为「其他论文」。
- 2026-12-24：π*0.6 页加「摘要」：`pi-star-0.6.html` 侧栏目录加 `1.摘要`（指向 `#abstract`），在 fig-block 与 footer 之间插入 `<section class="block" id="abstract">` + `.paper` 四段 `.lede`（沿用 `.lede{text-indent:2em}` 首行缩进），译文按用户截图整理（含 RECAP 全称、RECAP 先离线 RL 预训练 π*0.6 再按任务专门化、折叠衣物/组装纸箱/制作浓缩咖啡、吞吐量提升两倍以上/失败率降一半）。本地 1440 截图正常；nano-coding 提交 `456fe30` 推送成功；线上确认 `#abstract`、目录项与摘要文字已生效。
- 2026-12-24：π*0.6 图内顶行从「项目页：pi.website/blog/pistar06」改为「论文链接：https://arxiv.org/pdf/2511.14759」（改 `_tmp\pi06fig\fig.html` 后重渲染，2000×1096，566,178 B → `assets/img/pi-star-0.6-figure-zh.png`）；`pi-star-0.6.html` 删除 hero 下的 `.paper-link` 行，把 `id="paper"` 移到 `.fig-block` section 上保持目录 3.1 锚点。本地 1440 截图正常；nano-coding 提交 `9354d91` 推送成功；线上确认页面无 `.paper-link`、有 `id="paper"`、图 200 且 content-length=566178。
- 2026-12-24：π*0.6 页新增「2. 引言」：把 arXiv 2511.14759 的 Introduction（HTML 版 `_tmp\pi06.html` 段 I，四段正文）译成中文放进 `pi-star-0.6.html`（`<section class="block" id="intro">`，侧栏加 `2.引言`，首段是海因莱因题词斜体，正文四段 `.lede`），并在第 3 段（提到图 2）后插入 `assets/animations/recap_fig2_redraw.html`（30,730 B 原文复制，按论文 Fig.2 重绘的三任务×六阶段循环动画，含暂停/下一阶段/模式/速度）为 `.anim-row > figure.anim-card`，图注「图 2：RECAP 在制作浓缩咖啡、组装纸盒与折叠衣物三类任务中的执行示意（可暂停、逐阶段播放）」，末尾段单独 `.paper`；页面底部加与 vla-harness 相同的 iframe 主题同步 + 高度自适应脚本。本地 1440 / 真 390（iframe 测试页，Edge 窗口宽度截断假溢出已排除）正常。nano-coding 提交 `618b4e8` 推送成功；线上确认 `#intro`、「熟能生巧」、动图引用，动画 200 且 34,036 B。
- 2026-12-24：π*0.6 图 1 再调：删掉图内顶行「论文链接：…」（重渲染 2000×1005，526,531 B → `assets/img/pi-star-0.6-figure-zh.png`），图注 `p.fig-cap` 由「图 1：π*0.6 与 RECAP 方法完整中文重绘图」改为可点击超链接「🔗 论文链接：https://arxiv.org/pdf/2511.14759」。本地 1440 截图正常；nano-coding 提交 `f5fe59e` 推送成功；线上确认 fig-cap 超链接且图 200 = 526,531 B。
- 2026-12-24：nano-coding 首页改版：按用户「把 PPO 那边删除，然后这个一整页去掉，P2 位置的查看项目直接跳转到 huawei-nav-preference」——删除整个 `RL/` 目录（PPO 讲解页、`ppo_from_scratch.py`、两份 README、pycache）并在根 `README.md` 去掉 PPO 条目；根 `index.html` 删掉整个 `#projects` 章节（含 01 Capstone 卡与 02 RL·PPO 卡）、导航去掉「项目」「RL · PPO」只留「更多」、hero 主按钮「查看项目」改为绝对链接 `https://yuxuan-leo.github.io/nano-coding/huawei-nav-preference/`、向下滚动 cue 改为指向 `#principles`（新增该 id）、「更多」章节编号 02→01。本地 1440（reduced-motion 截图）正常。nano-coding 提交 `50630d5` 推送成功；线上确认无 `#projects`/`RL/PPO`/`RL · PPO`、hero 按钮链接正确、`/nano-coding/RL/PPO/` 返回 404。
- 2026-12-24：Capstone 页目录重组 + 新增 1.1 无模型方法页：`huawei-nav-preference/index.html` 侧栏与正文改为 **1. 强化学习**（1.1 无模型方法 → 新页）、**2. π系列**（2.1 π*0.6）、**3. Capstone**（3.1 项目概述 #overview、3.2 成员 #members）、**4. 其他论文**（4.1/4.2 不变）；新增 `.sec-head--sub` 样式，`assets/css/style.css?v=20261224b` 全站 5 页统一 bump。新页 `model-free-prediction.html`：顶部用户 P2 图存 `assets/img/rl-model-free-tree.png`（2421×865 PNG，83,398 B）+ 图注；下方 `.anim-row` iframe 嵌入用户 HTML `assets/animations/model_free_prediction_uncertain_terms.html`（15,306 B，单文件 CSP、data-theme 深浅色）+ `#widget-root` 高度自适应与主题同步脚本。`pi-star-0.6.html` 标题/侧栏/eyebrow 3.1→2.1；`README.md` 目录重排。本地 1440 与 390 iframe 验证无溢出（widget 内部窄屏公式会横向裁切，属原 HTML 自身 `.mathline{overflow:hidden}`）；nano-coding 提交 `0af58b4` 推送成功；线上确认新页、图与讲解 HTML 200、index 含 1.1 无模型方法 / 3.2 成员。
- 2026-12-24：1.1 无模型方法页补 **SARSA 与 Q-Learning**（用户要求「加上SARSA和Q-Learning 画图补上」）：`model-free-prediction.html` 在「讲解」后新增 `<section class="block" id="td-control">`——`sec-head h2` SARSA 与 Q-Learning → `fig-block--inline` 新图 → `.paper`（预测 vs 控制引子、SARSA on-policy 更新式 Q(s,a)←Q(s,a)+α[r+γQ(s′,a′)−Q(s,a)] 及五元组名字、Q-Learning off-policy 更新式 Q(s,a)←Q(s,a)+α[r+γmax_a Q(s′,a)−Q(s,a)]、Cliff Walking 对比说明、五对比表）；副标题补「· 含 SARSA / Q-Learning 对比」。新图 `assets/img/rl-sarsa-qlearning.png`（2000×1401，686,519 B）：模板 `E:\temp\5问题\_tmp\sqfig\sq.html`（1360 CSS 宽，Edge headless 1.5x 渲染裁边缩到 2000），内容是两张卡片（两更新式对照，青绿/蓝）+ Cliff Walking 4×12 网格图（S/G/悬崖 + Q-Learning 蓝实线贴悬崖路径、SARSA 绿虚线绕开悬崖路径）+ 图例与脚注；README 两处补 SARSA/Q-Learning 说明。本地 1440 与 390 iframe 截图正常；nano-coding 提交 `d875aef` 推送成功；线上 2 轮后确认页面含 `id="td-control"`、SARSA/Q-Learning、新图，图 200 且 content-length=686519。
- 2026-12-24：GroundAgent 引言版式：图 1 动图（`visual_grounding_match_combined.html`）移到 `<section class="block" id="intro">` 之前（摘要之后），图 2 静态图（`groundagent-figure-zh.jpg`）移到引言 `</section>` 之后（页脚之前）；引言内两段 `.paper` 合并为一张，`如图 2 所示` 保留；同时撤回误挪的 π*0.6 图 2（恢复原位置）。用户消息 m09616（图 1 截图「放到引言的前面」）+ m09623（引言标题截图「figure2放到引言的下面」）。本地 1440 截图正常；nano-coding 提交 `0cdc0d4` 推送成功；线上确认 groundagent 顺序 动画(3239) < intro(3473) < 图2(6067)，π 页 anim(4936) < 末段(5191)。
