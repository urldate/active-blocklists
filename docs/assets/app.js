/* ============================================================
   url date — active blocklist directory
   shared front-end logic
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const fmt = (n) => (n || 0).toLocaleString("en-US");

  /* ---------------- shared helpers ---------------- */

  const toastEl = document.createElement("div");
  toastEl.className = "toast";
  document.body.appendChild(toastEl);
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1600);
  }

  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const text = btn.getAttribute("data-copy");
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied " + text);
    } catch {
      toast("Copy blocked by the browser");
    }
  });

  let INDEX = null;
  async function loadIndex() {
    if (INDEX) return INDEX;
    const res = await fetch("data/index.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("index " + res.status);
    INDEX = await res.json();
    return INDEX;
  }

  /* ---------------- home page ---------------- */

  function cardHTML(cat) {
    const samples = (cat.samples || [])
      .slice(0, 3)
      .map((d) => `<code>${d}</code>`)
      .join("");
    return `<a class="card" href="browse.html?c=${cat.slug}" style="--accent:${cat.accent}">
      <div class="card-top">
        <span class="card-emoji">${cat.emoji}</span>
        <span class="card-title">${cat.title}</span>
        <span class="card-count">${fmt(cat.count)}</span>
      </div>
      <p class="card-desc">${cat.desc}</p>
      <div class="card-samples">${samples}</div>
      <span class="card-foot">Browse list
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
      </span>
    </a>`;
  }

  async function initHome() {
    const grid = $("#grid");
    if (!grid) return;

    let index;
    try {
      index = await loadIndex();
    } catch {
      grid.innerHTML = `<p class="empty">Could not load the directory index. If you are viewing this file locally, run the site through a web server.</p>`;
      return;
    }

    const total = index.categories.reduce((n, c) => n + c.count, 0);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("stat-domains", fmt(total));
    set("stat-cats", fmt(index.categories.length));
    set("stat-date", index.generated || "—");
    set("hero-domains", fmt(total));
    set("hero-cats", index.categories.length);

    const cats = [...index.categories].sort((a, b) => b.count - a.count);
    grid.innerHTML = cats.map(cardHTML).join("");

    const input = $("#search");
    if (input) {
      const filter = () => {
        const q = input.value.trim().toLowerCase();
        if (!q) {
          grid.innerHTML = cats.map(cardHTML).join("");
          return;
        }
        const hits = cats.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.slug.includes(q) ||
            (c.desc || "").toLowerCase().includes(q) ||
            (c.keywords || []).some((k) => k.includes(q)) ||
            (c.samples || []).some((s) => s.includes(q))
        );
        grid.innerHTML = hits.length
          ? hits.map(cardHTML).join("")
          : `<p class="empty">No category matches “${input.value.replace(/[<>&]/g, "")}”. Try <em>malware</em>, <em>piracy</em>, <em>ads</em> or <em>gambling</em>.</p>`;
      };
      input.addEventListener("input", filter);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const first = grid.querySelector(".card");
          if (first) window.location.href = first.getAttribute("href");
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "/" && document.activeElement !== input) {
          e.preventDefault();
          input.focus();
        }
      });
    }

    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------------- DNS live check ---------------- */

  const DNS = [
    (n) => `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(n)}&type=A`,
    (n) => `https://dns.google/resolve?name=${encodeURIComponent(n)}&type=A`,
  ];

  const cache = new Map();
  const CACHE_KEY = "ud.dns.v1";

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return;
      const obj = JSON.parse(raw);
      const cutoff = Date.now() - 1000 * 60 * 60 * 12;
      for (const [k, v] of Object.entries(obj)) {
        if (v && v.t > cutoff) cache.set(k, v.s);
      }
    } catch { /* ignore */ }
  }
  let saveTimer;
  function writeCache() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        const out = {};
        let n = 0;
        for (const [k, v] of cache) {
          if (n++ > 4000) break;
          out[k] = { s: v, t: Date.now() };
        }
        localStorage.setItem(CACHE_KEY, JSON.stringify(out));
      } catch { /* quota */ }
    }, 800);
  }

  async function resolveDomain(name) {
    if (cache.has(name)) return cache.get(name);
    let result = "unknown";
    for (const build of DNS) {
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 4500);
        const res = await fetch(build(name), {
          headers: { accept: "application/dns-json" },
          signal: ctl.signal,
        });
        clearTimeout(timer);
        if (!res.ok) continue;
        const body = await res.json();
        if (body.Status === 3) { result = "dead"; break; }
        if (body.Status === 0) {
          const answers = body.Answer || [];
          result = answers.some((a) => a.type === 1) ? "live" : "dead";
          break;
        }
        result = "unknown";
      } catch { /* try the next resolver */ }
    }
    cache.set(name, result);
    writeCache();
    return result;
  }

  /* ---------------- browse page ---------------- */

  async function initBrowse() {
    const list = $("#list");
    if (!list) return;

    const slug = new URLSearchParams(location.search).get("c");
    let index;
    try {
      index = await loadIndex();
    } catch {
      list.innerHTML = `<p class="empty">Directory index unavailable.</p>`;
      return;
    }
    const cat = index.categories.find((c) => c.slug === slug);
    if (!cat) {
      location.replace("index.html");
      return;
    }

    document.title = `${cat.title} — url date active blocklists`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", `${fmt(cat.count)} active ${cat.title.toLowerCase()} domains, live-checked in DNS.`);

    const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setText("cat-emoji", cat.emoji);
    setText("cat-title", cat.title);
    setText("cat-crumb", cat.title);
    setText("cat-desc", cat.desc);
    setText("cat-count", fmt(cat.count));
    const rawLink = document.getElementById("raw-link");
    if (rawLink) rawLink.href = `https://github.com/urldate/active-blocklists/blob/main/active/${cat.slug}.txt`;
    const root = $("#cat-root");
    if (root) root.style.setProperty("--accent", cat.accent);

    /* state */
    const PAGE = 140;
    let all = [];
    let view = [];
    let shown = 0;
    let nextChunk = 0;
    let loading = false;
    let query = "";
    let autoCheck = true;
    let hideDead = true;
    let checked = 0;
    let live = 0;
    let dead = 0;
    let running = true;

    const autoEl = $("#auto-check");
    const hideEl = $("#hide-dead");
    const searchEl = $("#cat-search");
    const sentinel = $("#sentinel");
    const runbar = $("#runbar");

    function counters() {
      if (!runbar) return;
      const totalRows = query ? view.length : (all.length || cat.count);
      const shownRows = query ? Math.min(shown, view.length) : Math.min(shown, all.length);
      runbar.innerHTML = `
        <span>showing <b>${fmt(shownRows)}</b> of <b>${fmt(totalRows)}</b></span>
        <span>checked <b>${fmt(checked)}</b></span>
        <span class="ok">live <b>${fmt(live)}</b></span>
        <span class="bad">removed <b>${fmt(dead)}</b></span>`;
    }

    function makeRow(domain, i) {
      const row = document.createElement("div");
      row.className = "row";
      row.dataset.d = domain;
      row.dataset.i = String(i);
      row.innerHTML = `
        <span class="idx">${i + 1}</span>
        <span class="dot" aria-hidden="true"></span>
        <span class="d">${domain}</span>
        <span class="badges">
          <span class="tag live">live</span>
          <span class="tag dead">dead</span>
          <button class="copy" data-copy="${domain}" title="Copy domain" aria-label="Copy ${domain}">copy</button>
        </span>`;
      return row;
    }

    /* ---- DNS queue ---- */
    const queue = [];
    let active = 0;
    const CONCURRENCY = 5;

    function enqueue(row) {
      if (!autoCheck || !row.isConnected) return;
      if (row.dataset.live) return;
      row.dataset.live = "checking";
      queue.push(row);
      pump();
    }

    function pump() {
      while (running && active < CONCURRENCY && queue.length) {
        const row = queue.shift();
        if (!row.isConnected) continue;
        active++;
        resolveDomain(row.dataset.d)
          .then((status) => {
            checked++;
            if (status === "live") { live++; row.dataset.live = "live"; }
            else if (status === "dead") {
              dead++;
              row.dataset.live = "dead";
              if (hideDead) {
                setTimeout(() => {
                  if (!row.isConnected) return;
                  row.classList.add("removing");
                  setTimeout(() => row.remove(), 320);
                }, 260);
              }
            } else {
              row.dataset.live = "unknown";
            }
            counters();
          })
          .catch(() => { row.dataset.live = "unknown"; })
          .finally(() => { active--; pump(); });
      }
    }

    const rowObserver = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            enqueue(en.target);
            rowObserver.unobserve(en.target);
          }
        }
      },
      { rootMargin: "250px 0px" }
    );

    /* ---- rendering ---- */
    function appendRows(rows) {
      const frag = document.createDocumentFragment();
      for (const r of rows) frag.appendChild(r);
      list.appendChild(frag);
      for (const r of rows) rowObserver.observe(r);
    }

    function renderPage() {
      const src = query ? view : all;
      const slice = src.slice(shown, shown + PAGE);
      if (!slice.length) return;
      appendRows(slice.map((d, k) => makeRow(d, shown + k)));
      shown += slice.length;
      counters();
    }

    async function loadChunk() {
      if (loading || nextChunk >= cat.chunks) return;
      loading = true;
      sentinel.innerHTML = `<span class="skel" style="display:inline-block;width:160px;height:16px"></span>`;
      try {
        const res = await fetch(`data/${cat.slug}/c${String(nextChunk).padStart(3, "0")}.txt`);
        if (!res.ok) throw new Error(res.status);
        const text = await res.text();
        const lines = text.split("\n").map((s) => s.trim()).filter(Boolean);
        all = all.concat(lines);
        nextChunk++;
        if (query) {
          applyQuery(true);
        } else {
          renderPage();
        }
      } catch {
        sentinel.innerHTML = `<span>Could not load more entries.</span>`;
      } finally {
        loading = false;
        if (nextChunk < cat.chunks && !query) {
          sentinel.innerHTML = `<button class="btn" id="more">Load more</button>`;
          const more = $("#more");
          if (more) more.addEventListener("click", () => { loadChunk(); });
        } else if (nextChunk >= cat.chunks && !query) {
          sentinel.innerHTML = `<span>End of list — ${fmt(all.length)} domains loaded.</span>`;
        }
        counters();
      }
    }

    function applyQuery(preserveScroll) {
      const q = searchEl.value.trim().toLowerCase();
      query = q;
      list.innerHTML = "";
      shown = 0;
      if (!q) {
        renderPage();
        sentinel.hidden = false;
        return;
      }
      view = all.filter((d) => d.includes(q));
      renderPage();
      if (!view.length) {
        if (nextChunk < cat.chunks) {
          list.innerHTML = `<p class="empty">Searching the rest of this list…</p>`;
          loadChunk();
          return;
        }
        list.innerHTML = `<p class="empty">No domain matches “${q.replace(/[<>&]/g, "")}”.</p>`;
      }
      sentinel.hidden = true;
      counters();
    }

    /* ---- infinite scroll ---- */
    new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      if (query) {
        if (shown < view.length) renderPage();
        return;
      }
      if (shown < all.length) renderPage();
      else if (nextChunk < cat.chunks) loadChunk();
    }, { rootMargin: "600px 0px" }).observe(sentinel);

    /* ---- controls ---- */
    if (autoEl) {
      autoEl.checked = true;
      autoEl.addEventListener("change", () => {
        autoCheck = autoEl.checked;
        if (autoCheck) {
          document.querySelectorAll(".row").forEach((r) => { if (!r.dataset.live) enqueue(r); });
        }
      });
    }
    if (hideEl) {
      hideEl.checked = true;
      hideEl.addEventListener("change", () => { hideDead = hideEl.checked; });
    }
    if (searchEl) {
      let t;
      searchEl.addEventListener("input", () => {
        clearTimeout(t);
        t = setTimeout(() => applyQuery(), 220);
      });
    }
    const recheck = $("#recheck");
    if (recheck) {
      recheck.addEventListener("click", () => {
        cache.clear();
        document.querySelectorAll(".row").forEach((r) => {
          r.dataset.live = "";
          enqueue(r);
        });
        toast("Re-checking visible domains");
      });
    }
    const loadAll = $("#load-all");
    if (loadAll) {
      loadAll.addEventListener("click", async () => {
        loadAll.disabled = true;
        loadAll.textContent = "Loading…";
        while (nextChunk < cat.chunks) await loadChunk();
        loadAll.textContent = "All loaded";
        toast(`Loaded ${fmt(all.length)} domains`);
      });
    }

    /* ---- boot ---- */
    readCache();
    await loadChunk();
    counters();

    window.addEventListener("beforeunload", () => { running = false; });
    document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) pump(); });
  }

  /* ---------------- boot ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initHome();
    initBrowse();
  });
})();
