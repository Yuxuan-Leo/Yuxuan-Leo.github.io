# 为什么 PPO 用 2048 步 · 对话记录

香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。

- 对话 ID：`2f764aa1-0dc6-43f2-b531-31445ccc6c50`
- 导出时间：2026-12-31 10:33（北京时间）
- 规模：14 轮提问、16 次回答、14 个交互图、10 个附件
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
| `01_ppo_1_vs_2048.html` | ppo_1_vs_2048 | gemini-4-hydrogen |
| `02_ppo_rollout_minibatch_flow.html` | ppo_rollout_minibatch_flow | gemini-4-hydrogen |
| `03_ppo_rollout_step_by_step_movie.html` | ppo_rollout_step_by_step_movie | kimi-k3.1-pro |
| `04_ppo_real_2048_rollout_animation.html` | ppo_real_2048_rollout_animation | kimi-k3.1-pro |
| `05_ppo_complete_flow_with_2048.html` | ppo_complete_flow_with_2048 | kimi-k3.1-pro |
| `06_ppo_living_sample_factory_2048.html` | ppo_living_sample_factory_2048 | kimi-k3.1-pro |
| `07_trajectory_return_r_tau_example.html` | trajectory_return_r_tau_example | kimi-k3.1-pro |
| `08_beautiful_trajectory_return_film.html` | beautiful_trajectory_return_film | kimi-k3.1-pro |
| `09_r_tau_vs_g0_vs_gt.html` | r_tau_vs_g0_vs_gt | gemini-4-hydrogen |
| `10_why_expectation_over_trajectories.html` | why_expectation_over_trajectories | gemini-4-hydrogen |
| `11_q_value_bellman_derivation.html` | q_value_bellman_derivation | gemini-4-hydrogen |
| `12_reward_model_pairwise_loss_anim.html` | reward_model_pairwise_loss_anim | gemini-4-hydrogen |
| `13_reward_model_vivid_latex_anim.html` | reward_model_vivid_latex_anim | gemini-4-hydrogen |
| `14_reward_model_clean_latex_anim.html` | reward_model_clean_latex_anim | gemini-4-hydrogen |

## 查看方式

- 在浏览器里直接打开 `widgets/*.html`。
- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：
  `https://yuxuan-leo.github.io/tmp/ppo-2048-chat/widgets/<文件名>`

## 说明

- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。
- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。
