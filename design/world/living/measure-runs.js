// Gravitas — the living land, step 1: whole runs by the game's own bot, before and after a change, on the same seeds.
//
//   node design/world/living/measure-runs.js run <game folder> <first seed> <count> <out.json> [character,character | all] [most days]
//       plays <count> runs for each character (seeds <first seed> onward) with play/game/sim.js and writes one row for each run.
//       Works on a game with or without the living land: what the living land adds is read only where it is there (Run.Troubles.probe).
//   node design/world/living/measure-runs.js table <before.json[,more.json]> [<after.json[,more.json]>]
//       one block for each character: runs, mean fights, mean moves, mean and median days (each mean with its standard error),
//       and, for a game with the living land, the share of runs that hear of a trouble, stand inside one, and so on.
//
// A run stops at <most days> (1200 unless given), so that a bot that never dies does not walk for ever.
// The mean of days and of moves has a long tail (a few runs last many hundreds of days, where the bot outlives its part of the map and walks):
// read the fights, the median, and the mean in which a run of more than 200 days counts as 200.
'use strict';
const fs = require('fs'), path = require('path');
const [mode, ...args] = process.argv.slice(2);

if (mode === 'run') {
  const [dir, first, count, out, only, mostDays] = args, GAME = path.resolve(dir);
  const world = require(path.join(GAME, 'data', 'index.js')), R = require(path.join(GAME, 'run.js')), Sim = require(path.join(GAME, 'sim.js'));
  Sim.onMap();
  const heroes = only && only !== 'all' ? only.split(',') : world.heroes, cap = +(mostDays || 1200), rows = [];
  for (const hero of heroes) for (let i = 0; i < +count; i++) {
    const seed = +first + i; let a = seed * 7919 + 1; const r = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
    const S = R.newRun(seed, hero); let err = null, n = 0;
    const live = { heard: new Set(), report: new Set(), inside: new Set(), worst: 0, retaken: 0, shut: 0, lost: 0, peace: 0, people: 0, fair: 0, firstNews: null, firstIn: null, twoWorst: 0, hotDays: 0, hardDays: 0, lastDay: 0 };
    for (; n < 40000 && !S.over && S.map.day < cap; n++) {
      try { Sim.runStep(S, r, 'plain'); } catch (e) { err = String(e && e.message || e); break; }
      if (R.Troubles && R.Troubles.probe) R.Troubles.probe(S, live); }
    rows.push({ hero, seed, days: S.map.day, moves: S.map.moves, fights: S.stats.fights, won: S.map.won || 0, dead: !!S.over, err, steps: n,
      heard: live.heard.size, report: live.report.size, inside: live.inside.size, worst: live.worst, twoWorst: live.twoWorst, retaken: live.retaken, again: live.again || 0, shut: live.shut, lost: live.lost,
      peace: live.peace, people: live.people, firstNews: live.firstNews, firstIn: live.firstIn, hotDays: live.hotDays, hardDays: live.hardDays });
    if (i % 10 === 9) fs.writeFileSync(out, JSON.stringify(rows)); }
  fs.writeFileSync(out, JSON.stringify(rows)); console.log(`${rows.length} runs written to ${out}`);
}

else if (mode === 'table') {
  const load = list => list.split(',').reduce((all, f) => all.concat(JSON.parse(fs.readFileSync(f, 'utf8'))), []);
  const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), sd = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / Math.max(1, a.length - 1)); };
  const se = a => sd(a) / Math.sqrt(a.length || 1), med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; }, pct = x => (x * 100).toFixed(0) + '%';
  const LONG = 200, A = load(args[0]), B = args[1] ? load(args[1]) : null, heroes = [...new Set(A.map(r => r.hero))];
  const line = (R, h) => { const L = R.filter(r => !h || r.hero === h); if (!L.length) return null; const f = L.map(r => r.fights), m = L.map(r => r.moves), d = L.map(r => r.days), long = L.filter(r => r.days >= 30), share = k => mean(L.map(r => (r[k] || 0) > 0));
    return { n: L.length, fights: mean(f), fse: se(f), moves: mean(m), mse: se(m), mmed: med(m), days: mean(d), dse: se(d), dmed: med(d), dcap: mean(d.map(x => Math.min(x, LONG))), dcse: se(d.map(x => Math.min(x, LONG))), over: L.filter(r => r.days > LONG).length, err: L.filter(r => r.err).length, living: L.some(r => r.heard != null && (r.heard || r.retaken || r.again)),
      heard: share('heard'), two: long.length ? mean(long.map(r => r.heard >= 2)) : NaN, long: long.length, inside: share('inside'), worst: share('worst'), twoWorst: share('twoWorst'), retaken: share('retaken'), again: share('again'), shut: share('shut'), lost: share('lost'), people: share('people'), peace: share('peace'),
      firstNews: mean(L.filter(r => r.firstNews != null).map(r => r.firstNews)), firstIn: mean(L.filter(r => r.firstIn != null).map(r => r.firstIn)) }; };
  const one = x => `${x.n} runs · fights ${x.fights.toFixed(2)} ± ${x.fse.toFixed(2)} · moves ${x.moves.toFixed(1)} ± ${x.mse.toFixed(1)} (median ${x.mmed}) · days ${x.days.toFixed(1)} ± ${x.dse.toFixed(1)} (median ${x.dmed}; ${x.dcap.toFixed(1)} ± ${x.dcse.toFixed(1)} with a run of more than ${LONG} days counted as ${LONG}: ${x.over} such runs)${x.err ? ` · ${x.err} runs stopped by an error` : ''}`;
  const move = (a, b, sa, sb) => `${((b / a - 1) * 100).toFixed(1)}% ± ${(Math.sqrt(sa * sa + sb * sb) / a * 100).toFixed(1)}`;
  for (const h of heroes.concat([null])) { const a = line(A, h), b = B ? line(B, h) : null; if (!a) continue; console.log(h || 'ALL CHARACTERS'); console.log(`  ${B ? 'before  ' : ''}${one(a)}`);
    if (b) { console.log(`  after   ${one(b)}`); console.log(`  change  fights ${move(a.fights, b.fights, a.fse, b.fse)} · moves ${move(a.moves, b.moves, a.mse, b.mse)} · days ${move(a.days, b.days, a.dse, b.dse)} · days, long runs counted as ${LONG}: ${move(a.dcap, b.dcap, a.dcse, b.dcse)} · median days ${a.dmed} → ${b.dmed}`); }
    const x = b || a; if (x.living) console.log(`  the living land: hear of a trouble ${pct(x.heard)} · of two or more, in runs of 30 days and more (${x.long}) ${pct(x.two)} · stand inside one ${pct(x.inside)} · on a land at its worst stage ${pct(x.worst)} · on a land with two worst stages ${pct(x.twoWorst)}\n    fight at a site someone else took ${pct(x.retaken)} · meet an enemy that ran ${pct(x.again)} · come to a shut gate ${pct(x.shut)} · to ruins or an empty village ${pct(x.lost)} · fight a trouble's people ${pct(x.people)} · find folk settled ${pct(x.peace)} · first news on day ${x.firstNews.toFixed(0)} · first inside on day ${x.firstIn.toFixed(0)}`); }
}

else console.log('node design/world/living/measure-runs.js run <game folder> <first seed> <count> <out.json> [characters | all] [most days]\nnode design/world/living/measure-runs.js table <before.json[,more]> [<after.json[,more]>]');
