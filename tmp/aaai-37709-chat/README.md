# AAAI论文37709解读 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`03520678-1386-472b-88ca-f70909fee267`
- 导出时间：2026-12-27 13:09（北京时间）
- 规模：23 轮提问、23 次回答、23 个交互图、9 个附件
- 使用过的模型：kimi-k3.1-pro、gemini-4-hydrogen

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
| `01_groundingagent_pipeline.html` | groundingagent_pipeline | kimi-k3.1-pro |
| `02_groundingagent_pipeline_2.html` | groundingagent_pipeline | kimi-k3.1-pro |
| `03_visual_grounding_match.html` | visual_grounding_match | kimi-k3.1-pro |
| `04_visual_grounding_match_3d.html` | visual_grounding_match_3d | kimi-k3.1-pro |
| `05_figure1_groundingagent_cn.html` | figure1_groundingagent_cn | kimi-k3.1-pro |
| `06_visual_grounding_match_combined.html` | visual_grounding_match_combined | kimi-k3.1-pro |
| `07_figure2_framework_cn.html` | figure2_framework_cn | gemini-4-hydrogen |
| `08_table3_llm_ablation_chart.html` | table3_llm_ablation_chart | gemini-4-hydrogen |
| `09_table2_bottleneck_chart.html` | table2_bottleneck_chart | gemini-4-hydrogen |
| `10_table1_zeroshot_comparison_chart.html` | table1_zeroshot_comparison_chart | gemini-4-hydrogen |
| `11_table1_zeroshot_comparison_chart_2.html` | table1_zeroshot_comparison_chart | gemini-4-hydrogen |
| `12_figure4_failure_cases_cn.html` | figure4_failure_cases_cn | gemini-4-hydrogen |
| `13_table1_zeroshot_comparison_chart_3.html` | table1_zeroshot_comparison_chart | gemini-4-hydrogen |
| `14_table1_zeroshot_comparison_chart_4.html` | table1_zeroshot_comparison_chart | gemini-4-hydrogen |
| `15_stage_accuracy_funnel_svg.html` | stage_accuracy_funnel_svg | gemini-4-hydrogen |
| `16_figure2_framework_interactive.html` | figure2_framework_interactive | gemini-4-hydrogen |
| `17_figure2_academic_panorama_cn.html` | figure2_academic_panorama_cn | gemini-4-hydrogen |
| `18_groundingagent_3d_linked_demo.html` | groundingagent_3d_linked_demo | gemini-4-hydrogen |
| `19_groundingagent_3d_linked_v2.html` | groundingagent_3d_linked_v2 | gemini-4-hydrogen |
| `20_groundingagent_3d_detailed_v3.html` | groundingagent_3d_detailed_v3 | gemini-4-hydrogen |
| `21_groundingagent_3d_examples_v4.html` | groundingagent_3d_examples_v4 | gemini-4-hydrogen |
| `22_groundingagent_3d_balanced_v5.html` | groundingagent_3d_balanced_v5 | gemini-4-hydrogen |
| `23_groundingagent_3d_annotated_v6.html` | groundingagent_3d_annotated_v6 | kimi-k3.1-pro |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/aaai-37709-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
