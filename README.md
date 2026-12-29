# Story Bible Builder

A static site. No build step, no server. Deploy the whole folder to Netlify by drag and drop.

Files
- index.html    page structure (markup only)
- styles.css    all styling; colors are tokens at the top, light and dark
- sections.js   CONTENT: the media, their categories, groups, sheets and fields. Edit this to change what the tool asks for. The vocabulary (page, category, group, set, sheet, block) is explained at the top of the file.
- reference.js  CONTENT: the tables shown closed under a field (word counts by shelf, story shapes)
- app.js        logic: rendering, saving to localStorage, Save section and the ring, World bibles, compile with cover, backup
- store.js      the picture database (IndexedDB)
- ai.js         the Ask panel: bring-your-own-key chat with Claude about the open page; cards the writer accepts into fields
- header.js     the site header and Builder menu, shared by every page
- sections.reference.js   older field drafts, not loaded by the page
- tools/shots.js, tools/seed.js   retake the landing screenshots from a sample bible (needs Playwright)

How data is stored
- One object in localStorage under "story-bible-builder-v1", version 3; the shape is drawn at the top of app.js.
- A World bible (medium "world") holds the pages a series shares; a book with worldId reads and writes its shared categories there.
- Pictures live in IndexedDB; a sheet keeps only their keys. Backup codes are text-only; backup files carry pictures.

To add a field: add it to the right block in sections.js. Ids are the keys saved data is stored under, so add new ids rather than renaming old ones.

## Brand

Colors live at the top of `styles.css` (`--navy`, `--gold`, `--gold-hi`, `--steel`). The header is always navy and gold; the page below follows the reader's light/dark setting (cream or navy). The header mark is `img/builder-mark.png` (book and quill); `img/hero.png` is the landing art, `img/trme-art.jpg` the footer strip, `img/trme-logo.png` the About page.

## Screenshots

`node tools/shots.js` retakes the two landing-page screenshots from the builder itself with example content (requires `npm i -D playwright`). Run it after any change to the builder's look.
