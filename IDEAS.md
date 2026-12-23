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

## Done-marking and a progress ring (Dec 22)

- A circular percentage tracker at the top of each bible that counts blocks marked done.
- A button at the bottom of each block. Clicking it marks the block done: the block locks, the button changes color and its label flips from "Save" (or "Done") to "Edit". Edit unlocks it and removes it from the count until it is marked done again.
- Keep autosave underneath: the button means "finished", not "stored". Nothing should be lost if the user never clicks it.
- The ring replaces the "N of 11 sections started" bar, which counts any text as progress; a done-count is a truer number.
- Possible follow-on: keep the last saved version of a block so Edit can be reverted to what was marked done. A commit history for a bible; the Save button is the commit.

## AI collaborator (Dec 22)

- A chat beside the builder that reads the current bible, so ideas bounced off it stay consistent with what is written.
- Suggestions arrive as cards ("Add to Characters › Ines › Want: …") with Accept / Decline. The AI never writes into a field on its own; no accept-all. Accepted text does not count a block as done.
- Research (web-backed) is a later step; conversation first.
- Paying for it: first version is bring-your-own-key (user's key in their browser; site stays static and free). A hosted key means a server, accounts and limits.
- Opt-in, with an honest line about what leaves the browser when it is on; "Your words stay yours" stays true for everyone who leaves it off.
- Build order: fields per medium → done-marking → chat with bible context → commit cards → research.
- Rollout: bring-your-own-key first. Landing note states the user's cost plainly (own key, $5 lasts months, how to get one), no promises about a future free tier. Beside the key field, a count of "I'd use this if it were built in" clicks or an email box; that number decides whether a server and a free allowance on TRME's key are worth it. Switch keeps BYOK as the unlimited option.
- Measuring: privacy-respecting analytics (GoatCounter or similar; no cookies, counts visits not content; one line on About saying so). Events worth counting: builder opened, bible compiled, AI feature tried, "I'd use this if built in" clicked. Distinct users is approximate (distinct browsers per day), fine for this decision.
- Decision rule (fill in before data arrives): review at 3 months; decide at 6. Server + free allowance on TRME's key if AI-wanted count ≥ ____ and returning builders ≥ ____.
- Newsletter: optional email signup on landing and About (Buttondown or similar; unsubscribe + short privacy note). Tips on using the AI feature are what it's for; subscribers can tick "send me AI tips." Keep the list opt-in and the usage counts anonymous.
- No login wall for the builder. Accounts only ever as optional "sign in to sync" across devices, if that day comes.
- Later: a writers' club behind an optional sign-in. Builder stays free and complete; the club adds only what needs an account anyway (sync, AI allowance on TRME's key, members' space, workshops/feedback, early access). Ties to TRME's teaching side.

## Vocabulary and structure (Dec 23)

- Three levels, named the user's way: **page** (a medium's bible), **category** (the rail: Characters, Locations, Timeline…), **section** (the parts within a category: under Characters, Protagonist / Antagonist / Secondary / Supporting). Each page explains what it's for; each section says what to enter.
- Today's code has two levels (rail item → fields). Adding the category→section level is a change to `sections.js` (one more nesting) and to the panel rendering (one more loop). Decide the data shape before retyping `sections.js` in the rebuild.
- Use these words everywhere: rail, guide page, builder top line, REBUILD.md.

## Projects: more than one bible per medium (Dec 23)

- Today: one bible per medium; a second novel would overwrite the first. Needed: a list of **projects**, each a bible with a title, a medium, and a last-edited date; `data.current` points at the open one.
- "My bibles" view: list, New bible (title + medium), Open, Duplicate (Book Two starts from Book One), Delete with a confirm.
- Builder top line shows "Title · Novel bible" with a switcher.
- Backup codes per project as well as for everything.
- Hash routing points at a project, not just a medium.
- Vocabulary: a bible is a project; its medium decides its categories; categories hold sections.
- Changes `load()`, `save()`, backup/restore, routing. Decide the data shape (together with category/section) before retyping `app.js`.
- Storage: browsers allow about 5 MB per site, shared by all bibles. Text is cheap (a 50k-word bible ≈ 300 KB); images (~150 KB each after shrinking) are the cost, roughly 25–30 total. The library now shows a meter. A "finish one before you start another" rule should be a writer-set cap on open bibles (default 3?), with a completed bible not counting; ties to done-marking. Not a storage rule.
- More image room: move images from localStorage (5 MB) to IndexedDB (hundreds of MB+), stored as blobs keyed per entry; text stays put. Backup splits: codes for text, a Download/Restore backup file for everything incl. images. Ask for persistent storage once. First async code in the project. Allows larger than 1,000 px images.
