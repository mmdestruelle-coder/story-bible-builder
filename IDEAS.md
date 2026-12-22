# Ideas backlog

Features for the coded version, in no order. Written down so they are not forgotten.

- Medium-specific sections: each of the five media gets its own section list and its own fields (sections.reference.js has first drafts for all five).
- Reference images: "Compose prompt" button that builds an image-generation prompt from keep / change / style fields; later, a backend call to an AI to rewrite the prompt or describe the uploaded picture.
- AI assistance generally needs a small backend with an API key; the static site cannot do it.
- Image storage beyond the browser's ~5 MB (IndexedDB, or a hosted store with accounts).
- Export to .docx (client-side library) in addition to .md and .html.
- Accounts and sync so a bible follows the user across devices without backup codes.
- Templates: start a new bible pre-filled from an existing one (Book Two from Book One).
- Per-section word counts and a "complete" checkbox per section.

## AI on the site: how it would work (Dec 2026)
- Visitors cannot sign in with a Claude or Grok subscription; sites use the API with their own key.
- Path 1 (recommended): keep the site static; add one Netlify Function holding the API key; the page posts to it, it calls the model and returns text. Add a per-visitor daily cap or sign-up gate before going public. Model is swappable behind the function.
- Path 2: let a user paste their own API key (stored in their browser) as an alternative for people who have one.
- Path 3 (not recommended): self-host an open-weight model; costs more than the API at small scale and writes worse.
- Check docs.claude.com for current API details when building.
