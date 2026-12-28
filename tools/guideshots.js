// Screenshots for the How to Use page, from the sample bible. Run: node tools/guideshots.js
const { chromium } = require('playwright'); const path = require('path'); const seed = require('./seed.js');
const root = 'file://' + path.resolve(__dirname, '..') + '/'; const img = (n) => path.resolve(__dirname, '../img/guide-' + n + '.png');
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: 'dark', deviceScaleFactor: 1.25 }); const p = await c.newPage();
  await p.goto(root + 'builder.html'); await p.evaluate(s => { localStorage.setItem('story-bible-builder-v1', JSON.stringify(s)); localStorage.setItem('sbb-guide-me', '1'); localStorage.setItem('sbb-advanced-open', '1'); }, seed);
  await p.goto(root + 'guide.html'); await p.goto(root + 'builder.html#library'); await p.waitForTimeout(300);
  // 1 the My bibles form with the medium list open
  await p.selectOption('#newMedium', 'tv'); await (await p.$('#newForm')).screenshot({ path: img('start') });
  await p.goto(root + 'builder.html#novel'); await p.waitForTimeout(300);
  // 2 rail
  await p.screenshot({ path: img('rail'), clip: { x: 40, y: 230, width: 260, height: 560 } });
  // 3 pills + rows (Characters)
  await p.click('#rail button[data-i="4"]'); await p.waitForTimeout(200); await p.screenshot({ path: img('pills'), clip: { x: 300, y: 230, width: 940, height: 420 } });
  // 4 sheet open with Guide me
  await p.click('[data-open]'); await p.waitForTimeout(200); const sw = await p.$('[data-guide]'); const box = await sw.boundingBox(); await p.evaluate(y => window.scrollTo(0, y - 420), box.y);
  await p.waitForTimeout(150); await p.screenshot({ path: img('guide'), clip: { x: 300, y: 300, width: 940, height: 460 } });
  // 5 save section + ring
  await (await p.$('.savebar')).screenshot({ path: img('save') });
  await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: img('ring'), clip: { x: 960, y: 70, width: 300, height: 82 } });
  // 6 cover step
  await p.click('#compileBtn'); await p.waitForTimeout(200); await (await p.$('#cover')).screenshot({ path: img('cover') });
  await p.click('#cvBuild'); await p.waitForTimeout(400); await p.screenshot({ path: img('compiled'), clip: { x: 300, y: 300, width: 680, height: 520 } });
  // 7 backup
  await p.click('#backBtn'); await (await p.$('#backup')).screenshot({ path: img('backup') });
  await b.close();
})();
