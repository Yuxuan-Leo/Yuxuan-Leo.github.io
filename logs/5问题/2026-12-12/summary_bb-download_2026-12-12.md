# bb 下载日志 · 2026-12-12

- 生成时间：2026-12-12T16:34:14+08:00
- 内容：`bb1`（刘宇轩 226040546）与 `bb2`（王梦然 226040596）两份 Blackboard 课程备份的附件清单、MD5 与线上复核记录
- 明细目录：[`bb-download/`](bb-download/) —— 每门课一个 markdown 文件，另有同步历史

## bb1 · 刘宇轩 / 226040546

5 门课，140 个附件，781.1 MB。汇总见 [`bb-download/bb1/README.md`](bb-download/bb1/README.md)，同步历史见 [`bb-download/bb1/CHANGELOG.md`](bb-download/bb1/CHANGELOG.md)。

| 课程 | 附件 | 归档大小 | 线上复核 |
| --- | ---: | ---: | --- |
| [AIR5023](bb-download/bb1/AIR5023.md) | 26 | 50.6 MB | 全部一致 |
| [AIR5058](bb-download/bb1/AIR5058.md) | 16 | 46.0 MB | 全部一致 |
| [CIE6004](bb-download/bb1/CIE6004.md) | 12 | 405.4 MB | 全部一致 |
| [CSC5001](bb-download/bb1/CSC5001.md) | 45 | 51.7 MB | 全部一致 |
| [DDA5001](bb-download/bb1/DDA5001.md) | 41 | 227.4 MB | 全部一致 |

## bb2 · 王梦然 / 226040596

8 门课，187 个附件，722.7 MB。汇总见 [`bb-download/bb2/README.md`](bb-download/bb2/README.md)，同步历史见 [`bb-download/bb2/CHANGELOG.md`](bb-download/bb2/CHANGELOG.md)。

| 课程 | 附件 | 归档大小 | 线上复核 |
| --- | ---: | ---: | --- |
| [AIR5011](bb-download/bb2/AIR5011.md) | 19 | 124.1 MB | 全部一致 |
| [AIR5059](bb-download/bb2/AIR5059.md) | 19 | 5.1 MB | 全部一致 |
| [AIR5212](bb-download/bb2/AIR5212.md) | 11 | 215.2 MB | 全部一致 |
| [CEC5000](bb-download/bb2/CEC5000.md) | 2 | 999.2 KB | 全部一致 |
| [CEC5010](bb-download/bb2/CEC5010.md) | 2 | 999.2 KB | 全部一致 |
| [CSC5001](bb-download/bb2/CSC5001.md) | 45 | 51.7 MB | 全部一致 |
| [CSC5051](bb-download/bb2/CSC5051.md) | 21 | 139.5 MB | 全部一致 |
| [DDA5001](bb-download/bb2/DDA5001.md) | 68 | 185.2 MB | 全部一致 |

## 方法

每次同步由 `bb.mjs` 先 crawl 课程内容树，再逐个附件比对：已在本地且 MD5 相同则跳过，否则下载；随后 `verify` 阶段从站上重新取一遍每个附件，与本地副本逐字节比对。本目录的两份数据分别来自 `results.json`（抓取清单）与 `verify_fetch.json`（复核结果）。

`meta_bb-download_2026-12-12.json` 是同一份数据的机器可读版本。
