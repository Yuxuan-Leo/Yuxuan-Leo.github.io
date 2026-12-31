# 大模型重要性采样动图 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`580851fc-9636-4735-bff9-ebc3600dcb33`
- 导出时间：2026-12-31 15:41（北京时间）
- 规模：23 轮提问、23 次回答、16 个交互图、16 个附件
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
| `01_importance_sampling_ppo_animation.html` | importance_sampling_ppo_animation | gemini-4-hydrogen |
| `02_importance_sampling_with_problem_def.html` | importance_sampling_with_problem_def | gemini-4-hydrogen |
| `03_importance_sampling_latex_and_principle.html` | importance_sampling_latex_and_principle | gemini-4-hydrogen |
| `04_importance_sampling_proper_math_notation.html` | importance_sampling_proper_math_notation | gemini-4-hydrogen |
| `05_importance_sampling_clear_layout.html` | importance_sampling_clear_layout | gemini-4-hydrogen |
| `06_importance_sampling_full_derivation.html` | importance_sampling_full_derivation | gemini-4-hydrogen |
| `07_importance_sampling_clean_step3.html` | importance_sampling_clean_step3 | gemini-4-hydrogen |
| `08_importance_sampling_theta_intro_first.html` | importance_sampling_theta_intro_first | gemini-4-hydrogen |
| `09_ppo_grpo_formulas_exact.html` | ppo_grpo_formulas_exact | gemini-4-hydrogen |
| `10_ppo_grpo_formulas_large_clear.html` | ppo_grpo_formulas_large_clear | gemini-4-hydrogen |
| `11_ppo_grpo_formulas_single_line.html` | ppo_grpo_formulas_single_line | gemini-4-hydrogen |
| `12_ppo_vs_grpo_concrete_example.html` | ppo_vs_grpo_concrete_example | gemini-4-hydrogen |
| `13_ppo_vs_grpo_vivid_animation.html` | ppo_vs_grpo_vivid_animation | gemini-4-hydrogen |
| `14_ppo_vs_grpo_real_tokens_anim.html` | ppo_vs_grpo_real_tokens_anim | gemini-4-hydrogen |
| `15_gae_vs_grpo_advantage_detail_anim.html` | gae_vs_grpo_advantage_detail_anim | gemini-4-hydrogen |
| `16_ppo_vs_grpo_fixed_no_overlap.html` | ppo_vs_grpo_fixed_no_overlap | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/sampling-anim-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
