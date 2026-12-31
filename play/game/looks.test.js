// A thing with several paintings has one and the same for a whole run, in both modes: before a fight, in it, after it, and after the page is loaded again; another run may show another.
//   node looks.test.js <game folder>
'use strict';
const { chromium } = require('playwright'), path = require('node:path'), url = require('node:url'), dir = path.resolve(process.argv[2] || __dirname); let bad = 0;
const say = (ok, what, more) => { console.log((ok ? 'ok   ' : 'BAD  ') + what + (ok ? '' : ' ' + JSON.stringify(more).slice(0, 700))); if (!ok) bad++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1534, height: 862 } }), errs = []; p.on('pageerror', e => errs.push(String(e)));
  const at = url.pathToFileURL(path.join(dir, 'index.html')).href + '?fast=1'; await p.goto(at); await p.waitForFunction(() => window.GAME && window.Kit);
  const many = await p.evaluate(() => Object.keys(GRAVITAS_FINAL.pictures).filter(n => !n.startsWith('card/') && (GRAVITAS_FINAL.pictures[n].more || []).length)); say(many.some(n => n.startsWith('enemy/')), `${many.length} things have several paintings`);
  const looks = () => p.evaluate(l => l.map(n => Kit.final(n).src).join(' '), many), diff = (x, y) => { const X = x.split(' '), Y = y.split(' '); return many.filter((n, i) => X[i] !== Y[i]); };
  for (const mode of ['journey', 'gauntlet']) {
    const begin = seed => p.evaluate(([mode, seed]) => { GAME.closeFight && GAME.fight && GAME.closeFight(); GAME.state = mode === 'gauntlet' ? Gauntlet.newRun(seed, 'sergeant') : Run.newRun(seed, 'sergeant'); }, [mode, seed]);
    const runs = []; for (const seed of [3, 4, 5, 6, 7]) { await begin(seed); runs.push(await looks()); } say(new Set(runs).size === runs.length, `${mode}: other runs, other paintings`, runs.length);
    await begin(3); say((await looks()) === runs[0], `${mode}: the same run begun again looks the same`, diff(await looks(), runs[0]));
    const off = []; for (let i = 0; i < 12; i++) { await p.evaluate(() => { Fight.rand(GAME.state); GAME.render(); }); const l = await looks(); if (l !== runs[0]) off.push(diff(l, runs[0])); } say(!off.length, `${mode}: the dice are rolled, and nobody changes`, off[0]);
    // the enemy announced on a sheet, and the same one in the fight
    const foe = many.filter(n => n.startsWith('enemy/')).map(n => n.slice(6)), seen = [];
    for (const id of foe.slice(0, 4)) { await begin(3); const r = await p.evaluate(id => { const before = Kit.final('enemy/' + id).src, S = GAME.state; Fight.rand(S); S.modal = null; S.queue = []; S.pending = null; Fight.begin(S, id, 1, {}); GAME.state = S; return [before, Kit.final('enemy/' + id).src, !!document.querySelector('.gv')]; }, id); if (r[0] !== r[1] || !r[2]) seen.push([id, r]); }
    say(!seen.length, `${mode}: whoever is announced is the one who is fought`, seen);
    await begin(3); await p.evaluate(() => { Fight.rand(GAME.state); GAME.render(); GAME.state = GAME.state; }); const S = await p.evaluate(() => JSON.stringify(GAME.state)); await p.goto(at); await p.waitForFunction(() => window.GAME && window.Kit); await p.evaluate(S => { GAME.state = JSON.parse(S); }, S); say((await looks()) === runs[0], `${mode}: a saved run looks the same when it is taken up again`, diff(await looks(), runs[0]));
  }
  say(!errs.length, 'no fault on the page', errs); await b.close(); console.log(bad ? `${bad} bad` : 'all good'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('BAD  ' + (e.stack || e)); process.exit(1); });
