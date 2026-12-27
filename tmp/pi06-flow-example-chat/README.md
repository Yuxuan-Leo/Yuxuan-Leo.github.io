# 细化 pi0.6 流程举例 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`7f8491df-a74c-46de-a2d5-4c86e68b3b68`
- 导出时间：2026-12-27 12:58（北京时间）
- 规模：24 轮提问、25 次回答、20 个交互图、17 个附件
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
| `01_pi06_step5_concrete_flow.html` | pi06_step5_concrete_flow | gemini-4-hydrogen |
| `02_pi06_ki_architecture_sequence.html` | pi06_ki_architecture_sequence | gemini-4-hydrogen |
| `03_pi06_step5_illustrated_latex.html` | pi06_step5_illustrated_latex | gemini-4-hydrogen |
| `04_pi06_step5_master_embedded_diagram.html` | pi06_step5_master_embedded_diagram | gemini-4-hydrogen |
| `05_pi06_step5_clean_master_diagram.html` | pi06_step5_clean_master_diagram | gemini-4-hydrogen |
| `06_pi06_step5_master_v2.html` | pi06_step5_master_v2 | gemini-4-hydrogen |
| `07_pi06_step5_fullwidth_rows.html` | pi06_step5_fullwidth_rows | gemini-4-hydrogen |
| `08_pi06_step5_rich_illustrated.html` | pi06_step5_rich_illustrated | gemini-4-hydrogen |
| `09_pi06_step2_brain_vlm_animated.html` | pi06_step2_brain_vlm_animated | gemini-4-hydrogen |
| `10_pi06_step2_io_handoff_v2.html` | pi06_step2_io_handoff_v2 | gemini-4-hydrogen |
| `11_pi06_step2_io_handoff_latex_polish.html` | pi06_step2_io_handoff_latex_polish | glm-5.3-flash |
| `12_pi06_ell_vs_lhat_embedded.html` | pi06_ell_vs_lhat_embedded | glm-5.3-flash |
| `13_pi06_step5_complete_with_ell_detail.html` | pi06_step5_complete_with_ell_detail | gemini-4-hydrogen |
| `14_pi06_step5_master_refined.html` | pi06_step5_master_refined | gemini-4-hydrogen |
| `15_pi06_step5_master_refined_v2.html` | pi06_step5_master_refined_v2 | glm-5.3-flash |
| `16_pi06_step5_master_refined_v3.html` | pi06_step5_master_refined_v3 | glm-5.3-flash |
| `17_pi06_step2b_neural_forward_detail.html` | pi06_step2b_neural_forward_detail | gemini-4-hydrogen |
| `18_pi06_step2b_outputs_flow_fixed.html` | pi06_step2b_outputs_flow_fixed | glm-5.3-flash |
| `19_pi06_vocab_usage_explained.html` | pi06_vocab_usage_explained | glm-5.3-flash |
| `20_pi06_vocab_real_example.html` | pi06_vocab_real_example | glm-5.3-flash |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/pi06-flow-example-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
