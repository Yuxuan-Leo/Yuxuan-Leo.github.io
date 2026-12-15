/* LeetCode 动图页：渲染卡片、分类筛选、深浅主题切换 */
(function () {
  var DATA = (window.LEETCODE || []).slice();
  var grid = document.getElementById("grid");
  var empty = document.getElementById("empty");
  var tagsBox = document.getElementById("tags");
  var subBox = null;
  var activeMethod = "全部";
  var activeMid = "";
  var activeLeaf = "";
  var countBox = document.getElementById("count");
  var active = "全部";
  var openIndex = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function mediaEl(item) {
    var src = item.media || "";
    if (/\.(mp4|webm|mov)$/i.test(src)) {
      return '<video src="' + esc(src) + '" autoplay loop muted playsinline></video>';
    }
    return '<img src="' + esc(src) + '" alt="' + esc(item.title) + ' 动图" loading="lazy" decoding="async">';
  }


  function syncTheme(doc) {
    try {
      // 动图始终用浅色（深色底会显得太闷）
      doc.documentElement.setAttribute("data-theme", "light");
    } catch (e) {}
  }

  function syncAllFrames() {
    [].forEach.call(document.querySelectorAll("iframe"), function (f) {
      try { syncTheme(f.contentDocument); } catch (e) {}
    });
  }

  if (window.MutationObserver) {
    new MutationObserver(syncAllFrames).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  function linkEl(item) {
    var links = item.links && item.links.length
      ? item.links
      : (item.url ? [{ label: "LeetCode · " + item.id, url: item.url }] : []);
    if (!links.length) return "";
    return '<p class="f-links">' + links.map(function (l) {
      return '<a class="lc" href="' + esc(l.url) + '" target="_blank" rel="noopener">' +
        esc(l.label) + ' <span aria-hidden="true">↗</span></a>';
    }).join('<span class="f-links-sep">/</span>') + "</p>";
  }

  function timeEl(item) {
    var bits = [];
    if (item.created) bits.push("创建 " + item.created);
    if (item.updated && item.updated !== item.created) bits.push("更新 " + item.updated);
    return bits.length ? '<p class="f-times">' + esc(bits.join("  ·  ")) + "</p>" : "";
  }


  function tileEl(item, idx) {
    return '<button class="tile-card" type="button" data-open="' + idx + '">' +
      '<span class="tc-top">' +
        (item.tag ? '<span class="tag">' + esc(item.tag) + "</span>" : "") +
        (item.method ? '<span class="pid pid-m">' + esc(item.method) + "</span>" : "") +
        (item.id ? '<span class="pid">' + esc(item.id) + "</span>" : "") +
      "</span>" +
      '<strong class="tc-title">' + esc(item.title) + "</strong>" +
      '<span class="tc-brief">' + esc(item.brief || item.note || "") + "</span>" +
      '<span class="tc-foot"><span>' + (item.demo ? "点开看动图" : "点开看详情") + "</span>" +
        (item.created ? '<span class="tc-time">' + esc(item.created) + "</span>" : "") + "</span>" +
    "</button>";
  }

  function featureEl(item) {
    var link = linkEl(item);
    var steps = item.steps && item.steps.length
      ? '<ol class="f-steps">' + item.steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>"
      : "";
    var ioList = item.io ? (Array.isArray(item.io) ? item.io : [item.io]) : [];
    var io = ioList.length
      ? '<div class="f-io">' + ioList.map(function (g) {
          return '<div class="io-grp">' +
            (g.label ? '<p class="io-l">' + esc(g.label) + "</p>" : "") +
            '<div class="io-row"><span class="io-k">输入</span><pre>' + esc(g.input) + "</pre></div>" +
            '<div class="io-row"><span class="io-k">输出</span><pre>' + esc(g.output) + "</pre></div>" +
          "</div>";
        }).join("") + "</div>"
      : "";
    var fig = item.example
      ? '<figure class="f-example"><img src="' + esc(item.example) + '" alt="题目示例图" loading="lazy"><figcaption>' + esc(item.exampleCap || "") + "</figcaption></figure>"
      : "";
    var side = fig + io;
    var headClass = side ? "f-head" : "f-head no-side";
    return (
      '<article class="feature">' +
        '<div class="' + headClass + '">' +
        '<div class="f-copy">' +
          '<p class="f-meta">' +
            (item.tag ? '<span class="tag">' + esc(item.tag) + "</span>" : "") +
            (item.id ? '<span class="pid">' + esc(item.id) + "</span>" : "") +
            (item.method ? '<span class="pid pid-m">' + esc(item.method) + "</span>" : "") +
          "</p>" +
          "<h2>" + esc(item.title) + "</h2>" +
          (item.brief ? '<p class="f-brief">' + esc(item.brief) + "</p>" : "") +
          steps +
          (item.note ? '<p class="f-note">' + esc(item.note) + "</p>" : "") +
          link +
          timeEl(item) +
        "</div>" +
        (side ? '<div class="f-side">' + side + "</div>" : "") +
        "</div>" +
        '<div class="f-demo">' +
          '<iframe src="' + esc(item.demo + (item.demo.indexOf("?") >= 0 ? "&" : "?") + "t=" + Date.now()) + '" title="' + esc(item.title) + ' 递归动画" loading="lazy" scrolling="no"></iframe>' +
        "</div>" +
      "</article>"
    );
  }

  function cardEl(item) {
    var link = linkEl(item);
    return (
      '<article class="card">' +
        '<div class="card-media">' + mediaEl(item) + "</div>" +
        '<div class="card-body">' +
          '<p class="f-meta">' +
            (item.tag ? '<span class="tag">' + esc(item.tag) + "</span>" : "") +
            (item.id ? '<span class="pid">' + esc(item.id) + "</span>" : "") +
          "</p>" +
          "<h2>" + esc(item.title) + "</h2>" +
          (item.note ? "<p>" + esc(item.note) + "</p>" : "") +
          link +
        "</div>" +
      "</article>"
    );
  }

  function render() {
    var list = DATA.filter(function (it) {
      var p = it.path || [it.tag];
      var okTag = active === "全部" || p[0] === active;
      var okMid = !activeMid || p[1] === activeMid;
      var okLeaf = !activeLeaf || p[2] === activeLeaf;
      var okMethod = activeMethod === "全部" || it.method === activeMethod;
      return okTag && okMid && okLeaf && okMethod;
    });
    if (openIndex !== null && DATA[openIndex]) {
      grid.classList.add("detail");
      grid.innerHTML = '<div class="detail-bar"><button class="back-btn" type="button" id="backBtn">← 全部</button>' +
        '<span class="detail-hint">' + esc(DATA[openIndex].title) + "</span></div>" + featureEl(DATA[openIndex]);
    } else {
      grid.classList.remove("detail");
      grid.innerHTML = list.map(function (it) { return tileEl(it, DATA.indexOf(it)); }).join("");
    }
    // iframe 内容会随示例切换而变高，持续量高，避免底部控制条被裁掉
    function fitFrame(f) {
      try {
        var d = f.contentDocument;
        if (!d || !d.body) return;
        var h = Math.max(d.documentElement.scrollHeight, d.body.scrollHeight, d.body.offsetHeight);
        if (h > 200 && Math.abs(h - (parseInt(f.style.height, 10) || 0)) > 4) f.style.height = h + "px";
      } catch (e) {}
    }
    window.addEventListener("message", function (ev) {
    var d = ev.data || {};
    if (d.type === "demo-height" && typeof d.h === "number" && d.h > 80) {
      [].forEach.call(document.querySelectorAll(".f-demo iframe"), function (f) { f.style.height = d.h + "px"; });
    }
  });
  function fitAll() { [].forEach.call(document.querySelectorAll("iframe"), fitFrame); }
    setInterval(fitAll, 600);
    document.addEventListener("click", function () { setTimeout(fitAll, 120); }, true);

    [].forEach.call(grid.querySelectorAll("iframe"), function (f) {
      f.addEventListener("load", function () {
        try {
          var d = f.contentDocument;
          syncTheme(d);
          var h = Math.max(d.documentElement.scrollHeight, d.body.scrollHeight);
          if (h > 200) f.style.height = h + "px";
        } catch (e) {}
      });
    });
    if (openIndex === null) {
      [].forEach.call(grid.querySelectorAll(".tile-card"), function (b) {
        b.addEventListener("click", function () {
          openIndex = Number(b.dataset.open);
          render();
          try { window.scrollTo({ top: grid.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" }); } catch (e) {}
        });
      });
    } else {
      var back = document.getElementById("backBtn");
      if (back) back.addEventListener("click", function () { openIndex = null; render(); });
    }
    empty.hidden = list.length > 0;
    countBox.textContent = list.length ? list.length + " 条" : "";
    [].forEach.call(tagsBox.querySelectorAll(".chip"), function (b) {
      b.setAttribute("aria-pressed", b.dataset.tag === active ? "true" : "false");
    });
  }

  function buildTags() {
    var ORDER = ["全部", "LeetCode", "机器学习", "大模型"];
    var present = ["全部"];
    DATA.forEach(function (it) {
      var p = it.path || [it.tag];
      if (p[0] && present.indexOf(p[0]) < 0) present.push(p[0]);
    });
    var tags = ORDER.filter(function (t) { return present.indexOf(t) >= 0; }).concat(
      present.filter(function (t) { return ORDER.indexOf(t) < 0; })
    );
    tagsBox.innerHTML = tags.map(function (t) {
      return '<button class="chip" type="button" data-tag="' + esc(t) + '" aria-pressed="' +
        (active === t ? "true" : "false") + '">' + esc(t) + "</button>";
    }).join("");

    var sub = document.getElementById("subtags");
    var sub2 = document.getElementById("subtags2");
    var mb = document.getElementById("methods");

    var mids = [];
    if (active !== "全部") DATA.forEach(function (it) {
      var p = it.path || [it.tag];
      if (p[0] === active && p[1] && mids.indexOf(p[1]) < 0) mids.push(p[1]);
    });
    var MID_LAST = ["评测指标"];
    mids.sort(function (a, b) { var ia = MID_LAST.indexOf(a), ib = MID_LAST.indexOf(b); if (ia >= 0 || ib >= 0) return (ia < 0 ? 0 : 1) - (ib < 0 ? 0 : 1); return 0; });
    if (mids.length) {
      sub.hidden = false;
      sub.innerHTML = ["全部"].concat(mids).map(function (m) {
        return '<button class="chip chip-sm" type="button" data-mid="' + esc(m) + '" aria-pressed="' +
          (activeMid === m ? "true" : "false") + '">' + esc(m) + "</button>";
      }).join("");
    } else { sub.hidden = true; sub.innerHTML = ""; }

    var leaves = [];
    if (activeMid) DATA.forEach(function (it) {
      var p = it.path || [it.tag];
      if (p[0] === active && p[1] === activeMid && p[2] && leaves.indexOf(p[2]) < 0) leaves.push(p[2]);
    });
    if (leaves.length) {
      sub2.hidden = false;
      sub2.innerHTML = ["全部"].concat(leaves).map(function (m) {
        return '<button class="chip chip-sm" type="button" data-leaf="' + esc(m) + '" aria-pressed="' +
          (activeLeaf === m ? "true" : "false") + '">' + esc(m) + "</button>";
      }).join("");
    } else { sub2.hidden = true; sub2.innerHTML = ""; }

    var methods = [];
    DATA.forEach(function (it) {
      var p = it.path || [it.tag];
      var okTag = active === "全部" || p[0] === active;
      var okMid = !activeMid || p[1] === activeMid;
      var okLeaf = !activeLeaf || p[2] === activeLeaf;
      if (okTag && okMid && okLeaf && it.method && methods.indexOf(it.method) < 0) methods.push(it.method);
    });
    if (methods.length > 1) {
      mb.hidden = false;
      mb.innerHTML = ["全部"].concat(methods).map(function (m) {
        return '<button class="chip chip-sm" type="button" data-method="' + esc(m) + '" aria-pressed="' +
          (activeMethod === m ? "true" : "false") + '">' + esc(m) + "</button>";
      }).join("");
    } else { mb.hidden = true; mb.innerHTML = ""; }

    tagsBox.onclick = function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      active = b.dataset.tag; activeMid = ""; activeLeaf = ""; activeMethod = "全部";
      openIndex = null; buildTags(); render();
    };
    sub.onclick = function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      activeMid = b.dataset.mid === "全部" ? "" : b.dataset.mid;
      activeLeaf = ""; activeMethod = "全部";
      openIndex = null; buildTags(); render();
    };
    sub2.onclick = function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      activeLeaf = b.dataset.leaf === "全部" ? "" : b.dataset.leaf;
      activeMethod = "全部";
      openIndex = null; buildTags(); render();
    };
    mb.onclick = function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      activeMethod = b.dataset.method;
      openIndex = null; buildTags(); render();
    };
  }

  buildTags();
  render();

  // 主题
  var btn = document.getElementById("themeToggle");
  if (btn) {
    btn.addEventListener("click", function () {
      var isLight = document.documentElement.getAttribute("data-theme") === "light";
      var next = isLight ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
    });
  }
})();

  /* ---------------- force refresh ---------------- */
  (function () {
    if (/^\?_=\d+$/.test(location.search)) {
      history.replaceState(null, "", location.pathname + location.hash);
    }
    var b = document.getElementById("refreshBtn");
    if (!b) return;
    b.addEventListener("click", function () {
      var u = location.origin + location.pathname + "?_=" + Date.now();
      location.replace(u);
    });
  })();
