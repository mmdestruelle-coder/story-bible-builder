/* ============================================================
   Story Bible Builder — SECTIONS (the bones)
   ------------------------------------------------------------
   This file is content, not code. Edit it freely.

   Vocabulary (the same words the screen uses):
     page      a medium's bible: MEDIA.novel, MEDIA.screen …
     category  one item on the left rail: Overview, World, Characters …
     group     the pill buttons inside a category: Protagonists, Antagonists …
     set       a heading the writer adds inside a group: "Witch houses"
     sheet     one filled-in thing: a character, a place, a secret
     block     a run of fields under a small gold heading: Who, Appearance …

   A category has:
     id, title, guide
     level     "basic" (For beginning writers) or "advanced"
     shared    true if a World bible can own it (series writers)
     groups    [ group, … ]
     addGroup  label for the "+ Add a …" pill, or false
   A group is one of two kinds:
     form      { id, title, blocks }                 one set of fields
     sheets    { id, title, sheet, sets, view }       many sheets, in sets
       sheet   { label, picture, summary, blocks }   what one sheet holds
               picture: "one" | "two" (face + full body) | none
               summary: field ids shown on the collapsed row
       view    how the list is drawn: "rows" (default), "pairs",
               "timeline", "outline", "table", "board"
   A block is { title?, guide?, fields, guided? }
     fields    the paragraph version
     guided    the one-question-per-line version (Guide me switch);
               when missing, the block has no switch
   A field is { id, label, type, hint, cols, options, ref, table, rows }
     type      "text" | "textarea" | "list" | "select" | "ref"
     ref       category id(s) whose sheet names are offered as you type
     table     key into REF (reference.js), shown closed under the field
     cols      1–3, how many fields share a line (default 1 or 2 by type)
   ============================================================ */

/* ---- tiny helpers so the lists below stay readable ---- */
const t  = (id, label, hint, extra) => Object.assign({ id, label, type: "text", hint }, extra || {});
const p  = (id, label, hint, extra) => Object.assign({ id, label, type: "textarea", hint }, extra || {});
const li = (id, label, hint, extra) => Object.assign({ id, label, type: "list", hint }, extra || {});
const sel = (id, label, options, hint) => ({ id, label, type: "select", options, hint });
const ref = (id, label, refs, hint, extra) => Object.assign({ id, label, type: "ref", ref: refs, hint }, extra || {});
const block = (title, fields, guided, guide) => ({ title, fields, guided, guide });
const form  = (id, title, blocks, guide) => ({ id, title, kind: "form", blocks, guide });
const sheets = (id, title, sheet, opts) => Object.assign({ id, title, kind: "sheets", sheet, sets: true }, opts || {});

/* ============================================================
   NOVEL
   ============================================================ */

/* ---- 01 Overview ---- */
const OVERVIEW = {
  id: "overview", title: "Overview", level: "basic", shared: false, addGroup: false,
  guide: "The shortest true description of the book. Everything else in the bible should agree with this page.",
  groups: [
    form("premise", "Premise", [
      block(null, [
        t("title", "Working title"),
        t("logline", "Logline", "One sentence: who wants what, and what stands in the way."),
        p("premise", "Premise", "A paragraph. The situation, the person, the trouble, the question the book answers.", { rows: 5 }),
        p("ending", "How it ends", "You can change it later. Knowing it now keeps the middle honest.", { rows: 3 })
      ])
    ]),
    form("genre", "Genre & Audience", [
      block(null, [
        t("genre", "Genre and subgenre", "Where it sits on the shelf: \"gothic mystery\", \"epic fantasy\", \"upmarket romance\"."),
        t("audience", "Who it is for", "Adult, young adult, middle grade; and the reader you picture."),
        t("length", "Target length", "A number of words, or a range.", { table: "wordCounts" }),
        t("comps", "Books it sits beside", "Two or three, recent if you can. \"X meets Y\" is fine.")
      ])
    ]),
    form("themes", "Themes", [
      block(null, [
        p("themes", "What the book is about, under the plot", "One or two ideas, in plain words.", { rows: 3 }),
        p("question", "The question it keeps asking", "The thing every scene is secretly arguing about.", { rows: 2 }),
        p("images", "Recurring images or motifs", "Water, doors, keys, the color red. Name them so you can use them on purpose.", { rows: 3 })
      ])
    ]),
    form("tone", "Tone & Promise", [
      block(null, [
        t("tone", "Tone", "Three words. \"Wry, tender, bleak.\""),
        p("promise", "The promise to the reader", "What they get for staying: a mystery solved, a romance resolved, a world explored, a scare.", { rows: 3 }),
        p("notdo", "What this book will never do", "Lines you will not cross: no gore, no cheating, no cliffhanger ending.", { rows: 3 })
      ])
    ]),
    form("seriesnote", "Series", [
      block(null, [
        sel("standalone", "This book is", ["A single book", "First of a series", "Part of a series already begun"]),
        t("world", "World bible", "If this book belongs to a world you have built, link it from My bibles; shared pages then come from there."),
        p("setup", "What this book must set up", "For later books. Links to Series & Future.", { rows: 3 }),
        p("notreveal", "What this book must not reveal", "Secrets kept for later books.", { rows: 3 })
      ])
    ])
  ]
};

/* ---- 02 World ---- */
const WORLD = {
  id: "world", title: "World", level: "basic", shared: true, addGroup: "Add a group",
  guide: "The place and time as a visitor would experience it, and the rules that never bend.",
  groups: [
    form("setting", "Setting", [
      block(null, [
        t("where", "Where", "A real place, a changed one, or an invented one."),
        t("when", "When", "Year, era, or \"now\". If time moves differently, say how."),
        p("feel", "What it feels like to be there", "The first page of the travel guide nobody wrote.", { rows: 4 }),
        p("real", "What is real and what is changed", "If it is based on a real place, what you kept and what you bent.", { rows: 4 })
      ])
    ]),
    sheets("history", "History", {
      label: "an era", summary: ["name", "when"],
      blocks: [block(null, [
        t("name", "Era or event", "\"The Drowning\", \"The forty years of peace\"."),
        t("when", "When", "Dates or an order: before, during, after."),
        p("happened", "What happened", "", { rows: 4 }),
        p("believed", "What people believe happened", "If it differs from the truth, that gap is a story.", { rows: 3 }),
        p("wounds", "Old wounds still open", "Who still resents it, and who profits from it.", { rows: 3 }),
        t("kept", "How this history is kept", "Written, sung, carved, forbidden, forgotten.")
      ])]
    }, { guide: "One row per era or turning point, oldest first. The world's timeline keeps the dates; this keeps the meaning." }),
    sheets("maps", "Geography & Maps", {
      label: "a map", picture: "one", summary: ["name", "covers"],
      blocks: [block(null, [
        t("name", "Map name"),
        t("covers", "What it covers", "The world, a region, a city, a building."),
        p("notes", "Notes", "What to read off it: distances, travel times, what lies beyond the edge.", { rows: 4 })
      ])]
    }, { guide: "Upload the maps you have drawn. Each is a sheet with a picture and notes; maps for one building go under Locations." }),
    form("society", "Society & Daily Life", [
      block(null, [
        p("who", "Who lives here", "Peoples, classes, how they sort themselves.", { rows: 4 }),
        p("power", "Who holds power, and how", "Government, church, money, force.", { rows: 4 }),
        p("daily", "A day in an ordinary life", "Work, food, money, travel, what people do at night.", { rows: 4 }),
        p("customs", "Customs, manners, taboos", "What you must do and must never do, as a guest.", { rows: 4 })
      ])
    ]),
    form("language", "Naming & Language", [
      block(null, [
        p("languages", "Languages spoken", "And who speaks which.", { rows: 3 }),
        p("names", "How people and places are named", "Patterns, not lists; the lists live in Glossary & Naming.", { rows: 3 }),
        p("forms", "Forms of address, oaths, insults", "", { rows: 3 })
      ])
    ]),
    form("rules", "Everyday Rules", [
      block(null, [
        p("laws", "Laws people actually feel", "The ones that change a day, not the constitution.", { rows: 4 }),
        p("tech", "What technology or magic is ordinary", "What a child would not find surprising.", { rows: 3 }),
        p("bite", "Rules that bite", "The three rules this story breaks or is trapped by.", { rows: 4 })
      ])
    ])
  ]
};

/* ---- 03 Systems ---- */
const SYSTEM_SHEET = {
  label: "a system", picture: "one", summary: ["name", "short"],
  blocks: [block(null, [
    t("name", "Name", "What people call it."),
    t("short", "In one line", "What it does, for the reader who skims."),
    p("works", "How it works", "As far as the story needs; no further.", { rows: 4 }),
    p("who", "Who can use it, and how they learn", "", { rows: 3 }),
    p("cost", "What it costs", "Energy, years, sanity, money, a price paid by someone else.", { rows: 3 }),
    p("limits", "What it cannot do", "The hard limits. The plot will lean on these.", { rows: 3 }),
    p("seen", "What it looks, sounds and feels like", "On the page.", { rows: 3 }),
    p("society", "How it shaped the world", "Who got rich, who got hurt, what it replaced.", { rows: 3 }),
    p("story", "Where it matters in this story", "Scenes that turn on it.", { rows: 3 })
  ])]
};
const SYSTEMS = {
  id: "systems", title: "Systems", level: "advanced", shared: true, addGroup: "Add a kind of system",
  guide: "Magic, technology, creatures: anything with rules that the plot can lean on. State what each costs and what it cannot do.",
  groups: [
    sheets("magic", "Magic", SYSTEM_SHEET),
    sheets("technology", "Technology", SYSTEM_SHEET),
    sheets("creatures", "Creatures & Peoples", SYSTEM_SHEET)
  ]
};

/* ---- 04 Factions & Institutions ---- */
const FACTION_SHEET = {
  label: "a faction", picture: "one", summary: ["name", "wants"],
  blocks: [block(null, [
    t("name", "Name", "And what members call themselves."),
    t("kind", "What kind of group", "Government, family, guild, church, gang, company, court."),
    t("leader", "Who leads it", "Links to Characters.", { type: "ref", ref: ["characters"] }),
    p("wants", "What it wants", "", { rows: 2 }),
    p("fears", "What it fears", "", { rows: 2 }),
    p("power", "Where its power comes from", "Money, law, force, belief, blood.", { rows: 3 }),
    p("members", "Who belongs, and how you join or leave", "", { rows: 3 }),
    p("marks", "Marks, colors, words", "Crest, uniform, greeting, oath.", { rows: 2 }),
    p("allies", "Allies and enemies", "Links to Relationships & Lineages.", { rows: 3 }),
    p("story", "Where it matters in this story", "", { rows: 3 })
  ])]
};
const FACTIONS = {
  id: "factions", title: "Factions & Institutions", level: "advanced", shared: true, addGroup: "Add a group",
  guide: "Every group that can act as a unit. Give each a want and a fear; inside a group, sets keep the houses apart.",
  groups: [
    sheets("powers", "Powers & Forces", FACTION_SHEET),
    sheets("houses", "Families & Houses", FACTION_SHEET),
    sheets("councils", "Councils & Courts", FACTION_SHEET),
    sheets("others", "Businesses & Others", FACTION_SHEET)
  ]
};

/* ---- 05 Characters ---- */
const CHARACTER_SHEET = {
  label: "a character", picture: "two", summary: ["name", "role"],
  blocks: [
    block("Who", [
      t("name", "Name and aliases"),
      t("role", "Role in the story", "Lead, antagonist, ally, mentor, foil, walk-on.", { cols: 3 }),
      t("age", "Age (actual / apparent)", "", { cols: 3 }),
      t("species", "Species or kind", "Human, or a kind from Systems › Creatures & Peoples.", { type: "ref", ref: ["systems"], cols: 3 }),
      t("house", "Family and house", "Links to Factions.", { type: "ref", ref: ["factions"], cols: 3 }),
      t("home", "Where they live", "Links to Locations.", { type: "ref", ref: ["locations"], cols: 3 })
    ]),
    block("Appearance", [
      p("look", "Build, face, hair, eyes", "The three details a reader would notice first.", { rows: 3 }),
      p("casual", "Clothes (casual)", "", { rows: 2 }),
      p("uniform", "Clothes (uniform / work)", "", { rows: 2 })
    ], [
      t("height", "Height and build", "", { cols: 3 }),
      t("hair", "Hair: color and style", "", { cols: 3 }),
      t("eyes", "Eyes", "", { cols: 3 }),
      t("skin", "Skin and complexion", "", { cols: 3 }),
      t("marks", "Scars, marks, tattoos", "", { cols: 3 }),
      t("looksage", "Apparent age and how it shows", "", { cols: 3 }),
      p("moves", "How they move and carry themselves", "Posture, gait, gestures.", { rows: 2 }),
      p("voicesound", "Voice: how it sounds", "Pitch, pace, accent as sound (dialect rules go under Inside).", { rows: 2 }),
      p("casual", "Clothes (casual)", "", { rows: 2 }),
      p("uniform", "Clothes (uniform / work)", "", { rows: 2 }),
      t("tell1", "The one detail a stranger would remember", "If you fill nothing else, fill this.")
    ]),
    block("Gear", [
      p("weapons", "Weapons (issued and personal)", "", { rows: 2 }),
      p("gear", "Specialty gear", "", { rows: 2 }),
      p("skills", "Skills and training", "", { rows: 2 }),
      p("awards", "Awards, medals, standing", "", { rows: 2 })
    ]),
    block("Inside", [
      p("want", "Want", "The concrete goal they chase.", { rows: 2 }),
      p("need", "Need", "What would actually fix them.", { rows: 2 }),
      p("flaw", "Flaw", "The thing that keeps getting in their way.", { rows: 2 }),
      p("voice", "Voice and dialect", "How they talk: words, rhythm, what they never say.", { rows: 3 }),
      t("tell", "Signature object or tell", "The badge edge, the coin, the counting under the breath.")
    ], [
      t("want", "What they want (the goal they chase)"),
      t("need", "What they need (what would fix them)"),
      t("flaw", "Their flaw"),
      t("fear", "What they are afraid of"),
      t("lie", "The lie they believe about themselves or the world"),
      t("values", "What they value most"),
      p("voice", "How they talk", "Words they use, rhythm, what they never say.", { rows: 2 }),
      t("tell", "Signature object or tell")
    ]),
    block("Story", [
      p("background", "Background", "Only what explains their behavior in this story.", { rows: 4 }),
      p("arc", "Arc in this book", "Where they start, what changes them, where they end.", { rows: 3 }),
      p("relationships", "Relationships", "One per line. Details go under Relationships & Lineages.", { rows: 3, type: "list" }),
      p("secrets", "Secrets kept, and kept from them", "Links to Secrets & Reveals.", { rows: 3 }),
      t("first", "First appearance", "Chapter or scene.", { cols: 2 }),
      t("last", "Last appearance", "", { cols: 2 })
    ])
  ]
};
const CHARACTERS = {
  id: "characters", title: "Characters", level: "basic", shared: true, addGroup: "Add a group",
  guide: "One sheet per named character. Fill the leads completely; for minor characters a name, a role and one distinguishing detail are enough.",
  groups: [
    sheets("protagonists", "Protagonists", CHARACTER_SHEET),
    sheets("antagonists", "Antagonists", CHARACTER_SHEET),
    sheets("secondary", "Secondary", CHARACTER_SHEET),
    sheets("supporting", "Supporting", CHARACTER_SHEET),
    sheets("walkons", "Walk-ons", CHARACTER_SHEET)
  ]
};

/* ---- 06 Relationships & Lineages ---- */
const BOND_SHEET = {
  label: "a bond", summary: ["a", "b", "kind"],
  blocks: [block(null, [
    ref("a", "First name", ["characters", "factions"], "", { cols: 3 }),
    ref("b", "Second name", ["characters", "factions"], "", { cols: 3 }),
    t("kind", "Kind of bond", "Blood, marriage, oath, love, friendship, mentor, rivalry, grudge, debt. More than one is fine.", { cols: 3 }),
    t("since", "Since when", "", { cols: 2 }),
    t("known", "Who knows about it", "", { cols: 2 }),
    p("history", "History between them", "", { rows: 4 }),
    p("wants", "What each wants from the other", "", { rows: 3 }),
    p("opens", "Where it stands when the book opens", "", { rows: 2 }),
    p("ends", "Where it stands when the book ends", "", { rows: 2 }),
    t("scenes", "Scenes that turn on this bond", "Chapter or beat names; links to Structure & Plot.")
  ])]
};
const RELATIONSHIPS = {
  id: "relationships", title: "Relationships & Lineages", level: "advanced", shared: true, addGroup: "Add a group",
  guide: "Who is bound to whom, by blood, oath, love or grudge. Trees are the families; bonds are the history between two people that a scene can draw on.",
  groups: [
    sheets("trees", "Family Trees", {
      label: "a tree", picture: "one", summary: ["name", "note"],
      blocks: [block(null, [
        t("name", "Family or house"),
        t("note", "In one line", "Who it starts with, who it ends with."),
        p("members", "Members, oldest first", "One per line: name · born · died · married to. The builder will draw this for you in a later version; for now, upload your own drawing.", { rows: 6, type: "list" })
      ])]
    }, { guide: "One tree per family or house. Upload a drawing as the picture; the members list keeps the facts." }),
    sheets("bonds", "Bonds", BOND_SHEET, { view: "pairs", guide: "One bond per pair. Pick the two names from your Characters; the rest is the history between them." }),
    sheets("feuds", "Alliances & Feuds", BOND_SHEET, { view: "pairs", guide: "The same sheet, with houses and factions in place of people." })
  ]
};

/* ---- 07 Locations ---- */
const LOCATION_SHEET = {
  label: "a place", picture: "one", summary: ["name", "kind"],
  blocks: [
    block("Where", [
      t("name", "Name and other names"),
      t("kind", "What kind of place", "", { cols: 3 }),
      ref("in", "Where it is", ["locations"], "Links to its city or district sheet.", { cols: 3 }),
      p("owner", "Who owns it / who is in charge", "", { rows: 2 }),
      p("usual", "Who is usually there", "", { rows: 2 })
    ]),
    block("Senses", [
      p("senses", "What you see, hear and smell", "The three details a visitor would notice first.", { rows: 4 }),
      p("light", "Light, weather, time of day it matters most", "", { rows: 2 })
    ], [
      t("see", "What you see first", "", { cols: 3 }),
      t("sounds", "Sounds", "", { cols: 3 }),
      t("smells", "Smells", "", { cols: 3 }),
      p("light", "Light and weather", "", { rows: 2 }),
      p("time", "Time of day it matters most", "", { rows: 2 })
    ]),
    block("Layout", [
      p("rooms", "Rooms, floors, how you move through it", "", { rows: 4 }),
      p("ways", "Ways in and out", "", { rows: 3 })
    ]),
    block("Story", [
      p("happens", "What happens here", "", { rows: 3 }),
      p("means", "What it means to the people in it", "", { rows: 3 }),
      p("rules", "Rules of this place", "", { rows: 2 }),
      p("secrets", "Secrets it holds", "Kept with Secrets & Reveals.", { rows: 2 })
    ])
  ]
};
const LOCATIONS = {
  id: "locations", title: "Locations", level: "basic", shared: true, addGroup: "Add a group",
  guide: "Every place a scene happens. One sheet per place; group them however your world is laid out. A map goes under World; the rooms and streets go here.",
  groups: [
    sheets("regions", "Cities & Regions", LOCATION_SHEET),
    sheets("districts", "Districts & Streets", LOCATION_SHEET),
    sheets("buildings", "Buildings & Rooms", LOCATION_SHEET),
    sheets("wild", "Wild & Hidden Places", LOCATION_SHEET)
  ]
};

/* ---- 08 Reference Images ---- */
const IMAGE_SHEET = {
  label: "a picture", picture: "one", summary: ["caption", "belongs"],
  blocks: [block(null, [
    t("caption", "Caption", "", { cols: 3 }),
    ref("belongs", "Belongs to", ["characters", "locations", "systems", "factions"], "Pick a sheet this picture is for.", { cols: 3 }),
    t("source", "Source / credit", "Optional. Kept out of the compiled bible unless you choose to include it.", { cols: 3 }),
    p("notes", "Notes", "What to take from the picture and what to ignore.", { rows: 2 })
  ])]
};
const IMAGES = {
  id: "images", title: "Reference Images", level: "advanced", shared: true, addGroup: "Add a board",
  guide: "Pictures you write from: faces, places, clothes, objects, mood. Pin anything here and tag it to the sheet it belongs to. Pictures are kept on this device and in your backup file, not in a backup code.",
  groups: [
    sheets("faces", "Faces", IMAGE_SHEET, { view: "board" }),
    sheets("places", "Places", IMAGE_SHEET, { view: "board" }),
    sheets("costume", "Costume & Gear", IMAGE_SHEET, { view: "board" }),
    sheets("mood", "Mood & Palette", IMAGE_SHEET, { view: "board" })
  ]
};

/* ---- 09 Timeline ---- */
const EVENT_SHEET = {
  label: "an event", summary: ["when", "what", "chapter"],
  blocks: [block(null, [
    t("when", "When", "Day, date, year, or era. Use the same style all the way down so the order holds.", { cols: 3 }),
    t("what", "What happens", "", { cols: 3 }),
    ref("where", "Where", ["locations"], "Links to a Locations sheet.", { cols: 3 }),
    ref("who", "Who is there", ["characters"], "", { cols: 3 }),
    t("chapter", "Chapter or beat", "Links to Structure & Plot.", { cols: 3 }),
    sel("era", "This row is", ["An event", "An era or part heading"], "A heading breaks the line into parts."),
    p("changes", "What it changes", "Why this event is on the timeline at all.", { rows: 2 })
  ])]
};
const TIMELINE = {
  id: "timeline", title: "Timeline", level: "basic", shared: true, addGroup: "Add a track",
  guide: "Everything in order: what happened before the book, and what happens during it. Two clocks: the world's (years, eras) and the book's (days, chapters). Each event is one line; open it to say more.",
  groups: [
    sheets("before", "Before the Book", EVENT_SHEET, { view: "timeline", sets: false }),
    sheets("during", "During the Book", EVENT_SHEET, { view: "timeline", sets: false, bookOnly: true }),
    sheets("after", "After (for the series)", EVENT_SHEET, { view: "timeline", sets: false })
  ]
};

/* ---- 10 Structure & Plot ---- */
const STRUCTURE = {
  id: "structure", title: "Structure & Plot", level: "basic", shared: false, addGroup: "Add a thread",
  guide: "The shape of the book. Pick a structure (or none), then lay chapters into it. Each chapter is a row: what happens, whose eyes, where, and what it is for.",
  groups: [
    form("shape", "Shape", [
      block(null, [
        sel("shape", "Structure", ["My own parts", "Three acts", "Four acts", "Save the Cat", "Hero's journey", "Seven-point", "Kishōtenketsu"], "Pick one so the chapters have somewhere to go.", ),
        li("parts", "The parts, in order", "One per line: \"Act I · Setup\". Chapters are laid into these.", { table: "structures" }),
        p("turns", "The turns that cannot move", "Inciting incident, midpoint, the dark moment, the climax: name each in one line.", { rows: 4 }),
        p("endnote", "How it ends, and what it costs", "", { rows: 3 })
      ])
    ]),
    sheets("chapters", "Chapters", {
      label: "a chapter", summary: ["title", "pov"],
      blocks: [block(null, [
        t("title", "Number and title", "", { cols: 3 }),
        ref("pov", "Whose eyes", ["characters"], "Point-of-view character.", { cols: 3 }),
        t("part", "Part", "Which part of the shape this sits in; copy it from the Shape list.", { cols: 3 }),
        t("where", "Where and when", "Links to Locations and Timeline."),
        p("happens", "What happens", "", { rows: 4 }),
        p("purpose", "What it is for", "Why this chapter exists. If you can't say, it may not need to.", { rows: 3 }),
        t("threads", "Threads it carries", "Pick from Threads.", { cols: 2 }),
        t("plants", "Reveals or plants", "Links to Secrets & Reveals.", { cols: 2 })
      ])]
    }, { view: "outline", sets: false, guide: "One row per chapter. The outline at the top is drawn from the Part field." }),
    sheets("threads", "Threads", {
      label: "a thread", summary: ["name", "short"],
      blocks: [block(null, [
        t("name", "Thread"),
        t("short", "In one line"),
        t("starts", "Where it starts", "", { cols: 3 }),
        t("turns", "Where it turns", "", { cols: 3 }),
        t("ends", "Where it ends", "", { cols: 3 }),
        p("notes", "Notes", "", { rows: 3 })
      ])]
    }, { sets: false }),
    sheets("loose", "Loose Ends", {
      label: "a loose end", summary: ["what", "planted"],
      blocks: [block(null, [
        t("what", "What was planted"),
        t("planted", "Where it was planted", "", { cols: 2 }),
        t("paid", "Where it is paid off", "Blank until you know.", { cols: 2 })
      ])]
    }, { sets: false, guide: "Things set up but not yet paid off. A loose end with nothing in \"paid off\" is a promise you still owe." })
  ]
};

/* ---- 11 Secrets & Reveals ---- */
const SECRET_SHEET = {
  label: "a secret", summary: ["secret", "reveal"],
  blocks: [block(null, [
    t("secret", "The secret", "", { cols: 3 }),
    p("truth", "The truth behind it", "", { rows: 2, cols: 3 }),
    sel("scope", "Scope", ["This book", "World (carries across the series)"], "", ),
    ref("knows", "Who knows at the start", ["characters"], "", { cols: 3 }),
    t("reveal", "Who finds out, and when", "Chapter links to Structure & Plot.", { cols: 3 }),
    t("never", "Who never finds out", "", { cols: 3 }),
    p("clues", "Clues planted before the reveal", "Each one a fair chance for the reader.", { rows: 3 }),
    p("changes", "What the reveal changes", "", { rows: 3 }),
    t("guard", "Must not be known before", "A guard line: anything that would give it away earlier is a mistake.")
  ])]
};
const SECRETS = {
  id: "secrets", title: "Secrets & Reveals", level: "advanced", shared: true, addGroup: "Add a group",
  guide: "What is true that the reader, or the characters, don't know yet, and when they find out. This is the page you check before every scene so no one knows a thing too early.",
  groups: [
    sheets("secrets", "Secrets", SECRET_SHEET),
    sheets("twists", "Twists", SECRET_SHEET),
    sheets("herrings", "Red Herrings", SECRET_SHEET, { guide: "The same sheet. A red herring's truth is \"nothing\"; what matters is where the reader is led and where they are set straight." })
  ]
};

/* ---- 12 Style Guide ---- */
const STYLE = {
  id: "style", title: "Style Guide", level: "basic", shared: true, addGroup: "Add a group",
  guide: "The rules you write by, so the book sounds like one person wrote it. Fill what you know now; add to it as you notice yourself deciding things. This is also what an editor reads first.",
  groups: [
    form("voice", "Voice & Tense", [
      block("Point of view", [
        p("pov", "Point of view and tense", "Who tells it, how close, past or present, and when the eyes change.", { rows: 4 }),
        p("never", "What the narrator never does", "", { rows: 3 })
      ], [
        sel("person", "Person", ["First", "Third, close", "Third, omniscient", "Second", "Mixed"], "", ),
        sel("tense", "Tense", ["Past", "Present"], "Pick one and stay."),
        t("eyes", "Whose eyes, and when they change", "Links to Characters."),
        p("distance", "Narrative distance", "How much the narrator knows and says that the character doesn't.", { rows: 2 }),
        p("never", "What the narrator never does", "", { rows: 2 })
      ]),
      block("Sound of the prose", [
        p("sound", "How the prose sounds", "Sentence length, register, what is allowed on the page.", { rows: 4 }),
        p("sample", "Sample paragraph that sounds right", "Your own, or the one you keep coming back to.", { rows: 5 }),
        p("near", "Writers or books the sound is near", "Not to copy; to point at.", { rows: 2 })
      ], [
        t("rhythm", "Sentence length and rhythm", "", { cols: 3 }),
        t("register", "Register", "Formal · plain · lyrical · hard-boiled.", { cols: 3 }),
        t("swearing", "Swearing and violence on the page", "", { cols: 3 }),
        p("sample", "Sample paragraph that sounds right", "Your own, or the one you keep coming back to.", { rows: 5 }),
        p("near", "Writers or books the sound is near", "Not to copy; to point at.", { rows: 2 })
      ])
    ]),
    form("dialogue", "Dialogue", [
      block(null, [
        p("talk", "How people talk here", "", { rows: 4 }),
        p("tags", "Tags and beats", "\"Said\" only? Beats over adverbs?", { rows: 3 }),
        p("dialect", "Dialect and accent on the page", "How much is spelled, how much is rhythm.", { rows: 3 })
      ])
    ]),
    form("conventions", "Conventions", [
      block(null, [
        sel("spelling", "Spelling", ["US", "UK", "Canadian", "Australian"], "", ),
        t("numbers", "Numbers", "Written out to a hundred? Figures for dates?"),
        t("italics", "Italics are for", "Thoughts, foreign words, ship names, emphasis."),
        t("heads", "Chapter headings", "Numbers, titles, both; where the POV name goes."),
        t("breaks", "Scene-break mark", "A blank line, three asterisks, an ornament."),
        p("caps", "Capitalization of in-world terms", "Which titles, peoples and things take a capital.", { rows: 3 })
      ])
    ]),
    sheets("words", "Words We Use", {
      label: "a word", summary: ["use", "not"],
      blocks: [block(null, [
        t("use", "We say", "", { cols: 3 }),
        t("not", "Not", "", { cols: 3 }),
        t("why", "Because", "", { cols: 3 })
      ])]
    }, { view: "table", sets: false, guide: "Two columns: the word we use, the word we don't. \"Marsh, not swamp.\"" })
  ]
};

/* ---- 13 Glossary & Naming ---- */
const GLOSSARY = {
  id: "glossary", title: "Glossary & Naming", level: "basic", shared: true, addGroup: "Add a group",
  guide: "Every invented or special word, spelled and used one way. The glossary is the list; Naming is the rules you used to make the names, so the next one fits.",
  groups: [
    sheets("terms", "Glossary", {
      label: "a term", summary: ["term", "kind", "means", "from"],
      blocks: [block(null, [
        t("term", "Term", "Exactly as it appears on the page.", { cols: 3 }),
        sel("kind", "Kind", ["Word", "Phrase", "Name", "Title", "Place", "Thing", "Creature"], "", ),
        t("spelled", "Also spelled / never spelled", "", { cols: 3 }),
        p("means", "What it means", "In the book's own terms.", { rows: 2 }),
        p("from", "Where it comes from", "Etymology or in-world origin; the page it lives on.", { rows: 2 }),
        t("first", "First use in the book", "Where a reader meets it.")
      ])]
    }, { view: "table", sets: false, pull: ["characters", "locations", "systems", "factions"] }),
    sheets("naming", "Naming Rules", {
      label: "a naming rule", summary: ["for", "sounds"],
      blocks: [block(null, [
        t("for", "Names for", "A people, a place-type, a house: \"Witch houses\", \"Marsh villages\"."),
        p("sounds", "Sounds and letters used", "And the ones never used.", { rows: 2 }),
        p("built", "How a name is built", "First + house; place + trade; a saint's name and a number.", { rows: 2 }),
        li("examples", "Examples", "One per line."),
        li("offlimits", "Off limits", "Too close to a real one, or to another character.")
      ])]
    }, { sets: false }),
    sheets("say", "Pronunciation", {
      label: "a word", summary: ["term", "said"],
      blocks: [block(null, [
        t("term", "Term", "", { cols: 2 }),
        t("said", "How it's said", "Rhymes with, or syllables with the stress marked.", { cols: 2 })
      ])]
    }, { view: "table", sets: false })
  ]
};

/* ---- 14 In-World Documents ---- */
const DOC_SHEET = {
  label: "a document", summary: ["title", "kind", "by"],
  blocks: [block(null, [
    t("title", "Title or what the characters call it", "", { cols: 3 }),
    sel("kind", "Kind", ["Letter", "Note", "Law", "Oath", "Song", "Poem", "Saying", "Prophecy", "News", "Diary", "Sign", "Map legend", "Other"], "", ),
    t("by", "Written by, and when", "Links to Characters and Timeline.", { cols: 3 }),
    t("has", "Who has it now", "", { cols: 3 }),
    t("read", "Who reads it in the book, and when", "Links to Structure & Plot.", { cols: 3 }),
    t("form", "Physical form", "Paper, carved, sung, spoken only.", { cols: 3 }),
    p("text", "The text itself", "In the writer's own voice, in full. This is what gets quoted.", { rows: 8 }),
    p("reveals", "What it reveals or hides", "Links to Secrets & Reveals.", { rows: 2 }),
    p("voice", "Notes on voice", "", { rows: 2 })
  ])]
};
const DOCS = {
  id: "docs", title: "In-World Documents", level: "advanced", shared: true, addGroup: "Add a group",
  guide: "Things that exist inside the story as text: letters, laws, songs, news clippings, diary pages, prophecies, signs. Write them here in full, in the voice of whoever wrote them, so when a chapter quotes one it already exists.",
  groups: [
    sheets("letters", "Letters & Messages", DOC_SHEET),
    sheets("laws", "Laws, Oaths & Decrees", DOC_SHEET),
    sheets("songs", "Songs, Verse & Sayings", DOC_SHEET),
    sheets("records", "Records & Clippings", DOC_SHEET)
  ]
};

/* ---- 15 Research & Sources ---- */
const RESEARCH = {
  id: "research", title: "Research & Sources", level: "advanced", shared: true, addGroup: "Add a group",
  guide: "What you looked up so you don't look it up twice, and where it came from so you can check it again. Facts about the real world go here; facts about your world go on their own pages.",
  groups: [
    sheets("facts", "Facts & Findings", {
      label: "a finding", summary: ["fact", "used"],
      blocks: [block(null, [
        t("fact", "The fact, in one line"),
        t("used", "Where it's used in the book", "Links to Structure & Plot, or any page."),
        p("detail", "Detail and nuance", "What you'd need to get the scene right.", { rows: 3 }),
        p("bent", "Where you bent it", "Honest note of what you changed and why.", { rows: 2 }),
        t("source", "Source", "Book, page, site, person. Enough to find it again.", { cols: 3 }),
        t("link", "Link or file", "Optional.", { cols: 3 }),
        sel("sure", "How sure you are", ["Sure", "Mostly", "Guessing", "Need to check"], "")
      ])]
    }),
    sheets("sources", "Sources", {
      label: "a source", summary: ["title", "author"],
      blocks: [block(null, [
        t("title", "Title", "", { cols: 2 }),
        t("author", "Author or maker", "", { cols: 2 }),
        t("where", "Where to find it", "Library, URL, your shelf."),
        p("good", "What it was good for", "", { rows: 2 })
      ])]
    }, { sets: false }),
    sheets("experts", "Experts & Interviews", {
      label: "an expert", summary: ["name", "knows"],
      blocks: [block(null, [
        t("name", "Who", "", { cols: 2 }),
        t("knows", "What they know", "", { cols: 2 }),
        t("reach", "How to reach them", "Kept out of the compiled bible."),
        p("said", "What they said", "", { rows: 4 })
      ])]
    }, { sets: false }),
    sheets("todo", "Still to Find Out", {
      label: "a question", summary: ["q"],
      blocks: [block(null, [
        t("q", "Question"),
        t("why", "Why it matters", "Which scene is waiting on it.")
      ])]
    }, { sets: false, guide: "The one list in the bible that is meant to empty." })
  ]
};

/* ---- 16 Series & Future ---- */
const SERIES = {
  id: "series", title: "Series & Future", level: "advanced", shared: true, addGroup: "Add a group",
  guide: "Where this book sits in the larger story, and what you are promising the reader for later. If this is a single book, say so here and move on; the page is short on purpose.",
  groups: [
    form("theseries", "The Series", [
      block(null, [
        t("title", "Series title", "", { cols: 3 }),
        t("count", "How many books, and how sure", "One · a trilogy · open-ended · \"as many as sell\".", { cols: 3 }),
        t("thisbook", "This book is", "Book 1 of 3.", { cols: 3 }),
        p("question", "The series question", "The one question the whole series answers; each book answers a piece.", { rows: 2 }),
        p("anywhere", "How a reader can start anywhere", "Or: they can't, and that's a choice.", { rows: 2 })
      ])
    ]),
    sheets("books", "Books", {
      label: "a book", summary: ["title", "line"],
      blocks: [block(null, [
        t("title", "Title", "", { cols: 2 }),
        t("order", "Book number", "", { cols: 2 }),
        t("line", "In one line"),
        p("notes", "Notes", "Rough is fine.", { rows: 3 })
      ])]
    }, { sets: false, guide: "One row per book, including the ones not written. A title and a sentence each." }),
    form("promises", "Promises & Seeds", [
      block(null, [
        p("promised", "Promised in this book, paid in a later one", "Links to Secrets & Reveals, scope: World.", { rows: 3 }),
        p("planted", "Planted quietly for later", "Things a sharp reader will find on a reread.", { rows: 3 }),
        p("true", "Must stay true across the series", "The rules you can't break in book 3 without rewriting book 1.", { rows: 3 }),
        p("doors", "Doors left open on purpose", "", { rows: 2 })
      ])
    ]),
    sheets("ideas", "Ideas Parking Lot", {
      label: "an idea", summary: ["idea"],
      blocks: [block(null, [
        t("idea", "Idea"),
        t("maybe", "Might belong in", "A later book, another series, nowhere yet.")
      ])]
    }, { sets: false, guide: "Things that don't fit this book but shouldn't be lost." })
  ]
};

const NOVEL_CATEGORIES = [
  OVERVIEW, WORLD, SYSTEMS, FACTIONS, CHARACTERS, RELATIONSHIPS, LOCATIONS, IMAGES,
  TIMELINE, STRUCTURE, SECRETS, STYLE, GLOSSARY, DOCS, RESEARCH, SERIES
];

/* ============================================================
   SCREEN: feature film, television series, short film
   The novel's list, cloned and changed where the screen differs.
   clone() copies plain data; patch functions edit the copy.
   ============================================================ */
const clone = (o) => JSON.parse(JSON.stringify(o));
const findGroup = (cat, id) => cat.groups.find(g => g.id === id);
const allFields = (bl) => (bl.fields || []).concat(bl.guided || []);
function setField(cat, groupId, fieldId, changes) {
  const g = findGroup(cat, groupId); const blocks = g.kind === "form" ? g.blocks : g.sheet.blocks;
  for (const bl of blocks) for (const f of allFields(bl)) if (f.id === fieldId) Object.assign(f, changes);
}
function addFields(cat, groupId, blockTitle, fields, guidedToo) {
  const g = findGroup(cat, groupId); const blocks = g.kind === "form" ? g.blocks : g.sheet.blocks;
  const bl = blocks.find(b => b.title === blockTitle) || blocks[0];
  bl.fields.push(...fields); if (guidedToo && bl.guided) bl.guided.push(...clone(fields));
}

const STORYBOARD_SHEET = {
  label: "a frame", picture: "one", summary: ["scene", "frame"],
  blocks: [block(null, [
    ref("scene", "Scene", ["structure"], "Which scene this frame belongs to.", { cols: 3 }),
    t("frame", "Frame number", "", { cols: 3 }),
    t("shot", "Shot", "Wide, medium, close; pan, push in, static.", { cols: 3 }),
    p("notes", "Notes", "What happens in the frame; what the camera does next.", { rows: 2 })
  ])]
};
const SCENE_SHEET = {
  label: "a scene", summary: ["slug", "pov"],
  blocks: [block(null, [
    t("slug", "Slugline", "INT. PILOT HOUSE – NIGHT", { cols: 2 }),
    t("part", "Part", "Sequence (feature) or episode (series) this scene sits in; copy it from the list above.", { cols: 2 }),
    ref("pov", "Who is in it", ["characters"], "", { cols: 2 }),
    t("pages", "Pages", "Rough length, in pages.", { cols: 2 }),
    p("happens", "What happens", "", { rows: 3 }),
    p("purpose", "What it is for", "Why this scene exists. If you can't say, cut it.", { rows: 3 }),
    t("in", "In late", "The last possible moment to enter.", { cols: 2 }),
    t("out", "Out early", "The first possible moment to leave.", { cols: 2 }),
    t("threads", "Threads it carries", "Pick from Threads.", { cols: 2 }),
    t("plants", "Reveals or plants", "Links to Secrets & Reveals.", { cols: 2 }),
    t("boards", "Storyboarded", "Frames under Reference Images › Storyboards.")
  ])]
};
const EPISODE_SHEET = {
  label: "an episode", summary: ["title", "pages"],
  blocks: [block(null, [
    t("title", "Number and title", "101 · Pilot · \"Low Water\"", { cols: 3 }),
    t("logline", "Logline", "One sentence; what the episode is about on its own.", { cols: 3 }),
    t("part", "Part of the season", "Copy it from the Season Arc list.", { cols: 3 }),
    p("a", "A story", "The main plot of the episode.", { rows: 2, cols: 3 }),
    p("b", "B story", "", { rows: 2, cols: 3 }),
    p("c", "C story / runner", "", { rows: 2, cols: 3 }),
    p("cold", "Cold open", "What plays before the titles.", { rows: 2 }),
    p("acts", "Act breaks", "The out of each act; the moment that holds the viewer through the break.", { rows: 2 }),
    p("tag", "Tag / button", "The last beat after the final act.", { rows: 2 }),
    p("changes", "What changes for the season", "Why this episode is in the season at all.", { rows: 2 }),
    t("threads", "Threads it carries", "Pick from Threads.", { cols: 3 }),
    t("plants", "Reveals or plants", "Links to Secrets & Reveals.", { cols: 3 }),
    t("pages", "Target pages", "From the format.", { cols: 3 })
  ])]
};
const VERTICAL_EPISODE_SHEET = {
  label: "an episode", summary: ["title", "runtime"],
  blocks: [block(null, [
    t("title", "Number and title", "Ep 12 · The ring", { cols: 3 }),
    t("part", "Part of the series", "Copy it from the Format & Hooks list.", { cols: 3 }),
    t("runtime", "Runtime", "In seconds.", { cols: 3 }),
    t("hook", "The hook (first 3 seconds)", "The image or line the episode opens on. The viewer decides here."),
    p("beats", "Beats, in order", "One line per beat. An episode has room for three or four.", { rows: 5 }),
    p("turn", "The turn", "What changes in this episode.", { rows: 2, cols: 2 }),
    p("cliff", "The cliffhanger (last 3 seconds)", "What makes them tap the next one.", { rows: 2, cols: 2 }),
    sel("paywall", "This episode is", ["Free", "The paywall episode", "Paid"], "The paywall episode needs the biggest hook of the run."),
    ref("who", "Who is in it", ["characters"], "Two or three faces; vertical has no room for a crowd.", { cols: 2 }),
    t("where", "Where", "Few locations, reused.", { cols: 2 }),
    t("threads", "Threads it carries", "Pick from Threads.", { cols: 2 }),
    t("plants", "Reveals or plants", "Links to Secrets & Reveals.", { cols: 2 })
  ])]
};
function pitchCategory(kind) {
  const tv = kind === "tv" || kind === "vertical", short = kind === "short", vert = kind === "vertical";
  return {
    id: "pitch", title: "Pitch Materials", level: "advanced", shared: false, addGroup: "Add a group",
    guide: "The bible as a sales document. Everything a producer, agent or contest reader asks for, in the order they ask for it. Fill the logline first; the rest grows from it.",
    groups: [
      form("pitch", "The Pitch", [
        block("The pitch", [
          t("logline", "Logline", "One sentence. Who, wants what, against what, with what at stake."),
          p("elevator", "Elevator pitch (30 seconds)", "What you say when someone asks what it's about.", { rows: 4 }),
          p("hook", "The hook", "The one image or idea that makes a stranger lean in.", { rows: 4 }),
          t("format", "Format", vert ? "Vertical · 80 episodes · 90 seconds each" : tv ? "Hour drama · 10 episodes · ongoing" : short ? "Runtime and format" : "Feature · runtime · live action or animated", { cols: 3 }),
          t("tone", "Genre and tone", "\"Comp A meets Comp B\" is fine here.", { cols: 3 }),
          vert ? t("trope", "Trope and promise", "Billionaire, revenge, second chance: the shelf the viewer picks from.", { cols: 3 }) : tv ? t("engine", "Series engine", "What generates an episode, week after week.", { cols: 3 }) : t("scale", "Budget range and scale", "Contained, mid, large; what the money is for.", { cols: 3 })
        ]),
        block(tv ? "Season one, in a paragraph" : "The story, in a page", [
          p("arc", tv ? "Season arc" : "Synopsis", tv ? "Beginning, middle and end of the first season; where season two could go." : "Beginning, middle and end, ending included. Nobody buys a script from a tease.", { rows: short ? 4 : 8 })
        ]),
        block("The characters, for a reader who has twenty seconds each", [
          p("lead", "Lead", "Name in caps, age, two sentences.", { rows: 3 }),
          p("others", "The others", "", { rows: 3 })
        ])
      ]),
      form("onepager", "One-Pager", [block(null, [
        t("title", "Title line", "Title · format · genre · writer"),
        p("page", "The page", "As it would be handed over: logline, three paragraphs of synopsis, the ask. Write it here in full.", { rows: 14 }),
        t("ask", "The ask", "What you want from the reader: a read, a meeting, a producer, a budget.")
      ])]),
      sheets("comps", "Comparables", {
        label: "a comparable", summary: ["title", "why"],
        blocks: [block(null, [
          t("title", "Title and year", "", { cols: 2 }), t("why", "Why it's a comp", "Tone, audience, structure, world.", { cols: 2 }),
          p("differs", "What yours does differently", "", { rows: 2 }), t("performed", "How it performed", "Box office, ratings, awards, afterlife.")
        ])]
      }, { sets: false }),
      form("why", "Why Now, Why You", [block(null, [
        p("now", "Why now", "The cultural moment; what the audience is already feeling that this speaks to.", { rows: 4 }),
        p("you", "Why you", "Your connection to the material. Short, true, not a résumé.", { rows: 4 })
      ])]),
      sheets("room", "The Room", {
        label: "a question", summary: ["q", "a"],
        blocks: [block(null, [t("q", "Question you'll be asked", "", { cols: 2 }), t("a", "Your answer, in one line", "", { cols: 2 }), p("more", "If they push", "", { rows: 2 })])]
      }, { sets: false, guide: vert ? "Platform plan belongs here: which apps, which paywall episode, how many episodes are shot before the first goes up." : short ? "Festival strategy belongs here too: which festivals, which deadlines, which cut." : "Budget range, who's attached, what season two is, what the ending means: have the answers before the room asks." })
    ]
  };
}

function screenCategories(kind) {
  const vert = kind === "vertical", tv = kind === "tv" || vert, short = kind === "short";
  const cats = clone(NOVEL_CATEGORIES);
  const C = Object.fromEntries(cats.map(c => [c.id, c]));

  /* Overview */
  C.overview.guide = "The shortest true description of the script. Everything else in the bible should agree with this page.";
  setField(C.overview, "premise", "logline", { hint: "One sentence: who wants what, and what stands in the way. On screen this line does most of the selling." });
  addFields(C.overview, "premise", null, [p("pitch", "The two-minute pitch", "The version you say out loud.", { rows: 4 })]);
  setField(C.overview, "genre", "length", { label: "Format and length", hint: vert ? "Episodes × seconds: \"80 × 90s\"." : "Feature at 90–120 pages, hour drama, half-hour, limited series, short.", table: vert ? "verticalFormats" : "pageCounts" });
  if (vert) addFields(C.overview, "genre", null, [t("trope", "Trope and promise", "Billionaire, revenge, secret identity, second chance. The audience chooses by it; name it plainly.")]);
  setField(C.overview, "genre", "comps", { label: "Films or shows it sits beside" });
  if (tv) addFields(C.overview, "themes", null, [p("seriesq", "The series question", "The question the whole show keeps asking; each episode answers a piece.", { rows: 2 })]);
  setField(C.overview, "tone", "notdo", { label: "What this script will never do" });
  setField(C.overview, "seriesnote", "standalone", { options: vert ? ["One complete vertical series", "First of several", "An anthology"] : tv ? ["A limited series", "An ongoing series", "An anthology"] : ["A single film", "First of a franchise", "Part of a franchise already begun"] });
  setField(C.overview, "seriesnote", "setup", { label: tv ? "What season one must set up" : "What this film must set up" });
  setField(C.overview, "seriesnote", "notreveal", { label: tv ? "What season one must not reveal" : "What this film must not reveal" });

  /* Characters: the face you write for, and where they appear */
  addFields(C.characters, "protagonists", "Who", [t("actor", "Actor or type", "The face you're writing for, or the kind of actor.", { cols: 3 })], false);
  addFields(C.characters, "protagonists", "Story", [t("appears", tv ? "Episodes they appear in" : "Scenes they appear in", "", { cols: 2 })], false);
  for (const g of C.characters.groups) g.sheet = C.characters.groups[0].sheet;
  C.characters.guide = "One sheet per named character. On screen a character is what they do and say; appearance matters less than voice and the actor you hear.";

  /* Locations: how a script and a budget think about a place */
  addFields(C.locations, "regions", "Where", [t("intext", "INT / EXT and time of day", "INT. · EXT. · DAY · NIGHT, as the slugline will say it.", { cols: 3 }), t("set", "Standing set or location shoot", "Built once and reused, or found and dressed.", { cols: 3 })], false);
  for (const g of C.locations.groups) g.sheet = C.locations.groups[0].sheet;
  if (vert) C.locations.guide = "Vertical is shot close and fast: a few places, reused. One sheet per place; note which episodes return to it.";

  /* Reference images: storyboards and shot references */
  findGroup(C.images, "places").title = "Location Scouts";
  C.images.groups.push(sheets("boards", "Storyboards", STORYBOARD_SHEET, { view: "board", guide: "One frame per picture, tagged to its scene. Upload a whole board as one picture if that is how you draw." }));
  C.images.groups.push(sheets("shots", "Shot References", {
    label: "a shot reference", picture: "one", summary: ["caption", "from"],
    blocks: [block(null, [t("caption", "What to take from it", "Framing, light, movement, color.", { cols: 2 }), t("from", "From", "Film, episode, photographer.", { cols: 2 }), ref("scene", "For scene", ["structure"], "Optional."), p("notes", "Notes", "", { rows: 2 })])]
  }, { view: "board" }));

  /* Timeline */
  findGroup(C.timeline, "during").title = vert ? "During the Series" : tv ? "During the Season" : "During the Film";
  findGroup(C.timeline, "after").title = tv ? "After (for later seasons)" : "After (for sequels)";
  setField(C.timeline, "before", "chapter", { label: tv ? "Episode or scene" : "Scene or sequence" });
  for (const g of C.timeline.groups) g.sheet = C.timeline.groups[0].sheet;

  /* Structure */
  const S = C.structure;
  if (vert) {
    S.guide = "A vertical series is one story told in a hundred cliffhangers. Set the format and the paywall episode, then lay episodes into the parts. Each episode is a row: its hook, its beats, its turn, its cliffhanger.";
    S.addGroup = "Add a thread";
    S.groups = [
      form("shape", "Format & Hooks", [block(null, [
        t("platform", "Platform", "ReelShort, DramaBox, ShortMax, your own.", { cols: 3 }),
        t("count", "Episodes", "", { cols: 3 }),
        t("runtime", "Runtime each", "Seconds.", { cols: 3, table: "verticalFormats" }),
        t("paywall", "Paywall episode", "Where the app starts charging. The biggest hook of the run goes here.", { cols: 2 }),
        t("total", "Total runtime", "Episodes × seconds, in minutes.", { cols: 2 }),
        li("parts", "The series in parts", "One per line: \"Episodes 1–10 · The setup\". Episodes are laid into these."),
        p("turns", "The turns that cannot move", "The first reveal, the paywall hook, the midpoint betrayal, the ending: name each with its episode number.", { rows: 3 }),
        p("endnote", "How it ends", "Vertical audiences expect the promise kept. Say how.", { rows: 2 })
      ])]),
      sheets("chapters", "Episodes", VERTICAL_EPISODE_SHEET, { view: "outline", sets: false, guide: "One row per episode. The outline at the top is drawn from the Part field." }),
      findGroup(S, "threads"), findGroup(S, "loose")
    ];
  } else if (tv) {
    S.guide = "The shape of the season. Pick a format, then lay episodes into the season arc. Each episode is a row: its logline, the A, B and C stories, and where the act breaks fall. Scenes live inside an episode.";
    S.addGroup = "Add a thread";
    S.groups = [
      form("shape", "Format & Season Arc", [block(null, [
        sel("format", "Format", ["Hour drama", "Half-hour comedy", "Limited series", "Anthology", "Half-hour drama"], "", ),
        t("count", "Episodes in the season", "", { cols: 2 }),
        sel("acts", "Episode shape", ["Teaser + 4 acts", "Teaser + 5 acts + tag", "Three acts, no breaks", "Cold open + 2 acts + tag", "Serialized chapter", "Anthology"], ""),
        li("parts", "The season in parts", "One per line: \"Episodes 1–4 · The arrival\". Episodes are laid into these.", { table: "tvFormats" }),
        p("turns", "The turns that cannot move", "Premiere, midseason, finale: name each in one line.", { rows: 3 }),
        p("endnote", "How the season ends, and what it costs", "", { rows: 3 })
      ])]),
      sheets("chapters", "Episodes", EPISODE_SHEET, { view: "outline", sets: false, guide: "One row per episode. The outline at the top is drawn from the Part field." }),
      sheets("scenes", "Scenes", SCENE_SHEET, { view: "outline", sets: false, guide: "One row per scene. Put the episode number in Part and scenes sort under it." }),
      findGroup(S, "threads"), findGroup(S, "loose")
    ];
  } else {
    S.guide = short ? "The shape of the short. A short has room for one turn; pick it, then lay scenes into the parts." : "The shape of the film. Pick a structure, name the sequences, then lay scenes into them. Each scene is a row: slugline, who, what happens, what it is for.";
    setField(S, "shape", "parts", { label: short ? "The parts, in order" : "Acts and sequences, in order", hint: short ? "One per line: \"Setup\", \"The turn\", \"After\"." : "One per line: \"Act I · Seq 1 · The ordinary morning\". Scenes are laid into these." });
    setField(S, "shape", "turns", { hint: "Inciting incident, lock-in, midpoint, low point, climax: name each in one line, with its page." });
    S.groups = [findGroup(S, "shape"), sheets("scenes", "Scenes", SCENE_SHEET, { view: "outline", sets: false, guide: "One row per scene. The outline at the top is drawn from the Part field." }), findGroup(S, "threads"), findGroup(S, "loose")];
    if (short) S.groups = S.groups.filter(g => g.id !== "loose");
  }

  /* Style guide: how it looks and cuts */
  const V = findGroup(C.style, "voice"); V.title = "Tone & Visual Language";
  V.blocks = [
    block("Tone", [
      p("tone", "Tone, in a paragraph", "How it feels to watch: pace, warmth, dread, humor.", { rows: 3 }),
      p("never", "What this script never does", "No voice-over; no flashbacks; no one explains the rules.", { rows: 2 })
    ]),
    block("Visual language", [
      p("look", "How it looks", "Light, color, lens, how close the camera gets.", { rows: 3 }),
      p("cuts", "How it cuts and moves", "Long takes or quick cuts; handheld or locked off; how scenes end.", { rows: 3 }),
      p("sound", "Sound and music", "Score or none; what the world sounds like.", { rows: 2 }),
      p("near", "Films or shows the look is near", "Not to copy; to point at.", { rows: 2 })
    ])
  ];
  const Cv = findGroup(C.style, "conventions");
  Cv.blocks = [block(null, [
    t("sluglines", "Sluglines", "INT./EXT., place names as written, CONTINUOUS, LATER."),
    t("vo", "V.O., O.S., pre-lap", "When each is used, and how it's written."),
    t("montage", "Montage and intercut", "How a run of short scenes is laid out."),
    t("dialect", "Dialect and accent on the page", "How much is spelled, how much is a note."),
    t("caps", "What takes capitals", "Sounds, character introductions, props that matter."),
    p("format", "Format notes", "Software, template, anything a reader will notice.", { rows: 2 })
  ])];

  /* In-world documents: what the camera reads */
  C.docs.groups.push(sheets("onscreen", "On-screen Text", {
    label: "an on-screen text", summary: ["title", "kind"],
    blocks: [block(null, [t("title", "What it is", "", { cols: 2 }), sel("kind", "Kind", ["Sign", "Text message", "News chyron", "Letter on screen", "Title card", "Screen / monitor", "Other"], ""), ref("scene", "Scene", ["structure"], ""), p("text", "The text itself", "Exactly as the camera reads it.", { rows: 4 })])]
  }));

  /* Series & Future */
  const SF = C.series;
  if (tv) {
    SF.guide = vert ? "Where this series sits among the ones you'll make, and what you are promising the viewer for later." : "Where this season sits in the show, and what you are promising the viewer for later.";
    findGroup(SF, "theseries").blocks[0].fields = [
      t("title", "Series title", "", { cols: 3 }), t("count", "Seasons planned, and how sure", "", { cols: 3 }), t("thisbook", "This bible covers", "Season 1.", { cols: 3 }),
      p("question", "The series question", "", { rows: 2 }), p("engine", "The series engine", "What generates an episode, week after week, for as long as the show runs.", { rows: 2 }),
      p("anywhere", "How a viewer can start anywhere", "Or: they can't, and that's a choice.", { rows: 2 })
    ];
    const B = findGroup(SF, "books"); B.title = "Seasons"; B.sheet.label = "a season"; B.guide = "One row per season, including the ones not written. A title and a sentence each.";
    setField(SF, "books", "order", { label: "Season number" });
    setField(SF, "promises", "promised", { label: "Promised this season, paid in a later one" });
    setField(SF, "promises", "true", { label: "Must stay true across the series", hint: "The rules you can't break in season 3 without rewriting the pilot." });
  } else {
    SF.guide = "Where this film sits in a larger story, if there is one. If it stands alone, say so and move on.";
    findGroup(SF, "theseries").title = "The Franchise";
    setField(SF, "theseries", "title", { label: "Franchise or series title" });
    setField(SF, "theseries", "count", { label: "How many films, and how sure" });
    setField(SF, "theseries", "thisbook", { label: "This film is" });
    const B = findGroup(SF, "books"); B.title = "Films"; B.sheet.label = "a film"; setField(SF, "books", "order", { label: "Film number" });
    setField(SF, "promises", "promised", { label: "Promised in this film, paid in a later one" });
    setField(SF, "promises", "true", { hint: "The rules you can't break in the sequel without rewriting this one." });
  }

  const out = cats.concat([pitchCategory(kind)]);
  return out;
}

/* ============================================================
   COMICS: comic series, graphic novel, webcomic
   ============================================================ */
const PAGE_SHEET = {
  label: "a page", summary: ["page", "kind"],
  blocks: [block(null, [
    t("page", "Page", "4, or 2–3 for a spread.", { cols: 3 }),
    t("part", "Issue or chapter", "Copy it from the list above; pages sort under it.", { cols: 3 }),
    t("kind", "Kind", "Splash · spread · regular · nine-panel · inset.", { cols: 3 }),
    t("turn", "Page turn", "An odd page's last panel is hidden until the turn. Put the surprise there.", { cols: 3 }),
    ref("who", "Who is on the page", ["characters"], "", { cols: 3 }),
    ref("where", "Where", ["locations"], "", { cols: 3 }),
    p("panels", "Panels, in order", "One line per panel: shot, action, dialogue if it matters. The artist and letterer read this.", { rows: 7 }),
    p("purpose", "What this page is for", "If you can't say, cut the page.", { rows: 2 }),
    p("artist", "Notes for the artist", "", { rows: 2 }),
    t("threads", "Threads it carries", "Pick from Threads.", { cols: 2 }),
    t("plants", "Reveals or plants", "Links to Secrets & Reveals.", { cols: 2 })
  ])]
};
const BEAT_SHEET = {
  label: "a beat", summary: ["beat", "scroll"],
  blocks: [block(null, [
    t("beat", "Beat", "What this stretch of the scroll shows.", { cols: 3 }),
    t("part", "Episode", "Copy it from the Episodes list; beats sort under it.", { cols: 3 }),
    t("scroll", "Scroll position", "Top hook · early · middle · the gap before the reveal · episode end.", { cols: 3 }),
    ref("who", "Who is in it", ["characters"], "", { cols: 2 }),
    ref("where", "Where", ["locations"], "", { cols: 2 }),
    p("panels", "Panels, top to bottom", "One line per panel. Note the long gaps: white space is the page turn of the scroll.", { rows: 6 }),
    p("purpose", "What this beat is for", "", { rows: 2 }),
    p("artist", "Notes for the artist", "", { rows: 2 }),
    t("threads", "Threads it carries", "Pick from Threads.", { cols: 2 }),
    t("plants", "Reveals or plants", "Links to Secrets & Reveals.", { cols: 2 })
  ])]
};
const ISSUE_SHEET = (unit) => ({
  label: unit, summary: ["title", "pages"],
  blocks: [block(null, [
    t("title", "Number and title", "", { cols: 3 }),
    t("part", "Arc or part", "Copy it from the list above.", { cols: 3 }),
    t("pages", unit === "an episode" ? "Panels" : "Pages", "", { cols: 3 }),
    t("logline", "In one line", "What this one is about on its own."),
    p("happens", "What happens", "", { rows: 3 }),
    p("purpose", "What it is for", "", { rows: 2, cols: 2 }),
    p("cliff", unit === "an episode" ? "Episode end (the hook for next week)" : "Last page (the cliffhanger)", "", { rows: 2, cols: 2 }),
    t("cover", "Cover idea", "The image that sells it.", { cols: 2 }),
    t("threads", "Threads it carries", "Pick from Threads.", { cols: 2 })
  ])]
});
function comicPitch(kind) {
  const web = kind === "webcomic";
  return {
    id: "pitch", title: "Pitch Materials", level: "advanced", shared: false, addGroup: "Add a group",
    guide: web ? "What a platform or a publisher of webcomics asks for, and the plan for the first three episodes, which decide the follow." : "The pitch packet: what a publisher asks for before they read a page. Logline, synopsis, the team, and the finished pages that prove it.",
    groups: [
      form("pitch", "The Pitch", [
        block("The pitch", [
          t("logline", "Logline", "One sentence. Who, wants what, against what, with what at stake."),
          p("elevator", "Elevator pitch (30 seconds)", "", { rows: 4 }),
          p("hook", "The hook", "The one image or idea that makes a stranger lean in. In comics it is usually literal: an image.", { rows: 4 }),
          t("format", "Format", web ? "Vertical scroll · weekly · 60 episodes" : "Mini-series · 5 issues · 22 pp · full color", { cols: 3 }),
          t("tone", "Genre and tone", "\"Comp A meets Comp B\" is fine here.", { cols: 3 }),
          t("audience", "Audience and rating", "All ages, teen, mature; the shelf or the platform category.", { cols: 3 })
        ]),
        block("The story, in a page", [p("synopsis", "Synopsis", "Beginning, middle and end, ending included.", { rows: 8 })]),
        block("The team", [
          p("team", "Who does what", "Writer, artist, colorist, letterer, editor; or all you. Links and past work.", { rows: 3 }),
          t("sample", "Finished sample pages", web ? "Three complete episodes, ready to post." : "Five to eight finished pages, lettered, from the first issue.")
        ])
      ]),
      form("onepager", "One-Pager", [block(null, [
        t("title", "Title line", "Title · format · genre · team"),
        p("page", "The page", "As it would be handed over: logline, three paragraphs of synopsis, the team, the ask.", { rows: 14 }),
        t("ask", "The ask", "A read, a publisher, a platform feature, a Kickstarter audience.")
      ])]),
      sheets("comps", "Comparables", {
        label: "a comparable", summary: ["title", "why"],
        blocks: [block(null, [
          t("title", "Title and year", "", { cols: 2 }), t("why", "Why it's a comp", "", { cols: 2 }),
          p("differs", "What yours does differently", "", { rows: 2 }), t("performed", "How it performed", "Sales, platform numbers, awards, adaptation.")
        ])]
      }, { sets: false }),
      form("plan", web ? "Platform Plan" : "Publishing Plan", [block(null, web ? [
        t("platform", "Platform", "Webtoon Canvas, Tapas, your own site, all three."),
        t("schedule", "Schedule", "Weekly, twice weekly; the buffer of finished episodes before launch."),
        p("first3", "The first three episodes", "What each must do; they decide the follow.", { rows: 3 }),
        p("money", "How it pays", "Ad revenue, tips, Patreon, print later.", { rows: 2 })
      ] : [
        sel("route", "Route", ["Publisher submission", "Kickstarter", "Self-published print", "Digital first"], ""),
        t("targets", "Publishers or platforms", "Named, with their submission rules."),
        p("print", "Print specs", "Trim, color, paper; what the budget allows.", { rows: 2 }),
        p("money", "The money", "What it costs to make an issue; what it has to earn.", { rows: 2 })
      ])])
    ]
  };
}
function comicCategories(kind) {
  const series = kind === "comic", gn = kind === "graphic", web = kind === "webcomic";
  const cats = clone(NOVEL_CATEGORIES);
  const C = Object.fromEntries(cats.map(c => [c.id, c]));

  /* Overview */
  C.overview.guide = "The shortest true description of the book. In comics it is also the brief the artist works from.";
  setField(C.overview, "genre", "length", { label: "Format and length", hint: series ? "Issues × pages: \"5 × 22\"." : gn ? "Pages, roughly." : "Episodes × panels, and how often.", table: "comicFormats" });
  setField(C.overview, "genre", "comps", { label: "Comics it sits beside" });
  addFields(C.overview, "genre", null, [
    t("art", "Art style, in a line", "Clean line, painted, manga-influenced, cartoon; name the artists it is near."),
    sel("color", "Color", ["Full color", "Limited palette", "Black and white", "Grayscale with spot color"], ""),
    t("team", "Team", "Writer, artist, colorist, letterer; or all you.")
  ]);
  setField(C.overview, "tone", "notdo", { label: "What this comic will never do" });
  setField(C.overview, "seriesnote", "standalone", { options: series ? ["A mini-series", "An ongoing series", "A one-shot"] : gn ? ["A single book", "First of a series", "Part of a series already begun"] : ["One complete run", "An ongoing webcomic", "Seasons"] });

  /* Characters: design */
  const CS = C.characters.groups[0].sheet;
  CS.picture = "two";
  addFields(C.characters, "protagonists", "Appearance", [
    p("design", "Design notes", "Silhouette, signature shapes, what reads at thumbnail size, what never changes.", { rows: 3 }),
    t("palette", "Palette", "Their two or three colors.", { cols: 2 }),
    t("sheets", "Turnaround and expressions", "Pinned under Reference Images › Character Designs.", { cols: 2 })
  ], true);
  for (const g of C.characters.groups) g.sheet = CS;
  C.characters.guide = "One sheet per named character. In comics a character is a silhouette first: fill Design notes even for walk-ons, so the artist can tell them apart.";

  /* Locations */
  addFields(C.locations, "regions", "Layout", [t("establish", "Establishing shot", "The angle that says where we are; pinned under Reference Images.", { cols: 2 }), t("angles", "Recurring angles", "The two or three views you will draw again and again.", { cols: 2 })], false);
  for (const g of C.locations.groups) g.sheet = C.locations.groups[0].sheet;

  /* Reference images */
  findGroup(C.images, "faces").title = "Character Designs";
  C.images.groups.push(sheets("thumbs", "Thumbnails & Layouts", {
    label: "a layout", picture: "one", summary: ["caption", "for"],
    blocks: [block(null, [t("caption", "What it is", "Thumbnail of p. 4; layout of the spread.", { cols: 2 }), ref("for", "For", ["structure"], "The page or beat it belongs to.", { cols: 2 }), p("notes", "Notes", "", { rows: 2 })])]
  }, { view: "board" }));
  C.images.groups.push(sheets("pagerefs", "Page References", {
    label: "a page reference", picture: "one", summary: ["caption", "from"],
    blocks: [block(null, [t("caption", "What to take from it", "Grid, pacing, a transition, lettering.", { cols: 2 }), t("from", "From", "Title, issue, artist.", { cols: 2 }), p("notes", "Notes", "", { rows: 2 })])]
  }, { view: "board" }));

  /* Timeline */
  findGroup(C.timeline, "during").title = series ? "During the Series" : gn ? "During the Book" : "During the Run";
  setField(C.timeline, "before", "chapter", { label: series ? "Issue and page" : gn ? "Chapter and page" : "Episode" });
  for (const g of C.timeline.groups) g.sheet = C.timeline.groups[0].sheet;

  /* Structure */
  const S = C.structure; S.addGroup = "Add a thread";
  if (series) {
    S.guide = "The shape of the series. Arcs hold issues; issues hold pages; a page is the unit a reader turns. Each page is a row: its panels in order, what each shows, and whether it lands on a page turn.";
    S.groups = [
      form("shape", "Shape & Arcs", [block(null, [
        sel("format", "Format", ["Mini-series", "Ongoing", "One-shot", "Limited maxi-series"], ""),
        t("count", "Issues", "", { cols: 2 }), t("ppi", "Pages per issue", "22 is the usual story count.", { cols: 2, table: "comicFormats" }),
        li("parts", "Issues, in order", "One per line: \"Issue #1 · Low Water\". Pages are laid into these."),
        li("arcs", "Arcs", "One per line with its issue range: \"Arc 1 · Issues 1–5 · The drowned country\"."),
        p("turns", "The turns that cannot move", "The first issue's last page; the midpoint; the finale. Name each with its issue and page.", { rows: 3 })
      ])]),
      sheets("chapters", "Issues", ISSUE_SHEET("an issue"), { view: "outline", partsField: "arcs", sets: false, guide: "One row per issue; the outline sorts them by arc." }),
      sheets("pages", "Pages", PAGE_SHEET, { view: "outline", sets: false, guide: "One row per page. Put the issue in the second field and pages sort under it." }),
      findGroup(S, "threads"), findGroup(S, "loose")
    ];
  } else if (gn) {
    S.guide = "The shape of the book. Parts hold chapters; chapters hold pages; a page is the unit a reader turns. Each page is a row: its panels in order and whether it lands on a page turn.";
    setField(S, "shape", "parts", { label: "Chapters, in order", hint: "One per line: \"1 · The lantern\". Pages are laid into these.", table: "comicFormats" });
    setField(S, "shape", "turns", { hint: "The first chapter's last page; the midpoint spread; the last page. Name each with its page number." });
    findGroup(S, "shape").blocks[0].fields.push(t("budget", "Page budget", "Total pages, and how many each chapter gets."), li("bookparts", "Parts of the book", "Optional: one per line, if chapters group into parts."));
    S.groups = [findGroup(S, "shape"), sheets("chapters", "Chapters", ISSUE_SHEET("a chapter"), { view: "outline", partsField: "bookparts", sets: false }), sheets("pages", "Pages", PAGE_SHEET, { view: "outline", sets: false, guide: "One row per page. Put the chapter in the second field and pages sort under it." }), findGroup(S, "threads"), findGroup(S, "loose")];
  } else {
    S.guide = "The shape of the run. Seasons hold episodes; episodes are a scroll, read on a phone, with a hook at the top and a reason to come back at the bottom. Beats are the stretches of the scroll.";
    S.groups = [
      form("shape", "Format & Seasons", [block(null, [
        sel("format", "Format", ["Vertical scroll (webtoon)", "Strip", "Page-based, posted online"], ""),
        t("schedule", "Schedule", "Weekly, twice weekly; the day.", { cols: 2 }), t("count", "Episodes in this season", "", { cols: 2 }),
        t("ppe", "Panels per episode", "40–80 is usual for a vertical scroll.", { table: "comicFormats" }),
        li("parts", "Episodes, in order", "One per line: \"Ep 1 · The lantern\". Beats are laid into these."),
        li("seasons", "Seasons", "One per line with its episode range."),
        p("turns", "The turns that cannot move", "The end of episode 3; the midseason reveal; the season end. Name each with its episode.", { rows: 3 })
      ])]),
      sheets("chapters", "Episodes", ISSUE_SHEET("an episode"), { view: "outline", partsField: "seasons", sets: false, guide: "One row per episode; the outline sorts them by season." }),
      sheets("pages", "Beats", BEAT_SHEET, { view: "outline", sets: false, guide: "One row per beat. Put the episode in the second field and beats sort under it." }),
      findGroup(S, "threads"), findGroup(S, "loose")
    ];
  }

  /* Style guide: visual language, panel grammar, lettering */
  const V = findGroup(C.style, "voice"); V.title = "Visual Language";
  V.blocks = [
    block("Line and color", [
      p("line", "Line and rendering", "Weight, texture, how much is drawn and how much implied.", { rows: 3 }),
      p("color", "Color rules", "Palette per place or mood; what is never colored; how flashbacks look.", { rows: 3 }),
      p("near", "Artists or books the look is near", "Not to copy; to point at.", { rows: 2 })
    ]),
    block("Panel grammar", [
      p("grid", "The grid", "Six-panel, nine-panel, free; when it breaks and why.", { rows: 2 }),
      p("time", "How time passes", "Gutters, moment-to-moment or scene-to-scene, how a long silence is drawn.", { rows: 2 }),
      p("never", "What this comic never does", "No thought balloons; no captions; no splash before page 10.", { rows: 2 })
    ])
  ];
  const Cv = findGroup(C.style, "conventions"); Cv.title = "Lettering & Balloons";
  Cv.blocks = [block(null, [
    t("font", "Dialogue font and case", "Upper case, mixed; the font or the letterer's hand."),
    t("balloons", "Balloon rules", "Tails, joined balloons, who speaks first in a panel."),
    t("captions", "Captions", "Whose voice, what box, what color."),
    t("sfx", "Sound effects", "Drawn into the art or lettered over; the style."),
    t("emphasis", "Emphasis", "Bold-italic for stress; how shouting and whispering look."),
    p("script", "Script format", "Full script or plot-first; how panels and pages are numbered in the script.", { rows: 2 })
  ])];
  findGroup(C.style, "dialogue").blocks[0].fields.push(t("perpanel", "Words per panel and per page", "The ceiling: 25 words a balloon, 210 a page is the old rule."));

  /* In-world documents */
  C.docs.groups.push(sheets("sfx", "SFX & Lettering Treatments", {
    label: "a treatment", picture: "one", summary: ["title", "kind"],
    blocks: [block(null, [t("title", "What it is", "The recurring sound, the title treatment, the chapter heading.", { cols: 2 }), sel("kind", "Kind", ["Sound effect", "Title treatment", "Chapter heading", "Sign or label", "Other"], ""), p("notes", "How it's drawn", "", { rows: 2 })])]
  }));

  /* Series & Future */
  const SF = C.series;
  const B = findGroup(SF, "books");
  if (series) { B.title = "Arcs & Volumes"; B.sheet.label = "a volume"; setField(SF, "books", "order", { label: "Volume number" }); setField(SF, "theseries", "count", { label: "How many issues or volumes, and how sure" }); setField(SF, "theseries", "thisbook", { label: "This bible covers" }); }
  else if (web) { B.title = "Seasons"; B.sheet.label = "a season"; setField(SF, "books", "order", { label: "Season number" }); setField(SF, "theseries", "count", { label: "How many seasons, and how sure" }); setField(SF, "theseries", "thisbook", { label: "This bible covers" }); }

  return cats.concat([comicPitch(kind)]);
}

/* ============================================================
   GAMES: story-driven, systems with story, interactive fiction
   ============================================================ */
const QUEST_SHEET = (unit) => ({
  label: unit, summary: ["title", "kind"],
  blocks: [block(null, [
    t("title", "Name", "", { cols: 3 }),
    t("part", "Act or chapter", "Copy it from the list above; quests sort under it.", { cols: 3 }),
    sel("kind", "Kind", ["Main", "Side", "Optional", "Hidden", "Repeatable"], ""),
    t("giver", "Who gives it, and where", "Links to Characters and Locations.", { cols: 2 }),
    t("unlock", "What unlocks it", "A level, a flag, a previous quest, a choice.", { cols: 2 }),
    p("happens", "What happens", "The beats of the quest, in order.", { rows: 4 }),
    p("purpose", "What it is for", "What the player learns, gains or decides.", { rows: 2, cols: 2 }),
    p("branches", "Branches and outcomes", "Choices inside it and what each sets for later.", { rows: 2, cols: 2 }),
    t("reward", "Reward", "", { cols: 3 }),
    t("fail", "How it can fail or be missed", "", { cols: 3 }),
    t("plants", "Reveals or plants", "Links to Secrets & Reveals.", { cols: 3 })
  ])]
});
const PASSAGE_SHEET = {
  label: "a passage", summary: ["title", "route"],
  blocks: [block(null, [
    t("title", "Passage name", "", { cols: 3 }),
    t("part", "Route", "Copy it from the Routes list; passages sort under it.", { cols: 3 }),
    t("route", "Also reachable from", "Other passages that lead here.", { cols: 3 }),
    p("text", "What the player reads or sees", "Summary, or the draft text itself.", { rows: 4 }),
    p("choices", "Choices, in order", "One per line: the choice → where it leads → what it sets.", { rows: 4 }),
    t("sets", "Flags it sets or needs", "", { cols: 2 }),
    t("plants", "Reveals or plants", "Links to Secrets & Reveals.", { cols: 2 })
  ])]
};
const LEVEL_SHEET = {
  label: "a level", picture: "one", summary: ["name", "kind"],
  blocks: [
    block("Where", [
      t("name", "Name", "", { cols: 3 }), t("kind", "Kind", "Hub, level, dungeon, open area, interior.", { cols: 3 }), ref("in", "Where it is", ["locations"], "Links to its region.", { cols: 3 }),
      p("look", "What it looks and sounds like", "", { rows: 3 }), p("story", "What it means to the story", "", { rows: 3 })
    ]),
    block("Play", [
      p("does", "What the player does here", "", { rows: 3 }), p("layout", "Layout", "Paths, gates, shortcuts; upload a map as the picture.", { rows: 3 }),
      t("unlocks", "What is unlocked here", "", { cols: 2 }), t("needs", "What is needed to enter", "", { cols: 2 }),
      t("enemies", "Who or what is here", "Links to Characters and Systems › Creatures.", { cols: 2 }), t("returns", "When the player returns, what has changed", "", { cols: 2 })
    ])
  ]
};
function gamePitch(kind) {
  return {
    id: "pitch", title: "Pitch Materials", level: "advanced", shared: false, addGroup: "Add a group",
    guide: "The design pitch: what a publisher, a platform, a grant or your own team needs before anyone builds a level. The story bible is the back half of it; this is the front.",
    groups: [
      form("pitch", "The Pitch", [
        block("The pitch", [
          t("logline", "Logline", "One sentence: who the player is, what they do, what is at stake."),
          p("elevator", "Elevator pitch (30 seconds)", "", { rows: 4 }), p("hook", "The hook", "The one thing a player tells a friend.", { rows: 4 }),
          t("genre", "Genre of play", "", { cols: 3 }), t("platform", "Platform", "PC, console, mobile, browser.", { cols: 3 }), t("length", "Length and price point", "", { cols: 3 })
        ]),
        block("The game, in a page", [p("synopsis", "What the player experiences from start to finish", "The arc of play, ending included.", { rows: 8 })]),
        block("Scope and team", [p("team", "Who does what", "", { rows: 2 }), p("scope", "Scope", "What is built, what is cut, how long it takes.", { rows: 3 }), t("proto", "Playable sample", "A vertical slice, a demo, a Twine prototype.")])
      ]),
      form("onepager", "One-Pager", [block(null, [t("title", "Title line", "Title · genre · platform · team"), p("page", "The page", "Logline, three paragraphs, the ask.", { rows: 14 }), t("ask", "The ask", "Funding, a publisher, a platform feature, playtesters.")])]),
      sheets("comps", "Comparable Games", { label: "a comparable", summary: ["title", "why"], blocks: [block(null, [t("title", "Title and year", "", { cols: 2 }), t("why", "Why it's a comp", "", { cols: 2 }), p("differs", "What yours does differently", "", { rows: 2 }), t("performed", "How it performed", "Sales, reviews, wishlist counts if known.")])] }, { sets: false }),
      form("plan", "Platform Plan", [block(null, [t("stores", "Stores and platforms", ""), t("schedule", "Milestones", "Prototype, vertical slice, alpha, launch."), p("money", "The money", "Budget, funding route, what it has to earn.", { rows: 2 })])])
    ]
  };
}
function gameCategories(kind) {
  const story = kind === "game", sys = kind === "sysgame", ifx = kind === "ifiction";
  const cats = clone(NOVEL_CATEGORIES);
  const C = Object.fromEntries(cats.map(c => [c.id, c]));

  C.overview.guide = "The shortest true description of the game and the story inside it. The team builds from this page.";
  setField(C.overview, "genre", "genre", { label: "Genre of play, and of story", hint: "\"Turn-based RPG · gothic mystery\"." });
  setField(C.overview, "genre", "length", { label: "Length of play", hint: "Hours for the main path, and with everything.", table: "gameLengths" });
  setField(C.overview, "genre", "comps", { label: "Games it sits beside" });
  addFields(C.overview, "genre", null, [t("platform", "Platform", "PC, console, mobile, browser; engine or tool.", { cols: 2 }), t("loop", "Core loop, in a line", "What the player does over and over, and why it stays interesting.", { cols: 2 })]);
  setField(C.overview, "tone", "notdo", { label: "What this game will never do" });
  setField(C.overview, "seriesnote", "standalone", { options: ["A single game", "First of a series", "Part of a series already begun", "Live game with seasons"] });

  /* Characters */
  const CS = C.characters.groups[0].sheet;
  addFields(C.characters, "protagonists", "Who", [sel("playrole", "Role in play", ["Player character", "Companion", "Quest giver", "Vendor / service", "Boss", "Enemy type", "Background"], "")], false);
  addFields(C.characters, "protagonists", "Inside", [p("lines", "Voice lines", "Barks, greetings, the line they say when the player returns.", { rows: 3 })], true);
  addFields(C.characters, "protagonists", "Appearance", [p("design", "Design notes", "Silhouette, palette, what reads at gameplay distance.", { rows: 2 })], true);
  for (const g of C.characters.groups) g.sheet = CS;
  C.characters.guide = "One sheet per named character. In a game a character is also a function: what the player can do with them.";

  /* Locations become levels */
  C.locations.title = "Levels & Areas";
  C.locations.guide = "Every place the player goes. One sheet per level, area or hub: what it looks like, what the player does there, what it unlocks. Upload a layout as the picture.";
  C.locations.groups = [sheets("hubs", "Hubs & Regions", LEVEL_SHEET), sheets("levels", "Levels & Dungeons", LEVEL_SHEET), sheets("interiors", "Interiors & Rooms", LEVEL_SHEET), sheets("hidden", "Hidden & Optional", LEVEL_SHEET)];

  /* Systems grows */
  C.systems.level = "basic";
  C.systems.title = "Systems & Mechanics";
  C.systems.guide = "What the player can do and what it costs. Mechanics, progression and economy are the story's grammar here; magic and technology are how the world explains them.";
  const MECH = { label: "a mechanic", picture: "one", summary: ["name", "short"], blocks: [block(null, [
    t("name", "Name", "", { cols: 2 }), t("short", "In one line", "", { cols: 2 }),
    p("works", "How it works for the player", "Inputs, outcomes, feedback.", { rows: 3 }), p("story", "How the world explains it", "Links to Magic or Technology.", { rows: 2 }),
    p("progression", "How it grows", "Unlocks, upgrades, what it feels like at hour one and hour twenty.", { rows: 2, cols: 2 }), p("limits", "What it cannot do", "The hard limits the design leans on.", { rows: 2, cols: 2 }),
    t("tuning", "Numbers that matter", "Costs, cooldowns, caps; or a link to the sheet that holds them.")
  ])] };
  C.systems.groups = [sheets("mechanics", "Mechanics", MECH), sheets("progression", "Progression & Economy", MECH), sheets("magic", "Magic", SYSTEM_SHEET), sheets("technology", "Technology", SYSTEM_SHEET), sheets("creatures", "Creatures & Peoples", SYSTEM_SHEET)];
  if (sys) { C.systems.guide = "In a systems game the mechanics are the story: what the player can do and what it costs. Fill this page before the plot."; }

  /* Reference images */
  findGroup(C.images, "faces").title = "Character Designs";
  findGroup(C.images, "places").title = "Environment Art";
  C.images.groups.push(sheets("ui", "UI & Screens", { label: "a screen", picture: "one", summary: ["caption", "notes"], blocks: [block(null, [t("caption", "What it is", "Menu, HUD, dialogue box, map screen."), p("notes", "Notes", "", { rows: 2 })])] }, { view: "board" }));

  /* Timeline */
  findGroup(C.timeline, "during").title = "During Play";
  setField(C.timeline, "before", "chapter", { label: "Quest, level or passage" });
  C.timeline.groups.push(sheets("clock", "The Player's Clock", { label: "a timed event", summary: ["when", "what"], blocks: [block(null, [t("when", "Trigger", "Day count, in-game hours, a flag, a level reached.", { cols: 2 }), t("what", "What happens", "", { cols: 2 }), p("changes", "What it changes if the player is elsewhere", "", { rows: 2 })])] }, { view: "timeline", sets: false, bookOnly: true, guide: "Things that happen on the game's clock whether or not the player is there." }));
  for (const g of C.timeline.groups.slice(0, 3)) g.sheet = C.timeline.groups[0].sheet;

  /* Structure */
  const S = C.structure; S.addGroup = "Add a thread";
  if (ifx) {
    S.guide = "The shape of the branching. Routes are the big paths; passages are what the player reads; choices connect them. Each passage is a row with its choices and the flags they set.";
    S.groups = [
      form("shape", "Shape & Routes", [block(null, [
        sel("tool", "Tool", ["Twine", "Ink", "Ren'Py", "ChoiceScript", "Other"], ""),
        li("parts", "Routes, in order", "One per line: \"Route A · The harbor\". Passages are laid into these."),
        li("endings", "Endings", "One per line, with what leads to each."),
        p("shapeNote", "The shape", "Branch and bottleneck, time cave, gauntlet, open map; where the routes merge.", { rows: 3, table: "structures" }),
        p("turns", "The choices that cannot move", "The first real choice, the point of no return, the final choice.", { rows: 3 })
      ])]),
      sheets("passages", "Passages", PASSAGE_SHEET, { view: "outline", sets: false, guide: "One row per passage; the outline sorts them by route." }),
      sheets("flags", "Flags & Variables", { label: "a flag", summary: ["name", "means"], blocks: [block(null, [t("name", "Flag", "", { cols: 2 }), t("means", "What it means", "", { cols: 2 }), t("set", "Set where", "", { cols: 2 }), t("read", "Read where", "", { cols: 2 })])] }, { view: "table", sets: false }),
      findGroup(S, "threads"), findGroup(S, "loose")
    ];
  } else {
    S.guide = story ? "The shape of the game's story. Acts hold quests; quests hold beats. Each quest is a row: who gives it, what happens, what it unlocks, and how it can branch." : "The story a systems game tells: a frame, a few turns, and the events that fire inside play. Acts hold quests or events; keep them light and let the systems carry the rest.";
    setField(S, "shape", "parts", { label: "Acts or chapters, in order", hint: "One per line. Quests are laid into these." });
    setField(S, "shape", "turns", { hint: "The tutorial's end, the point of no return, the final mission: name each in one line." });
    findGroup(S, "shape").blocks[0].fields.push(p("critical", "The critical path", "The shortest route from start to credits, in quests.", { rows: 3 }), p("branching", "How much the story branches", "Linear, branch-and-merge, open; how many endings.", { rows: 2 }));
    S.groups = [findGroup(S, "shape"), sheets("chapters", story ? "Quests & Missions" : "Events & Missions", QUEST_SHEET(story ? "a quest" : "an event"), { view: "outline", sets: false, guide: "One row per quest; the outline sorts them by act." }),
      sheets("endings", "Endings", { label: "an ending", summary: ["name", "needs"], blocks: [block(null, [t("name", "Ending", "", { cols: 2 }), t("needs", "What leads to it", "", { cols: 2 }), p("plays", "What the player sees", "", { rows: 3 })])] }, { sets: false }),
      findGroup(S, "threads"), findGroup(S, "loose")];
  }

  /* Style guide */
  const V = findGroup(C.style, "voice"); V.title = "Voice & Tone";
  V.blocks = [block("Narrative voice", [
    p("pov", "How the story is told", "Cutscenes, dialogue, found text, environmental; how much text on screen at once.", { rows: 3 }),
    p("tone", "Tone", "", { rows: 2 }), p("never", "What the writing never does", "No fourth wall; no lore dumps over two lines; no jokes in the tutorial.", { rows: 2 })
  ]), block("Text on screen", [
    t("length", "Line length limits", "Characters per dialogue box; words per item description."),
    t("ui", "UI voice", "How menus and tooltips talk: terse, warm, in-world."),
    p("sample", "Sample lines that sound right", "", { rows: 4 })
  ])];
  findGroup(C.style, "conventions").blocks[0].fields.push(t("names", "Naming of quests, items and areas", "Pattern: \"The X of Y\", verbs, in-world words."));

  /* In-world documents: found text */
  C.docs.groups.push(sheets("found", "Found Text & Item Descriptions", { label: "a found text", summary: ["title", "where"], blocks: [block(null, [t("title", "Item or document", "", { cols: 2 }), ref("where", "Found where", ["locations"], "", { cols: 2 }), p("text", "The text itself", "", { rows: 5 }), t("reveals", "What it reveals", "Links to Secrets & Reveals.")])] }));

  /* Glossary: UI terms */
  C.glossary.groups.push(sheets("ui", "UI Terms", { label: "a UI term", summary: ["term", "means"], blocks: [block(null, [t("term", "Term as it appears on screen", "", { cols: 2 }), t("means", "What it means", "", { cols: 2 }), t("not", "Never called", "")])] }, { view: "table", sets: false, guide: "The words the interface uses, fixed once: Stamina not Energy, Journal not Log." }));

  /* Series */
  setField(C.series, "theseries", "count", { label: "How many games, and how sure" });
  setField(C.series, "theseries", "thisbook", { label: "This game is" });
  findGroup(C.series, "books").title = "Games & Expansions"; findGroup(C.series, "books").sheet.label = "a game or expansion";

  return cats.concat([gamePitch(kind)]);
}

/* ============================================================
   TABLETOP: campaign setting, board or card game, adventure module
   ============================================================ */
const ENCOUNTER_SHEET = (unit) => ({
  label: unit, summary: ["title", "kind"],
  blocks: [block(null, [
    t("title", "Name", "", { cols: 3 }), t("part", unit === "a scene" ? "Session" : "Act or arc", "Copy it from the list above.", { cols: 3 }),
    sel("kind", "Kind", ["Social", "Exploration", "Combat", "Puzzle", "Travel", "Downtime", "Set piece"], ""),
    ref("where", "Where", ["locations"], "", { cols: 2 }), ref("who", "Who is there", ["characters"], "", { cols: 2 }),
    p("happens", "What happens if the players do the expected thing", "", { rows: 3 }),
    p("else", "What happens if they don't", "The two or three other ways it goes.", { rows: 3 }),
    p("purpose", "What it is for", "What the players learn, gain or decide.", { rows: 2, cols: 2 }), p("stakes", "Stakes and clock", "What is lost if they fail or stall.", { rows: 2, cols: 2 }),
    t("reward", "Reward", "", { cols: 3 }), t("leads", "Leads to", "", { cols: 3 }), t("plants", "Reveals or plants", "Links to Secrets & Reveals.", { cols: 3 })
  ])]
});
function tablePitch(kind) {
  const board = kind === "boardgame";
  return {
    id: "pitch", title: "Pitch Materials", level: "advanced", shared: false, addGroup: "Add a group",
    guide: board ? "What a publisher or a crowdfunding page needs: the hook, the components, the play in a page, and the numbers." : "What a publisher, a storefront or a crowdfunding page needs: the hook, the table in a page, and what is in the box or the PDF.",
    groups: [
      form("pitch", "The Pitch", [
        block("The pitch", [
          t("logline", "Logline", "One sentence: who the players are, what they do, what is at stake."),
          p("elevator", "Elevator pitch (30 seconds)", "", { rows: 4 }), p("hook", "The hook", "", { rows: 4 }),
          t("players", "Players and session", "3–5 · 3 hours", { cols: 3 }), t("system", board ? "Mechanisms" : "System", board ? "Worker placement, deck-building, hidden roles." : "5e, PbtA, your own; license if any.", { cols: 3 }), t("length", board ? "Weight and playtime" : "Sessions or pages", "", { cols: 3 })
        ]),
        block(board ? "The play, in a page" : "The table, in a page", [p("synopsis", board ? "A turn, a round, a game" : "What a session feels like, start to finish", "", { rows: 8 })]),
        block("Team and status", [p("team", "Who does what", "Designer, writer, artist, developer.", { rows: 2 }), p("status", "Where it is", "Playtested how many times; what is finished.", { rows: 2 })])
      ]),
      form("onepager", "One-Pager", [block(null, [t("title", "Title line", ""), p("page", "The page", "", { rows: 14 }), t("ask", "The ask", "")])]),
      sheets("comps", "Comparables", { label: "a comparable", summary: ["title", "why"], blocks: [block(null, [t("title", "Title and year", "", { cols: 2 }), t("why", "Why it's a comp", "", { cols: 2 }), p("differs", "What yours does differently", "", { rows: 2 }), t("performed", "How it performed", "")])] }, { sets: false }),
      form("plan", board ? "Components & Print" : "Publishing Plan", [block(null, board ? [
        li("components", "Components", "One per line: 120 cards, 4 boards, 60 wooden tokens."),
        p("print", "Print specs and cost", "Box size, card stock, estimated landed cost per unit.", { rows: 3 }),
        p("route", "Route", "Publisher, Kickstarter, print-on-demand.", { rows: 2 })
      ] : [
        sel("route", "Route", ["Publisher", "DriveThruRPG / itch", "Kickstarter / Backerkit", "Free release"], ""),
        p("format", "Format", "PDF, print, both; page count; art budget.", { rows: 2 }),
        p("money", "The money", "", { rows: 2 })
      ])])
    ]
  };
}
function tabletopCategories(kind) {
  const camp = kind === "tabletop", board = kind === "boardgame", mod = kind === "module";
  const cats = clone(NOVEL_CATEGORIES);
  const C = Object.fromEntries(cats.map(c => [c.id, c]));

  C.overview.guide = board ? "The shortest true description of the game: what players do, what the theme is, and why the theme matters." : "The shortest true description of the setting or scenario, and who it is written for: the GM at the table.";
  setField(C.overview, "genre", "length", { label: board ? "Players, playtime, weight" : "Players, session length, sessions", table: "tableFormats" });
  setField(C.overview, "genre", "comps", { label: board ? "Games it sits beside" : "Settings or modules it sits beside" });
  addFields(C.overview, "genre", null, [t("system", board ? "Core mechanisms" : "System", board ? "Worker placement, area control, deck-building." : "5e, Pathfinder, PbtA, Forged in the Dark, your own.", { cols: 2 }), t("level", board ? "Age and complexity" : "Levels or tier", "", { cols: 2 })]);
  setField(C.overview, "tone", "promise", { label: board ? "The promise to the players" : "The promise to the table" });
  setField(C.overview, "tone", "notdo", { label: "What this game will never do" });
  setField(C.overview, "seriesnote", "standalone", { options: camp ? ["One setting", "A setting with adventure line", "Part of a line already begun"] : board ? ["A single game", "First of a line", "An expansion"] : ["A one-shot", "Part of a campaign", "First of a series"] });

  /* Characters: player-facing and NPCs */
  const CS = C.characters.groups[0].sheet;
  addFields(C.characters, "protagonists", "Gear", [p("stats", "Stat block or notes", "The numbers, or where they live.", { rows: 3 })], false);
  addFields(C.characters, "protagonists", "Inside", [t("runs", "How to run them at the table", "The voice, the tell, the one thing the GM should do.")], true);
  for (const g of C.characters.groups) g.sheet = CS;
  C.characters.title = board ? "Characters & Roles" : "NPCs & Pregens";
  C.characters.groups = board
    ? [sheets("roles", "Player Roles & Factions", CS), sheets("npcs", "Named Characters", CS), sheets("archetypes", "Card & Token Characters", CS)]
    : [sheets("pregens", "Pregens & Archetypes", CS), sheets("allies", "Allies & Patrons", CS), sheets("villains", "Villains", CS), sheets("npcs", "Townsfolk & Walk-ons", CS)];
  C.characters.guide = board ? "Who the players are and who they meet, down to the name on a card." : "One sheet per NPC the GM will have to play, and one per pregen the players might pick up.";

  /* Locations: maps and encounters */
  addFields(C.locations, "regions", "Story", [p("encounters", "Encounters here", "Links to Structure.", { rows: 2 }), t("map", "Map", "Upload as the picture; note the scale and the secret doors.")], false);
  for (const g of C.locations.groups) g.sheet = C.locations.groups[0].sheet;
  if (board) { C.locations.title = "Board & Places"; C.locations.guide = "The board itself and the places the theme names: regions, tiles, cards that are places."; }

  /* Systems become rules */
  C.systems.level = "basic";
  C.systems.title = board ? "Rules & Mechanisms" : "Rules & Options";
  const RULE = { label: "a rule", picture: "one", summary: ["name", "short"], blocks: [block(null, [
    t("name", "Name", "", { cols: 2 }), t("short", "In one line", "", { cols: 2 }),
    p("works", "How it works", "", { rows: 3 }), p("theme", "How the theme explains it", "", { rows: 2 }),
    p("edge", "Edge cases", "The questions playtesters asked.", { rows: 2, cols: 2 }), p("why", "What it is for", "What it makes players feel or decide.", { rows: 2, cols: 2 }),
    t("numbers", "Numbers that matter", "")
  ])] };
  C.systems.guide = board ? "The mechanisms, and what the theme says they are. A rule nobody can explain in-world is a rule players forget." : "The rules this setting adds or changes, the character options, and the magic or technology behind them.";
  C.systems.groups = board ? [sheets("core", "Core Mechanisms", RULE), sheets("actions", "Actions & Cards", RULE), sheets("economy", "Economy & Scoring", RULE)] : [sheets("core", "Core Rules & Changes", RULE), sheets("options", "Character Options", RULE), sheets("magic", "Magic", SYSTEM_SHEET), sheets("technology", "Technology", SYSTEM_SHEET), sheets("creatures", "Creatures & Peoples", SYSTEM_SHEET)];

  /* Reference images */
  findGroup(C.images, "places").title = "Maps & Battlemaps";
  C.images.groups.push(sheets("handoutart", board ? "Component Art" : "Handout Art", { label: "a picture", picture: "one", summary: ["caption", "notes"], blocks: [block(null, [t("caption", "What it is", ""), p("notes", "Notes", "", { rows: 2 })])] }, { view: "board" }));

  /* Timeline */
  findGroup(C.timeline, "during").title = board ? "During a Game" : "During the Campaign";
  setField(C.timeline, "before", "chapter", { label: board ? "Round or event card" : "Session or encounter" });
  if (!board) C.timeline.groups.push(sheets("fronts", "If the Players Do Nothing", { label: "a front", summary: ["who", "what"], blocks: [block(null, [ref("who", "Who is acting", ["characters", "factions"], "", { cols: 2 }), t("what", "What they want", "", { cols: 2 }), li("steps", "Grim portents, in order", "One per line: what happens next if no one stops it."), t("doom", "The doom", "Where it ends if the players never act.")])] }, { sets: false, bookOnly: true, guide: "The villains' plans on their own clock. Advance one step each session the players spend elsewhere." }));
  for (const g of C.timeline.groups.slice(0, 3)) g.sheet = C.timeline.groups[0].sheet;

  /* Structure */
  const S = C.structure; S.addGroup = "Add a thread";
  if (board) {
    S.guide = "The arc of a game: setup, the rounds, how it ends. Story in a board game lives in the events, the cards, and the end states; put them here.";
    S.groups = [
      form("shape", "Setup & Arc", [block(null, [
        p("setup", "Setup", "What the board looks like at the start and what the theme says is happening.", { rows: 3 }),
        li("parts", "Phases or rounds, in order", "One per line: \"Spring\", \"Summer\" or \"Round 1–3 · Expansion\". Events are laid into these."),
        p("turn", "A turn, in order", "", { rows: 3 }), p("end", "How it ends", "Trigger and scoring; what the theme says the ending means.", { rows: 3 })
      ])]),
      sheets("events", "Events & Story Cards", { label: "an event", summary: ["title"], blocks: [block(null, [t("title", "Card or event", "", { cols: 2 }), t("part", "Phase or round", "Copy it from the list above.", { cols: 2 }), p("text", "Flavor text", "In one voice.", { rows: 2 }), p("effect", "Effect", "", { rows: 2 }), t("plants", "What it reveals about the world", "")])] }, { view: "outline", sets: false }),
      sheets("endings", "End States", { label: "an end state", summary: ["name", "needs"], blocks: [block(null, [t("name", "End state", "", { cols: 2 }), t("needs", "How it is reached", "", { cols: 2 }), p("story", "What it means in the story", "", { rows: 2 })])] }, { sets: false }),
      findGroup(S, "threads")
    ];
  } else {
    S.guide = camp ? "The campaign's shape: arcs hold sessions; sessions hold scenes. Write scenes as situations, not scripts: what happens if the players do the expected thing, and what happens if they don't." : "The module's shape: acts hold encounters. Write encounters as situations, not scripts: the expected path, and the two other ways it goes.";
    setField(S, "shape", "parts", { label: camp ? "Arcs, in order" : "Acts, in order", hint: "One per line. Sessions or encounters are laid into these." });
    setField(S, "shape", "turns", { hint: "The hook, the reveal, the point of no return, the finale: name each with its session." });
    findGroup(S, "shape").blocks[0].fields.push(p("hooks", "Hooks", "Three ways the players get pulled in.", { rows: 3 }), p("railroad", "What must happen, and what is up to them", "", { rows: 3 }));
    S.groups = camp
      ? [findGroup(S, "shape"), sheets("sessions", "Sessions", { label: "a session", summary: ["title", "part"], blocks: [block(null, [t("title", "Session", "", { cols: 2 }), t("part", "Arc", "Copy it from the list above.", { cols: 2 }), t("goal", "Goal for the night", ""), p("plan", "The plan, in scenes", "", { rows: 4 }), p("strong", "Strong start and cliffhanger", "", { rows: 2 })])] }, { view: "outline", sets: false }), sheets("scenes", "Scenes & Encounters", ENCOUNTER_SHEET("a scene"), { view: "outline", partsField: "sessionsList", sets: false, guide: "One row per scene. Put the session name in the second field." }), findGroup(S, "threads"), findGroup(S, "loose")]
      : [findGroup(S, "shape"), sheets("encounters", "Encounters", ENCOUNTER_SHEET("an encounter"), { view: "outline", sets: false, guide: "One row per encounter; the outline sorts them by act." }), sheets("endings", "Endings", { label: "an ending", summary: ["name", "needs"], blocks: [block(null, [t("name", "Ending", "", { cols: 2 }), t("needs", "How it is reached", "", { cols: 2 }), p("after", "What happens after", "", { rows: 2 })])] }, { sets: false }), findGroup(S, "threads"), findGroup(S, "loose")];
    if (camp) findGroup(S, "shape").blocks[0].fields.push(li("sessionsList", "Sessions, in order", "One per line, so scenes can sort under them."));
  }

  /* Style guide */
  const V = findGroup(C.style, "voice"); V.title = "Voice at the Table";
  V.blocks = [block("How it reads", [
    p("voice", "The book's voice", "Who is talking to the GM: a narrator, a scholar in the world, a plain guide.", { rows: 3 }),
    p("boxed", "Read-aloud text", "Whether there is any, how long, how it sounds.", { rows: 2 }), p("never", "What the text never does", "", { rows: 2 })
  ]), block("How it plays", [
    p("tone", "Tone at the table", "Grim, pulpy, cozy; how much comedy is allowed.", { rows: 2 }),
    p("safety", "Lines and veils", "What the setting never puts on the table; what it fades to black on.", { rows: 2 }),
    p("sample", "Sample passage that sounds right", "", { rows: 4 })
  ])];
  findGroup(C.style, "conventions").blocks[0].fields.push(t("statblocks", "Stat block and card format", "Layout, order of fields, what is bold."));

  /* In-world documents: handouts */
  C.docs.groups.unshift(sheets("handouts", "Handouts", { label: "a handout", picture: "one", summary: ["title", "kind"], blocks: [block(null, [t("title", "Handout", "", { cols: 2 }), sel("kind", "Kind", ["Letter", "Map", "Journal page", "Poster", "Prophecy", "Card", "Other"], ""), t("given", "Given when", "Links to Structure."), p("text", "The text itself", "", { rows: 6 }), t("reveals", "What it reveals", "Links to Secrets & Reveals.")])] }, { guide: "The strongest tool a tabletop bible has: a thing the players can hold. Upload the finished version as the picture." }));

  /* Series */
  setField(C.series, "theseries", "count", { label: board ? "How many games or expansions, and how sure" : "How many books or modules, and how sure" });
  setField(C.series, "theseries", "thisbook", { label: "This one is" });
  const B = findGroup(C.series, "books"); B.title = board ? "Expansions" : "Books & Modules"; B.sheet.label = board ? "an expansion" : "a book or module";

  return cats.concat([tablePitch(kind)]);
}

/* ---- The World page: the shared categories only ---- */
const WORLD_CATEGORIES = NOVEL_CATEGORIES.filter(c => c.shared);

/* ---- The media, and the World ----
   group: which Builder-menu entry they sit under (the screen three share one). */
const MEDIA = {
  novel:    { id: "novel",    label: "Novel",                 blurb: "Long-form prose.",                     categories: NOVEL_CATEGORIES },
  feature:  { id: "feature",  label: "Feature Film",          blurb: "One story for the screen, 90 to 120 pages.", categories: screenCategories("feature"), group: "Film / TV Script" },
  tv:       { id: "tv",       label: "Television Series",     blurb: "A season at a time: episodes inside a series.", categories: screenCategories("tv"), group: "Film / TV Script" },
  short:    { id: "short",    label: "Short Film",            blurb: "One turn, under thirty pages.",         categories: screenCategories("short"), group: "Film / TV Script" },
  vertical: { id: "vertical", label: "Vertical Series",       blurb: "Micro-drama for the phone: one story in a hundred cliffhangers.", categories: screenCategories("vertical"), group: "Film / TV Script" },
  comic:    { id: "comic",    label: "Comic Series",          blurb: "Issues that collect into arcs; pages and panels.", categories: comicCategories("comic"), group: "Comic / Graphic Novel" },
  graphic:  { id: "graphic",  label: "Graphic Novel",         blurb: "One book in pages and panels.",        categories: comicCategories("graphic"), group: "Comic / Graphic Novel" },
  webcomic: { id: "webcomic", label: "Webcomic",              blurb: "Episodes for the scroll, read on a phone.", categories: comicCategories("webcomic"), group: "Comic / Graphic Novel" },
  game:     { id: "game",     label: "Story-Driven Game",     blurb: "RPG, adventure, narrative: the story is the game.", categories: gameCategories("game"), group: "Video Game" },
  sysgame:  { id: "sysgame",  label: "Systems Game with Story", blurb: "Strategy, shooter, sim: the world matters, the plot is light.", categories: gameCategories("sysgame"), group: "Video Game" },
  ifiction: { id: "ifiction", label: "Interactive Fiction",   blurb: "Twine, visual novel, text game: branching is the structure.", categories: gameCategories("ifiction"), group: "Video Game" },
  tabletop: { id: "tabletop", label: "Roleplaying Campaign",  blurb: "A setting for a GM to run.",           categories: tabletopCategories("tabletop"), group: "Tabletop Game" },
  boardgame:{ id: "boardgame",label: "Board or Card Game",    blurb: "Theme, components, and a light story.", categories: tabletopCategories("boardgame"), group: "Tabletop Game" },
  module:   { id: "module",   label: "Adventure Module",      blurb: "One published scenario.",              categories: tabletopCategories("module"), group: "Tabletop Game" },
  world:    { id: "world",    label: "World",                 blurb: "The shared pages for a series. Books link to it.", categories: WORLD_CATEGORIES, isWorld: true }
};
