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

  /* ---------------- publication filter (placeholder data) ---------------- */
  const filter = $("#tagFilter");
  const pubList = $("#pubList");
  const pubEmpty = $("#pubEmpty");

  if (filter && pubList && pubEmpty) {
    const labels = { all: "暂无条目。", embodied: "该方向下暂无条目。", vla: "该方向下暂无条目。", llm: "该方向下暂无条目。", infra: "该方向下暂无条目。" };
    filter.addEventListener("click", (e) => {
      const btn = e.target.closest(".tag-btn");
      if (!btn) return;
      const tag = btn.dataset.tag;
      $$(".tag-btn", filter).forEach((b) => b.classList.toggle("active", b === btn));
      let shown = 0;
      $$("li", pubList).forEach((li) => {
        const tags = (li.dataset.tags || "").split(/\s+/);
        const match = tag === "all" || tags.includes(tag);
        li.hidden = !match;
        if (match) shown += 1;
      });
      pubEmpty.textContent = labels[tag] || labels.all;
      pubEmpty.hidden = shown > 0;
    });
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

  /* ---------------- GitHub repositories ---------------- */
  const repoList = $("#repoList");
  const repoNote = $("#repoNote");

  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const fallback = (message) => {
    if (!repoList) return;
    repoList.innerHTML = "";
    orbWrap?.classList.add("list-mode");
    repoNote.textContent = message;
  };

  if (repoList && orb) {
    fetch("https://api.github.com/users/lyx12345345/repos?sort=updated&per_page=30", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`GitHub ${r.status}`))))
      .then((repos) => {
        if (!Array.isArray(repos) || !repos.length) {
          return fallback("暂时读不到公开仓库，可直接访问 github.com/lyx12345345。");
        }
        const shown = repos.slice(0, 4);
        repoList.innerHTML = shown
          .map((repo) => {
            const updated = new Date(repo.updated_at).toISOString().slice(0, 7);
            return `<li>
              <div>
                <p class="repo-name"><a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener">${escapeHtml(repo.name)}</a></p>
                <p class="repo-desc">${escapeHtml(repo.description || "暂无描述")}</p>
              </div>
              <p class="repo-meta">★ ${repo.stargazers_count} · ${updated}</p>
            </li>`;
          })
          .join("");
        repoNote.textContent = `共 ${repos.length} 个公开仓库，实时来自 GitHub。`;
      })
      .catch(() => fallback("暂时读不到仓库列表，可直接访问 github.com/lyx12345345。"));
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

  /* ---------------- back to top ---------------- */
  const toTop = $("#toTop");
  if (toTop) {
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
})();
