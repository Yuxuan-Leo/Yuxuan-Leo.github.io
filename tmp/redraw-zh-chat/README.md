# 同款图中文重绘 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`c344c726-0b26-4f8b-a933-48cca7976367`
- 导出时间：2027-01-02 11:59（北京时间）
- 规模：26 轮提问、28 次回答、30 个交互图、17 个附件
- 使用过的模型：gemini-4-hydrogen、kimi-k3.1-pro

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
| `01_rlhf_length_effects_zh.html` | rlhf_length_effects_zh | gemini-4-hydrogen |
| `02_from_imitation_to_optimization_zh.html` | from_imitation_to_optimization_zh | gemini-4-hydrogen |
| `03_from_imitation_to_optimization_zh_2.html` | from_imitation_to_optimization_zh | gemini-4-hydrogen |
| `04_sft_vs_rlhf_concrete_diagram.html` | sft_vs_rlhf_concrete_diagram | gemini-4-hydrogen |
| `05_ppo_in_language_modeling_zh.html` | ppo_in_language_modeling_zh | gemini-4-hydrogen |
| `06_stiennon_details_background_zh.html` | stiennon_details_background_zh | gemini-4-hydrogen |
| `07_ppo_conceptual_level_zh.html` | ppo_conceptual_level_zh | gemini-4-hydrogen |
| `08_ppo_conceptual_level_zh_2.html` | ppo_conceptual_level_zh | gemini-4-hydrogen |
| `09_policy_gradient_derivation.html` | policy_gradient_derivation | gemini-4-hydrogen |
| `10_policy_gradient_proof_horizontal.html` | policy_gradient_proof_horizontal | gemini-4-hydrogen |
| `11_policy_gradient_proof_wrapped.html` | policy_gradient_proof_wrapped | gemini-4-hydrogen |
| `12_ppo_conceptual_with_proof_zh.html` | ppo_conceptual_with_proof_zh | gemini-4-hydrogen |
| `13_why_log_derivative_trick.html` | why_log_derivative_trick | gemini-4-hydrogen |
| `14_log_derivative_concrete_example.html` | log_derivative_concrete_example | gemini-4-hydrogen |
| `15_can_we_get_rid_of_ppo_zh.html` | can_we_get_rid_of_ppo_zh | gemini-4-hydrogen |
| `16_control_token_sft_flow.html` | control_token_sft_flow | kimi-k3.1-pro |
| `17_preferred_output_only_sft.html` | preferred_output_only_sft | kimi-k3.1-pro |
| `18_reward_model_filter_retrain_loop.html` | reward_model_filter_retrain_loop | kimi-k3.1-pro |
| `19_best_of_n_inference_flow.html` | best_of_n_inference_flow | kimi-k3.1-pro |
| `20_attempt1_control_token_concrete.html` | attempt1_control_token_concrete | gemini-4-hydrogen |
| `21_attempt2_preferred_only_concrete.html` | attempt2_preferred_only_concrete | gemini-4-hydrogen |
| `22_attempt4_best_of_1024_concrete.html` | attempt4_best_of_1024_concrete | gemini-4-hydrogen |
| `23_attempt3_rm_filter_concrete.html` | attempt3_rm_filter_concrete | gemini-4-hydrogen |
| `24_four_attempts_grid_2x2.html` | four_attempts_grid_2x2 | gemini-4-hydrogen |
| `25_dpo_rlhf_without_tears_zh.html` | dpo_rlhf_without_tears_zh | gemini-4-hydrogen |
| `26_dpo_pos_neg_gradient_steps.html` | dpo_pos_neg_gradient_steps | gemini-4-hydrogen |
| `27_dpo_derivation_from_rlhf_zh.html` | dpo_derivation_from_rlhf_zh | gemini-4-hydrogen |
| `28_dpo_concrete_numbers_demo.html` | dpo_concrete_numbers_demo | gemini-4-hydrogen |
| `29_dpo_concrete_numbers_demo_2.html` | dpo_concrete_numbers_demo | gemini-4-hydrogen |
| `30_dpo_derivation_2_zh.html` | dpo_derivation_2_zh | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/redraw-zh-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
