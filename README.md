# Story Bible Builder

A static site. No build step, no server. Deploy the whole folder to Netlify by drag and drop.

Files
- index.html    page structure (markup only)
- styles.css    all styling; colors are tokens at the top, light and dark
- sections.js   CONTENT: the media, their sections, guides and fields. Edit this to change what the tool asks for.
- app.js        logic: rendering, saving to localStorage, compile, backup codes
- sections.reference.js   fuller field lists per section and per medium, not loaded by the page; copy from it into sections.js as you build each medium out

How data is stored
- One object in localStorage under "story-bible-builder-v1":
  { medium: "novel", bibles: { novel: { sectionId: {...} | [...] }, ... } }
- Single-entry sections store { fieldId: value }. Repeatable sections store an array of those.
- Backup codes are that object as JSON, base64-encoded.

To add a section: add it to COMMON (or a medium's own list) in sections.js and put it in the order array. Ids must be unique within a medium; changing an id orphans saved data under the old one.

## Brand

Colors live at the top of `styles.css` (`--navy`, `--gold`, `--gold-hi`, `--steel`). The header is always navy and gold; the page below follows the reader's light/dark setting (cream or navy). The header mark is `img/trme-mark.svg` (a flat TR monogram that stays crisp at any size); the full artwork is `img/trme-logo.png` (About page) and `img/trme-banner.png` (foot of the landing page). Replace those two PNGs with full-size exports when you have them.

## Screenshots

`node tools/shots.js` retakes the two landing-page screenshots from the builder itself with example content (requires `npm i -D playwright`). Run it after any change to the builder's look.
