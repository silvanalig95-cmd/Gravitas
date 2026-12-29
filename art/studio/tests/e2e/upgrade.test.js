// What version 0.1.0 wrote must be read as it is. This test lets the real program of version 0.1.0 make a folder
// (pictures, records, pictures to choose from, removed pictures, a changed prompt, its own notes, and a job that is
// still inside ComfyUI when it is closed), with the sizes the classes had then (cards were square, and every kept
// picture was a smaller JPEG). Then the style of today comes back, as with a sync, and the folder is opened with the
// program under test. It sees that
//   - the page is told the same state, and the card says that its prompt and its shape are older,
//   - no file has changed (but the program's own log),
//   - the first change made with the new version touches only what it is about, and
//   - "Make them again" turns the JPEGs into pictures without loss from their originals, in the browser, without
//     painting, and leaves alone the one whose original is not there.
//
//   STUDIO_OLD=<the program of version 0.1.0> node --test art/studio/tests/e2e/upgrade.test.js
//
// Without STUDIO_OLD the test is skipped: the old program is not kept in the repository. With KEEP=<folder> the
// text files as 0.1.0 left them are copied there, to look at. Everything else it writes lies in the system's
// temporary folder; the real repository is only read. With SHOTS=<folder> it saves a screenshot there.
'use strict';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const lib = require('./lib.js');

// The sizes the classes had when version 0.1.0 was made: what it painted and what it kept.
const THEN = { card: { paint: [1024, 1024], keep: [512, 512] }, item: { keep: [384, 384] }, follower: { keep: [384, 384] }, figure: { keep: [512, 768] }, place: { keep: [1152, 480] } };
const isPng = file => fs.readFileSync(file).subarray(1, 4).toString('latin1') === 'PNG';
const sizeOfPng = file => { const b = fs.readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

const OLD = process.env.STUDIO_OLD;
const own = path.join(lib.work, 'own');

after(lib.cleanUp);

const manifestText = repo => fs.readFileSync(path.join(repo, 'art', 'final', 'manifest.js'), 'utf8');
const manifestOf = text => JSON.parse(text.replace(/^window\.GRAVITAS_FINAL = /, '').replace(/;\s*$/, ''));
const recordsOf = repo => JSON.parse(fs.readFileSync(path.join(repo, 'art', 'final', 'records.json'), 'utf8'));
const idle = studio => lib.until(async () => { const l = (await studio.state()).line; return l.waiting === 0 && l.handed.length === 0; }, 'the waiting line to be empty', 90);
// What version 0.1.0 told the page about a picture; the new version tells more, and must tell the same in these.
const OLD_ROW = ['s', 't', 'n', 'c', 'cut', 'look', 'whole', 'e'];
const OLD_FINAL = ['t', 'w', 'h', 'seed', 'painted', 'hasOriginal', 'original', 'kept', 'cut', 'look', 'whole', 'promptChanged'];
const only = (o, keys) => Object.fromEntries(keys.filter(k => o && o[k] !== undefined).map(k => [k, o[k]]));

test('a folder that version 0.1.0 made is read as it is, and nothing in it changes until the designer does something', { skip: OLD ? false : 'STUDIO_OLD does not name the program of version 0.1.0' }, async () => {
  const fake = await lib.startFake('ok', 60);
  const repo = lib.makeRepo('repo');
  // The style as it was then: no kinds of picture for a card, square cards, smaller kept pictures.
  const styleFile = path.join(repo, 'art', 'studio', 'data', 'style.json'), styleNow = fs.readFileSync(styleFile, 'utf8'), then = JSON.parse(styleNow);
  for (const [name, was] of Object.entries(THEN)) Object.assign(then.classes[name], was);
  for (const cls of Object.values(then.classes)) { delete cls.shots; delete cls.variants; }
  fs.writeFileSync(styleFile, JSON.stringify(then, null, 2) + '\n');
  const assets = JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'assets.json'), 'utf8')).assets;
  const group = id => assets.filter(a => a.group === id).map(a => a.id);
  const followers = group('followers'), hero = group('characters')[0], places = group('places'), dir = path.join(repo, 'art', 'studio', 'data', 'prompts');
  // a card whose prompt names a view of its own: version 0.1.0 knew only the usual one (`close`), so for this card the prompt is another today
  const shotOf = Object.assign({}, ...fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => { const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); return d.prompts || d; }));
  const card = assets.find(a => a.class === 'card' && shotOf[a.id] && shotOf[a.id].shot && shotOf[a.id].shot !== 'close').id;

  // ---- version 0.1.0 at work
  let old = await lib.startStudio(repo, own, fake.address, ['--stall-seconds', '30'], 0, OLD);
  assert.match((await lib.getJson(old.address + '/api/assets')).build, /^0\.1\.0/, 'STUDIO_OLD is the program of version 0.1.0');
  await fake.set({ frame: 'pale', frameFor: followers[4], frameShare: 0.04 });
  await old.press('paint-missing', { group: 'followers' });
  for (const id of [hero, places[0], card]) await old.press('paint', { id });
  await idle(old);
  await fake.set({ frame: '' });
  const seed = (await old.asset(hero)).final.seed;
  await old.press('more', { id: hero, count: 2 });                       // two to choose from
  await old.press('more', { id: followers[0], count: 1 });
  await idle(old);
  await old.press('use', { id: hero, seed: seed + 2 });                  // the picture before becomes one to choose from
  await old.press('remove-candidate', { id: hero, seed: seed + 1 });
  await old.press('repaint', { id: card });                              // one in the removed folder, a new one in its place
  await idle(old);
  await old.press('delete', { id: followers[3] });
  await old.press('whole', { id: followers[1], whole: true });
  const written = (await old.asset(followers[2])).prompt;
  await old.press('prompt', { id: followers[2], subject: written.subject + ', seen in the rain', setting: written.setting, mood: written.mood, paint: false });
  await old.press('looked', { ids: [followers[0], hero] });
  // a job that is still inside ComfyUI when the program is closed
  await fake.set({ mode: 'stall' });
  await old.press('paint', { id: places[1] });
  await lib.until(async () => (await old.state()).line.handed.some(h => h.running), 'ComfyUI to hold the last job');

  const touched = [hero, card, places[0], places[1], ...followers];
  const oldState = await old.state(), oldDetails = {};
  for (const id of touched) oldDetails[id] = await old.asset(id);
  await lib.stop(old.child);
  fs.writeFileSync(styleFile, styleNow);                                 // the style of today arrives with the sync
  const style = JSON.parse(styleNow);
  assert.deepEqual([oldDetails[card].final.w, oldDetails[card].final.h], [512, 512], 'the card of 0.1.0 is a square');

  const hashes = () => ({ art: lib.hashesUnder(path.join(repo, 'art')), own: lib.hashesUnder(own) });
  const before = hashes();
  assert.ok(before.art['final/manifest.js'] && before.art['final/records.json'] && before.art['originals/records.json'] && before.art['studio/data/prompts-edited.json']);
  assert.ok(before.own['line.json'] && before.own['seen.json'], 'the notes of 0.1.0 are there: ' + Object.keys(before.own).join(', '));
  assert.equal(Object.keys(manifestOf(manifestText(repo)).pictures).some(id => /\.\d+$/.test(id)), false);
  if (process.env.KEEP) {
    fs.mkdirSync(process.env.KEEP, { recursive: true });
    for (const [from, to] of [['art/final/manifest.js', 'manifest.js'], ['art/final/records.json', 'records.json'], ['art/originals/records.json', 'originals-records.json'], ['art/studio/data/prompts-edited.json', 'prompts-edited.json']])
      fs.copyFileSync(path.join(repo, from), path.join(process.env.KEEP, to));
    for (const file of fs.readdirSync(own).filter(f => f.endsWith('.json'))) fs.copyFileSync(path.join(own, file), path.join(process.env.KEEP, 'own-' + file));
    fs.writeFileSync(path.join(process.env.KEEP, 'files.txt'), lib.filesUnder(path.join(repo, 'art')).filter(f => !f.startsWith('studio/')).join('\n') + '\n');
  }

  // ---- the same folder, opened with the program under test
  const studio = await lib.startStudio(repo, own, fake.address, ['--stall-seconds', '30']);
  assert.doesNotMatch((await lib.getJson(studio.address + '/api/assets')).build, /^0\.1\.0/);
  await lib.until(async () => (await studio.state()).comfy.state === 'ready', 'the new program to find ComfyUI');
  await new Promise(r => setTimeout(r, 2500));                           // some rounds, and a look at the folders
  const state = await studio.state();
  // What is new to say about the old pictures: the card was painted from the older prompt and in the older shape.
  assert.deepEqual(only(state.assets[card], ['x', 'pc', 'sh']), { x: 1, pc: 1, sh: 1 }, 'the square card of 0.1.0 is marked to be painted again');
  // The follower whose prompt was changed after it was painted says so, as it did in 0.1.0; the other pictures say nothing.
  for (const id of followers.filter(f => state.assets[f].s === 'finished'))
    assert.deepEqual(only(state.assets[id], ['x', 'pc', 'sh']), id === followers[2] ? { x: 1, pc: 1 } : {}, id + ': painted from the prompt as it is, in the shape as it is');
  for (const [id, row] of Object.entries(oldState.assets)) {
    // The picture that was being painted when 0.1.0 was closed is still being painted, by ComfyUI alone.
    if (id === places[1]) { assert.equal(row.s, 'painting'); assert.ok(['painting', 'waiting'].includes(state.assets[id].s), id + ': ' + state.assets[id].s); continue; }
    assert.deepEqual(only(state.assets[id], OLD_ROW), only(row, OLD_ROW), id);
  }
  assert.equal(Object.values(state.assets).some(r => r.k), false, 'no thing has several pictures yet');
  for (const id of touched) {
    const was = oldDetails[id], now = await studio.asset(id);
    if (id === card) {
      // The prompt of a card is now set into the sentence of its kind of picture, which 0.1.0 did not know.
      assert.deepEqual(only(now.final, OLD_FINAL.filter(k => k !== 'promptChanged')), only(was.final, OLD_FINAL.filter(k => k !== 'promptChanged')), id + ': the picture');
      assert.deepEqual([was.final.promptChanged, now.final.promptChanged, now.final.oldShape], [false, true, true]);
      assert.notEqual(now.full, was.full);
      assert.equal(now.final.jpeg, true);
      continue;
    }
    assert.deepEqual(only(now.final, OLD_FINAL), only(was.final, OLD_FINAL), id + ': the picture');
    assert.deepEqual(now.candidates.map(c => [c.seed, c.painted]), was.candidates.map(c => [c.seed, c.painted]), id + ': the pictures to choose from');
    assert.equal(now.removed, was.removed, id + ': the removed pictures');
    assert.deepEqual(only(now.prompt, ['subject', 'setting', 'mood', 'from']), was.prompt, id + ': the prompt');
    assert.equal(now.full, was.full, id + ': the whole prompt');
    assert.equal(now.pictures.length, was.final ? 1 : 0);
  }
  assert.equal(state.line.handed.length, 1, 'the job 0.1.0 left inside ComfyUI is watched again');
  const after = hashes();
  assert.deepEqual(after.art, before.art, 'no file of the repository changed by opening it');
  const ownChanged = [...new Set([...Object.keys(before.own), ...Object.keys(after.own)])].filter(f => before.own[f] !== after.own[f]);
  assert.deepEqual(ownChanged.filter(f => !/^(log\.txt|running\.json)$/.test(f)), [], 'of its own notes only the log and the note that it runs changed');

  // ---- the job 0.1.0 had sent arrives, and takes its place
  await fake.set({ mode: 'ok' });
  await lib.until(async () => (await studio.state()).assets[places[1]].s === 'finished', 'the picture 0.1.0 had asked for to arrive', 30);
  await idle(studio);
  // A picture that arrives now is saved without loss, at the size its class keeps now.
  assert.deepEqual(sizeOfPng(path.join(repo, 'art', 'final', places[1] + '.png')), style.classes.place.keep);
  assert.ok(isPng(path.join(repo, 'art', 'final', places[1] + '.png')));
  assert.equal(recordsOf(repo).pictures[places[1]].for, places[1], 'the record of a picture names the thing it was painted for');
  assert.equal(fs.existsSync(path.join(repo, 'art', 'final', places[1] + '.jpg')), false);

  // ---- the first change made with the new version: a picture to choose from that 0.1.0 painted becomes a further picture
  const textBefore = manifestText(repo), manifestBefore = manifestOf(textBefore), recordsBefore = recordsOf(repo), filesBefore = lib.hashesUnder(path.join(repo, 'art'));
  const said = await studio.press('add', { id: hero, seed });
  assert.equal(said.ok, true, said.message);
  assert.match(said.message, /^The picture was added to the game\. .+ now has 2 pictures in the game\.$/);
  const textAfter = manifestText(repo), manifestAfter = manifestOf(textAfter), recordsAfter = recordsOf(repo), filesAfter = lib.hashesUnder(path.join(repo, 'art'));

  // the manifest: the entry of that thing gains "more", and every other character of the file is as it was
  const entry = manifestAfter.pictures[hero];
  assert.deepEqual(Object.keys(entry), ['file', 'w', 'h', 't', 'more']);
  assert.deepEqual(only(entry, ['file', 'w', 'h', 't']), manifestBefore.pictures[hero]);
  assert.deepEqual([entry.file, entry.w, entry.h], [hero + '.jpg', ...THEN.figure.keep], 'the main picture is still the JPEG that 0.1.0 made');
  assert.deepEqual(entry.more.map(m => [m.file, m.w, m.h]), [[hero + '.2.png', ...style.classes.figure.keep]], 'the further picture is saved without loss, at the size the class keeps now');
  assert.equal(textAfter.replace(',"more":' + JSON.stringify(entry.more), ''), textBefore);
  // the records: one more, under the name of its file; the others as they were, in the order they had
  assert.deepEqual(Object.keys(recordsAfter.pictures).filter(k => k !== hero + '.2'), Object.keys(recordsBefore.pictures));
  for (const key of Object.keys(recordsBefore.pictures)) assert.deepEqual(recordsAfter.pictures[key], recordsBefore.pictures[key], key);
  assert.equal(recordsAfter.pictures[hero + '.2'].seed, seed);
  assert.equal(recordsAfter.pictures[hero + '.2'].saved, 'png');
  assert.equal(recordsAfter.pictures[hero].saved, undefined, 'a record without the key is the JPEG of 0.1.0');
  assert.equal(Object.keys(recordsAfter.pictures).indexOf(hero + '.2'), Object.keys(recordsAfter.pictures).indexOf(hero) + 1, 'it stands behind the main picture');
  // the files: the picture to choose from became the original of picture 2, its picture for the game was made, and nothing else moved
  const [kind, name] = hero.split('/');
  const changed = [...new Set([...Object.keys(filesBefore), ...Object.keys(filesAfter)])].filter(f => filesBefore[f] !== filesAfter[f]).sort();
  assert.deepEqual(changed, ['final/manifest.js', 'final/records.json', `final/${kind}/${name}.2.png`, `originals/${kind}/${name}.2.png`, `originals/${kind}/${name}__${seed}.png`].sort());
  assert.equal(filesAfter[`originals/${kind}/${name}.2.png`], filesBefore[`originals/${kind}/${name}__${seed}.png`]);
  assert.equal(filesAfter[`originals/${kind}/${name}__${seed}.png`], undefined);

  const detail = await studio.asset(hero);
  assert.deepEqual(detail.pictures.map(p => [p.n, p.main, p.seed]), [[1, true, seed + 2], [2, false, seed]]);
  assert.equal((await studio.state()).assets[hero].k, 2);
  console.log('After the first change made with the new version, the manifest entry reads: ' + JSON.stringify({ [hero]: entry }));
  console.log('The files that changed: ' + changed.join(', '));

  // ---- "Make them again": the JPEGs of 0.1.0 become pictures without loss, from their originals, without painting
  const finalFolder = path.join(repo, 'art', 'final'), jpegs = () => lib.filesUnder(finalFolder).filter(f => f.endsWith('.jpg'));
  const away = followers[5];                                             // painted "on another computer": its original is not here
  fs.rmSync(path.join(repo, 'art', 'originals', away + '.png'));
  const jpegsBefore = jpegs(), sent = (await fake.received()).length;
  const originalsBefore = lib.hashesUnder(path.join(repo, 'art', 'originals')), bytesBefore = (await studio.state()).disk.bytes;
  const newOnes = async () => Object.entries((await studio.state()).assets).filter(([, r]) => r.n).map(([id]) => id).sort(), newBefore = await newOnes();
  assert.equal(jpegsBefore.length, followers.length - 1 + 3, 'nine followers, the hero, a place and the card are JPEGs still');

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(studio.address + '/');
    const band = page.locator('#sharper');
    await band.waitFor();
    const n = jpegsBefore.length - 1;
    // The program looks at the folders every few seconds: it then knows that one original is not there.
    await lib.until(async () => (await band.innerText()).startsWith(n + ' finished pictures'), 'the page to count the pictures whose originals are here', 20);
    assert.match(await band.innerText(), new RegExp(`^${n} finished pictures can be made sharper from their originals\\.\\s+Nothing is painted: each is cut as before and saved again without loss, at the size the game keeps now\\.\\s+Their files take [\\d.]+ (KB|MB) now and will take about [\\d.]+ (KB|MB)\\. That is the price of pictures that lose nothing, and it is what GitHub Desktop will send\\. 1 more picture would need it, and its painted original is not on this computer: it stays as it is\\. 2 of them are also marked "the prompt has changed" or "old shape"\\. If you mean to paint those again, do that first: a picture that is painted anew is saved without loss from the start\\.\\s+Make them again$`, 'i'));
    assert.match(await page.locator('#disk').innerText(), /^Their files take [\d.]+ (KB|MB) in art\/final\.$/);
    await page.locator('.gcard img').first().waitFor();
    if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await page.waitForTimeout(700); await page.screenshot({ path: path.join(process.env.SHOTS, 'v2-sharper.png') }); }

    await band.locator('[data-act="remakeAll"]').click();
    let toast = '';
    await lib.until(async () => { toast = await page.locator('#toast').innerText(); return /being made again/.test(toast); }, 'the answer to the button');
    assert.equal(toast, `${n} pictures are being made again from their originals. This takes about a second for each. Nothing is painted. The top of the page says how many are left. 1 picture is left as it is: its original is not on this computer.`);
    await lib.until(async () => { const d = (await studio.state()).disk; return d.making === 0 && d.said; }, 'the pictures to be made again', 120);
    const disk = (await studio.state()).disk;
    assert.match(disk.said, new RegExp(`^${n} pictures were made again from their originals\\. Their files took [\\d.]+ (KB|MB) before and take [\\d.]+ (KB|MB) now\\. Nothing was painted, and nothing went to the removed folder\\. 1 picture was left as it is: its original is not on this computer\\.$`));
    await lib.until(async () => (await band.innerText()).startsWith(disk.said), 'the page to say what was done');
    assert.match(await band.innerText(), /All finished pictures together take [\d.]+ (KB|MB) now\.$/);
    assert.equal(await band.locator('button').count(), 0);
    assert.ok(disk.bytes > bytesBefore, 'pictures without loss take more room, and the page says how much');
    console.log(`"Make them again" in the test: ${disk.said}`);

    // every picture whose original is here is a PNG at the size its class keeps now; no JPEG lies beside a PNG
    assert.deepEqual(jpegs(), [away + '.jpg'], 'only the picture without an original is still a JPEG');
    const made = manifestOf(manifestText(repo)).pictures, records = recordsOf(repo).pictures;
    for (const [id, entry] of Object.entries(made)) {
      const cls = assets.find(a => a.id === id).class, keep = style.classes[cls].keep;
      if (id === away) { assert.deepEqual([entry.file, entry.w, entry.h], [id + '.jpg', ...THEN.follower.keep]); assert.equal(records[id].saved, undefined); continue; }
      assert.equal(entry.file, id + '.png');
      assert.ok(isPng(path.join(finalFolder, entry.file)), entry.file);
      assert.equal(records[id].saved, 'png');
      // The square card keeps its shape: as wide as a card is kept now, and as high as it is wide.
      assert.deepEqual([entry.w, entry.h], id === card ? [keep[0], keep[0]] : keep, id);
      assert.deepEqual(sizeOfPng(path.join(finalFolder, entry.file)), [entry.w, entry.h]);
    }
    assert.equal((await fake.received()).length, sent, 'nothing was painted');
    assert.deepEqual(lib.hashesUnder(path.join(repo, 'art', 'originals')), originalsBefore, 'no original was touched, and nothing went to the removed folder');
    assert.deepEqual(await newOnes(), newBefore, 'a picture that was looked at is not new again because it was made again');
    assert.ok(newBefore.length > 0 && newBefore.length < Object.keys(made).length);
    assert.equal(recordsOf(repo).pictures[hero].seed, seed + 2, 'the records keep what they knew');

    // the picture that was left says why, where the designer looks at it
    await page.goto(studio.address + '/#a=' + away);
    await page.reload();
    await page.locator('#vremake').waitFor();
    assert.equal(await page.locator('#vremake').innerText(), 'It is saved the older way, as a JPEG, and its painted original is not on this computer, so it cannot be made again here. It stays as it is.');
    // the square card says that it has the old shape, and its group offers to paint it again
    await page.goto(studio.address + '/#a=' + card);
    await page.reload();
    await page.locator('#voldshape').waitFor();
    assert.equal(await page.locator('#voldshape').innerText(), `It was painted in the old shape of this class (1024 by 1024). It keeps that shape, and the game cuts it to fit. Only a new painting has the shape the class has now (${style.classes.card.paint[0]} by ${style.classes.card.paint[1]}).`);
    assert.equal(await page.locator('#vchanged').innerText(), 'The prompt has changed since this was painted.');
    assert.equal(await page.locator('#vremake').count(), 0, 'it was made again already');
    await page.keyboard.press('Escape');
    await page.goto(studio.address + '/#g=' + assets.find(a => a.id === card).group);
    await page.reload();
    await page.locator('#grid .tile').first().waitFor();
    assert.match(await page.locator(`#grid .tile[data-id="${card}"]`).innerText(), /the prompt has changed since this was painted\s+painted in the old shape/);
    assert.match(await page.locator('[data-act="askChanged"]').innerText(), /^Paint these again \(1\)$/i);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
