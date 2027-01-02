# LaTeX 排版符号速查 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`6f4fe0a5-49d6-4e20-b543-7a3f06b71f22`
- 导出时间：2027-01-02 20:16（北京时间）
- 规模：16 轮提问、16 次回答、57 个交互图、8 个附件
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
| `01_cs224r_policy_gradients_slides_zh.html` | cs224r_policy_gradients_slides_zh | gemini-4-hydrogen |
| `02_cs224r_policy_gradients_slides_zh_latex.html` | cs224r_policy_gradients_slides_zh_latex | gemini-4-hydrogen |
| `03_slide_01_cover.html` | slide_01_cover | gemini-4-hydrogen |
| `04_slide_03_recap.html` | slide_03_recap | gemini-4-hydrogen |
| `05_slide_05_plan_today.html` | slide_05_plan_today | gemini-4-hydrogen |
| `06_slide_07_evaluating_rl_objective.html` | slide_07_evaluating_rl_objective | gemini-4-hydrogen |
| `07_slide_02_reminders.html` | slide_02_reminders | gemini-4-hydrogen |
| `08_slide_04_imitation_learning.html` | slide_04_imitation_learning | gemini-4-hydrogen |
| `09_slide_06_online_rl_outline.html` | slide_06_online_rl_outline | gemini-4-hydrogen |
| `10_slide_14_reward_scale.html` | slide_14_reward_scale | gemini-4-hydrogen |
| `11_slide_12_humanoid_example.html` | slide_12_humanoid_example | gemini-4-hydrogen |
| `12_slide_13_causality.html` | slide_13_causality | gemini-4-hydrogen |
| `13_slide_11_gradient_meaning.html` | slide_11_gradient_meaning | gemini-4-hydrogen |
| `14_slide_08_gradient_log_trick.html` | slide_08_gradient_log_trick | gemini-4-hydrogen |
| `15_slide_09_trajectory_to_final.html` | slide_09_trajectory_to_final | gemini-4-hydrogen |
| `16_slide_10_reinforce.html` | slide_10_reinforce | gemini-4-hydrogen |
| `17_slide_20_on_vs_off_policy.html` | slide_20_on_vs_off_policy | gemini-4-hydrogen |
| `18_slide_22_offpolicy_derivation.html` | slide_22_offpolicy_derivation | gemini-4-hydrogen |
| `19_slide_18_surrogate_objective.html` | slide_18_surrogate_objective | gemini-4-hydrogen |
| `20_slide_15_baselines_intro.html` | slide_15_baselines_intro | gemini-4-hydrogen |
| `21_slide_19_summary_so_far.html` | slide_19_summary_so_far | gemini-4-hydrogen |
| `22_slide_21_importance_sampling.html` | slide_21_importance_sampling | gemini-4-hydrogen |
| `23_slide_16_baseline_proof.html` | slide_16_baseline_proof | gemini-4-hydrogen |
| `24_slide_17_fold_jacket.html` | slide_17_fold_jacket | gemini-4-hydrogen |
| `25_slide_28_next_time.html` | slide_28_next_time | gemini-4-hydrogen |
| `26_slide_26_review.html` | slide_26_review | gemini-4-hydrogen |
| `27_slide_27_plan_recap.html` | slide_27_plan_recap | gemini-4-hydrogen |
| `28_slide_25_kl_constraint.html` | slide_25_kl_constraint | gemini-4-hydrogen |
| `29_slide_23_timestep_approximation.html` | slide_23_timestep_approximation | gemini-4-hydrogen |
| `30_slide_24_offpolicy_algorithm.html` | slide_24_offpolicy_algorithm | gemini-4-hydrogen |
| `31_slide_08_redrawn.html` | slide_08_redrawn | gemini-4-hydrogen |
| `32_slide_08_redrawn_fixed.html` | slide_08_redrawn_fixed | gemini-4-hydrogen |
| `33_slide_08_redrawn_v2.html` | slide_08_redrawn_v2 | gemini-4-hydrogen |
| `34_slide_08_redrawn_clean.html` | slide_08_redrawn_clean | gemini-4-hydrogen |
| `35_slide_08_redrawn_perfect.html` | slide_08_redrawn_perfect | gemini-4-hydrogen |
| `36_slide_08_fixed_braces.html` | slide_08_fixed_braces | gemini-4-hydrogen |
| `37_slide_08_fixed_parens.html` | slide_08_fixed_parens | gemini-4-hydrogen |
| `38_slide_08_final_clean.html` | slide_08_final_clean | gemini-4-hydrogen |
| `39_slide_08_final_v2.html` | slide_08_final_v2 | gemini-4-hydrogen |
| `40_slide_08_final_v3.html` | slide_08_final_v3 | gemini-4-hydrogen |
| `41_slide_08_final_v4.html` | slide_08_final_v4 | gemini-4-hydrogen |
| `42_slide_08_redrawn_exact.html` | slide_08_redrawn_exact | gemini-4-hydrogen |
| `43_slide_08_svg_braces.html` | slide_08_svg_braces | gemini-4-hydrogen |
| `44_slide_08_final_fix.html` | slide_08_final_fix | gemini-4-hydrogen |
| `45_slide_13_red_pen.html` | slide_13_red_pen | gemini-4-hydrogen |
| `46_slide_13_red_pen_v2.html` | slide_13_red_pen_v2 | gemini-4-hydrogen |
| `47_slide_13_red_pen_clean.html` | slide_13_red_pen_clean | gemini-4-hydrogen |
| `48_slide_13_red_pen_final.html` | slide_13_red_pen_final | gemini-4-hydrogen |
| `49_slide_13_future_rewards_red.html` | slide_13_future_rewards_red | gemini-4-hydrogen |
| `50_slide_13_causality_clear.html` | slide_13_causality_clear | gemini-4-hydrogen |
| `51_slide_13_causality_v2.html` | slide_13_causality_v2 | gemini-4-hydrogen |
| `52_slide_13_final_board.html` | slide_13_final_board | gemini-4-hydrogen |
| `53_slide_13_causality_polished.html` | slide_13_causality_polished | gemini-4-hydrogen |
| `54_slide_13_expectation_and_sample.html` | slide_13_expectation_and_sample | glm-5.3-flash |
| `55_slide_13_expectation_sample_final.html` | slide_13_expectation_sample_final | glm-5.3-flash |
| `56_slide_13_two_line_layout.html` | slide_13_two_line_layout | glm-5.3-flash |
| `57_slide_13_two_line_fixed.html` | slide_13_two_line_fixed | glm-5.3-flash |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/latex-symbol-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
