// The program driven in a real browser, as the designer uses it: paint a group, watch the tiles fill, open a picture,
// "Delete and paint again", "Paint two more to choose from" and "Use this one", "Keep the whole picture", "Delete",
// change a prompt, several pictures of one thing (add, paint another, make the main picture, remove, the limit, one
// more of each), a card that stays as it was, the kind of picture, the style strength, pictures painted from an older
// prompt, "Stop painting", close and start the program again, and a ComfyUI that refuses, stalls or is gone.
//
//   node --test art/studio/tests/e2e/studio.test.js
//
// It needs the .NET SDK (or STUDIO_EXE=<a published program>), Node, and Playwright with Chromium. With
// SHOTS=<folder> it saves screenshots of the page at 1920 by 1080 there. Everything it writes lies in the system's
// temporary folder; the real repository is only read.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const lib = require('./lib.js');

let fake, studio, repo, browser, page, assets, studioPort;
const own = path.join(lib.work, 'own');
const errors = [];

// A picture of the game: number 1 is "<id>.png", a further one "<id>.<n>.png".
const final = (id, n = 1) => path.join(repo, 'art', 'final', id + (n > 1 ? '.' + n : '') + '.png');
const removed = (id, seed, ending) => { const [kind, name] = id.split('/'); return path.join(repo, 'art', 'originals', 'removed', kind, `${name}__${seed}${ending}`); };
const style = () => JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'style.json'), 'utf8'));
const pngSize = file => { const b = fs.readFileSync(file); assert.equal(b.subarray(1, 4).toString('latin1'), 'PNG', file + ' is a PNG'); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const manifest = () => JSON.parse(fs.readFileSync(path.join(repo, 'art', 'final', 'manifest.js'), 'utf8').replace(/^window\.GRAVITAS_FINAL = /, '').replace(/;\s*$/, ''));
const records = () => JSON.parse(fs.readFileSync(path.join(repo, 'art', 'final', 'records.json'), 'utf8')).pictures;
const group = id => assets.filter(a => a.group === id).map(a => a.id);
// How many followers the game has: the group these tests paint. The number grows with the game, so nothing here names it.
const nF = () => group('followers').length;
const row = async id => (await studio.state()).assets[id];
const finished = async () => Object.entries((await studio.state()).assets).filter(([, r]) => r.s === 'finished').map(([id]) => id).sort();
const idle = () => lib.until(async () => { const l = (await studio.state()).line; return l.waiting === 0 && l.handed.length === 0; }, 'the waiting line to be empty', 90);
const shot = async name => { if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await page.waitForTimeout(700); await page.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); } };
// What the program answered to a button. It waits for the sentence, since the answer to the button before may still show.
const answer = async expected => {
  let text = '';
  await lib.until(async () => { text = await page.locator('#toast').innerText(); return !(await page.locator('#toast').isHidden()) && expected.test(text); }, `the answer ${expected} (the page says: ${text})`, 10);
  return text;
};

async function openGroup(id) {
  await page.goto(studio.address + '/#g=' + id);
  await page.reload();
  await page.locator('#grid .tile').first().waitFor();
}
async function openAsset(id) {
  await page.goto(studio.address + '/#a=' + id);
  await page.reload();
  await page.locator('#vacts .btn').first().waitFor();
}
const seedShown = async () => { const m = (await page.locator('#vmeta').innerText()).match(/with seed (\d+)/); return m ? Number(m[1]) : null; };

before(async () => {
  fake = await lib.startFake('ok', 120);
  repo = lib.makeRepo('repo');
  assets = JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'assets.json'), 'utf8')).assets;
  studio = await lib.startStudio(repo, own, fake.address, ['--stall-seconds', '2']);
  studioPort = studio.port;
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_CONNECTION_REFUSED/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.goto(studio.address + '/');
});

after(async () => {
  if (browser) await browser.close();
  await lib.cleanUp();
});

test('the overview shows ComfyUI, the groups and their counts', async () => {
  await page.locator('.gcard').first().waitFor();
  const groups = [...new Set(assets.map(a => a.group))];
  assert.equal(await page.locator('.gcard').count(), groups.length);
  assert.equal(await page.locator('#groups .grp').count(), groups.length + 1);
  await page.locator('#comfy .dot.good').waitFor();
  assert.match(await page.locator('#comfy').innerText(), /ComfyUI is ready to paint\./);
  assert.match(await page.locator('#comfy').innerText(), new RegExp('The model FLUX.1 dev and the LoRA ' + fake.lora.replace(/[.]/g, '\\.') + ' are there'));
  // A picture whose prompt is not written yet is counted apart, and "Paint everything that is missing" leaves it out.
  const unwritten = Object.values((await studio.state()).assets).filter(r => r.s === 'noprompt').length, missing = assets.length - unwritten;
  assert.match(await page.locator('#work .counts').innerText(), new RegExp(`^${assets.length} pictures: 0 finished, ${missing} missing${unwritten ? `, ${unwritten} with no prompt yet` : ''}\\.`));
  assert.match(await page.locator('.gcard[data-id="followers"]').innerText(), new RegExp(`0 of ${nF()}[\\s\\S]*0\\s*finished\\s*${nF()}\\s*missing\\s*0\\s*waiting\\s*0\\s*no prompt yet`, 'i'));
  assert.match(await page.locator('[data-act="paintAll"]').innerText(), new RegExp(`Paint everything that is missing \\(${missing}\\)`, 'i'));
  assert.match(await page.locator('[data-act="paintAllMixed"]').innerText(), /Paint the missing ones in random order/i);
  assert.equal(await page.locator('[data-act="paintAllMixed"]').isDisabled(), false);
  assert.equal(await page.locator('[data-act="stop"]').isDisabled(), true);
  assert.equal(fs.existsSync(path.join(repo, 'art', 'final')), false, 'nothing is written before anything is painted');
});

test('painting a group fills its tiles, and the files are named for the game', async () => {
  const followers = group('followers');
  await fake.set({ frame: 'pale', frameFor: followers[1], frameShare: 0.04 });
  await page.locator('.gcard[data-id="followers"]').click();
  await page.locator('#grid .tile').first().waitFor();
  assert.equal(await page.locator('#grid .tile').count(), nF());
  assert.equal(await page.locator('#grid .tile.s-missing').count(), nF());
  assert.match(await page.locator('#grid .tile').first().innerText(), /missing/i);

  await page.locator('[data-act="paintGroup"]').click();
  await answer(new RegExp(`^${nF()} pictures were added to the waiting line\\.$`));
  await page.locator('#grid .tile.s-waiting, #grid .tile.s-painting').first().waitFor();       // they wait, then they fill
  await page.locator('#paint .dot.busy').waitFor();
  await lib.until(async () => await page.locator('#grid .tile.s-finished').count() === nF(), 'the tiles to fill', 120);
  await idle();

  const keep = style().classes.follower.keep;
  for (const id of followers) assert.deepEqual(pngSize(final(id)), keep, 'art/final/' + id + '.png is a PNG at the size the class keeps');
  assert.deepEqual(Object.keys(manifest().pictures), [...followers].sort());
  for (const id of followers) assert.deepEqual([manifest().pictures[id].w, manifest().pictures[id].h], keep);
  assert.equal(manifest().pictures[followers[0]].file, followers[0] + '.png');
  assert.deepEqual(Object.keys(manifest().pictures[followers[0]]), ['file', 'w', 'h', 't'], 'a thing with one picture is listed as it always was');
  assert.equal(records()[followers[0]].saved, 'png');
  assert.equal(records()[followers[0]].for, followers[0]);
  assert.deepEqual(lib.filesUnder(path.join(repo, 'art', 'final')).filter(f => f.endsWith('.jpg')), [], 'no picture is saved with loss');
  assert.equal(await page.locator('#grid .tile img').count(), nF());
  assert.equal(await page.locator('#grid .tile .badge').count(), nF(), 'each new picture is marked as new');
  assert.ok(await page.locator('#grid .tile img').first().evaluate(i => i.complete && i.naturalWidth > 0), 'the picture of a tile loads');
  assert.match(await page.locator(`#grid .tile[data-id="${followers[1]}"]`).innerText(), /frame cut: 4% left and right/);
  assert.match(await page.locator('#ghead .counts').innerText(), new RegExp(`^${nF()} pictures: ${nF()} finished, 0 missing\\. A thing of this group may have up to 6 pictures in the game\\.$`));
  assert.match(await page.locator('#paint .total').innerText(), new RegExp(`${nF()} of ${assets.length} pictures are finished`));
  assert.match(await page.locator('#disk').innerText(), /^Their files take [\d.]+ (KB|MB) in art\/final\.$/);
  assert.equal(await page.locator('[data-act="paintGroup"]').isDisabled(), true);
  await fake.set({ frame: '' });
  await shot('group');
});

test('a tile opens the picture: large, as the game shows it, with its prompt; the arrow keys move on', async () => {
  const followers = group('followers');
  await page.locator(`#grid .tile[data-id="${followers[0]}"]`).click();
  await page.locator('#vacts .btn').first().waitFor();
  const detail = await studio.asset(followers[0]);
  assert.equal(await page.locator('#vtop h2').innerText(), detail.name);
  assert.match(await page.locator('#vtop .pos').innerText(), new RegExp(`^1 of ${nF()}$`));
  await lib.until(() => page.locator('#vbig img').evaluate(i => i.complete && i.naturalWidth > 0), 'the large picture to load');
  assert.deepEqual(await page.locator('#vbig img').evaluate(i => [i.naturalWidth, i.naturalHeight]), detail.paint, 'the large picture is the painted original');
  assert.deepEqual(await page.locator('#vshows .field').evaluate(f => [f.offsetWidth, f.offsetHeight]), [96, 96], 'a follower as the game shows it');
  assert.equal(await page.locator('#pSubject').inputValue(), detail.prompt.subject);
  assert.equal(await page.locator('#pSetting').inputValue(), detail.prompt.setting);
  assert.equal(await page.locator('#pMood').inputValue(), detail.prompt.mood);
  assert.equal(await page.locator('#vfull').innerText(), detail.full);
  assert.deepEqual(await page.locator('#vacts .btn').allInnerTexts().then(t => t.map(x => x.toLowerCase())), ['delete and paint again', 'paint two more to choose from', 'paint another picture of this', 'remove from the game']);
  assert.equal(await page.locator('#vstrip .thumb').count(), 1, 'the pictures it has in the game: one');
  assert.match(await page.locator('#vstrip').innerText(), /In the game\s+1 picture\.\s+A thing of this kind may have up to 6\./i);
  assert.equal(await page.locator('#vhow').innerText(), '');
  assert.match(await page.locator('#vfacts').innerText(), new RegExp('its file\\s+art/final/' + followers[0] + '\\.png'));
  assert.equal((await row(followers[0])).n, undefined, 'a picture that was opened is no longer new');
  await shot('asset');

  await page.keyboard.press('ArrowRight');
  await lib.until(async () => await page.locator('#vtop .pos').innerText() === `2 of ${nF()}`, 'the next picture');
  assert.equal(await page.locator('#vtop h2').innerText(), (await studio.asset(followers[1])).name);
  assert.match(await page.locator('#vmeta').innerText(), /Frame cut: 4% left and right\. The shaded part is not in the game's picture\./);
  assert.equal(await page.locator('#vbig .off').count(), 4);
  await page.keyboard.press('ArrowRight');
  await lib.until(async () => await page.locator('#vtop .pos').innerText() === `3 of ${nF()}`, 'the one after');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await lib.until(async () => await page.locator('#vtop .pos').innerText() === `1 of ${nF()}`, 'back at the first');
  await page.keyboard.press('ArrowLeft');                                                     // at the first one it stays
  assert.equal(await page.locator('#vtop .pos').innerText(), `1 of ${nF()}`);
});

test('"Keep the whole picture" makes the picture again from the uncut original, and back', async () => {
  const id = group('followers')[1];
  await openAsset(id);
  const cutT = (await row(id)).t;
  assert.equal(records()[id].whole, false);
  assert.deepEqual(records()[id].cut, { left: 45, right: 45, top: 0, bottom: 0 });
  await page.locator('#vswitch .switch').click();
  await lib.until(async () => (await row(id)).whole === 1, 'the whole picture to be kept');
  assert.equal(records()[id].whole, true);
  assert.deepEqual(records()[id].cut, { left: 0, right: 0, top: 0, bottom: 0 });
  assert.notEqual((await row(id)).t, cutT, 'the game is told that the picture changed');
  await lib.until(async () => await page.locator('#vbig .off').count() === 0, 'the shading to go');
  assert.match(await page.locator('#vswitch').innerText(), /The search for a frame is off for this picture/);
  await page.locator('#vswitch .switch').click();
  await lib.until(async () => (await row(id)).whole === undefined && (await row(id)).t === cutT, 'the frame to be cut again');
  assert.equal(records()[id].whole, false);
});

test('"Set the edges by hand": the box is pulled on the original, and the picture is made again from what is inside', async () => {
  const id = group('followers')[1];
  await openAsset(id);
  const cutT = (await row(id)).t, kept = records()[id].kept;
  await page.locator('[data-act=cutOpen]').click();
  await page.waitForSelector('#cut .cutbox');
  assert.equal(await page.locator('#cutYes').isDisabled(), false);
  // Escape closes the sheet and leaves the picture open and as it was.
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#cut').count(), 0);
  assert.equal(await page.locator('#vbig').count(), 1);
  assert.equal((await row(id)).t, cutT);
  await page.locator('[data-act=cutOpen]').click();
  const pic = await page.locator('.cutpic').boundingBox(), se = await page.locator('.cutbox .se').boundingBox(), k = records()[id].original[0] / pic.width;
  await page.mouse.move(se.x + se.width / 2, se.y + se.height / 2);
  await page.mouse.down();
  await page.mouse.move(se.x + se.width / 2 - 120, se.y + se.height / 2 - 120, { steps: 6 });
  await page.mouse.up();
  await page.keyboard.press('ArrowRight');
  await shot('edges-box');
  await page.locator('#cutYes').click();
  await lib.until(async () => (await row(id)).cut === 'edges set by hand', 'the edges to be set');
  const r = records()[id];
  assert.equal(r.hand, true);
  assert.ok(Math.abs(r.kept[2] - (kept[2] - 120 * k)) <= 3, `the box is smaller by what it was pulled: ${kept} became ${r.kept}`);
  assert.ok(Math.abs(r.kept[0] - (kept[0] + 1)) <= 1 && Math.abs(r.kept[1] - kept[1]) <= 1, `the corner across stayed, but for one press of an arrow key: ${kept} became ${r.kept}`);
  await lib.until(async () => await page.locator('#cut').count() === 0, 'the sheet to close');
  await lib.until(async () => /You set the edges of this picture by hand/.test(await page.locator('#vswitch').innerText()), 'the note under the picture');
  await shot('edges-set');
  await page.locator('[data-act=cutBack]').click();
  await lib.until(async () => (await row(id)).t === cutT, 'the frame to be found again');
  assert.equal(records()[id].hand, undefined);
});

test('"Delete and paint again": one click, the old picture is kept aside, the new one takes its place', async () => {
  const id = group('followers')[0];
  await openAsset(id);
  const seed = await seedShown(), t = (await row(id)).t;
  const png = fs.readFileSync(path.join(repo, 'art', 'originals', id + '.png')), had = fs.readFileSync(final(id));
  assert.equal(seed, records()[id].seed);

  await page.locator('[data-act="repaint"]').click();
  await answer(/^The picture was moved to the removed folder\. A new one is at the head of the waiting line\.$/);
  await lib.until(async () => (await row(id)).s === 'finished' && (await row(id)).t !== t, 'the new picture to arrive', 30);
  await lib.until(async () => await seedShown() === seed + 1, 'the page to show the new picture');

  assert.equal(records()[id].seed, seed + 1, 'a seed that was not used before');
  assert.ok(fs.existsSync(final(id)), 'the same file name as before');
  assert.deepEqual(fs.readFileSync(removed(id, seed, '.png')), png, 'the old original is in the removed folder');
  assert.deepEqual(fs.readFileSync(removed(id, seed, '.final.png')), had, 'and so is the picture the game had');
  assert.notEqual(manifest().pictures[id].t, t);
  assert.match(await page.locator('#vmeta').innerText(), /1 earlier picture of it is in the removed folder\./);
});

test('"Paint two more to choose from" and "Use this one"', async () => {
  const id = group('followers')[0];
  await openAsset(id);
  const seed = await seedShown(), t = (await row(id)).t;

  await page.locator('[data-act="more"]').click();
  await answer(/^They are at the head of the waiting line and will appear beside the picture\.$/);
  await lib.until(async () => await page.locator('#vbig [data-act="use"]').count() === 2, 'two pictures to choose from beside the current one', 30);
  await idle();
  assert.equal((await row(id)).t, t, 'the picture of the game stays while there is a choice');
  assert.equal(await page.locator('#vbig .cell').count(), 3);
  assert.match(await page.locator('#vbig .cell.now').innerText(), /The picture of the game now/);
  // a thing that may have several pictures: a picture to choose from can take the place of the one there is, or be added
  assert.deepEqual(await page.locator('#vbig .cell:not(.now)').first().locator('.btn').allInnerTexts().then(t => t.map(x => x.toLowerCase())), ['use this one', 'add to the game as another picture', 'remove']);
  assert.match(await page.locator('#vbig .cell:not(.now)').first().innerText(), new RegExp('strength 1\\.0\\s*seed ' + (seed + 1)));
  await lib.until(() => page.locator('#vbig .cell img').evaluateAll(list => list.every(i => i.complete && i.naturalWidth > 0)), 'the three pictures to load');
  const seeds = await page.locator('#vbig [data-act="use"]').evaluateAll(list => list.map(b => Number(b.dataset.seed)));
  assert.deepEqual(seeds, [seed + 1, seed + 2]);
  await shot('asset-choose');
  await shot('v2-candidate');

  await page.locator(`#vbig [data-act="use"][data-seed="${seeds[1]}"]`).click();
  await answer(/^This is now the picture the game uses\. The one before is kept beside it\.$/);
  await lib.until(async () => await seedShown() === seeds[1], 'the chosen picture to be the picture of the game');
  assert.equal(records()[id].seed, seeds[1]);
  assert.notEqual(manifest().pictures[id].t, t);
  assert.deepEqual(await page.locator('#vbig [data-act="use"]').evaluateAll(list => list.map(b => Number(b.dataset.seed))), [seed, seeds[0]], 'the one before can be chosen again');

  await page.locator(`#vbig [data-act="removeCand"][data-seed="${seeds[0]}"]`).click();
  await lib.until(async () => await page.locator('#vbig [data-act="use"]').count() === 1, 'the removed candidate to go');
  assert.ok(fs.existsSync(removed(id, seeds[0], '.png')));
});

test('"Delete" puts the picture back to missing, so the game falls back to its placeholder', async () => {
  const id = group('followers')[2];
  await openAsset(id);
  const seed = await seedShown();
  await page.locator('[data-act="delete"]').click();
  await answer(/^The picture was moved to the removed folder\. The game shows its placeholder again\.$/);
  await page.locator('#vbig .nothing').waitFor();
  assert.match(await page.locator('#vbig .nothing').innerText(), /missing\s+There is no picture yet\. The game shows its placeholder in this place\./i);
  assert.equal(fs.existsSync(final(id)), false);
  assert.equal(manifest().pictures[id], undefined);
  assert.equal(records()[id], undefined);
  assert.ok(fs.existsSync(removed(id, seed, '.final.png')));
  assert.ok(fs.existsSync(removed(id, seed, '.png')));
  assert.deepEqual(await page.locator('#vacts .btn').allInnerTexts().then(t => t.map(x => x.toLowerCase())), ['paint', 'paint two more to choose from']);
  await page.keyboard.press('Escape');
  await page.locator(`#grid .tile.s-missing[data-id="${id}"]`).waitFor();
});

test('a prompt is changed on the page, saved, and painted with', async () => {
  const id = group('followers')[2];
  await openAsset(id);
  const written = (await studio.asset(id)).prompt.subject, changed = written + ', with a lantern held high';
  await page.locator('#pSubject').fill(changed);
  await lib.until(async () => (await page.locator('#vfull').innerText()).includes('with a lantern held high'), 'the whole prompt to follow what is typed');
  await page.keyboard.press('ArrowRight');                                                    // typing in the prompt does not turn the page
  assert.equal(await page.locator('#vtop h2').innerText(), (await studio.asset(id)).name);

  await page.locator('[data-act="save"]').click();
  await answer(/^The prompt was saved\.$/);
  const edited = JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'prompts-edited.json'), 'utf8'));
  assert.equal(edited[id].subject, changed);
  assert.deepEqual(Object.keys(edited[id]).sort(), ['mood', 'setting', 'subject']);
  await lib.until(async () => /This prompt was changed on this page\./.test(await page.locator('#vprompt .from').innerText()), 'the page to say that the prompt was changed here');

  await page.locator('#pMood').fill('Watchful and tired.');
  await page.locator('[data-act="savePaint"]').click();
  await lib.until(async () => (await row(id)).s === 'finished', 'the picture painted with the new prompt', 30);
  assert.ok(records()[id].prompt.includes('with a lantern held high'));
  assert.ok(records()[id].prompt.includes('Watchful and tired.'));
  assert.equal(records()[id].subject, changed);
  const sent = (await fake.received()).at(-1).prompt;
  assert.equal(Object.values(sent).find(b => b.class_type === 'CLIPTextEncode').inputs.text, records()[id].prompt);
  assert.equal(await page.locator('#vfull').innerText(), records()[id].prompt);
  // The prompt files themselves are never written by the program.
  const original = JSON.parse(fs.readFileSync(path.join(lib.repoRoot, 'art', 'studio', 'data', 'prompts', 'followers.json'), 'utf8'));
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'prompts', 'followers.json'), 'utf8')), original);
});

// ------------------------------------------------------------------ several pictures of one thing

const rx = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const thumbs = () => page.locator('#vstrip .thumb').evaluateAll(l => l.map(t => Number(t.dataset.n)));
const actTexts = () => page.locator('#vacts .btn').allInnerTexts().then(t => t.map(x => x.toLowerCase()));
const HOW3 = 'The game shows one of these 3 pictures. Which one is fixed for a whole run, so a thing looks the same from the start of a run to its end, and can look different in the next run.';

test('a thing can have several pictures: one is added, another painted, each has its own buttons', async () => {
  const id = group('followers')[0], name = (await studio.asset(id)).name;
  await openAsset(id);
  const first = await seedShown();
  const [left] = await page.locator('#vbig [data-act="use"]').evaluateAll(l => l.map(b => Number(b.dataset.seed)));
  const mainBytes = fs.readFileSync(final(id)), t = manifest().pictures[id].t;

  // "Add to the game as another picture": the candidate becomes a further picture, and the one there is stays
  await page.locator(`#vbig [data-act="add"][data-seed="${left}"]`).click();
  await answer(new RegExp(`^The picture was added to the game\\. ${rx(name)} now has 2 pictures in the game\\.$`));
  await lib.until(async () => (await thumbs()).length === 2, 'two pictures in the row "In the game"');
  assert.deepEqual(fs.readFileSync(final(id)), mainBytes, 'the main picture is untouched');
  assert.deepEqual(pngSize(final(id, 2)), style().classes.follower.keep);
  assert.ok(fs.existsSync(path.join(repo, 'art', 'originals', id + '.2.png')), 'its original follows the same naming');
  assert.equal(records()[id + '.2'].seed, left);
  const entry = manifest().pictures[id];
  assert.deepEqual(Object.keys(entry), ['file', 'w', 'h', 't', 'more'], 'the main picture is listed as before, and the further one under "more"');
  assert.deepEqual([entry.file, entry.t], [id + '.png', t]);
  assert.deepEqual(entry.more.map(m => Object.keys(m)), [['file', 'w', 'h', 't']]);
  assert.equal(entry.more[0].file, id + '.2.png');

  // "Paint another picture of this"
  await page.locator('[data-act="another"]').click();
  await answer(/^Another picture of it is at the head of the waiting line\. The ones it has are kept\.$/);
  await lib.until(async () => (await row(id)).k === 3, 'the third picture', 30);
  await idle();
  await lib.until(async () => (await thumbs()).length === 3 && /\b3 pictures\./.test(await page.locator('#vstrip').innerText()), 'three pictures in the row');
  assert.deepEqual(await thumbs(), [1, 2, 3]);
  assert.match(await page.locator('#vstrip').innerText(), /In the game\s+3 pictures\. Click one to see it large\.\s+A thing of this kind may have up to 6\./i);
  assert.deepEqual(await page.locator('#vstrip .thumb .mark').allInnerTexts().then(l => l.map(x => x.toLowerCase())), ['main picture'], 'the main picture is first and marked');
  assert.equal(await page.locator('#vstrip .thumb').first().evaluate(b => b.classList.contains('on')), true, 'the main picture is the one shown large');
  assert.equal(await page.locator('#vhow').innerText(), HOW3);
  assert.equal(await seedShown(), first);
  assert.deepEqual(await actTexts(), ['delete and paint again', 'paint two more to choose from', 'paint another picture of this', 'remove from the game']);
  assert.deepEqual(manifest().pictures[id].more.map(m => m.file), [id + '.2.png', id + '.3.png']);
  const third = records()[id + '.3'].seed;
  assert.ok(third !== first && third !== left, 'a seed that was not used before');

  // a click on one shows it large, with its own seed, date, frame note and switch
  await page.locator('#vstrip .thumb[data-n="3"]').click();
  await lib.until(async () => await seedShown() === third, 'the third picture to be shown large');
  assert.match(await page.locator('#vmeta').innerText(), /^Painted on \d+ \w+ \d{4} at \d\d:\d\d with seed \d+, at \d+ by \d+\. The game gets it at \d+ by \d+\./);
  assert.equal(await page.locator('#vswitch .switch').count(), 1);
  assert.match(await page.locator('#vfacts').innerText(), new RegExp('its file\\s+art/final/' + rx(id) + '\\.3\\.png'));
  assert.deepEqual(await actTexts(), ['delete and paint again', 'paint two more to choose from', 'paint another picture of this', 'make this the main picture', 'remove from the game']);
  await lib.until(() => page.locator('#vbig img, #vstrip img').evaluateAll(list => list.every(i => i.complete && i.naturalWidth > 0)), 'the pictures to load');
  await shot('v2-three-pictures');
});

test('"Make this the main picture" swaps two pictures; "Delete and paint again" and "Remove from the game" touch one only', async () => {
  const id = group('followers')[0], name = (await studio.asset(id)).name;
  const one = fs.readFileSync(final(id)), two = fs.readFileSync(final(id, 2)), three = fs.readFileSync(final(id, 3));
  const seeds = [records()[id].seed, records()[id + '.2'].seed, records()[id + '.3'].seed];

  // the third picture is shown large: it changes places with the main one
  await page.locator('[data-act="main"]').click();
  await answer(/^This is now the main picture\. It changed places with the one that was the main picture before\.$/);
  await lib.until(async () => records()[id].seed === seeds[2], 'the two to change places');
  assert.deepEqual(fs.readFileSync(final(id)), three);
  assert.deepEqual(fs.readFileSync(final(id, 3)), one);
  assert.deepEqual(fs.readFileSync(final(id, 2)), two, 'the picture in between is not touched');
  assert.deepEqual([records()[id].seed, records()[id + '.2'].seed, records()[id + '.3'].seed], [seeds[2], seeds[1], seeds[0]], 'their records changed places with them');
  await lib.until(async () => await seedShown() === seeds[2], 'the new main picture to be shown large');
  assert.equal(await page.locator('#vstrip .thumb.on .mark').innerText().then(x => x.toLowerCase()), 'main picture');

  // "Delete and paint again" on picture 2 replaces only that one, and it keeps its number
  await page.locator('#vstrip .thumb[data-n="2"]').click();
  await lib.until(async () => await seedShown() === seeds[1], 'the second picture to be shown large');
  await page.locator('[data-act="repaint"]').click();
  await answer(/^The picture was moved to the removed folder\. A new one is at the head of the waiting line\.$/);
  await lib.until(async () => records()[id + '.2'] && records()[id + '.2'].seed !== seeds[1], 'the new second picture', 30);
  await idle();
  assert.deepEqual(fs.readFileSync(removed(id, seeds[1], '.final.png')), two);
  assert.deepEqual(fs.readFileSync(final(id)), three);
  assert.deepEqual(fs.readFileSync(final(id, 3)), one);
  assert.deepEqual(await thumbs(), [1, 2, 3]);
  await lib.until(async () => await seedShown() === records()[id + '.2'].seed, 'the new picture to be shown large in the same place');

  // "Remove from the game" on the main picture: only that one goes, and the next one becomes the main picture
  const newTwo = fs.readFileSync(final(id, 2));
  await page.locator('#vstrip .thumb[data-n="1"]').click();
  await lib.until(async () => await seedShown() === seeds[2], 'the main picture to be shown large');
  await page.locator('[data-act="delete"]').click();
  await answer(new RegExp(`^The picture was moved to the removed folder\\. ${rx(name)} has 2 pictures left in the game\\. The next one is now its main picture\\.$`));
  await lib.until(async () => (await thumbs()).length === 2, 'two pictures to be left');
  assert.deepEqual(fs.readFileSync(removed(id, seeds[2], '.final.png')), three, 'nothing is erased');
  assert.deepEqual(fs.readFileSync(final(id)), newTwo, 'the next one took the name of the main picture');
  assert.equal(fs.existsSync(final(id, 2)), false);
  assert.deepEqual(fs.readFileSync(final(id, 3)), one, 'number 3 stays number 3: a number is a name, not a position');
  assert.deepEqual(manifest().pictures[id].more.map(m => m.file), [id + '.3.png']);
  assert.deepEqual(await thumbs(), [1, 3]);
  assert.equal((await row(id)).s, 'finished');

  // the next new one takes the lowest free number
  await page.locator('[data-act="another"]').click();
  await lib.until(async () => (await row(id)).k === 3, 'a third picture again', 30);
  await idle();
  assert.deepEqual(manifest().pictures[id].more.map(m => m.file), [id + '.2.png', id + '.3.png']);
  assert.deepEqual(fs.readFileSync(final(id, 3)), one);
});

test('the most a thing may have, the marks in a group, the filter "with one picture only", and one more of each', async () => {
  const followers = group('followers'), full = followers[1], name = (await studio.asset(full)).name;
  for (let i = 0; i < 5; i++) assert.equal((await studio.press('another', { id: full })).ok, true);
  await idle();
  assert.equal((await row(full)).k, 6);
  assert.equal((await row(full)).r, undefined, 'it has no room for a further picture');

  // at the limit the button refuses with a plain sentence, and nothing is added
  await openAsset(full);
  const sent = (await fake.received()).length;
  await page.locator('[data-act="another"]').click();
  await answer(new RegExp(`^${rx(name)} has 6 pictures in the game, and that is the most it may have\\. Take one out of the game first\\.$`));
  assert.equal((await fake.received()).length, sent);
  assert.equal((await studio.state()).line.waiting, 0);
  // a picture to choose from cannot be added either
  assert.equal((await studio.press('more', { id: full, count: 1 })).ok, true);
  await idle();
  await lib.until(async () => await page.locator('#vbig [data-act="add"]').count() === 1, 'a picture to choose from');
  await page.locator('#vbig [data-act="add"]').click();
  await answer(/has 6 pictures in the game, and that is the most it may have\. Take one out of the game first\.$/);
  assert.equal((await row(full)).k, 6);
  await page.locator('#vbig [data-act="removeCand"]').click();
  await lib.until(async () => await page.locator('#vbig [data-act="use"]').count() === 0, 'the candidate to go');

  // the group: things are counted, not pictures; a tile with more than one picture carries a small mark
  await openGroup('followers');
  assert.match(await page.locator('#ghead .counts').innerText(), new RegExp(`^${nF()} pictures: ${nF()} finished, 0 missing\\.`));
  const marks = await page.locator('#grid .tile').evaluateAll(l => Object.fromEntries(l.map(t => [t.dataset.id, (t.querySelector('.badge.low') || {}).textContent || ''])));
  assert.equal(marks[full], '6 pictures');
  assert.equal(marks[followers[0]], '3 pictures');
  assert.deepEqual(Object.values(marks).filter(m => m === '').length, nF() - 2, 'a thing with one picture has no mark');
  await lib.until(() => page.locator('#grid .tile img').evaluateAll(list => list.every(i => i.complete && i.naturalWidth > 0)), 'the tiles to load');
  await shot('v2-group-marks');

  await page.locator('.filters [data-id="one"]').click();
  assert.equal(await page.locator('#grid .tile').count(), nF() - 2);
  assert.equal(await page.locator(`#grid .tile[data-id="${full}"]`).count(), 0);
  await page.locator('.filters [data-id="all"]').click();

  // "Paint one more picture of each (n)": the count and the time are said before anything starts
  const more = page.locator('[data-act="askMore"]');
  assert.match(await more.innerText(), new RegExp(`^Paint one more picture of each \\(${nF() - 1}\\)$`, 'i'));
  await more.click();
  await page.locator('#ask:not([hidden])').waitFor();
  assert.match(await page.locator('#askBody').innerText(), new RegExp(`^${nF() - 1} things of this group have a picture and can get a further one\\. Each of them gets one more picture, with a new seed\\. The pictures there are already are kept\\.\\s+${nF() - 1} pictures at a second each take about a minute\\. "Stop painting" ends it at any time\\.$`));
  assert.equal(await page.locator('#askYes').innerText().then(x => x.toLowerCase()), `paint ${nF() - 1} pictures`);
  await page.locator('[data-act="askNo"]').click();                                           // "Not now": nothing happens
  await page.locator('#ask').waitFor({ state: 'hidden' });
  assert.equal((await studio.state()).line.waiting + (await studio.state()).line.handed.length, 0);
  await more.click();
  await page.locator('#askYes').click();
  await answer(new RegExp(`^${nF() - 1} pictures were added to the waiting line, one for each thing\\. The pictures there are already are kept\\.$`));
  await idle();
  assert.equal((await row(followers[0])).k, 4);
  assert.equal((await row(full)).k, 6, 'the thing that is full got none');
  for (const id of followers.slice(2)) assert.equal((await row(id)).k, 2);
  assert.match(await page.locator('#ghead .counts').innerText(), new RegExp(`^${nF()} pictures: ${nF()} finished, 0 missing\\.`));
  assert.match(await page.locator('#paint .total').innerText(), new RegExp(`${nF()} of ${assets.length} pictures are finished`), 'the count at the top counts things too');
  for (const id of followers.slice(2)) assert.deepEqual(manifest().pictures[id].more.map(m => m.file), [id + '.2.png']);
});

// ------------------------------------------------------------------ a card has exactly one picture

test('on a card nothing changes: one picture, the buttons as they were, and nothing said about several', async () => {
  const cards = group('cards-common'), id = cards[0];
  assert.equal((await studio.press('paint', { id })).ok, true);
  await idle();
  await openAsset(id);
  await lib.until(() => page.locator('#vbig img').evaluate(i => i.complete && i.naturalWidth > 0), 'the card picture to load');
  assert.deepEqual(await actTexts(), ['delete and paint again', 'paint two more to choose from', 'delete']);
  assert.equal(await page.locator('#vstrip').innerText(), '');
  assert.equal(await page.locator('#vhow').innerText(), '');
  for (const part of ['#vacts', '#vmeta', '#vswitch', '#vbig'])
    assert.doesNotMatch(await page.locator(part).innerText(), /main picture|another picture|in the game|several/i, part + ' of a card says nothing about several pictures');
  const keep = style().classes.card.keep, entry = manifest().pictures[id];
  assert.deepEqual(entry, { file: id + '.png', w: keep[0], h: keep[1], t: entry.t });
  assert.deepEqual(pngSize(final(id)), keep);
  await shot('v2-card');

  // a picture to choose from can only take the place of the one there is
  assert.equal((await studio.press('more', { id, count: 1 })).ok, true);
  await idle();
  await lib.until(async () => await page.locator('#vbig [data-act="use"]').count() === 1, 'a picture to choose from');
  assert.deepEqual(await page.locator('#vbig .cell:not(.now) .btn').allInnerTexts().then(t => t.map(x => x.toLowerCase())), ['use this one', 'remove']);
  const refusal = 'A card has exactly one picture in the game, so it cannot get a further one. "Delete and paint again" or "Use this one" replaces the picture it has.';
  assert.deepEqual(await studio.press('another', { id }), { ok: false, message: refusal });
  assert.deepEqual(await studio.press('add', { id, seed: (await studio.asset(id)).candidates[0].seed }), { ok: false, message: refusal });
  assert.equal((await row(id)).k, undefined);
  assert.equal(fs.existsSync(final(id, 2)), false);
  await page.locator('#vbig [data-act="removeCand"]').click();
  await lib.until(async () => await page.locator('#vbig [data-act="use"]').count() === 0, 'the candidate to go');

  // the group of cards offers nothing about several pictures
  await openGroup('cards-common');
  assert.match(await page.locator('#ghead .counts').innerText(), new RegExp(`^${cards.length} pictures: 1 finished, ${cards.length - 1} missing\\.$`));
  assert.equal(await page.locator('[data-act="askMore"]').count(), 0);
  assert.equal(await page.locator('.filters [data-id="one"]').count(), 0);
  assert.equal(await page.locator('#grid .tile .badge.low').count(), 0);
});

// ------------------------------------------------------------------ the kind of picture, the style strength, an older prompt

const promptOf = (id, shot) => {
  const st = style(), a = assets.find(x => x.id === id), cls = st.classes[a.class];
  const p = JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'prompts', 'cards-common.json'), 'utf8'))[id];
  const frame = (shot && cls.shots && cls.shots[shot] ? cls.shots[shot] : cls).frame;
  return [st.lora.trigger, frame.replace('{subject}', p.subject).replace('{setting}', p.setting || ''), p.mood, st.world, st.edge].join(' ');
};

test('the kind of picture of a card is chosen beside its texts, saved, painted with, recorded, and put back', async () => {
  const id = group('cards-common')[0], shots = style().classes.card.shots;
  const written = JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'prompts', 'cards-common.json'), 'utf8'))[id];
  const other = Object.keys(shots).find(s => s !== written.shot && shots[s].frame !== shots[written.shot].frame);
  await openAsset(id);
  assert.match(await page.locator('#vprompt').innerText(), /Kind of picture: how the subject is shown/);
  assert.deepEqual(await page.locator('#pShot option').evaluateAll(l => l.map(o => [o.value, o.textContent])), Object.entries(shots).map(([k, v]) => [k, v.label + (k === written.shot ? ' (recommended for this picture)' : '')]), 'the kinds of picture of the class, by their labels, and which one the prompt was written for');
  assert.equal(await page.locator('#pShot').inputValue(), written.shot);
  assert.equal(await page.locator('#vfull').innerText(), promptOf(id, written.shot));
  assert.equal(records()[id].shot, written.shot, 'the record of a picture names its kind');
  assert.equal(records()[id].prompt, promptOf(id, written.shot));

  // the whole prompt follows the choice
  await page.locator('#pShot').selectOption(other);
  await lib.until(async () => await page.locator('#vfull').innerText() === promptOf(id, other), 'the whole prompt to follow the kind of picture');
  await shot('v2-shot');

  await page.locator('[data-act="savePaint"]').click();
  await lib.until(async () => records()[id] && records()[id].shot === other, 'the picture painted as the other kind', 30);
  await idle();
  assert.equal(records()[id].prompt, promptOf(id, other));
  const sent = (await fake.received()).at(-1).prompt;
  assert.equal(Object.values(sent).find(b => b.class_type === 'CLIPTextEncode').inputs.text, promptOf(id, other));
  const edited = JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'prompts-edited.json'), 'utf8'));
  assert.deepEqual(edited[id], { subject: written.subject, setting: written.setting, mood: written.mood, shot: other, who: written.who, light: written.light },
    'the kind of picture is saved with the texts, and the plan of the card (who, light) is kept as it was written');
  await lib.until(async () => await page.locator('#pShot').inputValue() === other, 'the page to show the saved kind');
  assert.equal(await page.locator('#vchanged').count(), 0);

  // "Put back the one that was written for it" brings the kind of picture back with the texts
  await page.locator('[data-act="written"]').click();
  assert.equal(await page.locator('#pShot').inputValue(), written.shot);
  await page.locator('[data-act="save"]').click();
  await answer(/^The prompt was saved\.$/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'prompts-edited.json'), 'utf8'))[id], undefined);
  // the picture there is was painted as the other kind: the page says that the prompt has changed since
  await page.locator('#vchanged').waitFor();
  assert.equal(await page.locator('#vchanged').innerText(), 'The prompt has changed since this was painted.');
  assert.equal((await row(id)).x, 1);
});

test('the style strength is set in the Painting box and holds for every picture painted from then on', async () => {
  const cards = group('cards-common'), id = cards[0], next = cards[1];
  const settings = path.join(repo, 'art', 'studio', 'data', 'settings.json');
  await openGroup('cards-common');
  assert.match(await page.locator('#strength .sl').innerText(), /^Style strength: 1\.0$/);
  assert.deepEqual(await page.locator('#strength .seg button').allInnerTexts(), ['1.0', '0.9', '0.8', '0.7', '0.6']);
  assert.equal(fs.existsSync(settings), false, 'nothing is written until a strength is chosen');

  await page.locator('#strength [data-v="0.8"]').click();
  await answer(/^Style strength is now 0\.8\. It holds for every picture that is sent to ComfyUI from now on\. The pictures there are already stay as they are\.$/);
  await lib.until(async () => /^Style strength: 0\.8$/.test(await page.locator('#strength .sl').innerText()), 'the box to show the new strength');
  assert.equal(JSON.parse(fs.readFileSync(settings, 'utf8')).loraStrength, 0.8);
  assert.equal(await page.locator('#strength .seg button.on').innerText(), '0.8');

  // the next picture is painted at 0.8, and its record says so
  assert.equal((await studio.press('paint', { id: next })).ok, true);
  await idle();
  const lora = b => b.class_type === 'LoraLoaderModelOnly' || b.class_type === 'LoraLoader';
  assert.equal(Object.values((await fake.received()).at(-1).prompt).find(lora).inputs.strength_model, 0.8);
  assert.equal(records()[next].loraStrength, 0.8);
  assert.equal(records()[id].loraStrength, 1, 'the picture there was stays as it is');

  // the group tells the pictures painted at another strength apart
  await lib.until(async () => /Painted at another strength \(1\)/.test(await page.locator('.filters').innerText()), 'the filter to appear');
  await page.locator('.filters [data-id="strength"]').click();
  assert.deepEqual(await page.locator('#grid .tile').evaluateAll(l => l.map(t => t.dataset.id)), [id]);
  assert.match(await page.locator(`#grid .tile[data-id="${id}"]`).innerText(), /painted at strength 1\.0/, 'the tile says the strength its picture was painted at');
  await lib.until(() => page.locator('#grid .tile img').evaluateAll(list => list.every(i => i.complete && i.naturalWidth > 0)), 'the tile to load');
  await shot('v2-strength');

  // an open picture says its strength; pictures to choose from are painted at the strength set now, and each says its own
  await openAsset(id);
  assert.match(await page.locator('#vmeta').innerText(), /Its style strength is 1\.0; the strength set now is 0\.8\./);
  await page.locator('[data-act="more"]').click();
  await lib.until(async () => await page.locator('#vbig [data-act="use"]').count() === 2, 'two pictures to choose from', 30);
  await idle();
  const seed = records()[id].seed;
  const cells = await page.locator('#vbig .cell .cb').evaluateAll(l => l.map(c => [...c.querySelectorAll('.made, .seed')].map(x => x.textContent).join(' ')));
  assert.equal(cells[0], `strength 1.0 seed ${seed}`);
  assert.match(cells[1], /^strength 0\.8 seed \d+$/);
  assert.match(cells[2], /^strength 0\.8 seed \d+$/);
  await lib.until(() => page.locator('#vbig .cell img').evaluateAll(list => list.every(i => i.complete && i.naturalWidth > 0)), 'the three pictures to load');
  await shot('v2-strength-compare');

  // back to the strength of style.json
  await page.keyboard.press('Escape');
  await page.locator('#strength [data-v="1"]').click();
  await answer(/^Style strength is now 1\.0\./);
  assert.equal(JSON.parse(fs.readFileSync(settings, 'utf8')).loraStrength, 1);
});

test('pictures painted from an older prompt say so, and a group paints these again', async () => {
  const cards = group('cards-common'), [a, b] = cards;
  // The prompt of a second card arrives rewritten, as with a sync: its file in the test's copy of the repository changes.
  const file = path.join(repo, 'art', 'studio', 'data', 'prompts', 'cards-common.json'), all = JSON.parse(fs.readFileSync(file, 'utf8'));
  all[b].mood = all[b].mood + ' The air is still.';
  fs.writeFileSync(file, JSON.stringify(all, null, 2) + '\n');
  await lib.until(async () => (await row(b)).x === 1, 'the second card to count as painted from an older prompt', 20);

  await openGroup('cards-common');
  for (const id of [a, b]) assert.match(await page.locator(`#grid .tile[data-id="${id}"]`).innerText(), /the prompt has changed since this was painted/);
  assert.match(await page.locator('.filters [data-id="changed"]').innerText(), /^Prompt changed since painted \(2\)$/i);
  await page.locator('.filters [data-id="changed"]').click();
  assert.deepEqual(await page.locator('#grid .tile').evaluateAll(l => l.map(t => t.dataset.id)), [a, b]);
  const again = page.locator('[data-act="askChanged"]');
  assert.match(await again.innerText(), /^Paint these again \(2\)$/i);
  await lib.until(() => page.locator('#grid .tile img').evaluateAll(list => list.every(i => i.complete && i.naturalWidth > 0)), 'the tiles to load');
  await shot('v2-changed');

  const seeds = [records()[a].seed, records()[b].seed], had = [fs.readFileSync(final(a)), fs.readFileSync(final(b))];
  await again.click();
  await page.locator('#ask:not([hidden])').waitFor();
  const says = await page.locator('#askBody').innerText();
  assert.match(says, /^2 pictures of this group were painted from a prompt that has changed since\. Each of them is painted again from the prompt as it is now\. What becomes of the old ones\?/);
  assert.match(says, /They stay in the game\. The new ones lie beside them, and you choose\./);
  assert.match(says, /2 pictures at a second each take about a minute\./);
  assert.equal(await page.locator('#askBody input[value="beside"]').isChecked(), true, 'nothing is replaced unless it is asked for');
  await shot('v4-paint-again');
  await page.locator('#askBody input[value="replace"]').check();
  await page.locator('#askYes').click();
  await answer(/^2 pictures were moved to the removed folder\. New ones from the prompts as they are now are in the waiting line\.$/);
  await idle();
  await lib.until(async () => (await row(a)).s === 'finished' && (await row(b)).s === 'finished', 'the two cards to be painted again', 30);
  assert.deepEqual(fs.readFileSync(removed(a, seeds[0], '.final.png')), had[0]);
  assert.deepEqual(fs.readFileSync(removed(b, seeds[1], '.final.png')), had[1]);
  assert.equal(records()[a].prompt, promptOf(a, all[a].shot));
  assert.ok(records()[b].prompt.includes('The air is still.'));
  assert.equal((await row(a)).x, undefined);
  assert.equal((await row(b)).x, undefined);
  await lib.until(async () => await page.locator('#grid .tile').count() === 0, 'no picture to be left under the filter');
  assert.match(await page.locator('#gnone').innerText(), /No picture of this group was painted from an older prompt\./);
  assert.equal(await page.locator('[data-act="askChanged"]').count(), 0);
});

test('a group is painted again beside its pictures: "Use this one" takes the new one, "Keep this one" marks the old one as good', async () => {
  const b = group('cards-common')[1], file = path.join(repo, 'art', 'studio', 'data', 'prompts', 'cards-common.json'), all = JSON.parse(fs.readFileSync(file, 'utf8'));
  all[b].mood = all[b].mood + ' A crow calls.';
  fs.writeFileSync(file, JSON.stringify(all, null, 2) + '\n');
  await lib.until(async () => (await row(b)).x === 1, 'the card to count as painted from an older prompt', 20);
  const had = fs.readFileSync(final(b));
  await openGroup('cards-common');
  await page.locator('[data-act="askChanged"]').click();
  await page.locator('#askYes').click();
  await answer(/^1 picture was added to the waiting line\. It will lie beside the one there is, and nothing is replaced\.$/);
  await idle();
  await lib.until(async () => (await row(b)).c === 1, 'the new one to lie beside it', 30);
  assert.deepEqual(fs.readFileSync(final(b)), had, 'the picture of the game is the one it was');
  await page.locator(`#grid .tile[data-id="${b}"] .badge.right`, { hasText: /^\+1 to choose$/i }).waitFor();
  await page.locator('.filters [data-id="choose"]').click();
  assert.ok((await page.locator('#grid .tile').evaluateAll(l => l.map(t => t.dataset.id))).includes(b));
  assert.equal(await page.locator('#grid .tile').count(), await page.locator('#grid .tile .badge.right', { hasText: /to choose/i }).count(), 'only things with pictures to choose from');
  await shot('v4-choose');
  await page.locator(`#grid .tile[data-id="${b}"]`).click();
  await page.locator('#vacts [data-act="keep"]').click();
  await answer(/^This picture is marked as good, and painting the group again leaves it alone\. The other one was moved to the removed folder\.$/);
  await page.locator('#vfine').waitFor();
  const r = await row(b);
  assert.deepEqual([r.c, r.x, r.pc, r.fine], [undefined, undefined, undefined, 1]);
  assert.equal(await page.locator('#vacts [data-act="keep"]').count(), 0);
  assert.deepEqual(fs.readFileSync(final(b)), had);
  await page.locator('#vfine [data-act="unkeep"]').click();
  await answer(/^The mark was taken back\.$/);
  await lib.until(async () => (await row(b)).x === 1, 'the older prompt to be pointed out again');
  await studio.press('repaint', { id: b });
  await idle();
  await lib.until(async () => { const now = await row(b); return now.s === 'finished' && !now.x; }, 'the card to be as the other tests expect it', 30);
  await page.keyboard.press('Escape');
});

test('the filter: all, missing, finished, new since I last looked', async () => {
  const characters = group('characters');
  await studio.press('paint', { id: characters[0] });
  await idle();
  await openGroup('characters');
  assert.equal(await page.locator('#grid .tile').count(), characters.length);
  await page.locator('.filters [data-id="missing"]').click();
  assert.equal(await page.locator('#grid .tile').count(), characters.length - 1);
  await page.locator('.filters [data-id="finished"]').click();
  assert.deepEqual(await page.locator('#grid .tile').evaluateAll(l => l.map(t => t.dataset.id)), [characters[0]]);
  await page.locator('.filters [data-id="new"]').click();
  assert.equal(await page.locator('#grid .tile').count(), 1);
  assert.match(await page.locator('.filters [data-id="new"]').innerText(), /\(1\)/);
  await page.locator('[data-act="lookedGroup"]').click();
  await lib.until(async () => await page.locator('#grid .tile').count() === 0, 'nothing new to be left');
  assert.match(await page.locator('#gnone').innerText(), /no finished picture here that you have not looked at/);
  await page.locator('.filters [data-id="all"]').click();
  assert.deepEqual(await page.locator('#grid .tile .pic').first().evaluate(p => Math.round(100 * p.offsetWidth / p.offsetHeight)), 67, 'a figure tile has the shape of its picture, 2 to 3');
});

test('"Stop painting" takes effect at once and touches no job that is not the program\'s own', async () => {
  await fake.set({ ms: 6000 });                                                               // long enough that nothing ends while the test looks
  await page.goto(studio.address + '/');
  await page.locator('.gcard').first().waitFor();
  const before = await finished();
  const callsBefore = (await fake.calls()).length;
  await page.locator('[data-act="paintAll"]').click();
  await answer(/^\d+ pictures were added to the waiting line\.( \d+ missing pictures? ha(s|ve) no prompt yet and w(as|ere) left out\.)?$/);
  await lib.until(async () => (await studio.state()).line.handed.some(h => h.running), 'ComfyUI to be painting');
  await lib.until(async () => /ComfyUI is painting: /.test(await page.locator('#paint').innerText()), 'the page to say what is being painted');
  assert.match(await page.locator('#paint').innerText(), /\d+ pictures wait behind it\./);
  assert.match(await page.locator('#paint').innerText(), /Time left: about /);
  // "Paint the missing ones in random order" adds nothing here, since all of them wait already: it mixes the line.
  const waitingBefore = (await studio.state()).line.waiting;
  await page.locator('[data-act="paintAllMixed"]').click();
  await answer(/^Nothing was added to the waiting line\. The \d+ pictures that wait are now in random order\./);
  assert.equal((await studio.state()).line.waiting, waitingBefore, 'mixing the line neither adds nor loses a picture');
  await fetch(fake.address + '/test/foreign', { method: 'POST', body: '{"ms":300}' });
  const mine = (await fake.jobs()).filter(j => !j.foreign && j.state === 'pending').map(j => j.id);
  assert.equal(mine.length, 1, 'ComfyUI holds two of the program\'s jobs at most: one it paints, one that waits');
  await shot('painting');

  await page.locator('[data-act="stop"]').click();
  await answer(/^Painting was stopped\. \d+ pictures were taken out of the waiting line\.$/);
  await lib.until(async () => (await fake.jobs()).find(j => j.id === mine[0]).state === 'deleted', 'the waiting job to leave ComfyUI\'s queue', 5);
  const state = await studio.state();
  assert.equal(state.line.waiting, 0);
  const changes = (await fake.calls()).slice(callsBefore).filter(c => c.path !== '/prompt');
  assert.deepEqual(changes, [{ method: 'POST', path: '/queue', body: { delete: mine } }], 'only its own waiting job was withdrawn; nothing was interrupted or cleared');
  assert.ok((await fake.jobs()).some(j => j.foreign && j.state !== 'deleted'), 'the job of someone else is still there');

  // The picture ComfyUI had begun is finished by it and kept.
  await idle();
  assert.equal((await finished()).length, before.length + 1);
  await lib.until(async () => /Nothing is being painted\./.test(await page.locator('#paint').innerText()), 'the page to say that nothing is being painted');
  await fake.set({ ms: 120 });
});

test('closing and starting the program again loses nothing: the files are the truth', async () => {
  await studio.press('more', { id: group('characters')[0], count: 1 });
  await idle();
  await page.goto(studio.address + '/#g=followers');
  await page.reload();
  await page.locator('#grid .tile').first().waitFor();
  const rows = async () => Object.fromEntries(Object.entries((await studio.state()).assets).map(([id, r]) => [id, { ...r, n: undefined }]));
  const before = JSON.stringify(await rows()), manifestBefore = fs.readFileSync(path.join(repo, 'art', 'final', 'manifest.js'), 'utf8');
  const tiles = await page.locator('#grid .tile').evaluateAll(l => l.map(t => t.className + '|' + (t.querySelector('img') || {}).src));

  await lib.stop(studio.child);
  await page.locator('#offline:not([hidden])').waitFor({ timeout: 10000 });                   // the page says that the program is gone
  // Its own folder is emptied too: the program must come up right from the repository alone.
  fs.rmSync(own, { recursive: true, force: true });
  studio = await lib.startStudio(repo, own, fake.address, ['--stall-seconds', '2'], studioPort);

  assert.equal(JSON.stringify(await rows()), before);
  assert.equal(fs.readFileSync(path.join(repo, 'art', 'final', 'manifest.js'), 'utf8'), manifestBefore);
  await page.locator('#offline').waitFor({ state: 'hidden', timeout: 10000 });                // and goes on by itself
  await lib.until(async () => JSON.stringify(await page.locator('#grid .tile').evaluateAll(l => l.map(t => t.className + '|' + (t.querySelector('img') || {}).src))) === JSON.stringify(tiles), 'the page to show the same tiles');
  assert.equal((await studio.state()).line.waiting, 0);
});

test('a ComfyUI that refuses a job: the page says so on the picture and at the top, and goes on', async () => {
  const places = group('places');
  await fake.set({ mode: 'refuse' });
  await openGroup('places');
  await studio.press('paint', { id: places[0] });
  await page.locator('#failures').waitFor();
  assert.match(await page.locator('#failures').innerText(), /A picture could not be painted\. The program went on with the next one\./);
  assert.match(await page.locator('#failures').innerText(), /ComfyUI refused the job: /);
  assert.match(await page.locator(`#grid .tile[data-id="${places[0]}"]`).innerText(), /could not be painted/);
  await fake.set({ mode: 'ok' });
  await studio.press('paint', { id: places[1] });
  await lib.until(async () => (await row(places[1])).s === 'finished', 'the next picture to be painted');
  await shot('refused');
  await page.locator('#failures .linkbtn').first().click();                                   // the name in the list opens the picture
  await page.locator('#vmeta .err').waitFor();
  assert.match(await page.locator('#vmeta .err').innerText(), /^ComfyUI refused the job: /);
  await page.keyboard.press('Escape');
  await page.locator('[data-act="clear"]').click();
  await page.locator('#failures').waitFor({ state: 'detached' });
});

test('a ComfyUI that stalls: the page says that it takes far longer than usual, and goes on when it ends', async () => {
  const places = group('places');
  await fake.set({ mode: 'stall' });
  await studio.press('paint', { id: places[2] });
  await studio.press('paint', { id: places[3] });
  await lib.until(async () => /takes far longer than usual/.test(await page.locator('#paint').innerText()), 'the top of the page to say so', 20);
  const slow = (await row(places[3])).slow ? places[3] : places[2];
  assert.match((await row(slow)).e, /has been painting this picture for more than 2 seconds and has not finished/);
  await lib.until(async () => /takes far longer than usual/.test(await page.locator(`#grid .tile[data-id="${slow}"]`).innerText()), 'the tile to say so');
  await shot('stalled');
  const calls = (await fake.calls()).filter(c => c.path !== '/prompt' && !(c.body && c.body.delete));
  assert.deepEqual(calls, [], 'the program never interrupts ComfyUI by itself');
  await fake.set({ mode: 'ok' });
  await idle();
  assert.equal((await row(places[2])).s, 'finished');
  assert.equal((await row(places[3])).s, 'finished');
  assert.equal((await row(places[2])).e, undefined);
  assert.equal((await row(places[3])).e, undefined);
  assert.equal((await row(places[2])).slow, undefined);
  assert.equal((await row(places[3])).slow, undefined);
});

test('the game can be opened beside the pictures, read only', async () => {
  const href = await page.locator('#playLink').getAttribute('href');
  assert.equal(href, '/repo/play/game/index.html');
  const game = await browser.newPage();
  const failed = [];
  game.on('requestfailed', r => failed.push(r.url()));
  const response = await game.goto(studio.address + href);
  assert.equal(response.status(), 200);
  await game.waitForLoadState('networkidle');
  assert.deepEqual(failed, []);
  const got = await game.evaluate(async () => { const r = await fetch('/repo/art/final/manifest.js'); return [r.status, (await r.text()).slice(0, 24)]; });
  assert.deepEqual(got, [200, 'window.GRAVITAS_FINAL = ']);
  assert.equal((await game.evaluate(async () => (await fetch('/repo/.git/HEAD')).status)), 404);
  await game.close();
  await page.locator('[data-act="how"]').click();
  assert.match(await page.locator('#how').innerText(), /GitHub Desktop[\s\S]*Commit to \.\.\. button \(it names the branch you are on; stay on the branch you started the program from\)[\s\S]*Push origin/);
  await shot('how');
  await page.keyboard.press('Escape');
});

test('a larger batch for the overview', async () => {
  for (const g of ['characters', 'grounds']) await studio.press('paint-missing', { group: g });
  await idle();
  await page.goto(studio.address + '/');
  await page.reload();
  await page.locator('.gcard img').first().waitFor();
  await shot('overview');
  await openGroup('enemies');
  await shot('group-missing');
  await openAsset(group('characters')[1]);
  await lib.until(() => page.locator('#vbig img').evaluate(i => i.complete && i.naturalWidth > 0), 'the figure to load');
  assert.deepEqual(await page.locator('#vshows .field').evaluate(f => [f.offsetWidth, f.offsetHeight]), [192, 256], 'a figure in its field of 3 to 4');
  await shot('asset-figure');
  await openAsset(group('places')[1]);
  assert.deepEqual(await page.locator('#vshows .field').evaluate(f => [f.offsetWidth, f.offsetHeight]), [364, 150], 'a place as a banner');
  await shot('asset-place');
  await openAsset(group('cards-common')[5]);
  const cardKeep = style().classes.card.keep;
  assert.deepEqual(await page.locator('#vshows .field').evaluate(f => [f.offsetWidth, f.offsetHeight]), [230, Math.round(230 * cardKeep[1] / cardKeep[0])], 'a card picture 230 wide, in the shape the class keeps');
  await shot('asset-missing');
  // the kinds of picture that came with the full list: each fits into the column it stands in
  for (const [g, size] of [['people', [110, 142]], ['events', [380, 260]], ['screens', [512, 288]]]) if (style().classes[{ people: 'person', events: 'scene', screens: 'screen' }[g]] && group(g).length) {
    await openAsset(group(g)[0]);
    assert.deepEqual(await page.locator('#vshows .field').evaluate(f => [f.offsetWidth, f.offsetHeight]), size, `${g}: the size the game shows`);
    assert.ok(await page.evaluate(() => { const f = document.querySelector('#vshows .field').getBoundingClientRect(), s = document.querySelector('#vshows').closest('section').getBoundingClientRect(); return f.right <= s.right; }), `${g}: the preview stays in its column`);
  }
});

test('when ComfyUI is gone the page says so, and the pictures wait', async () => {
  await page.goto(studio.address + '/');
  await lib.stop(fake.child);
  await page.locator('#comfy .dot.bad').waitFor({ timeout: 20000 });
  // It answered before, so the box says since when it has not: the hour and the minute of its last answer.
  assert.match(await page.locator('#comfy').innerText(), /ComfyUI has not answered since \d\d:\d\d\.\s+It answered before at http:\/\/127\.0\.0\.1:\d+\. If ComfyUI was closed, start it and wait until its own window is ready\./);
  await studio.press('paint', { id: group('gear')[0] });
  await lib.until(async () => /The pictures wait until ComfyUI answers again\./.test(await page.locator('#paint').innerText()), 'the page to say that the pictures wait');
  assert.equal(await page.locator('#paint .dot.busy').count(), 0, 'nothing is said to be painted while ComfyUI is away');
  await shot('comfy-away');
  await studio.press('stop', {});
});

test('nothing went wrong in the browser', () => {
  assert.deepEqual(errors, []);
});
