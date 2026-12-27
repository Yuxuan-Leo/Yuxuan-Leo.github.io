# VLA-harness· · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`f0686a2a-1815-42f2-bc90-36ec814a36ad`
- 导出时间：2026-12-27 13:09（北京时间）
- 规模：31 轮提问、36 次回答、27 个交互图、8 个附件
- 使用过的模型：kimi-k3.1-pro、gemini-4-hydrogen、gemini-3.8-flash、glm-5.3-flash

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
| `01_ppo_rlhf_animated_flow.html` | ppo_rlhf_animated_flow | kimi-k3.1-pro |
| `02_train_nested_loops_with_code.html` | train_nested_loops_with_code | kimi-k3.1-pro |
| `03_full_rlhf_python_debugger.html` | full_rlhf_python_debugger | kimi-k3.1-pro |
| `04_full_rlhf_python_debugger_fixed.html` | full_rlhf_python_debugger_fixed | kimi-k3.1-pro |
| `05_full_rlhf_python_debugger_explained.html` | full_rlhf_python_debugger_explained | kimi-k3.1-pro |
| `06_experience_buffer_intuition_animation.html` | experience_buffer_intuition_animation | gemini-4-hydrogen |
| `07_experience_buffer_visual_story_v2.html` | experience_buffer_visual_story_v2 | kimi-k3.1-pro |
| `08_experience_buffer_tray_beginner_story.html` | experience_buffer_tray_beginner_story | kimi-k3.1-pro |
| `09_nano_experience_buffer_flow.html` | nano_experience_buffer_flow | kimi-k3.1-pro |
| `10_generate_samples_sequence_and_masks.html` | generate_samples_sequence_and_masks | kimi-k3.1-pro |
| `11_planner_memory_action_robot_loop.html` | planner_memory_action_robot_loop | kimi-k3.1-pro |
| `12_planner_robot_embodied_icons_animation.html` | planner_robot_embodied_icons_animation | gemini-3.8-flash |
| `13_planner_robot_clean_icon_layout_fixed.html` | planner_robot_clean_icon_layout_fixed | kimi-k3.1-pro |
| `14_planner_robot_complete_handover_loop.html` | planner_robot_complete_handover_loop | gemini-4-hydrogen |
| `15_table2_standard_libero_chart.html` | table2_standard_libero_chart | gemini-4-hydrogen |
| `16_table3_libero_pro_chart.html` | table3_libero_pro_chart | gemini-4-hydrogen |
| `17_table4_robocasa365_chart.html` | table4_robocasa365_chart | gemini-4-hydrogen |
| `18_table6_robotwin_c2r_chart.html` | table6_robotwin_c2r_chart | gemini-4-hydrogen |
| `19_table5_libero_pro_goal_zeroshot_chart.html` | table5_libero_pro_goal_zeroshot_chart | gemini-4-hydrogen |
| `20_table2_standard_libero_clean.html` | table2_standard_libero_clean | gemini-4-hydrogen |
| `21_table6_robotwin_c2r_clean.html` | table6_robotwin_c2r_clean | gemini-4-hydrogen |
| `22_table4_robocasa365_clean.html` | table4_robocasa365_clean | gemini-4-hydrogen |
| `23_table5_libero_pro_goal_faceted.html` | table5_libero_pro_goal_faceted | gemini-4-hydrogen |
| `24_table3_libero_pro_heatmap.html` | table3_libero_pro_heatmap | gemini-4-hydrogen |
| `25_harness_vla_results_carousel.html` | harness_vla_results_carousel | gemini-4-hydrogen |
| `26_harness_vla_results_clean_carousel_final.html` | harness_vla_results_clean_carousel_final | kimi-k3.1-pro |
| `27_harness_vla_ch4_table7_and_demos.html` | harness_vla_ch4_table7_and_demos | glm-5.3-flash |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/vla-harness-fan-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
