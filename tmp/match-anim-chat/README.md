# 生成Match动图 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`9f04dbf5-d3a0-4cd2-8c10-1d2a018d4826`
- 导出时间：2026-12-28 18:01（北京时间）
- 规模：34 轮提问、30 次回答、29 个交互图、34 个附件
- 使用过的模型：gemini-4-hydrogen、glm-5.3-flash

## 文件

| 路径 | 内容 |
|---|---|
| `conversation.md` | 完整对话（提问 + 回答正文），按轮次排列，附件和交互图以链接或图片形式内嵌 |
| `history.json` | 平台返回的原始对话数据（含模型思考过程、工具调用与结果、时间戳、token 统计） |
| `widgets/` | 回答中生成的交互图，每个都是可独立打开的 HTML；`manifest.json` 记录标题、所属轮次、模型和代码哈希 |
| `attachments/` | 提问中上传的图片 |

## 交互图

| 文件 | 标题 | 模型 |
|---|---|---|
| `01_robot_use_agents_comparison.html` | robot_use_agents_comparison | gemini-4-hydrogen |
| `02_rua_live_robot_simulation.html` | rua_live_robot_simulation | gemini-4-hydrogen |
| `03_fast_rua_illustrated_comparison.html` | fast_rua_illustrated_comparison | gemini-4-hydrogen |
| `04_fast_rua_interactive_stepper.html` | fast_rua_interactive_stepper | gemini-4-hydrogen |
| `05_fast_rua_interactive_stepper_2.html` | fast_rua_interactive_stepper | gemini-4-hydrogen |
| `06_fast_rua_harness_method_diagram.html` | fast_rua_harness_method_diagram | gemini-4-hydrogen |
| `07_fast_rua_harness_full_flowchart.html` | fast_rua_harness_full_flowchart | gemini-4-hydrogen |
| `08_fast_rua_harness_detailed_flowchart.html` | fast_rua_harness_detailed_flowchart | gemini-4-hydrogen |
| `09_fast_rua_harness_with_examples.html` | fast_rua_harness_with_examples | gemini-4-hydrogen |
| `10_fast_rua_harness_vivid_flowchart.html` | fast_rua_harness_vivid_flowchart | gemini-4-hydrogen |
| `11_fast_rua_harness_step_flowchart.html` | fast_rua_harness_step_flowchart | gemini-4-hydrogen |
| `12_harness_internal_architecture_zoom.html` | harness_internal_architecture_zoom | gemini-4-hydrogen |
| `13_image_budget_real_scenes_diagram.html` | image_budget_real_scenes_diagram | gemini-4-hydrogen |
| `14_fast_rua_combined_mega_flowchart.html` | fast_rua_combined_mega_flowchart | gemini-4-hydrogen |
| `15_fast_rua_vivid_examples_flowchart.html` | fast_rua_vivid_examples_flowchart | gemini-4-hydrogen |
| `16_fast_rua_two_col_visual_guide.html` | fast_rua_two_col_visual_guide | gemini-4-hydrogen |
| `17_fast_rua_two_col_plain_language.html` | fast_rua_two_col_plain_language | glm-5.3-flash |
| `18_fast_rua_two_col_plain_language_2.html` | fast_rua_two_col_plain_language | glm-5.3-flash |
| `19_fast_rua_two_col_plain_language_3.html` | fast_rua_two_col_plain_language | glm-5.3-flash |
| `20_fast_rua_two_col_plain_language_4.html` | fast_rua_two_col_plain_language | glm-5.3-flash |
| `21_fast_rua_two_col_plain_language_5.html` | fast_rua_two_col_plain_language | glm-5.3-flash |
| `22_fast_rua_two_col_plain_language_6.html` | fast_rua_two_col_plain_language | glm-5.3-flash |
| `23_fast_rua_two_col_plain_language_7.html` | fast_rua_two_col_plain_language | glm-5.3-flash |
| `24_fast_rua_two_col_plain_language_8.html` | fast_rua_two_col_plain_language | gemini-4-hydrogen |
| `25_fast_rua_rl_post_training_pipeline.html` | fast_rua_rl_post_training_pipeline | gemini-4-hydrogen |
| `26_fast_rua_two_col_plain_language_9.html` | fast_rua_two_col_plain_language | glm-5.3-flash |
| `27_fast_rua_two_col_plain_language_10.html` | fast_rua_two_col_plain_language | glm-5.3-flash |
| `28_fast_rua_two_col_plain_language_11.html` | fast_rua_two_col_plain_language | glm-5.3-flash |
| `29_fast_rua_two_col_plain_language_12.html` | fast_rua_two_col_plain_language | glm-5.3-flash |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/match-anim-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
