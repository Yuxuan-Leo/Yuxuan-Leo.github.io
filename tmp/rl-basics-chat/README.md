# 强化学习 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`3d70ab25-a4f0-427c-9014-b214d3443e25`
- 导出时间：2026-12-29 11:17（北京时间）
- 规模：37 轮提问、40 次回答、36 个交互图、24 个附件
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
| `01_mario_rl_loop_animation.html` | mario_rl_loop_animation | gemini-4-hydrogen |
| `02_rl_agent_env_loop_diagram.html` | rl_agent_env_loop_diagram | gemini-4-hydrogen |
| `03_rl_concepts_diagram.html` | rl_concepts_diagram | gemini-4-hydrogen |
| `04_mario_rl_interactive.html` | mario_rl_interactive | gemini-4-hydrogen |
| `05_rl_mario_clean_diagram.html` | rl_mario_clean_diagram | gemini-4-hydrogen |
| `06_rl_mario_clean_diagram_fixed.html` | rl_mario_clean_diagram_fixed | gemini-4-hydrogen |
| `07_rl_mario_diagram_math_fixed.html` | rl_mario_diagram_math_fixed | gemini-4-hydrogen |
| `08_policy_gradient_derivation.html` | policy_gradient_derivation | gemini-4-hydrogen |
| `09_policy_gradient_mario_animation.html` | policy_gradient_mario_animation | gemini-4-hydrogen |
| `10_policy_gradient_balanced_diagram.html` | policy_gradient_balanced_diagram | gemini-4-hydrogen |
| `11_pg_compact_derivation_layout.html` | pg_compact_derivation_layout | gemini-4-hydrogen |
| `12_policy_gradient_merged_compact.html` | policy_gradient_merged_compact | gemini-4-hydrogen |
| `13_policy_gradient_transition_steps.html` | policy_gradient_transition_steps | kimi-k3.1-pro |
| `14_trajectory_probability_factorization.html` | trajectory_probability_factorization | gemini-4-hydrogen |
| `15_trajectory_prob_merged_guide.html` | trajectory_prob_merged_guide | gemini-4-hydrogen |
| `16_on_policy_cnn_training_animation.html` | on_policy_cnn_training_animation | gemini-4-hydrogen |
| `17_on_policy_cnn_training_hd.html` | on_policy_cnn_training_hd | gemini-4-hydrogen |
| `18_on_policy_cnn_stepper_hd.html` | on_policy_cnn_stepper_hd | gemini-4-hydrogen |
| `19_on_policy_loss_backprop_numeric.html` | on_policy_loss_backprop_numeric | gemini-4-hydrogen |
| `20_on_policy_loss_backprop_polished.html` | on_policy_loss_backprop_polished | gemini-4-hydrogen |
| `21_on_policy_explicit_pas_and_z.html` | on_policy_explicit_pas_and_z | gemini-4-hydrogen |
| `22_on_policy_vector_z_softmax.html` | on_policy_vector_z_softmax | gemini-4-hydrogen |
| `23_on_policy_grad_formula_eta.html` | on_policy_grad_formula_eta | glm-5.3-flash |
| `24_on_policy_bottleneck_vs_ppo.html` | on_policy_bottleneck_vs_ppo | gemini-4-hydrogen |
| `25_on_policy_bottleneck_vs_ppo_fixed.html` | on_policy_bottleneck_vs_ppo_fixed | gemini-4-hydrogen |
| `26_return_to_go_discount_viz.html` | return_to_go_discount_viz | gemini-4-hydrogen |
| `27_baseline_actor_critic_viz.html` | baseline_actor_critic_viz | gemini-4-hydrogen |
| `28_return_to_go_ripple_anim.html` | return_to_go_ripple_anim | gemini-4-hydrogen |
| `29_actor_critic_gymnast_anim.html` | actor_critic_gymnast_anim | gemini-4-hydrogen |
| `30_advantage_function_flowchart.html` | advantage_function_flowchart | gemini-4-hydrogen |
| `31_advantage_unroll_flowchart.html` | advantage_unroll_flowchart | gemini-4-hydrogen |
| `32_advantage_unified_flowchart.html` | advantage_unified_flowchart | gemini-4-hydrogen |
| `33_advantage_unroll_clear_viz.html` | advantage_unroll_clear_viz | gemini-4-hydrogen |
| `34_advantage_complete_flowchart.html` | advantage_complete_flowchart | gemini-4-hydrogen |
| `35_td_error_telescoping_derivation.html` | td_error_telescoping_derivation | gemini-4-hydrogen |
| `36_td_telescoping_clean.html` | td_telescoping_clean | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/rl-basics-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
