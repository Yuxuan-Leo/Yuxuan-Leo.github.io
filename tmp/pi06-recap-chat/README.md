# 解读π0.6演示架构图 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`d222ee58-a188-4ae6-8977-95d2c64d0938`
- 导出时间：2026-12-27 19:06（北京时间）
- 规模：37 轮提问、44 次回答、30 个交互图、25 个附件
- 使用过的模型：glm-5.3-flash、kimi-k3.1-pro、gemini-4-hydrogen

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
| `01_pi06_recap_interactive_steps.html` | pi06_recap_interactive_steps | kimi-k3.1-pro |
| `02_pi06_advantage_conditioning_compare.html` | pi06_advantage_conditioning_compare | kimi-k3.1-pro |
| `03_pi06_step_4_1_value_expectation.html` | pi06_step_4_1_value_expectation | kimi-k3.1-pro |
| `04_pi06_step_4_2_4_3_advantage_ledger.html` | pi06_step_4_2_4_3_advantage_ledger | kimi-k3.1-pro |
| `05_pi06_step4_1_p3_value_flow.html` | pi06_step4_1_p3_value_flow | gemini-4-hydrogen |
| `06_pi06_step4_2_4_3_p3_ledger.html` | pi06_step4_2_4_3_p3_ledger | gemini-4-hydrogen |
| `07_pi06_step4_1_p3_math_layout.html` | pi06_step4_1_p3_math_layout | kimi-k3.1-pro |
| `08_pi06_step4_2_4_3_p3_math_layout.html` | pi06_step4_2_4_3_p3_math_layout | kimi-k3.1-pro |
| `09_pi06_after_step4_1_flow.html` | pi06_after_step4_1_flow | gemini-4-hydrogen |
| `10_pi06_after_v_essence_interactive.html` | pi06_after_v_essence_interactive | gemini-4-hydrogen |
| `11_pi06_after_v_essence_latex_symbols.html` | pi06_after_v_essence_latex_symbols | gemini-4-hydrogen |
| `12_pi06_recap_complete_six_step_loop.html` | pi06_recap_complete_six_step_loop | kimi-k3.1-pro |
| `13_pi06_step4_to_6_complete_loop.html` | pi06_step4_to_6_complete_loop | gemini-4-hydrogen |
| `14_pi06_step4_to_6_complete_loop_2.html` | pi06_step4_to_6_complete_loop | gemini-4-hydrogen |
| `15_pi06_recap_full_closed_loop.html` | pi06_recap_full_closed_loop | gemini-4-hydrogen |
| `16_pi06_after_step4_1_flow_latex.html` | pi06_after_step4_1_flow_latex | gemini-4-hydrogen |
| `17_pi06_after_step4_1_flow_latex_2.html` | pi06_after_step4_1_flow_latex | gemini-4-hydrogen |
| `18_pi06_where_rl_lifecycle.html` | pi06_where_rl_lifecycle | gemini-4-hydrogen |
| `19_pi06_rl_anatomy_interactive.html` | pi06_rl_anatomy_interactive | gemini-4-hydrogen |
| `20_ppo_sample_step_detail.html` | ppo_sample_step_detail | gemini-4-hydrogen |
| `21_ppo_visual_runtime_debugger.html` | ppo_visual_runtime_debugger | gemini-4-hydrogen |
| `22_ppo_seq_class_main_flow.html` | ppo_seq_class_main_flow | gemini-4-hydrogen |
| `23_actor_logits_softmax_example.html` | actor_logits_softmax_example | glm-5.3-flash |
| `24_ppo_visual_debugger_with_example.html` | ppo_visual_debugger_with_example | gemini-4-hydrogen |
| `25_ppo_vivid_debugger_with_cartpole.html` | ppo_vivid_debugger_with_cartpole | gemini-4-hydrogen |
| `26_ppo_debugger_with_softmax_annotation.html` | ppo_debugger_with_softmax_annotation | glm-5.3-flash |
| `27_ppo_arch_with_softmax_inline.html` | ppo_arch_with_softmax_inline | glm-5.3-flash |
| `28_ppo_vivid_debugger_softmax_labeled.html` | ppo_vivid_debugger_softmax_labeled | gemini-4-hydrogen |
| `29_ppo_rollout_gae_zoom_diagram.html` | ppo_rollout_gae_zoom_diagram | gemini-4-hydrogen |
| `30_ppo_rollout_gae_zoom_diagram_2.html` | ppo_rollout_gae_zoom_diagram | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/pi06-recap-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
