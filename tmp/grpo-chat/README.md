# GRPO · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`d5a0f023-57b9-4ac3-b00a-0812c8e32210`
- 导出时间：2026-12-31 10:33（北京时间）
- 规模：27 轮提问、28 次回答、18 个交互图、13 个附件
- 使用过的模型：gemini-4-hydrogen、deepseek-flash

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
| `01_ppo_per_token_reward_kl.html` | ppo_per_token_reward_kl | gemini-4-hydrogen |
| `02_ppo_token_reward_kl_html.html` | ppo_token_reward_kl_html | gemini-4-hydrogen |
| `03_ppo_token_reward_kl_exact_html.html` | ppo_token_reward_kl_exact_html | gemini-4-hydrogen |
| `04_ppo_gae_llm_bottleneck_anim.html` | ppo_gae_llm_bottleneck_anim | gemini-4-hydrogen |
| `05_ppo_gae_llm_bottleneck_math_fixed.html` | ppo_gae_llm_bottleneck_math_fixed | gemini-4-hydrogen |
| `06_ppo_gae_full_calculation_anim.html` | ppo_gae_full_calculation_anim | gemini-4-hydrogen |
| `07_ppo_gae_vivid_visual_anim.html` | ppo_gae_vivid_visual_anim | gemini-4-hydrogen |
| `08_ppo_gae_visual_latex_clean.html` | ppo_gae_visual_latex_clean | deepseek-flash |
| `09_ppo_gae_layout_no_overlap.html` | ppo_gae_layout_no_overlap | deepseek-flash |
| `10_ppo_gae_visual_latex_fixed.html` | ppo_gae_visual_latex_fixed | gemini-4-hydrogen |
| `11_ppo_gae_3step_simple_anim.html` | ppo_gae_3step_simple_anim | gemini-4-hydrogen |
| `12_grpo_vs_ppo_advantage_anim.html` | grpo_vs_ppo_advantage_anim | gemini-4-hydrogen |
| `13_grpo_advantage_slide_anim.html` | grpo_advantage_slide_anim | gemini-4-hydrogen |
| `14_ppo_importance_sampling_numeric_anim.html` | ppo_importance_sampling_numeric_anim | gemini-4-hydrogen |
| `15_ppo_is_complete_visual_guide.html` | ppo_is_complete_visual_guide | gemini-4-hydrogen |
| `16_ppo_vf_clip_vs_grpo_interactive.html` | ppo_vf_clip_vs_grpo_interactive | gemini-4-hydrogen |
| `17_ppo_grpo_beginner_visual.html` | ppo_grpo_beginner_visual | gemini-4-hydrogen |
| `18_ppo_vf_loss_grpo_formula_anim.html` | ppo_vf_loss_grpo_formula_anim | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/grpo-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
