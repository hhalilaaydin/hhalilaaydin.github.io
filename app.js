// posts/posts.json dosyasını okuyup yazı listesini veya tek yazıyı gösterir.
const fmt = d => new Date(d).toLocaleDateString("tr-TR", { year: "numeric", month: "long", day: "numeric" });
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function loadPosts() {
  const res = await fetch("posts/posts.json");
  const posts = await res.json();
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

const tagsHtml = tags => (tags || []).map(t => `<span class="tag">#${esc(t)}</span>`).join("");

function renderList(el, posts) {
  if (!posts.length) { el.innerHTML = `<li class="empty">Eşleşen yazı bulunamadı.</li>`; return; }
  el.innerHTML = posts.map(p =>
    `<li><span class="date">${fmt(p.date)}</span><br>
     <a class="title" href="yazi.html?p=${encodeURIComponent(p.slug)}">${esc(p.title)}</a>
     <p>${esc(p.summary)}</p>${tagsHtml(p.tags)}</li>`).join("");
}

// Blog sayfasında arama kutusu ve etiket filtresi.
function setupFilters(posts, list) {
  const box = document.getElementById("search");
  const tagBar = document.getElementById("tag-bar");
  if (!box || !tagBar) return;
  let active = "";
  const tags = [...new Set(posts.flatMap(p => p.tags || []))].sort();
  tagBar.innerHTML = `<button class="tag on" data-t="">Tümü</button>` +
    tags.map(t => `<button class="tag" data-t="${esc(t)}">#${esc(t)}</button>`).join("");
  const apply = () => {
    const q = box.value.trim().toLocaleLowerCase("tr");
    renderList(list, posts.filter(p =>
      (!active || (p.tags || []).includes(active)) &&
      (!q || (p.title + " " + p.summary).toLocaleLowerCase("tr").includes(q))));
  };
  box.addEventListener("input", apply);
  tagBar.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    active = b.dataset.t;
    tagBar.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
    apply();
  });
}

function setupTheme() {
  const root = document.documentElement;
  const btn = document.getElementById("theme-btn");
  const sync = () => { if (btn) btn.textContent = root.dataset.theme === "dark" ? "☀️" : "🌙"; };
  sync();
  if (btn) btn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
    sync();
  });
}

async function init() {
  setupTheme();
  const list = document.getElementById("post-list");
  if (list) {
    const posts = await loadPosts();
    const limit = parseInt(list.dataset.limit || "0", 10);
    if (!posts.length) {
      list.innerHTML = `<li class="empty">Yazılar yakında burada olacak ✍️</li>`;
      document.querySelectorAll(".tools, #tag-bar").forEach(el => el.remove());
      return;
    }
    renderList(list, limit ? posts.slice(0, limit) : posts);
    if (!limit) setupFilters(posts, list);
  }
  const art = document.getElementById("article");
  if (art) {
    const slug = new URLSearchParams(location.search).get("p");
    const posts = await loadPosts();
    const post = posts.find(p => p.slug === slug);
    if (!post) { art.innerHTML = "<h1>Yazı bulunamadı</h1><p><a href='blog.html'>Blog'a dön</a></p>"; return; }
    const md = await (await fetch(`posts/${post.slug}.md`)).text();
    document.title = post.title + " – Halil Aydın";
    const minutes = Math.max(1, Math.round(md.split(/\s+/).length / 200));
    art.innerHTML = `<p class="meta">${fmt(post.date)} · ${minutes} dk okuma ${tagsHtml(post.tags)}</p>` + marked.parse(md);
  }
}
init().catch(e => console.error(e));
