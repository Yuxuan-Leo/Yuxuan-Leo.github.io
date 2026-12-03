/* Liu Yuxuan — academic homepage interactions: nav, filters, GitHub projects. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------------- active section in top nav ---------------- */
  const navLinks = $$(".topnav a");
  const docSections = [$("#about"), ...$$(".section[id]")].filter(Boolean);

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
    const requestSync = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(syncNav);
    };
    window.addEventListener("scroll", requestSync, { passive: true });
    window.addEventListener("resize", requestSync);
    syncNav();
  }

  /* ---------------- back to top ---------------- */
  const toTop = $("#toTop");
  if (toTop) {
    const onScroll = () => toTop.classList.toggle("show", window.scrollY > 560);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------- publications filter ---------------- */
  // 没有公开论文时保持空数组——这里只放真实条目，不编造。
  const publications = [];

  const tagFilter = $("#tagFilter");
  const pubList = $("#pubList");
  const pubEmpty = $("#pubEmpty");

  function renderPublications(tag) {
    if (!pubList) return;
    const items = tag === "all" ? publications : publications.filter((p) => p.tags.includes(tag));

    pubList.innerHTML = "";
    items.forEach((pub) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <span class="pub-year">${pub.year}</span>
        <div>
          <p class="pub-title">${pub.title}</p>
          <p class="pub-venue">${pub.venue}</p>
        </div>`;
      pubList.appendChild(li);
    });

    if (pubEmpty) {
      pubEmpty.hidden = items.length > 0;
      pubEmpty.textContent = tag === "all" ? "暂无条目。" : "该方向下暂无条目。";
    }

    if (tagFilter) {
      $$(".tag-btn", tagFilter).forEach((btn) => {
        const active = btn.dataset.tag === tag;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    }
  }

  if (tagFilter) {
    tagFilter.addEventListener("click", (event) => {
      const btn = event.target.closest(".tag-btn");
      if (!btn) return;
      renderPublications(btn.dataset.tag || "all");
    });
    renderPublications("all");
  }

  /* ---------------- projects: stack orb + real repos ---------------- */
  const orb = $("#orb");
  const repoList = $("#repoList");
  const repoNote = $("#repoNote");

  // 这些是真实技术栈，不是虚构项目。
  const stack = ["Python", "C++", "Go", "PyTorch", "LLM", "VLM", "VLA",
    "Kubernetes", "Docker", "CI/CD", "微服务"];

  function renderOrb(tags) {
    if (!orb) return;
    const narrow = window.matchMedia("(max-width: 640px)").matches;
    if (narrow) {
      orb.classList.add("orb-cloud");
      tags.forEach((tag) => {
        const s = document.createElement("span");
        s.className = "orb-item";
        s.textContent = tag;
        orb.appendChild(s);
      });
      return;
    }

    // 两圈椭圆排布：稳定、不重叠。
    const rings = [
      { rx: 106, ry: 58, n: 5, offset: -Math.PI / 2 },
      { rx: 208, ry: 102, n: 8, offset: -Math.PI / 2 + Math.PI / 8 },
    ];
    let index = 0;
    rings.forEach((ring, ringIndex) => {
      for (let i = 0; i < ring.n && index < tags.length; i += 1, index += 1) {
        const angle = ring.offset + (i / ring.n) * Math.PI * 2;
        const x = Math.cos(angle) * ring.rx;
        const y = Math.sin(angle) * ring.ry;
        const s = document.createElement("span");
        s.className = "orb-item";
        s.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        s.style.animationDelay = `${((index + ringIndex) * 0.4).toFixed(2)}s`;
        s.textContent = tags[i + (ringIndex === 0 ? 0 : 5)];
        orb.appendChild(s);
      }
    });
  }

  function repoItems(repos) {
    if (!repoList) return;
    repoList.innerHTML = "";
    repos.forEach((repo) => {
      const li = document.createElement("li");
      const meta = [repo.language, `★ ${repo.stargazers_count}`, repo.updated_at.slice(0, 7)]
        .filter(Boolean)
        .join(" · ");
      li.innerHTML = `
        <a href="${repo.html_url}" target="_blank" rel="noopener">${repo.name}</a>
        <span class="repo-desc">${repo.description || "—"}</span>
        <span class="repo-meta">${meta}</span>`;
      repoList.appendChild(li);
    });
  }

  async function loadProjects() {
    const user = (repoNote && repoNote.dataset.user) || "lyx12345345";
    try {
      const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=updated`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const repos = (await res.json())
        .filter((r) => !r.fork && !r.archived)
        .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.updated_at) - new Date(a.updated_at));

      if (!repos.length) {
        repoNote.textContent = "暂无公开仓库。";
        return;
      }
      repoItems(repos);
      repoNote.textContent = `共 ${repos.length} 个公开仓库，实时来自 GitHub。`;
    } catch (err) {
      if (repoNote) {
        repoNote.innerHTML = `暂时读不到仓库列表，可直接访问 <a href="https://github.com/${user}" target="_blank" rel="noopener">github.com/${user}</a>。`;
      }
    }
  }

  renderOrb(stack);
  loadProjects();
})();
