/* ============================================================
   Story Bible Builder — app logic
   ------------------------------------------------------------
   Reads MEDIA from sections.js. Keeps all data in one object:
     data = { medium: "novel", bibles: { novel: {...}, screen: {...} } }
   A bible is keyed by section id. A single-entry section stores
   { fieldId: value }. A repeatable section stores an array of
   such objects.
   Saved to localStorage under KEY. Backup codes are the same
   object, JSON-encoded, then base64 so no editor mangles it.
   ============================================================ */
(function () {
  const KEY = "story-bible-builder-v1";
  const $ = (id) => document.getElementById(id);

  /* ---------- state ---------- */
  let data = load() || { medium: "novel", bibles: {} };
  let current = 0;              // index of the active section
  for (const m in MEDIA) if (!data.bibles[m]) data.bibles[m] = {};

  /* The Builder menu in the header links to index.html#novel, #screen, etc.
     A hash in the address picks the medium; switching media sets the hash,
     so the address can be bookmarked or shared. */
  function mediumFromHash() { const h = location.hash.replace("#", ""); return MEDIA[h] ? h : null; }
  if (mediumFromHash()) data.medium = mediumFromHash();
  window.addEventListener("hashchange", () => { const m = mediumFromHash(); if (m && m !== data.medium) { data.medium = m; current = 0; save(); renderAll(); } });

  function load() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("on"); setTimeout(() => t.classList.remove("on"), 1600); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  const medium = () => MEDIA[data.medium];
  const bible = () => data.bibles[data.medium];
  const sections = () => medium().sections;

  /* ---------- helpers for reading values ---------- */
  function sectionStarted(sec) {
    const v = bible()[sec.id];
    if (!v) return false;
    if (sec.entries) return Array.isArray(v) && v.some(e => Object.values(e).some(x => String(x || "").trim()));
    return Object.values(v).some(x => String(x || "").trim());
  }

  /* ---------- render: medium heading ---------- */
  function renderMedia() {
    $("mediumTitle").textContent = medium().label + " bible";
    $("blurb").textContent = medium().blurb;
    document.title = medium().label + " · Story Bible Builder";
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
    return `<div class="imgslot">${entry.image ? `<img src="${entry.image}" alt="">` : `<div class="imgempty">No image yet</div>`}
      <div><label class="label" for="${name}-file">Picture</label><input type="file" id="${name}-file" accept="image/*" data-img="1"><div class="hint">JPEG, PNG or WebP. Stored shrunk to about 1,000 px in this browser; storage used: ${storageUsed()}.</div></div></div>`;
  }
  function storageUsed() { try { return Math.round((localStorage.getItem(KEY) || "").length / 1024) + " KB of about 5,000"; } catch (e) { return "unknown"; } }
  function shrink(file, cb) {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const max = 1000, r = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); cb(c.toDataURL("image/jpeg", 0.82));
    };
    img.src = url;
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
    $("panel").querySelectorAll("[data-img]").forEach(inp => inp.addEventListener("change", () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const n = +inp.closest(".entry").dataset.n;
      shrink(f, dataUrl => { b[sec.id][n].image = dataUrl; save(); if ((localStorage.getItem(KEY) || "").length > 4.5e6) toast("Storage nearly full; make a backup and remove old images"); renderPanel(); });
    }));
    $("panel").querySelectorAll("[data-act]").forEach(btn => btn.addEventListener("click", () => {
      const n = +btn.closest(".entry").dataset.n, list = b[sec.id];
      if (btn.dataset.act === "del") { if (btn.dataset.armed) list.splice(n, 1); else { btn.dataset.armed = "1"; btn.textContent = "sure?"; setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = "×"; } }, 2500); return; } }
      if (btn.dataset.act === "up" && n > 0) [list[n - 1], list[n]] = [list[n], list[n - 1]];
      if (btn.dataset.act === "down" && n < list.length - 1) [list[n + 1], list[n]] = [list[n], list[n + 1]];
      save(); renderPanel(); renderRail();
    }));
    $("prevBtn").addEventListener("click", () => { current--; renderRail(); renderPanel(); window.scrollTo({ top: 0 }); });
    $("nextBtn").addEventListener("click", () => { current++; renderRail(); renderPanel(); window.scrollTo({ top: 0 }); });
  }

  function renderAll() { renderMedia(); renderRail(); renderPanel(); }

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
  function title() {
    const o = bible().overview || {};
    return o.title || o.notes && o.notes.split("\n")[0].slice(0, 80) || "Untitled Story Bible";
  }
  function compileHtml() {
    const b = bible();
    let out = `<h1>${esc(title())}</h1><div class="meta">Story bible · ${esc(medium().label)} · compiled ${new Date().toLocaleDateString()}</div>`;
    sections().forEach((sec, i) => {
      out += `<h2>${i + 1}. ${esc(sec.title)}</h2>`;
      const v = b[sec.id];
      if (sec.entries) {
        const list = Array.isArray(v) ? v.filter(e => Object.values(e).some(x => String(x || "").trim())) : [];
        if (!list.length) { out += `<p class="empty">Nothing entered.</p>`; return; }
        list.forEach((e, n) => { out += `<h3>${esc(e[sec.entries.fields[0].id] || sec.entries.label + " " + (n + 1))}</h3>`; if (e.image) out += `<p><img src="${e.image}" alt="" style="max-width:100%;border-radius:6px"></p>`; sec.entries.fields.slice(e[sec.entries.fields[0].id] ? 1 : 0).forEach(f => out += valueHtml(f, e[f.id])); });
      } else {
        const body = sec.fields.map(f => valueHtml(f, v && v[f.id])).join("");
        out += body || `<p class="empty">Nothing entered.</p>`;
      }
    });
    return out;
  }
  function compileMd() {
    const b = bible();
    let out = `# ${title()}\n\nStory bible · ${medium().label} · compiled ${new Date().toLocaleDateString()}\n\n`;
    sections().forEach((sec, i) => {
      out += `## ${i + 1}. ${sec.title}\n\n`;
      const v = b[sec.id];
      if (sec.entries) {
        const list = Array.isArray(v) ? v.filter(e => Object.values(e).some(x => String(x || "").trim())) : [];
        if (!list.length) { out += `_Nothing entered._\n\n`; return; }
        list.forEach((e, n) => { out += `### ${e[sec.entries.fields[0].id] || sec.entries.label + " " + (n + 1)}\n\n`; if (e.image) out += `![${e.title || "reference"}](${e.image})\n\n`; sec.entries.fields.slice(e[sec.entries.fields[0].id] ? 1 : 0).forEach(f => out += valueMd(f, e[f.id])); });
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
  function standaloneHtml() {
    return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title())}</title><style>body{font-family:Georgia,serif;max-width:80ch;margin:40px auto;padding:0 20px;line-height:1.5}h2{border-bottom:1px solid #ccc;padding-bottom:4px;margin-top:32px}h4{font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#666;margin:12px 0 2px}p{white-space:pre-wrap;margin:0 0 8px}.empty{color:#888;font-style:italic}.meta{color:#666;font-size:13px}</style></head><body>${compileHtml()}</body></html>`;
  }

  $("compileBtn").addEventListener("click", () => { $("doc").innerHTML = compileHtml(); $("work").hidden = true; $("compiled").hidden = false; window.scrollTo({ top: 0 }); });
  $("backBtn").addEventListener("click", () => { $("compiled").hidden = true; $("work").hidden = false; });
  $("copyMdBtn").addEventListener("click", () => navigator.clipboard.writeText(compileMd()).then(() => toast("Copied as Markdown")).catch(() => toast("Copy blocked here; use Download")));
  $("dlMdBtn").addEventListener("click", () => download(title().replace(/[^\w]+/g, "_") + "_bible.md", compileMd(), "text/markdown"));
  $("dlHtmlBtn").addEventListener("click", () => download(title().replace(/[^\w]+/g, "_") + "_bible.html", standaloneHtml(), "text/html"));
  $("printBtn").addEventListener("click", () => window.print());

  /* ---------- backup ---------- */
  $("makeBtn").addEventListener("click", () => { $("code").value = btoa(unescape(encodeURIComponent(JSON.stringify(data)))); toast("Backup code ready"); });
  $("copyCodeBtn").addEventListener("click", () => { const t = $("code"); if (!t.value) return toast("Make a code first"); navigator.clipboard.writeText(t.value).then(() => toast("Copied")).catch(() => { t.select(); toast("Select and copy"); }); });
  $("restoreBtn").addEventListener("click", () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($("code").value.trim())))); if (!o.bibles) throw 0; data = o; for (const m in MEDIA) if (!data.bibles[m]) data.bibles[m] = {}; if (!MEDIA[data.medium]) data.medium = "novel"; current = 0; save(); renderAll(); toast("Restored"); } catch (e) { toast("That code did not read as a backup"); } });
  let armed = false;
  $("clearBtn").addEventListener("click", () => { if (armed) { data.bibles[data.medium] = {}; current = 0; save(); renderAll(); armed = false; $("clearBtn").textContent = "Clear this medium"; toast("Cleared"); } else { armed = true; $("clearBtn").textContent = "Click again to clear"; setTimeout(() => { armed = false; $("clearBtn").textContent = "Clear this medium"; }, 3000); } });

  renderAll();
})();
