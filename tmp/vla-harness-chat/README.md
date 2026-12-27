# VLA-harness · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`ce489cd7-bf0d-48e8-ac89-579748387637`
- 导出时间：2026-12-27 08:00（北京时间）
- 规模：27 轮提问、26 次回答、15 个交互图、17 个附件
- 使用过的模型：gemini-4-hydrogen、kimi-k3.1-pro、glm-5.3-flash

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
| `01_harness_vla_animation.html` | harness_vla_animation | kimi-k3.1-pro |
| `02_harness_vla_realistic_animation.html` | harness_vla_realistic_animation | kimi-k3.1-pro |
| `03_vla_direct_vs_harness.html` | vla_direct_vs_harness | kimi-k3.1-pro |
| `04_harness_vla_combined_explainer.html` | harness_vla_combined_explainer | kimi-k3.1-pro |
| `05_harness_vla_combined_explainer_green.html` | harness_vla_combined_explainer_green | kimi-k3.1-pro |
| `06_harness_vla_four_clear_steps.html` | harness_vla_four_clear_steps | kimi-k3.1-pro |
| `07_harness_vla_final_combined.html` | harness_vla_final_combined | kimi-k3.1-pro |
| `08_harness_vla_final_annotated.html` | harness_vla_final_annotated | kimi-k3.1-pro |
| `09_harness_vla_final_bold_title.html` | harness_vla_final_bold_title | kimi-k3.1-pro |
| `10_harness_vla_final_consistent_titles.html` | harness_vla_final_consistent_titles | kimi-k3.1-pro |
| `11_vla_act_toolbox_explainer.html` | vla_act_toolbox_explainer | kimi-k3.1-pro |
| `12_vla_act_horizontal_flow.html` | vla_act_horizontal_flow | kimi-k3.1-pro |
| `13_vla_act_horizontal_polished.html` | vla_act_horizontal_polished | kimi-k3.1-pro |
| `14_harness_vla_planner_memory_execution.html` | harness_vla_planner_memory_execution | kimi-k3.1-pro |
| `15_harness_vla_full_loop_diagram.html` | harness_vla_full_loop_diagram | glm-5.3-flash |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/vla-harness-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
