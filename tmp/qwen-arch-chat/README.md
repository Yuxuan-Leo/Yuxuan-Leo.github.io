# Qwen 模型架构图绘制 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`b2a7a1a2-13be-4953-ba46-49e13292e3ba`
- 导出时间：2026-12-27 07:53（北京时间）
- 规模：13 轮提问、4 次回答、12 个交互图、6 个附件
- 使用过的模型：kimi-k3.1-pro、glm-5.3-flash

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
| `01_qwen38_overall_architecture.html` | qwen38_overall_architecture | kimi-k3.1-pro |
| `02_qwen38_gated_deltanet_detail.html` | qwen38_gated_deltanet_detail | kimi-k3.1-pro |
| `03_qwen38_full_network_topology.html` | qwen38_full_network_topology | kimi-k3.1-pro |
| `04_qwen38_deltanet_computation_graph.html` | qwen38_deltanet_computation_graph | kimi-k3.1-pro |
| `05_qwen38_attention_matrix_blueprint.html` | qwen38_attention_matrix_blueprint | kimi-k3.1-pro |
| `06_qwen38_deltanet_matrix_chunk_blueprint.html` | qwen38_deltanet_matrix_chunk_blueprint | kimi-k3.1-pro |
| `07_qwen38_concrete_shape_walkthrough.html` | qwen38_concrete_shape_walkthrough | kimi-k3.1-pro |
| `08_qwen38_zero_to_one_interactive_deck.html` | qwen38_zero_to_one_interactive_deck | kimi-k3.1-pro |
| `09_qwen38_complete_visual_anatomy.html` | qwen38_complete_visual_anatomy | kimi-k3.1-pro |
| `10_qwen38_zero_to_one_interactive_deck_v2.html` | qwen38_zero_to_one_interactive_deck_v2 | kimi-k3.1-pro |
| `11_qwen38_polished_visual_math.html` | qwen38_polished_visual_math | kimi-k3.1-pro |
| `12_qwen38_intuitive_latex_processes.html` | qwen38_intuitive_latex_processes | kimi-k3.1-pro |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/qwen-arch-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
