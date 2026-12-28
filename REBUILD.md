# Rebuilding the site by hand

The point of this is not to copy the files. It is to understand how they fit, by writing
each one yourself and comparing it with the original. The originals stay in the repo as
the answer key; your versions replace them one at a time, each with its own commit.

## The loop

1. **Read** one file until you can say what each part does.
2. **Close it.** Write your own version from the checklist below, in a folder beside the
   repo (for example `~/Documents/GitHub/sbb-rebuild/`). Copy the `img/` folder across so
   pictures load.
3. **Run it.** Open the page in the browser. Open the developer console (⌥⌘J in Chrome):
   every mistake prints its line number there.
4. **Compare.** Open yours and the original side by side (VS Code: select both files,
   right-click, Compare Selected). The differences are the lesson. Keep yours where it is
   as good or better; adopt the original where it does something you missed, and write
   down why.
5. **Swap it in.** Copy your working file over the original in the repo, commit
   `header.js rewritten by hand`, push. The site keeps working and the history shows the
   rebuild.

Do not move to the next file until the current one runs. Debugging is where the
understanding sticks.

## The one piece of wiring everything uses

**The three languages meet at names.**

- `builder.html` gives things names: `id="rail"`, `id="panel"`, `class="progress"`.
- `styles.css` finds them by **class** to make them look like something: `.rail`, `.panel`.
- `app.js` finds them by **id** to fill them or listen to them: `$("rail")`, `$("panel")`.

Rename a thing in one file and the other two go blind. Most bugs in a site like this are a
name that does not match across files. When something "does nothing", check the name first.

**Data flows one way.**

```
sections.js (what exists)  ──►  app.js reads it  ──►  builds HTML into the page
                                      ▲                        │
                                      │                        ▼
                              localStorage (saved data)  ◄── you type ── data changes ── save()
```

`app.js` never hand-writes a section. It reads the list in `sections.js` and builds the
screen from it. Typing changes the `data` object; `save()` writes `data` to the browser;
`renderPanel()` rebuilds the screen from `data`. The screen is always a picture of the
data, never the other way round. If you want to change what the screen shows, change the
data and re-render; do not poke the screen directly.

## Trace one click end to end

Before writing any JavaScript, narrate this chain without looking. If you can, you
understand the site.

Choosing **Video Game** in the Builder menu:

1. `header.js` built that menu from the `MEDIA_ITEMS` list; the link's `href` is
   `builder.html#game`.
2. The browser changes the URL's hash to `#game`. Nothing reloads.
3. `app.js` registered `window.addEventListener("hashchange", …)` at startup. It fires.
4. `mediumFromHash()` reads `#game`, checks it is a real key in `MEDIA`, returns `"game"`.
5. `data.medium = "game"`; `save()` writes the whole `data` object to localStorage.
6. `renderAll()` calls three functions: `renderMedia()` writes "Video Game bible" into
   `#mediumTitle`; `renderRail()` rebuilds the left rail from `MEDIA.game.sections`;
   `renderPanel()` draws the first section's fields.

Six hops. Four of them are a name in one file matching a name in another.

## File order, easiest to hardest

### 1. `guide.html` and `about.html`

Plain pages. What they must do: load `styles.css`, load `header.js` so the banner appears,
hold their text inside `<main class="page">`.

Watch for: the `<head>` block (charset, viewport, title, stylesheet link); `<script src>`
at the bottom of `<body>` so the page exists before the script runs; `class="page"` is
what gives the text its width in CSS.

### 2. `index.html`

The landing page. What it must do: hero (eyebrow, h1, lead, two buttons, screenshot),
media section (h2, lead, artwork, five cards linking to `builder.html#<medium>`), three
steps with pictures, the privacy section, the footer banner.

Watch for: `<section>` as the unit of the page; `<figure>`/`<figcaption>` for pictures
with a caption; the `width`/`height` on every `<img>` are the file's real pixel size, not
a display size; links use relative paths (`builder.html`, `img/hero.png`) so the site works
at any address.

### 3. `styles.css` (in four sittings)

**a. Tokens.** The `:root` block declares the colors and fonts as variables; the
`@media (prefers-color-scheme: dark)` block and `[data-theme="dark"]` override them. Every
rule below uses `var(--bg)`, never a raw color. This is why both themes come from one list.

**b. Header.** `.site` is always navy, so it does not use the theme tokens. The dropdown
is `position: absolute` inside a `position: relative` parent (`.dd`); that pair is how
anything floats over the page. `[hidden] { display: none !important }` is what makes the
`hidden` attribute win.

**c. Landing sections.** `.hero`, `.media-row` and `.steplist li` are all the same trick:
`display: grid; grid-template-columns: minmax(0, Afr) minmax(0, Bfr)` for two columns, and
one `@media (max-width: …)` rule that sets `grid-template-columns: 1fr` to stack them on a
phone. `minmax(0, …)` is what stops a wide image from blowing the column open.

**d. Builder layout.** `.work` is a two-column grid (rail + panel). The rail is a list of
buttons; `aria-current="true"` is both the accessibility signal and the CSS hook for the
highlighted one. `.doc` is the compiled document, capped at `80ch` because lines longer
than that are hard to read.

### 4. `header.js`

What it must do: build the banner and nav from two small data lists (`BRAND`, `NAV`),
insert them at the top of `<body>`, mark the current page, open and close the dropdown,
toggle the mobile menu.

Watch for:
- `document.body.insertAdjacentHTML("afterbegin", html)` is how a script adds markup
  without the page having to contain it.
- The nav is built by `NAV.map(item => …).join("")`: a list of objects becomes a string
  of HTML. This pattern repeats everywhere in `app.js`.
- `esc()` escapes `<` and `&` in anything that came from data. Never put data into HTML
  without it; that habit is what stops a user's text from breaking the page.
- Dropdown: `aria-expanded` on the button and `hidden` on the menu are the two states;
  Escape, clicking elsewhere, and tabbing away all call the same `open(false)`.
- `here` is the current file name; comparing it with each link's `href` is how the
  current page gets `aria-current="page"`.

### 5. `reference.js` and `sections.js`

Pure data. `reference.js` is two tables. `sections.js` describes each medium as a list
of **categories** (the rail); each category has **groups** (the pills); a group is either
a `form` (one set of fields, in `blocks`) or `sheets` (many of one thing, described once
by `sheet`). A block can carry two field lists, `fields` and `guided`, and the Guide me
switch picks one. The comment at the top of the file is the whole grammar; read it first.

Watch for: the tiny helpers (`t`, `p`, `li`, `sel`, `ref`, `block`, `form`, `sheets`)
exist so the lists stay readable; type them once and the rest is content. The `id`s are
the keys the saved data is stored under, so changing an `id` orphans anything users
already typed. Add new ids; do not rename old ones. `withStructure()` is how the other
media reuse the novel's list with one group renamed.

### 6. `store.js`

Thirty lines that own the picture database. IndexedDB holds files; localStorage holds
text. Every function returns a Promise because the database answers later; `tx()` is the
one helper that wraps a request in a transaction and turns it into a Promise. Read this
before `app.js`, since the app `await`s it.

### 7. `app.js` (in eight sittings)

**a. Storage and shape.** `KEY`, `load()`, `save()`, and the comment at the top that
draws `data`. `slot(cat, group)` is the one function that finds (or makes) the place a
group's data lives; everything else asks it. `bibleFor()` decides whether that place is
in the book or in its World.

**b. Projects, worlds and routing.** `data.projects`; `proj()` is the open one;
`worldOf()` the world it links to. `createProject`, `promoteToWorld`, `linkWorld`.
`route()` reads the hash (`#p=<id>`, `#library`, `#novel`, `#world`).

**c. Rail and ring.** `renderRail()` draws two lists (basic, then advanced inside a
`<details>`), numbered across both. `catState()` decides the dot (empty, half, done) from
how many groups have `_done`. `progress()` counts groups for the ring in `renderTop()`.

**d. Panel.** `renderPanel()` draws the open category: heading, badge, guide, the pills
(`groupsOf()` = built-in groups plus the writer's own), then either a form's blocks or a
sheets group's list. `blockHtml()` draws one block and its Guide me switch;
`fieldHtml()` one field on a six-column grid. `wirePanel()` attaches every listener by
`data-` attribute: `data-f` for typing, `data-open`/`data-close` for rows, `data-add`,
`data-del`, `data-move`, `data-addset`, `data-addgroup`, `data-save`.

**e. Lists.** `listHtml()` draws a sheets group five ways by `g.view`: rows in sets,
pairs, timeline, outline, table, board. `rowHtml()` is a collapsed row; `sheetHtml()` the
open sheet. Build rows first; add the other views one at a time.

**f. Pictures.** A sheet keeps `img` (and `img2` for face + full body); `ImageStore`
keeps the file. `shrink()`, `hydrateImages()`, `pictureData()` as before.

**g. Compile.** `renderCover()` is the cover step; `compileHtml(pics, opts)` walks
categories → groups → sets → sheets and writes cover, title page, contents and a divider
per category. `compileMd()` is the plain version. `DOC_CSS` styles the download.

**h. Backup.** As before, but a bible's code or file carries its World too (`bundle()`),
and `restore()` accepts version 2 and 3.

## Rules for the rebuild

- Keep the original files in the repo until yours replaces them. Never edit the original
  to "fix" a comparison; the point is to see the difference.
- One file, one commit. The commit message says it was rewritten by hand.
- Ask about any line you do not understand before adopting it. Code you cannot explain is
  code you cannot maintain.
