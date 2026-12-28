// A sample bible for screenshots and checks: an invented story, "The Lantern Road".
// Used by tools/shots.js. Shape is the v3 shape app.js describes at the top.
const now = Date.now();
const it = (o) => Object.assign({ _id: Math.random().toString(36).slice(2, 9) }, o);
module.exports = { v: 3, current: 'seed1', projects: [{ id: 'seed1', title: 'The Lantern Road', medium: 'novel', author: 'Ines Calloway', created: now, updated: now, bible: {
  overview: {
    premise: { _done: true, title: 'The Lantern Road', logline: 'A canal pilot who can hear drowned towns must guide a grieving engineer to the one city the water never took.', premise: 'Forty years after the levees failed, the canal pilots are the only people who still cross the drowned country. Ines Calloway is the best of them, and the only one who hears the towns below. When an engineer from the dry cities hires her to find Alder, the one city the water never took, she has to decide whether the drowned want it found.', ending: 'She finds Alder. She does not tell him.' },
    genre: { _done: true, genre: 'Literary fantasy', audience: 'Adult', length: '95,000', comps: 'Piranesi · The Buried Giant' },
    themes: { themes: 'What we owe the dead; whether a map is a kind of lie.' },
    tone: { _done: true, tone: 'Quiet, damp, stubborn', promise: 'A journey, a mystery under the water, and one honest answer at the end.' },
    seriesnote: { standalone: 'A single book' }
  },
  world: {
    setting: { _done: true, where: 'The drowned country: what was a river delta, now a canal grid between ruined towns', when: 'Forty years after the Failure', feel: 'Everything is wet and everything is quiet. Sound carries over the water for miles, so people speak low.' },
    history: { sets: [], items: [ it({ _done: true, name: 'The Failure', when: '40 years before the book', happened: 'The levees went in one night. Nobody agrees on why.', believed: 'That the engineers knew.' }), it({ name: 'The pilots\u2019 charter', when: '31 years before', happened: 'The dry cities licensed the canal pilots and stopped pretending the delta would be drained.' }) ] },
    maps: { sets: [], items: [] }, society: {}, language: {}, rules: { _done: true, bite: 'A pilot never names a drowned town aloud on the water.' }
  },
  characters: {
    protagonists: { _done: true, sets: [], items: [ it({ _done: true, name: 'Ines Calloway', role: 'Lead · canal pilot', age: '44', species: 'Human', home: 'The pilot house at Mile 9', height: '5\u20197\u201d, ropey, wide-shouldered from the pole', hair: 'Grey-black, cropped', eyes: 'Brown', marks: 'A scar across the left palm she never explains', moves: 'Never hurries. Stands with her weight on one hip, like the deck is tilting.', voicesound: 'Low, flat, canal-delta vowels', casual: 'Oilskin, wool, boots that have never been dry', tell1: 'She counts under her breath when the water is quiet.', want: 'To keep the canal open one more season.', need: 'To stop listening to the drowned.', flaw: 'She waits.', voice: 'Short sentences. Never says please.', tell: 'The pole, worn pale where her hands go', arc: 'From the woman who keeps the dead company to the woman who lets one town stay lost.', first: 'Ch 1', last: 'Ch 24' }) ] },
    antagonists: { sets: [], items: [ it({ name: 'The Harbor Office', role: 'Antagonist · institution', want: 'Alder found and drained.' }) ] },
    secondary: { _done: true, sets: [], items: [ it({ _done: true, name: 'Tobias Reyn', role: 'Engineer · the client', age: '38', want: 'To find his wife\u2019s town.', need: 'To bury her.', voice: 'Precise, apologetic, asks too many questions.' }) ] },
    supporting: { sets: ['Pilots of Mile 9'], items: [ it({ _set: 'Pilots of Mile 9', name: 'Old Pell', role: 'Mentor · retired pilot' }), it({ _set: 'Pilots of Mile 9', name: 'Dory', role: 'Apprentice' }) ] },
    walkons: { sets: [], items: [] }
  },
  locations: {
    regions: { sets: [], items: [ it({ _done: true, name: 'The drowned country', kind: 'Region' }) ] },
    districts: { sets: [], items: [] },
    buildings: { _done: true, sets: [], items: [ it({ _done: true, name: 'The pilot house at Mile 9', kind: 'Home · stilt house', in: 'The drowned country', see: 'A lantern on a pole, lit whether anyone is home or not', sounds: 'Water against the stilts; the bell buoy at Mile 10', smells: 'Lamp oil, wet rope, river', rooms: 'One room and a loft. The chart table takes half of it.', happens: 'Opening; the night Reyn arrives; the last scene.' }) ] },
    wild: { sets: [], items: [] }
  },
  timeline: {
    before: { sets: [], items: [ it({ when: 'Year 0', what: 'The Failure', era: 'An era or part heading' }), it({ when: 'Year 0, the night', what: 'The levees go', changes: 'Everything.' }), it({ when: 'Year 9', what: 'The pilots\u2019 charter', chapter: 'Backstory' }) ] },
    during: { _done: true, sets: [], items: [ it({ when: 'Part One', what: 'Low Water', era: 'An era or part heading' }), it({ _done: true, when: 'Day 1 · dawn', what: 'Reyn arrives at Mile 9', where: 'The pilot house at Mile 9', who: 'Ines, Tobias Reyn', chapter: 'Ch 1', changes: 'The season Ines planned to spend alone is over.' }), it({ when: 'Day 3', what: 'The bell buoy stops ringing', chapter: 'Ch 4', changes: 'The drowned have noticed.' }), it({ when: 'Part Two', what: 'The Cut', era: 'An era or part heading' }), it({ when: 'Day 9 · night', what: 'Ines hears Alder for the first time', chapter: 'Ch 12 · midpoint' }) ] },
    after: { sets: [], items: [] }
  },
  structure: {
    shape: { _done: true, shape: 'Three acts', parts: 'Act I \u00b7 Low Water\nAct II \u00b7 The Cut\nAct III \u00b7 Alder', turns: 'Inciting: Reyn arrives (ch 1). Midpoint: she hears Alder (ch 12). Dark moment: Pell drowns (ch 19). Climax: she finds it (ch 23).' },
    chapters: { _done: true, sets: [], items: [ it({ title: '1 \u00b7 The lantern', pov: 'Ines', part: 'Act I \u00b7 Low Water', happens: 'Reyn comes up the canal at dawn with a chart she knows is wrong.', purpose: 'Opening image; the lie of the map.' }), it({ title: '2 \u00b7 Terms', pov: 'Ines', part: 'Act I \u00b7 Low Water' }), it({ title: '3 \u00b7 The engineer\u2019s wife', pov: 'Reyn', part: 'Act I \u00b7 Low Water' }), it({ title: '4 \u00b7 The buoy', pov: 'Ines', part: 'Act I \u00b7 Low Water' }), it({ title: '8 \u00b7 The Cut', pov: 'Ines', part: 'Act II \u00b7 The Cut' }), it({ title: '12 \u00b7 Alder, heard', pov: 'Ines', part: 'Act II \u00b7 The Cut' }), it({ title: '23 \u00b7 Alder', pov: 'Ines', part: 'Act III \u00b7 Alder' }) ] },
    threads: { sets: [], items: [ it({ name: 'The wrong chart', short: 'Whose map is it, and why is Alder on it' }) ] },
    loose: { sets: [], items: [] }
  },
  glossary: {
    terms: { _done: true, sets: [], items: [ it({ term: 'the drowned', kind: 'Phrase', means: 'The towns under the water, and the people. Pilots never say which.', from: 'Pilot usage' }), it({ term: 'Mile 9', kind: 'Place', means: 'Ines\u2019s pilot house; the last lit station before the Cut', from: 'Locations' }), it({ term: 'the Cut', kind: 'Place', means: 'The deep channel where the river used to be', from: 'World \u203a Geography' }) ] },
    naming: { sets: [], items: [] }, say: { sets: [], items: [] }
  },
  style: { voice: { _done: true, pov: 'Third person, close, past tense. Ines, with four chapters from Reyn.', never: 'Explains the hearing. Describes water for more than a sentence.', sample: 'The lantern was lit when she came back, which meant nothing; she lit it before she left. She tied up and did not go in.' }, dialogue: {}, conventions: { spelling: 'US', breaks: 'Three asterisks' }, words: { sets: [], items: [ it({ use: 'the drowned', not: 'the dead', why: 'Nobody in the delta says dead.' }) ] } }
} }] };
