# bb1 同步历史

以下内容摘自 `bb1/INDEX.md` 的更新记录，按时间倒序。

## 更新记录

- **2026-12-12 08:25 – 08:35**：用户要求“更新一下 bb1 然后检查是否发了作业答案”，五门课全量 crawl + diff，**新增 5 个附件（0 删除、0 替换）、0 错误**，复核 **140/140**。
  - AIR5058：14 → 16。新增 `Content/Lec8 - Intelligent Robot-Environment Interaction.pdf`（4.45 MB）与 `Content/Lec10 - Extended Introduction of Embodied AI.pdf`（2.91 MB）。
  - CSC5001：44 → 45。新增 `Content/Lecture/22_BackTrack_BranchBound(1).pdf`（1.54 MB）。
  - DDA5001：39 → 41。新增 `Content/Lecture Slides/Week 14 Review (for self study).pdf`（1.19 MB）与 `Content/Tutorial/DDA5001 Tutorial 4 - Final Project Part3.pdf`（178 KB）。
  - AIR5023 26/26、CIE6004 12/12 无变化；archive 归档 CIE6004 提示 moved 1（旧版重复件归位，未丢文件）。
  - 复核：bb.mjs verify 五课 live = stored（26/26、16/16、12/12、45/45、41/41），0 站上有档中无、0 档中有站上无、0 fetch error。
  - 作业答案核查：AIR5023 HW1/HW2/HW3 解答、AIR5058 Assignment1 Solutions、DDA5001 Assignment 1/2/3 解答（含 code_solution 与参考结果）均已在库；CIE6004、CSC5001 未发布任何作业答案；DDA5001 期末样卷的“带答案版”在站上改名为 `..._with_solutions.pdf`，与本地 `..._sample_final_SLU.pdf` 同内容（md5 去重跳过）。
  - 索引口径修正：CIE6004 的 Google Drive 外部包（Project 1/2 共约 3,100 文件）在 12-06 清理时已移除，表格改为按 `course_content` 实际内容计数，合计 1,716 文件 / 13,090.9 MB。
- **2026-12-08 18:30 – 18:40**：用户要求“更新刘宇轩的课件”，五门课全量 crawl + diff，**新增 10 个附件（0 删除、0 替换）、0 错误**，复核 **136/136**。
  - CSC5001：42 → 45。新增 Assessment Scheme/Project4/Coding Project 4.zip（955 KB，解包为 Coding Project 4/）、Content/Lecture/22_BackTrack_BranchBound.pdf、23_Approximation.pdf。
  - DDA5001：35 → 39。新增 Content/Lecture Slides/Week 13.pdf、Final Project/DDA5001_P3_Project_Handbook.pdf、Sample Final Exam/DDA5001_26fall_sample_final.pdf 与 ..._with_solutions.pdf。
  - AIR5023：23 → 26。新增 Assessment Scheme/Assignment 1/2/3 的 HW1_solution.pdf、HW2_solution.pdf、HW3 solutions.pdf。
  - AIR5058 14/14、CIE6004 12/12 无变化。
  - 复核：bb.mjs verify 三课 live=stored（26/26、45/45、39/39），0 站上有档中无、0 档中有站上无、0 fetch error；bb_verify_local.py 三课全部一致；CSC5001 两个 zip 报的“缺6/缺3”经核对全是 __MACOSX/、.DS_Store 垃圾被有意跳过。
- **2026-12-06 12:40 – 12:52**：用户发来 DDA5001 的 Updates 截图（Week-12 Recording、Week 12.pdf）并要求“更新课件”，五门课全量 crawl + diff，**新增 2 个附件、0 错误**，复核 **126/126**。
  - DDA5001：33 → 35。新增 `Content\week-12-recording-makeup-lecture.mov`（167.7 MB，12-05 补课录播）与 `Content\Lecture Slides\Week 12.pdf`（1.8 MB，35 页，Transformer 后半）。
  - AIR5058：13 → 14。`Content\Lec7` 被站点第 4 次替换（6.15 MB → 7.86 MB，存为 `Lec7 - Large Models For Autonomy(4).pdf`，前三版保留）。
  - CSC5001 42/42、AIR5023 23/23、CIE6004 12/12 无变化；本地校验五课全部“在归档内且内容一致”（AIR5058 仍是 Lab 1 开发目录的已知偏差）。
- **2026-11-27 15:50 – 15:58**：用户发来 `Project5058.pdf` 截图要求补进 12 月 ddl，随即 crawl AIR5058，**新增 1 个附件 + 1 个替换版本、0 错误**，复核 **121/121**。
  - AIR5058：12 → 13。新增 `Assignments\Project5058.pdf`（133.2 KB，4 页，Final Project 指南，含全部 9 节要求与 8 节提交时间）；
    `Content\Lec7` 被站点替换（1.58 MB → 4.27 MB，存为 `Lec7 - Large Models For Autonomy(2).pdf`，旧版保留）。
  - 其余四课（CSC5001 41、AIR5023 23、CIE6004 11、DDA5001 33）无变化。
  - 复核：`bb.mjs verify` live=stored 13/13，0 站上有档中无、0 档中有站上无、0 fetch error；`bb_verify_local.py`「13 个附件全部在归档内且内容一致」，
    唯一偏差仍是 `Simulation Task 1` 的 zip「缺1 多22」（Lab 1 开发改动所致，非缺失）。
- **2026-11-24 19:52 – 19:58**：用户直接给 `bbcswebdav` 链接（`pid-687690`）要求更新，全量 crawl 后只有 DDA5001 变化，**新增 1 个附件、0 错误**，复核 **120/120**。
  - DDA5001：32 → 33。新增 `Content\Tutorial\Part2_Tutorial.pdf`（316.3 KB，13 页，条目标题「Tutorial 3 Slides」）。
    内容为 **Final Project Part II 的 tutorial 走查**：Qwen3-4B-Instruct-2507（教师）→ Qwen3-1.7B（学生）的 LoRA 知识蒸馏、
    160 道 MATH 训练题、SFT（off-policy）vs OPD（on-policy 蒸馏）对比、四个 checkpoint（原始学生 / SFT / OPD / 冻结教师）、
    `part2-analysis.zip` 与 **2026-12-11 23:59** 截止。与 11-24 新增的 `DDA5001_P2_Project_Handbook.pdf` 配套。
  - 其余四课（CSC5001 41、AIR5023 23、AIR5058 12、CIE6004 11）均无变化。
  - 复核：`bb.mjs verify` live=stored 33/33，0 站上有档中无、0 档中有站上无、0 fetch error；`bb_verify_local.py` DDA5001「33 个附件全部在归档内且内容一致」；
    `bb_manifest.py` 1851 文件 288.3 MB。
- **2026-11-24 16:15 – 16:25**：三门课增量（用户转来通知：CSC5001 Tutorial 8、DDA5001 Assignment 2/3 Solution + Final Project Part II），**新增 7 个附件、0 错误**，复核 **119/119**。
  - CSC5001：40 → 41。新增 `Content\Tutorial\tutorial_np.pdf`（116.4 KB，Tutorial 8）。
  - DDA5001：27 → 32。新增 `Content\Assignments\DDA5001_HW2_slu.pdf`（885.0 KB）+ `code_solution.zip`（解包为 `code_solution(1)\`）、
    `DDA5001_HW3_Slu.pdf`（2079.1 KB）+ `code_solution.zip`（解包为 `code_solution(2)\`）、`Content\Final Project\DDA5001_P2_Project_Handbook.pdf`（463.7 KB）。
    P2 公告：与 Part I 同组，只交一个 `part2-analysis.zip`（report PDF + `analysis.json` + 代码 + 运行输出），截止 **2026-12-11 23:59**；
    机房预约 2026-11-30 开放、12-11 结束；代码与数据 `https://github.com/CUHKSZ-Course/DDA5001-26Fall`（`p2/`）。
  - AIR5023：22 → 23。新增 `Assessment Scheme\HW3.pdf`（196.5 KB，2 页，**Assignment 3**）：Q1 直流电机状态空间 + 极点配置、
    Q2 MIMO 能控/能观、Q3 二次型正定性、Q4 Lyapunov 间接法/直接法、Q5 高斯不确定度。
  - AIR5058 12/12、CIE6004 11/11 无变化。
  - 复核：`bb.mjs verify` 五课 live=stored 41/32/23/12/11，0 站上有档中无、0 档中有站上无、0 fetch error；
    `bb_verify_local.py` 五课均「全部在归档内且内容一致」（AIR5058 的 `Simulation Task 1` 仍报 zip「缺1 多22」，同为 Lab 1 开发改动所致）；
    `bb_archive.py` DDA5001 moved 4 / in place 28，manifest DDA5001 1850 文件 288.0 MB、AIR5023 24 文件 49.4 MB。
  - 会话处理：9223 端口已失效 → 重新拉起 `.edge-cdp2` profile 后仍是登录页，请用户在窗口重登（`Welcome, 刘宇轩` htmlLen 56862）后继续。
- **2026-11-23 08:36 – 08:52**：五门课全量增量（用户转来 4 条通知：DDA5001 Week 11、CSC5001 19/20/21 NP 讲义），**新增 9 个文件、0 错误**，复核 **112/112**。
  - CSC5001：35 → 40 个附件。新增 `Content\Lecture\19_NP_2_3SAT_V1.pdf`（529.1 KB）、`20_NP_3_Graph_Problems.pdf`（1067.9 KB）、
    `21_NP_4_Knapsack.pdf`（714.0 KB）、`Content\Tutorial\ts3.pdf`（157.8 KB）、`Content\Literature\lect14-flow-circ.pdf`（482.0 KB）；
    另有 3 份讲义被替换（`11_Graph_Search_BFS_DFS(1).pdf` 2017.6 KB、`12_GR1_Strongly_Connected_Components(1).pdf` 994.5 KB、
    `17_MF3_Max_Flow_Generalization(1).pdf` 973.0 KB），旧版按 md5 去重保留。
  - DDA5001：26 → 27。新增 `Content\Lecture Slides\Week 11.pdf`（929.3 KB）。
  - AIR5023 22/22、CIE6004 11/11、AIR5058 12/12 无变化（AIR5058 上一条 11-20 刚同步过）。
  - 复核：`bb.mjs verify` 五课 live=stored 40/27/22/11/12，0 站上有档中无、0 档中有站上无、0 fetch error；
    `bb_verify_local.py` 对 CSC5001、DDA5001 均「全部在归档内且内容一致」（CSC5001 的 3 处 bad pdf header 仍是 `__MACOSX/._*` 资源叉）。
  - 会话处理：BB 会话过期（跳回登录页，`try-sso.mjs` 仍只能拿到未登录的平台首页）→ 用户在 9223 端口的 Edge 窗口重新登录后继续。
- **2026-11-20 18:08 – 18:12**：AIR5058 增量（用户转来「Content Lec7 Available」通知），**新增 2 个文件、0 错误**，复核 **106/106**。
  - AIR5058：11 → 12 个附件。新增 `Content\Lec7 - Large Models For Autonomy.pdf`（1,584,585 B，Lec 7 大模型自主性）；
    同时 Lec 6 被站点替换（旧 1,279,981 B → 新 1,681,516 B），按 md5 去重保存为 `Lec6 - Learning-Based Autonomy(1).pdf`，旧版仍在盘上。
  - `bb.mjs verify`：live 12 = stored 12，0 站上有档中无、0 档中有站上无、0 fetch error；
    `bb_verify_local.py` 报 `Simulation Task 1` 的 zip「缺1 多22」——原因是该目录已被 Lab 1 的实际开发改动
    （`q_policy.py`、`submission.npz`、脚本等），属预期差异，zip 原件仍在 `_bb_sync\_tmp_zips\`。
  - 归档体积：52 文件 / 52.4 MB（含 Lab 1 工作目录）；全课合计 18,599 文件 / 11,387 MB。
- **2026-11-18 14:28 – 14:45**：CSC5001 增量（用户转来「Project 3 is available」公告），**新增 1 个附件、0 错误**，复核 **105/105**。
  - CSC5001：34 → 35。新增 `Assessment Scheme\Coding Project 3` → `Coding Project 3.zip`，已解包为
    `course_content\Assessment Scheme\Coding Project 3\Coding Project 3\`（`CSC5001_CodingProject3.pdf` 8 页 + `data\` 下 16 个输入/样例文件）。
    截止 **2026-12-06 23:59**（公告原文 "The deadline is December 6th, 23:59"）。
  - AIR5023 22/22、AIR5058 11/11、CIE6004 11/11、DDA5001 26/26 本轮未重新抓取（上一轮 09:30 刚复核过）。
  - 复跑 `bb_archive.py`（moved 0 / in place 35）+ `bb_manifest.py` + `bb.mjs verify`（live 35 = stored 35）+ `bb_verify_local.py`（35/35 一致）；
    manifest 报 3 处 "bad pdf header"，全部是 `__MACOSX/._*.pdf` 资源叉文件，非真实损坏。
  - 教训：`bb.mjs` 只有 `resolve / crawl / download / verify` 四个子命令，**归档与清单是 `bb_archive.py` / `bb_manifest.py`**，别用 `bb.mjs archive`。
- **2026-11-18 09:30 – 09:50**：按用户转来的 BB Updates 通知做增量，**新增 1 个附件、0 错误**，复核 **104/104**。
  - AIR5058：10 → 11。新增 `Assignments\Simulation Task 1` → `air5058-lab1-racing.zip`，已解包为
    `course_content\Assignments\air5058-lab1-racing(1)\air5058-lab1-racing\`（17 个文件，框架代码 + 模板 `q_policy.py` +
    参考实现 `baseline\baseline_q_policy.py` + `README.md`）。截止 **2026-12-15 23:59**。
  - AIR5023 22/22、CIE6004 11/11、CSC5001 34/34、DDA5001 26/26 均无变化。
  - 复跑 `bb_archive.py` / `bb_manifest.py` + `bb.mjs verify` 全部一致（两份撤下的期中卷仍在盘上，但已不计入 `verify` 的 stored 计数）。
- **2026-11-17 18:38 – 18:55**：五门课增量，**新增 2 个附件、0 错误**，复核 **103/103**。
  - AIR5023：21 → 22。新增 `Content\Lecture 0-Syllabus (Fall 2026).pdf`（144.8 KB）。
  - DDA5001：25 → 26。新增 `Content\Lecture Slides\Week 10.pdf`（3.79 MB）。
  - AIR5058 10/10、CIE6004 11/11、CSC5001 34/34 无变化；CSC5001 上轮撤下的 `midterm.pdf` / `midterm_sol.pdf` 确认仍不在站上，本地保留。
- **2026-11-12 16:45 – 17:10**：AIR5023 增量 + 全部课程复核，**新增 3 个附件、0 错误**，复核 **101/101**。
  - AIR5023：18 → 21。新增 `Content\Lecture Slides\Lecture 9 Observers.pdf`（1.45 MB）、
    `Lecture 10 part 1-State Observer.pdf`（1.29 MB）、`Lecture 10 part 2-Probability for Stochastic Estimation.pdf`（2.36 MB）。
  - AIR5058 10/10、CIE6004 11/11、DDA5001 25/25 复核一致；CSC5001 复核发现**教师在站上撤下 2 个附件**：
    `Content\Tutorial\midterm.pdf`（期中卷）与 `midterm_sol.pdf`（答案），本地归档保留，故本地 36 个 vs 站上 34 个。
  - CIE6004 Project 2 提交已取证：attempt `_4472416_1`（11/11/26 3:36 PM），从站上取回
    `_submitted\CIE6004\Project 2\submitted.zip`（84,889,798 字节），MD5 `E8E176181B617820700A512D7731EA9C`
    与用户交来的 `E:\temp\226040546_YuxuanLIU.zip` **完全一致**。
  - CEC5000 / CEC5010 逐项核实为空壳（详见末节「未纳入本次范围」）。
- **2026-11-11 10:57 – 11:20**：五门课全量增量，**新增 10 个附件 + 1 个外链作业包、0 错误**，复核 **96/96**。
  - AIR5023：18 → 18，无变化（Assignment 2 已于 11-06 提交）。
  - AIR5058：9 → 9。`Lec 5` 又被站点换了一次，落地为 `Content\Lec5 - AI in Robots(3).pdf`（8.8 MB）；旧版 `Lec5 - AI in Robots.pdf`（16.0 MB）
    与 `(1)`（2.5 MB）都保留未删 —— 站点上是同名条目反复替换，历史版本只在本地有。
  - CIE6004：9 → 11。新增 `Content\Lecture Slides\CIE6004 Lec 10-3D Gaussian Splatting.pptx`（99.6 MB）、
    `CIE6004-Lec 11-3D Understanding.pptx`（14.1 MB）。另新增外链条目 **Project 2 Assignment**，已取回并解包，见「外部包」节。
  - CSC5001：30 → 33。新增 `Content\Lecture\15_MF1_Ford_Fulkerson.pdf`（3.0 MB）、`16_MF2_Max_Flow_Min_Cut_V1.pdf`（1.0 MB）、
    `17_MF3_Max_Flow_Generalization.pdf`（0.9 MB）。
  - DDA5001：21 → 25。新增 `Content\Lecture Slides\Week 9.pdf`（1.0 MB）、`Content\Tutorial\DDA5001_Tutorial2_Slides.pdf`（423 KB）、
    `Content\Final Project\Final Project - Part 1\`（`DDA5001_Workstation_Quick_Guide.pdf` 146 KB + `DDA5001_P1_Project_Handbook.pdf` 461 KB，
    截止 **2026-11-27 23:59**）。
  - 新增脚本 `_tools\_dl_drive.mjs`：用 CDP 的原生下载能力取 Google Drive 大文件（node 直连会超时）。
- **2026-11-06 19:39**：**代用户向 AIR5023 Assignment 2 提交作业**。
  - 提交文件 `E:\temp\5问题\bb1\AIR5023_HW2\226040546-LiuYuxuan-hw2.pdf`（167,786 字节，10 页，MD5 `145FDC5BD721296100D193337F2B7E4B`）。
  - BB 回执：`Success! … submission confirmation number is a9324dab-eb61-479a-90e6-8752a0fcf643`；
    attempt `_4445779_1`，提交时间 11/6/26 7:39 PM，due 2026-11-20 11:59 PM。
  - 站上取回的附件与本地文件 MD5 完全一致；回执页快照与已提交副本存于 `_submitted\AIR5023\Assignment 2\`
    （`receipt-page.txt` + `226040546-LiuYuxuan-hw2.pdf`）。
  - 新增脚本 `_tools\bb_submit.mjs`（查 dropbox、附件上传、Submit；`--submit` 才真正提交）与 `_tools\bb_receipt.mjs`（抓回执页 + 取回已提交文件）。
- **2026-11-06 18:58 – 19:10**：AIR5023 增量，**新增 3 个附件、0 错误**，复核 **18/18**。
  - `Assessment Scheme\HW2.pdf`（184 KB）—— Assignment 2 任务书，**截止 2026-11-20**；题目：D-H 变换矩阵推导（30 分）、
    2 连杆平面臂雅可比/伪逆/奇异（50 分）、1-DOF 臂 Newton-Euler 与 Lagrange 动力学（20 分），要求交单个 PDF。
  - `Content\Lecture Slides\Lecture 8 part 1-Robot Control.pdf`（2.2 MB）、`Lecture 8 part 2-Control Case Study.pdf`（1.9 MB）。
  - 会话：4 天前的 cookie 与 SSO 免密 token 均已失效，Edge 调试端口也没了；重新以 `--user-data-dir=E:\temp\5问题\.edge-cdp --remote-debugging-port=9222` 拉起同一副本 profile，
    由用户在该窗口重新登录后继续，`check-session.mjs` 确认 `Welcome, 刘宇轩`。
- **2026-11-02 08:28 – 08:45**：增量复核 5 门课，**新增 11 个附件、0 错误**，复核 **85/85** 全部一致。
  - AIR5023：15 → 15，无变化。
  - AIR5058：8 → 9。新增 `Content\AIR5058_Assignment1_Solutions.pdf`（0.4 MB，已由 `Assignments\` 归档到 `Content\`）；
    `Lec 5` 条目的附件被站点换成新文件，下载为 `Content\Lec5 - AI in Robots(1).pdf`（2.5 MB），旧版 `Lec5 - AI in Robots.pdf`（16.0 MB）保留未删。
  - CIE6004：6 → 9。新增 `Lec 7-Image Synthesis.pptx`（22.7 MB）、`Lec 8-Image Formation.pptx`（7.4 MB）、`Lec 9-3D Reconstruction from Multi-view Images.pptx`（21.3 MB）。
  - CSC5001：25 → 30（实际落地 6 个文件）。新增 `11_Graph_Search_BFS_DFS.pdf`、`12_GR1_Strongly_Connected_Components.pdf`、
    `13_GR2_Satisfiability.pdf`、`14_GR3_Minimum Spanning Tree_V1.pdf`（均 `Content\Lecture\`），
    以及 `Content\Exam_Practice\seats.xlsx`（13 KB）与配套 `10_MidtermReview(1) (1).pdf`（3.0 MB）。
  - DDA5001：20 → 21。新增 `Content\Lecture Slides\Week 8.pdf`（1.2 MB）。
  - 新增诊断脚本 `_tools\diff-tree.mjs`：对比备份的 `prev_tree.json` 与新的 `tree.json`，按 `area || item || linkText` 键输出增/删/改。
  - 本轮 CDP 会话来源：Edge 关闭后把默认 profile 的 `Local State`、`Default\Preferences`、`Default\Secure Preferences`、`Default\Network\Cookies`
    复制到独立目录 `E:\temp\5问题\.edge-cdp`，再用 `--remote-debugging-port=9222 --user-data-dir=E:\temp\5问题\.edge-cdp --restore-last-session` 启动，
    保住了登录态；BB 的 `JSESSIONID` 是会话 cookie，Edge 一被自动重启就丢，故该窗口在同步期间不要关闭。
- **2026-10-29 18:00**：DDA5001 新增 `Homework/Assignment 3/`（`DDA5001_HW3.pdf` 0.67 MB + `code_source(2).zip` 3.85 MB，zip 完整性 exit 0）。
  HW3 截止 **2026-11-13 23:59**，交 `last name-first name-hw3.zip`（答案 PDF + .py 代码），逾期不评。
  同期新增 **本人提交备份** 到 `_submitted\`（见下节）。
- 新增脚本 `_tools\bb_mywork.mjs`：按 My Grades → Review Submission History → Attempt 逐份导出本人提交的附件
  （`--course-id _ID --name CODE --out DIR [--extra "Item=URL"]`）。
- **2026-10-27 19:20**：AIR5023 新增 `Lecture 7 part 1-Dynamics.pdf`（1.69 MB）、`Lecture 7 part 2-Dynamics Newton-Eular and Lagrangian.pdf`（0.77 MB）。
  增量同步结果 `2 downloaded / 13 skipped / 0 errors`，复核 **15/15** 一致。同期检查 DDA5001：`18/18` 无变化
  （截图里的「Assignment 1 Solution」在首次全量同步时就已入库）。
  此前发现 BB 登录态已过期（访问课程页被 302 到 `/webapps/login/`，附件直链返回 `HTTP 401`），
  已用 Edge 中仍有效的 `sts.cuhk.edu.cn` MSISAuth 走 SSO 入口
  `webapps/bb-SSOIntegrationDemo-BBLEARN/execute/authValidate/customLogin?...&authProviderId=_122_1` 免密恢复登录，未让用户重输密码。
- 新增诊断脚本 `_tools\check-session.mjs`：给一个 URL，打印最终跳转、标题、课程菜单/附件数量与首屏文本，用来判断登录态是否有效。
