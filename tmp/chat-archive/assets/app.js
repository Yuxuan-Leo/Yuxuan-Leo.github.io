/* 会话存档 · viewer
   Reads data/index.json (users → conversations), then each conversation's index.json + history.json,
   and renders the transcript with inline figures. No build step, no external requests. */
(function () {
  'use strict';

  var BASE = new URL('.', location.href);
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDate(ms) {
    if (!ms) return '';
    var d = new Date(ms);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function fmtTime(ms) {
    if (!ms) return '';
    var d = new Date(ms);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function fmtSpan(a, b) {
    if (!a) return '';
    if (!b) return fmtTime(a);
    return fmtTime(a) + ' → ' + (fmtDate(a) === fmtDate(b) ? fmtClock(b) : fmtTime(b));
  }
  function fmtClock(ms) {
    if (!ms) return '';
    var d = new Date(ms);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function enc(s) { return encodeURIComponent(s); }
  function fetchJSON(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' · ' + url.pathname);
      return r.json();
    });
  }

  var els = {
    nav: $('#nav'), filter: $('#filter'), foot: $('#sidebarFoot'),
    sidebar: $('#sidebar'), scrim: $('#scrim'), menuBtn: $('#menuBtn'),
    transcript: $('#transcript'), outline: $('#outline'), crumb: $('#crumb'),
    search: $('#search'), searchCount: $('#searchCount'),
    themeBtn: $('#themeBtn'), lightbox: $('#lightbox'), lightboxImg: $('#lightboxImg')
  };

  var state = {
    archive: null,
    key: null,          // "userId/convId" of the conversation on screen
    user: null, conv: null, idx: null, hist: null, dir: null,
    rounds: [],         // [{ n, id, q, figs: [n] }]
    figs: [],           // [{ n, url, title, model, root, frame, mounted }]
    pending: 0,         // figures that are loading or have not reported their height yet
    figFiles: {},       // widget file -> true (first plate wins)
    cache: new Map(),   // key -> { idx, hist }
    marks: [], markAt: -1,
    roundsAll: [],      // every round incl. locally deleted ones (outline "manage" view)
    showHidden: false,  // sidebar: show locally deleted conversations
    showHiddenRounds: false  // outline: show locally deleted rounds
  };

  /* ---------- deleted conversations (hidden per browser) ---------- */
  var HIDDEN_KEY = 'chat-archive-hidden';
  function hiddenList() {
    try {
      var v = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]');
      return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : [];
    } catch (e) { return []; }
  }
  function isHiddenId(u, c) { return hiddenList().indexOf(u.id + '/' + c.id) >= 0; }
  function setHiddenId(u, c, on) {
    var key = u.id + '/' + c.id;
    var list = hiddenList().filter(function (k) { return k !== key; });
    if (on) list.push(key);
    try { localStorage.setItem(HIDDEN_KEY, JSON.stringify(list)); } catch (e) { /* private mode */ }
    return list;
  }
  function firstVisibleConv() {
    var hidden = hiddenList();
    var users = (state.archive && state.archive.users) || [];
    for (var i = 0; i < users.length; i++) {
      var cs = users[i].conversations || [];
      for (var j = 0; j < cs.length; j++) {
        if (hidden.indexOf(users[i].id + '/' + cs[j].id) < 0) return { user: users[i], conv: cs[j] };
      }
    }
    return null;
  }

  /* ---------- deleted rounds (hidden per browser) ---------- */
  var HIDDEN_ROUNDS_KEY = 'chat-archive-hidden-rounds';
  function hiddenRoundsList() {
    try {
      var v = JSON.parse(localStorage.getItem(HIDDEN_ROUNDS_KEY) || '[]');
      return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : [];
    } catch (e) { return []; }
  }
  function roundKey(u, c, n) { return u.id + '/' + c.id + '/r' + n; }
  function isRoundHidden(u, c, n) { return hiddenRoundsList().indexOf(roundKey(u, c, n)) >= 0; }
  function setRoundHidden(u, c, n, on) {
    var key = roundKey(u, c, n);
    var list = hiddenRoundsList().filter(function (k) { return k !== key; });
    if (on) list.push(key);
    try { localStorage.setItem(HIDDEN_ROUNDS_KEY, JSON.stringify(list)); } catch (e) { /* private mode */ }
    return list;
  }

  /* ---------- markdown ---------- */

  // Some answers carry figure source as text (<show_widget>…<widget_code>). Pull it out so the
  // viewer can render it as a figure instead of dumping source into the transcript.
  function extractWidgets(md) {
    var widgets = [];
    var text = String(md == null ? '' : md).replace(/<show_widget>[\s\S]*?<\/show_widget>/g, function (block) {
      var code = block.match(/<widget_code>([\s\S]*?)<\/widget_code>/);
      var title = block.match(/<title>([\s\S]*?)<\/title>/);
      if (code && code[1].trim()) {
        widgets.push({ title: title ? title[1].trim() : '未命名图表', code: code[1] });
      }
      return '';
    });
    return { text: text, widgets: widgets };
  }

  // Math is pulled out before Markdown parsing and put back afterwards: otherwise underscores in
  // formulas (A_t, \mathbf{o}_t) are read as emphasis and the formula is torn apart.
  var M_OPEN = '\uE000', M_CLOSE = '\uE001', C_OPEN = '\uE002', C_CLOSE = '\uE003', D_OPEN = '\uE004', D_CLOSE = '\uE005';
  var D_RE = new RegExp(D_OPEN + '(\\d+)' + D_CLOSE, 'g');

  function protectMath(md) {
    var math = [], code = [], dollars = [];
    function put(tex, display) {
      math.push({ tex: tex, display: display });
      return M_OPEN + (math.length - 1) + M_CLOSE;
    }
    var text = String(md == null ? '' : md);
    // code spans first, so nothing inside them is touched
    text = text.replace(/(`+)([\s\S]*?)\1/g, function (m) {
      code.push(m);
      return C_OPEN + (code.length - 1) + C_CLOSE;
    });
    // escaped dollars become tokens: they must never open or close a formula
    text = text.replace(/\\\$/g, function () {
      dollars.push('$');
      return D_OPEN + (dollars.length - 1) + D_CLOSE;
    });
    text = text.replace(/\$\$([\s\S]+?)\$\$/g, function (m, t) { return put(t, true); });
    text = text.replace(/\\\[([\s\S]+?)\\\]/g, function (m, t) { return put(t, true); });
    text = text.replace(/\\\(([\s\S]+?)\\\)/g, function (m, t) { return put(t, false); });
    text = text.replace(/(^|[^\w$])\$(?!\s)((?:\\.|[^$\\])*?)\$/g, function (m, pre, t) {
      if (!t || /\s$/.test(t) || /\\$/.test(t)) return m;   // "$5 and $10" is not a formula
      return pre + put(t, false);
    });
    text = text.replace(new RegExp(C_OPEN + '(\\d+)' + C_CLOSE, 'g'), function (m, i) { return code[+i]; });
    return { text: text, math: math, dollars: dollars.length };
  }

  function restoreMath(box, p) {
    if (!p.math.length && !p.dollars) return;
    var re = new RegExp(M_OPEN + '(\\d+)' + M_CLOSE + '|' + D_OPEN + '(\\d+)' + D_CLOSE, 'g');
    var walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      if (node.nodeValue.indexOf(M_OPEN) < 0 && node.nodeValue.indexOf(D_OPEN) < 0) return;
      var parts = node.nodeValue.split(re);
      if (parts.length < 2) return;
      var frag = document.createDocumentFragment();
      parts.forEach(function (part, i) {
        if (i % 3 === 0) { if (part) frag.appendChild(document.createTextNode(part)); return; }
        if (part === undefined) return;                 // the unused slot of the other alternative
        if (i % 3 === 2) { frag.appendChild(document.createTextNode('$')); return; }
        var item = p.math[+part];
        if (!item) return;
        var span = h('span');
        try {
          span.innerHTML = window.katex.renderToString(item.tex.replace(D_RE, '\\$'), { displayMode: item.display, throwOnError: false });
        } catch (e) {
          span.textContent = item.tex.replace(D_RE, '$');
        }
        frag.appendChild(span);
      });
      node.parentNode.replaceChild(frag, node);
    });
  }

  function renderMd(md, into) {
    var box = h('div', 'md');
    var p = protectMath(md);
    var html = marked.parse(p.text, { gfm: true, breaks: false });
    box.innerHTML = DOMPurify.sanitize(html, {
      ADD_ATTR: ['target'],
      USE_PROFILES: { html: true, svg: true, mathMl: true }
    });
    restoreMath(box, p);
    // Wide tables scroll inside their own box instead of stretching the page on phones.
    $$('table', box).forEach(function (t) {
      if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('tbl-wrap')) return;
      var wrap = h('div', 'tbl-wrap');
      t.parentNode.insertBefore(wrap, t);
      wrap.appendChild(t);
    });
    // Keep the page outline at h1 = user, h2 = conversation, h3 = round: answer headings start at h4.
    $$('h1,h2,h3,h4,h5,h6', box).forEach(function (el) {
      var lvl = Math.min(6, +el.tagName.charAt(1) + 3);
      if (+el.tagName.charAt(1) === lvl) return;
      var nh = document.createElement('h' + lvl);
      nh.innerHTML = el.innerHTML;
      if (el.id) nh.id = el.id;
      if (el.className) nh.className = el.className;
      el.parentNode.replaceChild(nh, el);
    });
    $$('a[href]', box).forEach(function (a) {
      if (/^https?:/i.test(a.getAttribute('href') || '')) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    });
    if (into) into.appendChild(box);
    return box;
  }

  /* ---------- figures ---------- */

  var HEIGHT_SCRIPT = '<script>(function(){var last=0;function s(){var d=document.documentElement,b=document.body;var v=Math.max(d?d.scrollHeight:0,b?b.scrollHeight:0);if(v&&v!==last){last=v;parent.postMessage({type:"fig-height",h:v},"*");}}window.addEventListener("load",s);window.addEventListener("resize",s);if(window.ResizeObserver){try{new ResizeObserver(s).observe(document.documentElement);}catch(e){}}setTimeout(s,200);setTimeout(s,1000);})();<\/script>';

  var figObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && en.target.__fig) {
        mountFigure(en.target.__fig);
        figObserver.unobserve(en.target);
      }
    });
  }, { rootMargin: '900px 0px' }) : null;

  // A figure counts as pending from the moment it starts loading until it reports its height;
  // round jumps wait for pending figures so the target does not drift afterwards.
  function settleFigure(fig) {
    if (!fig.pending) return;
    fig.pending = false;
    state.pending--;
  }

  function mountFigure(fig) {
    if (fig.mounted) return;
    fig.mounted = true;
    fig.pending = true;
    state.pending++;
    setTimeout(function () { settleFigure(fig); }, 4000);
    fig.load().then(function (html) {
      fig.frame.srcdoc = renderWidgetMath(html).replace(/<\/body>/i, HEIGHT_SCRIPT + '</body>');
    }).catch(function (err) {
      settleFigure(fig);
      fig.frame.remove();
      fig.root.querySelector('.plate-frame').appendChild(h('p', 'answer-note', '交互图载入失败：' + err.message));
    });
  }

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.type !== 'fig-height' || !e.source) return;
    for (var i = 0; i < state.figs.length; i++) {
      var fig = state.figs[i];
      if (fig.frame && fig.frame.contentWindow === e.source) {
        var hgt = Math.max(60, Math.min(12000, Math.round(+d.h || 0)));
        fig.frame.style.height = hgt + 'px';
        settleFigure(fig);
        return;
      }
    }
  });

  function widgetInfo(it) {
    var map = (state.idx && state.idx.widgets) || {};
    var w = map[it.call_id];
    if (!w && it.arg_str) {
      try {
        var title = JSON.parse(it.arg_str).title;
        Object.keys(map).forEach(function (k) {
          var v = map[k];
          if (!w && (typeof v === 'string' ? v.indexOf(title) >= 0 : v.title === title)) w = v;
        });
      } catch (e) { /* not JSON */ }
    }
    if (!w) return null;
    if (typeof w === 'string') {
      return { file: w, title: w.split('/').pop().replace(/^\d+_/, '').replace(/\.html$/, '') };
    }
    return { file: w.file, title: w.title || w.file };
  }

  var themePromise = null;
  function getTheme() {
    if (!themePromise) {
      themePromise = fetch(new URL('assets/widget-theme.css', BASE)).then(function (r) {
        return r.ok ? r.text() : '';
      }).catch(function () { return ''; });
    }
    return themePromise;
  }

  var ICONS = {
    more: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
    expand: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-7 7"/><path d="M10 20H4v-6"/><path d="M4 20l7-7"/></svg>',
    code: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 7.5 4 12l4.5 4.5"/><path d="M15.5 7.5 20 12l-4.5 4.5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="10.5" height="10.5" rx="2"/><path d="M6 15V6.5A2.5 2.5 0 0 1 8.5 4H15"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10"/><path d="M8 10.5l4 4 4-4"/><path d="M5 19h14"/></svg>'
  };

  function closePlateMenus(except) {
    $$('.plate-menu').forEach(function (m) {
      if (m === except) return;
      m.hidden = true;
      var b = m.parentNode && m.parentNode.querySelector('.plate-more');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  var toastTimer = 0;
  function showToast(msg) {
    var t = document.querySelector('.toast');
    if (!t) {
      t = h('div', 'toast');
      (els.transcript || document.body).appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    ta.remove();
  }

  function writeClipboard(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { if (okMsg) showToast(okMsg); })
        .catch(function () { fallbackCopy(text); if (okMsg) showToast(okMsg); });
    } else {
      fallbackCopy(text);
      if (okMsg) showToast(okMsg);
    }
  }

  // Standalone widget HTML: LaTeX rendered and KaTeX CSS inlined so the file opens anywhere.
  function widgetStandaloneHtml(rec) {
    return rec.load().then(function (html) {
      var out = renderWidgetMath(html);
      if (out.indexOf('data-katex-link') < 0) return out;
      return fetch(new URL('assets/vendor/katex.min.css', BASE)).then(function (r) { return r.text(); })
        .then(function (css) { return inlineCssUrls(css, new URL('assets/vendor/katex.min.css', BASE)); })
        .then(function (css) {
          return out.replace(/<link[^>]*data-katex-link[^>]*>/, function () { return '<style>' + css + '</style>'; });
        });
    });
  }

  function openWidgetStandalone(rec) {
    widgetStandaloneHtml(rec).then(function (html) {
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    }).catch(function (err) { showToast('打开失败：' + (err && err.message || err)); });
  }

  function showSourceModal(title, text) {
    var back = h('div', 'src-backdrop');
    var box = h('div', 'src-modal');
    var head = h('header', 'src-head');
    head.appendChild(h('strong', 'src-title', title));
    var copy = h('button', 'btn', '复制代码');
    var close = h('button', 'btn', '关闭');
    head.appendChild(copy);
    head.appendChild(close);
    box.appendChild(head);
    var pre = h('pre', 'src-pre');
    pre.textContent = text;
    box.appendChild(pre);
    back.appendChild(box);
    function shut() {
      back.remove();
      document.removeEventListener('keydown', onKey);
    }
    function onKey(ev) { if (ev.key === 'Escape') shut(); }
    back.addEventListener('click', function (ev) { if (ev.target === back) shut(); });
    close.addEventListener('click', shut);
    copy.addEventListener('click', function () { writeClipboard(text, '源码已复制'); });
    document.addEventListener('keydown', onKey);
    (els.transcript || document.body).appendChild(back);
  }

  function viewWidgetSource(rec) {
    rec.load().then(function (html) {
      showSourceModal('图 ' + rec.n + ' · ' + rec.title, html);
    }).catch(function (err) { showToast('读取源码失败：' + (err && err.message || err)); });
  }

  function copyWidgetCode(rec) {
    rec.load().then(function (html) {
      writeClipboard(html, '代码已复制');
    }).catch(function (err) { showToast('复制失败：' + (err && err.message || err)); });
  }

  function exportWidgetHtml(rec) {
    widgetStandaloneHtml(rec).then(function (html) {
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = ((rec.title || ('图' + rec.n)).replace(/[\\/:*?"<>|]/g, '_').slice(0, 60)) + '.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      showToast('已导出交互 HTML');
    }).catch(function (err) { showToast('导出失败：' + (err && err.message || err)); });
  }

  function plateTools(rec) {
    var wrap = h('div', 'plate-tools');

    var exp = h('button', 'plate-tool plate-expand');
    exp.type = 'button';
    exp.title = '展开查看';
    exp.setAttribute('aria-label', '展开查看');
    exp.innerHTML = ICONS.expand;
    exp.addEventListener('click', function () { openWidgetStandalone(rec); });
    wrap.appendChild(exp);

    var more = h('button', 'plate-tool plate-more');
    more.type = 'button';
    more.title = '更多';
    more.setAttribute('aria-label', '更多操作');
    more.setAttribute('aria-haspopup', 'menu');
    more.setAttribute('aria-expanded', 'false');
    more.innerHTML = ICONS.more;
    wrap.appendChild(more);

    var menu = h('div', 'plate-menu');
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    [
      ['查看源码', ICONS.code, viewWidgetSource],
      ['复制代码', ICONS.copy, copyWidgetCode],
      ['导出交互 HTML', ICONS.download, exportWidgetHtml]
    ].forEach(function (it) {
      var b = h('button', 'plate-menu-item');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      var ic = h('span', 'plate-menu-ico');
      ic.innerHTML = it[1];
      b.appendChild(ic);
      b.appendChild(document.createTextNode(it[0]));
      b.addEventListener('click', function () {
        menu.hidden = true;
        more.setAttribute('aria-expanded', 'false');
        it[2](rec);
      });
      menu.appendChild(b);
    });
    wrap.appendChild(menu);
    more.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var open = menu.hidden;
      closePlateMenus(menu);
      menu.hidden = !open;
      more.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    return wrap;
  }

  // url may be null for figures built from inline source (no standalone page to open)
  function buildPlate(title, url, ap, load) {
    var n = state.figs.length + 1;
    var root = h('figure', 'plate');
    root.id = 'fig' + n;
    var box = h('div', 'plate-frame');
    var frame = h('iframe');
    frame.title = '图 ' + n + '：' + title;
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.style.height = '420px';
    box.appendChild(frame);
    root.appendChild(box);

    var cap = h('figcaption');
    cap.appendChild(h('span', 'fig-no', '图 ' + n));
    cap.appendChild(h('span', 'fig-title', title));
    var rec = { n: n, url: url, title: title, model: ap.approach_id, root: root, frame: frame, mounted: false, load: load };
    if (url) {
      var open = h('a', 'fig-open', '单独打开 ↗');
      open.href = url; open.target = '_blank'; open.rel = 'noopener';
      open.addEventListener('click', function (ev) { ev.preventDefault(); openWidgetStandalone(rec); });
      cap.appendChild(open);
    }
    root.appendChild(cap);

    box.appendChild(plateTools(rec));
    root.__fig = rec;
    state.figs.push(rec);
    return root;
  }

  // figure produced by a show_widget tool call → its standalone HTML file
  function renderFigure(it, ap) {
    var w = widgetInfo(it);
    if (!w) return null;
    if (state.figFiles[w.file]) return h('p', 'plate-dup', '↻ 同一交互图被再次调用（' + w.title + '），已省略。');
    state.figFiles[w.file] = true;
    var url = new URL(w.file, state.dir).href;
    return buildPlate(w.title, url, ap, function () {
      return fetch(url).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      });
    });
  }

  // figure whose source was written into the answer text → wrapped with the platform theme
  function renderCodeFigure(w, ap) {
    var key = 'text:' + w.title;
    if (state.figFiles[key]) return null;
    state.figFiles[key] = true;
    return buildPlate(w.title, null, ap, function () {
      return getTheme().then(function (theme) {
        return '<!doctype html><html lang="zh"><head><meta charset="utf-8"><style>' + theme +
          '</style><style>html,body{margin:0;background:#fff}body{padding:8px}</style></head><body>' +
          w.code + '</body></html>';
      });
    });
  }

  /* ---------- standalone HTML download ---------- */

  function blobToDataURL(blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(String(fr.result)); };
      fr.onerror = function () { reject(fr.error); };
      fr.readAsDataURL(blob);
    });
  }

  // The saved file has to work offline, so fonts and CSS images become data: URLs.
  function inlineCssUrls(css, base) {
    var re = /url\(\s*(['"]?)([^)'"]+)\1\s*\)/g;
    var items = [], m;
    while ((m = re.exec(css))) items.push(m[2]);
    return Promise.all(items.map(function (u) {
      if (/^(data:|https?:|#)/i.test(u)) return null;
      return fetch(new URL(u, base)).then(function (r) { return r.ok ? r.blob() : null; })
        .then(function (b) { return b ? blobToDataURL(b) : null; })
        .catch(function () { return null; });
    })).then(function (urls) {
      var i = 0;
      return css.replace(re, function (all) {
        var val = urls[i++];
        return val ? 'url("' + val + '")' : all;
      });
    });
  }

  function inlineImages(root) {
    return Promise.all($$('img[src]', root).map(function (img) {
      var src = img.getAttribute('src') || '';
      if (!src || /^data:/i.test(src)) return null;
      return fetch(src).then(function (r) { return r.ok ? r.blob() : null; })
        .then(function (b) { if (b) return blobToDataURL(b).then(function (d) { img.setAttribute('src', d); }); })
        .catch(function () {});
    }));
  }

  // Widget HTML exported from the platform can still carry raw \(...\) / \[...\] LaTeX that the
  // platform's own renderer draws. KaTeX-render it before the frame does its first layout.
  function renderWidgetMath(html) {
    if (!window.katex || !/\\\(|\\\[/.test(html)) return html;
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var root = doc.body || doc.documentElement;
    var walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [], node;
    while ((node = walker.nextNode())) nodes.push(node);
    var re = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
    var changed = false;
    nodes.forEach(function (n) {
      var t = n.nodeValue;
      if (t.indexOf('\\(') < 0 && t.indexOf('\\[') < 0) return;
      var par = n.parentElement;
      if (par && /^(SCRIPT|STYLE|TEXTAREA|PRE|CODE)$/.test(par.tagName)) return;
      re.lastIndex = 0;
      var m, last = 0, frag = null;
      while ((m = re.exec(t))) {
        if (!frag) frag = doc.createDocumentFragment();
        if (m.index > last) frag.appendChild(doc.createTextNode(t.slice(last, m.index)));
        var span = doc.createElement('span');
        try {
          span.innerHTML = window.katex.renderToString(m[1] != null ? m[1] : m[2], {
            displayMode: m[2] != null, throwOnError: false, strict: 'ignore'
          });
        } catch (e) { span.textContent = m[0]; }
        frag.appendChild(span);
        last = m.index + m[0].length;
      }
      if (frag) {
        if (last < t.length) frag.appendChild(doc.createTextNode(t.slice(last)));
        n.parentNode.replaceChild(frag, n);
        changed = true;
      }
    });
    if (changed) {
      var lk = doc.createElement('link');
      lk.rel = 'stylesheet';
      lk.href = new URL('assets/vendor/katex.min.css', BASE).href;
      lk.setAttribute('data-katex-link', '');
      doc.head.appendChild(lk);
    }
    return '<!doctype html>\n' + doc.documentElement.outerHTML;
  }

  var SNAP_SCRIPT = '<script>window.addEventListener("message",function(e){var d=e.data;if(!d||d.type!=="fig-height"||!e.source)return;var fs=document.querySelectorAll(".plate iframe");for(var i=0;i<fs.length;i++){if(fs[i].contentWindow===e.source){var h=Math.max(60,Math.min(12000,Math.round(+d.h||0)));fs[i].style.height=h+"px";return;}}});<\/script>';

  function downloadHtml(button) {
    if (button) { button.disabled = true; button.textContent = '正在打包…'; }
    var restore = function () { if (button) { button.disabled = false; button.textContent = '下载 HTML'; } };
    var clone = els.transcript.cloneNode(true);
    $$('.btn-download', clone).forEach(function (b) { b.remove(); });
    var jobs = [inlineImages(clone)];
    $$('figure.plate', clone).forEach(function (pl) {
      var rec = state.figs.filter(function (f) { return 'fig' + f.n === pl.id; })[0];
      var fr = pl.querySelector('iframe');
      if (!rec || !fr) return;
      jobs.push(rec.load().then(function (html) {
        fr.setAttribute('srcdoc', renderWidgetMath(html).replace(/<\/body>/i, HEIGHT_SCRIPT + '</body>'));
        fr.removeAttribute('src');
        if (rec.frame && rec.frame.style && rec.frame.style.height) fr.style.height = rec.frame.style.height;
      }).catch(function () { /* keep the untouched iframe */ }));
    });
    Promise.all(jobs).then(function () {
      return Promise.all([
        fetch(new URL('assets/app.css', BASE)).then(function (r) { return r.text(); }),
        fetch(new URL('assets/vendor/katex.min.css', BASE)).then(function (r) { return r.text(); })
      ]);
    }).then(function (css) {
      return Promise.all([
        inlineCssUrls(css[0], new URL('assets/app.css', BASE)),
        inlineCssUrls(css[1], new URL('assets/vendor/katex.min.css', BASE))
      ]);
    }).then(function (css) {
      // Widgets whose text carries LaTeX need KaTeX's stylesheet inside their own frame; once
      // offline, the external link no longer resolves, so inline it into the srcdoc.
      $$('figure.plate iframe', clone).forEach(function (fr) {
        var s = fr.getAttribute('srcdoc') || '';
        if (s.indexOf('data-katex-link') >= 0) {
          fr.setAttribute('srcdoc', s.replace(/<link[^>]*data-katex-link[^>]*>/, function () {
            return '<style>' + css[1] + '</style>';
          }));
        }
      });
      var ttl = state.idx.title || state.conv.title || 'conversation';
      var esc = h('span');
      esc.textContent = ttl;
      var theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      var html = '<!doctype html>\n<html lang="zh-CN" data-theme="' + theme + '">\n<head>\n<meta charset="utf-8">\n' +
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc.innerHTML + '</title>\n' +
        '<style>\n' + css[0] + '\n' + css[1] + '\n</style>\n</head>\n<body class="snapshot">\n' +
        '<main class="main"><article class="transcript">' + clone.innerHTML + '</article></main>\n' +
        SNAP_SCRIPT + '\n</body>\n</html>\n';
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = ttl.replace(/[\\/:*?"<>|]/g, '_').slice(0, 80) + '.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      restore();
    }).catch(function (err) {
      restore();
      window.alert('下载失败：' + err.message);
    });
  }

  /* ---------- transcript ---------- */

  function resolveImage(m, id, k) {
    var map = (state.idx && state.idx.images) || {};
    var p = map[id] || ('attachments/msg' + pad(m.self_idx) + '_' + (k + 1) + '_' + id.slice(0, 8) + '.png');
    return new URL(p, state.dir).href;
  }
  function resolveFile(f) {
    var map = (state.idx && state.idx.files) || {};
    return new URL(map[f.id] || ('attachments/' + f.filename), state.dir).href;
  }

  // The view shows questions and answers only: thinking and tool calls stay in history.json.
  function hasVisible(ap) {
    return (ap.items || []).some(function (it) {
      return (it.type === 'text' && (it.content || '').trim()) || (it.type === 'tool' && it.tool_name === 'show_widget');
    });
  }

  function renderAnswer(ap, roundRec) {
    var box = h('div', 'answer');
    var hd = h('header', 'answer-head');
    hd.appendChild(h('span', 'model', ap.approach_id || '未知模型'));
    hd.appendChild(h('time', null, fmtSpan(ap.created_at, ap.finished_at)));
    if (ap.status === 'error') hd.appendChild(h('span', 'status', '出错'));
    else if (ap.status === 'aborted') hd.appendChild(h('span', 'status aborted', '已中止'));
    box.appendChild(hd);

    var shown = 0;
    (ap.items || []).forEach(function (it) {
      if (it.type === 'text') {
        var ex = extractWidgets(it.content);
        if (ex.text.trim()) { renderMd(ex.text, box); shown++; }
        ex.widgets.forEach(function (w) {
          var node = renderCodeFigure(w, ap);
          if (node) {
            box.appendChild(node);
            roundRec.figs.push(node.__fig.n);
            shown++;
          }
        });
      } else if (it.type === 'tool' && it.tool_name === 'show_widget') {
        var node = renderFigure(it, ap);
        if (node) {
          box.appendChild(node);
          if (node.__fig) roundRec.figs.push(node.__fig.n);
          shown++;
        }
      } else if (it.type === 'error') {
        box.appendChild(h('p', 'answer-note', '本次回答出错：' + (it.error && it.error.message ? it.error.message : it.error || '未知错误')));
        shown++;
      }
    });
    if (!shown) {
      box.appendChild(h('p', 'answer-note',
        ap.status === 'error' ? '本次回答出错，没有内容。' :
        ap.status === 'aborted' ? '本次回答已中止，没有内容。' : '（无内容）'));
    }
    return box;
  }

  function btn(label, onClick) {
    var b = h('button', 'btn', label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function link(label, href) {
    var a = h('a', 'btn', label);
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }

  function renderTranscript() {
    var t = els.transcript;
    t.textContent = '';
    state.rounds = []; state.roundsAll = []; state.figs = []; state.figFiles = {}; state.pending = 0;
    stopSettle();
    if (figObserver) figObserver.disconnect();

    var user = state.user, conv = state.conv, idx = state.idx, hist = state.hist;
    var msgs = (hist.messages || []).slice().sort(function (a, b) { return a.self_idx - b.self_idx; });
    var children = {};
    msgs.forEach(function (m) {
      if (m.role === 'approach') (children[m.parent_idx] = children[m.parent_idx] || []).push(m);
    });
    var users = msgs.filter(function (m) { return m.role === 'user'; });
    var approaches = msgs.filter(function (m) { return m.role === 'approach'; });
    var times = msgs.map(function (m) { return m.created_at; }).filter(Boolean);

    var head = h('header', 'conv-head');
    head.appendChild(h('h1', 'conv-user', user.name));
    head.appendChild(h('h2', 'conv-title', idx.title || conv.title));
    var meta = h('ul', 'conv-meta');
    var nAnswers = approaches.filter(hasVisible).length;
    [
      ['时间', fmtDate(Math.min.apply(null, times)) + ' → ' + fmtDate(Math.max.apply(null, times))],
      ['提问', users.length + ' 轮'],
      ['回答', nAnswers + ' 次'],
      ['模型', (idx.stats && idx.stats.models || []).join('、') || '—']
    ].forEach(function (pair) {
      var li = h('li');
      li.appendChild(document.createTextNode(pair[0] + ' '));
      li.appendChild(h('b', null, pair[1]));
      meta.appendChild(li);
    });
    head.appendChild(meta);

    t.appendChild(head);

    users.forEach(function (m, i) {
      var n = i + 1;
      var text = (m.content || '').trim();
      var q = text.replace(/\s+/g, ' ').slice(0, 70) || '（无文字内容）';
      if (isRoundHidden(user, conv, n)) {
        state.roundsAll.push({ n: n, q: q, figs: [], hidden: true });
        return;
      }
      var sec = h('section', 'round');
      sec.id = 'r' + n;
      sec.dataset.round = n;

      var hd = h('header', 'round-head');
      var h3 = h('h3', 'round-title');
      h3.appendChild(document.createTextNode('第 '));
      h3.appendChild(h('span', 'no', String(n)));
      h3.appendChild(document.createTextNode(' 轮'));
      hd.appendChild(h3);
      hd.appendChild(h('time', 'round-time', fmtTime(m.created_at)));
      sec.appendChild(hd);

      var images = m.image_ids || [];
      var files = m.file_ids || [];
      var ask = h('div', 'ask');
      var media = h('div', 'ask-media');
      images.forEach(function (id, k) {
        var src = resolveImage(m, id, k);
        var img = h('img');
        img.alt = '第 ' + n + ' 轮提问附图 ' + (k + 1);
        // Attachments load eagerly and count as pending: an image that arrives late would push
        // the rounds below it down and break a jump to a round.
        var settled = false;
        function done() { if (!settled) { settled = true; state.pending--; } }
        state.pending++;
        img.addEventListener('load', done);
        img.addEventListener('error', done);
        setTimeout(done, 4000);
        img.src = src;
        img.addEventListener('click', function () { openLightbox(src, img.alt); });
        media.appendChild(img);
      });
      files.forEach(function (f) {
        var a = h('a', 'file-chip', f.filename);
        a.href = resolveFile(f); a.target = '_blank'; a.rel = 'noopener';
        media.appendChild(a);
      });
      ask.appendChild(media);
      if (text) renderMd(text, ask);
      else if (!images.length && !files.length) ask.appendChild(h('p', 'answer-note', '（无文字内容）'));
      sec.appendChild(ask);

      var rec = { n: n, id: sec.id, q: q, figs: [] };
      (children[m.self_idx] || []).forEach(function (ap) { sec.appendChild(renderAnswer(ap, rec)); });
      state.rounds.push(rec);
      state.roundsAll.push(rec);
      t.appendChild(sec);
    });

    state.figs.forEach(function (fig) {
      if (figObserver) figObserver.observe(fig.root); else mountFigure(fig);
    });
  }

  function renderOutline() {
    var o = els.outline;
    o.textContent = '';
    o.appendChild(h('p', 'outline-title', '轮次'));
    var ol = h('ol', 'outline-list');
    var hiddenCount = 0;
    (state.roundsAll || []).forEach(function (r) {
      if (r.hidden) hiddenCount++;
      if (r.hidden && !state.showHiddenRounds) return;
      var li = h('li', 'outline-item' + (r.hidden ? ' is-hidden' : ''));
      var node;
      if (r.hidden) {
        node = h('span', 'outline-link');
      } else {
        node = h('a', 'outline-link');
        node.href = '#/u/' + enc(state.user.id) + '/c/' + enc(state.conv.id) + '/r/' + r.n;
        node.dataset.round = r.n;
      }
      node.appendChild(h('span', 'n', pad(r.n)));
      node.appendChild(h('span', 'q', r.q));
      var figs = h('span', 'figs');
      r.figs.forEach(function (n) { figs.appendChild(h('span', null, '图 ' + n)); });
      node.appendChild(figs);
      li.appendChild(node);
      var act = h('button', 'outline-del', r.hidden ? '恢复' : '删除');
      act.type = 'button';
      act.dataset.round = r.n;
      act.dataset.on = r.hidden ? '1' : '0';
      act.title = r.hidden ? '恢复这条会话记录' : '删除这条会话记录（只在本机隐藏，可恢复）';
      act.setAttribute('aria-label', (r.hidden ? '恢复' : '删除') + '会话记录：第 ' + r.n + ' 轮');
      li.appendChild(act);
      ol.appendChild(li);
    });
    o.appendChild(ol);
    if (hiddenCount) {
      var toggle = h('button', 'outline-foot-btn', state.showHiddenRounds ? '收起已删除（' + hiddenCount + '）' : '已删除 ' + hiddenCount + ' 条 · 管理');
      toggle.type = 'button';
      toggle.setAttribute('aria-pressed', state.showHiddenRounds ? 'true' : 'false');
      o.appendChild(toggle);
    }
  }

  var ticking = false;
  function updateSpy() {
    var cur = state.rounds.length ? state.rounds[0].n : 0;
    state.rounds.forEach(function (r) {
      var e = document.getElementById(r.id);
      if (e && e.getBoundingClientRect().top <= 200) cur = r.n;
    });
    $$('.outline-link', els.outline).forEach(function (a) {
      if (+a.dataset.round === cur) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; updateSpy(); });
  }, { passive: true });

  /* ---------- navigation ---------- */

  function renderNav() {
    var q = (els.filter.value || '').trim().toLowerCase();
    var hidden = hiddenList();
    var showHidden = !!state.showHidden;
    els.nav.textContent = '';
    var total = 0, shown = 0;
    (state.archive.users || []).forEach(function (u) {
      var convs = (u.conversations || []).filter(function (c) {
        var hid = isHiddenId(u, c);
        if (hid && !showHidden) return false;
        if (!q) return true;
        return [c.title, c.summary, u.name].some(function (s) { return (s || '').toLowerCase().indexOf(q) >= 0; });
      });
      total += (u.conversations || []).length;
      if (!convs.length) return;
      shown += convs.length;
      var collapsed = !q && isCollapsedUser(u.id);
      var g = h('div', 'nav-user' + (collapsed ? ' is-collapsed' : ''));
      var name = h('div', 'nav-user-name');
      var tri = h('button', 'nav-tri');
      tri.type = 'button';
      tri.dataset.user = u.id;
      tri.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      tri.setAttribute('aria-label', (collapsed ? '展开 ' : '折叠 ') + u.name + ' 的会话');
      tri.title = collapsed ? '展开会话' : '折叠会话';
      tri.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 4.2h6.8L6 8.6z"/></svg>';
      name.appendChild(tri);
      name.appendChild(h('span', 'nav-user-label', u.name));
      name.appendChild(h('span', 'count', String((u.conversations || []).length)));
      g.appendChild(name);
      if (!collapsed) {
        var ul = h('ul', 'nav-list');
        convs.forEach(function (c) {
          var hid = isHiddenId(u, c);
          var li = h('li', 'nav-item' + (hid ? ' is-hidden' : ''));
          var a = h('a', 'nav-link');
          a.href = '#/u/' + enc(u.id) + '/c/' + enc(c.id);
          if (state.user && state.conv && state.user.id === u.id && state.conv.id === c.id) a.setAttribute('aria-current', 'page');
          a.appendChild(h('span', 't', c.title));
          var m = (c.date ? c.date + ' · ' : '') + (c.rounds || 0) + ' 轮' + (c.figures ? ' · ' + c.figures + ' 图' : '');
          a.appendChild(h('span', 'm', m));
          li.appendChild(a);
          var act = h('button', 'nav-del', hid ? '恢复' : '删除');
          act.type = 'button';
          act.dataset.user = u.id; act.dataset.conv = c.id; act.dataset.on = hid ? '1' : '0';
          act.title = hid ? '恢复这条会话' : '删除这条会话（可在侧栏底部恢复）';
          act.setAttribute('aria-label', (hid ? '恢复' : '删除') + '会话：' + c.title);
          li.appendChild(act);
          ul.appendChild(li);
        });
        g.appendChild(ul);
      }
      els.nav.appendChild(g);
    });
    if (!shown) els.nav.appendChild(h('p', 'nav-empty', q ? '没有匹配的会话' : '还没有会话'));
    els.foot.textContent = '';
    els.foot.appendChild(document.createTextNode((state.archive.users || []).length + ' 位用户 · ' + total + ' 条会话'));
    if (hidden.length) {
      var toggle = h('button', 'foot-btn', showHidden ? '收起已删除（' + hidden.length + '）' : '已删除 ' + hidden.length + ' 条 · 管理');
      toggle.type = 'button';
      toggle.setAttribute('aria-pressed', showHidden ? 'true' : 'false');
      els.foot.appendChild(toggle);
    }
  }

  function updateCrumb() {
    var title = state.idx.title || state.conv.title;
    if (els.crumb) {
      els.crumb.textContent = '';
      els.crumb.appendChild(h('b', null, state.user.name));
      els.crumb.appendChild(document.createTextNode(' / ' + title));
    }
    document.title = title + ' · ' + state.user.name + ' · ' + (state.archive.title || '会话存档');
  }

  function renderError(msg, retry) {
    els.transcript.textContent = '';
    var p = h('p', 'state error', msg);
    if (retry) {
      p.appendChild(document.createElement('br'));
      p.appendChild(btn('重试', function () { location.reload(); }));
    }
    els.transcript.appendChild(p);
    els.transcript.setAttribute('aria-busy', 'false');
    els.outline.textContent = '';
    if (cWrap) cWrap.hidden = true;
  }

  function parseHash() {
    var m = location.hash.match(/^#\/u\/([^/]+)\/c\/([^/]+)(?:\/r\/(\d+))?/);
    return m ? { user: decodeURIComponent(m[1]), conv: decodeURIComponent(m[2]), round: m[3] ? +m[3] : null } : null;
  }
  function findUser(id) {
    return (state.archive.users || []).filter(function (u) { return u.id === id; })[0];
  }
  function findConv(user, id) {
    return (user.conversations || []).filter(function (c) { return c.id === id; })[0];
  }
  function dirUrl(dir) { return new URL(String(dir).replace(/\/?$/, '/'), BASE); }
  // Figures mount lazily and change height, which moves whatever is below them. A jump to a round
  // therefore keeps re-aligning until the target is steady and no figure is still loading, unless
  // the reader starts scrolling.
  var settle = null;
  function stopSettle() {
    if (!settle) return;
    clearInterval(settle.timer);
    settle.stop();
    settle = null;
  }
  function scrollToRound(n) {
    var e = document.getElementById('r' + n);
    if (!e) return;
    stopSettle();
    var moved = false, tries = 0, steady = 0;
    function moved_() { moved = true; }
    var events = ['wheel', 'touchmove', 'keydown', 'mousedown'];
    function stop() { events.forEach(function (ev) { window.removeEventListener(ev, moved_); }); }
    events.forEach(function (ev) { window.addEventListener(ev, moved_, { passive: true }); });
    function align() {
      if (moved) return false;
      if (Math.abs(e.getBoundingClientRect().top - 72) > 4) {
        var root = document.documentElement, prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        e.scrollIntoView({ block: 'start' });
        root.style.scrollBehavior = prev;
        return true;
      }
      return false;
    }
    align();
    settle = {
      timer: setInterval(function () {
        if (moved) return stopSettle();
        if (align() || state.pending > 0) { steady = 0; }
        else steady++;
        if (steady >= 4 || ++tries >= 60) stopSettle();
      }, 150),
      stop: stop
    };
  }

  function loadConversation(user, conv) {
    var key = user.id + '/' + conv.id;
    if (cWrap) { cWrap.hidden = true; resetComposer(); }
    els.transcript.setAttribute('aria-busy', 'true');
    els.transcript.textContent = '';
    els.transcript.appendChild(h('p', 'state', '正在载入会话…'));
    els.outline.textContent = '';
    els.search.disabled = true;
    els.search.value = '';
    els.searchCount.textContent = '';
    state.marks = []; state.markAt = -1;

    var cached = state.cache.get(key);
    var p = cached ? Promise.resolve(cached) : Promise.all([
      fetchJSON(new URL('index.json', dirUrl(conv.dir))),
      fetchJSON(new URL('history.json', dirUrl(conv.dir)))
    ]).then(function (r) {
      var v = { idx: r[0], hist: r[1] };
      state.cache.set(key, v);
      return v;
    });

    return p.then(function (data) {
      var r = parseHash();
      if (r && (r.user + '/' + r.conv) !== key) return;   // superseded by a newer route
      state.user = user; state.conv = conv; state.key = key;
      if (isCollapsedUser(user.id)) setCollapsedUser(user.id, false);
      state.idx = data.idx; state.hist = data.hist; state.dir = dirUrl(conv.dir);
      renderTranscript();
      renderOutline();
      renderNav();
      updateCrumb();
      els.transcript.setAttribute('aria-busy', 'false');
      els.search.disabled = false;
      if (cWrap) { cWrap.hidden = false; resetComposer(); syncComposerOpts(); }
      updateSpy();
    }).catch(function (err) {
      renderError('会话载入失败：' + err.message, true);
    });
  }

  function route() {
    var r = parseHash();
    if (!r) {
      var v0 = firstVisibleConv();
      if (!v0) { renderError('存档里还没有会话。', false); return; }
      history.replaceState(null, '', '#/u/' + enc(v0.user.id) + '/c/' + enc(v0.conv.id));
      r = { user: v0.user.id, conv: v0.conv.id, round: null };
    }
    var user = findUser(r.user);
    var conv = user && findConv(user, r.conv);
    if (!conv) { renderError('找不到这个会话，可能链接已失效。', false); return; }
    if (state.key === user.id + '/' + conv.id && state.hist) {
      if (r.round) scrollToRound(r.round);
      return;
    }
    loadConversation(user, conv).then(function () { if (r.round) scrollToRound(r.round); else window.scrollTo(0, 0); });
  }

  /* ---------- collapsed users (per browser) ---------- */
  var COLLAPSED_KEY = 'chat-archive-collapsed-users';
  function collapsedList() {
    try {
      var v = JSON.parse(localStorage.getItem(COLLAPSED_KEY) || '[]');
      return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : [];
    } catch (e) { return []; }
  }
  function isCollapsedUser(uid) { return collapsedList().indexOf(uid) >= 0; }
  function setCollapsedUser(uid, on) {
    var list = collapsedList().filter(function (k) { return k !== uid; });
    if (on) list.push(uid);
    try { localStorage.setItem(COLLAPSED_KEY, JSON.stringify(list)); } catch (e) { /* private mode */ }
    return list;
  }

  /* ---------- search ---------- */

  function clearMarks() {
    $$('mark', els.transcript).forEach(function (m) {
      m.parentNode.replaceChild(document.createTextNode(m.textContent), m);
    });
    els.transcript.normalize();
    state.marks = []; state.markAt = -1;
  }

  function focusMark() {
    state.marks.forEach(function (m, i) { m.classList.toggle('current', i === state.markAt); });
    var m = state.marks[state.markAt];
    if (!m) return;
    m.scrollIntoView({ block: 'center' });
    els.searchCount.textContent = (state.markAt + 1) + '/' + state.marks.length;
  }

  function highlight(q) {
    clearMarks();
    if (!q) { els.searchCount.textContent = ''; return; }
    var lower = q.toLowerCase();
    var walker = document.createTreeWalker(els.transcript, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var tag = node.parentNode ? node.parentNode.nodeName : '';
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
        return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    var marks = [];
    nodes.forEach(function (node) {
      var text = node.nodeValue, l = text.toLowerCase(), i = l.indexOf(lower);
      if (i < 0) return;
      var frag = document.createDocumentFragment(), pos = 0;
      while (i >= 0) {
        if (i > pos) frag.appendChild(document.createTextNode(text.slice(pos, i)));
        var m = h('mark', null, text.slice(i, i + q.length));
        frag.appendChild(m);
        marks.push(m);
        pos = i + q.length;
        i = l.indexOf(lower, pos);
      }
      if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
      node.parentNode.replaceChild(frag, node);
    });
    state.marks = marks;
    if (!marks.length) { els.searchCount.textContent = '无匹配'; return; }
    state.markAt = 0;
    focusMark();
  }

  var searchTimer = null;
  els.search.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { highlight(els.search.value.trim()); }, 160);
  });
  els.search.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && state.marks.length) {
      e.preventDefault();
      var d = e.shiftKey ? -1 : 1;
      state.markAt = (state.markAt + d + state.marks.length) % state.marks.length;
      focusMark();
    } else if (e.key === 'Escape') {
      els.search.value = '';
      highlight('');
      els.search.blur();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.nodeName)) {
      e.preventDefault();
      if (!els.search.disabled) els.search.focus();
    } else if (e.key === 'Escape') {
      setDrawer(false);
    }
  });

  /* ---------- chrome ---------- */

  function setDrawer(open) {
    els.sidebar.classList.toggle('open', open);
    els.scrim.hidden = !open;
    els.menuBtn.setAttribute('aria-expanded', String(open));
  }
  els.menuBtn.addEventListener('click', function () { setDrawer(!els.sidebar.classList.contains('open')); });
  els.scrim.addEventListener('click', function () { setDrawer(false); });
  els.nav.addEventListener('click', function (e) {
    var tri = e.target.closest('.nav-tri');
    if (tri) {
      e.preventDefault();
      var who = tri.dataset.user;
      setCollapsedUser(who, !isCollapsedUser(who));
      renderNav();
      return;
    }
    var act = e.target.closest('.nav-del');
    if (act) {
      e.preventDefault();
      var user = findUser(act.dataset.user);
      var conv = user && findConv(user, act.dataset.conv);
      if (!user || !conv) return;
      var restore = act.dataset.on === '1';
      if (!restore) {
        var ok = window.confirm('删除会话「' + conv.title + '」？\n\n只在这台设备的列表里隐藏，随时可以在侧栏底部恢复。');
        if (!ok) return;
      }
      setHiddenId(user, conv, !restore);
      showToast(restore ? '已恢复会话' : '已删除会话（可在侧栏底部恢复）');
      renderNav();
      if (!restore && state.user && state.conv && state.user.id === user.id && state.conv.id === conv.id) {
        var next = firstVisibleConv();
        if (next) location.hash = '#/u/' + enc(next.user.id) + '/c/' + enc(next.conv.id);
        else renderError('所有会话都已删除，可在侧栏底部恢复。', false);
      }
      return;
    }
    if (e.target.closest('a')) setDrawer(false);
  });
  els.foot.addEventListener('click', function (e) {
    if (e.target.closest('.foot-btn')) {
      state.showHidden = !state.showHidden;
      renderNav();
    }
  });
  els.outline.addEventListener('click', function (e) {
    var foot = e.target.closest('.outline-foot-btn');
    if (foot) {
      state.showHiddenRounds = !state.showHiddenRounds;
      renderOutline();
      return;
    }
    var act = e.target.closest('.outline-del');
    if (!act) return;
    e.preventDefault();
    var n = +act.dataset.round;
    var restore = act.dataset.on === '1';
    if (!restore) {
      var ok = window.confirm('删除第 ' + n + ' 轮会话记录？\n\n只在这台设备的轮次列表里隐藏，随时可以在「已删除 · 管理」里恢复。');
      if (!ok) return;
    }
    setRoundHidden(state.user, state.conv, n, !restore);
    showToast(restore ? '已恢复第 ' + n + ' 轮' : '已删除第 ' + n + ' 轮（可在轮次栏底部恢复）');
    var y = window.scrollY;
    renderTranscript();
    renderOutline();
    window.scrollTo(0, Math.min(y, document.documentElement.scrollHeight));
  });
  els.filter.addEventListener('input', renderNav);

  document.addEventListener('click', function () { closePlateMenus(null); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closePlateMenus(null); });

  els.themeBtn.addEventListener('click', function () {
    var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('chat-archive-theme', next); } catch (e) { /* private mode */ }
  });

  function openLightbox(src, alt) {
    els.lightboxImg.src = src;
    els.lightboxImg.alt = alt || '';
    if (els.lightbox.showModal) els.lightbox.showModal();
    else window.open(src, '_blank');
  }
  els.lightbox.addEventListener('click', function (e) {
    if (e.target === els.lightbox || e.target.closest('.lightbox-close')) els.lightbox.close();
  });

  /* ---------- composer: continue asking with DeepSeek (key/settings stay in this browser) ---------- */
  var PROV_KEY = 'chat-archive-provider';
  var EFFORT_KEY = 'chat-archive-deepseek-effort';
  var PROVIDERS = {
    deepseek: {
      label: 'DeepSeek',
      keyName: 'chat-archive-deepseek-key',
      defaultKey: 'REDACTED_API_KEY',
      modelName: 'chat-archive-deepseek-model',
      defaultModel: 'deepseek-flash',
      url: 'https://api.deepseek.com/chat/completions',
      effort: true,
      models: {
        'deepseek-flash': 'DeepSeek-V4.1-Flash',
        'deepseek-v4-pro': 'DeepSeek-V4-Pro'
      }
    },
    minimax: {
      label: 'MiniMax',
      keyName: 'chat-archive-minimax-key',
      defaultKey: 'REDACTED_API_KEY',
      modelName: 'chat-archive-minimax-model',
      defaultModel: 'MiniMax-M4',
      url: 'https://api.minimaxi.com/v1/chat/completions',
      effort: false,
      models: {
        'MiniMax-M4': 'MiniMax-M4',
        'MiniMax-M3.1-Flash': 'MiniMax-M3.1-Flash',
        'MiniMax-M2.7': 'MiniMax-M2.7',
        'MiniMax-M2.7-highspeed': 'MiniMax-M2.7-HighSpeed'
      }
    }
  };
  var EFFORT_LABEL = { low: '低', high: '高', max: '最高' };
  var ds = { busy: false, ctrl: null };
  var cWrap = $('#composerWrap'), cForm = $('#composer'), cInput = $('#composerInput'),
      cSend = $('#composerSend'), cModel = $('#composerModel'), cEffort = $('#composerEffort'),
      cProv = $('.composer-prov'),
      settingsBtn = $('#settingsBtn'), settingsDialog = $('#settingsDialog'),
      settingsForm = $('#settingsForm'), settingsKey = $('#settingsKey'),
      settingsProvider = $('#settingsProvider'), settingsModel = $('#settingsModel'),
      settingsEffort = $('#settingsEffort'), settingsClose = $('#settingsClose'),
      localSec = null;

  function lsGet(k, fallback) { try { return localStorage.getItem(k) || fallback || ''; } catch (e) { return fallback || ''; } }
  function lsSet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* private mode */ } }
  function getProvider() { var v = lsGet(PROV_KEY, 'deepseek'); return PROVIDERS[v] ? v : 'deepseek'; }
  function setProvider(v) { if (PROVIDERS[v]) { lsSet(PROV_KEY, v); syncComposerOpts(); } }
  function getApiKey(p) { p = p || getProvider(); return lsGet(PROVIDERS[p].keyName, '') || PROVIDERS[p].defaultKey; }
  function setApiKey(v, p) { p = p || getProvider(); lsSet(PROVIDERS[p].keyName, v); }
  function getModel(p) {
    p = p || getProvider();
    var v = lsGet(PROVIDERS[p].modelName, PROVIDERS[p].defaultModel);
    return PROVIDERS[p].models[v] ? v : PROVIDERS[p].defaultModel;
  }
  function setModel(v, p) { p = p || getProvider(); if (PROVIDERS[p].models[v]) { lsSet(PROVIDERS[p].modelName, v); syncComposerOpts(); } }
  function getEffort() { var v = lsGet(EFFORT_KEY, 'high'); return EFFORT_LABEL[v] ? v : 'high'; }
  function setEffort(v) { if (EFFORT_LABEL[v]) { lsSet(EFFORT_KEY, v); syncComposerOpts(); } }

  function fillModelOptions(select, p) {
    if (!select) return;
    var cur = getModel(p);
    select.innerHTML = '';
    Object.keys(PROVIDERS[p].models).forEach(function (id) {
      var o = document.createElement('option');
      o.value = id;
      o.textContent = PROVIDERS[p].models[id];
      select.appendChild(o);
    });
    select.value = cur;
  }
  function syncComposerOpts() {
    var p = getProvider();
    if (cProv) cProv.textContent = PROVIDERS[p].label;
    fillModelOptions(cModel, p);
    if (cEffort) {
      cEffort.style.display = PROVIDERS[p].effort ? '' : 'none';
      cEffort.value = getEffort();
    }
  }
  function syncSettingsProvider() {
    var p = settingsProvider ? (PROVIDERS[settingsProvider.value] ? settingsProvider.value : getProvider()) : getProvider();
    if (settingsKey) settingsKey.value = getApiKey(p);
    if (settingsModel) fillModelOptions(settingsModel, p);
    if (settingsEffort) settingsEffort.style.display = PROVIDERS[p].effort ? '' : 'none';
    if (settingsKey) settingsKey.placeholder = PROVIDERS[p].label + ' API Key';
  }

  function openSettings() {
    if (!settingsDialog) return;
    if (settingsProvider) settingsProvider.value = getProvider();
    if (settingsKey) { settingsKey.value = getApiKey(); settingsKey.placeholder = PROVIDERS[getProvider()].label + ' API Key'; }
    if (settingsModel) fillModelOptions(settingsModel, getProvider());
    if (settingsEffort) { settingsEffort.style.display = PROVIDERS[getProvider()].effort ? '' : 'none'; settingsEffort.value = getEffort(); }
    syncComposerOpts();
    if (settingsDialog.showModal) settingsDialog.showModal();
    else settingsDialog.setAttribute('open', '');
    if (settingsKey) setTimeout(function () { try { settingsKey.focus(); } catch (e) { /* ignore */ } }, 30);
  }
  function closeSettings() {
    if (!settingsDialog) return;
    if (settingsDialog.close) settingsDialog.close();
    else settingsDialog.removeAttribute('open');
  }

  // Compact plain-text transcript of the archived conversation, used as context for follow-ups.
  function historyForModel() {
    var msgs = ((state.hist && state.hist.messages) || []).slice().sort(function (a, b) { return a.self_idx - b.self_idx; });
    var lines = [];
    msgs.forEach(function (m) {
      if (m.role === 'user') {
        var t = (m.content || '').trim();
        if (t) lines.push('用户：' + t);
      } else if (m.role === 'approach') {
        var texts = (m.items || []).filter(function (it) { return it.type === 'text' && it.content && it.content.trim(); })
          .map(function (it) { return it.content.replace(/<show_widget>[\s\S]*?<\/show_widget>/g, '（交互图已省略）').trim(); });
        if (texts.length) lines.push('助手：' + texts.join('\n\n'));
      }
    });
    var s = lines.join('\n\n');
    if (s.length > 24000) s = '（更早的对话已省略）\n\n' + s.slice(-24000);
    return s;
  }

  function autoGrow() {
    if (!cInput) return;
    cInput.style.height = 'auto';
    cInput.style.height = Math.min(180, cInput.scrollHeight) + 'px';
  }

  function setSending(on) {
    if (cSend) cSend.disabled = on;
  }

  function resetComposer() {
    if (ds.ctrl) { try { ds.ctrl.abort(); } catch (e) { /* ignore */ } }
    ds.ctrl = null; ds.busy = false; state.chat = []; localSec = null;
    if (cInput) { cInput.value = ''; autoGrow(); }
    setSending(false);
  }

  function getLocalSection() {
    if (localSec && localSec.parentNode) return localSec;
    localSec = h('section', 'round local-round');
    var hd = h('header', 'round-head');
    hd.appendChild(h('h3', 'round-title', '继续提问'));
    hd.appendChild(h('time', 'round-time', fmtTime(Date.now())));
    localSec.appendChild(hd);
    els.transcript.appendChild(localSec);
    return localSec;
  }

  function scrollToBottom() {
    try { window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); }
    catch (e) { window.scrollTo(0, document.documentElement.scrollHeight); }
  }

  function sendFollowup() {
    var text = cInput.value.trim();
    if (!text || ds.busy) return;
    if (!getApiKey()) { openSettings(); showToast('请先在左下角「设置」里填写 API Key'); return; }
    cInput.value = '';
    autoGrow();

    var sec = getLocalSection();
    var ask = h('div', 'ask');
    renderMd(text, ask);
    sec.appendChild(ask);
    state.chat = state.chat || [];
    state.chat.push({ role: 'user', content: text });

    var providerId = getProvider(), P = PROVIDERS[providerId];
    var model = getModel(providerId), effort = P.effort ? getEffort() : null;
    var ans = h('div', 'answer');
    var head = h('div', 'answer-head');
    head.appendChild(h('span', 'model', P.label + ' · ' + P.models[model] + (effort ? ' · 推理' + EFFORT_LABEL[effort] : '')));
    var status = h('span', 'status', '回答中…');
    head.appendChild(status);
    ans.appendChild(head);
    var think = h('details', 'answer-thought');
    think.hidden = true;
    think.appendChild(h('summary', null, '思考过程'));
    var thinkBody = h('div', 'thinking-body');
    think.appendChild(thinkBody);
    ans.appendChild(think);
    var body = h('div', 'local-answer');
    body.style.whiteSpace = 'pre-wrap';
    body.textContent = '正在回答…';
    ans.appendChild(body);
    sec.appendChild(ans);
    scrollToBottom();

    var system = '你是一个中文助手。下面是用户之前与 AI 的对话存档（可能有截断），用户现在会继续提问。请用中文简洁、准确地回答；数学公式用 LaTeX（\\( \\) 或 \\[ \\] 或 $ $）书写。\n\n' + historyForModel();
    var messages = [{ role: 'system', content: system }].concat(state.chat.slice(-12));
    var acc = '';
    var rsn = '';
    var paintAt = 0;
    function paint() {
      var now = Date.now();
      if (now - paintAt < 80) return;
      paintAt = now;
      body.textContent = acc;
      scrollToBottom();
    }

    ds.busy = true; setSending(true);
    var ctrl = new AbortController();
    ds.ctrl = ctrl;
    var done = false;
    function finish(err) {
      if (done) return;
      done = true;
      ds.busy = false; ds.ctrl = null; setSending(false);
      if (err) {
        if (err.name === 'AbortError') {
          if (!acc) { body.textContent = ''; body.appendChild(h('p', 'answer-note', '已停止')); }
          return;
        }
        body.style.whiteSpace = '';
        body.textContent = '';
        body.appendChild(h('p', 'answer-note', '请求失败：' + (err.message || err)));
        status.textContent = '失败';
        return;
      }
      body.style.whiteSpace = '';
      body.textContent = '';
      if (acc.trim()) {
        renderMd(acc, body);
        state.chat.push({ role: 'assistant', content: acc });
        status.textContent = '已完成 · 仅在本机显示';
      } else {
        body.appendChild(h('p', 'answer-note', '（没有返回内容）'));
        status.textContent = '空回答';
      }
      if (sec.parentNode) scrollToBottom();
    }

    var payload = { model: model, stream: true, messages: messages };
    if (effort) payload.reasoning_effort = effort;
    fetch(P.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getApiKey(providerId) },
      body: JSON.stringify(payload),
      signal: ctrl.signal
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) { throw new Error('HTTP ' + res.status + ' · ' + t.slice(0, 200)); });
      }
      var reader = res.body.getReader();
      var dec = new TextDecoder();
      var buf = '';
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) { finish(); return; }
          buf += dec.decode(r.value, { stream: true });
          var i;
          while ((i = buf.indexOf('\n')) >= 0) {
            var line = buf.slice(0, i).trim();
            buf = buf.slice(i + 1);
            if (line.indexOf('data:') !== 0) continue;
            var payload = line.slice(5).trim();
            if (!payload || payload === '[DONE]') continue;
            try {
              var j = JSON.parse(payload);
              var delta = j.choices && j.choices[0] && j.choices[0].delta;
              if (delta && delta.reasoning_content) {
                rsn += delta.reasoning_content;
                think.hidden = false;
                thinkBody.textContent = rsn;
              }
              if (delta && delta.content) { acc += delta.content; paint(); }
            } catch (e) { /* partial JSON */ }
          }
          return pump();
        });
      }
      return pump();
    }).catch(function (err) { finish(err); });
  }

  if (cForm) {
    cForm.addEventListener('submit', function (e) { e.preventDefault(); sendFollowup(); });
    cInput.addEventListener('input', autoGrow);
    cInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendFollowup(); }
    });
    if (cModel) cModel.addEventListener('change', function () { setModel(cModel.value); });
    if (cEffort) cEffort.addEventListener('change', function () { setEffort(cEffort.value); });
    syncComposerOpts();
  }
  if (settingsBtn) settingsBtn.addEventListener('click', openSettings);
  if (settingsClose) settingsClose.addEventListener('click', closeSettings);
  if (settingsDialog) settingsDialog.addEventListener('click', function (e) { if (e.target === settingsDialog) closeSettings(); });
  if (settingsProvider) settingsProvider.addEventListener('change', syncSettingsProvider);
  if (settingsForm) settingsForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var p = settingsProvider ? (PROVIDERS[settingsProvider.value] ? settingsProvider.value : getProvider()) : getProvider();
    setProvider(p);
    if (settingsKey) setApiKey(settingsKey.value.trim(), p);
    if (settingsModel) setModel(settingsModel.value, p);
    if (settingsEffort) setEffort(settingsEffort.value);
    closeSettings();
    showToast('已保存设置（API Key 只保存在本机浏览器）');
  });

  /* ---------- boot ---------- */

  window.addEventListener('hashchange', route);
  fetchJSON(new URL('data/index.json', BASE)).then(function (data) {
    state.archive = data;
    renderNav();
    route();
  }).catch(function (err) {
    renderError('存档索引载入失败：' + err.message, true);
  });
})();
