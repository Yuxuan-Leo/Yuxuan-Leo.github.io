# SFT 流程动图分镜 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`351af784-43e7-4913-8d4a-69bb4e8a5b57`
- 导出时间：2027-01-02 11:59（北京时间）
- 规模：3 轮提问、3 次回答、21 个交互图、7 个附件
- 使用过的模型：gemini-4-hydrogen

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
| `01_sft_full_pipeline.html` | sft_full_pipeline | gemini-4-hydrogen |
| `02_sft_tokens_and_masks.html` | sft_tokens_and_masks | gemini-4-hydrogen |
| `03_sft_transformer_layer.html` | sft_transformer_layer | gemini-4-hydrogen |
| `04_sft_causal_parallel.html` | sft_causal_parallel | gemini-4-hydrogen |
| `05_sft_teacher_forcing_shift.html` | sft_teacher_forcing_shift | gemini-4-hydrogen |
| `06_sft_loss_backprop.html` | sft_loss_backprop | gemini-4-hydrogen |
| `07_sft_train_infer_kvcache.html` | sft_train_infer_kvcache | gemini-4-hydrogen |
| `08_sft_vivid_causal_mask.html` | sft_vivid_causal_mask | gemini-4-hydrogen |
| `09_sft_vivid_teacher_forcing.html` | sft_vivid_teacher_forcing | gemini-4-hydrogen |
| `10_sft_vivid_loss_backward.html` | sft_vivid_loss_backward | gemini-4-hydrogen |
| `11_sft_vivid_train_vs_infer.html` | sft_vivid_train_vs_infer | gemini-4-hydrogen |
| `12_sft_vivid_pipeline.html` | sft_vivid_pipeline | gemini-4-hydrogen |
| `13_sft_vivid_transformer_journey.html` | sft_vivid_transformer_journey | gemini-4-hydrogen |
| `14_sft_vivid_tensor_masks.html` | sft_vivid_tensor_masks | gemini-4-hydrogen |
| `15_fig7_train_vs_infer_kvcache.html` | fig7_train_vs_infer_kvcache | gemini-4-hydrogen |
| `16_fig6_loss_to_update.html` | fig6_loss_to_update | gemini-4-hydrogen |
| `17_fig5_teacher_forcing_shift.html` | fig5_teacher_forcing_shift | gemini-4-hydrogen |
| `18_fig4_causal_mask_no_leak.html` | fig4_causal_mask_no_leak | gemini-4-hydrogen |
| `19_fig3_transformer_journey.html` | fig3_transformer_journey | gemini-4-hydrogen |
| `20_fig1_sft_full_pipeline.html` | fig1_sft_full_pipeline | gemini-4-hydrogen |
| `21_fig2_sample_to_tensor.html` | fig2_sample_to_tensor | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/sft-flow-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
