// The program driven in a real browser, as the designer uses it: paint a group, watch the tiles fill, open a picture,
// "Delete and paint again", "Paint two more to choose from" and "Use this one", "Keep the whole picture", "Delete",
// change a prompt, "Stop painting", close and start the program again, and a ComfyUI that refuses, stalls or is gone.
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
const realFinal = path.join(lib.repoRoot, 'art', 'final'), realOriginals = path.join(lib.repoRoot, 'art', 'originals');
const realBefore = JSON.stringify([lib.filesUnder(realFinal), lib.filesUnder(realOriginals)]);

const final = id => path.join(repo, 'art', 'final', id + '.jpg');
const manifest = () => JSON.parse(fs.readFileSync(path.join(repo, 'art', 'final', 'manifest.js'), 'utf8').replace(/^window\.GRAVITAS_FINAL = /, '').replace(/;\s*$/, ''));
const records = () => JSON.parse(fs.readFileSync(path.join(repo, 'art', 'final', 'records.json'), 'utf8')).pictures;
const group = id => assets.filter(a => a.group === id).map(a => a.id);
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
  assert.match(await page.locator('#work .counts').innerText(), new RegExp(`^${assets.length} pictures: 0 finished, ${assets.length} missing\\.`));
  assert.match(await page.locator('.gcard[data-id="followers"]').innerText(), /0 of 10[\s\S]*0\s*finished\s*10\s*missing\s*0\s*waiting\s*0\s*no prompt yet/i);
  assert.match(await page.locator('[data-act="paintAll"]').innerText(), new RegExp(`Paint everything that is missing \\(${assets.length}\\)`, 'i'));
  assert.equal(await page.locator('[data-act="stop"]').isDisabled(), true);
  assert.equal(fs.existsSync(path.join(repo, 'art', 'final')), false, 'nothing is written before anything is painted');
});

test('painting a group fills its tiles, and the files are named for the game', async () => {
  const followers = group('followers');
  await fake.set({ frame: 'pale', frameFor: followers[1], frameShare: 0.04 });
  await page.locator('.gcard[data-id="followers"]').click();
  await page.locator('#grid .tile').first().waitFor();
  assert.equal(await page.locator('#grid .tile').count(), 10);
  assert.equal(await page.locator('#grid .tile.s-missing').count(), 10);
  assert.match(await page.locator('#grid .tile').first().innerText(), /missing/i);

  await page.locator('[data-act="paintGroup"]').click();
  await answer(/^10 pictures were added to the waiting line\.$/);
  await page.locator('#grid .tile.s-waiting, #grid .tile.s-painting').first().waitFor();       // they wait, then they fill
  await page.locator('#paint .dot.busy').waitFor();
  await lib.until(async () => await page.locator('#grid .tile.s-finished').count() === 10, 'the ten tiles to fill', 60);
  await idle();

  for (const id of followers) assert.ok(fs.existsSync(final(id)), 'art/final/' + id + '.jpg');
  assert.deepEqual(Object.keys(manifest().pictures), [...followers].sort());
  const style = JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'style.json'), 'utf8'));
  for (const id of followers) assert.deepEqual([manifest().pictures[id].w, manifest().pictures[id].h], style.classes.follower.keep);
  assert.equal(manifest().pictures[followers[0]].file, followers[0] + '.jpg');
  assert.equal(await page.locator('#grid .tile img').count(), 10);
  assert.equal(await page.locator('#grid .tile .badge').count(), 10, 'each new picture is marked as new');
  assert.ok(await page.locator('#grid .tile img').first().evaluate(i => i.complete && i.naturalWidth > 0), 'the picture of a tile loads');
  assert.match(await page.locator(`#grid .tile[data-id="${followers[1]}"]`).innerText(), /frame cut: 4% left and right/);
  assert.match(await page.locator('#ghead .counts').innerText(), /^10 pictures: 10 finished, 0 missing\.$/);
  assert.match(await page.locator('#paint .total').innerText(), new RegExp(`10 of ${assets.length} pictures are finished`));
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
  assert.match(await page.locator('#vtop .pos').innerText(), /^1 of 10$/);
  await lib.until(() => page.locator('#vbig img').evaluate(i => i.complete && i.naturalWidth > 0), 'the large picture to load');
  assert.deepEqual(await page.locator('#vbig img').evaluate(i => [i.naturalWidth, i.naturalHeight]), detail.paint, 'the large picture is the painted original');
  assert.deepEqual(await page.locator('#vshows .field').evaluate(f => [f.offsetWidth, f.offsetHeight]), [96, 96], 'a follower as the game shows it');
  assert.equal(await page.locator('#pSubject').inputValue(), detail.prompt.subject);
  assert.equal(await page.locator('#pSetting').inputValue(), detail.prompt.setting);
  assert.equal(await page.locator('#pMood').inputValue(), detail.prompt.mood);
  assert.equal(await page.locator('#vfull').innerText(), detail.full);
  assert.deepEqual(await page.locator('#vacts .btn').allInnerTexts().then(t => t.map(x => x.toLowerCase())), ['delete and paint again', 'paint two more to choose from', 'delete']);
  assert.equal((await row(followers[0])).n, undefined, 'a picture that was opened is no longer new');
  await shot('asset');

  await page.keyboard.press('ArrowRight');
  await lib.until(async () => await page.locator('#vtop .pos').innerText() === '2 of 10', 'the next picture');
  assert.equal(await page.locator('#vtop h2').innerText(), (await studio.asset(followers[1])).name);
  assert.match(await page.locator('#vmeta').innerText(), /Frame cut: 4% left and right\. The shaded part is not in the game's picture\./);
  assert.equal(await page.locator('#vbig .off').count(), 4);
  await page.keyboard.press('ArrowRight');
  await lib.until(async () => await page.locator('#vtop .pos').innerText() === '3 of 10', 'the one after');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await lib.until(async () => await page.locator('#vtop .pos').innerText() === '1 of 10', 'back at the first');
  await page.keyboard.press('ArrowLeft');                                                     // at the first one it stays
  assert.equal(await page.locator('#vtop .pos').innerText(), '1 of 10');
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

test('"Delete and paint again": one click, the old picture is kept aside, the new one takes its place', async () => {
  const id = group('followers')[0];
  await openAsset(id);
  const seed = await seedShown(), t = (await row(id)).t;
  const [kind, name] = id.split('/');
  const png = fs.readFileSync(path.join(repo, 'art', 'originals', id + '.png'));
  assert.equal(seed, records()[id].seed);

  await page.locator('[data-act="repaint"]').click();
  await answer(/^The picture was moved to the removed folder\. A new one is at the head of the waiting line\.$/);
  await lib.until(async () => (await row(id)).s === 'finished' && (await row(id)).t !== t, 'the new picture to arrive', 30);
  await lib.until(async () => await seedShown() === seed + 1, 'the page to show the new picture');

  assert.equal(records()[id].seed, seed + 1, 'a seed that was not used before');
  assert.ok(fs.existsSync(final(id)), 'the same file name as before');
  assert.deepEqual(fs.readFileSync(path.join(repo, 'art', 'originals', 'removed', kind, `${name}__${seed}.png`)), png, 'the old original is in the removed folder');
  assert.ok(fs.existsSync(path.join(repo, 'art', 'originals', 'removed', kind, `${name}__${seed}.jpg`)));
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
  await lib.until(() => page.locator('#vbig .cell img').evaluateAll(list => list.every(i => i.complete && i.naturalWidth > 0)), 'the three pictures to load');
  const seeds = await page.locator('#vbig [data-act="use"]').evaluateAll(list => list.map(b => Number(b.dataset.seed)));
  assert.deepEqual(seeds, [seed + 1, seed + 2]);
  await shot('asset-choose');

  await page.locator(`#vbig [data-act="use"][data-seed="${seeds[1]}"]`).click();
  await answer(/^This is now the picture the game uses\. The one before is kept beside it\.$/);
  await lib.until(async () => await seedShown() === seeds[1], 'the chosen picture to be the picture of the game');
  assert.equal(records()[id].seed, seeds[1]);
  assert.notEqual(manifest().pictures[id].t, t);
  assert.deepEqual(await page.locator('#vbig [data-act="use"]').evaluateAll(list => list.map(b => Number(b.dataset.seed))), [seed, seeds[0]], 'the one before can be chosen again');

  await page.locator(`#vbig [data-act="removeCand"][data-seed="${seeds[0]}"]`).click();
  await lib.until(async () => await page.locator('#vbig [data-act="use"]').count() === 1, 'the removed candidate to go');
  const [kind, name] = id.split('/');
  assert.ok(fs.existsSync(path.join(repo, 'art', 'originals', 'removed', kind, `${name}__${seeds[0]}.png`)));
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
  const [kind, name] = id.split('/');
  assert.ok(fs.existsSync(path.join(repo, 'art', 'originals', 'removed', kind, `${name}__${seed}.jpg`)));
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
  await answer(/^\d+ pictures were added to the waiting line\.$/);
  await lib.until(async () => (await studio.state()).line.handed.some(h => h.running), 'ComfyUI to be painting');
  await lib.until(async () => /ComfyUI is painting: /.test(await page.locator('#paint').innerText()), 'the page to say what is being painted');
  assert.match(await page.locator('#paint').innerText(), /\d+ pictures wait behind it\./);
  assert.match(await page.locator('#paint').innerText(), /Time left: about /);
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
  assert.match(await page.locator('#how').innerText(), /GitHub Desktop[\s\S]*Commit to main[\s\S]*Push origin/);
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
  await openAsset(assets.find(a => a.class === 'card').id);
  assert.deepEqual(await page.locator('#vshows .field').evaluate(f => [f.offsetWidth, f.offsetHeight]), [230, 230], 'a card picture as a square');
  await shot('asset-missing');
});

test('when ComfyUI is gone the page says so, and the pictures wait', async () => {
  await page.goto(studio.address + '/');
  await lib.stop(fake.child);
  await page.locator('#comfy .dot.bad').waitFor({ timeout: 20000 });
  assert.match(await page.locator('#comfy').innerText(), /ComfyUI does not answer\.\s+Start ComfyUI and wait until its own window is ready\./);
  await studio.press('paint', { id: group('gear')[0] });
  await lib.until(async () => /The pictures wait until ComfyUI is ready\./.test(await page.locator('#paint').innerText()), 'the page to say that the pictures wait');
  await shot('comfy-away');
  await studio.press('stop', {});
});

test('nothing went wrong in the browser, and the real repository was not written to', () => {
  assert.deepEqual(errors, []);
  assert.equal(JSON.stringify([lib.filesUnder(realFinal), lib.filesUnder(realOriginals)]), realBefore);
});
