# 3.课表制作 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`fbc38f35-596a-48ab-ab56-7143ea56dc43`
- 导出时间：2026-12-27 08:00（北京时间）
- 规模：12 轮提问、12 次回答、12 个交互图、11 个附件
- 使用过的模型：glm-5.3-flash、kimi-k3.1-pro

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
| `01_dec_ddl_overview_updated.html` | dec_ddl_overview_updated | glm-5.3-flash |
| `02_dec_ddl_overview_v2.html` | dec_ddl_overview_v2 | glm-5.3-flash |
| `03_dec_ddl_overview_redesigned.html` | dec_ddl_overview_redesigned | kimi-k3.1-pro |
| `04_dec_ddl_overview_bright_yellow.html` | dec_ddl_overview_bright_yellow | kimi-k3.1-pro |
| `05_dec_ddl_overview_marker_yellow.html` | dec_ddl_overview_marker_yellow | kimi-k3.1-pro |
| `06_dec_ddl_overview_air5023_updated.html` | dec_ddl_overview_air5023_updated | kimi-k3.1-pro |
| `07_dec_ddl_overview_air5023_report.html` | dec_ddl_overview_air5023_report | glm-5.3-flash |
| `08_dec_ddl_overview_csc5001_updated.html` | dec_ddl_overview_csc5001_updated | glm-5.3-flash |
| `09_dec_ddl_overview_dda_part3.html` | dec_ddl_overview_dda_part3 | glm-5.3-flash |
| `10_dec_ddl_overview_synced.html` | dec_ddl_overview_synced | glm-5.3-flash |
| `11_iep_offcampus_universiade.html` | iep_offcampus_universiade | glm-5.3-flash |
| `12_iep_campus_shuttle.html` | iep_campus_shuttle | glm-5.3-flash |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/schedule-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
