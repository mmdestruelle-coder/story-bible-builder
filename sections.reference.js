/* ============================================================
   Story Bible Builder — section definitions
   ------------------------------------------------------------
   This file is CONTENT, not code. Each medium has an ordered
   list of sections. Each section has:
     id        unique key (used to save data)
     title     heading shown in the nav and the compiled bible
     guide     how to fill it in, in plain language
     fields    single-entry fields, OR
     entries   { label, fields } for repeatable items (characters,
               locations, etc.) that the user can add many of
   Field types: text | textarea | list (one item per line)
   To add a section, copy one and change the ids. Ids must be
   unique within a medium.
   ============================================================ */

const COMMON = {
  overview: {
    id: "overview", title: "Overview",
    guide: "Start with the shortest true description of the project. The logline is one sentence: who wants what, and what stands in the way. Everything else in the bible should agree with this page; when a later section drifts, come back here and decide which one is right.",
    fields: [
      { id: "title", label: "Working title", type: "text" },
      { id: "logline", label: "Logline (one sentence)", type: "textarea", hint: "Who, what they want, what stands in the way." },
      { id: "premise", label: "Premise (one paragraph)", type: "textarea", hint: "The situation at the start, the central conflict, what is at stake." },
      { id: "genre", label: "Genre and subgenre", type: "text", hint: "Name the shelf a stranger would find it on, then the flavor." },
      { id: "audience", label: "Audience", type: "text", hint: "Age range and the reader or player you picture." },
      { id: "tone", label: "Tone and mood", type: "textarea", hint: "Three to five words, then a sentence on what it feels like to be inside this story." },
      { id: "themes", label: "Themes", type: "list", hint: "One per line. A theme is a question the story keeps asking, not a moral." },
      { id: "comps", label: "Comparable works", type: "list", hint: "Two to four. Recent, in the same medium, and ones you have actually read, watched or played." }
    ]
  },
  world: {
    id: "world", title: "World",
    guide: "Describe the place and time as a visitor would experience it, then write down the rules that never bend. Readers forgive almost anything except a rule the story breaks when convenient. If the world has magic or invented technology, state what it costs and what it cannot do.",
    fields: [
      { id: "setting", label: "Setting", type: "textarea", hint: "Where and when. Real, altered, or invented." },
      { id: "history", label: "History that matters", type: "textarea", hint: "Only the past that shapes the present of the story." },
      { id: "rules", label: "Rules of the world", type: "list", hint: "One per line. Laws of magic, technology, physics, society. State limits and costs." },
      { id: "society", label: "Society and culture", type: "textarea", hint: "Who holds power, how people live, what they believe, what is forbidden." },
      { id: "language", label: "Language, names and terms", type: "textarea", hint: "Naming conventions, dialects, slang, how people address each other." },
      { id: "economy", label: "Money, work and technology", type: "textarea", hint: "How people get by, what things cost, what tools they have." }
    ]
  },
  factions: {
    id: "factions", title: "Factions and Institutions",
    guide: "Every group that can act as a unit in the story: governments, families, gangs, churches, companies, guilds. Give each one a want and a fear; a faction with no fear is scenery.",
    entries: { label: "Faction", fields: [
      { id: "name", label: "Name", type: "text" },
      { id: "purpose", label: "What it exists to do", type: "textarea" },
      { id: "leaders", label: "Who runs it", type: "text" },
      { id: "wants", label: "What it wants in this story", type: "textarea" },
      { id: "fears", label: "What it fears", type: "textarea" },
      { id: "relations", label: "Allies and enemies", type: "textarea" }
    ] }
  },
  characters: {
    id: "characters", title: "Characters",
    guide: "One entry per named character. Fill the protagonist and antagonist completely; for minor characters, name, role and one distinguishing detail are enough. The want is what they chase; the need is what would actually fix them. The gap between the two is the arc.",
    entries: { label: "Character", fields: [
      { id: "name", label: "Name (and aliases)", type: "text" },
      { id: "role", label: "Role in the story", type: "text", hint: "Protagonist, antagonist, ally, mentor, foil, minor." },
      { id: "age", label: "Age and background", type: "text" },
      { id: "appearance", label: "Appearance", type: "textarea", hint: "The three details a reader would notice first." },
      { id: "want", label: "Want", type: "textarea", hint: "The concrete goal they pursue." },
      { id: "need", label: "Need", type: "textarea", hint: "What they must learn or accept, whether they know it or not." },
      { id: "backstory", label: "Backstory", type: "textarea", hint: "Only what explains their behavior in this story." },
      { id: "voice", label: "Voice and manner", type: "textarea", hint: "How they talk, what they never say, a habit or tell." },
      { id: "arc", label: "Arc", type: "textarea", hint: "Where they start, the turn, where they end." },
      { id: "relationships", label: "Relationships", type: "textarea", hint: "Who they love, owe, fear, or lie to." }
    ] }
  },
  locations: {
    id: "locations", title: "Locations",
    guide: "Any place where a scene happens more than once, or where something irreversible occurs. Describe the sensory detail that makes it this place and no other, and note who controls it.",
    entries: { label: "Location", fields: [
      { id: "name", label: "Name", type: "text" },
      { id: "description", label: "Description", type: "textarea", hint: "What it looks, sounds and smells like. One detail no other place has." },
      { id: "purpose", label: "Why it matters to the story", type: "textarea" },
      { id: "control", label: "Who controls it", type: "text" },
      { id: "scenes", label: "Scenes set here", type: "list" }
    ] }
  },
  timeline: {
    id: "timeline", title: "Timeline",
    guide: "Two timelines live here: the backstory (what happened before page one) and the story itself. Date everything, even if the dates never appear in the text. Most continuity errors are timeline errors.",
    entries: { label: "Event", fields: [
      { id: "when", label: "Date or time", type: "text", hint: "Use the story's own calendar if it has one." },
      { id: "what", label: "What happens", type: "textarea" },
      { id: "who", label: "Who is involved", type: "text" },
      { id: "onpage", label: "On the page, or backstory?", type: "text", hint: "On page / backstory / offstage during the story." }
    ] }
  },
  style: {
    id: "style", title: "Style Guide",
    guide: "The rules you will forget by chapter thirty. Spelling of invented words, how dialect is written, punctuation choices, what gets capitalized, what gets italicized. If more than one person will work on this project, this is the page they fight over, so decide now.",
    fields: [
      { id: "voice", label: "Narrative voice", type: "textarea", hint: "Formal or plain, close or distant, wry or straight." },
      { id: "dialogue", label: "Dialogue conventions", type: "textarea", hint: "Dialect spelling, contractions, how interruptions and trailing off are punctuated." },
      { id: "formatting", label: "Formatting rules", type: "list", hint: "One per line: italics for thoughts, how foreign words are set, chapter heading format, scene break marker." },
      { id: "banned", label: "Words and habits to avoid", type: "list", hint: "Crutch words, overused gestures, anything a beta reader flagged." },
      { id: "colors", label: "Signature imagery", type: "textarea", hint: "Recurring colors, objects, weather, motifs and what each one signals." }
    ]
  },
  glossary: {
    id: "glossary", title: "Glossary",
    guide: "Every invented or specialized term, with its spelling fixed. Include pronunciation if it is not obvious. This is the section an editor will thank you for.",
    entries: { label: "Term", fields: [
      { id: "term", label: "Term", type: "text" },
      { id: "definition", label: "Definition", type: "textarea" },
      { id: "usage", label: "Usage note", type: "text", hint: "Who says it, capitalized or not, plural form." }
    ] }
  },
  series: {
    id: "series", title: "Series and Future",
    guide: "What this installment sets up and does not pay off. Open threads, promises to the reader, seeds for later. If this is the only installment, say so and note anything you deliberately left unexplained.",
    fields: [
      { id: "plan", label: "Series plan", type: "textarea", hint: "How many installments, what each one is about in a sentence." },
      { id: "threads", label: "Open threads carried forward", type: "list" },
      { id: "secrets", label: "Secrets the audience does not know yet", type: "list", hint: "And in which installment each is revealed." },
      { id: "spinoffs", label: "Spin-off or adaptation ideas", type: "textarea" }
    ]
  }
};

/* Medium-specific sections */
const NOVEL_STRUCTURE = {
  id: "structure", title: "Structure and Plot",
  guide: "Decide the shape before the chapters. Point of view and tense are the two choices hardest to change later. The beat list should be the spine only: the events that, if removed, would collapse the story.",
  fields: [
    { id: "pov", label: "Point of view and tense", type: "textarea", hint: "First or third, single or rotating, past or present. If rotating, who gets chapters and in what order." },
    { id: "length", label: "Target length", type: "text", hint: "Word count range for the genre and the chapter range you will hold to." },
    { id: "frame", label: "Framing device, if any", type: "textarea", hint: "A narrator telling the story, documents, a story within a story." },
    { id: "acts", label: "Act or part structure", type: "textarea", hint: "Three acts, four parts, days, seasons; name the turning point that ends each." },
    { id: "beats", label: "Spine beats", type: "list", hint: "One per line, in order. Inciting incident, point of no return, midpoint reversal, dark moment, climax, resolution." },
    { id: "ending", label: "Ending", type: "textarea", hint: "Write the last scene in two sentences. If you cannot, the outline is not done." }
  ]
};
const NOVEL_CHAPTERS = {
  id: "chapters", title: "Chapter Outline",
  guide: "One entry per chapter. The purpose line is the test: if a chapter has no purpose you can state in one sentence, it is two chapters or none.",
  entries: { label: "Chapter", fields: [
    { id: "number", label: "Number and title", type: "text" },
    { id: "pov", label: "POV character", type: "text" },
    { id: "when", label: "When and where", type: "text" },
    { id: "purpose", label: "Purpose", type: "textarea", hint: "What changes by the end of this chapter." },
    { id: "beats", label: "Beats", type: "list" },
    { id: "ends", label: "Last line or image", type: "text" }
  ] }
};

const SCREEN_FORMAT = {
  id: "format", title: "Format and Engine",
  guide: "A feature is one story; a series is a machine that makes stories. Say which this is. For a series, the engine is the situation that generates a new episode every week without the premise changing; if you cannot describe it in two sentences, the series will run out of episodes.",
  fields: [
    { id: "format", label: "Format", type: "text", hint: "Feature, limited series, ongoing series, short, animated." },
    { id: "runtime", label: "Runtime or episode length", type: "text" },
    { id: "engine", label: "Series engine", type: "textarea", hint: "For a series: the situation that generates episodes. For a feature: the central dramatic question." },
    { id: "structure", label: "Act structure", type: "textarea", hint: "Feature: three or four acts with page targets. Series: cold open, acts, tag; where the breaks fall." },
    { id: "pilot", label: "Pilot or opening", type: "textarea", hint: "What the first twelve minutes must establish and the question they must leave open." },
    { id: "visual", label: "Visual style and tone references", type: "textarea", hint: "Films and shows the look should sit beside. Palette, camera, pace." },
    { id: "budget", label: "Scale and practical limits", type: "textarea", hint: "Number of locations, effects, cast size. Write to what can be made." }
  ]
};
const SCREEN_EPISODES = {
  id: "episodes", title: "Season or Sequence Outline",
  guide: "For a series: one entry per episode with its A, B and C stories. For a feature: one entry per sequence (roughly eight). Each entry should move the season arc by one notch; an episode that could be aired in any order is filler.",
  entries: { label: "Episode / Sequence", fields: [
    { id: "number", label: "Number and title", type: "text" },
    { id: "a", label: "A story", type: "textarea" },
    { id: "b", label: "B and C stories", type: "textarea" },
    { id: "arc", label: "Season arc movement", type: "textarea", hint: "What the audience knows at the end that they did not at the start." },
    { id: "button", label: "Act-out or closing image", type: "text" }
  ] }
};
const SCREEN_CASTING = {
  id: "casting", title: "Casting and Performance Notes",
  guide: "Not who you want to cast, but what the role demands: age range, physicality, the one quality the actor must have. These notes go to a casting director and keep the character consistent across writers.",
  entries: { label: "Role", fields: [
    { id: "name", label: "Character", type: "text" },
    { id: "range", label: "Age range and type", type: "text" },
    { id: "quality", label: "The essential quality", type: "textarea" },
    { id: "notes", label: "Performance notes", type: "textarea", hint: "Speech rhythm, physical habit, what they do when they lie." }
  ] }
};

const COMIC_FORMAT = {
  id: "format", title: "Format and Visual Language",
  guide: "Comics are built in pages, and pages come in fixed counts. Decide the format first because it sets the page budget, and the page budget sets how much story fits. Then settle the visual grammar: how many panels a page usually carries, where splash pages are allowed, how time passes between panels.",
  fields: [
    { id: "format", label: "Format", type: "text", hint: "Single issue, miniseries, ongoing, original graphic novel, webcomic (vertical scroll?)." },
    { id: "pages", label: "Page count and issue count", type: "text" },
    { id: "artstyle", label: "Art style references", type: "textarea", hint: "Artists and books the look should sit beside. Line weight, rendering, realism." },
    { id: "palette", label: "Color approach", type: "textarea", hint: "Full color, limited palette, black and white; what each color signals." },
    { id: "panels", label: "Panel and page conventions", type: "list", hint: "One per line: default grid, when to break it, splash page rules, gutters, how flashbacks are drawn." },
    { id: "lettering", label: "Lettering conventions", type: "list", hint: "Balloon styles for thought, shouting, radio, magic; caption boxes; sound effect rules." },
    { id: "script", label: "Script format", type: "text", hint: "Full script, plot-first (Marvel method), or hybrid; who the script is written for." }
  ]
};
const COMIC_DESIGNS = {
  id: "designs", title: "Character Design Sheets",
  guide: "The artist draws from this page, so it is visual, not psychological. Silhouette first: a reader should know the character from their outline. Then the fixed details that must stay the same from panel to panel, and the costume rules.",
  entries: { label: "Design", fields: [
    { id: "name", label: "Character", type: "text" },
    { id: "silhouette", label: "Silhouette and build", type: "textarea" },
    { id: "fixed", label: "Fixed details", type: "list", hint: "Scar placement, which hand, jewelry, hair; things that must never drift." },
    { id: "costume", label: "Costume and variants", type: "textarea" },
    { id: "expressions", label: "Signature expressions and gestures", type: "textarea" },
    { id: "references", label: "Reference images or notes", type: "textarea" }
  ] }
};
const COMIC_ISSUES = {
  id: "issues", title: "Issue Breakdown",
  guide: "One entry per issue or chapter. Give each a page range, its cliffhanger, and the one image it is built around. If you are writing full script, the page-by-page goes here too.",
  entries: { label: "Issue / Chapter", fields: [
    { id: "number", label: "Number and title", type: "text" },
    { id: "pages", label: "Page range", type: "text" },
    { id: "summary", label: "Summary", type: "textarea" },
    { id: "image", label: "The key image", type: "text", hint: "The one panel or splash the issue exists to deliver." },
    { id: "cliff", label: "Last page", type: "textarea" },
    { id: "pagebypage", label: "Page-by-page beats", type: "list", hint: "One line per page, optional." }
  ] }
};

const GAME_DESIGN = {
  id: "design", title: "Game and Narrative Design",
  guide: "Story in a game lives inside what the player does. Write the core loop first, the thing the player repeats every few minutes, then show how the story is delivered through it rather than around it. Decide early how much the player can change: a branching story is three stories' worth of writing.",
  fields: [
    { id: "genre", label: "Game genre and platform", type: "text" },
    { id: "loop", label: "Core loop", type: "textarea", hint: "What the player does, over and over, in one paragraph." },
    { id: "avatar", label: "Player character", type: "textarea", hint: "Fixed character, customizable, or silent? How much personality the writing can give them." },
    { id: "structure", label: "Narrative structure", type: "textarea", hint: "Linear, branching, hub-based, emergent. Where choice exists and what it changes." },
    { id: "delivery", label: "How story is delivered", type: "list", hint: "One per line: cutscenes, in-game dialogue, environmental storytelling, codex entries, audio logs, item descriptions." },
    { id: "mechanics", label: "Mechanics tied to story", type: "textarea", hint: "Systems that mean something: a magic that costs memory, a reputation that closes doors." },
    { id: "art", label: "Art direction and references", type: "textarea" }
  ]
};
const GAME_QUESTS = {
  id: "quests", title: "Quests, Missions and Levels",
  guide: "One entry per quest, mission or level. Each needs a player goal, a story reason, and what changes in the world when it is done. Mark which are required for the main path and which are optional.",
  entries: { label: "Quest / Level", fields: [
    { id: "name", label: "Name", type: "text" },
    { id: "where", label: "Location", type: "text" },
    { id: "goal", label: "Player goal", type: "textarea" },
    { id: "story", label: "Story purpose", type: "textarea" },
    { id: "branches", label: "Choices and outcomes", type: "textarea", hint: "What the player can decide and what each decision changes." },
    { id: "required", label: "Main path or optional?", type: "text" },
    { id: "unlocks", label: "What it unlocks or changes", type: "textarea" }
  ] }
};
const GAME_LORE = {
  id: "lore", title: "Lore Codex",
  guide: "The in-fiction documents the player can find: histories, letters, bestiary entries, item descriptions. Write them in the world's own voice, as a character or institution would write them, and note where the player finds each one.",
  entries: { label: "Codex entry", fields: [
    { id: "title", label: "Title", type: "text" },
    { id: "type", label: "Type", type: "text", hint: "History, letter, bestiary, item, audio log, inscription." },
    { id: "found", label: "Where the player finds it", type: "text" },
    { id: "text", label: "Text", type: "textarea", hint: "In the world's voice." },
    { id: "reveals", label: "What it reveals", type: "textarea" }
  ] }
};
const GAME_DIALOGUE = {
  id: "dialogue", title: "Dialogue and Systems",
  guide: "Rules for how characters speak in a system that will reuse lines: barks, greetings, reactions to player state. Decide what the dialogue system can do before writing lines it cannot deliver.",
  fields: [
    { id: "system", label: "Dialogue system", type: "textarea", hint: "Dialogue wheel, branching tree, cinematic, text-only; voice acted or not." },
    { id: "barks", label: "Bark and ambient rules", type: "list", hint: "Categories of repeated lines each character needs: combat, idle, greeting, reaction to player reputation." },
    { id: "state", label: "Player state the writing must react to", type: "list", hint: "Faction standing, quest flags, companions present, time of day." },
    { id: "localization", label: "Localization notes", type: "textarea", hint: "Puns, dialect, names that must not be translated." }
  ]
};

const TABLE_SYSTEM = {
  id: "system", title: "System and Campaign Frame",
  guide: "A tabletop bible serves two readers: players, who may see only part of it, and the game master, who sees all of it. Say which ruleset you are using and what you are changing. Decide the campaign frame (why these characters are together, what they do between sessions) before anything else; it does the work a premise does in a novel.",
  fields: [
    { id: "ruleset", label: "Ruleset", type: "text", hint: "Existing system and edition, or original." },
    { id: "scope", label: "Scope", type: "text", hint: "One-shot, short arc, full campaign, open sandbox; expected number of sessions." },
    { id: "frame", label: "Campaign frame", type: "textarea", hint: "Why the party exists, who they answer to, what a typical session looks like." },
    { id: "houserules", label: "House rules and hacks", type: "list", hint: "One per line. Every change to the base system, with why." },
    { id: "tone", label: "Tone and table expectations", type: "textarea", hint: "Lethality, player-versus-player, how dark it gets." },
    { id: "safety", label: "Safety tools and lines", type: "textarea", hint: "Lines and veils, X-card or equivalent, topics off the table." }
  ]
};
const TABLE_PRIMER = {
  id: "primer", title: "Player-Facing Setting Primer",
  guide: "Everything a player is allowed to know before session one, written to be handed out. Keep it to what a character born in this world would know. Secrets go in the GM section, never here.",
  fields: [
    { id: "pitch", label: "The pitch to players", type: "textarea", hint: "Three sentences that make someone want to play." },
    { id: "known", label: "What everyone knows", type: "textarea", hint: "Common knowledge of the world, its powers, its dangers." },
    { id: "options", label: "Character options", type: "list", hint: "Playable peoples, classes, backgrounds, factions a character can belong to." },
    { id: "hooks", label: "Character hooks", type: "list", hint: "Ready-made reasons a character is here, for players to pick from." },
    { id: "handouts", label: "Handouts", type: "list", hint: "Maps, letters, documents the players receive, and when." }
  ]
};
const TABLE_GM = {
  id: "gm", title: "GM-Only Truths",
  guide: "The secrets behind the setting: what is really going on, who is lying, what the villain plans if the party does nothing. Write the villain's timeline as if the players never show up; then the campaign is what happens when they do.",
  fields: [
    { id: "truth", label: "What is really going on", type: "textarea" },
    { id: "villain", label: "Antagonist plan and timeline", type: "list", hint: "One per line, dated: what the antagonist does if unopposed." },
    { id: "secrets", label: "Secrets by NPC or faction", type: "list" },
    { id: "clocks", label: "Clocks and consequences", type: "list", hint: "Things that advance when the party is slow or fails." }
  ]
};
const TABLE_NPCS = {
  id: "npcs", title: "NPCs",
  guide: "One entry per recurring non-player character. The GM needs a voice to play at the table and a want to improvise from, more than a biography. Include what the NPC will do if the party asks for help, and what they will do if crossed.",
  entries: { label: "NPC", fields: [
    { id: "name", label: "Name", type: "text" },
    { id: "role", label: "Role and faction", type: "text" },
    { id: "voice", label: "Voice at the table", type: "textarea", hint: "A phrase, a mannerism, an accent note." },
    { id: "wants", label: "Wants", type: "textarea" },
    { id: "help", label: "If asked for help", type: "textarea" },
    { id: "crossed", label: "If crossed", type: "textarea" },
    { id: "stats", label: "Stats or stat block reference", type: "text" }
  ] }
};
const TABLE_ADVENTURES = {
  id: "adventures", title: "Adventures and Encounters",
  guide: "One entry per adventure, arc or set-piece encounter. Each needs a hook the party will actually bite on, the obstacle, at least two ways through, and what changes in the world afterward. Plan for the party doing the unexpected: note what happens if they skip it.",
  entries: { label: "Adventure / Encounter", fields: [
    { id: "name", label: "Name", type: "text" },
    { id: "hook", label: "Hook", type: "textarea" },
    { id: "where", label: "Location and map", type: "text" },
    { id: "obstacle", label: "Obstacle or opposition", type: "textarea" },
    { id: "paths", label: "Ways through", type: "list", hint: "At least two: fight, talk, sneak, trade, something else." },
    { id: "reward", label: "Rewards and consequences", type: "textarea" },
    { id: "skipped", label: "If the party skips it", type: "textarea" }
  ] }
};

const MEDIA = {
  novel: {
    id: "novel", label: "Novel", icon: "book",
    blurb: "Long-form prose. Built around point of view, chapter structure and a word count the market will accept.",
    sections: [COMMON.overview, NOVEL_STRUCTURE, COMMON.world, COMMON.factions, COMMON.characters, COMMON.locations, COMMON.timeline, NOVEL_CHAPTERS, COMMON.style, COMMON.glossary, COMMON.series]
  },
  screen: {
    id: "screen", label: "Film / TV Script", icon: "clapper",
    blurb: "Feature or series. Built around an engine that generates episodes, act breaks, and what can be shot.",
    sections: [COMMON.overview, SCREEN_FORMAT, COMMON.world, COMMON.factions, COMMON.characters, SCREEN_CASTING, COMMON.locations, COMMON.timeline, SCREEN_EPISODES, COMMON.style, COMMON.glossary, COMMON.series]
  },
  comic: {
    id: "comic", label: "Comic / Graphic Novel", icon: "panels",
    blurb: "Story told in pages and panels. Built around a page budget, a visual grammar, and design sheets an artist can draw from.",
    sections: [COMMON.overview, COMIC_FORMAT, COMMON.world, COMMON.factions, COMMON.characters, COMIC_DESIGNS, COMMON.locations, COMMON.timeline, COMIC_ISSUES, COMMON.style, COMMON.glossary, COMMON.series]
  },
  game: {
    id: "game", label: "Video Game", icon: "controller",
    blurb: "Story inside play. Built around a core loop, the shape of player choice, and lore the player discovers.",
    sections: [COMMON.overview, GAME_DESIGN, COMMON.world, COMMON.factions, COMMON.characters, COMMON.locations, COMMON.timeline, GAME_QUESTS, GAME_DIALOGUE, GAME_LORE, COMMON.style, COMMON.glossary, COMMON.series]
  },
  tabletop: {
    id: "tabletop", label: "Tabletop Game", icon: "dice",
    blurb: "A world for other people to play in. Built around a ruleset, what players may know, and what only the GM knows.",
    sections: [COMMON.overview, TABLE_SYSTEM, TABLE_PRIMER, COMMON.world, COMMON.factions, TABLE_GM, TABLE_NPCS, COMMON.locations, COMMON.timeline, TABLE_ADVENTURES, COMMON.style, COMMON.glossary, COMMON.series]
  }
};
