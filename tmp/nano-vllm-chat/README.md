# nana-vllm代码流程与功能解读 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`6db2757d-f26c-438c-a194-7619af8f720b`
- 导出时间：2026-12-27 08:00（北京时间）
- 规模：42 轮提问、40 次回答、28 个交互图、2 个附件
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
| `01_nano_vllm_end_to_end_architecture.html` | nano_vllm_end_to_end_architecture | kimi-k3.1-pro |
| `02_nano_vllm_main_loop_redrawn.html` | nano_vllm_main_loop_redrawn | kimi-k3.1-pro |
| `03_nano_vllm_prefill_decode_redrawn.html` | nano_vllm_prefill_decode_redrawn | kimi-k3.1-pro |
| `04_nano_vllm_scheduler_timeline.html` | nano_vllm_scheduler_timeline | kimi-k3.1-pro |
| `05_nano_vllm_paged_kv_mapping.html` | nano_vllm_paged_kv_mapping | kimi-k3.1-pro |
| `06_nano_vllm_prefix_cache_sharing.html` | nano_vllm_prefix_cache_sharing | kimi-k3.1-pro |
| `07_nano_vllm_prefill_token_packing.html` | nano_vllm_prefill_token_packing | kimi-k3.1-pro |
| `08_nano_vllm_qwen3_forward_path.html` | nano_vllm_qwen3_forward_path | kimi-k3.1-pro |
| `09_nano_vllm_tensor_parallel_flow.html` | nano_vllm_tensor_parallel_flow | kimi-k3.1-pro |
| `10_nano_vllm_cuda_graph_replay.html` | nano_vllm_cuda_graph_replay | kimi-k3.1-pro |
| `11_generate_samples_rollout_animation.html` | generate_samples_rollout_animation | kimi-k3.1-pro |
| `12_generate_samples_input_flow.html` | generate_samples_input_flow | kimi-k3.1-pro |
| `13_all_prompts_sum_list_debug.html` | all_prompts_sum_list_debug | kimi-k3.1-pro |
| `14_all_prompts_two_stage_animation.html` | all_prompts_two_stage_animation | kimi-k3.1-pro |
| `15_generate_microbatch_line_by_line.html` | generate_microbatch_line_by_line | kimi-k3.1-pro |
| `16_actor_tokenizer_padding_animation.html` | actor_tokenizer_padding_animation | kimi-k3.1-pro |
| `17_samples_input_output_diagram.html` | samples_input_output_diagram | kimi-k3.1-pro |
| `18_generate_experiences_overview.html` | generate_experiences_overview | kimi-k3.1-pro |
| `19_generate_experiences_simplified_flow.html` | generate_experiences_simplified_flow | kimi-k3.1-pro |
| `20_generate_samples_simplified_flow.html` | generate_samples_simplified_flow | kimi-k3.1-pro |
| `21_experience_input_output_contract.html` | experience_input_output_contract | kimi-k3.1-pro |
| `22_generate_experiences_line_by_line.html` | generate_experiences_line_by_line | kimi-k3.1-pro |
| `23_generate_experiences_line_by_line_fixed.html` | generate_experiences_line_by_line_fixed | kimi-k3.1-pro |
| `24_gae_backward_recursion_animation.html` | gae_backward_recursion_animation | kimi-k3.1-pro |
| `25_gae_visual_recursion_restored.html` | gae_visual_recursion_restored | kimi-k3.1-pro |
| `26_gae_plain_example_diagram.html` | gae_plain_example_diagram | gemini-4-hydrogen |
| `27_gae_plain_intermediate_process.html` | gae_plain_intermediate_process | gemini-4-hydrogen |
| `28_gae_simple_integer_flow.html` | gae_simple_integer_flow | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/nano-vllm-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
