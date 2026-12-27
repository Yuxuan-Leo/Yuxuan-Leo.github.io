# PPO-2 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`fa7fcf80-663d-4398-99e9-1977a85d908f`
- 导出时间：2026-12-27 22:10（北京时间）
- 规模：10 轮提问、17 次回答、11 个交互图、8 个附件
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
| `01_ppo_training_flow.html` | ppo_training_flow | kimi-k3.1-pro |
| `02_ppo_vivid_stepper.html` | ppo_vivid_stepper | kimi-k3.1-pro |
| `03_ppo_clip_playground.html` | ppo_clip_playground | kimi-k3.1-pro |
| `04_ppo_cartpole_2048_story.html` | ppo_cartpole_2048_story | kimi-k3.1-pro |
| `05_ppo_one_piece_flow.html` | ppo_one_piece_flow | kimi-k3.1-pro |
| `06_ppo_reference_style_debugger.html` | ppo_reference_style_debugger | kimi-k3.1-pro |
| `07_ppo_after_gae_update.html` | ppo_after_gae_update | kimi-k3.1-pro |
| `08_ppo_main_code_flow.html` | ppo_main_code_flow | kimi-k3.1-pro |
| `09_ppo_main_worked_example.html` | ppo_main_worked_example | kimi-k3.1-pro |
| `10_ppo_three_frame_worked_example.html` | ppo_three_frame_worked_example | kimi-k3.1-pro |
| `11_ppo_three_frame_story.html` | ppo_three_frame_story | kimi-k3.1-pro |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/ppo-2-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
