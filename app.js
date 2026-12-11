// posts/posts.json dosyasını okuyup yazı listesini veya tek yazıyı gösterir.
const fmt = d => new Date(d).toLocaleDateString("tr-TR", { year: "numeric", month: "long", day: "numeric" });
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function loadPosts() {
  const res = await fetch("posts/posts.json");
  const posts = await res.json();
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

function renderList(el, posts) {
  el.innerHTML = posts.map(p =>
    `<li><span class="date">${fmt(p.date)}</span><br>
     <a class="title" href="yazi.html?p=${encodeURIComponent(p.slug)}">${esc(p.title)}</a>
     <p>${esc(p.summary)}</p></li>`).join("");
}

async function init() {
  const list = document.getElementById("post-list");
  if (list) {
    const posts = await loadPosts();
    const limit = parseInt(list.dataset.limit || "0", 10);
    renderList(list, limit ? posts.slice(0, limit) : posts);
  }
  const art = document.getElementById("article");
  if (art) {
    const slug = new URLSearchParams(location.search).get("p");
    const posts = await loadPosts();
    const post = posts.find(p => p.slug === slug);
    if (!post) { art.innerHTML = "<h1>Yazı bulunamadı</h1><p><a href='blog.html'>Blog'a dön</a></p>"; return; }
    const md = await (await fetch(`posts/${post.slug}.md`)).text();
    document.title = post.title + " – Halil Aydın";
    art.innerHTML = `<p class="date" style="color:var(--muted)">${fmt(post.date)}</p>` + marked.parse(md);
  }
}
init().catch(e => console.error(e));
