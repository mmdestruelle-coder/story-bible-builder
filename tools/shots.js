// Retakes the landing-page screenshots from the builder itself.
// Run from the repo root:  node tools/shots.js   (needs: npm i -D playwright)
const { chromium } = require('playwright');
const path = require('path');
const root = 'file://' + path.resolve(__dirname, '..') + '/';
const img = (n) => path.resolve(__dirname, '../img/' + n);
const seed = { v: 2, current: 'seed1', projects: [{ id: 'seed1', title: 'The Lantern Road', medium: 'novel', created: Date.now(), updated: Date.now(), bible: {
  overview: { notes: 'Working title: The Lantern Road\nLogline: A canal pilot who can hear drowned towns must guide a grieving engineer to the one city the water never took.\nGenre: literary fantasy. Audience: adult.' },
  characters: [{ name: 'Ines Calloway', role: 'Protagonist', appearance: "Weathered hands, a pilot's squint, a scar across the left palm she never explains.", want: 'To keep the canal open one more season.', need: 'To stop listening to the drowned.', voice: 'Short sentences. Never says please.' }]
} }] };
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: 'dark', deviceScaleFactor: 1.25 });
  const p = await c.newPage();
  await p.goto(root + 'builder.html');
  await p.evaluate(s => localStorage.setItem('story-bible-builder-v1', JSON.stringify(s)), seed);
  await p.goto(root + 'guide.html'); await p.goto(root + 'builder.html#novel'); await p.waitForTimeout(400);   // a real navigation, so the seed is read

  // Hero: the Characters section with a sheet open
  await p.click('.rail button[data-i="3"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: img('builder-section.png') });

  // Step 1: the Builder menu open
  await p.click('.dd-btn'); await p.waitForTimeout(200);
  await p.screenshot({ path: img('step-menu.png'), clip: { x: 640, y: 0, width: 640, height: 330 } });
  await p.keyboard.press('Escape');

  // Step 2: the section rail with two sections started
  await p.click('.rail button[data-i="0"]'); await p.waitForTimeout(200);
  await p.screenshot({ path: img('step-sections.png'), clip: { x: 0, y: 150, width: 640, height: 370 } });

  // Step 3: the Compile button, then the compiled document
  await p.screenshot({ path: img('step-compile.png'), clip: { x: 860, y: 95, width: 420, height: 150 } });
  await p.click('#compileBtn'); await p.waitForTimeout(300);
  await p.screenshot({ path: img('builder-compiled.png') });
  await b.close();
})();
