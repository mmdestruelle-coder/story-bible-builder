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

## Cover step before compile (Dec 23)

- Compile opens a cover step first: title (prefilled from the bible, editable), author name "as you want it on the cover" (pen names), and a cover picture: upload, later "make one" via the AI feature, or a default (the city scene). Then Build the bible.
- Title, author and picture are saved on the project; the next compile shows them filled. Picture lives in ImageStore like reference images.
- The compiled document opens with the cover as page one; print gets a page break after it.
- Header artwork plan: the land/mist/city scene is a footer on builder pages and the default cover; the site header stays a quiet strip (or a thin crop of the scene's bottom band).
- Cover step options: Build with this cover / Blank first page (for printing) / No cover, just the bible. None of them nag; the choice is remembered.
- Front matter: the cover step also takes contact line(s), date / "working draft", optional copyright; all optional, remembered. Compiled doc gets a front-matter page after the cover.
- Table of contents generated from the rail (numbered, links on screen). Dividers: page break before each category in print with the number and title large. Page numbers in the TOC are not available in a browser without a layout library (Paged.js); start without, revisit if print users ask.
- Dividers settle findability without page numbers: a bordered page with the category name, printed before each category. Cover step gets a "document style" (3–4 border styles) that applies to cover, front matter and dividers alike; optional per-category picture on the divider from an upload. All saved on the project.

## Landing page decisions (Dec 25)
- Fonts: Cinzel Decorative (site title), Cinzel (headings), EB Garamond (body), Courier Prime (fields, captions, eyebrow, codes). Self-hosted in fonts/ (OFL); no Google request.
- Landing h1 and h2 filled with the brand gold gradient; builder headings stay plain ink.
- Header mark is the book-and-quill tile; company line "from Transcending Reality Media Entertainment".
- "Made by … in New Orleans" dropped; a copyright colophon sits under the footer banner.
- Newsletter box sits under Three Steps. The form posts to a placeholder (`data-service="not-connected"`) until a list service (Buttondown or similar) is chosen; its form address goes in the `action`.
- Still open for the landing page: the land-and-mist header artwork (when generated), the one-line AI-features note (with the AI feature).

## World bibles (Dec 25) — build with category/section, before the rebuild

- **World** is a project type beside the five media: what is true across every story told in it (world, systems, factions, characters, lineages, locations, glossary, style guide, in-world documents, long timeline). No plot, chapter plan or book-specific secrets.
- A book bible (any medium) may link to one World (`project.worldId`). Shared categories show the World's content live inside the book bible: one record, never copied. Edits made from the book write back to the World.
- Book-specific additions sit beside shared items (a character only in this book); "promote to World" moves an item up. Timeline shows World history with the book's days laid on it.
- Characters groups: the World holds the cast; book-level groups (Victims, Council for this book…) are additions.
- Compile: this book only / this book with its World / the World alone (the series bible as a document).
- My bibles form gets "Build a World"; media get an optional "part of a world" dropdown.
- Novel category list (16, Dec 25): Overview · World · Systems · Factions & Institutions · Characters · Relationships & Lineages · Locations · Reference Images · Timeline · Structure & Plot · Secrets & Reveals · Style Guide · Glossary & Naming · In-World Documents · Research & Sources · Series & Future. Possible core set shown by default: 1, 2, 5, 7, 9, 10, 12, 13; the rest switchable on.
- "Turn this into a World": from a book bible, lift the world-level categories into a new World, link the book to it, leave plot/chapters/secrets in the book. Three entrances: World first; book alone (worlds stay out of the way); book that grows a World later.

## Builder design, agreed from mockups (Dec 25–27)

- Builder menu: My bibles · "Start a story" (five media) · "Start a world · for a series" (World).
- Rail: two groups, "For beginning writers" (hint: "Start here. The eight every bible needs.") and "For advanced writers" (collapsed; eight more). Opened state remembered. Progress counts the visible set.
- Inside a category: **group** (gold pill buttons, outlined, active filled; "+ Add a group") → optional **set** (writer-named heading) → **sheet**. Sheets show as collapsed rows (name · one-line summary · done dot); click to open. Rows become the cast/list in the compiled bible.
- Linked World: a gold badge under the category heading ("Shared with the X world · what you change here changes there"); book-only items marked "book only".
- Every sheet block has a **Guide me** switch: off = paragraph boxes; on = one question per line. Remembered per writer. Compile stitches either.
- Reference lines: a closed "What the market expects" style table under a field (word counts by shelf, as of 2026, data in one file).
- Picture slots: face + full body on characters; one picture on maps, systems (charts), factions (crest/rank chart), locations.
- Save section button at the foot of every section/sheet = done-marking.

Sections agreed:
- 01 Overview: Premise · Genre & Audience (with word-count table) · Themes · Tone & Promise · Series (World bible link; must set up / must not reveal).
- 02 World: Setting · History (event / belief / truth; eras; old wounds; how history is kept) · Geography & Maps (map entries) · Society & Daily Life · Naming & Language · Everyday Rules (incl. "Rules that bite").
- 03 Systems: Magic · Technology · Creatures & Peoples (+ add kind); nine-field sheets.
- 04 Factions & Institutions: Powers & Forces · Families & Houses · Councils & Courts · Businesses & Others (+ add); ten-field sheets; sets for e.g. Witch houses.
- 05 Characters: Protagonists · Antagonists · Secondary · Supporting · Walk-ons (+ add); sheet blocks Who (adds species/kind, family & house, where they live) · Appearance (guided: 11 questions) · Gear (adds skills & training) · Inside · Story (adds first & last appearance).
- 06 Relationships & Lineages: Family Trees · Bonds · Alliances & Feuds (+ add a tree). Trees: three ways, writer's choice — "Build it for me" (auto from the Family & House field on character sheets; dashed box = dead, dotted line = marriage, note under box), "Draw it myself" (drag boxes/lines on a canvas), "Upload my drawing". Build order: upload first, then hand-draw canvas, then auto-build (hardest piece). Bonds: pairs (two names, kind of bond, history, where it stands at the start, where it ends). Alliances & Feuds: same at house level.
- 07 Locations: Cities & Regions · Districts & Streets · Buildings & Rooms · Wild & Hidden Places (+ add). Sheet blocks: Where (name/other names, kind, where it is → city sheet, owner, who is usually there) · Senses (see first, sounds, smells, light & weather, time of day it matters) · Layout (rooms & movement, ways in/out, floor plan or picture) · Story (what happens here, what it means, rules of the place, secrets it holds).
- 08 Reference Images: boards Faces · Places · Costume & Gear · Mood & Palette (+ add). Picture grid with drop zone; per picture: caption, Belongs to (tag to a sheet; shows on that sheet too — same picture, not two uploads), source/credit (out of compile unless chosen), notes.
- 09 Timeline: tracks Before the Book (world clock; shared in a World) · During the Book (book clock; book-only) · After (seeds for later books) (+ add). Events as one-liners on a gold line with era/part dividers; event opens to when, what, where → Locations, who → Characters, chapter → Structure, track, what it changes. Sort by date.
- 10 Structure & Plot: Shape (pick none / 3 acts / 4 acts / Save the Cat / Hero's Journey / own parts, with one-line descriptions in a closed reference table) · Chapters (rows laid into the shape; outline at top drawn from rows) · Threads (subplots: start, turns, end) · Loose Ends (plants not yet paid off, filled from the plants field). Chapter row: number & title, whose eyes, where & when, what happens, what it is for, threads it carries, reveals or plants. **No status, word counts or progress dots** — the bible is the plan, not a tracker (user, Dec 28).
- Mock data from Dec 28 on uses an invented story ("Saltmarsh": Tamsin Rooke, Harbormaster Dyle), never Shadow Games canon.
- 11 Secrets & Reveals: Secrets · Twists · Red Herrings (+ add); sets; row = title · reveal chapter · who knows. Sheet: the secret, truth behind it, scope (this book / world), who knows at start, who finds out & when, who never finds out, clues planted, what the reveal changes, must not be known before (guard line). Red herring's truth = "nothing".
- 12 Style Guide: Voice & Tense (Point of view: person, tense, whose eyes & when they change, narrative distance, what the narrator never does; Sound of the prose: sentence rhythm, register, swearing & violence, sample paragraph, writers the sound is near) · Dialogue (how people talk, tags & beats) · Conventions (US/UK spelling, numbers, italics, chapter heads, scene-break mark, capitalization of in-world terms) · Words We Use (two columns: use / don't).
- 13 Glossary & Naming: Glossary (table: term, kind, means, where it's from; sort A–Z; "Pull terms from other pages" offers names from Characters/Locations/Systems/Factions) · Naming Rules (per people/place-type: sounds & letters, how names are built, examples, off-limits names) · Pronunciation (term / how it's said). Term sheet: term, kind, also/never spelled, meaning, origin, first use.
- 14 In-World Documents: Letters & Messages · Laws, Oaths & Decrees · Songs, Verse & Sayings · Records & Clippings (+ add); sets. Sheet: title, kind, written by & when, who has it now, who reads it & when, physical form, the text itself (full, large box), what it reveals or hides, notes on voice.
- 15 Research & Sources: Facts & Findings (sets by topic; sheet: fact, where used, detail & nuance, where you bent it, source, link/file, how sure) · Sources (bibliography) · Experts & Interviews · Still to Find Out (checklist).
- 16 Series & Future: The Series (title, how many & how sure, this book is, series question, how a reader can start anywhere) · Books (one row per book, title + one line) · Promises & Seeds (promised here paid later, planted quietly, must stay true, doors left open) · Ideas Parking Lot (one-liners). Lives in the World when linked.
- Walk-through of the novel rail complete, Dec 28. Next: build on the test site.

## Built on the test site, Dec 28

Everything above through category 16 is now code: `sections.js` (new shape), `reference.js`, `app.js`
(rail, pills, sets, rows, Guide me, Save section + ring, World bibles, five list views, cover step,
contents, dividers), `header.js` (menu headings), `styles.css`. Still ideas, not code: drawing family
trees (upload only for now), the AI collaborator, newsletter service, analytics, document styles beyond
the one frame, "sort by date" on the timeline, picture tags showing on the sheet they point to.

## Screen media, Dec 28

Film / TV Script is a submenu: Feature Film · Television Series · Short Film (hover or tap; opens leftward;
stacks on phones). Each is the novel's list changed where the screen differs: Overview (format & length
with page-count table, two-minute pitch, series question for TV), Characters (actor or type; episodes /
scenes they appear in), Locations (INT/EXT & time of day; standing set or location), Reference Images
(Location Scouts; Storyboards board tagged to scenes; Shot References), Timeline wording, Structure
(feature: Shape › Scenes in sequences; TV: Format & Season Arc › Episodes › Scenes; short: no Loose Ends),
Style Guide (Tone & Visual Language; script conventions), In-World Documents (+ On-screen Text), Series &
Future (Seasons / Films; series engine), and a 17th category, Pitch Materials (The Pitch, One-Pager,
Comparables, Why Now Why You, The Room), different per type. Old "screen" bibles open as Feature Film.

## Resources page (agreed Dec 28; build after the remaining media)

- Nav: "Resources" between How to Use and About. Heading idea: "After the Bible".
- One page, by medium. For each: three kinds of tool (draft · revise · format/publish; for screen: write · format · collaborate; games: narrative tools; tabletop: layout), one or two named picks each, a line on why, free options marked, and a "no tool needed" line in every section.
- The user's own picks flagged ("I've used X since …; here's why, and its limitation"). Only tools he has used get that flag; anything else is "worth a look". If a link ever becomes an affiliate link, say so on the page.
- For each tool, a short "taking your bible in" paragraph: Scrivener (Markdown into Research, or split per category/sheet), Word/Docs/Pages (HTML download keeps headings), Final Draft/Fade In/WriterDuet (bible beside the script; character notes pasted in), Obsidian/Notion (Markdown as is; glossary becomes links), Articy/Twine/Ink (entities; timeline and secrets drive branching), Print.
- "Last checked" date at the top; keep short enough to recheck twice a year.
- Follow-on code: Compile offers "Download for Scrivener" (zip of Markdown files, one per sheet) and an Obsidian variant.
- Teaching link: the same page (or a sibling, "Learn") is where TRME courses and videos go when they exist — how to build a story bible, etc., free or for purchase. Keep a placeholder section at the foot: "Courses from TRME · coming" with the newsletter signup as the hook until there is something to sell.
- Vertical Series added to the Film / TV flyout (Dec 28): micro-drama for the phone. Overview adds trope & promise and an episodes × seconds table; Structure is Format & Hooks (platform, episodes, runtime, paywall episode, parts) › Episodes (hook / beats / turn / cliffhanger / free–paywall–paid) › Threads › Loose Ends; Pitch asks for a platform plan. Comics next: Comic Series · Graphic Novel · Webcomic as a flyout.
- Comics built (Dec 28): flyout Comic Series · Graphic Novel · Webcomic. Overview adds art style, color, team and a format table; Characters add design notes, palette, turnaround note (guided too); Locations add establishing shot and recurring angles; Reference Images: Character Designs, Thumbnails & Layouts, Page References; Structure: series = Shape & Arcs › Issues (by arc) › Pages (by issue), graphic novel = Shape › Chapters › Pages, webcomic = Format & Seasons › Episodes (by season) › Beats (by episode, with scroll position); Style Guide = Visual Language (line & color, panel grammar) + Lettering & Balloons + words-per-panel; In-World Documents + SFX & Lettering Treatments; Series & Future volumes/seasons; Pitch Materials with a publishing or platform plan. Next: Video Game, Tabletop, then Resources, About.
- Resources › People (agreed Dec 28): a "Finding an artist" section (page rates, rights, a simple collaboration agreement, where artists are found, what the writer brings = the bible + pitch packet); same for colorists/letterers, narrative designers, editors. Below it, artists the user knows and can vouch for, one line + portfolio link, asked first, with a note that listing is no guarantee of availability or rates. At the top of the section a call for artists: "want your portfolio listed? send a link and a line" via email link; later an "I'm an artist" box on the newsletter signup. Landing page gets only a quiet footer line, "Artists, see Resources"; no banner.
- Games and tabletop built (Dec 28): Video Game flyout = Story-Driven Game · Systems Game with Story · Interactive Fiction (Levels & Areas; Systems & Mechanics promoted to basic; Quests by act / Passages by route with Flags; Endings; UI terms; found text; The Player's Clock; design pitch). Tabletop flyout = Roleplaying Campaign · Board or Card Game · Adventure Module (NPCs & Pregens or Characters & Roles; Rules & Options / Mechanisms; Sessions › Scenes, Setup & Arc › Events › End States, Acts › Encounters; Handouts first under In-World Documents; "If the Players Do Nothing" fronts; publisher/crowdfunding packet with components). Rail hint counts the basic pages per medium.
- Decoration per medium (deferred by the user, Dec 28): five artwork strips (book, screen, comic, game, tabletop) for the top-bar emblem, builder footer and default cover; panel stays plain; per-medium document styles at compile. Waiting on the user's art.
- About page (Dec 28): founder story in first person, sticky sidebar (logo, slogan "Reality is just the first draft.", road-so-far timeline, contact). Signature: Pinyon Script stands in; the user will make a real one (iPad or paper) → clean, gold + ink versions, SVG; swap into `.signature` as an <img>. Business to-do from the user: set TRME up as an LLC.
- Dec 28: early-version pill, "Tell me what you think" mail links (footer, How to Use), GoatCounter counter (trme.goatcounter.com) on all four pages. Test group: students and writing groups; one task (start a bible, fill Overview and one character) and three questions (what confused you, what was missing, would you use it).
- Resources page built (Dec 29): resources.html on the nav between How to Use and About; "After the bible"; by medium, five or six tools each with a "Taking your bible in" line; the user's picks (Scrivener, Word, AutoCrit, Final Draft, Twine) carry a "From the founder" note in his words; Finding an artist (costs, ownership, where, what you bring) with the call for artists; Courses from TRME placeholder; last-checked date; no-affiliate line. Compiled view links to it; landing footer carries "Artists, see Resources".
- Ask AI panel built (Dec 29, `ai.js` + `window.SBB` bridge in app.js): side drawer, BYOK (key in localStorage, sent only to api.anthropic.com with the direct-browser-access header), page-only context with a "Read the whole bible" switch, model name editable (default claude-sonnet-5-5), cards fenced as ```cards JSON → Accept / Append / Dismiss, conversation resets per page, GoatCounter events "ai-used" and "ai-interest" (vote button on the setup screen, once per browser). Landing and How to Use explain it. Follow-ons: a card that targets a guided-only field writes data the writer can't see with Guide me off (acceptable; note in the prompt later); streaming replies; a "summarize this page" quick button.
- Ask: provider choice added (Dec 29): Anthropic (default), OpenAI, xAI, Google, each with its own stored key and model; one OpenAI-style code path serves the last three. Usage events per provider ("ai-used-openai" etc.). Default model names live in PROVIDERS at the top of ai.js; update when newer ones ship.
