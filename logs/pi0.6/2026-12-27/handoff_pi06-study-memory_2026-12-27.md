# 交接摘要：π*0.6（RECAP）学习记忆与后续解读规划

- **日期**：2026-12-27
- **项目**：`pi0.6` / 港中深 Capstone「多具身 Agent 个性化导航研究」
- **论文**：Physical Intelligence, *π*0.6: a VLA That Learns From Experience* (arXiv:2511.14759v2)
- **先读顺序**：`handoff_` → `summary_`（完整记忆与 5 处纠偏）→ `study_plan_`（5 模块跨模型 Prompt 包）

## 当前已读素材（全部交叉核对原论文）
1. 主笔记站：`pi-star-0.6.html`、`recap-judge-v.html` 及 3 个内嵌子动图（`pi06_i1_vs_i0.html`、`rk_formula_and_timeline_polished.html`、`pi06_coffee_vivid_fixed_flow.html`）
2. 团队全部 6 份 π0.6 会话存档（`chat-archive`）：
   - `yuxuan-liu/pi06-recap-chat`（18 轮）
   - `yuxuan-liu/pi06-anim-material-chat`（24 轮）
   - `wang-mengran/pi06-step4-chat`（18 轮）
   - `ruochen-zhao/latex-layout-chat`（27 轮）
   - `siyue-wang/pi06-flow-example-chat`（24 轮）
   - `peiyuan-fan/pi06-step2-chat`（40 轮）
3. 原论文全文 HTML：`arXiv:2511.14759v2`（正文 §I–§VII + 附录 §A-A–§A-F）

## 已掌握 vs 未读空白
- **已掌握**：摘要/引言、第 3 步分布式裁判 `V`（201 档均匀刻度 + 交叉熵）、第 4 步 `N=50` 优势对账与早停截断（`t+50>T => V_post=0`）、`A_t` 不是 Loss、`ℓ` vs `ℓ̂`、4B VLM 因果序列与 262K 词表双用途、KI 红叉正解、860M Flow Matching 小脑（AdaRMSNorm + 混合注意力 + 10 步欧拉 ODE）。
- **核心纠偏（必看）**：
  1. 红叉 `stop_gradient` 只挡住连续流匹配梯度，**不冻结 4B 大脑**（仍训 `ℓ̂` 和 FAST 离散动作 token `a^ℓ`）。
  2. CFG 是 **30% Dropout + 正条件减无条件**，不是减 `I=0`；默认部署 `β=1` 主要靠阈值 `ε_ℓ`。
  3. 预训练 `N=T`（1 次调 `V`），下游微调 `N=50`（2 次调 `V`）。
  4. 多轮迭代更新 `V` 和策略时**退回预训练底座重微调**，防漂移。
  5. 阈值 `ε_ℓ` 为分位数（预训练 30%、常规微调 40%、简单提速叠衣 10%）。
  6. `pi06-flow-example-chat` 曾将条件因式分解口误标为 Eq.(4)；原文 Eq.(4) 是 §V-B ELBO 下界，Eq.(6) 才是条件分解。
- **待其他模型解读的剩余空白（见 `study_plan_`）**：
  - Module A：§III + §IV-B + §A-E（KL 正则化改进保证、贝叶斯改写、真·CFG 推导）
  - Module B：§A-C（Flow Matching ELBO 对数似然下界 Eq.4, 6–9 推导）
  - Module C：§IV-C Alg.1 + §V-D + §A-F（三阶段流水线、人工救场定位、防漂移、动态门槛）
  - Module D：§II + §VI + §A-D（5 档消融、SPO+CoVLA 版 PPO vs AWR、多轮曲线、零救场 97%）
  - Module E：§VII（三大局限 + 迁移到个性化具身导航 Capstone）

## 备注
- 压缩对话文件 `session_pi06-study-memory_2026-12-27.md.zstd` 仅包含本轮会话的公开问答摘要，已移除内部系统提示、工具轨迹与本地敏感路径。
