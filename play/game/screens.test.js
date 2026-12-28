// Opens the fight screen against every enemy of the built data at three levels, in a real browser, and reports any that fails.
// Run after any change to ui/fight-view.js, ui/kit.js or the data:  node play/game/screens.test.js [folder with index.html]
// Needs Playwright with its browser (present in the cloud sessions; elsewhere: npm i playwright).
'use strict';
const path = require('path'); const { chromium } = require('playwright');
(async () => { const page = path.resolve(process.argv[2] || __dirname, 'index.html');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  await p.goto('file://' + page + '?fast=1'); await p.waitForTimeout(500);
  const ids = await p.evaluate(() => Object.keys(Fight.FOES)); const bad = [];
  for (const id of ids) for (const lvl of [0, 4, 8]) { const before = errs.length;
    const r = await p.evaluate(async ([id, lvl]) => { const S = Run.newRun(7, Object.keys(Run.D.heroes)[0]); Run.takeRoad(S, 0); let msg = null;
      const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(el);
      try { Fight.begin(S, id, lvl, {}); const v = FightView.mount(el, S, { art: () => null, fast: true, you: { name: 'x', fig: null }, place: null, terms: null, onEnd() {} });
        await new Promise(r => setTimeout(r, 200)); if (!el.querySelector('.gv')) msg = 'nothing was drawn'; v.destroy(); } catch (e) { msg = (e.stack || e.message).split('\n').slice(0, 3).join(' | '); }
      el.remove(); return msg; }, [id, lvl]);
    if (r || errs.length > before) bad.push(`${id} at level ${lvl}: ${r || errs[errs.length - 1]}`); }
  await b.close(); console.log(`${ids.length} enemies at 3 levels: ${ids.length * 3 - bad.length} of ${ids.length * 3} fight screens opened.`);
  if (bad.length) { console.log(bad.slice(0, 12).join('\n')); process.exit(1); } })();
