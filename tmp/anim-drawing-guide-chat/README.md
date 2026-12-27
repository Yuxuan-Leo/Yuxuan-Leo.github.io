# 动图绘制讲解 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`7be02821-31f7-48dc-a310-0d90cb7b0360`
- 导出时间：2026-12-27 13:09（北京时间）
- 规模：10 轮提问、9 次回答、7 个交互图、3 个附件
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
| `01_mc_vs_td_animation.html` | mc_vs_td_animation | gemini-4-hydrogen |
| `02_td_lambda_eligibility_trace.html` | td_lambda_eligibility_trace | gemini-4-hydrogen |
| `03_td_lambda_footprints_anim.html` | td_lambda_footprints_anim | gemini-4-hydrogen |
| `04_mc_vs_td_process_anim.html` | mc_vs_td_process_anim | gemini-4-hydrogen |
| `05_rl_mc_td_unified.html` | rl_mc_td_unified | gemini-4-hydrogen |
| `06_rl_mc_td_full_tables.html` | rl_mc_td_full_tables | kimi-k3.1-pro |
| `07_rl_mc_td_polished.html` | rl_mc_td_polished | kimi-k3.1-pro |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/anim-drawing-guide-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
