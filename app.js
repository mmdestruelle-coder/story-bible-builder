/* ============================================================
   Story Bible Builder — app logic
   ------------------------------------------------------------
   Reads MEDIA from sections.js. Keeps all data in one object:

     data = {
       v: 2,
       current: "<project id>" | null,
       projects: [ { id, title, medium, created, updated, bible: {...} }, ... ]
     }

   A project is one bible: a title, the medium it is for, and the
   bible itself. The bible is keyed by section id. A single-entry
   section stores { fieldId: value }; a repeatable section stores an
   array of such objects.

   Saved to localStorage under KEY. Pictures are not in this object:
   an entry keeps a key ("img": "k…") and the file lives in IndexedDB
   through ImageStore (store.js). Backup codes are JSON, then base64,
   and carry text only; the backup file carries pictures too.

   Version 1 (one bible per medium, { medium, bibles }) is migrated on
   load, so nobody loses work when the shape changes.
   ============================================================ */
(function () {
  const KEY = "story-bible-builder-v1";
  const $ = (id) => document.getElementById(id);

  /* ---------- state ---------- */
  let data = migrate(load()) || { v: 2, current: null, projects: [] };
  let current = 0;              // index of the active section within the open project

  function load() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function save(touch = true) {
    const p = proj();
    if (p && touch) p.updated = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("on"); setTimeout(() => t.classList.remove("on"), 1600); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function when(ts) { return ts ? new Date(ts).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : ""; }
  const blobToDataUrl = (blob) => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  const dataUrlToBlob = (u) => fetch(u).then(r => r.blob());
  /* object URLs for pictures shown on screen, made once per key */
  const urlCache = new Map();
  async function imageUrl(key) {
    if (!key) return null;
    if (urlCache.has(key)) return urlCache.get(key);
    const blob = await ImageStore.get(key); if (!blob) return null;
    const u = URL.createObjectURL(blob); urlCache.set(key, u); return u;
  }
  /* every image key in a bible */
  function imageKeys(bible) { return Object.values(bible || {}).flatMap(v => Array.isArray(v) ? v.map(e => e.img).filter(Boolean) : []); }
  function hasContent(bible) {
    return Object.values(bible || {}).some(v => Array.isArray(v)
      ? v.some(e => Object.values(e).some(x => String(x || "").trim()))
      : Object.values(v || {}).some(x => String(x || "").trim()));
  }

  /* ---------- migration from version 1 ---------- */
  function migrate(o) {
    if (!o) return null;
    if (o.v === 2 && Array.isArray(o.projects)) return o;
    if (!o.bibles) return null;
    const out = { v: 2, current: null, projects: [] };
    for (const m in o.bibles) {
      if (!MEDIA[m] || !hasContent(o.bibles[m])) continue;
      const p = makeProject(`Untitled ${MEDIA[m].label.toLowerCase()}`, m);
      p.bible = o.bibles[m];
      out.projects.push(p);
      if (m === o.medium) out.current = p.id;
    }
    if (!out.current && out.projects.length) out.current = out.projects[0].id;
    return out;
  }

  /* pictures saved before the store existed are data URLs on entry.image;
     move each into IndexedDB and keep only its key */
  async function migrateImages() {
    let moved = 0;
    for (const p of data.projects) for (const v of Object.values(p.bible)) if (Array.isArray(v)) for (const e of v) {
      if (e.image && !e.img) { const key = uid(); await ImageStore.put(key, await dataUrlToBlob(e.image)); e.img = key; delete e.image; moved++; }
    }
    if (moved) { save(false); toast(`${moved} picture${moved === 1 ? "" : "s"} moved to larger storage`); }
  }

  /* ---------- projects ---------- */
  function makeProject(title, medium) { const t = Date.now(); return { id: uid(), title, medium, created: t, updated: t, bible: {} }; }
  const proj = () => data.projects.find(p => p.id === data.current) || null;
  const medium = () => MEDIA[proj().medium];
  const bible = () => proj().bible;
  const sections = () => medium().sections;
  const byRecent = () => data.projects.slice().sort((a, b) => b.updated - a.updated);

  function openProject(id) {
    if (!data.projects.some(p => p.id === id)) return showLibrary();
    data.current = id; current = 0; save(false);
    history.replaceState(null, "", "#p=" + id);
    renderAll();
  }
  function showLibrary(presetMedium) {
    data.current = null; save(false);
    history.replaceState(null, "", location.pathname);
    renderAll(presetMedium);
  }
  function createProject(title, m) {
    const p = makeProject(title.trim() || `Untitled ${MEDIA[m].label.toLowerCase()}`, m);
    data.projects.push(p); openProject(p.id); toast("New bible started");
  }
  async function duplicateProject(id) {
    const src = data.projects.find(p => p.id === id); if (!src) return;
    const p = makeProject(src.title + " (copy)", src.medium);
    p.bible = JSON.parse(JSON.stringify(src.bible));
    for (const v of Object.values(p.bible)) if (Array.isArray(v)) for (const e of v) if (e.img) { const blob = await ImageStore.get(e.img); const key = uid(); if (blob) await ImageStore.put(key, blob); e.img = key; }
    data.projects.push(p); save(false); renderAll(); toast("Copied");
  }
  async function deleteProject(id) {
    const p = data.projects.find(x => x.id === id);
    if (p) for (const k of imageKeys(p.bible)) await ImageStore.del(k);
    data.projects = data.projects.filter(x => x.id !== id);
    if (data.current === id) data.current = null;
    save(false); renderAll(); toast("Deleted");
  }

  /* ---------- routing ----------
     #p=<id>  opens that project.
     #novel, #screen, …  (the Builder menu in the header) opens the most
     recently edited bible of that medium, or the New form set to it. */
  function route() {
    const h = location.hash.replace("#", "");
    if (h.startsWith("p=")) return openProject(h.slice(2));
    if (MEDIA[h]) {
      const p = byRecent().find(x => x.medium === h);
      return p ? openProject(p.id) : showLibrary(h);
    }
    if (proj()) openProject(proj().id); else showLibrary();
  }
  window.addEventListener("hashchange", route);

  /* ---------- helpers for reading values ---------- */
  function sectionStarted(sec) {
    const v = bible()[sec.id];
    if (!v) return false;
    if (sec.entries) return Array.isArray(v) && v.some(e => Object.values(e).some(x => String(x || "").trim()));
    return Object.values(v).some(x => String(x || "").trim());
  }

  /* ---------- render: the library (My bibles) ---------- */
  function storageMeter() {
    let used = 0; try { used = (localStorage.getItem(KEY) || "").length; } catch (e) {}
    const images = data.projects.reduce((n, p) => n + imageKeys(p.bible).length, 0);
    const pct = Math.min(100, used / 5e6 * 100);
    return `<div class="meter" title="Text is limited to about 5 MB per site; pictures are kept separately with far more room"><div class="bar"><i style="width:${pct.toFixed(1)}%"></i></div>
      <span class="note">Text: ${Math.round(used / 1024)} KB of about 5,000 · ${data.projects.length} bible${data.projects.length === 1 ? "" : "s"} · ${images} picture${images === 1 ? "" : "s"} <span id="imgUsage"></span></span></div>`;
  }
  function fillImageUsage() {
    ImageStore.usage().then(u => { const el = $("imgUsage"); if (!el || !u || !u.quota) return; el.textContent = `in ${Math.round(u.used / 1048576)} MB of ${Math.round(u.quota / 1048576).toLocaleString()} MB available`; });
  }
  function renderLibrary(presetMedium) {
    const list = byRecent();
    const opts = Object.keys(MEDIA).map(k => `<option value="${k}" ${k === (presetMedium || "novel") ? "selected" : ""}>${esc(MEDIA[k].label)}</option>`).join("");
    $("library").innerHTML = `
      <form class="newbible" id="newForm">
        <h2>Start a new bible</h2>
        <div class="fields">
          <div><label class="label" for="newTitle">Title</label><input type="text" id="newTitle" placeholder="The working title of the project" autocomplete="off"></div>
          <div><label class="label" for="newMedium">Medium</label><select id="newMedium">${opts}</select></div>
        </div>
        <div class="toolbar" style="margin-top:12px"><button class="primary" type="submit">Start building</button></div>
      </form>
      <h2 style="margin-top:28px">Your bibles</h2>
      ${storageMeter()}
      ${list.length ? `<div class="libgrid">` + list.map(p => `
        <article class="libcard" data-id="${p.id}">
          <h3>${esc(p.title)}</h3>
          <div class="note">${esc(MEDIA[p.medium] ? MEDIA[p.medium].label : p.medium)} · edited ${when(p.updated)}</div>
          <div class="toolbar">
            <button class="primary" data-act="open">Open</button>
            <button data-act="dup">Duplicate</button>
            <span class="spacer"></span>
            <button class="ghost" data-act="del">Delete</button>
          </div>
        </article>`).join("") + `</div>`
      : `<p class="note">No bibles yet. Start one above; it is saved in this browser as you type.</p>`}`;

    fillImageUsage();
    $("newForm").addEventListener("submit", e => { e.preventDefault(); createProject($("newTitle").value, $("newMedium").value); });
    if (presetMedium) $("newTitle").focus();
    $("library").querySelectorAll("[data-act]").forEach(btn => btn.addEventListener("click", () => {
      const id = btn.closest(".libcard").dataset.id, act = btn.dataset.act;
      if (act === "open") return openProject(id);
      if (act === "dup") return duplicateProject(id);
      if (act === "del") {
        if (btn.dataset.armed) return deleteProject(id);
        btn.dataset.armed = "1"; btn.textContent = "Click again to delete";
        setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = "Delete"; } }, 3000);
      }
    }));
  }

  /* ---------- render: top bar ---------- */
  function renderTop() {
    const p = proj();
    if (!p) {
      $("mediumTitle").textContent = "My bibles";
      $("tagline").textContent = "Every bible you have started in this browser";
      $("blurb").textContent = "";
      $("progress").hidden = true; $("projectTools").hidden = true;
      document.title = "My bibles · Story Bible Builder";
      return;
    }
    $("mediumTitle").textContent = `${p.title} · ${medium().label} bible`;
    $("tagline").textContent = "One section at a time, then compile · switch media from the Builder menu";
    $("blurb").textContent = medium().blurb;
    $("progress").hidden = false; $("projectTools").hidden = false;
    document.title = `${p.title} · Story Bible Builder`;
  }

  /* ---------- render: rail + progress ---------- */
  function renderRail() {
    const secs = sections();
    $("rail").innerHTML = secs.map((s, i) =>
      `<button data-i="${i}" aria-current="${i === current}"><span><span class="num">${String(i + 1).padStart(2, "0")}</span>${esc(s.title)}</span><span class="dot ${sectionStarted(s) ? "done" : ""}"></span></button>`).join("");
    $("rail").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { current = +b.dataset.i; renderRail(); renderPanel(); }));
    const started = secs.filter(sectionStarted).length;
    $("progressLabel").textContent = `${started} of ${secs.length} sections started`;
    $("progressBar").style.width = (started / secs.length * 100) + "%";
  }

  /* ---------- render: one field ---------- */
  function fieldHtml(f, value, name) {
    const v = esc(value);
    const hint = f.hint ? `<div class="hint">${esc(f.hint)}</div>` : "";
    if (f.type === "text") return `<div><label class="label" for="${name}">${esc(f.label)}</label><input type="text" id="${name}" data-f="${f.id}" value="${v}">${hint}</div>`;
    const ph = f.type === "list" ? "One per line" : "";
    return `<div><label class="label" for="${name}">${esc(f.label)}</label><textarea id="${name}" data-f="${f.id}" placeholder="${ph}">${v}</textarea>${hint}</div>`;
  }

  /* ---------- images: slot, shrink, storage ---------- */
  function imageSlot(entry, name) {
    return `<div class="imgslot">${entry.img ? `<img data-imgkey="${esc(entry.img)}" alt="">` : `<div class="imgempty">No image yet</div>`}
      <div><label class="label" for="${name}-file">Picture</label><input type="file" id="${name}-file" accept="image/*" data-img="1"><div class="hint">JPEG, PNG or WebP. Kept in this browser, shrunk to about 1,600 px; use the backup file to carry pictures to another device.</div></div></div>`;
  }
  /* fill every <img data-imgkey> on the page from the store */
  function hydrateImages(rootEl) {
    rootEl.querySelectorAll("img[data-imgkey]").forEach(el => imageUrl(el.dataset.imgkey).then(u => { if (u) el.src = u; else el.replaceWith(Object.assign(document.createElement("div"), { className: "imgempty", textContent: "Picture missing (not in this browser)" })); }));
  }
  /* shrink a chosen file to a JPEG blob no larger than 1,600 px on its long side */
  function shrink(file) {
    return new Promise(resolve => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1600, r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); c.toBlob(resolve, "image/jpeg", 0.85);
      };
      img.src = url;
    });
  }

  /* ---------- render: the active section ---------- */
  function renderPanel() {
    const secs = sections(), sec = secs[current], b = bible();
    let html = `<h2>${esc(sec.title)}</h2><p class="guide">${esc(sec.guide)}</p>`;

    if (sec.entries) {
      if (!Array.isArray(b[sec.id])) b[sec.id] = [];
      const list = b[sec.id];
      html += `<div class="fields" id="entries">` + list.map((entry, n) => `
        <div class="entry" data-n="${n}">
          <header><h3>${esc(sec.entries.label)} ${n + 1}${entry[sec.entries.fields[0].id] ? ": " + esc(entry[sec.entries.fields[0].id]) : ""}</h3>
            <span><button class="ghost" data-act="up" title="Move up">↑</button><button class="ghost" data-act="down" title="Move down">↓</button><button class="ghost" data-act="del" title="Remove">×</button></span></header>
          ${sec.type === "images" ? imageSlot(entry, `${sec.id}-${n}`) : ""}
          ${sec.entries.fields.map(f => fieldHtml(f, entry[f.id], `${sec.id}-${n}-${f.id}`)).join("")}
        </div>`).join("") + `</div>
        <div class="toolbar" style="margin-top:14px"><button id="addEntry">Add ${esc(sec.entries.label.toLowerCase())}</button></div>`;
    } else {
      if (!b[sec.id] || Array.isArray(b[sec.id])) b[sec.id] = {};
      html += `<div class="fields">` + sec.fields.map(f => fieldHtml(f, b[sec.id][f.id], `${sec.id}-${f.id}`)).join("") + `</div>`;
    }

    html += `<div class="nav">
      <button id="prevBtn" ${current === 0 ? "disabled" : ""}>← ${current > 0 ? esc(secs[current - 1].title) : ""}</button>
      <button id="nextBtn" ${current === secs.length - 1 ? "disabled" : ""}>${current < secs.length - 1 ? esc(secs[current + 1].title) : ""} →</button>
    </div>`;
    $("panel").innerHTML = html;
    hydrateImages($("panel"));

    /* wire inputs: save on every change */
    $("panel").querySelectorAll("[data-f]").forEach(el => {
      el.addEventListener("input", () => {
        const entryEl = el.closest(".entry");
        if (entryEl) b[sec.id][+entryEl.dataset.n][el.dataset.f] = el.value;
        else b[sec.id][el.dataset.f] = el.value;
        save(); renderRail();
      });
    });
    const add = $("addEntry");
    if (add) add.addEventListener("click", () => { b[sec.id].push({}); save(); renderPanel(); const first = $("panel").querySelector(`.entry[data-n="${b[sec.id].length - 1}"] input, .entry[data-n="${b[sec.id].length - 1}"] textarea`); if (first) first.focus(); });
    $("panel").querySelectorAll("[data-img]").forEach(inp => inp.addEventListener("change", async () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const n = +inp.closest(".entry").dataset.n, entry = b[sec.id][n];
      const blob = await shrink(f), key = uid();
      await ImageStore.put(key, blob);
      if (entry.img) { await ImageStore.del(entry.img); urlCache.delete(entry.img); }
      entry.img = key; save(); renderPanel();
    }));
    $("panel").querySelectorAll("[data-act]").forEach(btn => btn.addEventListener("click", () => {
      const n = +btn.closest(".entry").dataset.n, list = b[sec.id];
      if (btn.dataset.act === "del") { if (btn.dataset.armed) { if (list[n].img) ImageStore.del(list[n].img); list.splice(n, 1); } else { btn.dataset.armed = "1"; btn.textContent = "sure?"; setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = "×"; } }, 2500); return; } }
      if (btn.dataset.act === "up" && n > 0) [list[n - 1], list[n]] = [list[n], list[n - 1]];
      if (btn.dataset.act === "down" && n < list.length - 1) [list[n + 1], list[n]] = [list[n], list[n + 1]];
      save(); renderPanel(); renderRail();
    }));
    $("prevBtn").addEventListener("click", () => { current--; renderRail(); renderPanel(); window.scrollTo({ top: 0 }); });
    $("nextBtn").addEventListener("click", () => { current++; renderRail(); renderPanel(); window.scrollTo({ top: 0 }); });
  }

  /* ---------- render: everything, for whichever view is open ---------- */
  function renderAll(presetMedium) {
    renderTop();
    $("compiled").hidden = true;
    if (proj()) {
      $("library").hidden = true; $("work").hidden = false; $("backup").hidden = false;
      renderRail(); renderPanel();
    } else {
      $("work").hidden = true; $("library").hidden = false; $("backup").hidden = true;
      renderLibrary(presetMedium);
    }
  }

  /* ---------- compile ---------- */
  function listItems(v) { return String(v || "").split("\n").map(s => s.trim()).filter(Boolean); }
  function valueHtml(f, v) {
    if (!String(v || "").trim()) return "";
    if (f.type === "list") return `<h4>${esc(f.label)}</h4><ul>${listItems(v).map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
    return `<h4>${esc(f.label)}</h4><p>${esc(v)}</p>`;
  }
  function valueMd(f, v) {
    if (!String(v || "").trim()) return "";
    if (f.type === "list") return `**${f.label}**\n${listItems(v).map(i => `- ${i}`).join("\n")}\n\n`;
    return `**${f.label}**\n${v}\n\n`;
  }
  const title = () => proj().title || "Untitled Story Bible";
  /* every picture in the open bible as a data URL, so a compiled file carries them */
  async function pictureData() {
    const out = {};
    for (const k of imageKeys(bible())) { const blob = await ImageStore.get(k); if (blob) out[k] = await blobToDataUrl(blob); }
    return out;
  }
  function compileHtml(pics) {
    const b = bible();
    let out = `<h1>${esc(title())}</h1><div class="meta">Story bible · ${esc(medium().label)} · compiled ${new Date().toLocaleDateString()}</div>`;
    sections().forEach((sec, i) => {
      out += `<h2>${i + 1}. ${esc(sec.title)}</h2>`;
      const v = b[sec.id];
      if (sec.entries) {
        const list = Array.isArray(v) ? v.filter(e => Object.values(e).some(x => String(x || "").trim())) : [];
        if (!list.length) { out += `<p class="empty">Nothing entered.</p>`; return; }
        list.forEach((e, n) => { out += `<h3>${esc(e[sec.entries.fields[0].id] || sec.entries.label + " " + (n + 1))}</h3>`; if (e.img && pics[e.img]) out += `<p><img src="${pics[e.img]}" alt="" style="max-width:100%;border-radius:6px"></p>`; sec.entries.fields.slice(e[sec.entries.fields[0].id] ? 1 : 0).forEach(f => out += valueHtml(f, e[f.id])); });
      } else {
        const body = sec.fields.map(f => valueHtml(f, v && v[f.id])).join("");
        out += body || `<p class="empty">Nothing entered.</p>`;
      }
    });
    return out;
  }
  function compileMd(pics) {
    const b = bible();
    let out = `# ${title()}\n\nStory bible · ${medium().label} · compiled ${new Date().toLocaleDateString()}\n\n`;
    sections().forEach((sec, i) => {
      out += `## ${i + 1}. ${sec.title}\n\n`;
      const v = b[sec.id];
      if (sec.entries) {
        const list = Array.isArray(v) ? v.filter(e => Object.values(e).some(x => String(x || "").trim())) : [];
        if (!list.length) { out += `_Nothing entered._\n\n`; return; }
        list.forEach((e, n) => { out += `### ${e[sec.entries.fields[0].id] || sec.entries.label + " " + (n + 1)}\n\n`; if (e.img && pics[e.img]) out += `![${e.title || "reference"}](${pics[e.img]})\n\n`; sec.entries.fields.slice(e[sec.entries.fields[0].id] ? 1 : 0).forEach(f => out += valueMd(f, e[f.id])); });
      } else {
        const body = sec.fields.map(f => valueMd(f, v && v[f.id])).join("");
        out += body || `_Nothing entered._\n\n`;
      }
    });
    return out;
  }
  function download(name, text, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function standaloneHtml(pics) {
    return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title())}</title><style>body{font-family:Georgia,serif;max-width:80ch;margin:40px auto;padding:0 20px;line-height:1.5}h2{border-bottom:1px solid #ccc;padding-bottom:4px;margin-top:32px}h4{font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#666;margin:12px 0 2px}p{white-space:pre-wrap;margin:0 0 8px}.empty{color:#888;font-style:italic}.meta{color:#666;font-size:13px}</style></head><body>${compileHtml(pics)}</body></html>`;
  }
  const fileStem = () => title().replace(/[^\w]+/g, "_");

  /* ---------- top bar and compiled-view buttons ---------- */
  $("libraryBtn").addEventListener("click", () => showLibrary());
  $("renameBtn").addEventListener("click", () => { const t = prompt("Title for this bible", proj().title); if (t != null && t.trim()) { proj().title = t.trim(); save(); renderTop(); } });
  $("compileBtn").addEventListener("click", async () => { $("doc").innerHTML = compileHtml(await pictureData()); $("work").hidden = true; $("compiled").hidden = false; window.scrollTo({ top: 0 }); });
  $("backBtn").addEventListener("click", () => { $("compiled").hidden = true; $("work").hidden = false; });
  $("copyMdBtn").addEventListener("click", async () => navigator.clipboard.writeText(compileMd(await pictureData())).then(() => toast("Copied as Markdown")).catch(() => toast("Copy blocked here; use Download")));
  $("dlMdBtn").addEventListener("click", async () => download(fileStem() + "_bible.md", compileMd(await pictureData()), "text/markdown"));
  $("dlHtmlBtn").addEventListener("click", async () => download(fileStem() + "_bible.html", standaloneHtml(await pictureData()), "text/html"));
  $("printBtn").addEventListener("click", () => window.print());

  /* ---------- backup ----------
     A code is base64 of JSON and carries text only (pictures are too big
     for a clipboard). The backup file is JSON with the pictures inside it.
     Shapes accepted on restore, from a code or a file:
       { v: 2, project: {...}, images? }   one bible → added alongside the others
       { v: 2, projects: [...], images? }  everything → replaces everything
       { medium, bibles: {...} }           an old version-1 code → migrated, then added
     "images" is { key: dataURL } and is only present in files. */
  const encode = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  const decode = (s) => JSON.parse(decodeURIComponent(escape(atob(s.trim()))));
  $("makeBtn").addEventListener("click", () => { $("code").value = encode({ v: 2, project: proj() }); toast("Code for this bible ready (text only)"); });
  $("makeAllBtn").addEventListener("click", () => { $("code").value = encode(data); toast("Code for everything ready (text only)"); });
  async function imagesFor(projects) { const out = {}; for (const p of projects) for (const k of imageKeys(p.bible)) { const blob = await ImageStore.get(k); if (blob) out[k] = await blobToDataUrl(blob); } return out; }
  $("dlBackupBtn").addEventListener("click", async () => {
    const images = await imagesFor([proj()]);
    download(fileStem() + "_backup.json", JSON.stringify({ v: 2, project: proj(), images }), "application/json"); toast("Backup file saved");
  });
  $("dlAllBackupBtn").addEventListener("click", async () => {
    const images = await imagesFor(data.projects);
    download("story_bibles_backup.json", JSON.stringify(Object.assign({}, data, { images })), "application/json"); toast("Backup file saved");
  });
  $("restoreFile").addEventListener("change", async () => {
    const f = $("restoreFile").files && $("restoreFile").files[0]; if (!f) return;
    try { await restore(JSON.parse(await f.text())); } catch (e) { toast("That file did not read as a backup"); }
    $("restoreFile").value = "";
  });
  /* put any pictures that came with a backup into the store, under fresh keys */
  async function absorbImages(projects, images) {
    if (!images) return;
    for (const p of projects) for (const v of Object.values(p.bible)) if (Array.isArray(v)) for (const e of v) if (e.img && images[e.img]) { const key = uid(); await ImageStore.put(key, await dataUrlToBlob(images[e.img])); e.img = key; }
  }
  async function restore(o) {
    if (o && o.v === 2 && o.project && o.project.bible && MEDIA[o.project.medium]) {
      const p = Object.assign(makeProject(o.project.title || "Restored bible", o.project.medium), { bible: o.project.bible });
      await absorbImages([p], o.images);
      data.projects.push(p); openProject(p.id); return toast("Bible restored");
    }
    if (o && o.v === 2 && Array.isArray(o.projects)) { await absorbImages(o.projects, o.images); data = { v: 2, current: o.current, projects: o.projects }; current = 0; save(false); route(); return toast("Everything restored"); }
    const m = migrate(o);
    if (m && m.projects.length) { m.projects.forEach(p => data.projects.push(p)); save(false); await migrateImages(); openProject(m.projects[0].id); return toast("Restored from an older code"); }
    toast("That did not read as a backup");
  }
  $("copyCodeBtn").addEventListener("click", () => { const t = $("code"); if (!t.value) return toast("Make a code first"); navigator.clipboard.writeText(t.value).then(() => toast("Copied")).catch(() => { t.select(); toast("Select and copy"); }); });
  $("restoreBtn").addEventListener("click", () => {
    let o; try { o = decode($("code").value); } catch (e) { return toast("That code did not read as a backup"); }
    restore(o);
  });
  let armed = false;
  $("clearBtn").addEventListener("click", () => { if (armed) { imageKeys(proj().bible).forEach(k => ImageStore.del(k)); proj().bible = {}; current = 0; save(); renderAll(); armed = false; $("clearBtn").textContent = "Clear this bible"; toast("Cleared"); } else { armed = true; $("clearBtn").textContent = "Click again to clear"; setTimeout(() => { armed = false; $("clearBtn").textContent = "Clear this bible"; }, 3000); } });

  save(false);   // writes the migrated shape back the first time
  route();
  migrateImages().then(() => { if (proj()) renderPanel(); });
  ImageStore.persist();
})();
