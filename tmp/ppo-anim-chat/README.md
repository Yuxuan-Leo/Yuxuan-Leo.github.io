# 画一模一样的图 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`01f6180b-3eee-45a8-b533-b1eb543abe75`
- 导出时间：2027-01-02 11:59（北京时间）
- 规模：50 轮提问、54 次回答、55 个交互图、34 个附件
- 使用过的模型：gemini-4-hydrogen、glm-5.3-flash、deepseek-flash、kimi-k3.1-pro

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
| `01_gae_derivation_diagram.html` | gae_derivation_diagram | gemini-4-hydrogen |
| `02_gae_derivation_diagram_v2.html` | gae_derivation_diagram_v2 | gemini-4-hydrogen |
| `03_gae_derivation_diagram_v3.html` | gae_derivation_diagram_v3 | gemini-4-hydrogen |
| `04_gae_three_panels_horizontal.html` | gae_three_panels_horizontal | gemini-4-hydrogen |
| `05_gae_three_panels_compact_v2.html` | gae_three_panels_compact_v2 | gemini-4-hydrogen |
| `06_ppo_classroom_importance_sampling.html` | ppo_classroom_importance_sampling | gemini-4-hydrogen |
| `07_ppo_classroom_vivid_v2.html` | ppo_classroom_vivid_v2 | gemini-4-hydrogen |
| `08_ppo_classroom_vivid_v3.html` | ppo_classroom_vivid_v3 | glm-5.3-flash |
| `09_importance_sampling_expectation_visual.html` | importance_sampling_expectation_visual | gemini-4-hydrogen |
| `10_importance_sampling_flowchart.html` | importance_sampling_flowchart | gemini-4-hydrogen |
| `11_importance_sampling_flowchart_v2.html` | importance_sampling_flowchart_v2 | gemini-4-hydrogen |
| `12_importance_sampling_compact_horizontal.html` | importance_sampling_compact_horizontal | gemini-4-hydrogen |
| `13_importance_sampling_to_ppo_pg.html` | importance_sampling_to_ppo_pg | gemini-4-hydrogen |
| `14_importance_sampling_to_ppo_loss.html` | importance_sampling_to_ppo_loss | gemini-4-hydrogen |
| `15_ppo_ppo2_loss_formulas.html` | ppo_ppo2_loss_formulas | gemini-4-hydrogen |
| `16_rm_preference_data_comparison.html` | rm_preference_data_comparison | gemini-4-hydrogen |
| `17_rm_teacher_and_ceiling.html` | rm_teacher_and_ceiling | gemini-4-hydrogen |
| `18_rm_lm_head_to_score_head.html` | rm_lm_head_to_score_head | gemini-4-hydrogen |
| `19_rm_preference_vivid_html.html` | rm_preference_vivid_html | gemini-4-hydrogen |
| `20_rm_teacher_ceiling_html.html` | rm_teacher_ceiling_html | gemini-4-hydrogen |
| `21_rm_score_head_html.html` | rm_score_head_html | gemini-4-hydrogen |
| `22_rlhf_four_stage_pipeline.html` | rlhf_four_stage_pipeline | deepseek-flash |
| `23_llm_lm_head_vs_reward_score_head.html` | llm_lm_head_vs_reward_score_head | gemini-4-hydrogen |
| `24_llm_to_reward_dataflow_stepper.html` | llm_to_reward_dataflow_stepper | gemini-4-hydrogen |
| `25_lm_head_vs_score_head_final_output.html` | lm_head_vs_score_head_final_output | gemini-4-hydrogen |
| `26_fused_llm_rm_latex_stepper.html` | fused_llm_rm_latex_stepper | gemini-4-hydrogen |
| `27_reward_model_loss_interactive.html` | reward_model_loss_interactive | gemini-4-hydrogen |
| `28_reward_model_loss_detailed_v2.html` | reward_model_loss_detailed_v2 | gemini-4-hydrogen |
| `29_reward_model_loss_polished.html` | reward_model_loss_polished | gemini-4-hydrogen |
| `30_ppo_actor_loss_derivation_and_code.html` | ppo_actor_loss_derivation_and_code | gemini-4-hydrogen |
| `31_ppo_loss_theory_kl_and_code.html` | ppo_loss_theory_kl_and_code | gemini-4-hydrogen |
| `32_ppo_actor_loss_theory_to_code_v2.html` | ppo_actor_loss_theory_to_code_v2 | gemini-4-hydrogen |
| `33_ppo_actor_loss_theory_to_code_v3.html` | ppo_actor_loss_theory_to_code_v3 | gemini-4-hydrogen |
| `34_ppo_loss_models_and_latex_mapping.html` | ppo_loss_models_and_latex_mapping | glm-5.3-flash |
| `35_ppo_actor_loss_notation_fixed.html` | ppo_actor_loss_notation_fixed | glm-5.3-flash |
| `36_ppo_loss_kl_chain_clean.html` | ppo_loss_kl_chain_clean | glm-5.3-flash |
| `37_ppo_actor_loss_timeline_full.html` | ppo_actor_loss_timeline_full | glm-5.3-flash |
| `38_ppo_actor_loss_horizontal_fixed.html` | ppo_actor_loss_horizontal_fixed | gemini-4-hydrogen |
| `39_ppo_actor_loss_horizontal_v2.html` | ppo_actor_loss_horizontal_v2 | gemini-4-hydrogen |
| `40_dpo_derivation_2_zh.html` | dpo_derivation_2_zh | gemini-4-hydrogen |
| `41_rlhf_length_effects_zh.html` | rlhf_length_effects_zh | gemini-4-hydrogen |
| `42_lecture_16_slide_01_zh.html` | lecture_16_slide_01_zh | gemini-4-hydrogen |
| `43_lecture_16_slide_04_zh.html` | lecture_16_slide_04_zh | gemini-4-hydrogen |
| `44_lecture_16_slide_02_zh.html` | lecture_16_slide_02_zh | gemini-4-hydrogen |
| `45_lecture_16_slide_03_zh.html` | lecture_16_slide_03_zh | gemini-4-hydrogen |
| `46_lecture_16_slide_06_zh.html` | lecture_16_slide_06_zh | gemini-4-hydrogen |
| `47_lecture_16_slide_05_zh.html` | lecture_16_slide_05_zh | gemini-4-hydrogen |
| `48_lecture_16_slide_09_zh.html` | lecture_16_slide_09_zh | gemini-4-hydrogen |
| `49_lecture_16_slide_08_zh.html` | lecture_16_slide_08_zh | gemini-4-hydrogen |
| `50_lecture_16_slide_07_zh.html` | lecture_16_slide_07_zh | gemini-4-hydrogen |
| `51_learning_distributions_slide_07_zh.html` | learning_distributions_slide_07_zh | gemini-4-hydrogen |
| `52_learning_distributions_slide_07_zh_v2.html` | learning_distributions_slide_07_zh_v2 | gemini-4-hydrogen |
| `53_generative_models_for_policies_zh.html` | generative_models_for_policies_zh | gemini-4-hydrogen |
| `54_generative_models_for_policies_zh_v2.html` | generative_models_for_policies_zh_v2 | gemini-4-hydrogen |
| `55_discretize_autoregressive_action_flow.html` | discretize_autoregressive_action_flow | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/ppo-anim-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
