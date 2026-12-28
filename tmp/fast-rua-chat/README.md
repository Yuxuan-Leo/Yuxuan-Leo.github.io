# Fast-RUA · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`56ab93ec-a9a0-4211-8109-3a55570ecd32`
- 导出时间：2026-12-28 10:51（北京时间）
- 规模：14 轮提问、10 次回答、77 个交互图、17 个附件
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
| `01_fast_rua_fig1_overview.html` | fast_rua_fig1_overview | gemini-4-hydrogen |
| `02_fast_rua_fig2_io.html` | fast_rua_fig2_io | gemini-4-hydrogen |
| `03_fast_rua_fig3_pipeline.html` | fast_rua_fig3_pipeline | gemini-4-hydrogen |
| `04_fast_rua_fig4_performance.html` | fast_rua_fig4_performance | gemini-4-hydrogen |
| `05_fast_rua_fig5_rl_efficiency.html` | fast_rua_fig5_rl_efficiency | gemini-4-hydrogen |
| `06_fast_rua_fig6_real_robot.html` | fast_rua_fig6_real_robot | gemini-4-hydrogen |
| `07_fast_rua_fig5_charts.html` | fast_rua_fig5_charts | gemini-4-hydrogen |
| `08_fast_rua_fig1_charts.html` | fast_rua_fig1_charts | gemini-4-hydrogen |
| `09_fast_rua_fig2_faithful.html` | fast_rua_fig2_faithful | gemini-4-hydrogen |
| `10_fast_rua_fig4_charts.html` | fast_rua_fig4_charts | gemini-4-hydrogen |
| `11_fast_rua_fig1_top_faithful.html` | fast_rua_fig1_top_faithful | gemini-4-hydrogen |
| `12_fast_rua_fig3_faithful.html` | fast_rua_fig3_faithful | gemini-4-hydrogen |
| `13_fast_rua_fig6_faithful.html` | fast_rua_fig6_faithful | gemini-4-hydrogen |
| `14_fast_rua_fig3_3d.html` | fast_rua_fig3_3d | gemini-4-hydrogen |
| `15_fast_rua_fig1_3d.html` | fast_rua_fig1_3d | gemini-4-hydrogen |
| `16_fast_rua_fig6_3d.html` | fast_rua_fig6_3d | gemini-4-hydrogen |
| `17_fast_rua_fig5_paper.html` | fast_rua_fig5_paper | gemini-4-hydrogen |
| `18_fast_rua_fig4_paper.html` | fast_rua_fig4_paper | gemini-4-hydrogen |
| `19_fast_rua_fig2_paper.html` | fast_rua_fig2_paper | gemini-4-hydrogen |
| `20_fast_rua_fig3_full.html` | fast_rua_fig3_full | gemini-4-hydrogen |
| `21_fast_rua_fig2_full.html` | fast_rua_fig2_full | gemini-4-hydrogen |
| `22_fast_rua_fig1_full.html` | fast_rua_fig1_full | gemini-4-hydrogen |
| `23_fast_rua_fig4_fig5_academic.html` | fast_rua_fig4_fig5_academic | gemini-4-hydrogen |
| `24_fast_rua_fig6_full.html` | fast_rua_fig6_full | gemini-4-hydrogen |
| `25_fast_rua_fig2_live.html` | fast_rua_fig2_live | gemini-4-hydrogen |
| `26_fast_rua_fig3_live.html` | fast_rua_fig3_live | gemini-4-hydrogen |
| `27_fast_rua_fig1_live.html` | fast_rua_fig1_live | gemini-4-hydrogen |
| `28_fast_rua_fig6_live.html` | fast_rua_fig6_live | gemini-4-hydrogen |
| `29_fast_rua_fig4_5_charts.html` | fast_rua_fig4_5_charts | gemini-4-hydrogen |
| `30_fast_rua_fig3_v3.html` | fast_rua_fig3_v3 | gemini-4-hydrogen |
| `31_fast_rua_fig4_5_v3.html` | fast_rua_fig4_5_v3 | gemini-4-hydrogen |
| `32_fast_rua_fig6_v3.html` | fast_rua_fig6_v3 | gemini-4-hydrogen |
| `33_fast_rua_fig1_v3.html` | fast_rua_fig1_v3 | gemini-4-hydrogen |
| `34_fast_rua_fig3_layout.html` | fast_rua_fig3_layout | gemini-4-hydrogen |
| `35_fast_rua_fig6_layout.html` | fast_rua_fig6_layout | gemini-4-hydrogen |
| `36_fast_rua_fig2_layout.html` | fast_rua_fig2_layout | gemini-4-hydrogen |
| `37_fast_rua_fig1_layout.html` | fast_rua_fig1_layout | gemini-4-hydrogen |
| `38_fast_rua_best_fig2.html` | fast_rua_best_fig2 | gemini-4-hydrogen |
| `39_fast_rua_best_fig3.html` | fast_rua_best_fig3 | gemini-4-hydrogen |
| `40_fast_rua_best_fig1.html` | fast_rua_best_fig1 | gemini-4-hydrogen |
| `41_fast_rua_best_fig4.html` | fast_rua_best_fig4 | gemini-4-hydrogen |
| `42_fast_rua_best_fig5.html` | fast_rua_best_fig5 | gemini-4-hydrogen |
| `43_fast_rua_best_fig6.html` | fast_rua_best_fig6 | gemini-4-hydrogen |
| `44_fig2_fast_rua_io.html` | fig2_fast_rua_io | gemini-4-hydrogen |
| `45_fig6_fast_rua_real_robot.html` | fig6_fast_rua_real_robot | gemini-4-hydrogen |
| `46_fig5_fast_rua_rl_efficiency.html` | fig5_fast_rua_rl_efficiency | gemini-4-hydrogen |
| `47_fig4_fast_rua_performance.html` | fig4_fast_rua_performance | gemini-4-hydrogen |
| `48_fig1_fast_rua_overview.html` | fig1_fast_rua_overview | gemini-4-hydrogen |
| `49_fig3_fast_rua_pipeline.html` | fig3_fast_rua_pipeline | gemini-4-hydrogen |
| `50_fig6_interactive_anim.html` | fig6_interactive_anim | gemini-4-hydrogen |
| `51_fig6_static_polished.html` | fig6_static_polished | gemini-4-hydrogen |
| `52_fig3_polished.html` | fig3_polished | gemini-4-hydrogen |
| `53_fig4_polished.html` | fig4_polished | gemini-4-hydrogen |
| `54_fig2_polished.html` | fig2_polished | gemini-4-hydrogen |
| `55_fig5_polished.html` | fig5_polished | gemini-4-hydrogen |
| `56_fig1_polished.html` | fig1_polished | gemini-4-hydrogen |
| `57_fast_rua_f2_final.html` | fast_rua_f2_final | gemini-4-hydrogen |
| `58_fast_rua_f6_anim_final.html` | fast_rua_f6_anim_final | gemini-4-hydrogen |
| `59_fast_rua_f3_final.html` | fast_rua_f3_final | gemini-4-hydrogen |
| `60_fast_rua_f5_final.html` | fast_rua_f5_final | gemini-4-hydrogen |
| `61_fast_rua_f4_final.html` | fast_rua_f4_final | gemini-4-hydrogen |
| `62_fast_rua_f6_final.html` | fast_rua_f6_final | gemini-4-hydrogen |
| `63_fast_rua_f1_final.html` | fast_rua_f1_final | gemini-4-hydrogen |
| `64_fast_rua_f2_v4.html` | fast_rua_f2_v4 | gemini-4-hydrogen |
| `65_fast_rua_f6_anim_v4.html` | fast_rua_f6_anim_v4 | gemini-4-hydrogen |
| `66_fast_rua_f1_v4.html` | fast_rua_f1_v4 | gemini-4-hydrogen |
| `67_fast_rua_f5_v4.html` | fast_rua_f5_v4 | gemini-4-hydrogen |
| `68_fast_rua_f4_v4.html` | fast_rua_f4_v4 | gemini-4-hydrogen |
| `69_fast_rua_f3_v4.html` | fast_rua_f3_v4 | gemini-4-hydrogen |
| `70_fast_rua_f6_v4.html` | fast_rua_f6_v4 | gemini-4-hydrogen |
| `71_fast_rua_f4_ordered.html` | fast_rua_f4_ordered | gemini-4-hydrogen |
| `72_fast_rua_f2_ordered.html` | fast_rua_f2_ordered | gemini-4-hydrogen |
| `73_fast_rua_f6_anim_ordered.html` | fast_rua_f6_anim_ordered | gemini-4-hydrogen |
| `74_fast_rua_f5_ordered.html` | fast_rua_f5_ordered | gemini-4-hydrogen |
| `75_fast_rua_f6_ordered.html` | fast_rua_f6_ordered | gemini-4-hydrogen |
| `76_fast_rua_f3_ordered.html` | fast_rua_f3_ordered | gemini-4-hydrogen |
| `77_fast_rua_f1_ordered.html` | fast_rua_f1_ordered | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/fast-rua-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
