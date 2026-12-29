// Spare pictures, driven in a real browser as the designer uses them: a picture is set aside (with another one to take
// its place, and without), found on the shelf, given a note and the wish for a card, given to another card, straight
// from one thing to another, as a further picture, to another class of the same shape, taken for a card that has none,
// removed; and each of these undone. Also: suggestions another hand writes into the list file, a list file that does
// not read, and the program started again.
//
//   node --test art/studio/tests/e2e/spare.test.js
//
// It needs what studio.test.js needs. With SHOTS=<folder> it saves screenshots there. Everything it writes lies in the
// system's temporary folder; the real repository is only read.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const lib = require('./lib.js');

let fake, studio, repo, browser, page, assets;
const own = path.join(lib.work, 'own'), errors = [];
const STRIKE = 'card/strike', GUARD = 'card/guard';
let empty, foes, follower, gear, place;                                   // cards without a picture, two enemies, and one each of the other classes

const art = (...p) => path.join(repo, 'art', ...p);
const final = (id, n = 1) => art('final', id + (n > 1 ? '.' + n : '') + '.png');
const manifest = () => JSON.parse(fs.readFileSync(art('final', 'manifest.js'), 'utf8').replace(/^window\.GRAVITAS_FINAL = /, '').replace(/;\s*$/, '')).pictures;
const records = () => JSON.parse(fs.readFileSync(art('final', 'records.json'), 'utf8')).pictures;
const list = () => JSON.parse(fs.readFileSync(art('spare', 'spares.json'), 'utf8')).spares;
const spares = () => lib.filesUnder(art('spare')).filter(f => f !== 'spares.json');
const row = async id => (await studio.state()).assets[id];
const seedOf = async (id, n = 0) => (await studio.asset(id)).pictures[n].seed;
const nameOf = id => assets.find(a => a.id === id).name;
const idle = () => lib.until(async () => { const l = (await studio.state()).line; return l.waiting === 0 && l.handed.length === 0; }, 'the waiting line to be empty', 90);
const shot = async name => { if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await page.waitForTimeout(500); await page.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); } };
const answer = async expected => {
  let text = '';
  await lib.until(async () => { text = await page.locator('#toast').innerText(); return !(await page.locator('#toast').isHidden()) && expected.test(text); }, `the answer ${expected} (the page says: ${text})`, 10);
  return text;
};
const undo = async () => { await page.locator('#toast [data-act="undoMove"]').click(); await answer(/^Undone: /); };
async function openAsset(id) {
  await page.goto(studio.address + '/#a=' + id);
  await page.reload();
  await page.locator('#vacts .btn').first().waitFor();
}
async function openShelf() {
  await page.goto(studio.address + '/#g=spares');
  await page.reload();
  await page.locator('#work h2', { hasText: 'Spare pictures' }).waitFor();
}
const tiles = () => page.locator('#work .tile .name').allInnerTexts();

before(async () => {
  fake = await lib.startFake('ok', 40);
  repo = lib.makeRepo('repo');
  assets = JSON.parse(fs.readFileSync(art('studio', 'data', 'assets.json'), 'utf8')).assets;
  const of = cls => assets.filter(a => a.class === cls).map(a => a.id);
  empty = of('card').filter(id => id !== STRIKE && id !== GUARD);
  foes = of('figure').filter(id => id.startsWith('enemy/')).slice(0, 2);
  [follower, gear, place] = [of('follower')[0], of('item')[0], of('place')[0]];
  studio = await lib.startStudio(repo, own, fake.address);
  await lib.until(async () => (await studio.state()).comfy.state === 'ready', 'the program to find ComfyUI');
  for (const id of [STRIKE, GUARD, ...foes, follower, gear, place]) assert.equal((await studio.press('paint', { id })).ok, true);
  await studio.press('more', { id: STRIKE, count: 2 });
  await studio.press('another', { id: foes[0] });
  await idle();
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
});
after(async () => { if (browser) await browser.close(); await lib.cleanUp(); });

test('before anything is set aside, the shelf is empty, says how it is filled, and no file of it exists', async () => {
  await page.goto(studio.address + '/');
  await page.locator('.shelfbtn').waitFor();
  assert.match(await page.locator('.shelfbtn').innerText(), /^Spare pictures\s+0$/i);
  assert.equal(await page.locator('#spareline').count(), 0);
  await page.locator('.shelfbtn').click();
  assert.match(await page.locator('#work .empty').innerText(), /No picture has been set aside yet\.\s+Open a picture and press "Set aside as spare" under it\./);
  assert.equal(fs.existsSync(art('spare')), false);
  assert.match(page.url(), /#g=spares$/);
});

test('a picture is set aside and another one takes its place in the same step; and that is undone', async () => {
  await openAsset(STRIKE);
  const first = await seedOf(STRIKE), candidates = (await studio.asset(STRIKE)).candidates.map(c => c.seed), before = lib.hashesUnder(art('final'));
  await page.locator('[data-act="aside"]').click();
  assert.match(await page.locator('#askBody').innerText(), /Strike has 2 pictures to choose from\. Is one of them to take its place\?/);
  await page.locator(`#askBody input[value="${candidates[1]}"]`).check();
  await page.locator('#askYes').click();
  await answer(/^The picture is a spare picture now\. The one you chose is in its place\.\s+Undo$/i);
  assert.equal(await seedOf(STRIKE), candidates[1]);
  assert.deepEqual(spares(), [`card/${STRIKE}__${first}.png`]);
  assert.ok(fs.existsSync(art('originals', 'spare', 'card', `${STRIKE}__${first}.png`)), 'its painted original lies beside the other originals');
  const entry = list()[`card/${STRIKE}__${first}`];
  assert.deepEqual([entry.for, entry.name, entry.class, entry.from, entry.note, entry.makeCard, entry.record.seed, entry.record.for], [STRIKE, 'Strike', 'card', STRIKE, '', false, first, STRIKE]);
  await undo();
  assert.equal(await seedOf(STRIKE), first);
  assert.deepEqual(lib.hashesUnder(art('final')), before, 'everything the game reads is as it was, to the byte');
  assert.deepEqual(spares(), []);
});

test('a card whose only picture is set aside is missing one again, and the shelf shows the picture', async () => {
  const seed = await seedOf(GUARD);
  await openAsset(GUARD);
  await page.locator('#vmove [data-act="aside"]').click();
  await answer(/^The picture is a spare picture now\. Guard has no picture now, and the game shows its placeholder\.\s+Undo$/i);
  assert.equal((await row(GUARD)).s, 'missing');
  assert.equal(manifest()[GUARD], undefined);
  await page.locator('#vacts [data-act="paint"]').waitFor();
  await page.keyboard.press('Escape');
  await lib.until(async () => /^1 spare picture takes [\d.]+ (KB|MB) in art\/spare\.$/.test(await page.locator('#spareline').innerText()), 'the status line to count the spare');
  await page.locator('.shelfbtn').click();
  await page.locator('#work .tile').waitFor();
  assert.deepEqual(await tiles(), ['Painted for Guard']);
  assert.match(await page.locator('#work .counts').innerText(), /1 picture, [\d.]+ (KB|MB) in art\/spare\. They reach GitHub with your next commit\.$/);
  await page.locator('#work .tile').click();
  await page.locator('#sbig img').waitFor();
  assert.match(await page.locator('#smeta').innerText(), new RegExp(`^Painted for Guard on .+ with seed ${seed}, at style strength 1\\.0\\. Set aside on .+\\. Its file: art/spare/card/card/guard__${seed}\\.png$`));
});

test('a note and "Make a card for this picture" are kept in the list, and the filters find them', async () => {
  const key = (await lib.getJson(studio.address + '/api/spares')).spares[0].key;
  await page.locator('#sNote').fill('a shield over a wounded man');
  assert.equal(await page.locator('#sMakeNote').isVisible(), false);
  await page.locator('#snote .switch').click();
  await page.locator('#sMakeNote').fill('a card about standing over someone');
  await page.waitForTimeout(1500);                                         // the page looks at the program meanwhile, and leaves what is typed alone
  assert.equal(await page.locator('#sNote').inputValue(), 'a shield over a wounded man');
  await page.locator('[data-act="spareSave"]').click();
  await answer(/^Noted\. After the next sync, your assistant can read that you want a card for this picture\.$/);
  assert.deepEqual([list()[key].note, list()[key].makeCard, list()[key].makeCardNote], ['a shield over a wounded man', true, 'a card about standing over someone']);
  // The box is not drawn anew after "Save": the cursor and the first words typed next would be lost.
  await page.locator('#sNote').evaluate(e => { e.dataset.mark = '1'; });
  await page.locator('[data-act="spareSave"]').click();
  await page.waitForTimeout(1000);
  assert.equal(await page.locator('#sNote[data-mark="1"]').count(), 1, 'the box stays the same one');
  // Typed and left without "Save": it is saved all the same.
  await page.locator('#sNote').fill('a shield over a wounded man, in barley');
  await page.keyboard.press('Escape');
  await lib.until(() => list()[key].note.endsWith('in barley'), 'the note to be saved when the picture is left');

  assert.equal((await studio.press('set-aside', { id: place })).ok, true);
  await lib.until(async () => (await tiles()).length === 2, 'the second spare to show');
  assert.match(await page.locator('#kinds').innerText(), /All kinds\s+Cards \(1\)\s+Places \(1\)/);
  await page.locator('#kinds button', { hasText: 'Places' }).click();
  assert.deepEqual(await tiles(), ['Painted for ' + nameOf(place)]);
  assert.match(page.url(), /k=place/);
  await page.locator('#flags button', { hasText: 'Make a card' }).click();
  assert.equal(await page.locator('#work .empty').innerText(), 'No spare picture is like that.');
  await page.locator('#kinds button', { hasText: 'All kinds' }).click();
  assert.deepEqual(await tiles(), ['Painted for Guard']);
  await page.reload();
  await page.locator('#work .tile').waitFor();
  assert.deepEqual(await tiles(), ['Painted for Guard'], 'the address remembers the filter');
  await page.locator('#flags button', { hasText: /^All$/ }).click();
  await shot('spares-shelf');
});

test('the program names what the picture could fit and says that it only compares words; the assistant\'s suggestions stand apart', async () => {
  const key = `card/${GUARD}__${Object.keys(list()).find(k => k.includes('guard')).split('__')[1]}`;
  await page.locator('.tile', { hasText: 'Painted for Guard' }).click();
  await page.locator('#sfits .fit').first().waitFor();
  const n = await page.locator('#sfits .fit').count();
  assert.ok(n >= 1 && n <= 6, n + ' suggestions');
  assert.match(await page.locator('#sfits').innerText(), /Found by comparing words: .+ The program cannot see the picture\./);
  for (const why of await page.locator('#sfits .fit .d').allInnerTexts()) assert.match(why, /"\w+"|the same kind of picture/);
  assert.equal(await page.locator('#stold').isHidden(), true);

  // Another hand writes into the file while the page is open, as after a sync.
  const file = JSON.parse(fs.readFileSync(art('spare', 'spares.json'), 'utf8'));
  file.spares[key].suggestions = [{ id: empty[0], why: 'It is about <b>shelter</b>.' }, { newCard: 'Stand Over Him', does: 'Gain 8 Guard.', why: 'The shield is held for someone else.' }];
  fs.writeFileSync(art('spare', 'spares.json'), JSON.stringify(file, null, 2) + '\n');
  await page.locator('#stold .fit').first().waitFor();
  const told = await page.locator('#stold').innerText();
  assert.match(told, /^Suggested by your assistant/i);
  assert.ok(told.includes(nameOf(empty[0])) && told.includes('It is about <b>shelter</b>.') && told.includes('A new card: Stand Over Him') && told.includes('Gain 8 Guard.'), told);
  await shot('spares-open');

  // The card it names shows the picture, with those words.
  await openAsset(empty[0]);
  await page.locator('#vspares .fit').first().waitFor();
  assert.match(await page.locator('#vspares').innerText(), /^Spare pictures that could fit[\s\S]+Painted for Guard\s+Suggested by your assistant: It is about <b>shelter<\/b>\./i);
  await page.locator('#vspares [data-act="takeSpare"]').first().click();
  await answer(/ has this picture now\.\s+Undo$/i);
  assert.equal(records()[empty[0]].for, GUARD);
  assert.equal(list()[key], undefined);
  await undo();
  assert.equal(list()[key].suggestions.length, 2, 'the suggestions came back with the picture');
  assert.equal(list()[key].note, 'a shield over a wounded man, in barley');
});

test('a spare is given to a card that has a picture: the page says so, and the old one becomes a spare', async () => {
  await openShelf();
  await page.locator('.tile', { hasText: 'Painted for Guard' }).click();
  await page.locator('#sacts [data-act="giveSpare"]').click();
  await page.locator('#giveAll .giverow').first().waitFor();
  assert.equal(await page.locator('#giveNot').innerText(), 'Not offered: characters and enemies, followers, gear, places, fight grounds, people, events and sites and full screens. Their pictures have another shape.');
  const states = await page.locator('#giveAll .giverow .st').allInnerTexts();
  assert.ok(states.every(s => s === 'no picture yet'), 'cards without a picture stand first');
  await page.locator('#giveFind').fill('stri');
  await page.locator('#giveAll .giverow', { hasText: /^\s*Strike/ }).click();
  await page.locator('#giveBody', { hasText: 'Strike has a picture already.' }).waitFor();
  assert.equal(await page.locator('#giveBody input[value="spare"]').isChecked(), true);
  await shot('spares-give');
  const old = await seedOf(STRIKE);
  await page.locator('#giveYes').click();
  await answer(/^Strike has this picture now\. The one it had is a spare picture now\.\s+Undo$/i);
  assert.equal(records()[STRIKE].for, GUARD);
  assert.ok(spares().includes(`card/${STRIKE}__${old}.png`));
  assert.deepEqual(Object.keys(manifest()[STRIKE]), ['file', 'w', 'h', 't'], 'the game reads what it always read');

  // Its prompt is another one by design: it is not marked, and "Paint these again" is not offered for it.
  const r = await row(STRIKE);
  assert.deepEqual([r.x, r.pc, r.g], [undefined, undefined, 'Guard']);
  await openAsset(STRIKE);
  assert.match(await page.locator('#vmeta').innerText(), /^Painted for Guard on /);
  assert.equal(await page.locator('#vchanged').count(), 0);
  // From the list of moves on the shelf it is undone as well.
  await openShelf();
  await page.locator('#moves li').first().waitFor();
  assert.match(await page.locator('#moves li').first().innerText(), /^Strike got a picture that was painted for Guard\./);
  await page.locator('#moves li').first().locator('[data-act="undoMove"]').click();
  await answer(/^Undone: Strike got a picture that was painted for Guard\.$/);
  assert.equal(await seedOf(STRIKE), old);
});

test('a picture in use goes straight to another card, and the old one of that card to the removed folder', async () => {
  const seed = await seedOf(STRIKE);
  await openAsset(STRIKE);
  await page.locator('#vmove [data-act="giveShown"]').click();
  await page.locator('#giveFind').fill(nameOf(empty[1]));
  await page.locator(`#giveAll .giverow[data-id="${empty[1]}"]`).click();
  await page.locator('#giveBody', { hasText: 'has no picture yet. This one becomes its picture.' }).waitFor();
  await page.locator('#giveYes').click();
  await answer(/has this picture now\. Strike has no picture now\.\s+Undo$/i);
  assert.equal(await seedOf(empty[1]), seed);
  // A picture to choose from can be given as well, and may replace that one.
  const candidate = (await studio.asset(STRIKE)).candidates[0].seed;
  await page.locator(`#vbig [data-act="giveCand"][data-seed="${candidate}"]`).click();
  await page.locator('#giveFind').fill(nameOf(empty[1]));
  await page.locator(`#giveAll .giverow[data-id="${empty[1]}"]`).click();
  await page.locator('#giveBody input[value="removed"]').check();
  await page.locator('#giveYes').click();
  await answer(/has this picture now\. The one it had is in the removed folder\.\s+Undo$/i);
  assert.equal(await seedOf(empty[1]), candidate);
  assert.ok(fs.existsSync(art('originals', 'removed', `${STRIKE}__${seed}.final.png`)));
  await undo();
  assert.equal(await seedOf(empty[1]), seed);
  assert.equal((await studio.press('undo', { move: (await lib.getJson(studio.address + '/api/spares')).moves[0].n })).ok, true);
  assert.equal(await seedOf(STRIKE), seed);
});

test('an enemy takes a picture of another enemy as a further one, or in the place of one it has', async () => {
  const [a, b] = foes, seeds = (await studio.asset(a)).pictures.map(p => p.seed), old = await seedOf(b);
  await openAsset(a);
  await page.locator('.thumb[data-n="2"]').click();
  await page.locator('#vmove [data-act="giveShown"]').click();
  await page.locator('#giveFind').fill(nameOf(b));
  await page.locator(`#giveAll .giverow[data-id="${b}"]`).click();
  await page.locator('#giveBody', { hasText: 'has 1 picture already, and may have up to 6.' }).waitFor();
  assert.equal(await page.locator('#giveBody input[name="gplace"][value="0"]').isChecked(), true, 'the pictures it has are kept, unless the designer says otherwise');
  assert.equal(await page.locator('#giveBody input[name="gold"]').count(), 0);
  await page.locator('#giveBody input[name="gplace"][value="1"]').check();
  assert.equal(await page.locator('#giveBody input[name="gold"]').count(), 2);
  await page.locator('#giveBody input[name="gplace"][value="0"]').check();
  await page.locator('#giveYes').click();
  await answer(/It has 2 pictures now\. .+ has 1 picture left\.\s+Undo$/i);
  assert.deepEqual((await studio.asset(b)).pictures.map(p => p.seed), [old, seeds[1]]);
  assert.equal(manifest()[b].more.length, 1);
  assert.equal(manifest()[a].more, undefined);
});

test('a picture goes to another class only where the shape is the same', async () => {
  const seed = await seedOf(follower);
  await openAsset(follower);
  await page.locator('#vmove [data-act="giveShown"]').click();
  await page.locator('#giveFind').fill(nameOf(gear));
  assert.match(await page.locator('#giveNot').innerText(), /^Not offered: .*cards.*Their pictures have another shape\.$/);
  await page.locator(`#giveAll .giverow[data-id="${gear}"]`).click();
  await page.locator('#giveYes').click();
  await answer(/It has 2 pictures now\. .+ has no picture now\.\s+Undo$/i);
  assert.equal((await studio.asset(gear)).pictures[1].seed, seed);
  const no = await studio.press('give', { id: gear, n: 2, to: STRIKE, place: 1 });
  assert.deepEqual([no.ok, no.message], [false, 'Strike cannot take this picture: its pictures have another shape.']);
});

test('a spare nobody wants goes to the removed folder; a list file that does not read is said so and left alone', async () => {
  await openShelf();
  const n = (await tiles()).length;
  await page.locator('.tile', { hasText: 'Painted for Guard' }).click();
  await page.locator('#sacts [data-act="spareRemove"]').click();
  await answer(/^The picture was moved to the removed folder\.\s+Undo$/i);
  await lib.until(async () => (await tiles()).length === n - 1, 'the spare to leave the shelf');
  await undo();
  await lib.until(async () => (await tiles()).length === n, 'the spare to come back');

  const file = art('spare', 'spares.json'), whole = fs.readFileSync(file, 'utf8'), torn = whole.replace('"spares"', '<<<<<<< HEAD\n"spares"');
  fs.writeFileSync(file, torn);
  await page.locator('#bands .band', { hasText: 'does not read as JSON' }).waitFor({ timeout: 10000 });
  assert.equal((await tiles()).length, n, 'the pictures are shown all the same');
  assert.equal((await studio.press('set-aside', { id: STRIKE })).ok, false);
  assert.equal(fs.readFileSync(file, 'utf8'), torn);
  fs.writeFileSync(file, whole);
  await lib.until(async () => (await page.locator('#bands .band', { hasText: 'does not read' }).count()) === 0, 'the note to go', 10);
});

test('the sheet on the sync names both folders, and after a new start everything is where it was', async () => {
  await page.locator('[data-act="how"]').click();
  const how = (await page.locator('#how').innerText()).replace(/\s+/g, ' ');
  assert.match(how, /art\/final/);
  assert.match(how, /set aside as spare lies in art\/spare, with the list of all spare pictures and your notes/);
  assert.match(how, /It lists the new and the changed pictures of both folders\. Leave them all ticked/);
  await page.locator('[data-act="closeHow"]').click();
  await shot('spares-moves');

  const before = { ...lib.hashesUnder(art('final')), ...lib.hashesUnder(art('spare')), ...lib.hashesUnder(art('originals')) }, shelf = await lib.getJson(studio.address + '/api/spares');
  await lib.stop(studio.child);
  studio = await lib.startStudio(repo, own, fake.address);
  const again = await lib.getJson(studio.address + '/api/spares');
  assert.deepEqual([again.spares, again.moves], [shelf.spares, shelf.moves]);
  assert.deepEqual({ ...lib.hashesUnder(art('final')), ...lib.hashesUnder(art('spare')), ...lib.hashesUnder(art('originals')) }, before);
  assert.deepEqual(errors.filter(e => !/ERR_CONNECTION_REFUSED|status of 400/.test(e)), []);
});
