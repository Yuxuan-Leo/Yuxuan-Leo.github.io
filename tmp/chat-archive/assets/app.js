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
      // Code spans inside a formula were tokenized first; put the original text back,
      // otherwise KaTeX sees the private-use placeholders and throws a ParseError.
      tex = tex.replace(new RegExp(C_OPEN + '(\\d+)' + C_CLOSE, 'g'), function (m, i) { return code[+i]; });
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

  // Standalone inline arrows ($\to$, $\leftarrow$ ...) read better as ordinary text arrows:
  // they inherit the surrounding font size/weight instead of rendering as a tiny math glyph.
  var ARROW_TEX = {
    to: '\u2192', rightarrow: '\u2192', leftarrow: '\u2190', leftrightarrow: '\u2194',
    Rightarrow: '\u21d2', Leftarrow: '\u21d0', Leftrightarrow: '\u21d4',
    longrightarrow: '\u27f6', longleftarrow: '\u27f5', longleftrightarrow: '\u27f7',
    Longrightarrow: '\u27f9', Longleftarrow: '\u27f8', Longleftrightarrow: '\u27fa',
    mapsto: '\u21a6', implies: '\u27f9', iff: '\u27fa'
  };
  function arrowText(tex) {
    var m = /^\s*\\([A-Za-z]+)\s*$/.exec(tex || '');
    return m && ARROW_TEX[m[1]] ? ARROW_TEX[m[1]] : '';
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
        var arrow = item.display ? '' : arrowText(item.tex);
        if (arrow) {
          var asp = h('span', 'tex-arrow');
          asp.textContent = arrow;
          frag.appendChild(asp);
          return;
        }
        var span = h('span');
        try {
          span.innerHTML = window.katex.renderToString(item.tex.replace(D_RE, '\\$').replace(/`/g, ''), { displayMode: item.display, throwOnError: false });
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

  /* ---------- widget shell: mirror the ai.cuhk.edu.cn widget sandbox ---------- */
  var WIDGET_LIB_FILES = { chart: 'assets/vendor/chart.umd.min.js', three: 'assets/vendor/three.min.js' };
  var WIDGET_RUNTIME_FILE = 'assets/widget-runtime.js?v=20261229a';

  function widgetThemeName() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function widgetLibsNeeded(html) {
    var libs = [];
    if (/\bChart\s*[.(]/.test(html)) libs.push('chart');
    if (/\bTHREE\s*\./.test(html)) libs.push('three');
    return libs;
  }

  // The platform wraps each widget in a shell that provides Chart / three / cssVar / isExpanded;
  // exported widget HTML has none of that, so the viewer supplies the same pieces itself.
  function applyWidgetShell(html, theme) {
    var t = theme === 'dark' ? 'dark' : 'light';
    if (/<html\b/i.test(html)) {
      html = html.replace(/<html\b([^>]*)>/i, function (all, attrs) {
        attrs = attrs.replace(/\s+data-theme\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, '');
        return '<html' + attrs + ' data-theme="' + t + '">';
      });
    }
    // 已经包过一次（含 runtime lib 标签）就直接返回，避免重复注入 runtime → 两个实例争夺缩放状态
    if (/data-widget-lib="runtime"/.test(html)) return html;
    var tags = '';
    widgetLibsNeeded(html).forEach(function (n) {
      tags += '<script src="' + WIDGET_LIB_FILES[n] + '" data-widget-lib="' + n + '"><\/script>\n';
    });
    tags += '<script src="' + WIDGET_RUNTIME_FILE + '" data-widget-lib="runtime"><\/script>\n';
    if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, tags + '</head>');
    if (/<body\b/i.test(html)) return html.replace(/<body\b/i, function (m) { return '<head>' + tags + '</head>' + m; });
    return '<head>' + tags + '</head>' + html;
  }

  var widgetLibCache = {};
  function widgetLibSource(name) {
    var file = name === 'runtime' ? WIDGET_RUNTIME_FILE : WIDGET_LIB_FILES[name];
    if (!file) return Promise.resolve('');
    if (!widgetLibCache[file]) {
      widgetLibCache[file] = fetch(new URL(file, BASE)).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status + ' · ' + file);
        return r.text();
      });
    }
    return widgetLibCache[file];
  }

  // For standalone / exported HTML: scripts become inline source so the file works offline.
  function inlineWidgetLibs(html) {
    var re = /<script[^>]*data-widget-lib="([^"]+)"[^>]*><\/script>\n?/gi;
    var names = [], m;
    while ((m = re.exec(html))) names.push(m[1]);
    if (!names.length) return Promise.resolve(html);
    return Promise.all(names.map(widgetLibSource)).then(function (srcs) {
      var map = {};
      names.forEach(function (n, i) { map[n] = srcs[i]; });
      return html.replace(re, function (all, name) {
        return '<script>' + String(map[name]).replace(/<\/script/gi, '<\\/script') + '<\/script>\n';
      });
    });
  }

  function broadcastWidgetTheme(theme) {
    var t = theme === 'dark' ? 'dark' : 'light';
    state.figs.forEach(function (fig) {
      if (fig.frame && fig.frame.contentWindow) {
        try { fig.frame.contentWindow.postMessage({ type: 'theme', theme: t }, '*'); } catch (e) { /* not mounted */ }
      }
    });
  }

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
      if (plateExpanded.fig === fig) {
        fig.frame.addEventListener('load', function () { postExpand(fig, true); }, { once: true });
      }
      fig.frame.srcdoc = applyWidgetShell(renderWidgetMath(html), widgetThemeName()).replace(/<\/body>/i, HEIGHT_SCRIPT + '</body>');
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
        if (plateExpanded.fig === fig) { settleFigure(fig); return; }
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
    exit: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4"/><path d="M15 20v-5h5"/></svg>',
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
      var out = applyWidgetShell(renderWidgetMath(html), widgetThemeName());
      return inlineWidgetLibs(out);
    }).then(function (out) {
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
    exp.title = '全屏查看';
    exp.setAttribute('aria-label', '全屏查看');
    exp.innerHTML = ICONS.expand;
    exp.addEventListener('click', function () { requestPlateExpand(rec); });
    wrap.appendChild(exp);

    var exit = h('button', 'plate-tool plate-exit');
    exit.type = 'button';
    exit.title = '退出全屏（Esc）';
    exit.setAttribute('aria-label', '退出全屏');
    exit.innerHTML = ICONS.exit;
    exit.addEventListener('click', function (ev) { ev.stopPropagation(); exitPlateExpand(); });
    wrap.appendChild(exit);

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

  /* ---------- 全屏查看：原生 fullscreen，失败/不支持回退为浮层 ---------- */
  var plateExpanded = { fig: null, mode: null, backdrop: null };

  function plateBox(fig) {
    return (fig && fig.box) || (fig && fig.root ? fig.root.querySelector('.plate-frame') : null);
  }

  function postExpand(fig, on) {
    if (!fig || !fig.frame || !fig.frame.contentWindow) return;
    try {
      fig.frame.contentWindow.postMessage({ type: 'expand', on: !!on, layoutWidth: fig.baseWidth || 760 }, '*');
    } catch (e) { /* not mounted */ }
  }

  function enterPlateExpand(fig, mode, baseWidth) {
    if (plateExpanded.fig && plateExpanded.fig !== fig) exitPlateExpand();
    var box = plateBox(fig);
    fig.baseWidth = baseWidth || Math.round(box.getBoundingClientRect().width) || 760;
    plateExpanded.fig = fig;
    plateExpanded.mode = mode;
    box.classList.add('is-expanded');
    if (mode === 'overlay') {
      box.classList.add('is-overlay');
      var backdrop = h('div', 'plate-expand-backdrop');
      backdrop.addEventListener('click', exitPlateExpand);
      document.body.appendChild(backdrop);
      plateExpanded.backdrop = backdrop;
    }
    document.body.classList.add('fig-expanded');
    void box.offsetWidth;
    postExpand(fig, true);
  }

  function exitPlateExpand() {
    var fig = plateExpanded.fig;
    if (!fig) return;
    var mode = plateExpanded.mode;
    plateExpanded.fig = null;
    plateExpanded.mode = null;
    var box = plateBox(fig);
    var backdrop = plateExpanded.backdrop;
    plateExpanded.backdrop = null;
    box.classList.remove('is-expanded', 'is-overlay');
    document.body.classList.remove('fig-expanded');
    if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    postExpand(fig, false);
    if (mode === 'native' && document.fullscreenElement) {
      try { document.exitFullscreen(); } catch (e) { /* ignore */ }
    }
  }

  function requestPlateExpand(fig) {
    if (plateExpanded.fig === fig) { exitPlateExpand(); return; }
    if (plateExpanded.fig) exitPlateExpand();
    closePlateMenus();
    mountFigure(fig);
    var box = plateBox(fig);
    var baseWidth = fig.baseWidth = Math.round(box.getBoundingClientRect().width) || 760;
    if (!box.requestFullscreen) { enterPlateExpand(fig, 'overlay', baseWidth); return; }
    var p = null;
    try { p = box.requestFullscreen(); } catch (e) { enterPlateExpand(fig, 'overlay', baseWidth); return; }
    if (p && p.then) {
      p.then(function () { enterPlateExpand(fig, 'native', baseWidth); }).catch(function () { enterPlateExpand(fig, 'overlay', baseWidth); });
    } else {
      enterPlateExpand(fig, 'native', baseWidth);
    }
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
    var rec = { n: n, url: url, title: title, model: ap.approach_id, root: root, box: box, frame: frame, mounted: false, load: load };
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
        var shell = '<!doctype html><html lang="zh"><head><meta charset="utf-8"><style>' + theme +
          '</style><style>html,body{margin:0;background:var(--surface-0,#fff)}body{padding:8px}</style></head><body><div id="widget-root">' +
          w.code + '</div></body></html>';
        return shell;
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
        var wt = m[1] != null ? m[1] : m[2];
        var wa = m[2] != null ? '' : arrowText(wt);
        if (wa) {
          span.textContent = wa;
          frag.appendChild(span);
          last = m.index + m[0].length;
          continue;
        }
        try {
          span.innerHTML = window.katex.renderToString((m[1] != null ? m[1] : m[2]).replace(/`/g, ''), {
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
      var ksource = document.getElementById('katex-css');
      if (ksource) {
        var lk = doc.createElement('style');
        lk.setAttribute('data-katex-link', '');
        lk.textContent = ksource.textContent;
        doc.head.appendChild(lk);
      } else {
        var lk = doc.createElement('link');
        lk.rel = 'stylesheet';
        lk.href = new URL('assets/vendor/katex.min.css', BASE).href + '?v=20270102a';
        lk.setAttribute('data-katex-link', '');
        doc.head.appendChild(lk);
      }
    }
    return '<!doctype html>\n' + doc.documentElement.outerHTML;
  }

  var SNAP_SCRIPT = '<script>window.addEventListener("message",function(e){var d=e.data;if(!d||d.type!=="fig-height"||!e.source)return;var fs=document.querySelectorAll(".plate iframe");for(var i=0;i<fs.length;i++){if(fs[i].contentWindow===e.source){var h=Math.max(60,Math.min(12000,Math.round(+d.h||0)));fs[i].style.height=h+"px";return;}}});<\/script>';

  function downloadHtml(button) {
    if (!state.idx || !state.conv) return;
    var isIcon = button && button.classList.contains('icon-btn');
    if (button) {
      button.disabled = true;
      if (isIcon) button.setAttribute('aria-busy', 'true');
      else button.textContent = '正在打包…';
    }
    var restore = function () {
      if (button) {
        button.disabled = false;
        if (isIcon) button.removeAttribute('aria-busy');
        else button.textContent = '下载 HTML';
      }
    };
    var clone = els.transcript.cloneNode(true);
    $$('.btn-download', clone).forEach(function (b) { b.remove(); });
    var jobs = [inlineImages(clone)];
    $$('figure.plate', clone).forEach(function (pl) {
      var rec = state.figs.filter(function (f) { return 'fig' + f.n === pl.id; })[0];
      var fr = pl.querySelector('iframe');
      if (!rec || !fr) return;
      jobs.push(rec.load().then(function (html) {
        return inlineWidgetLibs(applyWidgetShell(renderWidgetMath(html), widgetThemeName()));
      }).then(function (out) {
        fr.setAttribute('srcdoc', out.replace(/<\/body>/i, HEIGHT_SCRIPT + '</body>'));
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
          var kit = function () { return '<style>' + css[1] + '</style>'; };
          fr.setAttribute('srcdoc', s.replace(/<link[^>]*data-katex-link[^>]*>/, kit)
            .replace(/<style data-katex-link[^>]*>[\s\S]*?<\/style>/, kit));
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
      tri.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 4.4 6 8l3.8-3.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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

  var downloadBtnEl = $('#downloadBtn');
  if (downloadBtnEl) downloadBtnEl.addEventListener('click', function () { downloadHtml(downloadBtnEl); });

  els.themeBtn.addEventListener('click', function () {
    var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('chat-archive-theme', next); } catch (e) { /* private mode */ }
    broadcastWidgetTheme(next);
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

  /* ---------- usage stats (bottom-left box) ---------- */
  var usageBtn = $('#usageBtn'), usageDialog = $('#usageDialog'), usageBody = $('#usageBody'),
      usageClose = $('#usageClose'), usageRange = $('#usageRange');
  var USAGE_COLORS = ['#185fa5', '#0f766e', '#b45309', '#7c3aed', '#be123c'];
  var usageLoaded = null;

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function fmtCompact(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return String(Math.round(n));
  }
  function niceMax(max) {
    if (!(max > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log10(max)));
    var n = max / p;
    var steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8];
    var m = 10;
    for (var i = 0; i < steps.length; i++) { if (n <= steps[i]) { m = steps[i]; break; } }
    return m * p;
  }
  function mixHex(hex, withHex, amt) {
    function p(h, i) { return parseInt(h.slice(i, i + 2), 16); }
    var r = Math.round(p(hex, 1) * (1 - amt) + p(withHex, 1) * amt);
    var g = Math.round(p(hex, 3) * (1 - amt) + p(withHex, 3) * amt);
    var b = Math.round(p(hex, 5) * (1 - amt) + p(withHex, 5) * amt);
    return '#' + [r, g, b].map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  }
﻿  var usageData = null, usageRangeId = '3d', usageSelDay = null;
  function usageBucketValue(u, type, bucket, metric) {
    if (type === 'hour') return (u.hourly && u.hourly[bucket] && u.hourly[bucket][metric]) || 0;
    if (type === 'month') {
      var s = 0;
      if (u.daily) {
        for (var k in u.daily) { if (k.slice(0, 7) === bucket) s += (u.daily[k][metric] || 0); }
      }
      return s;
    }
    return (u.daily && u.daily[bucket] && u.daily[bucket][metric]) || 0;
  }
  function usageBucketSum(users, type, bucket, metric) {
    return users.reduce(function (s, u) { return s + usageBucketValue(u, type, bucket, metric); }, 0);
  }
  function usageBucketLabel(type, key) {
    if (type === 'hour') return key.slice(11, 13) + ':00';
    if (type === 'month') return key;
    return key.slice(5);
  }
  function usageSpark(vals, color) {
    var W = 96, H = 34, pad = 5;
    var maxV = Math.max.apply(null, vals.concat([1]));
    var minV = Math.min.apply(null, vals.concat([0]));
    var range = maxV - minV || 1;
    function xy(v, i) {
      var x = pad + (W - pad * 2) * (vals.length > 1 ? i / (vals.length - 1) : 0.5);
      var y = H - pad - (H - pad * 2) * (v - minV) / range;
      return [x, y];
    }
    var pts = vals.map(function (v, i) { var p = xy(v, i); return p[0].toFixed(1) + ',' + p[1].toFixed(1); });
    var area = pts.slice().concat([(W - pad).toFixed(1) + ',' + (H - pad), pad + ',' + (H - pad)]).join(' ');
    var dots = vals.map(function (v, i) {
      var p = xy(v, i);
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === vals.length - 1 ? 3 : 2) + '" fill="' + color + '"/>';
    }).join('');
    return '<svg class="usage-spark" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' +
      '<polygon points="' + area + '" fill="' + color + '" opacity=".12"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' + dots + '</svg>';
  }
  function kpiTile(kind, label, raw, color, icon, sub, spark) {
    return '<div class="usage-kpi" style="--kpi:' + color + '">' +
      '<span class="kpi-ico" aria-hidden="true">' + icon + '</span>' +
      '<span class="kpi-body"><span class="kpi-label">' + label + '</span>' +
      '<strong class="kpi-num" data-kind="' + kind + '" data-raw="' + raw + '">0</strong>' +
      '<span class="kpi-sub">' + (sub || '') + '</span></span>' +
      (spark ? '<span class="kpi-spark">' + spark + '</span>' : '') + '</div>';
  }
  function animateKpis() {
    if (!usageBody) return;
    var nodes = $$('.kpi-num', usageBody);
    var t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / 750);
      var e = 1 - Math.pow(1 - k, 3);
      nodes.forEach(function (n) {
        var raw = Number(n.getAttribute('data-raw')) || 0;
        var kind = n.getAttribute('data-kind');
        if (kind === 'cost') n.textContent = '¥' + (raw * e).toFixed(2);
        else if (kind === 'tokens') n.textContent = fmtCompact(raw * e) + ' tokens';
        else n.textContent = Math.round(raw * e) + ' 次';
      });
      if (k < 1) requestAnimationFrame(step);
    }
    if (!window.matchMedia || !matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(step);
  }
  function usageShiftDay(key, delta) {
    var d = new Date(key + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  }
  function usageDayBars(day, users, metric, prefix) {
    var W = 900, rowH = 46, pad = 14, left = 132, right = 126;
    var H = pad * 2 + users.length * rowH;
    var plotW = W - left - right;
    var vals = users.map(function (u) { return (u.daily && u.daily[day] && u.daily[day][metric]) || 0; });
    var maxV = Math.max.apply(null, vals.concat([0])) || 1;
    var defs = '';
    users.forEach(function (u, j) {
      var base = USAGE_COLORS[j % USAGE_COLORS.length];
      defs += '<linearGradient id="uh-' + prefix + '-' + j + '" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="' + base + '"/>' +
        '<stop offset="1" stop-color="' + mixHex(base, '#ffffff', 0.32) + '"/></linearGradient>';
    });
    var parts = [];
    for (var g = 0; g <= 4; g++) {
      var gx = left + plotW * g / 4;
      parts.push('<line x1="' + gx.toFixed(1) + '" y1="' + (pad - 2) + '" x2="' + gx.toFixed(1) + '" y2="' + (H - pad + 2) + '" class="usage-vgrid"/>');
    }
    users.forEach(function (u, j) {
      var y = pad + j * rowH;
      var val = vals[j];
      var bh = 26;
      var by = y + (rowH - bh) / 2;
      var bw = val > 0 ? Math.max(4, plotW * val / maxV) : 0;
      var txt = metric === 'cost' ? '¥' + val.toFixed(2) : metric === 'tokens' ? fmtCompact(val) : String(Math.round(val));
      parts.push('<text x="' + (left - 12) + '" y="' + (y + rowH / 2 + 5.5) + '" text-anchor="end" class="usage-name-s">' + escHtml(u.name) + '</text>');
      parts.push('<rect x="' + left + '" y="' + by.toFixed(1) + '" width="' + plotW.toFixed(1) + '" height="' + bh + '" rx="13" class="usage-track"/>');
      if (val > 0) {
        parts.push('<rect class="usage-hbar" x="' + left + '" y="' + by.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh +
          '" rx="13" fill="url(#uh-' + prefix + '-' + j + ')" style="animation-delay:' + (j * 70) + 'ms"><title>' +
          escHtml(u.name + ' · ' + day + ' · ' + txt) + '</title></rect>');
      }
      parts.push('<text x="' + (W - 4) + '" y="' + (y + rowH / 2 + 5.5) + '" text-anchor="end" class="usage-val">' + escHtml(txt) + '</text>');
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="usage-svg" role="img" aria-label="按用户条形图"><defs>' + defs + '</defs>' + parts.join('') + '</svg>';
  }
  function renderUsageDayMode(rg, rangeId) {
    var users = usageData.users || [];
    var days = rg.buckets || [];
    var sel = days.length ? days[days.length - 1] : null;
    if (usageSelDay && days.indexOf(usageSelDay) >= 0) sel = usageSelDay;
    if (!sel) return;
    usageSelDay = sel;
    $$('.usage-tab', usageBody).forEach(function (b) {
      var on = b.getAttribute('data-range') === rangeId;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var keys = ['tokens', 'requests', 'cost'];
    var tot = { tokens: 0, requests: 0, cost: 0 }, ptot = { tokens: 0, requests: 0, cost: 0 };
    var prevDay = usageShiftDay(sel, -1);
    users.forEach(function (u) {
      var x = (u.daily && u.daily[sel]) || {};
      var y = (u.daily && u.daily[prevDay]) || {};
      keys.forEach(function (m) { tot[m] += x[m] || 0; ptot[m] += y[m] || 0; });
    });
    function delta(key) {
      var a = tot[key], b = ptot[key];
      if (!b) return a > 0 ? '前日 0' : '当日无记录';
      var d = (a - b) / b * 100;
      return '<span class="kpi-delta ' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '↑' : '↓') + ' ' + Math.abs(d).toFixed(1) + '%</span> 较前日';
    }
    var icoTok = '<svg viewBox="0 0 20 20" width="18" height="18"><path d="M3 14l4-4 3 2 5-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var icoReq = '<svg viewBox="0 0 20 20" width="18" height="18"><path d="M11 2L4 11h5l-1 7 7-9h-5l1-7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    var icoCost = '<svg viewBox="0 0 20 20" width="18" height="18"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 7l3 4 3-4M10 11v4M7.5 12h5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    var serTok = days.map(function (d) { return usageBucketSum(users, 'day', d, 'tokens'); });
    var serReq = days.map(function (d) { return usageBucketSum(users, 'day', d, 'requests'); });
    var serCost = days.map(function (d) { return usageBucketSum(users, 'day', d, 'cost'); });
    var kpis = '<div class="usage-kpis">' +
      kpiTile('tokens', 'Token 用量', Math.round(tot.tokens), '#185fa5', icoTok, delta('tokens'), usageSpark(serTok, '#185fa5')) +
      kpiTile('requests', '请求次数', Math.round(tot.requests), '#0f766e', icoReq, delta('requests'), usageSpark(serReq, '#0f766e')) +
      kpiTile('cost', '消费金额', tot.cost, '#b45309', icoCost, delta('cost'), usageSpark(serCost, '#b45309')) + '</div>';
    var legend = '<div class="usage-legend">' + users.map(function (u, j) {
      return '<span class="usage-key"><i style="background:' + USAGE_COLORS[j % USAGE_COLORS.length] + '"></i>' + escHtml(u.name) + '</span>';
    }).join('') + '</div>';
    var cards = [['tokens', 'Token 用量'], ['requests', '请求次数'], ['cost', '消费金额']].map(function (m) {
      var key = m[0], label = m[1];
      var tv = key === 'cost' ? '¥' + tot.cost.toFixed(2) : key === 'tokens' ? fmtCompact(tot.tokens) + ' tokens' : Math.round(tot.requests) + ' 次';
      return '<section class="usage-card"><div class="usage-card-head"><h3>' + label + '</h3><b>' + escHtml(tv) + '</b></div>' +
        usageDayBars(sel, users, key, key) + '</section>';
    }).join('');
    var rows = users.map(function (u, j) {
      var x = (u.daily && u.daily[sel]) || {};
      return '<tr><td><i class="usage-dot" style="background:' + USAGE_COLORS[j % USAGE_COLORS.length] + '"></i>' + escHtml(u.name) + '</td><td>' +
        (x.tokens || 0).toLocaleString('en-US') + '</td><td>' + (x.requests || 0) + '</td><td>¥' + (x.cost || 0).toFixed(2) + '</td></tr>';
    }).join('');
    var subtabs = days.length > 1 ? '<div class="usage-subtabs" role="tablist" aria-label="日期">' + days.map(function (d) {
      return '<button class="usage-subtab' + (d === sel ? ' is-active' : '') + '" type="button" data-day="' + escHtml(d) + '" aria-selected="' + (d === sel ? 'true' : 'false') + '">' + escHtml(d.slice(5)) + '</button>';
    }).join('') + '</div>' : '';
    var rangeLabel = rg.label || rangeId;
    var body = $('#usageDayBody');
    if (!body) return;
    body.innerHTML = subtabs + kpis + legend + '<div class="usage-charts">' + cards + '</div>' +
      '<table class="usage-table"><thead><tr><th>' + escHtml(sel) + ' 明细 · ' + escHtml(rangeLabel) + '</th><th>Token</th><th>请求</th><th>消费</th></tr></thead><tbody>' +
      rows + '</tbody></table>' + (usageData.note ? '<p class="usage-note">' + escHtml(usageData.note) + '</p>' : '');
    animateKpis();
    var st = $('.usage-subtabs', usageBody);
    if (st) st.addEventListener('click', function (e) {
      var b = e.target.closest('.usage-subtab');
      if (b) { usageSelDay = b.getAttribute('data-day'); renderUsageRange(rangeId); }
    });
  }
  function usageStackBars(rg, users, metric, prefix) {
    var buckets = rg.buckets || [], type = rg.type || 'day';
    var W = 900, H = 300, L = 62, R = 12, T = 26, B = 34;
    var plotW = W - L - R, plotH = H - T - B;
    var n = buckets.length;
    var totals = buckets.map(function (b) { return usageBucketSum(users, type, b, metric); });
    var maxV = niceMax(Math.max.apply(null, totals.concat([1])));
    var parts = [], defs = '';
    users.forEach(function (u, j) {
      var base = USAGE_COLORS[j % USAGE_COLORS.length];
      defs += '<linearGradient id="ug-' + prefix + '-' + j + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + mixHex(base, '#ffffff', 0.3) + '"/>' +
        '<stop offset="1" stop-color="' + base + '"/></linearGradient>';
    });
    for (var gy = 0; gy <= 4; gy++) {
      var v = maxV * gy / 4;
      var y = T + plotH - plotH * gy / 4;
      parts.push('<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + (W - R) + '" y2="' + y.toFixed(1) + '" class="usage-grid' + (gy === 0 ? ' usage-grid-base' : '') + '"/>');
      if (gy > 0) {
        parts.push('<text x="' + (L - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="usage-tick">' +
          escHtml(metric === 'cost' ? '¥' + fmtCompact(v) : fmtCompact(v)) + '</text>');
      }
    }
    var slot = plotW / Math.max(1, n);
    var bw = Math.min(64, Math.max(5, slot * (n > 16 ? 0.5 : 0.46)));
    var showTotals = n <= 12;
    var labelEvery = n <= 24 ? 1 : Math.ceil(n / 12);
    buckets.forEach(function (b, i) {
      var x0 = L + slot * i + (slot - bw) / 2;
      var acc = 0;
      users.forEach(function (u, j) {
        var val = usageBucketValue(u, type, b, metric);
        if (val <= 0) return;
        var yy = T + plotH - plotH * (acc + val) / maxV;
        acc += val;
        var hAdj = Math.max(1.5, plotH * val / maxV - 2);
        var txt = metric === 'cost' ? '¥' + val.toFixed(2) : fmtCompact(val);
        parts.push('<rect class="usage-seg" x="' + x0.toFixed(2) + '" y="' + yy.toFixed(2) + '" width="' + bw.toFixed(2) + '" height="' + hAdj.toFixed(2) +
          '" rx="3" fill="url(#ug-' + prefix + '-' + j + ')" style="animation-delay:' + Math.min(400, i * 18 + j * 25) + 'ms"><title>' +
          escHtml(u.name + ' · ' + b + ' · ' + txt) + '</title></rect>');
      });
      if (showTotals || i === n - 1) {
        var tot = totals[i];
        if (tot > 0) {
          var top = T + plotH - plotH * tot / maxV;
          var totTxt = metric === 'cost' ? '¥' + tot.toFixed(1) : fmtCompact(tot);
          parts.push('<text x="' + (x0 + bw / 2).toFixed(2) + '" y="' + (top - 7).toFixed(2) + '" text-anchor="middle" class="usage-total">' + escHtml(totTxt) + '</text>');
        }
      }
      if (i % labelEvery === 0 || i === n - 1) {
        parts.push('<text x="' + (x0 + bw / 2).toFixed(2) + '" y="' + (H - 10) + '" text-anchor="middle" class="usage-tick usage-day">' + escHtml(usageBucketLabel(type, b)) + '</text>');
      }
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="usage-svg" role="img" aria-label="按时间维度的堆叠柱状图"><defs>' + defs + '</defs>' + parts.join('') + '</svg>';
  }
  function renderUsageRange(rangeId) {
    if (usageRangeId !== rangeId) usageSelDay = null;
    usageRangeId = rangeId;
    var users = usageData.users || [];
    var rg = (usageData.ranges || {})[rangeId];
    if (!rg) return;
    if (rg.type === 'day' && (rangeId === '24h' || rangeId === '3d')) { renderUsageDayMode(rg, rangeId); return; }
    $$('.usage-tab', usageBody).forEach(function (b) {
      var on = b.getAttribute('data-range') === rangeId;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var type = rg.type || 'day';
    var buckets = rg.buckets || [];
    var keys = ['tokens', 'requests', 'cost'];
    var tot = { tokens: 0, requests: 0, cost: 0 }, ptot = { tokens: 0, requests: 0, cost: 0 };
    buckets.forEach(function (b) { keys.forEach(function (m) { tot[m] += usageBucketSum(users, type, b, m); }); });
    (rg.prev || []).forEach(function (b) { keys.forEach(function (m) { ptot[m] += usageBucketSum(users, type, b, m); }); });
    var prevLabel = rangeId === '24h' ? '较昨日同时段' : rangeId === '1y' ? '较上一年' : '较上一周期';
    function delta(key) {
      var a = tot[key], b = ptot[key];
      if (!b) return a > 0 ? '上一周期 0' : '该时段无记录';
      var d = (a - b) / b * 100;
      return '<span class="kpi-delta ' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '↑' : '↓') + ' ' + Math.abs(d).toFixed(1) + '%</span> ' + prevLabel;
    }
    var icoTok = '<svg viewBox="0 0 20 20" width="18" height="18"><path d="M3 14l4-4 3 2 5-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var icoReq = '<svg viewBox="0 0 20 20" width="18" height="18"><path d="M11 2L4 11h5l-1 7 7-9h-5l1-7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    var icoCost = '<svg viewBox="0 0 20 20" width="18" height="18"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 7l3 4 3-4M10 11v4M7.5 12h5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    var serTok = buckets.map(function (b) { return usageBucketSum(users, type, b, 'tokens'); });
    var serReq = buckets.map(function (b) { return usageBucketSum(users, type, b, 'requests'); });
    var serCost = buckets.map(function (b) { return usageBucketSum(users, type, b, 'cost'); });
    var kpis = '<div class="usage-kpis">' +
      kpiTile('tokens', 'Token 用量', Math.round(tot.tokens), '#185fa5', icoTok, delta('tokens'), usageSpark(serTok, '#185fa5')) +
      kpiTile('requests', '请求次数', Math.round(tot.requests), '#0f766e', icoReq, delta('requests'), usageSpark(serReq, '#0f766e')) +
      kpiTile('cost', '消费金额', tot.cost, '#b45309', icoCost, delta('cost'), usageSpark(serCost, '#b45309')) + '</div>';
    var legend = '<div class="usage-legend">' + users.map(function (u, j) {
      return '<span class="usage-key"><i style="background:' + USAGE_COLORS[j % USAGE_COLORS.length] + '"></i>' + escHtml(u.name) + '</span>';
    }).join('') + '</div>';
    var cards = [['tokens', 'Token 用量'], ['requests', '请求次数'], ['cost', '消费金额']].map(function (m) {
      var key = m[0], label = m[1];
      var tv = key === 'cost' ? '¥' + tot.cost.toFixed(2) : key === 'tokens' ? fmtCompact(tot.tokens) + ' tokens' : Math.round(tot.requests) + ' 次';
      return '<section class="usage-card"><div class="usage-card-head"><h3>' + label + '</h3><b>' + escHtml(tv) + '</b></div>' +
        usageStackBars(rg, users, key, key) + '</section>';
    }).join('');
    var rows = users.map(function (u, j) {
      var t = { tokens: 0, requests: 0, cost: 0 };
      buckets.forEach(function (b) { keys.forEach(function (m) { t[m] += usageBucketValue(u, type, b, m); }); });
      return '<tr><td><i class="usage-dot" style="background:' + USAGE_COLORS[j % USAGE_COLORS.length] + '"></i>' + escHtml(u.name) + '</td><td>' +
        t.tokens.toLocaleString('en-US') + '</td><td>' + t.requests + '</td><td>¥' + t.cost.toFixed(2) + '</td></tr>';
    }).join('');
    var rangeLabel = rg.label || rangeId;
    var body = $('#usageDayBody');
    if (!body) return;
    body.innerHTML = kpis + legend + '<div class="usage-charts">' + cards + '</div>' +
      '<table class="usage-table"><thead><tr><th>' + escHtml(rangeLabel) + ' 明细</th><th>Token</th><th>请求</th><th>消费</th></tr></thead><tbody>' +
      rows + '</tbody></table>' + (usageData.note ? '<p class="usage-note">' + escHtml(usageData.note) + '</p>' : '');
    animateKpis();
  }
  function renderUsage(data) {
    usageData = data;
    var users = data.users || [];
    var ranges = data.ranges || {};
    var ids = Object.keys(ranges);
    usageRange.textContent = users.length + ' 位用户 · 统计日 01:00 起 · 北京时间 · ' + (data.currency || 'CNY');
    usageBody.innerHTML = '<div class="usage-tabs" role="tablist" aria-label="时间范围">' +
      ids.map(function (id) {
        return '<button class="usage-tab" type="button" role="tab" data-range="' + escHtml(id) + '" aria-selected="false">' + escHtml(ranges[id].label || id) + '</button>';
      }).join('') + '</div><div class="usage-day-body" id="usageDayBody"></div>';
    var tabs = $('.usage-tabs', usageBody);
    if (tabs) tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.usage-tab');
      if (b) renderUsageRange(b.getAttribute('data-range'));
    });
    renderUsageRange('3d');
  }
  function openUsage() {
    if (!usageDialog) return;
    if (usageDialog.showModal) { if (!usageDialog.open) usageDialog.showModal(); }
    else usageDialog.setAttribute('open', '');
    if (usageLoaded) return;
    usageLoaded = fetchJSON(new URL('data/usage.json', BASE)).then(function (d) {
      renderUsage(d);
    }).catch(function (err) {
      usageLoaded = null;
      usageBody.innerHTML = '<p class="state error">用量数据载入失败：' + escHtml(err.message) + '</p>';
    });
  }
  if (usageBtn) usageBtn.addEventListener('click', openUsage);
  if (usageClose) usageClose.addEventListener('click', function () { usageDialog.close(); });
  if (usageDialog) usageDialog.addEventListener('click', function (e) { if (e.target === usageDialog) usageDialog.close(); });

  /* ---------- 全屏查看的全局事件 ---------- */

  document.addEventListener('fullscreenchange', function () {
    if (!plateExpanded.fig) return;
    if (plateExpanded.mode === 'native' && document.fullscreenElement !== plateBox(plateExpanded.fig)) exitPlateExpand();
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && plateExpanded.fig) exitPlateExpand();
  });
  window.addEventListener('resize', function () {
    if (plateExpanded.fig) postExpand(plateExpanded.fig, true);
  });

  /* ---------- boot ---------- */

  window.addEventListener('hashchange', function () {
    if (plateExpanded.fig) exitPlateExpand();
    route();
  });
  fetchJSON(new URL('data/index.json', BASE)).then(function (data) {
    state.archive = data;
    renderNav();
    route();
  }).catch(function (err) {
    renderError('存档索引载入失败：' + err.message, true);
  });
})();
