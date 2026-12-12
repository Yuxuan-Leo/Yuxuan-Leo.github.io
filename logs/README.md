# 会话日志目录

约定：`logs/<项目名>/<日期>/`，每个项目一个文件夹，互不覆盖。

- `5问题/2026-12-12/`：DSH 会话原始日志（zstd）+ handoff.md + 可读摘要

读取原始日志：
```bash
zstd -d session-2026-12-12.v4.jsonl.zstd -o session.jsonl
```
