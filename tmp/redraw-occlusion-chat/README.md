# 重绘去遮挡并解释sim与ref ann · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`a2b51dc9-844f-4aa4-928e-6279b2c200ed`
- 导出时间：2027-01-02 18:47（北京时间）
- 规模：33 轮提问、34 次回答、26 个交互图、21 个附件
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
| `01_alpacafarm_style_preference_effects.html` | alpacafarm_style_preference_effects | gemini-4-hydrogen |
| `02_alpacafarm_style_preference_zh_annotated.html` | alpacafarm_style_preference_zh_annotated | gemini-4-hydrogen |
| `03_alpacafarm_style_preference_html_render.html` | alpacafarm_style_preference_html_render | gemini-4-hydrogen |
| `04_cs336_references_factuality_slide_zh.html` | cs336_references_factuality_slide_zh | gemini-4-hydrogen |
| `05_cs336_knowledge_extraction_alignment_zh.html` | cs336_knowledge_extraction_alignment_zh | gemini-4-hydrogen |
| `06_takeaways_knowledge_extraction_alignment_zh.html` | takeaways_knowledge_extraction_alignment_zh | gemini-4-hydrogen |
| `07_cs336_safety_misinformation_scams_zh.html` | cs336_safety_misinformation_scams_zh | gemini-4-hydrogen |
| `08_cs336_safety_tuning_little_data_zh.html` | cs336_safety_tuning_little_data_zh | gemini-4-hydrogen |
| `09_cs336_safety_sft_wild_llama3_zh.html` | cs336_safety_sft_wild_llama3_zh | gemini-4-hydrogen |
| `10_cs336_tulu3_pipeline_safety_zh.html` | cs336_tulu3_pipeline_safety_zh | gemini-4-hydrogen |
| `11_cs336_tulu3_pipeline_safety_zh_v2.html` | cs336_tulu3_pipeline_safety_zh_v2 | gemini-4-hydrogen |
| `12_cs336_main_safety_approach_wildchat_zh.html` | cs336_main_safety_approach_wildchat_zh | gemini-4-hydrogen |
| `13_cs336_how_to_fine_tune_zh.html` | cs336_how_to_fine_tune_zh | gemini-4-hydrogen |
| `14_cs336_turning_it_into_pretraining_zh.html` | cs336_turning_it_into_pretraining_zh | gemini-4-hydrogen |
| `15_cs336_midtraining_two_phase_zh.html` | cs336_midtraining_two_phase_zh | gemini-4-hydrogen |
| `16_cs336_sft_pipeline_overview.html` | cs336_sft_pipeline_overview | gemini-4-hydrogen |
| `17_cs336_rlhf_second_part_zh.html` | cs336_rlhf_second_part_zh | gemini-4-hydrogen |
| `18_cs336_from_imitation_to_optimization_zh.html` | cs336_from_imitation_to_optimization_zh | gemini-4-hydrogen |
| `19_cs336_why_optimize_gv_gap_zh.html` | cs336_why_optimize_gv_gap_zh | gemini-4-hydrogen |
| `20_cs336_why_optimize_gv_gap_zh_v2.html` | cs336_why_optimize_gv_gap_zh_v2 | gemini-4-hydrogen |
| `21_distribution_collapse_sft_vs_rlhf.html` | distribution_collapse_sft_vs_rlhf | gemini-4-hydrogen |
| `22_cs336_rlhf_overview_zh.html` | cs336_rlhf_overview_zh | gemini-4-hydrogen |
| `23_rlhf_pairwise_workflow_animation.html` | rlhf_pairwise_workflow_animation | gemini-4-hydrogen |
| `24_rlhf_fused_vivid_animation.html` | rlhf_fused_vivid_animation | gemini-4-hydrogen |
| `25_rlhf_static_frames_stepper.html` | rlhf_static_frames_stepper | glm-5.3-flash |
| `26_rlhf_frames_stepper_latex.html` | rlhf_frames_stepper_latex | glm-5.3-flash |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/redraw-occlusion-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
