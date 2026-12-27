# LaTeX排版 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`1f1320f6-4b30-4127-8337-eed4fba84257`
- 导出时间：2026-12-27 10:02（北京时间）
- 规模：27 轮提问、33 次回答、27 个交互图、24 个附件
- 使用过的模型：kimi-k3.1-pro、qwen3.8-27b、gemini-3.8-flash、gemini-4-hydrogen、glm-5.3-flash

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
| `01_vlm_action_policy_flow.html` | vlm_action_policy_flow | qwen3.8-27b |
| `02_vlm_action_policy_flow_latex.html` | vlm_action_policy_flow_latex | gemini-4-hydrogen |
| `03_pi06_value_function_calculation.html` | pi06_value_function_calculation | gemini-4-hydrogen |
| `04_pi06_value_advantage_demo.html` | pi06_value_advantage_demo | gemini-4-hydrogen |
| `05_pi06_value_advantage_process_latex.html` | pi06_value_advantage_process_latex | gemini-4-hydrogen |
| `06_pi06_expectation_dot_product.html` | pi06_expectation_dot_product | gemini-4-hydrogen |
| `07_pi06_201_dot_product_microview.html` | pi06_201_dot_product_microview | gemini-4-hydrogen |
| `08_pi06_p_and_v_dot_product.html` | pi06_p_and_v_dot_product | gemini-4-hydrogen |
| `09_pi06_50frame_cost_cases.html` | pi06_50frame_cost_cases | gemini-4-hydrogen |
| `10_pi06_step42_reward_sum.html` | pi06_step42_reward_sum | gemini-4-hydrogen |
| `11_pi06_step42_animated_cost_sum.html` | pi06_step42_animated_cost_sum | gemini-4-hydrogen |
| `12_pi06_advantage_animated_full.html` | pi06_advantage_animated_full | kimi-k3.1-pro |
| `13_pi06_full_pipeline_six_steps.html` | pi06_full_pipeline_six_steps | kimi-k3.1-pro |
| `14_pi06_ipo_five_stages.html` | pi06_ipo_five_stages | gemini-4-hydrogen |
| `15_pi06_advantage_vs_loss_gradient.html` | pi06_advantage_vs_loss_gradient | gemini-4-hydrogen |
| `16_pi06_vf_training_target.html` | pi06_vf_training_target | gemini-4-hydrogen |
| `17_pi06_ot_ot50_dataflow_detail.html` | pi06_ot_ot50_dataflow_detail | gemini-4-hydrogen |
| `18_pi06_vf_training_exact_flow.html` | pi06_vf_training_exact_flow | gemini-4-hydrogen |
| `19_pi06_ot_ot50_exact_pipeline.html` | pi06_ot_ot50_exact_pipeline | gemini-4-hydrogen |
| `20_pi06_p2_vf_training_clean.html` | pi06_p2_vf_training_clean | gemini-4-hydrogen |
| `21_pi06_p1_pipeline_clean.html` | pi06_p1_pipeline_clean | gemini-4-hydrogen |
| `22_pi06_mid_to_out_expanded.html` | pi06_mid_to_out_expanded | gemini-4-hydrogen |
| `23_pi06_coffee_vivid_expanded.html` | pi06_coffee_vivid_expanded | gemini-4-hydrogen |
| `24_pi06_coffee_vivid_with_bounds.html` | pi06_coffee_vivid_with_bounds | gemini-4-hydrogen |
| `25_pi06_coffee_vivid_fixed_flow.html` | pi06_coffee_vivid_fixed_flow | glm-5.3-flash |
| `26_pi06_step5_retrain_animated.html` | pi06_step5_retrain_animated | gemini-4-hydrogen |
| `27_pi06_step5_latex_symbols.html` | pi06_step5_latex_symbols | glm-5.3-flash |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/latex-layout-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
