# 生成该图案动图 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`a6f87548-ba27-4fdc-8138-7c8c7d7f9e28`
- 导出时间：2026-12-31 22:50（北京时间）
- 规模：20 轮提问、20 次回答、11 个交互图、15 个附件
- 使用过的模型：gemini-4-hydrogen、glm-5.3-flash、deepseek-flash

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
| `01_ppo_vs_grpo_animated_flow.html` | ppo_vs_grpo_animated_flow | gemini-4-hydrogen |
| `02_ppo_vs_grpo_animated_v2.html` | ppo_vs_grpo_animated_v2 | glm-5.3-flash |
| `03_ppo_vs_grpo_latex_animated.html` | ppo_vs_grpo_latex_animated | gemini-4-hydrogen |
| `04_ppo_vs_grpo_detailed_math_animated.html` | ppo_vs_grpo_detailed_math_animated | gemini-4-hydrogen |
| `05_ppo_vs_grpo_consistent_animated.html` | ppo_vs_grpo_consistent_animated | gemini-4-hydrogen |
| `06_rlhf_three_steps_cn_animated.html` | rlhf_three_steps_cn_animated | gemini-4-hydrogen |
| `07_rlhf_three_steps_cn_clean.html` | rlhf_three_steps_cn_clean | deepseek-flash |
| `08_rlhf_three_steps_cn_static.html` | rlhf_three_steps_cn_static | deepseek-flash |
| `09_rlhf_three_steps_cn_clickable.html` | rlhf_three_steps_cn_clickable | deepseek-flash |
| `10_rlhf_three_steps_cn_fixed.html` | rlhf_three_steps_cn_fixed | gemini-4-hydrogen |
| `11_rlhf_three_steps_cn_with_formulas.html` | rlhf_three_steps_cn_with_formulas | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/pattern-anim-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
