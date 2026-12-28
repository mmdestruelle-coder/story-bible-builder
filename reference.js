/* ============================================================
   Story Bible Builder — REFERENCE (tables shown under fields)
   ------------------------------------------------------------
   Content, not code. Each table is { caption, head, rows, note }.
   A field in sections.js points at one with  table: "wordCounts"
   and the builder shows it as a closed "What the market expects"
   line the writer can open. Figures are as of 2026; update here.
   ============================================================ */
const REF = {
  wordCounts: {
    caption: "What the market expects, by shelf (as of 2026)",
    head: ["Shelf", "Usual range", "Notes"],
    rows: [
      ["Literary / upmarket", "70,000–100,000", "Debuts sell easier under 100k"],
      ["Mystery / crime", "70,000–90,000", "Cozies run shorter, 60–75k"],
      ["Thriller / suspense", "80,000–100,000", ""],
      ["Romance", "50,000–90,000", "Category romance 50–60k; single-title 80–90k"],
      ["Science fiction", "90,000–120,000", ""],
      ["Fantasy", "90,000–120,000", "Epic fantasy debuts can reach 150k, rarely more"],
      ["Horror", "70,000–100,000", ""],
      ["Historical", "90,000–110,000", ""],
      ["Young adult", "55,000–85,000", "Fantasy YA runs to 100k"],
      ["Middle grade", "30,000–60,000", ""],
      ["Novella", "17,500–40,000", "Mostly digital and small press"],
      ["Short story", "1,000–7,500", "Flash under 1,000"]
    ],
    note: "Ranges are what agents and editors say they want from a debut; established writers get more room. Pick the shelf first, then the length."
  },
  pageCounts: {
    caption: "What the market expects, by format (as of 2026)",
    head: ["Format", "Pages", "Notes"],
    rows: [
      ["Feature film", "90–120", "One page is about one minute; comedies run shorter, dramas longer"],
      ["Feature, spec by a new writer", "95–110", "Readers notice a 130-page spec before they read it"],
      ["Hour drama (network)", "55–65", "Teaser plus four or five acts, with commercial breaks"],
      ["Hour drama (streaming / cable)", "50–60", "Acts still help even without breaks"],
      ["Half-hour comedy", "28–36", "Single-camera 28–32; multi-camera runs longer on the page"],
      ["Limited series episode", "50–60", "Usually six to eight episodes, one story"],
      ["Short film", "5–30", "Festivals favor under 15 minutes; under 40 is the usual ceiling"],
      ["Pilot", "Same as the format", "Plus a bible: the pilot is one episode, the bible is the show"]
    ],
    note: "Page counts are what readers expect from a spec; produced scripts vary. Pick the format first, then write to its length."
  },
  tvFormats: {
    caption: "Episode shapes, in one line each",
    head: ["Shape", "What it is", "Fits"],
    rows: [
      ["Teaser + 4 acts", "A cold open, then four acts with an out at each break", "Network hour drama"],
      ["Teaser + 5 acts + tag", "Five shorter acts and a button after the last", "Network procedural"],
      ["Three acts, no breaks", "Streaming hour: setup, complication, turn, often ending on a hook", "Streaming and cable drama"],
      ["Cold open + 2 acts + tag", "Half-hour comedy: A and B story cross at the act break", "Single-camera comedy"],
      ["Serialized chapter", "Each episode a chapter of one story; cliffhanger optional", "Limited series"],
      ["Anthology", "Each episode its own story; the tone and a frame tie them", "Anthology series"]
    ],
    note: "The breaks are where the audience decides to stay. Even without commercials, write the outs."
  },
  verticalFormats: {
    caption: "What the apps expect (as of 2026)",
    head: ["Format", "Episodes", "Runtime each", "Notes"],
    rows: [
      ["Vertical series (ReelShort, DramaBox, ShortMax)", "50–100", "60–120 seconds", "One story; the app starts charging around episode 8–12"],
      ["Vertical mini", "20–40", "60–90 seconds", "Limited run; often a test of a longer one"],
      ["Platform-native serial (TikTok, Reels, Shorts)", "Open-ended", "15–60 seconds", "Each episode must stand alone for a viewer who has seen none"],
      ["Vertical anthology", "10–30", "90–180 seconds", "Each episode its own story; the tone ties them"]
    ],
    note: "The first three seconds decide whether the episode is watched; the last three decide whether the next one is. Write both before the middle."
  },
  comicFormats: {
    caption: "What the shelf expects, by format (as of 2026)",
    head: ["Format", "Pages", "Notes"],
    rows: [
      ["Single issue", "20–24 story pages", "Plus cover; 32 printed pages with ads"],
      ["Mini-series", "4–6 issues", "One arc; the usual first pitch to a publisher"],
      ["Ongoing series", "Open-ended", "Arcs of 5–6 issues that collect into trades"],
      ["Original graphic novel", "100–300 pages", "Middle-grade and YA often 200–250; literary 150–300"],
      ["Trade paperback", "5–6 issues collected", "Write the arc so it reads as a book"],
      ["Webtoon episode (vertical scroll)", "40–80 panels, 1,000–2,000 px wide", "Weekly; the first three episodes decide the follow"],
      ["Strip", "3–4 panels", "Daily or several a week; a joke or a beat each"]
    ],
    note: "Page counts are what editors and platforms expect; the story decides the rest. Pick the format before the page budget."
  },
  gameLengths: {
    caption: "What players expect, by kind of game (as of 2026)",
    head: ["Kind", "Hours of play", "Notes"],
    rows: [
      ["Narrative adventure", "6–15", "One story, few branches; replay is rare"],
      ["Action-adventure", "15–40", "Main path 15–20; side content doubles it"],
      ["Role-playing game", "40–100+", "Side quests and build variety carry the length"],
      ["Visual novel", "10–50", "Routes multiply the hours; one route 5–10"],
      ["Interactive fiction (text)", "1–10", "Short and dense; replay for other endings"],
      ["Strategy / sim with story", "30–200", "Story is a frame; systems are the game"],
      ["Roguelike with narrative", "20–60", "Story delivered in fragments across runs"],
      ["Mobile narrative (chapters)", "Open-ended", "Chapters of 10–20 minutes, released on a schedule"]
    ],
    note: "Hours are what store pages and reviews lead with. Decide the length before the quest list, or the list decides it for you."
  },
  tableFormats: {
    caption: "What the table expects, by kind (as of 2026)",
    head: ["Kind", "Players · session", "Notes"],
    rows: [
      ["Campaign setting", "3–6 · 3–4 hours", "Written for a GM to run for months; needs maps, factions, hooks"],
      ["Adventure module", "3–6 · 1–4 sessions", "One scenario: a hook, a middle, an end state; 20–60 pages"],
      ["One-shot", "3–6 · one session", "Pregens, a tight map, one twist"],
      ["Board game, light", "2–4 · 30–60 min", "Theme carried by art and component names"],
      ["Board game, heavy", "2–4 · 2–4 hours", "Lore in a book; story in the events and cards"],
      ["Card game", "2–6 · 15–45 min", "Flavor text is the story; keep it to one voice"],
      ["Solo journaling game", "1 · open", "The player writes the story; the prompts are the bible"]
    ],
    note: "Player count and session length shape everything else. Decide them first."
  },
  structures: {
    caption: "Common shapes, in one line each",
    head: ["Shape", "What it is", "Fits"],
    rows: [
      ["None / my own parts", "You name the parts; the builder just keeps them in order", "Anyone who already knows their shape"],
      ["Three acts", "Setup (¼) · confrontation (½) · resolution (¼); a turn at each break and a midpoint", "Most novels; the safe default"],
      ["Four acts", "Three acts with the long middle split at the midpoint", "Long books; writers who sag in the middle"],
      ["Save the Cat", "Fifteen named beats from opening image to final image, on a page-count rhythm", "Commercial fiction, screen-minded writers"],
      ["Hero's journey", "Twelve stages: ordinary world, call, refusal, mentor, threshold… return with the elixir", "Quest and coming-of-age stories"],
      ["Seven-point", "Hook · plot turn 1 · pinch 1 · midpoint · pinch 2 · plot turn 2 · resolution", "Plotting backwards from the ending"],
      ["Kishōtenketsu", "Four parts: introduction, development, twist, reconciliation; no central conflict needed", "Quiet, literary, or slice-of-life stories"]
    ],
    note: "A shape is scaffolding, not a rule. Pick one so the chapters have somewhere to go; change it when the book tells you to."
  }
};
