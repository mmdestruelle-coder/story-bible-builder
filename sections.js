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
   OTHER MEDIA
   For now each medium uses the novel's categories with its own
   words for the unit of structure. Give a medium its own list
   here when it needs one; sections.reference.js has drafts.
   ============================================================ */
function withStructure(label, unitTitle, unitLabel) {
  const s = JSON.parse(JSON.stringify(STRUCTURE));
  s.groups[1].title = unitTitle; s.groups[1].sheet.label = unitLabel;
  s.groups[1].guide = `One row per ${unitLabel.replace(/^an? /, "")}. The outline at the top is drawn from the Part field.`;
  return NOVEL_CATEGORIES.map(c => c.id === "structure" ? s : c);
}

/* ---- The World page: the shared categories only ---- */
const WORLD_CATEGORIES = NOVEL_CATEGORIES.filter(c => c.shared);

/* ---- The five media, and the World ---- */
const MEDIA = {
  novel:    { id: "novel",    label: "Novel",                 blurb: "Long-form prose.",                     categories: NOVEL_CATEGORIES },
  screen:   { id: "screen",   label: "Film / TV Script",      blurb: "Feature or series for the screen.",    categories: withStructure("screen", "Scenes & Episodes", "a scene") },
  comic:    { id: "comic",    label: "Comic / Graphic Novel", blurb: "Story told in pages and panels.",      categories: withStructure("comic", "Issues & Pages", "an issue") },
  game:     { id: "game",     label: "Video Game",            blurb: "Story inside play.",                   categories: withStructure("game", "Levels & Quests", "a level") },
  tabletop: { id: "tabletop", label: "Tabletop Game",         blurb: "A world for other people to play in.", categories: withStructure("tabletop", "Sessions & Arcs", "a session") },
  world:    { id: "world",    label: "World",                 blurb: "The shared pages for a series. Books link to it.", categories: WORLD_CATEGORIES, isWorld: true }
};
