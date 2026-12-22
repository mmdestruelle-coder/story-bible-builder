/* ============================================================
   Story Bible Builder — SECTIONS (the bones)
   ------------------------------------------------------------
   This file is content, not code. Edit it freely.

   Each medium lists its major sections in order. A section has:
     id      unique key within the medium (saved data uses it)
     title   heading in the nav and the compiled bible
     guide   how to fill it in, shown above the fields
     fields  single-entry fields, e.g. a notes box      -- OR --
     entries { label, fields } for a repeatable sheet
             (characters, locations, chapters...) the user
             can add many of

   Field types: "text" (one line), "textarea" (paragraphs),
                "list" (one item per line).
   Optional on a field: hint (grey helper text).

   A section with type: "images" is a repeatable sheet whose
   entries also carry a picture (stored shrunk, in the browser).
   The Characters section below is the worked example of a
   repeatable sheet. sections.reference.js holds fuller field
   lists for every section if you want to borrow from them.
   ============================================================ */

/* A placeholder every bare section starts with. Replace it. */
const NOTES = [
  { id: "notes", label: "Notes", type: "textarea", hint: "Fields for this section are still to be designed. Use this box in the meantime." }
];

/* ---- Sections shared by every medium ---- */
const COMMON = {
  overview: { id: "overview", title: "Overview",
    guide: "The shortest true description of the project: title, logline, premise, genre, audience, tone. Everything else in the bible should agree with this page.",
    fields: NOTES },
  world: { id: "world", title: "World",
    guide: "The place and time as a visitor would experience it, and the rules that never bend. If there is magic or invented technology, state what it costs and what it cannot do.",
    fields: NOTES },
  factions: { id: "factions", title: "Factions and Institutions",
    guide: "Every group that can act as a unit: governments, families, gangs, churches, companies. Give each a want and a fear.",
    fields: NOTES },
  characters: { id: "characters", title: "Characters",
    guide: "One sheet per named character. Fill the leads completely; for minor characters a name, a role and one distinguishing detail are enough.",
    entries: { label: "Character", fields: [
      { id: "name", label: "Name (and aliases)", type: "text" },
      { id: "role", label: "Role in the story", type: "text", hint: "Protagonist, antagonist, ally, mentor, foil, minor." },
      { id: "appearance", label: "Appearance", type: "textarea", hint: "The three details a reader would notice first." },
      { id: "want", label: "Want", type: "textarea", hint: "The concrete goal they chase." },
      { id: "need", label: "Need", type: "textarea", hint: "What would actually fix them." },
      { id: "voice", label: "Voice and manner", type: "textarea" },
      { id: "backstory", label: "Backstory", type: "textarea", hint: "Only what explains their behavior in this story." },
      { id: "relationships", label: "Relationships", type: "list", hint: "One per line." }
    ] } },
  locations: { id: "locations", title: "Locations",
    guide: "Any place where a scene happens more than once, or where something irreversible occurs.",
    fields: NOTES },
  images: { id: "images", title: "Reference Images", type: "images",
    guide: "Pictures to work from: a vehicle, a face, a street, a costume. Upload the picture and write what it is for and what your version keeps or changes.",
    entries: { label: "Reference", fields: [
      { id: "title", label: "What this is", type: "text" },
      { id: "notes", label: "Notes", type: "textarea", hint: "What to keep from the reference, what to change, anything else." }
    ] } },
  timeline: { id: "timeline", title: "Timeline",
    guide: "Backstory and story events, dated, even if the dates never appear on the page. Most continuity errors are timeline errors.",
    fields: NOTES },
  structure: { id: "structure", title: "Structure and Plot",
    guide: "The shape of the story: how it is divided, the beats that cannot be removed, and how it ends.",
    fields: NOTES },
  style: { id: "style", title: "Style Guide",
    guide: "The rules you will forget by chapter thirty: spellings, dialect, punctuation, formatting, recurring imagery.",
    fields: NOTES },
  glossary: { id: "glossary", title: "Glossary",
    guide: "Every invented or specialized term with its spelling fixed.",
    fields: NOTES },
  series: { id: "series", title: "Series and Future",
    guide: "What this installment sets up and does not pay off: open threads, secrets, seeds for later.",
    fields: NOTES }
};

/* ---- Generic section order, used by every medium for now ----
   When a medium needs its own sections, give it its own list here
   (sections.reference.js has medium-specific drafts to start from). */
const GENERIC = [
  COMMON.overview,
  COMMON.world,
  COMMON.factions,
  COMMON.characters,
  COMMON.locations,
  COMMON.images,
  COMMON.timeline,
  COMMON.structure,
  COMMON.style,
  COMMON.glossary,
  COMMON.series
];

/* ---- The five media ---- */
const MEDIA = {
  novel:    { id: "novel",    label: "Novel",                 blurb: "Long-form prose.",                       sections: GENERIC },
  screen:   { id: "screen",   label: "Film / TV Script",      blurb: "Feature or series for the screen.",      sections: GENERIC },
  comic:    { id: "comic",    label: "Comic / Graphic Novel", blurb: "Story told in pages and panels.",        sections: GENERIC },
  game:     { id: "game",     label: "Video Game",            blurb: "Story inside play.",                     sections: GENERIC },
  tabletop: { id: "tabletop", label: "Tabletop Game",         blurb: "A world for other people to play in.",   sections: GENERIC }
};
