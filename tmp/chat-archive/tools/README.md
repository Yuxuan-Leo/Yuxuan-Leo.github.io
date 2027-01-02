# 会话存档工具

## 用户 id 与显示名对照（公开信息）

| 侧栏显示名 | `user-id` | 平台姓名 | 平台侧栏（2027-01-02） | 存档会话数 |
|---|---|---|---|---|
| Yuxuan Liu | `yuxuan-liu` | Yuxuan Liu | 10 | 14 |
| Meng | `wang-mengran` | Mengran Wang（王梦然） | 10 | 10 |
| Fan | `peiyuan-fan` | Peiyuan Fan | 9 | 9 |
| Zhang | `ruochen-zhao` | Ruochen Zhao（zhaoruochen） | 2 | 4 |
| Wang | `siyue-wang` | Siyue Wang | 0 | 6 |

> 2027-01-02 18:50 平台侧栏返回上述会话（Yuxuan Liu 10 条、Meng 10 条、Fan 9 条、Zhang 2 条、Wang 0 条；侧栏只显示部分最近的会话；Wang 的侧栏当前为空但其用量仍在产生）。此前已归档但平台侧栏不再显示的会话仍保留在存档里；目前存档共 43 条。
> 账号的学号与密码不在此公开仓库中记录。

## 时间戳约定（供后续读取/更新记录）

所有时间都是北京时间（UTC+8），机器可读格式为 ISO 8601（`2026-12-25T09:32:12+08:00`），
`conversation.md` 里用 `YYYY-MM-DD HH:MM:SS`。新增会话或更新会话时用下面的脚本重跑即可自动带上：

| 位置 | 字段 | 含义 |
|---|---|---|
| `data/index.json` → `users[].conversations[]` | `started_at` / `updated_at` | 该会话第一条提问时间 / 最新一条消息时间 |
| `<会话目录>/index.json` | `started_at` / `updated_at` | 同上（ISO 8601） |
| `<会话目录>/index.json` | `rounds[]` | 每轮提问 + 每条回答的时间戳与模型 |
| `<会话目录>/conversation.md` | `## 第 N 轮 · 提问 · <时间>` / `### 回答 · <模型> · <开始> → <结束>` | 每条记录的完整时间 |
| `assets/app.js` 页面 | 轮次头与回答头 | 精确到分钟，带日期与年份 |

判断「哪些记录是新增的」：对比 `data/index.json` 里各会话的 `updated_at`，再看该会话
`index.json` 的 `rounds[]` 中比上次更新的时间晚的轮次；或直接比较 `conversation.md`
里每轮的完整时间戳。

## 导入 / 更新一条会话

```powershell
# 1) 导出（历史 JSON 可用平台接口 getHistoryItem 获取；--state 为 playwright 登录状态，仅下载缺失图片时需要）
python -X utf8 tools/export_conv.py --hist <history.json> --out ..\<会话目录> --state <state.json>

# 2) 生成该会话索引与总索引
python -X utf8 tools/make_index.py --user-id <用户id> --user-name <用户名> --conv-id <会话id> --archive-dir . --path tmp/<会话目录> ..\<会话目录>
```
