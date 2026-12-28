// What version 0.2.0 wrote must be read as it is. This test lets the real program of version 0.2.0 make a folder
// (several pictures of one thing, pictures to choose from, a removed one, a changed prompt, another style strength,
// notes on what was looked at), and opens it with the program under test. It sees that the page is told the same,
// that no file changes (but the program's own log), that no folder for spares appears, and that the first picture set
// aside touches only what it is about and comes back to the byte. It then lets 0.2.0 open the folder again with a
// spare and a given picture in it, as on a computer that was not synced yet: it must leave both alone.
//
//   STUDIO_OLD_020=<the program of version 0.2.0> node --test art/studio/tests/e2e/upgrade-0.2.0.test.js
//
// Without STUDIO_OLD_020 the test is skipped: the old program is not kept in the repository. Everything it writes
// lies in the system's temporary folder; the real repository is only read.
'use strict';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const lib = require('./lib.js');

const OLD = process.env.STUDIO_OLD_020;
const own = path.join(lib.work, 'own');
after(lib.cleanUp);
const idle = studio => lib.until(async () => { const l = (await studio.state()).line; return l.waiting === 0 && l.handed.length === 0; }, 'the waiting line to be empty', 90);
// What the new version tells about a thing must hold everything the old one told, and the same.
const holds = (now, was, where) => {
  if (Array.isArray(was)) { assert.equal(now.length, was.length, where); was.forEach((x, i) => holds(now[i], x, where + '[' + i + ']')); }
  else if (was && typeof was === 'object') for (const k of Object.keys(was)) holds(now[k], was[k], where + '.' + k);
  else assert.equal(now, was, where);
};

test('a folder that version 0.2.0 made opens unchanged, and 0.2.0 can still open it afterwards', { skip: OLD ? false : 'STUDIO_OLD_020 does not name the program of version 0.2.0' }, async () => {
  const fake = await lib.startFake('ok', 40);
  const repo = lib.makeRepo('repo'), art = (...p) => path.join(repo, 'art', ...p);
  const assets = JSON.parse(fs.readFileSync(art('studio', 'data', 'assets.json'), 'utf8')).assets;
  const cards = assets.filter(a => a.class === 'card').slice(0, 4).map(a => a.id), foe = assets.find(a => a.id.startsWith('enemy/')).id, place = assets.find(a => a.class === 'place').id;

  let old = await lib.startStudio(repo, own, fake.address, [], 0, OLD);
  assert.match((await lib.getJson(old.address + '/api/assets')).build, /^0\.2\.0/, 'STUDIO_OLD_020 is the program of version 0.2.0');
  await lib.until(async () => (await old.state()).comfy.state === 'ready', 'the old program to find ComfyUI');
  for (const id of [cards[0], cards[1], cards[2], foe, place]) await old.press('paint', { id });
  await old.press('more', { id: cards[0], count: 2 });
  await idle(old);
  await old.press('strength', { value: 0.8 });
  for (let i = 0; i < 2; i++) await old.press('another', { id: foe });
  await old.press('repaint', { id: cards[1] });
  await idle(old);
  await old.press('main', { id: foe, n: 2 });
  const p = (await old.asset(cards[2])).prompt;
  await old.press('prompt', { id: cards[2], subject: p.subject + ', in the rain', setting: p.setting, mood: p.mood, paint: false });
  await old.press('looked', { ids: [foe, cards[0]] });
  const touched = [...cards, foe, place], was = await old.state(), details = {};
  for (const id of touched) details[id] = await old.asset(id);
  await lib.stop(old.child);

  const hashes = () => ({ art: lib.hashesUnder(art()), own: lib.hashesUnder(own) });
  const before = hashes();
  let studio = await lib.startStudio(repo, own, fake.address);
  assert.doesNotMatch((await lib.getJson(studio.address + '/api/assets')).build, /^0\.2\.0/);
  await lib.until(async () => (await studio.state()).comfy.state === 'ready', 'the new program to find ComfyUI');
  await new Promise(r => setTimeout(r, 2500));                             // some rounds, and a look at the folders
  const now = await studio.state();
  assert.deepEqual(now.assets, was.assets, 'every row of the list is told as before');
  assert.deepEqual(now.disk, was.disk);
  for (const id of touched) holds(await studio.asset(id), details[id], id);
  assert.deepEqual((await lib.getJson(studio.address + '/api/spares')).spares, []);
  const opened = hashes();
  assert.deepEqual(opened.art, before.art, 'no file of the repository changed by opening it');
  assert.equal(fs.existsSync(art('spare')), false, 'and no folder for spares is made before there is one');
  assert.deepEqual([...new Set([...Object.keys(before.own), ...Object.keys(opened.own)])].filter(f => before.own[f] !== opened.own[f] && !/^(log\.txt|running\.json)$/.test(f)), []);

  // ---- the first picture set aside, and back
  const seed = details[cards[0]].final.seed, aside = await studio.press('set-aside', { id: cards[0] });
  assert.equal(aside.ok, true, aside.message);
  const moved = lib.hashesUnder(art());
  assert.deepEqual([...new Set([...Object.keys(before.art), ...Object.keys(moved)])].filter(f => before.art[f] !== moved[f]).sort(),
    ['final/manifest.js', 'final/records.json', `final/${cards[0]}.png`, 'originals/moves.json', `originals/${cards[0]}.png`, `originals/spare/card/${cards[0]}__${seed}.png`, `spare/card/${cards[0]}__${seed}.png`, 'spare/spares.json'].sort());
  assert.equal(moved[`spare/card/${cards[0]}__${seed}.png`], before.art[`final/${cards[0]}.png`], 'the picture is the same to the byte');
  assert.equal((await studio.press('undo', { move: aside.move })).ok, true);
  const back = lib.hashesUnder(art());
  assert.deepEqual(Object.keys({ ...before.art, ...back }).filter(f => before.art[f] !== back[f]).sort(), ['originals/moves.json', 'spare/spares.json'], 'undone, everything is as 0.2.0 left it');

  // ---- 0.2.0 opens the folder again, with a spare and a given picture in it
  assert.equal((await studio.press('set-aside', { id: cards[0] })).ok, true);
  assert.equal((await studio.press('give', { id: cards[1], to: cards[3] })).ok, true);
  await lib.stop(studio.child);
  const left = lib.hashesUnder(art());
  old = await lib.startStudio(repo, own, fake.address, [], 0, OLD);
  await new Promise(r => setTimeout(r, 2500));
  const state = await old.state();
  assert.deepEqual([cards[0], cards[1], cards[3]].map(id => state.assets[id].s), ['missing', 'missing', 'finished']);
  assert.equal(state.assets[cards[3]].pc, undefined, 'it does not take the given picture for one of an older prompt');
  await lib.stop(old.child);
  assert.deepEqual(lib.hashesUnder(art()), left);
});
