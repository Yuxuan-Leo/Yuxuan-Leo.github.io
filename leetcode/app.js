/* LeetCode 动图页：渲染卡片、分类筛选、深浅主题切换 */
(function () {
  var DATA = (window.LEETCODE || []).slice();
  var grid = document.getElementById("grid");
  var empty = document.getElementById("empty");
  var tagsBox = document.getElementById("tags");
  var countBox = document.getElementById("count");
  var active = "全部";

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

  function cardEl(item) {
    var link = item.url
      ? '<a class="lc" href="' + esc(item.url) + '" target="_blank" rel="noopener">LeetCode · ' + esc(item.id) + ' ↗</a>'
      : "";
    return (
      '<article class="card">' +
        '<div class="card-media">' + mediaEl(item) + "</div>" +
        '<div class="card-body">' +
          (item.tag ? '<span class="tag">' + esc(item.tag) + "</span>" : "") +
          "<h2>" + esc(item.title) + "</h2>" +
          (item.note ? "<p>" + esc(item.note) + "</p>" : "") +
          link +
        "</div>" +
      "</article>"
    );
  }

  function render() {
    var list = DATA.filter(function (it) {
      return active === "全部" || it.tag === active;
    });
    grid.innerHTML = list.map(cardEl).join("");
    empty.hidden = list.length > 0;
    countBox.textContent = list.length ? list.length + " 道题" : "";
    [].forEach.call(tagsBox.querySelectorAll(".chip"), function (b) {
      b.setAttribute("aria-pressed", b.dataset.tag === active ? "true" : "false");
    });
  }

  function buildTags() {
    var tags = ["全部"];
    DATA.forEach(function (it) {
      if (it.tag && tags.indexOf(it.tag) < 0) tags.push(it.tag);
    });
    tagsBox.innerHTML = tags
      .map(function (t) {
        return '<button class="chip" type="button" data-tag="' + esc(t) + '" aria-pressed="false">' + esc(t) + "</button>";
      })
      .join("");
    tagsBox.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      active = b.dataset.tag;
      render();
    });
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
