# -*- coding: utf-8 -*-
"""Export an ai.cuhk.edu.cn conversation JSON into a site tmp folder."""
import json, hashlib, os, io, sys, datetime, re, argparse, urllib.request

sys.stdout.reconfigure(encoding='utf-8')
TZ = datetime.timezone(datetime.timedelta(hours=8))
TOOLS = os.path.dirname(os.path.abspath(__file__))
TMPL_SRC = os.path.normpath(os.path.join(TOOLS, '..', '..', 'pi06-recap-chat', 'widgets', '01_pi06_recap_interactive_steps.html'))
STATE = None

ap = argparse.ArgumentParser()
ap.add_argument('--hist', required=True)
ap.add_argument('--out', required=True)
ap.add_argument('--state', default=STATE)
a = ap.parse_args()

hist_text = io.open(a.hist, encoding='utf-8').read()
hist = json.loads(hist_text)
msgs = hist['messages']
OUT = a.out
os.makedirs(os.path.join(OUT, 'widgets'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'attachments'), exist_ok=True)
io.open(os.path.join(OUT, 'history.json'), 'w', encoding='utf-8', newline='\n').write(hist_text)

src = io.open(TMPL_SRC, encoding='utf-8').read()
head_tmpl = src[:src.index('<body>')]

def make_widget_html(title, code):
    head = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % (title or 'widget').replace('&','&amp;').replace('<','&lt;'), head_tmpl, count=1)
    return head + '<body>\n' + code.rstrip('\n') + '\n</body>\n</html>\n'

manifest = []
widxs = {}
widget_by_call = {}
for msg in msgs:
    if msg.get('role') != 'approach':
        continue
    for it in msg.get('items') or []:
        if it.get('type') == 'tool' and it.get('tool_name') == 'show_widget':
            try:
                a2 = json.loads(it['arg_str'])
            except Exception:
                a2 = {}
            title = (a2.get('title') or 'widget').strip() or 'widget'
            code = a2.get('widget_code') or ''
            widxs[title] = widxs.get(title, 0) + 1
            n = len(manifest) + 1
            safe = re.sub(r'[^A-Za-z0-9_.-]', '_', title)
            fname = '%02d_%s.html' % (n, safe)
            if widxs[title] > 1:
                fname = '%02d_%s_%d.html' % (n, safe, widxs[title])
            io.open(os.path.join(OUT, 'widgets', fname), 'w', encoding='utf-8', newline='\n').write(make_widget_html(title, code))
            entry = {
                'file': fname, 'title': title, 'call_id': it.get('call_id'),
                'self_idx': msg.get('self_idx'), 'parent_idx': msg.get('parent_idx'),
                'model': msg.get('approach_id'), 'created_at': msg.get('created_at'),
                'code_bytes': len(code.encode('utf-8')),
                'sha1': hashlib.sha1(code.encode('utf-8')).hexdigest(),
                'duplicate_calls': [],
            }
            manifest.append(entry)
            widget_by_call[it.get('call_id')] = entry

io.open(os.path.join(OUT, 'widgets', 'manifest.json'), 'w', encoding='utf-8', newline='\n').write(
    json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')

ck = None
if a.state:
    st = json.load(open(a.state, encoding='utf-8'))
    ck = [c for c in st['cookies'] if c['domain'] == 'ai.cuhk.edu.cn'][0]['value']
image_files = {}
for msg in msgs:
    if msg.get('role') != 'user':
        continue
    idx = msg.get('self_idx', 0)
    for k, iid in enumerate(msg.get('image_ids') or []):
        name = 'msg%02d_%d_%s.png' % (idx, k + 1, iid[:8])
        url = 'https://ai.cuhk.edu.cn/chat-service/getMedia/' + iid
        dest = os.path.join(OUT, 'attachments', name)
        if not os.path.exists(dest):
            if not ck:
                raise SystemExit('缺少图片 %s，需要 --state 登录状态才能下载' % name)
            req = urllib.request.Request(url, headers={'Cookie': 'gfsessionid=' + (ck or '')})
            data = urllib.request.urlopen(req, timeout=60).read()
            io.open(dest, 'wb').write(data)
            print('image', name, len(data))
        image_files[iid] = 'attachments/' + name

file_files = {}
for msg in msgs:
    if msg.get('role') != 'user':
        continue
    for f in msg.get('file_ids') or []:
        fid = f.get('id')
        fn = f.get('filename') or 'file'
        if not fid or fid in file_files:
            continue
        dest = os.path.join(OUT, 'attachments', fn)
        if not os.path.exists(dest):
            try:
                req = urllib.request.Request('https://ai.cuhk.edu.cn/chat-service/getMedia/' + fid,
                                             headers={'Cookie': 'gfsessionid=' + ck})
                data = urllib.request.urlopen(req, timeout=60).read()
                io.open(dest, 'wb').write(data)
                print('file', fn, len(data))
            except Exception as e:
                note = 'note_%s.html' % fid[:8]
                esc = fn.replace('&', '&amp;').replace('<', '&lt;')
                io.open(os.path.join(OUT, 'attachments', note), 'w', encoding='utf-8', newline='\n').write(
                    '<!doctype html><html lang="zh"><meta charset="utf-8"><title>%s</title>'
                    '<body style="font:15px/1.6 system-ui;padding:24px"><p>平台附件：%s</p>'
                    '<p>平台未提供可下载的原文件（导出于存档时），仅保留文件名与对话中的引用。</p></body></html>'
                    % (esc, esc))
                print('file note', fn, e)
                file_files[fid] = 'attachments/' + note
                continue
        file_files[fid] = 'attachments/' + fn

def ts(ms):
    return datetime.datetime.fromtimestamp(ms / 1000.0, tz=TZ).strftime('%Y-%m-%d %H:%M:%S')

usermsgs = [m for m in msgs if m.get('role') == 'user']
appr = [m for m in msgs if m.get('role') == 'approach']
models = []
for x in appr:
    if x.get('approach_id') and x['approach_id'] not in models:
        models.append(x['approach_id'])

lines = []
lines.append('# %s' % hist.get('title'))
lines.append('')
lines.append('> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  ')
lines.append('> 对话 ID：`%s`  ' % hist.get('chat_session_id'))
lines.append('> 导出时间：%s（北京时间）  ' % datetime.datetime.now(tz=TZ).strftime('%Y-%m-%d %H:%M:%S'))
if msgs:
    _t = [m.get('created_at') for m in msgs if m.get('created_at')]
    lines.append('> 最后更新：%s（北京时间）  ' % ts(max(_t)))
lines.append('> %d 轮提问、%d 次回答、%d 个交互图、%d 个附件' % (len(usermsgs), len(appr), len(manifest), len(image_files)))
lines.append('')
lines.append('---')
lines.append('')
rnd = 0
i = 0
while i < len(msgs):
    m = msgs[i]
    if m.get('role') != 'user':
        i += 1
        continue
    rnd += 1
    lines.append('## 第 %d 轮 · 提问 · %s' % (rnd, ts(m.get('created_at'))))
    lines.append('')
    content = (m.get('content') or '').strip()
    if content:
        lines.append(content)
        lines.append('')
    for iid in m.get('image_ids') or []:
        rel = image_files.get(iid)
        if rel:
            lines.append('![%s](%s)' % (os.path.basename(rel), rel))
            lines.append('')
    for f in m.get('file_ids') or []:
        rel = file_files.get(f.get('id'))
        if rel:
            lines.append('- 附件：[%s](%s)' % (f.get('filename'), rel))
            lines.append('')
    j = i + 1
    while j < len(msgs) and msgs[j].get('role') == 'approach' and msgs[j].get('parent_idx') == m.get('self_idx'):
        ap2 = msgs[j]
        stt = ap2.get('status') or ''
        t0 = ts(ap2.get('created_at'))
        t1 = ts(ap2.get('finished_at')) if ap2.get('finished_at') else t0
        label = '### 回答 · %s · %s → %s' % (ap2.get('approach_id'), t0, t1)
        if stt and stt != 'finished':
            label += ' · %s' % stt
        lines.append(label)
        lines.append('')
        texts = [it.get('content') for it in (ap2.get('items') or []) if it.get('type') == 'text' and (it.get('content') or '').strip()]
        if texts:
            lines.append('\n\n'.join(texts).strip())
            lines.append('')
        wlinks = []
        for it in (ap2.get('items') or []):
            if it.get('type') == 'tool' and it.get('tool_name') == 'show_widget':
                e = widget_by_call.get(it.get('call_id'))
                if e:
                    wlinks.append('- [%s](widgets/%s)' % (e['title'], e['file']))
        if wlinks:
            lines.append('本轮生成的交互图：')
            lines.append('')
            lines.extend(wlinks)
            lines.append('')
        j += 1
    i = j if j > i + 1 else i + 1

io.open(os.path.join(OUT, 'conversation.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(lines).rstrip() + '\n')

base = os.path.basename(OUT.rstrip('\\/'))
r = []
r.append('# %s · 对话记录' % hist.get('title'))
r.append('')
r.append('香港中文大学（深圳）AI 服务平台（<https://ai.cuhk.edu.cn/chat/>）上的一次对话存档，用于后续查阅。')
r.append('')
r.append('- 对话 ID：`%s`' % hist.get('chat_session_id'))
r.append('- 导出时间：%s（北京时间）' % datetime.datetime.now(tz=TZ).strftime('%Y-%m-%d %H:%M'))
r.append('- 规模：%d 轮提问、%d 次回答、%d 个交互图、%d 个附件' % (len(usermsgs), len(appr), len(manifest), len(image_files)))
r.append('- 使用过的模型：%s' % '、'.join(models))
r.append('')
r.append('## 文件')
r.append('')
r.append('| 路径 | 内容 |')
r.append('|---|---|')
r.append('| `conversation.md` | 完整对话（提问 + 回答正文），按轮次排列，附件和交互图以链接或图片形式内嵌 |')
r.append('| `history.json` | 平台返回的原始对话数据（含模型思考过程、工具调用与结果、时间戳、token 统计） |')
r.append('| `widgets/` | 回答中生成的交互图，每个都是可独立打开的 HTML；`manifest.json` 记录标题、所属轮次、模型和代码哈希 |')
r.append('| `attachments/` | 提问中上传的图片 |')
r.append('')
r.append('## 交互图')
r.append('')
r.append('| 文件 | 标题 | 模型 |')
r.append('|---|---|---|')
for e in manifest:
    r.append('| `%s` | %s | %s |' % (e['file'], e['title'], e['model']))
r.append('')
r.append('## 查看方式')
r.append('')
r.append('- 在浏览器里直接打开 `widgets/*.html`。')
r.append('- 在 GitHub 网页上 HTML 文件只显示源码，点 Raw 或用 GitHub Pages 地址打开：')
r.append('  `https://yuxuan-leo.github.io/tmp/%s/widgets/<文件名>`' % base)
r.append('')
r.append('## 说明')
r.append('')
r.append('- 交互图取自平台的 `show_widget` 工具调用原始代码，套上平台默认的浅色主题后保存为独立页面。')
r.append('- 回答正文保持平台返回的 Markdown 原样；思考过程只保留在 `history.json` 里。')
io.open(os.path.join(OUT, 'README.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(r) + '\n')

print('OUT', OUT, 'widgets', len(manifest), 'images', len(image_files), 'rounds', len(usermsgs), 'answers', len(appr))
