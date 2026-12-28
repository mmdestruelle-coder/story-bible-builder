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
