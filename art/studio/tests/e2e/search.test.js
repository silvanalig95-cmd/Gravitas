// The search, driven in a real browser as the designer uses it: the field at the top finds a picture by its name in
// all groups at once, also by its id and by the name of its group, whatever the capitals, accents and apostrophes;
// each row says where the picture stands and can paint it; a row opens the picture, and "Back" leads to what was
// found; "/" and Ctrl+K lead to the field, the arrow keys and Enter choose, Escape ends the search.
//
//   node --test art/studio/tests/e2e/search.test.js
//
// It needs what studio.test.js needs. With SHOTS=<folder> it saves screenshots at 1600 by 900 there. Everything it
// writes lies in the system's temporary folder; the real repository is only read.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const lib = require('./lib.js');

let fake, studio, repo, browser, page, assets, labels, apostrophe, missing;
const own = path.join(lib.work, 'own'), errors = [];
const STRIKE = 'card/strike', GUARD = 'card/guard', HEADSMAN = 'enemy/headsman', TRADE = 'cards-heavy';
// A card the test adds to its copy of the list: it has an accent and an apostrophe in its name, and no prompt.
const UNWRITTEN = { id: 'card/zz-unwritten', class: 'card', group: 'cards-common', name: 'R\u00e9nard\u2019s Unwritten Vow', facts: { type: 'attack', school: 'common', does: 'Deal 1.' } };

const idle = () => lib.until(async () => { const l = (await studio.state()).line; return l.waiting === 0 && l.handed.length === 0; }, 'the waiting line to be empty', 90);
const shot = async name => { if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await page.waitForTimeout(600); await page.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); } };
const answer = async expected => {
  let text = '';
  await lib.until(async () => { text = await page.locator('#toast').innerText(); return !(await page.locator('#toast').isHidden()) && expected.test(text); }, `the answer ${expected} (the page says: ${text})`, 10);
  return text;
};
const nameOf = id => assets.find(a => a.id === id).name;
const field = () => page.locator('#findIn');
const focused = () => page.evaluate(() => document.activeElement && document.activeElement.id);
const hits = () => page.locator('#hits .hit').evaluateAll(rows => rows.map(r => r.dataset.id));
const hit = id => page.locator(`#hits .hit[data-id="${id}"]`);
const counts = () => page.locator('#scounts').innerText();
// Types into the field as the designer does, and waits until the page shows what was found for exactly these words.
async function type(words) {
  await field().fill(words);
  if (words.trim()) await lib.until(async () => (await counts()).includes(`\u201c${words.trim()}\u201d`), `the page to say what was found for ${words}`, 10);
}
// The test's own, plainer way to say whether a picture has a word: in its name, its id or the name of its group.
const plain = text => text.normalize('NFD').replace(/[\u0300-\u036f'\u2019\u2018`\u00b4]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const has = (a, word) => [a.name, a.id, labels[a.group]].some(t => plain(t).includes(word));

before(async () => {
  fake = await lib.startFake('ok', 40);
  repo = lib.makeRepo('repo');
  const list = path.join(repo, 'art', 'studio', 'data', 'assets.json'), file = JSON.parse(fs.readFileSync(list, 'utf8'));
  file.assets.push(UNWRITTEN);
  fs.writeFileSync(list, JSON.stringify(file, null, 1) + '\n');
  assets = file.assets;
  studio = await lib.startStudio(repo, own, fake.address);
  await lib.until(async () => (await studio.state()).comfy.state === 'ready', 'the program to find ComfyUI');
  labels = Object.fromEntries((await lib.getJson(studio.address + '/api/assets')).groups.map(g => [g.id, g.label]));
  // A name with an apostrophe that only one picture has, so that it is the first to be found by it.
  const only = (a, of) => assets.filter(b => of(b) === of(a)).length === 1;
  apostrophe = assets.find(a => a.name.includes('\u2019') && a.id !== UNWRITTEN.id && only(a, x => x.name) && only(a, x => x.id.split('/')[1]));
  // Strike has two pictures to choose from, Guard a prompt that was changed after it was painted, the Headsman a picture.
  for (const id of [STRIKE, GUARD, HEADSMAN]) assert.equal((await studio.press('paint', { id })).ok, true, id);
  await studio.press('more', { id: STRIKE, count: 2 });
  await idle();
  const guard = await studio.asset(GUARD);
  assert.equal((await studio.press('prompt', { id: GUARD, subject: guard.prompt.subject + ' A second shield lies beside it.', setting: guard.prompt.setting, mood: guard.prompt.mood, paint: false })).ok, true);
  const state = await studio.state();
  missing = assets.find(a => a.group === 'cards-common' && state.assets[a.id].s === 'missing').id;
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
});
after(async () => { if (browser) await browser.close(); await lib.cleanUp(); });

test('the field is at the top of the page, "/" leads to it, and typing finds pictures of all groups without asking the program', async () => {
  await page.goto(studio.address + '/#g=followers');
  await page.locator('#grid .tile').first().waitFor();
  assert.equal(await field().getAttribute('placeholder'), 'Search all pictures by name');
  assert.ok((await field().boundingBox()).y < 52, 'the field is in the bar at the top');
  await shot('search-before');
  await page.keyboard.press('/');
  assert.equal(await focused(), 'findIn');
  assert.equal(await field().inputValue(), '', 'the key that leads to the field is not typed into it');
  assert.equal(await page.locator('#ghead h2').innerText(), 'Followers', 'nothing changes before a word is typed');

  const asked = [];
  const note = r => { if (!/\/api\/state$|\/picture\?/.test(r.url())) asked.push(r.url()); };
  page.on('request', note);
  await page.keyboard.type('heads', { delay: 60 });
  await lib.until(async () => (await counts()).includes('\u201cheads\u201d'), 'the page to say what was found');
  page.off('request', note);
  assert.deepEqual(asked, [], 'the page holds the list: nothing but the state it reads every second, and the small pictures, is asked for while the designer types');

  // The Headsman by his name, and the cards of The Headsman's Trade by the name of their group: his name first.
  const expected = assets.filter(a => has(a, 'heads')), trade = assets.filter(a => a.group === TRADE).map(a => a.id);
  assert.ok(trade.length >= 20 && /Headsman\u2019s Trade/.test(labels[TRADE]), 'the list has the cards of The Headsman\u2019s Trade');
  const found = await hits();
  assert.equal(found[0], HEADSMAN);
  assert.deepEqual([...found].sort(), expected.map(a => a.id).sort(), 'every picture with these letters in its name, its id or the name of its group, and no other');
  for (const id of trade) assert.ok(found.includes(id), id);
  assert.match(await counts(), new RegExp(`^${expected.length} pictures found for \u201cheads\u201d: 1 finished, `));
  assert.equal(await page.locator('#work h2').innerText(), 'Search');
  assert.equal(await page.evaluate(() => location.hash), '#g=search&q=heads');
  assert.equal(await page.locator('#groups .grp.on').count(), 0, 'no group is the chosen one while the search shows what it found');

  // A row: the small picture if there is one, the name, the id, the group, and where the picture stands. The found letters are marked.
  const first = hit(HEADSMAN), card = hit(trade[0]);
  assert.equal(await first.locator('.hw .t').innerText(), nameOf(HEADSMAN));
  assert.equal(await first.locator('.hw .d').innerText(), HEADSMAN);
  assert.equal(await first.locator('.hg').innerText(), 'Enemies');
  assert.deepEqual(await first.locator('.hw .t mark').allInnerTexts(), ['Heads']);
  await lib.until(() => first.locator('.ht img').evaluate(i => i.complete && i.naturalWidth > 0), 'the small picture of a finished thing to load');
  assert.match(await first.locator('.hs').innerText(), /^finished/);
  assert.equal(await card.locator('.hg').innerText(), labels[TRADE]);
  assert.deepEqual(await card.locator('.hg mark').allInnerTexts(), ['Heads']);
  assert.equal(await card.locator('.ht img').count(), 0, 'a thing without a picture has none in its row');
  assert.match(await card.locator('.hs').innerText(), /^(missing|no prompt yet)$/);
  assert.equal(await first.evaluate(r => r.classList.contains('on')), true, 'the first row is the one Enter opens');
  await shot('search-hits');
});

test('capitals, accents, apostrophes and parts of words do not matter; an id and a file name find their picture', async () => {
  const name = apostrophe.name, id = apostrophe.id;
  assert.ok(name.includes('\u2019'), 'the list has a name with an apostrophe');
  // As it is written, in capitals, without its apostrophe, with the apostrophe of a keyboard: its own picture comes first.
  for (const words of [name, name.toUpperCase(), name.replace(/\u2019/g, ''), name.replace(/\u2019/g, '\'').toLowerCase()]) {
    await type(words);
    assert.equal((await hits())[0], id, words);
  }
  // A part from the middle of a word of the name.
  await type(plain(name).split(' ').find(w => w.length > 4).slice(1, -1));
  assert.ok((await hits()).includes(id), 'a part of a word finds it');
  // Its id, and the file GitHub Desktop lists for it.
  for (const words of [id, id.split('/')[1], `art\\final\\${id.replace('/', '\\')}.png`, `art/originals/removed/${id}__123456.final.png`]) {
    await type(words);
    assert.equal((await hits())[0], id, words);
  }
  assert.equal((await hit(id).locator('.hw .d mark').allInnerTexts()).join(''), plain(id).replace(/ /g, ''), 'the id is marked where it was typed');

  // The card with an accent in its name, found without it; several words are all looked for.
  for (const words of ['renard', 'R\u00c9NARD\'S', 'vow renards', 'unwrit ren']) {
    await type(words);
    assert.deepEqual(await hits(), [UNWRITTEN.id], words);
  }
  assert.deepEqual(await hit(UNWRITTEN.id).locator('.hw .t mark').allInnerTexts(), ['R\u00e9n', 'Unwrit'], 'the letters are marked as they are written in the name');
  await type('vow nobody');
  assert.deepEqual(await hits(), [], 'a word that nothing has finds nothing, whatever the other words find');
});

test('nothing found is said plainly, and an emptied field says what to type', async () => {
  await type('qzxq');
  assert.equal(await counts(), 'No picture found for \u201cqzxq\u201d.');
  assert.match(await page.locator('#snone').innerText(), /^No picture has \u201cqzxq\u201d in its name, in its id or in the name of its group\.\s+A part of a word is enough, and capitals and apostrophes do not matter\. Try a shorter part of the name\.$/);
  assert.equal(await page.locator('#hits').isHidden(), true);
  assert.equal(await page.locator('#findClear').isVisible(), true);
  await shot('search-none');
  // What is typed is shown as text, never read as a part of the page.
  await type('<b>qzxq</b>');
  assert.equal(await counts(), 'No picture found for \u201c<b>qzxq</b>\u201d.');
  assert.equal(await page.locator('#work b').count(), 0);

  await field().fill('');
  await lib.until(async () => /^Type a part of a name into the field at the top\./.test(await counts()), 'the page to say what to type');
  assert.match(await counts(), new RegExp(`All ${assets.length} pictures of the ${Object.keys(labels).length} groups are looked through\\.$`));
  assert.equal(await page.locator('#hits').isHidden(), true);
  assert.equal(await page.locator('#findKey').isVisible(), true, 'an empty field shows the key that leads to it');
  await shot('search-empty');
});

test('a row says where its picture stands in the words of the page, and paints it without opening it', async () => {
  // Strike: finished, with two pictures to choose from. Guard: its prompt has changed since it was painted.
  await type(nameOf(STRIKE));
  assert.equal((await hits())[0], STRIKE);
  assert.match(await hit(STRIKE).locator('.hs').innerText(), /^finished\s+2 pictures to choose from/);
  assert.equal(await hit(STRIKE).locator('.hg').innerText(), labels['cards-common']);
  await type(nameOf(GUARD));
  assert.equal((await hits())[0], GUARD);
  assert.match(await hit(GUARD).locator('.hs').innerText(), /^finished\s+the prompt has changed since this was painted/);
  // The card without a prompt cannot be painted, and its row has no button.
  await type('renard');
  assert.equal(await hit(UNWRITTEN.id).locator('.hs').innerText(), 'no prompt yet');
  assert.equal(await hit(UNWRITTEN.id).locator('button').count(), 0);

  // A missing picture: "Paint" paints it. The page stays with what was found.
  await type(missing);
  assert.equal((await hits())[0], missing);
  assert.equal(await hit(missing).locator('.hs').innerText(), 'missing');
  assert.equal((await hit(missing).locator('button').innerText()).toLowerCase(), 'paint');
  await hit(missing).locator('button').click();
  await answer(/^The picture was put at the head of the waiting line\.$/);
  await lib.until(async () => /^finished/.test(await hit(missing).locator('.hs').innerText()), 'the row to say that the picture is finished', 30);
  await lib.until(() => hit(missing).locator('.ht img').evaluate(i => i.complete && i.naturalWidth > 0), 'its small picture to load');
  assert.equal(await page.locator('#viewer').isHidden(), true, 'no picture was opened');
  assert.equal(await page.evaluate(() => location.hash), '#g=search&q=' + missing);

  // A finished picture: "Paint two more to choose from", the button its open view has. The picture of the game stays.
  await type(nameOf(GUARD));
  const before = (await studio.asset(GUARD)).final;
  assert.equal((await hit(GUARD).locator('button').innerText()).toLowerCase(), 'paint two more to choose from');
  await hit(GUARD).locator('button').click();
  await answer(/^They are at the head of the waiting line and will appear beside the picture\.$/);
  await lib.until(async () => /2 pictures to choose from/.test(await hit(GUARD).locator('.hs').innerText()), 'the row to say that there are two to choose from', 30);
  await idle();
  const now = await studio.asset(GUARD);
  assert.equal(now.candidates.length, 2);
  assert.deepEqual([now.final.seed, now.final.t], [before.seed, before.t], 'the picture of the game was not touched');
  assert.equal(await page.locator('#viewer').isHidden(), true);
});

test('the arrow keys and Enter choose a row; the open picture goes through what was found, and "Back" leads there again', async () => {
  await type('heads');
  const found = await hits();
  await field().focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowUp');
  assert.deepEqual(await page.locator('#hits .hit.on').evaluateAll(rows => rows.map(r => r.dataset.id)), [found[2]]);
  await page.keyboard.press('Enter');
  await page.locator('#vacts .btn').first().waitFor();
  assert.equal(await page.locator('#vtop h2').innerText(), nameOf(found[2]));
  assert.equal(await page.locator('#vtop .pos').innerText(), `3 of ${found.length}`);
  assert.equal((await page.locator('#vtop [data-act="close"]').innerText()).toLowerCase(), 'back to the search');
  assert.equal(await page.evaluate(() => location.hash), '#g=search&q=heads&a=' + found[2]);
  await page.keyboard.press('ArrowRight');                                                    // the keys of an open picture work as in a group
  await lib.until(async () => await page.locator('#vtop .pos').innerText() === `4 of ${found.length}`, 'the next picture that was found');
  assert.equal(await page.locator('#vtop h2').innerText(), nameOf(found[3]));

  await page.locator('#vtop [data-act="close"]').click();
  await page.locator('#viewer').waitFor({ state: 'hidden' });
  assert.deepEqual(await hits(), found, 'what was found is there again');
  assert.equal(await field().inputValue(), 'heads');
  assert.equal(await focused(), 'findIn', 'the field has the words again, so typing begins a new search');
  assert.deepEqual(await page.locator('#hits .hit.on').evaluateAll(rows => rows.map(r => r.dataset.id)), [found[3]], 'the row of the picture that was open last is the chosen one');
  assert.equal(await page.evaluate(() => location.hash), '#g=search&q=heads');

  // A click opens a row as well, and Escape closes the picture first, then ends the search.
  await hit(found[0]).locator('.hw').click();
  await page.locator('#vacts .btn').first().waitFor();
  assert.equal(await page.locator('#vtop h2').innerText(), nameOf(HEADSMAN));
  assert.equal(await page.locator('#vtop [data-act="find"]').count(), 0, 'from here "Back to the search" is the way to the field');
  await page.keyboard.press('Escape');
  await page.locator('#viewer').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('#work h2').innerText(), 'Search');

  // A picture that is opened with the search in the address stays with what was found.
  await page.goto(studio.address + '/#g=search&q=heads&a=' + found[1]);
  await page.reload();
  await page.locator('#vacts .btn').first().waitFor();
  assert.equal(await page.locator('#vtop .pos').innerText(), `2 of ${found.length}`);
  await page.keyboard.press('Escape');
  await page.locator('#viewer').waitFor({ state: 'hidden' });
  assert.equal(await field().inputValue(), 'heads');
  assert.deepEqual(await hits(), found);
});

test('Escape ends the search and shows what the page showed before; a group that is chosen ends it too', async () => {
  await page.goto(studio.address + '/#g=enemies&f=finished');
  await page.reload();
  await page.locator('#grid .tile').first().waitFor();
  await page.keyboard.press('Control+k');
  assert.equal(await focused(), 'findIn');
  await page.keyboard.type('strike');
  await lib.until(async () => (await hits())[0] === STRIKE, 'Strike to be found');
  await page.keyboard.press('Escape');
  await page.locator('#grid .tile').first().waitFor();
  assert.equal(await page.locator('#ghead h2').innerText(), 'Enemies');
  assert.equal(await page.locator('.filters button.on').innerText(), 'Finished', 'the filter of the group is as it was');
  assert.equal(await field().inputValue(), '');
  assert.equal(await page.evaluate(() => location.hash), '#g=enemies&f=finished');
  assert.equal(await focused(), 'findIn', 'the field keeps the cursor for the next word');
  await page.keyboard.press('Escape');
  assert.notEqual(await focused(), 'findIn', 'Escape on the empty field leaves it');

  // "Clear" beside the words does what Escape does.
  await field().fill('guard');
  await lib.until(async () => (await hits())[0] === GUARD, 'Guard to be found');
  await page.locator('#findClear').click();
  await page.locator('#grid .tile').first().waitFor();
  assert.equal(await field().inputValue(), '');
  assert.equal(await page.locator('#findClear').isHidden(), true);

  // A group chosen from the list ends the search, and the field is empty again.
  await field().fill('guard');
  await lib.until(async () => (await hits())[0] === GUARD, 'Guard to be found');
  await page.locator('#groups .grp[data-id="followers"]').click();
  await page.locator('#grid .tile').first().waitFor();
  assert.equal(await page.locator('#ghead h2').innerText(), 'Followers');
  assert.equal(await field().inputValue(), '');

  // The search stands in the address: a page that is loaded again shows it.
  await page.goto(studio.address + '/#g=search&q=company');
  await page.reload();
  await page.locator('#hits .hit').first().waitFor();
  assert.equal(await field().inputValue(), 'company');
  assert.deepEqual([...await hits()].sort(), assets.filter(a => has(a, 'company')).map(a => a.id).sort());
});

test('the field is in reach from a long group that is scrolled down, and from an open picture', async () => {
  await page.goto(studio.address + '/#g=enemies');
  await page.reload();
  await page.locator('#grid .tile').first().waitFor();
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await lib.until(() => page.evaluate(() => scrollY > 600), 'the page to be scrolled down');
  const box = await field().boundingBox();
  assert.ok(box.y >= 0 && box.y < 52, 'the bar with the field stays at the top');
  await field().click();
  await page.keyboard.type('strike');
  await lib.until(async () => (await hits())[0] === STRIKE, 'Strike to be found');
  assert.ok((await page.locator('#work h2').boundingBox()).y >= 52, 'what was found begins below the bar, in view');
  assert.ok((await hit(STRIKE).boundingBox()).y < 900);
  await page.keyboard.press('Escape');

  // From an open picture: the button beside "Back", "/" where nothing is being written, and Ctrl+K anywhere.
  await page.locator(`#grid .tile[data-id="${HEADSMAN}"]`).click();
  await page.locator('#vacts .btn').first().waitFor();
  assert.equal((await page.locator('#vtop [data-act="find"]').innerText()).toLowerCase(), 'search');
  await page.locator('#vtop [data-act="find"]').click();
  await page.locator('#viewer').waitFor({ state: 'hidden' });
  assert.equal(await focused(), 'findIn');
  assert.equal(await page.locator('#ghead h2').innerText(), 'Enemies');

  await page.locator(`#grid .tile[data-id="${HEADSMAN}"]`).click();
  await page.locator('#pSubject').waitFor();
  const written = await page.locator('#pSubject').inputValue();
  await page.locator('#pSubject').focus();
  await page.keyboard.press('/');
  assert.equal((await page.locator('#pSubject').inputValue()).split('/').length, written.split('/').length + 1, 'in a text a slash is a slash');
  assert.equal(await page.locator('#viewer').isVisible(), true);
  await page.keyboard.press('Control+k');
  await page.locator('#viewer').waitFor({ state: 'hidden' });
  assert.equal(await focused(), 'findIn');

  await page.locator(`#grid .tile[data-id="${HEADSMAN}"]`).click();
  await page.locator('#vacts .btn').first().waitFor();
  await page.locator('#vtop h2').click();
  await page.keyboard.press('/');
  await page.locator('#viewer').waitFor({ state: 'hidden' });
  assert.equal(await focused(), 'findIn');
  assert.equal(await field().inputValue(), '');
  // A question that is open keeps the keys to itself.
  await page.keyboard.press('Escape');
  await page.locator('[data-act="how"]').click();
  await page.keyboard.press('/');
  await page.keyboard.press('Control+k');
  assert.notEqual(await focused(), 'findIn');
  assert.equal(await page.locator('#how').isVisible(), true);
  await page.keyboard.press('Escape');
});

test('many pictures are found at once without a wait, the first of them are shown, and the rest on request', async () => {
  await page.goto(studio.address + '/');
  await page.locator('.gcard').first().waitFor();
  // The time the page needs from the letter to the rows, measured in the page itself.
  const took = [];
  for (const words of ['t', 'th', 'the', 'a', 'card', 'e']) took.push(await page.evaluate(w => {
    const f = document.querySelector('#findIn'), start = performance.now();
    f.value = w;
    f.dispatchEvent(new Event('input', { bubbles: true }));
    return performance.now() - start;
  }, words));
  assert.ok(Math.max(...took) < 250, `each search of the whole list takes a moment: ${took.map(t => Math.round(t)).join(', ')} ms`);

  await type('the');
  const all = assets.filter(a => has(a, 'the')).length;
  assert.ok(all > 300, 'many pictures have these letters');
  assert.match(await counts(), new RegExp(`^${all} pictures found for `));
  assert.equal((await hits()).length, 60);
  assert.match(await page.locator('#smore').innerText(), new RegExp(`^${all - 60} more\\. Type more of the name to find them, or show them all\\.$`));
  await page.locator('[data-act="hitsAll"]').click();
  await lib.until(async () => (await hits()).length === all, 'every picture that was found to be shown');
  assert.equal(await page.locator('#smore').innerText(), '');
});

test('the list of groups: the cards stand under their line, and what follows them under one of its own', async () => {
  await page.goto(studio.address + '/');
  await page.locator('.gcard').first().waitFor();
  const rows = await page.locator('#groups > *').evaluateAll(list => list.map(el => el.classList.contains('gsep') ? '-- ' + el.textContent : el.dataset.id || el.dataset.act));
  const groups = [...new Set(assets.map(a => a.group))], cards = groups.filter(g => g.startsWith('cards-')), after = groups.slice(groups.indexOf(cards.at(-1)) + 1);
  assert.deepEqual(rows, ['overview', 'shelf', ...groups.slice(0, groups.indexOf(cards[0])), '-- Cards, by school', ...cards, ...(after.length ? ['-- People, scenes, and screens', ...after] : [])]);
  // A group of cards is called by its school, as the game calls it.
  for (const [id, school] of [['cards-heavy', 'The Headsman\u2019s Trade'], ['cards-curse', 'The Evil Eye'], ['cards-nerve', 'Cold Nerve'], ['cards-bleed', 'The Bleeder'], ['cards-fear', 'The Terror'], ['cards-company', 'The Company'], ['cards-tempo', 'The Reader'], ['cards-mythic', 'Mythic']])
    assert.equal(await page.locator(`#groups .grp[data-id="${id}"] .gl`).innerText(), school, id);
});

test('nothing went wrong in the browser', () => {
  assert.deepEqual(errors, []);
});
