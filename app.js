/* Liu Yuxuan — personal site interactions: nav, filters, GitHub projects. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------------- active section in top nav ---------------- */
  const navLinks = $$(".topnav a");
  const docSections = [$("#about"), ...$$(".sec[id]")].filter(Boolean);

  if (navLinks.length && docSections.length) {
    let ticking = false;
    const syncNav = () => {
      ticking = false;
      const probe = window.scrollY + Math.min(window.innerHeight * 0.3, 220);
      let current = docSections[0];
      docSections.forEach((sec) => {
        if (sec.offsetTop <= probe) current = sec;
      });
      navLinks.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === `#${current.id}`);
      });
    };
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(syncNav);
    }, { passive: true });
    syncNav();
  }

  /* ---------------- publication filter ---------------- */
  const filter = $("#tagFilter");
  const pubList = $("#pubList");
  const pubEmpty = $("#pubEmpty");

  if (filter && pubList && pubEmpty) {
    const labels = { all: "论文：暂无条目，项目见上方。", embodied: "该方向下暂无条目。", vla: "该方向下暂无条目。", llm: "该方向下暂无条目。", infra: "该方向下暂无条目。" };
    const projs = $$(".proj");
    const cardTags = (el) => (el.dataset.tags || "").split(/\s+/).filter(Boolean);
    const matches = (el, tag) => tag === "all" || cardTags(el).includes(tag);
    $$(".tag-btn", filter).forEach((b) => {
      const tag = b.dataset.tag;
      const count = b.querySelector(".count");
      if (!count) return;
      let n = 0;
      $$("li", pubList).forEach((li) => { if (matches(li, tag)) n += 1; });
      projs.forEach((p) => { if (matches(p, tag)) n += 1; });
      count.textContent = n;
    });
    filter.addEventListener("click", (e) => {
      const btn = e.target.closest(".tag-btn");
      if (!btn) return;
      const tag = btn.dataset.tag;
      $$(".tag-btn", filter).forEach((b) => b.classList.toggle("active", b === btn));
      let shown = 0;
      $$("li", pubList).forEach((li) => {
        const match = matches(li, tag);
        li.hidden = !match;
        if (match) shown += 1;
      });
      projs.forEach((p) => {
        const match = matches(p, tag);
        p.hidden = !match;
        if (match) shown += 1;
      });
      pubEmpty.textContent = labels[tag] || labels.all;
      pubEmpty.hidden = shown > 0;
    });
    pubEmpty.textContent = labels.all;
  }

  /* ---------------- tech-stack orbit ---------------- */
  const orb = $("#orb");
  const orbWrap = $("#orbWrap");
  const stack = ["Python", "C++", "Go", "PyTorch", "LLM", "VLM", "VLA",
    "Kubernetes", "Docker", "CI/CD", "微服务"];

  if (orb) {
    const isNarrow = window.matchMedia("(max-width: 720px)").matches;
    if (isNarrow) {
      const cloud = document.createElement("div");
      cloud.className = "orb-cloud";
      stack.forEach((t) => {
        const b = document.createElement("span");
        b.className = "orb-item";
        b.textContent = t;
        cloud.appendChild(b);
      });
      orb.appendChild(cloud);
      const core = orb.querySelector('.orb-core');
      if (core) core.style.display = 'none';
    } else {
      const rings = [
        { rx: 112, ry: 58, n: 5, offset: -Math.PI / 2 },
        { rx: 212, ry: 104, n: 6, offset: -Math.PI / 2 + Math.PI / 6 },
      ];
      let i = 0;
      rings.forEach((ring) => {
        for (let k = 0; k < ring.n && i < stack.length; k += 1, i += 1) {
          const ang = ring.offset + (k * (Math.PI * 2)) / ring.n;
          const chip = document.createElement("span");
          chip.className = "orb-item";
          chip.textContent = stack[i];
          chip.style.setProperty("--x", `${Math.cos(ang) * ring.rx}px`);
          chip.style.setProperty("--y", `${Math.sin(ang) * ring.ry}px`);
          chip.style.animationDelay = `${(i * 0.32).toFixed(2)}s`;
          orb.appendChild(chip);
        }
      });
    }
  }

  /* ---------------- theme toggle ---------------- */
  const themeBtn = $("#themeToggle");
  const root = document.documentElement;
  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
      themeBtn.setAttribute("aria-label", theme === "light" ? "切换到黑夜模式" : "切换到白天模式");
    }
  };
  if (themeBtn) {
    applyTheme(root.getAttribute("data-theme") || "dark");
    themeBtn.addEventListener("click", () => {
      const next = (root.getAttribute("data-theme") || "dark") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------------- hometown carousel ---------------- */
  const track = document.getElementById("hsTrack");
  if (track) {
    const slides = Array.from(track.querySelectorAll(".hs"));
    const prev = document.getElementById("hsPrev");
    const next = document.getElementById("hsNext");
    const now = document.getElementById("hsNow");
    const gap = parseFloat(getComputedStyle(track).columnGap || "10") || 10;
    const step = () => (slides[0] ? slides[0].getBoundingClientRect().width + gap : 0);
    const current = () => (step() ? Math.round(track.scrollLeft / step()) : 0);
    const clamp = (i) => Math.min(slides.length - 1, Math.max(0, i));
    const sync = () => {
      const i = clamp(current());
      if (now) now.textContent = String(i + 1);
      const cap = document.getElementById("hsCap");
      if (cap) cap.textContent = slides[i].dataset.cap || "";
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === slides.length - 1;
    };
    const go = (i, smooth = true) => {
      track.scrollTo({ left: clamp(i) * step(), behavior: smooth ? "smooth" : "auto" });
    };
    prev?.addEventListener("click", () => go(current() - 1));
    next?.addEventListener("click", () => go(current() + 1));
    track.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true });
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current() - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(current() + 1); }
    });
    let down = false, startX = 0, startScroll = 0, moved = false;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startScroll = track.scrollLeft;
      track.classList.add("dragging");
    });
    track.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) {
        moved = true;
        track.setPointerCapture?.(e.pointerId);
      }
      if (moved) track.scrollLeft = startScroll - dx;
    });
    const endDrag = () => {
      if (!down) return;
      down = false;
      track.classList.remove("dragging");
      if (moved) go(Math.round(track.scrollLeft / step()), false);
    };
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("pointerleave", endDrag);
    window.addEventListener("resize", sync);
    sync();
  }

  /* ---------------- back to top ---------------- */
  const toTop = $("#toTop");
  if (toTop) {
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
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
