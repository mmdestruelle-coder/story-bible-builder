/* ============================================================
   Story Bible Builder — app logic
   ------------------------------------------------------------
   Reads MEDIA from sections.js and REF from reference.js.
   Keeps all data in one object:

     data = {
       v: 3,
       current: "<project id>" | null,
       projects: [ { id, title, medium, worldId?, author?, created, updated, bible }, … ]
     }

   A project is one bible. A medium of "world" is a World bible: the
   shared pages for a series. A book with worldId reads and writes
   its shared categories in that world's bible instead of its own.

   The bible is keyed by category id, then group id:
     bible[cat][group] = { fieldId: value, _done }           a form
     bible[cat][group] = { sets: [name…], items: [sheet…], _done }
       sheet = { _id, _set, _done, _book?, img?, img2?, fieldId: value… }
     bible[cat]._groups = [ { id, title, from } ]           groups the writer added

   Saved to localStorage under KEY on every keystroke. "Save section"
   marks a group done (the ring and rail dots count those). Pictures
   live in IndexedDB through ImageStore (store.js); a sheet keeps only
   their keys. Backup codes carry text only; backup files carry
   pictures too.
   ============================================================ */
(function () {
  const KEY = "story-bible-builder-v1";
  const GUIDE_KEY = "sbb-guide-me", RAIL_KEY = "sbb-advanced-open";
  const $ = (id) => document.getElementById(id);

  /* ---------- state ---------- */
  let data = migrate(load()) || { v: 3, current: null, projects: [] };
  let cur = { cat: 0, group: {}, open: {} };   // active category index; active group per category; open sheet per group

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
  const filled = (v) => String(v == null ? "" : v).trim() !== "";
  const blobToDataUrl = (blob) => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  const dataUrlToBlob = (u) => fetch(u).then(r => r.blob());
  const urlCache = new Map();
  async function imageUrl(key) {
    if (!key) return null;
    if (urlCache.has(key)) return urlCache.get(key);
    const blob = await ImageStore.get(key); if (!blob) return null;
    const u = URL.createObjectURL(blob); urlCache.set(key, u); return u;
  }

  /* ---------- walking a bible ---------- */
  function* allItems(bible) {
    for (const cat of Object.values(bible || {})) if (cat && typeof cat === "object")
      for (const [k, g] of Object.entries(cat)) if (k !== "_groups" && g && Array.isArray(g.items)) for (const it of g.items) yield it;
  }
  function imageKeys(bible) { const out = []; for (const it of allItems(bible)) { if (it.img) out.push(it.img); if (it.img2) out.push(it.img2); } return out; }
  function hasContent(bible) {
    for (const cat of Object.values(bible || {})) if (cat && typeof cat === "object")
      for (const [k, g] of Object.entries(cat)) {
        if (k === "_groups" || !g) continue;
        if (Array.isArray(g.items)) { if (g.items.some(it => Object.entries(it).some(([f, v]) => !f.startsWith("_") && f !== "img" && f !== "img2" && filled(v)) || it.img)) return true; }
        else if (Object.entries(g).some(([f, v]) => !f.startsWith("_") && filled(v))) return true;
      }
    return false;
  }

  /* ---------- migration ----------
     v1: one bible per medium { medium, bibles }.
     v2: projects whose bible was flat: bible[sectionId] = {fields} | [entries].
     Both are carried into v3 by dropping each old section into the first
     group of the category with the same id. */
  function migrate(o) {
    if (!o) return null;
    if (o.v === 3 && Array.isArray(o.projects)) { o.projects.forEach(p => { if (p.medium === "screen") p.medium = "feature"; }); return o; }
    let projects = [];
    if (o.v === 2 && Array.isArray(o.projects)) projects = o.projects;
    else if (o.bibles) for (const m in o.bibles) { if (!MEDIA[m]) continue; const p = makeProject(`Untitled ${MEDIA[m].label.toLowerCase()}`, m); p.bible = o.bibles[m]; projects.push(p); }
    else return null;
    for (const p of projects) {
      if (p.medium === "screen") p.medium = "feature";
      if (!MEDIA[p.medium]) continue;
      const old = p.bible || {}, fresh = {};
      for (const cat of MEDIA[p.medium].categories) {
        const v = old[cat.id]; if (!v) continue;
        if (Array.isArray(v)) {
          const g = cat.groups.find(x => x.kind === "sheets"); if (!g) continue;
          fresh[cat.id] = { [g.id]: { sets: [], items: v.map(e => { const it = { _id: uid() }; for (const [k, x] of Object.entries(e)) { if (k === "image") continue; it[k] = x; } return it; }) } };
        } else {
          const g = cat.groups.find(x => x.kind === "form") || cat.groups[0];
          if (g.kind === "form") fresh[cat.id] = { [g.id]: Object.assign({}, v) };
          else fresh[cat.id] = { [g.id]: { sets: [], items: [Object.assign({ _id: uid() }, v)] } };
        }
      }
      p.bible = fresh;
    }
    return { v: 3, current: o.current || (projects[0] && projects[0].id) || null, projects };
  }

  /* ---------- projects ---------- */
  function makeProject(title, medium) { const t = Date.now(); return { id: uid(), title, medium, created: t, updated: t, bible: {} }; }
  const proj = () => data.projects.find(p => p.id === data.current) || null;
  const medium = () => MEDIA[proj().medium];
  const worldOf = (p) => (p = p || proj()) && p.worldId ? data.projects.find(x => x.id === p.worldId && x.medium === "world") || null : null;
  const worlds = () => data.projects.filter(p => p.medium === "world");
  const byRecent = () => data.projects.slice().sort((a, b) => b.updated - a.updated);
  const isShared = (cat, group) => !!(cat.shared && !(group && group.bookOnly) && worldOf());
  /* which bible a category (and group) is stored in */
  const bibleFor = (cat, group) => isShared(cat, group) ? worldOf().bible : proj().bible;
  function slot(cat, group) {
    const b = bibleFor(cat, group); if (!b[cat.id]) b[cat.id] = {};
    const c = b[cat.id];
    if (!c[group.id]) c[group.id] = group.kind === "form" ? {} : { sets: [], items: [] };
    if (group.kind === "sheets") { if (!Array.isArray(c[group.id].sets)) c[group.id].sets = []; if (!Array.isArray(c[group.id].items)) c[group.id].items = []; }
    return c[group.id];
  }
  const customGroups = (cat) => { const b = bibleFor(cat); return (b[cat.id] && b[cat.id]._groups) || []; };
  /* every group of a category: built in, then the writer's own */
  function groupsOf(cat) {
    const own = customGroups(cat).map(g => {
      const from = cat.groups.find(x => x.id === g.from);
      return from ? Object.assign({}, from, { id: g.id, title: g.title, custom: true, guide: "" })
        : { id: g.id, title: g.title, kind: "form", custom: true, blocks: [{ fields: [{ id: "notes", label: "Notes", type: "textarea", rows: 8 }] }] };
    });
    return cat.groups.concat(own);
  }

  function openProject(id) {
    if (!data.projects.some(p => p.id === id)) return showLibrary();
    data.current = id; cur = { cat: 0, group: {}, open: {} }; save(false);
    history.replaceState(null, "", "#p=" + id);
    renderAll();
  }
  function showLibrary(presetMedium) {
    data.current = null; save(false);
    history.replaceState(null, "", location.pathname);
    renderAll(presetMedium);
  }
  function createProject(title, m, worldChoice) {
    const p = makeProject(title.trim() || `Untitled ${MEDIA[m].label.toLowerCase()}`, m);
    if (m !== "world" && worldChoice) {
      if (worldChoice === "new") { const w = makeProject(`${p.title} world`, "world"); data.projects.push(w); p.worldId = w.id; }
      else if (data.projects.some(x => x.id === worldChoice)) p.worldId = worldChoice;
    }
    data.projects.push(p); openProject(p.id); toast(m === "world" ? "New world started" : "New bible started");
  }
  async function duplicateProject(id) {
    const src = data.projects.find(p => p.id === id); if (!src) return;
    const p = Object.assign(makeProject(src.title + " (copy)", src.medium), { worldId: src.worldId });
    p.bible = JSON.parse(JSON.stringify(src.bible));
    for (const it of allItems(p.bible)) for (const k of ["img", "img2"]) if (it[k]) { const blob = await ImageStore.get(it[k]); const key = uid(); if (blob) await ImageStore.put(key, blob); it[k] = key; }
    data.projects.push(p); save(false); renderAll(); toast("Copied");
  }
  async function deleteProject(id) {
    const p = data.projects.find(x => x.id === id);
    if (p) for (const k of imageKeys(p.bible)) await ImageStore.del(k);
    data.projects = data.projects.filter(x => x.id !== id);
    data.projects.forEach(x => { if (x.worldId === id) delete x.worldId; });
    if (data.current === id) data.current = null;
    save(false); renderAll(); toast("Deleted");
  }
  /* make a World from a book: the shared categories move to the world, the book links to it */
  function promoteToWorld(id) {
    const p = data.projects.find(x => x.id === id); if (!p || p.medium === "world" || p.worldId) return;
    const w = makeProject(`${p.title} world`, "world");
    for (const cat of MEDIA[p.medium].categories) if (cat.shared && p.bible[cat.id]) {
      w.bible[cat.id] = p.bible[cat.id];
      const keep = {};
      for (const g of cat.groups) if (g.bookOnly && w.bible[cat.id][g.id]) { keep[g.id] = w.bible[cat.id][g.id]; delete w.bible[cat.id][g.id]; }
      p.bible[cat.id] = keep;
    }
    data.projects.push(w); p.worldId = w.id; save(); renderAll(); toast("World made; this book now shares it");
  }
  /* link a book to a world (or none); shared pages the book already has move over if the world's are empty */
  function linkWorld(p, worldId) {
    if (!worldId) { delete p.worldId; save(); renderAll(); return toast("Unlinked from its world"); }
    const w = data.projects.find(x => x.id === worldId && x.medium === "world"); if (!w) return;
    for (const cat of MEDIA[p.medium].categories) if (cat.shared && p.bible[cat.id]) {
      if (!w.bible[cat.id] || !hasContent({ x: w.bible[cat.id] })) {
        w.bible[cat.id] = Object.assign({}, w.bible[cat.id] || {}, p.bible[cat.id]);
        for (const g of cat.groups) if (g.bookOnly) delete w.bible[cat.id][g.id];
        const keep = {}; for (const g of cat.groups) if (g.bookOnly && p.bible[cat.id][g.id]) keep[g.id] = p.bible[cat.id][g.id];
        p.bible[cat.id] = keep;
      }
    }
    p.worldId = w.id; save(); renderAll(); toast(`Linked to ${w.title}`);
  }

  /* ---------- routing ----------
     #p=<id>     opens that project.
     #library    My bibles.
     #novel …    the most recently edited bible of that medium, or the New form. */
  function route() {
    const h = location.hash.replace("#", "");
    if (h.startsWith("p=")) return openProject(h.slice(2));
    if (h === "library") return showLibrary();
    if (h === "screen") return showLibrary("feature");
    if (MEDIA[h]) { const p = byRecent().find(x => x.medium === h); return p ? openProject(p.id) : showLibrary(h); }
    if (proj()) openProject(proj().id); else showLibrary();
  }
  window.addEventListener("hashchange", route);

  /* ---------- the rail: which categories show ---------- */
  const advancedOpen = () => { try { return localStorage.getItem(RAIL_KEY) === "1"; } catch (e) { return false; } };
  const guideOn = () => { try { return localStorage.getItem(GUIDE_KEY) === "1"; } catch (e) { return false; } };
  function cats() { return medium().categories; }
  function visibleCats() { const all = cats(); return medium().isWorld ? all : all.filter(c => c.level === "basic" || advancedOpen()); }
  function groupDone(cat, g) { const s = slot(cat, g); return !!s._done; }
  function catState(cat) {
    const gs = groupsOf(cat), done = gs.filter(g => groupDone(cat, g)).length;
    return done === 0 ? "" : done === gs.length ? "done" : "half";
  }
  function progress() {
    let done = 0, total = 0;
    for (const cat of cats()) for (const g of groupsOf(cat)) { total++; if (groupDone(cat, g)) done++; }
    return { done, total };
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
    const list = byRecent(), ws = worlds();
    const sel = presetMedium || "novel";
    const opt = (k) => `<option value="${k}" ${k === sel ? "selected" : ""}>${esc(MEDIA[k].label)}${k === "world" ? " · for a series" : ""}</option>`;
    let opts = "", grp = null;
    for (const k of Object.keys(MEDIA)) { const g = MEDIA[k].group || null; if (g !== grp) { if (grp) opts += "</optgroup>"; if (g) opts += `<optgroup label="${esc(g)}">`; grp = g; } opts += opt(k); }
    if (grp) opts += "</optgroup>";
    const worldOpts = `<option value="">No, a single story</option>` + ws.map(w => `<option value="${w.id}">${esc(w.title)}</option>`).join("") + `<option value="new">A new world, started with this book</option>`;
    $("library").innerHTML = `
      <form class="newbible" id="newForm">
        <h2>Start a new bible</h2>
        <div class="fields three">
          <div><label class="label" for="newTitle">Title</label><input type="text" id="newTitle" placeholder="The working title" autocomplete="off"></div>
          <div><label class="label" for="newMedium">Medium</label><select id="newMedium">${opts}</select></div>
          <div id="worldRow" ${sel === "world" ? "hidden" : ""}><label class="label" for="newWorld">Part of a world?</label><select id="newWorld">${worldOpts}</select><div class="hint">A world holds the pages a series shares: characters, places, history. Books link to it.</div></div>
        </div>
        <div class="toolbar" style="margin-top:12px"><button class="primary" type="submit">Start building</button></div>
      </form>
      <h2 style="margin-top:28px">Your bibles</h2>
      ${storageMeter()}
      ${list.length ? `<div class="libgrid">` + list.map(p => {
        const w = worldOf(p);
        return `<article class="libcard ${p.medium === "world" ? "isworld" : ""}" data-id="${p.id}">
          <h3>${esc(p.title)}</h3>
          <div class="note">${esc(MEDIA[p.medium] ? MEDIA[p.medium].label : p.medium)}${w ? ` · in ${esc(w.title)}` : ""} · edited ${when(p.updated)}</div>
          <div class="toolbar">
            <button class="primary" data-act="open">Open</button>
            <button data-act="dup">Duplicate</button>
            ${p.medium !== "world" && !p.worldId ? `<button class="ghost" data-act="promote" title="Move the shared pages into a new World this book links to">Make a world</button>` : ""}
            <span class="spacer"></span>
            <button class="ghost" data-act="del">Delete</button>
          </div>
        </article>`; }).join("") + `</div>`
      : `<p class="note">No bibles yet. Start one above; it is saved in this browser as you type.</p>`}`;

    fillImageUsage();
    $("newMedium").addEventListener("change", () => { $("worldRow").hidden = $("newMedium").value === "world"; });
    $("newForm").addEventListener("submit", e => { e.preventDefault(); createProject($("newTitle").value, $("newMedium").value, $("newWorld").value); });
    if (presetMedium) $("newTitle").focus();
    $("library").querySelectorAll("[data-act]").forEach(btn => btn.addEventListener("click", () => {
      const id = btn.closest(".libcard").dataset.id, act = btn.dataset.act;
      if (act === "open") return openProject(id);
      if (act === "dup") return duplicateProject(id);
      if (act === "promote") return promoteToWorld(id);
      if (act === "del") {
        if (btn.dataset.armed) return deleteProject(id);
        btn.dataset.armed = "1"; btn.textContent = "Click again to delete";
        setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = "Delete"; } }, 3000);
      }
    }));
  }

  /* ---------- render: top bar ---------- */
  function ringHtml(done, total) {
    const pct = total ? done / total : 0, r = 17, c = 2 * Math.PI * r;
    return `<svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="${r}"/><circle cx="22" cy="22" r="${r}" class="fill" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct)).toFixed(1)}"/></svg><span><b>${Math.round(pct * 100)}%</b><br>${done} of ${total} sections saved</span>`;
  }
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
    const w = worldOf();
    $("mediumTitle").textContent = `${p.title} · ${medium().label}${medium().isWorld ? "" : " bible"}`;
    $("tagline").textContent = medium().isWorld ? "The pages this series shares · books that link here read and write them" : (w ? `Part of ${w.title} · shared pages are marked` : "One section at a time, then compile · switch media from the Builder menu");
    $("blurb").textContent = medium().blurb;
    $("progress").hidden = false; $("projectTools").hidden = false;
    $("worldBtn").hidden = !!medium().isWorld;
    $("worldBtn").textContent = w ? `World: ${w.title}` : "World…";
    const pr = progress(); $("progress").innerHTML = ringHtml(pr.done, pr.total);
    document.title = `${p.title} · Story Bible Builder`;
  }

  /* ---------- render: rail ---------- */
  const words = (n) => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function renderRail() {
    const all = cats(), basic = all.filter(c => c.level === "basic"), adv = all.filter(c => c.level !== "basic");
    const btn = (c, n) => `<button data-i="${all.indexOf(c)}" aria-current="${all.indexOf(c) === cur.cat}"><span><span class="num">${String(n).padStart(2, "0")}</span>${esc(c.title)}</span><span class="dot ${catState(c)}"></span></button>`;
    let n = 0;
    let html = medium().isWorld
      ? `<div class="railhead">The shared pages</div>` + all.map(c => btn(c, ++n)).join("")
      : `<div class="railhead">For beginning writers<small>Start here. The ${words(basic.length)} every bible needs.</small></div>` + basic.map(c => btn(c, ++n)).join("") +
        `<details class="railadv" ${advancedOpen() ? "open" : ""}><summary>For advanced writers<small>${cap(words(adv.length))} more, when the story asks for them.</small></summary>` + adv.map(c => btn(c, ++n)).join("") + `</details>`;
    $("rail").innerHTML = html;
    $("rail").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { cur.cat = +b.dataset.i; renderRail(); renderPanel(); window.scrollTo({ top: 0 }); }));
    const d = $("rail").querySelector(".railadv");
    if (d) d.addEventListener("toggle", () => { try { localStorage.setItem(RAIL_KEY, d.open ? "1" : "0"); } catch (e) {} });
    const pr = progress(); $("progress").innerHTML = ringHtml(pr.done, pr.total);
  }

  /* ---------- names for reference fields ---------- */
  function namesIn(catIds) {
    const out = new Set();
    for (const cid of [].concat(catIds)) {
      const cat = cats().find(c => c.id === cid); if (!cat) continue;
      for (const g of groupsOf(cat)) if (g.kind === "sheets") for (const it of slot(cat, g).items) { const v = it[g.sheet.summary[0]]; if (filled(v)) out.add(String(v).trim()); }
    }
    return [...out].sort();
  }

  /* ---------- render: one field ---------- */
  function fieldHtml(f, value, name) {
    const v = esc(value);
    const hint = f.hint ? `<div class="hint">${esc(f.hint)}</div>` : "";
    const table = f.table && REF[f.table] ? refTable(REF[f.table]) : "";
    /* six-column grid: cols 3 → a third, cols 2 → half, text → full; paragraphs half unless long */
    const long = (f.type === "textarea" || f.type === "list") && (f.rows || 3) >= 5;
    const n = f.cols ? Math.round(6 / f.cols) : (f.type === "textarea" || f.type === "list") && !long ? 3 : 6;
    const span = ` style="grid-column:span ${n}"`;
    if (f.type === "select") return `<div${span}><label class="label" for="${name}">${esc(f.label)}</label><select id="${name}" data-f="${f.id}"><option value="">—</option>${f.options.map(o => `<option ${o === value ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>${hint}${table}</div>`;
    if (f.type === "ref") return `<div${span}><label class="label" for="${name}">${esc(f.label)}</label><input type="text" id="${name}" data-f="${f.id}" value="${v}" list="dl-${[].concat(f.ref).join("-")}">${hint}${table}</div>`;
    if (f.type === "text") return `<div${span}><label class="label" for="${name}">${esc(f.label)}</label><input type="text" id="${name}" data-f="${f.id}" value="${v}">${hint}${table}</div>`;
    const ph = f.type === "list" ? "One per line" : "";
    return `<div${span}><label class="label" for="${name}">${esc(f.label)}</label><textarea id="${name}" data-f="${f.id}" placeholder="${ph}" rows="${f.rows || 2}">${v}</textarea>${hint}${table}</div>`;
  }
  function refTable(tb) {
    return `<details class="ref"><summary>${esc(tb.caption)}</summary><table><thead><tr>${tb.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${tb.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>${tb.note ? `<p class="hint">${esc(tb.note)}</p>` : ""}</details>`;
  }
  /* a block: heading, Guide me switch when the block has a guided list, then its fields */
  function blockHtml(bl, values, prefix) {
    const guided = bl.guided && guideOn();
    const fields = guided ? bl.guided : bl.fields;
    const head = bl.title || bl.guided ? `<div class="blockhead">${bl.title ? `<h4>${esc(bl.title)}</h4>` : "<span></span>"}${bl.guided ? `<button type="button" class="sw ${guideOn() ? "on" : ""}" data-guide="1" aria-pressed="${guideOn()}"><i></i>Guide me</button>` : ""}</div>` : "";
    const guide = bl.guide ? `<p class="guide small">${esc(bl.guide)}</p>` : "";
    return `${head}${guide}<div class="fields grid">${fields.map(f => fieldHtml(f, values[f.id], `${prefix}-${f.id}`)).join("")}</div>`;
  }

  /* ---------- pictures ---------- */
  function picSlots(item, which, prefix) {
    const slotHtml = (key, label) => `<div class="pic">${item[key] ? `<img data-imgkey="${esc(item[key])}" alt="">` : `<div class="imgempty">No picture yet</div>`}<label class="filebtn small"><input type="file" accept="image/*" data-img="${key}">${label}</label></div>`;
    if (which === "two") return `<div class="pics">${slotHtml("img", "Face")}${slotHtml("img2", "Full body")}</div>`;
    return `<div class="pics one">${slotHtml("img", "Picture")}</div>`;
  }
  function hydrateImages(rootEl) {
    rootEl.querySelectorAll("img[data-imgkey]").forEach(el => imageUrl(el.dataset.imgkey).then(u => { if (u) el.src = u; else el.replaceWith(Object.assign(document.createElement("div"), { className: "imgempty", textContent: "Picture missing (not in this browser)" })); }));
  }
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

  /* ---------- render: a sheet (open) and its row (closed) ---------- */
  const summaryOf = (g, it) => g.sheet.summary.map(f => it[f]).filter(filled).map(String);
  function rowHtml(g, it, cat) {
    const s = summaryOf(g, it), title = s[0] || `(unnamed ${g.sheet.label.replace(/^an? /, "")})`;
    let line = s.slice(1).join(" · ");
    if (g.view === "pairs") { line = s.slice(2).join(" · "); }
    const name = g.view === "pairs" ? `${s[0] || "?"} ↔ ${s[1] || "?"}` : title;
    const book = it._book && isShared(cat, g) ? `<span class="tag">book only</span>` : "";
    return `<button class="card" data-open="${it._id}"><span class="cname">${esc(name)}</span><span class="cline">${esc(line)}${book}</span><span class="cdot ${it._done ? "done" : ""}"></span></button>`;
  }
  function sheetHtml(cat, g, it, prefix) {
    const s = summaryOf(g, it);
    const title = g.view === "pairs" ? `${s[0] || "?"} ↔ ${s[1] || "?"}` : (s[0] || `New ${g.sheet.label.replace(/^an? /, "")}`);
    const shared = isShared(cat, g);
    return `<div class="sheet" data-item="${it._id}">
      <header><h3>${esc(title)}</h3><span class="toolbar">
        ${shared ? `<label class="chk"><input type="checkbox" data-book="1" ${it._book ? "checked" : ""}> book only</label>` : ""}
        <button class="ghost" data-move="up" title="Move up">↑</button><button class="ghost" data-move="down" title="Move down">↓</button>
        <button class="ghost" data-del="1" title="Remove">×</button><button class="ghost" data-close="1">Close</button></span></header>
      ${g.sheet.picture ? picSlots(it, g.sheet.picture, prefix) : ""}
      ${g.sheet.blocks.map((bl, i) => blockHtml(bl, it, `${prefix}-${i}`)).join("")}
    </div>`;
  }

  /* ---------- render: the list of a sheets group, by view ---------- */
  function listHtml(cat, g, s, openId) {
    const mine = s.items.filter(it => !it._book || it._book === proj().id || medium().isWorld);
    const open = (it) => it._id === openId ? sheetHtml(cat, g, it, `${cat.id}-${g.id}-${it._id}`) : null;
    const addBtn = (setName) => `<div class="toolbar"><button data-add="${esc(setName || "")}">Add ${esc(g.sheet.label)}${setName ? ` to ${esc(setName)}` : ""}</button></div>`;

    if (g.view === "table") {
      const head = g.sheet.summary.map(f => g.sheet.blocks.flatMap(b => b.fields).find(x => x.id === f)).filter(Boolean);
      const rows = mine.map(it => open(it) || `<tr data-open="${it._id}">${head.map(f => `<td>${esc(it[f.id])}</td>`).join("")}<td><span class="cdot ${it._done ? "done" : ""}"></span></td></tr>`);
      return `<table class="sheettable"><thead><tr>${head.map(f => `<th>${esc(f.label)}</th>`).join("")}<th></th></tr></thead><tbody>${rows.map(r => r.startsWith("<tr") ? r : `<tr><td colspan="${head.length + 1}">${r}</td></tr>`).join("")}</tbody></table>
        <div class="toolbar">${addBtn().replace(/<\/?div[^>]*>/g, "")}${g.pull ? `<button class="ghost" data-pull="1">Pull names from other pages</button>` : ""}</div>`;
    }
    if (g.view === "board") {
      return `<div class="board">${mine.map(it => open(it) ? `<div class="tile wide">${open(it)}</div>` : `<button class="tile" data-open="${it._id}"><div class="ph">${it.img ? `<img data-imgkey="${esc(it.img)}" alt="">` : "no picture"}</div><div class="cap"><b>${esc(it[g.sheet.summary[0]] || "Untitled")}</b><span>${esc(it[g.sheet.summary[1]] || "")}</span></div></button>`).join("")}
        <button class="tile add" data-add="">+ Add pictures</button></div>`;
    }
    if (g.view === "timeline") {
      return `<div class="tl">${mine.map(it => open(it) || (it.era === "An era or part heading"
        ? `<button class="ev era" data-open="${it._id}"><span></span><span>${esc(it.what || it.when || "Part")}</span><span></span></button>`
        : `<button class="ev" data-open="${it._id}"><span class="when">${esc(it.when)}</span><span class="what"><b>${esc(it.what || "(untitled)")}</b><span>${esc(it.changes || "")}</span></span><span class="tag">${esc(it.chapter || "")}</span></button>`)).join("")}</div>${addBtn()}`;
    }
    if (g.view === "outline") {
      const shape = slot(cat, cat.groups[0]); const parts = String(shape[g.partsField || "parts"] || "").split("\n").map(x => x.trim()).filter(Boolean);
      const extra = [...new Set(mine.map(it => it.part).filter(filled))].filter(x => !parts.includes(x));
      const cols = parts.concat(extra); const un = mine.filter(it => !filled(it.part));
      const [f0, f1] = g.sheet.summary;
      const col = (name, items) => `<div class="act"><h5>${esc(name)}</h5>${items.map(it => `<button class="ch" data-open="${it._id}"><span>${esc(it[f0] || "(untitled)")}</span><i>${esc(it[f1] || "")}</i></button>`).join("") || `<div class="hint">Nothing here yet</div>`}</div>`;
      const outline = cols.length ? `<div class="acts">${cols.map(n => col(n, mine.filter(it => it.part === n))).join("")}${un.length ? col("Not placed", un) : ""}</div>` : `<p class="hint">Fill in the list under ${esc(cat.groups[0].title)} and the rows will sort themselves into columns here.</p>`;
      const opened = mine.find(it => it._id === openId);
      return outline + (opened ? open(opened) : "") + addBtn();
    }
    /* rows, grouped by set */
    const setNames = s.sets.slice(); for (const it of mine) if (it._set && !setNames.includes(it._set)) setNames.push(it._set);
    const loose = mine.filter(it => !it._set);
    let html = loose.map(it => open(it) || rowHtml(g, it, cat)).join("");
    if (!loose.length && !setNames.length) html += `<p class="hint">Nothing here yet.</p>`;
    html += addBtn();
    if (g.sets !== false) {
      html += setNames.map(n => `<div class="set"><div class="sethead"><span>${esc(n)}</span><span class="toolbar"><button class="ghost" data-setren="${esc(n)}">Rename</button><button class="ghost" data-setmove="up" data-set="${esc(n)}">↑</button><button class="ghost" data-setmove="down" data-set="${esc(n)}">↓</button></span></div>
        ${mine.filter(it => it._set === n).map(it => open(it) || rowHtml(g, it, cat)).join("")}${addBtn(n)}</div>`).join("");
      html += `<div class="toolbar"><button class="ghost" data-addset="1">+ Add a set</button><span class="hint">A set is a heading of your own inside this group: "Witch houses", "The precinct".</span></div>`;
    }
    return html;
  }

  /* ---------- render: the active category ---------- */
  function renderPanel() {
    const cat = cats()[cur.cat], groups = groupsOf(cat);
    const gi = Math.min(cur.group[cat.id] || 0, groups.length - 1), g = groups[gi], s = slot(cat, g);
    const shared = isShared(cat, g), w = worldOf();
    const badge = cat.shared && w ? `<div class="badge"><b></b> Shared with ${esc(w.title)} · what you change here changes there${g.bookOnly ? " · this group stays with the book" : ""}</div>` : (medium().isWorld ? `<div class="badge"><b></b> Books linked to this world read this page</div>` : "");
    let html = `<h2>${esc(cat.title)}</h2>${badge}<p class="guide">${esc(cat.guide)}</p>
      <div class="tabs">${groups.map((x, i) => `<button data-g="${i}" aria-current="${i === gi}">${esc(x.title)}</button>`).join("")}${cat.addGroup ? `<button class="add" data-addgroup="1">+ ${esc(cat.addGroup)}</button>` : ""}</div>`;
    if (g.custom) html += `<div class="toolbar small"><button class="ghost" data-grpren="1">Rename this group</button><button class="ghost" data-grpdel="1">Remove this group</button></div>`;
    if (g.guide) html += `<p class="guide">${esc(g.guide)}</p>`;
    html += g.kind === "form"
      ? g.blocks.map((bl, i) => blockHtml(bl, s, `${cat.id}-${g.id}-${i}`)).join("")
      : listHtml(cat, g, s, cur.open[cat.id + "/" + g.id]);
    html += `<div class="savebar"><span class="hint">${s._done ? "Saved. Keep editing; press again when you are done with your changes." : "Everything you type is kept as you go. Save marks this section finished."}</span><button class="primary" data-save="1">${s._done ? "Saved ✓" : "Save section"}</button></div>`;
    const vis = visibleCats(), vi = vis.indexOf(cat);
    html += `<div class="nav"><button id="prevBtn" ${vi <= 0 ? "disabled" : ""}>← ${vi > 0 ? esc(vis[vi - 1].title) : ""}</button><button id="nextBtn" ${vi >= vis.length - 1 ? "disabled" : ""}>${vi < vis.length - 1 ? esc(vis[vi + 1].title) : ""} →</button></div>`;
    /* datalists for reference fields */
    const refs = new Set(); for (const grp of groups) for (const bl of (grp.kind === "form" ? grp.blocks : grp.sheet.blocks)) for (const f of (bl.fields || []).concat(bl.guided || [])) if (f.type === "ref") refs.add([].concat(f.ref).join("-"));
    html += [...refs].map(r => `<datalist id="dl-${r}">${namesIn(r.split("-")).map(n => `<option value="${esc(n)}">`).join("")}</datalist>`).join("");
    $("panel").innerHTML = html;
    hydrateImages($("panel"));
    wirePanel(cat, g, gi, s, vis, vi);
  }

  function wirePanel(cat, g, gi, s, vis, vi) {
    const P = $("panel"), rerender = () => { save(); renderPanel(); renderRail(); };
    const itemOf = (el) => { const sh = el.closest("[data-item]"); return sh ? s.items.find(it => it._id === sh.dataset.item) : null; };
    P.querySelectorAll("[data-g]").forEach(b => b.addEventListener("click", () => { cur.group[cat.id] = +b.dataset.g; renderPanel(); }));
    P.querySelectorAll("[data-f]").forEach(el => el.addEventListener("input", () => {
      const it = itemOf(el); (it || s)[el.dataset.f] = el.value; save();
      if (it) { const h = el.closest(".sheet").querySelector("header h3"); const sm = summaryOf(g, it); h.textContent = g.view === "pairs" ? `${sm[0] || "?"} ↔ ${sm[1] || "?"}` : (sm[0] || h.textContent); }
    }));
    P.querySelectorAll("[data-guide]").forEach(b => b.addEventListener("click", () => { try { localStorage.setItem(GUIDE_KEY, guideOn() ? "0" : "1"); } catch (e) {} renderPanel(); }));
    P.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => { cur.open[cat.id + "/" + g.id] = b.dataset.open; renderPanel(); const sh = P.querySelector(".sheet input, .sheet textarea"); if (sh) sh.focus(); }));
    P.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => { delete cur.open[cat.id + "/" + g.id]; renderPanel(); }));
    P.querySelectorAll("[data-add]").forEach(b => b.addEventListener("click", () => {
      const it = { _id: uid() }; if (b.dataset.add) it._set = b.dataset.add; s.items.push(it); cur.open[cat.id + "/" + g.id] = it._id; rerender();
      const first = P.querySelector(".sheet input, .sheet textarea"); if (first) first.focus();
    }));
    P.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => {
      const it = itemOf(b); if (!it) return;
      if (!b.dataset.armed) { b.dataset.armed = "1"; b.textContent = "sure?"; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = "×"; } }, 2500); return; }
      for (const k of ["img", "img2"]) if (it[k]) ImageStore.del(it[k]);
      s.items.splice(s.items.indexOf(it), 1); delete cur.open[cat.id + "/" + g.id]; rerender();
    }));
    P.querySelectorAll("[data-move]").forEach(b => b.addEventListener("click", () => {
      const it = itemOf(b); if (!it) return; const list = s.items, n = list.indexOf(it), d = b.dataset.move === "up" ? -1 : 1, m = n + d;
      if (m < 0 || m >= list.length) return; [list[n], list[m]] = [list[m], list[n]]; rerender();
    }));
    P.querySelectorAll("[data-book]").forEach(c => c.addEventListener("change", () => { const it = itemOf(c); if (it) { if (c.checked) it._book = proj().id; else delete it._book; save(); } }));
    P.querySelectorAll("[data-img]").forEach(inp => inp.addEventListener("change", async () => {
      const f = inp.files && inp.files[0], it = itemOf(inp); if (!f || !it) return;
      const key = uid(); await ImageStore.put(key, await shrink(f));
      const k = inp.dataset.img; if (it[k]) { await ImageStore.del(it[k]); urlCache.delete(it[k]); }
      it[k] = key; rerender();
    }));
    P.querySelectorAll("[data-addset]").forEach(b => b.addEventListener("click", () => { const n = prompt("Name for the set (a heading inside this group)"); if (n && n.trim()) { s.sets.push(n.trim()); rerender(); } }));
    P.querySelectorAll("[data-setren]").forEach(b => b.addEventListener("click", () => {
      const old = b.dataset.setren, n = prompt("Rename the set", old); if (!n || !n.trim() || n.trim() === old) return;
      s.sets = s.sets.map(x => x === old ? n.trim() : x); if (!s.sets.includes(n.trim())) s.sets.push(n.trim()); s.items.forEach(it => { if (it._set === old) it._set = n.trim(); }); rerender();
    }));
    P.querySelectorAll("[data-setmove]").forEach(b => b.addEventListener("click", () => {
      const n = b.dataset.set; if (!s.sets.includes(n)) s.sets.push(n); const i = s.sets.indexOf(n), j = i + (b.dataset.setmove === "up" ? -1 : 1);
      if (j < 0 || j >= s.sets.length) return; [s.sets[i], s.sets[j]] = [s.sets[j], s.sets[i]]; rerender();
    }));
    P.querySelectorAll("[data-addgroup]").forEach(b => b.addEventListener("click", () => {
      const n = prompt("Name for the new group"); if (!n || !n.trim()) return;
      const from = cat.groups.find(x => x.kind === "sheets");
      const b2 = bibleFor(cat); if (!b2[cat.id]) b2[cat.id] = {}; if (!b2[cat.id]._groups) b2[cat.id]._groups = [];
      b2[cat.id]._groups.push({ id: "g" + uid(), title: n.trim(), from: from ? from.id : null });
      cur.group[cat.id] = groupsOf(cat).length - 1; rerender();
    }));
    P.querySelectorAll("[data-grpren]").forEach(b => b.addEventListener("click", () => { const n = prompt("Rename this group", g.title); if (n && n.trim()) { customGroups(cat).find(x => x.id === g.id).title = n.trim(); rerender(); } }));
    P.querySelectorAll("[data-grpdel]").forEach(b => b.addEventListener("click", () => {
      if (!b.dataset.armed) { b.dataset.armed = "1"; b.textContent = "Click again to remove it and everything in it"; return; }
      for (const it of (s.items || [])) for (const k of ["img", "img2"]) if (it[k]) ImageStore.del(it[k]);
      const b2 = bibleFor(cat); b2[cat.id]._groups = b2[cat.id]._groups.filter(x => x.id !== g.id); delete b2[cat.id][g.id]; cur.group[cat.id] = 0; rerender();
    }));
    P.querySelectorAll("[data-pull]").forEach(b => b.addEventListener("click", () => {
      const have = new Set(s.items.map(it => String(it[g.sheet.summary[0]] || "").trim().toLowerCase()));
      let n = 0; for (const name of namesIn(g.pull)) if (!have.has(name.toLowerCase())) { s.items.push({ _id: uid(), [g.sheet.summary[0]]: name, kind: "Name" }); n++; }
      rerender(); toast(n ? `${n} name${n === 1 ? "" : "s"} added` : "Nothing new to pull");
    }));
    P.querySelectorAll("[data-save]").forEach(b => b.addEventListener("click", () => {
      s._done = true; const openId = cur.open[cat.id + "/" + g.id]; if (openId) { const it = s.items.find(x => x._id === openId); if (it) it._done = true; }
      rerender(); toast("Section saved");
    }));
    $("prevBtn").addEventListener("click", () => { cur.cat = cats().indexOf(vis[vi - 1]); renderRail(); renderPanel(); window.scrollTo({ top: 0 }); });
    $("nextBtn").addEventListener("click", () => { cur.cat = cats().indexOf(vis[vi + 1]); renderRail(); renderPanel(); window.scrollTo({ top: 0 }); });
  }

  /* ---------- render: everything, for whichever view is open ---------- */
  function renderAll(presetMedium) {
    renderTop();
    $("compiled").hidden = true; $("cover").hidden = true;
    if (proj()) {
      $("library").hidden = true; $("work").hidden = false; $("backup").hidden = false;
      renderRail(); renderPanel();
    } else {
      $("work").hidden = true; $("library").hidden = false; $("backup").hidden = true;
      renderLibrary(presetMedium);
    }
  }

  /* ---------- compile ---------- */
  const listItems = (v) => String(v || "").split("\n").map(s => s.trim()).filter(Boolean);
  const fieldsOf = (bl) => (bl.fields || []).concat((bl.guided || []).filter(f => !(bl.fields || []).some(x => x.id === f.id)));
  function valueHtml(f, v) {
    if (!filled(v)) return "";
    if (f.type === "list") return `<h4>${esc(f.label)}</h4><ul>${listItems(v).map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
    return `<h4>${esc(f.label)}</h4><p>${esc(v)}</p>`;
  }
  function valueMd(f, v) {
    if (!filled(v)) return "";
    if (f.type === "list") return `**${f.label}**\n${listItems(v).map(i => `- ${i}`).join("\n")}\n\n`;
    return `**${f.label}**\n${v}\n\n`;
  }
  const title = () => proj().title || "Untitled Story Bible";
  async function pictureData() {
    const out = {}, keys = imageKeys(proj().bible).concat(worldOf() ? imageKeys(worldOf().bible) : []);
    for (const k of keys) { const blob = await ImageStore.get(k); if (blob) out[k] = await blobToDataUrl(blob); }
    return out;
  }
  const PRIVATE = new Set(["source", "reach"]);   // kept out of the compiled bible
  function compileHtml(pics, opts) {
    opts = opts || {}; const cs = cats();
    let out = "";
    if (opts.cover !== "none") out += `<section class="coverpage">${opts.coverImg ? `<img src="${opts.coverImg}" alt="">` : ""}<h1>${esc(opts.title || title())}</h1>${opts.sub ? `<p class="sub">${esc(opts.sub)}</p>` : ""}${opts.author ? `<p class="author">${esc(opts.author)}</p>` : ""}</section>`;
    out += `<section class="titlepage"><h1>${esc(opts.title || title())}</h1><p class="sub">${esc(opts.sub || "Story bible")}</p>${opts.author ? `<p class="author">${esc(opts.author)}</p>` : ""}<p class="meta">${esc(medium().label)} · compiled ${new Date().toLocaleDateString()}${worldOf() ? ` · part of ${esc(worldOf().title)}` : ""}</p></section>`;
    if (opts.contents !== false) out += `<section class="contents"><h2>Contents</h2><ol>${cs.map(c => `<li>${esc(c.title)}<ul>${groupsOf(c).map(g => `<li>${esc(g.title)}</li>`).join("")}</ul></li>`).join("")}</ol></section>`;
    cs.forEach((cat, i) => {
      out += `<section class="chapter"><h2><small>${String(i + 1).padStart(2, "0")}</small>${esc(cat.title)}</h2>`;
      let any = false;
      for (const g of groupsOf(cat)) {
        const s = slot(cat, g);
        if (g.kind === "form") {
          const body = g.blocks.map(bl => (bl.title ? `<h4 class="blk">${esc(bl.title)}</h4>` : "") + fieldsOf(bl).filter(f => !PRIVATE.has(f.id)).map(f => valueHtml(f, s[f.id])).join("")).join("").replace(/<h4 class="blk">[^<]*<\/h4>(?=(<h4 class="blk">|$))/g, "");
          if (body) { any = true; out += `<h3>${esc(g.title)}</h3>${body}`; }
        } else {
          const items = s.items.filter(it => (!it._book || it._book === proj().id || medium().isWorld) && (Object.entries(it).some(([k, v]) => !k.startsWith("_") && k !== "img" && k !== "img2" && filled(v)) || it.img));
          if (!items.length) continue; any = true;
          out += `<h3>${esc(g.title)}</h3>`;
          const setNames = s.sets.slice(); for (const it of items) if (it._set && !setNames.includes(it._set)) setNames.push(it._set);
          const render = (it) => {
            const sm = summaryOf(g, it), name = g.view === "pairs" ? `${sm[0] || "?"} ↔ ${sm[1] || "?"}` : (sm[0] || g.sheet.label);
            let h = `<div class="sheetout"><h5>${esc(name)}</h5>`;
            for (const k of ["img", "img2"]) if (it[k] && pics[it[k]]) h += `<img src="${pics[it[k]]}" alt="">`;
            for (const bl of g.sheet.blocks) { const body = fieldsOf(bl).filter(f => !PRIVATE.has(f.id) && !(f.id === g.sheet.summary[0] && g.view !== "pairs")).map(f => valueHtml(f, it[f.id])).join(""); if (body) h += (bl.title ? `<h4 class="blk">${esc(bl.title)}</h4>` : "") + body; }
            return h + `</div>`;
          };
          out += items.filter(it => !it._set).map(render).join("");
          for (const n of setNames) { const in_ = items.filter(it => it._set === n); if (in_.length) out += `<h4 class="setout">${esc(n)}</h4>` + in_.map(render).join(""); }
        }
      }
      if (!any) out += `<p class="empty">Nothing entered.</p>`;
      out += `</section>`;
    });
    return out;
  }
  function compileMd(pics) {
    const cs = cats();
    let out = `# ${title()}\n\n${medium().label} story bible · compiled ${new Date().toLocaleDateString()}\n\n`;
    cs.forEach((cat, i) => {
      out += `## ${i + 1}. ${cat.title}\n\n`; let any = false;
      for (const g of groupsOf(cat)) {
        const s = slot(cat, g);
        if (g.kind === "form") {
          const body = g.blocks.map(bl => fieldsOf(bl).filter(f => !PRIVATE.has(f.id)).map(f => valueMd(f, s[f.id])).join("")).join("");
          if (body) { any = true; out += `### ${g.title}\n\n${body}`; }
        } else {
          const items = s.items.filter(it => (!it._book || it._book === proj().id || medium().isWorld) && Object.entries(it).some(([k, v]) => !k.startsWith("_") && k !== "img" && k !== "img2" && filled(v)));
          if (!items.length) continue; any = true; out += `### ${g.title}\n\n`;
          for (const it of items) {
            const sm = summaryOf(g, it); out += `#### ${g.view === "pairs" ? `${sm[0] || "?"} ↔ ${sm[1] || "?"}` : (sm[0] || g.sheet.label)}${it._set ? ` _(${it._set})_` : ""}\n\n`;
            for (const k of ["img", "img2"]) if (it[k] && pics[it[k]]) out += `![](${pics[it[k]]})\n\n`;
            for (const bl of g.sheet.blocks) out += fieldsOf(bl).filter(f => !PRIVATE.has(f.id) && f.id !== g.sheet.summary[0]).map(f => valueMd(f, it[f.id])).join("");
          }
        }
      }
      if (!any) out += `_Nothing entered._\n\n`;
    });
    return out;
  }
  function download(name, text, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  const DOC_CSS = `body{font-family:Georgia,"EB Garamond",serif;max-width:80ch;margin:40px auto;padding:0 20px;line-height:1.5;color:#1b1a17}
    .coverpage{text-align:center;padding:12vh 0;page-break-after:always;border:3px double #c9a44c;border-radius:4px}.coverpage img{max-width:70%;max-height:50vh;border-radius:6px;margin-bottom:24px}
    .coverpage h1,.titlepage h1{font-size:40px;letter-spacing:.04em;margin:0 0 8px}.sub{font-size:18px;color:#555;margin:0}.author{font-size:20px;margin:28px 0 0}
    .titlepage{text-align:center;padding:10vh 0;page-break-after:always}.meta{color:#666;font-size:13px}
    .contents{page-break-after:always}.contents ol{padding-left:20px}.contents ul{list-style:none;padding-left:14px;color:#666;font-size:14px}
    .chapter{page-break-before:always}.chapter h2{border-bottom:2px solid #c9a44c;padding-bottom:6px;margin:40px 0 18px;font-size:28px}.chapter h2 small{display:block;font-size:12px;letter-spacing:.2em;color:#9c7a2b}
    h3{margin:26px 0 6px;font-size:20px}.setout{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#9c7a2b;margin:20px 0 4px}
    .sheetout{border-top:1px solid #ddd;padding:10px 0 4px}.sheetout h5{font-size:17px;margin:0 0 4px}.sheetout img{max-width:220px;max-height:220px;border-radius:6px;margin:4px 8px 8px 0;vertical-align:top}
    h4{font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#666;margin:12px 0 2px}h4.blk{color:#9c7a2b;margin-top:14px}p{white-space:pre-wrap;margin:0 0 8px}.empty{color:#888;font-style:italic}`;
  function standaloneHtml(pics, opts) {
    return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title())}</title><style>${DOC_CSS}</style></head><body>${compileHtml(pics, opts)}</body></html>`;
  }
  const fileStem = () => title().replace(/[^\w]+/g, "_");

  /* ---------- the cover step ---------- */
  let coverOpts = {}, coverImgUrl = null;
  function renderCover() {
    const p = proj();
    $("cover").innerHTML = `<h2>Cover</h2><p class="guide">How the compiled bible opens. Everything here is optional; you can change it and compile again.</p>
      <div class="fields grid">
        <div style="grid-column:span 2"><label class="label" for="cvTitle">Title, as you want it on the cover</label><input type="text" id="cvTitle" value="${esc(p.title)}"></div>
        <div><label class="label" for="cvSub">Under the title</label><input type="text" id="cvSub" value="Story bible" placeholder="Story bible · Book one"></div>
        <div style="grid-column:span 2"><label class="label" for="cvAuthor">Author, as you want it on the cover</label><input type="text" id="cvAuthor" value="${esc(p.author || "")}" placeholder="Your name or pen name"></div>
        <div><label class="label">Cover picture</label><label class="filebtn"><input type="file" id="cvImg" accept="image/*">Choose a picture…</label><div class="hint" id="cvImgNote">None chosen; the cover is type on a framed page.</div></div>
        <div style="grid-column:1/-1" class="toolbar"><label class="chk"><input type="checkbox" id="cvContents" checked> Contents page</label><label class="chk"><input type="checkbox" id="cvCover" checked> Cover page</label></div>
      </div>
      <div class="toolbar" style="margin-top:16px"><button id="cvBack">Back to editing</button><span class="spacer"></span><button class="primary" id="cvBuild">Build the bible</button></div>`;
    $("cvImg").addEventListener("change", async () => { const f = $("cvImg").files && $("cvImg").files[0]; if (!f) return; coverImgUrl = await blobToDataUrl(await shrink(f)); $("cvImgNote").textContent = f.name; });
    $("cvBack").addEventListener("click", () => { $("cover").hidden = true; $("work").hidden = false; });
    $("cvBuild").addEventListener("click", async () => {
      p.author = $("cvAuthor").value.trim(); save(false);
      coverOpts = { title: $("cvTitle").value.trim(), sub: $("cvSub").value.trim(), author: p.author, coverImg: coverImgUrl, contents: $("cvContents").checked, cover: $("cvCover").checked ? "yes" : "none" };
      $("doc").innerHTML = compileHtml(await pictureData(), coverOpts); $("cover").hidden = true; $("compiled").hidden = false; window.scrollTo({ top: 0 });
    });
  }

  /* ---------- top bar and compiled-view buttons ---------- */
  $("libraryBtn").addEventListener("click", () => showLibrary());
  $("renameBtn").addEventListener("click", () => { const t = prompt("Title for this bible", proj().title); if (t != null && t.trim()) { proj().title = t.trim(); save(); renderTop(); } });
  $("worldBtn").addEventListener("click", () => {
    const ws = worlds(), p = proj();
    if (!ws.length) { if (confirm("No worlds yet. Make one from this book? Its shared pages move into the new world and the book links to it.")) promoteToWorld(p.id); return; }
    const list = ws.map((w, i) => `${i + 1}. ${w.title}`).join("\n");
    const a = prompt(`Link this book to a world: type its number, 0 for none, or N to make a new world from this book.\n\n${list}`, p.worldId ? String(ws.findIndex(w => w.id === p.worldId) + 1) : "");
    if (a == null) return;
    if (a.trim().toUpperCase() === "N") return promoteToWorld(p.id);
    const n = parseInt(a, 10); if (n === 0) return linkWorld(p, null); if (ws[n - 1]) linkWorld(p, ws[n - 1].id);
  });
  $("compileBtn").addEventListener("click", () => { renderCover(); $("work").hidden = true; $("cover").hidden = false; window.scrollTo({ top: 0 }); });
  $("backBtn").addEventListener("click", () => { $("compiled").hidden = true; $("work").hidden = false; });
  $("copyMdBtn").addEventListener("click", async () => navigator.clipboard.writeText(compileMd(await pictureData())).then(() => toast("Copied as Markdown")).catch(() => toast("Copy blocked here; use Download")));
  $("dlMdBtn").addEventListener("click", async () => download(fileStem() + "_bible.md", compileMd(await pictureData()), "text/markdown"));
  $("dlHtmlBtn").addEventListener("click", async () => download(fileStem() + "_bible.html", standaloneHtml(await pictureData(), coverOpts), "text/html"));
  $("printBtn").addEventListener("click", () => window.print());

  /* ---------- backup ----------
     A code is base64 of JSON and carries text only. The backup file is
     JSON with the pictures inside it. A bible's backup carries its world
     too, so the shared pages travel with it. */
  const encode = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  const decode = (s) => JSON.parse(decodeURIComponent(escape(atob(s.trim()))));
  const bundle = () => ({ v: 3, project: proj(), world: worldOf() || undefined });
  $("makeBtn").addEventListener("click", () => { $("code").value = encode(bundle()); toast("Code for this bible ready (text only)"); });
  $("makeAllBtn").addEventListener("click", () => { $("code").value = encode(data); toast("Code for everything ready (text only)"); });
  async function imagesFor(projects) { const out = {}; for (const p of projects) if (p) for (const k of imageKeys(p.bible)) { const blob = await ImageStore.get(k); if (blob) out[k] = await blobToDataUrl(blob); } return out; }
  $("dlBackupBtn").addEventListener("click", async () => {
    const images = await imagesFor([proj(), worldOf()]);
    download(fileStem() + "_backup.json", JSON.stringify(Object.assign(bundle(), { images })), "application/json"); toast("Backup file saved");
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
  async function absorbImages(projects, images) {
    if (!images) return;
    for (const p of projects) if (p) for (const it of allItems(p.bible)) for (const k of ["img", "img2"]) if (it[k] && images[it[k]]) { const key = uid(); await ImageStore.put(key, await dataUrlToBlob(images[it[k]])); it[k] = key; }
  }
  async function restore(o) {
    if (o && (o.v === 3 || o.v === 2) && o.project && o.project.bible && MEDIA[o.project.medium]) {
      let w = null;
      if (o.world && o.world.bible) { w = Object.assign(makeProject(o.world.title || "Restored world", "world"), { bible: o.world.bible }); }
      const p = Object.assign(makeProject(o.project.title || "Restored bible", o.project.medium), { bible: o.project.bible, author: o.project.author });
      if (o.v === 2) { const m = migrate({ v: 2, projects: [p] }); p.bible = m.projects[0].bible; }
      if (w) { p.worldId = w.id; data.projects.push(w); }
      await absorbImages([p, w], o.images);
      data.projects.push(p); openProject(p.id); return toast("Bible restored");
    }
    if (o && (o.v === 3 || o.v === 2) && Array.isArray(o.projects)) {
      const m = migrate({ v: o.v, current: o.current, projects: o.projects });
      await absorbImages(m.projects, o.images); data = m; cur = { cat: 0, group: {}, open: {} }; save(false); route(); return toast("Everything restored");
    }
    const m = migrate(o);
    if (m && m.projects.length) { m.projects.forEach(p => data.projects.push(p)); save(false); openProject(m.projects[0].id); return toast("Restored from an older code"); }
    toast("That did not read as a backup");
  }
  $("copyCodeBtn").addEventListener("click", () => { const t = $("code"); if (!t.value) return toast("Make a code first"); navigator.clipboard.writeText(t.value).then(() => toast("Copied")).catch(() => { t.select(); toast("Select and copy"); }); });
  $("restoreBtn").addEventListener("click", () => {
    let o; try { o = decode($("code").value); } catch (e) { return toast("That code did not read as a backup"); }
    restore(o);
  });
  let armed = false;
  $("clearBtn").addEventListener("click", () => { if (armed) { imageKeys(proj().bible).forEach(k => ImageStore.del(k)); proj().bible = {}; cur = { cat: 0, group: {}, open: {} }; save(); renderAll(); armed = false; $("clearBtn").textContent = "Clear this bible"; toast("Cleared"); } else { armed = true; $("clearBtn").textContent = "Click again to clear"; setTimeout(() => { armed = false; $("clearBtn").textContent = "Clear this bible"; }, 3000); } });


  /* ---------- bridge for ai.js ----------
     The AI panel lives in ai.js and talks to the bible only through this.
     context(scope)  → text of the open page ("page") or the whole bible ("all"), plus a map of targets
     apply(card)     → writes one accepted card into a field or a sheet and re-renders
     where()         → the open category and group, for the panel's heading */
  function mdOfCategory(cat, i) {
    let out = `## ${i + 1}. ${cat.title}\n\n`;
    for (const g of groupsOf(cat)) {
      const s = slot(cat, g);
      if (g.kind === "form") { const body = g.blocks.map(bl => fieldsOf(bl).map(f => valueMd(f, s[f.id])).join("")).join(""); if (body) out += `### ${g.title}\n\n${body}`; }
      else for (const it of s.items) { const sm = summaryOf(g, it); if (!sm.length) continue; out += `### ${g.title} › ${sm[0]}\n\n`; for (const bl of g.sheet.blocks) out += fieldsOf(bl).filter(f => f.id !== g.sheet.summary[0]).map(f => valueMd(f, it[f.id])).join(""); }
    }
    return out;
  }
  function targetsOf(cat) {
    return groupsOf(cat).map(g => ({ group: g.id, title: g.title, kind: g.kind, nameField: g.kind === "sheets" ? g.sheet.summary[0] : null,
      fields: (g.kind === "form" ? g.blocks : g.sheet.blocks).flatMap(bl => fieldsOf(bl)).map(f => ({ id: f.id, label: f.label })) }));
  }
  window.SBB = {
    where() { const cat = cats()[cur.cat]; const g = groupsOf(cat)[Math.min(cur.group[cat.id] || 0, groupsOf(cat).length - 1)]; return { title: proj().title, medium: medium().label, category: cat.title, categoryId: cat.id, group: g.title, groupId: g.id }; },
    context(scope) {
      const cs = cats(), cat = cs[cur.cat];
      const text = scope === "all" ? cs.map((c, i) => mdOfCategory(c, i)).join("\n") : mdOfCategory(cat, cur.cat);
      return { text, targets: targetsOf(cat), categoryId: cat.id, categoryTitle: cat.title };
    },
    apply(card) {
      const cat = cats().find(c => c.id === card.categoryId) || cats()[cur.cat];
      const g = groupsOf(cat).find(x => x.id === card.group); if (!g) return false;
      const s = slot(cat, g);
      if (g.kind === "form") { if (!g.blocks.some(bl => fieldsOf(bl).some(f => f.id === card.field))) return false; s[card.field] = card.append && filled(s[card.field]) ? s[card.field] + "\n" + card.value : card.value; }
      else {
        const nameF = g.sheet.summary[0], name = String(card.sheet || "").trim();
        let it = name ? s.items.find(x => String(x[nameF] || "").trim().toLowerCase() === name.toLowerCase()) : null;
        if (!it) { it = { _id: uid() }; if (name) it[nameF] = name; s.items.push(it); }
        if (card.field && card.field !== nameF) it[card.field] = card.append && filled(it[card.field]) ? it[card.field] + "\n" + card.value : card.value;
        cur.open[cat.id + "/" + g.id] = it._id; cur.group[cat.id] = groupsOf(cat).indexOf(g);
      }
      save(); if (cats()[cur.cat] !== cat) cur.cat = cats().indexOf(cat); renderPanel(); renderRail(); return true;
    }
  };

  save(false);   // writes the migrated shape back the first time
  route();
  ImageStore.persist();
})();
