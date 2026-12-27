# 会话日志目录

约定：`logs/<项目>/<日期>/`，每个项目一个文件夹。

## 命名规则
`<类型>_<项目slug>_<日期>.<扩展名>`

- `handoff_`  交接摘要（先读这个）
- `summary_`  可读版摘要
- `session_`  原始会话日志（zstd）
- `meta_`     元信息（项目、主题、文件名对照）

## 已归档
- `5问题/连接github/2026-12-12/` · slug `5wenti-site-lecture-notes`
  · Yuxuan-Leo.github.io 主页 + leetcode 实验页（含 CNN / 检测 / PCA / RL）
  · 原始日志 12.9 MB

- `5问题/BB课件下载/` · bb1 + bb2 的 Blackboard 课件下载日志
  · 附件清单（含 MD5 与线上复核），逐课 markdown + 同步历史；bb2 为王梦然账号，仅下载查看


- `pi0.6/2026-12-27/` · slug `pi06-study-memory`
  · π*0.6（RECAP）学习记忆档案、6 份团队存档核对纠偏与 5 模块跨模型解读 Prompt 包（含脱敏会话摘要 zstd）
  · 详见 [handoff_pi06-study-memory_2026-12-27.md](pi0.6/2026-12-27/handoff_pi06-study-memory_2026-12-27.md)

解压：
```bash
zstd -d session_5wenti-site-lecture-notes_2026-12-12.v4.jsonl.zstd -o session.jsonl
```
