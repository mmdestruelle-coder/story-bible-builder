/* ============================================================
   header.js — the site banner and navigation bar
   ------------------------------------------------------------
   Every page includes this file and gets the same header, so
   the menu lives in ONE place. To add a link, edit NAV below.

   How it works:
   1. NAV describes the menu as data (label, href, and for a
      dropdown, a list of items).
   2. buildHeader() turns that data into HTML and inserts it at
      the top of <body>.
   3. The current page gets aria-current="page" so CSS can
      highlight it.
   4. The dropdown is a <button> that toggles a <ul>; it closes
      on Escape, on a click outside, or when focus leaves it.
   ============================================================ */
(function () {
  const BRAND = {
    company: "from Transcending Reality Media Entertainment",
    short: "TRME",
    product: "Story Bible Builder"
  };

  /* Media items link to the builder with a hash; app.js reads it. */
  const MEDIA_ITEMS = [
    { label: "My bibles", href: "builder.html#library" },
    { heading: "Start a story" },
    { label: "Novel", href: "builder.html#novel" },
    { label: "Film / TV Script", items: [
      { label: "Feature Film", href: "builder.html#feature" },
      { label: "Television Series", href: "builder.html#tv" },
      { label: "Short Film", href: "builder.html#short" },
      { label: "Vertical Series", href: "builder.html#vertical" }
    ] },
    { label: "Comic / Graphic Novel", items: [
      { label: "Comic Series", href: "builder.html#comic" },
      { label: "Graphic Novel", href: "builder.html#graphic" },
      { label: "Webcomic", href: "builder.html#webcomic" }
    ] },
    { label: "Video Game", items: [
      { label: "Story-Driven Game", href: "builder.html#game" },
      { label: "Systems Game with Story", href: "builder.html#sysgame" },
      { label: "Interactive Fiction", href: "builder.html#ifiction" }
    ] },
    { label: "Tabletop Game", items: [
      { label: "Roleplaying Campaign", href: "builder.html#tabletop" },
      { label: "Board or Card Game", href: "builder.html#boardgame" },
      { label: "Adventure Module", href: "builder.html#module" }
    ] },
    { heading: "Start a world", note: "for a series" },
    { label: "World", href: "builder.html#world" }
  ];

  const NAV = [
    { label: "Home", href: "index.html" },
    /* Builder is a dropdown: pick the medium you are building. The
       builder page itself remembers the last one used. */
    { label: "Builder", page: "builder.html", items: MEDIA_ITEMS },
    { label: "How to Use", href: "guide.html" },
    { label: "Resources", href: "resources.html" },
    { label: "About TRME", href: "about.html" }
  ];

  /* Which page is this? Compare the file name only, so it works on
     Netlify (/guide.html) and on a local file:// path. */
  const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function linkHtml(item) {
    const file = item.href.split("#")[0].toLowerCase();
    const current = file === here && !item.href.includes("#");
    return `<a href="${esc(item.href)}" ${current ? 'aria-current="page"' : ""}>${esc(item.label)}</a>`;
  }

  function buildHeader() {
    const html = `
    <header class="site">
      <div class="site-inner">
        <a class="brand" href="index.html" aria-label="${esc(BRAND.product)} home">
          <img class="brand-mark" src="img/builder-mark.png" alt="" width="40" height="40">
          <span class="brand-text">
            <span class="brand-product">${esc(BRAND.product)}</span>
            <span class="brand-company">${esc(BRAND.company)}</span>
          </span>
        </a>
        <button class="menu-toggle" id="menuToggle" aria-expanded="false" aria-controls="siteNav" aria-label="Open menu">
          <span></span><span></span><span></span>
        </button>
        <nav class="site-nav" id="siteNav" aria-label="Site">
          ${NAV.map(item => item.items
            ? `<div class="dd">
                 <button class="dd-btn" aria-expanded="false" aria-haspopup="true" ${item.page === here ? 'aria-current="page"' : ""}>${esc(item.label)} <span class="caret" aria-hidden="true">▾</span></button>
                 <ul class="dd-menu" hidden>${item.items.map(i => i.heading
                   ? `<li class="dd-head">${esc(i.heading)}${i.note ? ` <span>· ${esc(i.note)}</span>` : ""}</li>`
                   : i.items
                   ? `<li class="dd-sub"><button type="button" class="dd-subbtn" aria-expanded="false">${esc(i.label)} <span class="caret" aria-hidden="true">◂</span></button><ul>${i.items.map(j => `<li>${linkHtml(j)}</li>`).join("")}</ul></li>`
                   : `<li>${linkHtml(i)}</li>`).join("")}</ul>
               </div>`
            : linkHtml(item)).join("")}
        </nav>
      </div>
    </header>`;
    document.body.insertAdjacentHTML("afterbegin", html);
    wire();
  }

  function wire() {
    /* Dropdown open/close */
    document.querySelectorAll(".dd").forEach(dd => {
      const btn = dd.querySelector(".dd-btn"), menu = dd.querySelector(".dd-menu");
      const open = (on) => { btn.setAttribute("aria-expanded", on); menu.hidden = !on; };
      btn.addEventListener("click", () => open(menu.hidden));
      dd.addEventListener("keydown", e => { if (e.key === "Escape") { open(false); btn.focus(); } });
      dd.addEventListener("focusout", e => { if (!dd.contains(e.relatedTarget)) open(false); });
      document.addEventListener("click", e => { if (!dd.contains(e.target)) open(false); });
      /* A submenu (Film / TV Script) opens on hover or on tap of its button */
      menu.querySelectorAll(".dd-sub").forEach(sub => {
        const sb = sub.querySelector(".dd-subbtn");
        const show = (on) => { sub.classList.toggle("open", on); sb.setAttribute("aria-expanded", on); };
        sb.addEventListener("click", e => { e.stopPropagation(); show(!sub.classList.contains("open")); });
        sub.addEventListener("mouseenter", () => show(true));
        sub.addEventListener("mouseleave", () => show(false));
      });
      /* Clicking a media link on the builder page itself: let app.js handle the hash. */
      menu.addEventListener("click", e => { if (e.target.closest("a")) open(false); });
    });
    /* Mobile menu */
    const t = document.getElementById("menuToggle"), nav = document.getElementById("siteNav");
    t.addEventListener("click", () => {
      const on = t.getAttribute("aria-expanded") !== "true";
      t.setAttribute("aria-expanded", on); nav.classList.toggle("open", on);
      t.setAttribute("aria-label", on ? "Close menu" : "Open menu");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildHeader);
  else buildHeader();
})();
