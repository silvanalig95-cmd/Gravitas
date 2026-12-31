// The page of the sounds in a real browser, against the stand-in for ComfyUI: making the trial, listening, choosing a
// take, other words, deleting, a missing model, a fault, pictures that wait for the sounds, and what the game is told.
//   node sounds.test.js            STUDIO_EXE names the program (see lib.js); SHOTS=<folder> keeps pictures of the page
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { chromium } = require('playwright');
const T = require('./lib.js');
let bad = 0;
const say = (ok, what, more = '') => { console.log((ok ? 'ok   ' : 'BAD  ') + what + (ok ? '' : ' ' + (typeof more === 'string' ? more : JSON.stringify(more)))); if (!ok) bad++; };

const sounds = studio => T.getJson(studio.address + '/api/sounds');
const idle = (studio, what) => T.until(async () => { const s = await sounds(studio); return s.line.count === 0 && s; }, what, 60);
// the list as the Studio reads it: groups that are set aside are not in it. withAll: the same list with nothing set aside
const inUse = repo => { const all = JSON.parse(fs.readFileSync(path.join(repo, 'sound', 'sounds.json'), 'utf8')); return all.sounds.filter(s => !all.aside.includes(s.group)); };
const setAside = (repo, groups) => { const f = path.join(repo, 'sound', 'sounds.json'), all = JSON.parse(fs.readFileSync(f, 'utf8')); all.aside = groups; fs.writeFileSync(f, JSON.stringify(all, null, 1) + '\n'); return repo; };
const withAll = repo => { const f = path.join(repo, 'sound', 'sounds.json'), all = JSON.parse(fs.readFileSync(f, 'utf8')); all.aside = []; fs.writeFileSync(f, JSON.stringify(all, null, 1) + '\n'); return repo; };
const manifest = repo => { const box = { window: {} }; const f = path.join(repo, 'sound', 'picked', 'manifest.js'); if (!fs.existsSync(f)) return null; vm.runInNewContext(fs.readFileSync(f, 'utf8'), box); return box.window.GRAVITAS_SOUNDS.sounds; };

async function thePage() {
  const repo = T.makeRepo('sounds'), fake = await T.startFake('ok', 60), studio = await T.startStudio(repo, path.join(T.work, 'own-sounds'), fake.address);
  const tone = process.env.TONE; if (tone) await fake.set({ tone });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1534, height: 862 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1 }), faults = [];
  page.on('pageerror', e => faults.push(e.message));
  page.on('console', m => { if (m.type() === 'error') faults.push(m.text()); });
  const shot = async name => { if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); };
  await page.goto(studio.address + '/');
  await page.click('.tab:has-text("Sounds")');
  await page.waitForSelector('.snd');
  await page.waitForFunction(() => document.querySelector('#comfy').innerText.includes('ready to make sounds'));
  const list = inUse(repo), trial = list.filter(s => s.trial), want = trial.reduce((n, s) => n + s.takes * s.ways.length, 0);
  const of = async id => (await sounds(studio)).sounds.find(x => x.id === id), way = (x, id) => x.ways.find(w => w.id === id), numbers = w => w.made.map(m => m.n).join();
  const read = f => fs.readFileSync(path.join(repo, 'sound', f)), there = f => fs.existsSync(path.join(repo, 'sound', f)), json = f => JSON.parse(read(f)), told = id => ((manifest(repo) || {})[id] || { files: [] }).files.map(f => f.file).join();
  say(await page.locator('.snd').count() === trial.length, `the page opens on the trial: ${trial.length} sounds`);
  await shot('sounds-1-empty');

  await page.click('button:has-text("Make the trial")');
  await page.waitForFunction(() => /is making|about to begin/.test(document.querySelector('#making').innerText));
  await T.until(async () => (await sounds(studio)).sounds.some(s => s.made), 'the first take');
  await shot('sounds-2-making');
  let s = await idle(studio, 'the trial to be made');
  say(trial.every(t => s.sounds.find(x => x.id === t.id).ways.every(w => w.made.length === t.takes && !w.lacks)), `the trial: ${want} takes, as many of each direction as the list asks for`, s.sounds.filter(x => x.trial).map(x => x.id + ' ' + x.made).join(', '));
  const sent = (await fake.received()).map(j => j.prompt).filter(g => Object.values(g).some(b => /^SaveAudio/.test(b.class_type))), files = sent.map(g => g[1].inputs.ckpt_name);
  say(sent.length === want && new Set(files).size === 1, 'each take is sent once, and all of them are made with one model', { sent: sent.length, files: [...new Set(files)] });
  const sword0 = list.find(x => x.id === 'sword'), g = sent.find(x => x[3].inputs.text === sword0.ways[0].prompt);
  say(g && g[2].inputs.type === 'stable_audio' && g[5].inputs.seconds === sword0.seconds && g[6].inputs.steps === 8 && g[6].inputs.cfg === 1 && g[6].inputs.sampler_name === 'lcm' && g[8].class_type === 'SaveAudio' && g[1].inputs.ckpt_name === 'stable_audio_3_medium.safetensors', 'the workflow of an effect has the words, the length, and the settings of the list', g);
  // two takes of the sword: of the first direction, and of the second
  const sword = page.locator('.snd[data-id="sword"]'), take = (n, act) => sword.locator(`[data-act="${act}"][data-n="${n}"]`);
  await page.waitForSelector('.snd[data-id="sword"] [data-act="pick"][data-n="3"]');
  await take(2, 'pick').click(); await T.until(async () => (await of('sword')).used === 1, 'the first take in use');
  await take(3, 'pick').click(); await T.until(async () => (await of('sword')).used === 2, 'the second take in use');
  await page.waitForFunction(() => document.querySelectorAll('.snd[data-id="sword"] .take.pick').length === 2);
  say(read('picked/sword__2.flac').equals(read('takes/sword__2.flac')) && read('picked/sword__3.flac').equals(read('takes/sword__3.flac')) && Object.keys(manifest(repo)).join() === 'sword' && told('sword') === 'sword__2.flac,sword__3.flac', 'both takes are sounds of the game, and the game is told', manifest(repo));
  say(json('picks.json').sword.map(r => r.take + r.way).join() === '2a,3b' && json('picks.json').sword[0].prompt === sword0.ways[0].prompt && (await sword.locator('.use').innerText()) === '2 takes in the game, by turns', 'what they were made with is on record, and the page says that they take turns', json('picks.json'));
  // listening
  const listen = sword.locator('.play').nth(1);
  await listen.click();
  if (tone) { await page.waitForFunction(() => document.querySelector('.snd[data-id="sword"] .play.on')); say(true, 'a take plays'); }
  await shot('sounds-3-picked');
  if (tone) { await listen.click(); await page.waitForFunction(() => !document.querySelector('.play.on')); say(true, 'and stops'); }
  // the search for what is still to choose
  await page.click('.filters button:has-text("To choose")');
  say(await page.locator('.snd').count() === trial.length - 1, 'the filter "To choose" leaves the chosen sound out');
  await page.click('.filters button:has-text("All")');

  // other words for one direction, and takes with them
  await sword.locator('[data-act="edit"][data-way="a"]').click();
  await page.fill('#wIn', 'A rusty blade drawn over bone');
  await page.waitForTimeout(3000);
  say(await page.inputValue('#wIn') === 'A rusty blade drawn over bone', 'a text goes on being typed while the page is brought up to date');
  await page.fill('#sIn', '4');
  await shot('sounds-4-words');
  await page.click('[data-act="wordsMake"]');
  const before = sword0.takes, all = before * sword0.ways.length;
  await T.until(async () => way(await of('sword'), 'a').made.length === before * 2, 'takes with the new words');
  let now = await of('sword'); const last = (await fake.received()).at(-1).prompt;
  say(way(now, 'a').changed && way(now, 'a').made.filter(m => m.before).length === before && way(now, 'b').made.every(m => !m.before) && last[3].inputs.text === 'A rusty blade drawn over bone' && last[5].inputs.seconds === 4, 'takes with the new words, and the earlier ones of this direction are marked', now);
  say(new Set((await fake.received()).map(j => j.prompt).filter(p => p[8] && (p[8].inputs.filename_prefix || '').includes('/sword__')).map(p => p[6].inputs.seed)).size === all + before, 'every take has a seed of its own');
  say(JSON.stringify(json('words.json')) === JSON.stringify({ 'sword/a': { prompt: 'A rusty blade drawn over bone', seconds: 4 } }), 'the new words are kept beside the list, which is not changed', json('words.json'));

  // deleting: the file is moved, its number is not given again, and it is not missing
  const top = all + before;
  await page.waitForSelector(`.snd[data-id="sword"] [data-act="remove"][data-n="${top}"]`);
  await take(top, 'remove').click();
  await T.until(async () => way(await of('sword'), 'a').made.length === before * 2 - 1, 'the take to go');
  say(there(`takes/removed/sword__${top}.flac`), 'a deleted take is moved aside, not erased');
  say((await of('sword')).lacks === 0 && /Nothing is missing/.test((await studio.press('sound-make', { id: 'sword' })).message), 'and it is not made again as missing');
  await studio.press('sound-more', { id: 'sword', way: 'a', count: 1 });
  await idle(studio, 'one more take');
  say(numbers(way(await of('sword'), 'a')).endsWith(',' + (top + 1)), 'its number is not used again', way(await of('sword'), 'a').made);
  await studio.press('sound-words', { id: 'sword', way: 'a', prompt: '' });
  say(!way(await of('sword'), 'a').changed, 'back to the first words');

  // a direction of one's own
  await sword.locator('[data-act="edit"][data-way="new"]').click();
  await page.fill('#nIn', 'Rust'); await page.fill('#wIn', 'An old saw through wet rope'); await page.selectOption('#mIn', 'sfx');
  say(await page.locator('#lIn').isHidden(), 'sections and lines to be sung are asked for only for music');
  await shot('sounds-6-own');
  await page.click('[data-act="wordsMake"]');
  await T.until(async () => { const w = way(await of('sword'), 'own1'); return w && w.made.length === before; }, 'takes of the own direction');
  now = way(await of('sword'), 'own1');
  say(now.name === 'Rust' && now.own && now.model === 'sfx' && (await fake.received()).at(-1).prompt[1].inputs.ckpt_name === 'audio\\stable_audio_3_small_sfx.safetensors', 'a direction of one\'s own has a name, words, and a model', now);
  await studio.press('sound-words', { id: 'sword', way: 'own1', prompt: '' }); now = await of('sword');
  say(!way(now, 'own1') && now.old.length === before && now.old.every(m => m.before === 'An old saw through wet rope'), 'it can be taken away, and its takes stay as earlier ones', now.old);

  // out of the game again, one after the other
  await studio.press('sound-unpick', { id: 'sword', n: 2 });
  say(!there('picked/sword__2.flac') && there('takes/sword__2.flac') && told('sword') === 'sword__3.flac', 'one take is taken out of the game: the other stays in it, and the take itself is kept', manifest(repo));
  fs.unlinkSync(path.join(repo, 'sound', 'takes', 'sword__3.flac'));
  say(way(await of('sword'), 'b').made.some(m => m.n === 3 && m.use) && (await fetch(studio.address + '/sound?id=sword&n=3')).status === 200, 'a take that only the game still has is shown and heard');
  await studio.press('sound-unpick', { id: 'sword', n: 3 });
  say(Object.keys(manifest(repo)).length === 0 && there('takes/removed/sword__3.flac'), 'and when it is taken out, it is kept with the deleted ones');

  // names from outside
  const status = async u => (await fetch(studio.address + u)).status;
  say(await status('/sound?id=../../sounds&n=1') === 404 && await status('/sound?id=sword&n=99') === 404 && await status('/sound?id=sword&n=1') === 200, 'only takes of sounds in the list are given out');
  // nothing hides behind anything, on two window sizes
  for (const [w, h] of [[1534, 862], [1180, 760]]) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150);
    const over = await page.evaluate(() => [...document.querySelectorAll('.take, .snd .sh, .wh, .wa, #making .row, .panel')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.className + ' ' + e.innerText.slice(0, 40)).concat(document.documentElement.scrollWidth > innerWidth ? ['the page itself'] : []));
    say(!over.length, `everything fits at ${w} by ${h}`, over.slice(0, 4));
  }
  say(!faults.length, 'the page has no faults', faults);
  await browser.close(); await T.stop(studio.child); await T.stop(fake.child);
}

// Ambience and music are set aside in the list: not shown, not made, no model asked for, not told to the game. What was chosen of them stays.
async function aside() {
  const repo = setAside(T.makeRepo('sounds-aside'), ['ambience', 'music']), at = f => path.join(repo, 'sound', f), piece = Buffer.concat([Buffer.from('OggS'), Buffer.from('a town'), Buffer.alloc(100)]);
  fs.writeFileSync(at('picked/mus-town__5.opus'), piece); fs.writeFileSync(at('picks.json'), JSON.stringify({ 'mus-town': [{ take: 5, way: 'c', prompt: 'a town' }] }));
  process.env.SOUND = 'medium,text'; const fake = await T.startFake('ok', 40); delete process.env.SOUND;
  const studio = await T.startStudio(repo, path.join(T.work, 'own-sounds-a'), fake.address), s = await T.until(async () => { const n = await sounds(studio); return n.comfy.state === 'ready' && n; }, 'ComfyUI to be found');
  say(s.sounds.length === inUse(repo).length && !s.sounds.some(x => /^(amb|mus)-/.test(x.id)) && s.comfy.missing.length === 0 && Object.keys(s.models).join() === 'sfx,medium', 'what is set aside is not in the list, and its model is not asked for', [s.comfy.missing, Object.keys(s.models)]);
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1534, height: 862 } });
  await page.addInitScript(() => localStorage.setItem('gravitas-sounds-group', 'music')); await page.goto(studio.address + '/sounds.html'); await page.waitForSelector('.snd');
  const names = await page.locator('.grp .gl').allInnerTexts();
  say(names.join() === 'The trial,The fight,Cards and sheets,The road' && await page.locator('.grp.on').innerText().then(t => t.startsWith('The trial')) && await page.locator('[data-act="repeat"]').count() === 0, 'nor on the page, also when it was left on the music', names);
  await browser.close();
  say(!(await studio.press('sound-more', { id: 'mus-town', way: 'c', count: 1 })).ok, 'nor can it be made');
  await studio.press('sound-more', { id: 'sword', way: 'a', count: 1 }); await idle(studio, 'a sword'); await studio.press('sound-pick', { id: 'sword', n: 1 });
  const picks = JSON.parse(fs.readFileSync(at('picks.json'), 'utf8'));
  say(Object.keys(manifest(repo)).join() === 'sword' && picks.sword.length === 1 && picks['mus-town'][0].take === 5 && fs.readFileSync(at('picked/mus-town__5.opus')).equals(piece), 'the game is not told of it, and what was chosen of it is kept, with its record', [manifest(repo), picks]);
  await T.stop(studio.child); await T.stop(fake.child);
}

// The same list with nothing set aside: music has a workflow and a kind of file of its own.
// Recordings made by people come with the repository: files, records with authors and a licence, numbers from 101 on.
async function recorded() {
  const repo = setAside(T.makeRepo('sounds-recorded'), ['music']), at = f => path.join(repo, 'sound', f), json = f => JSON.parse(fs.readFileSync(at(f), 'utf8')), there = f => fs.existsSync(at(f));
  const data = (head, t) => Buffer.concat([Buffer.from(head), Buffer.from(t), Buffer.alloc(100)]), rec = (take, name, by, licence, prompt = 'a recording') => ({ way: 'recorded', name, prompt, by, licence, seconds: 0.5, made: '2026-12-31T00:00:00Z', take });
  const picks = { sword: [rec(101, 'Blade into mail', 'Zoë Example, B. Someone', 'CC0 1.0, CC BY 4.0', 'a blade on mail, a thud below it'), rec(113, 'Short cut', 'B. Someone', 'CC BY 4.0')], 'amb-heath': [rec(101, 'Wind over grass', 'C. Other', 'CC0 1.0')] };
  for (const [id, l] of Object.entries(picks)) for (const r of l) fs.writeFileSync(at(`picked/${id}__${r.take}.${id === 'sword' ? 'flac' : 'opus'}`), data(id === 'sword' ? 'fLaC' : 'OggS', id + r.take));
  fs.writeFileSync(at('picks.json'), JSON.stringify(picks, null, 2) + '\n');
  const fake = await T.startFake('ok', 40), own = path.join(T.work, 'own-sounds-r'); let studio = await T.startStudio(repo, own, fake.address);
  await T.until(async () => (await sounds(studio)).comfy.state === 'ready', 'ComfyUI to be found'); const of = async id => (await sounds(studio)).sounds.find(x => x.id === id), told = id => ((manifest(repo) || {})[id] || { files: [] }).files.map(f => f.file).join();
  let s = await of('sword'), perWay = s.takes;
  say(s.recordings.map(r => [r.n, r.use, r.name, r.authors, r.licence].join('|')).join(' ') === '101|true|Blade into mail|Zoë Example, B. Someone|CC0 1.0, CC BY 4.0 113|true|Short cut|B. Someone|CC BY 4.0' && !s.old.length && s.ways.every(w => !w.made.length), 'recordings stand by themselves, with their names, authors, and licences, and not among the earlier takes', s);
  say(s.lacks === 0 && s.ways.every(w => w.lacks === 0) && (await of('amb-heath')).lacks === 0 && (await of('axe')).lacks > 0, 'a sound with a recording in use lacks nothing, another one still does');
  say(told('sword') === 'sword__101.flac,sword__113.flac' && told('amb-heath') === 'amb-heath__101.opus', 'the game is told of them', manifest(repo));
  // the page
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1534, height: 862 } }), faults = []; page.on('pageerror', e => faults.push(e.message)); const shot = async name => { if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); };
  await page.addInitScript(() => localStorage.setItem('gravitas-sounds-group', 'fight')); await page.goto(studio.address + '/sounds.html'); const box = page.locator('.snd[data-id="sword"]'); await box.waitFor();
  const heads = await box.locator('.wn').allInnerTexts(), first = box.locator('.take.rec').first();
  say(heads[0] === 'Recordings' && heads.length === s.ways.length + 1 && /Blade into mail\s+by Zoë Example, B\. Someone/.test(await first.innerText()) && /CC0 1\.0, CC BY 4\.0/.test(await first.getAttribute('title')) && await first.locator('.play').count() === 1 && !(await box.innerText()).includes('missing take'), 'on the page they stand at the top of their sound', heads);
  await box.scrollIntoViewIfNeeded(); await shot('sounds-r1-in-use');
  // making what is missing leaves it out; a take on purpose is made, and gets a number of its own that is not one of the recordings'
  await studio.press('sound-make', { group: 'ambience' }); await idle(studio, 'the ambience'); s = (await sounds(studio)).sounds.filter(x => x.group === 'ambience');
  say(s.find(x => x.id === 'amb-heath').ways.every(w => !w.made.length) && s.filter(x => x.id !== 'amb-heath').every(x => x.lacks === 0 && x.made > 0), '“Make the missing ones” leaves it out and makes the others');
  say((await studio.press('sound-make', { id: 'sword' })).message.startsWith('Nothing is missing here'), 'also when it is asked for alone');
  await studio.press('sound-more', { id: 'sword', way: 'a', count: 2 }); await idle(studio, 'two swords'); s = await of('sword');
  say(s.ways[0].made.map(m => m.n).join() === '1,2' && s.recordings.length === 2, 'a take asked for on purpose is made, with the numbers of made takes', s.ways[0].made);
  await studio.press('sound-pick', { id: 'sword', n: 1 }); say(JSON.stringify(json('picks.json').sword.slice(1)) === JSON.stringify(picks.sword) && JSON.stringify(json('picks.json')['amb-heath']) === JSON.stringify(picks['amb-heath']) && told('sword') === 'sword__1.flac,sword__101.flac,sword__113.flac', 'choosing beside them keeps their records whole, with authors, licence, and number', json('picks.json').sword);
  // out of use, and back
  const was = fs.readFileSync(at('picked/sword__101.flac')); await first.locator('[data-act="unpick"]').click(); await T.until(async () => !(await of('sword')).recordings[0].use, 'the recording to be out of use'); s = await of('sword');
  say(!there('picked/sword__101.flac') && fs.readFileSync(at('takes/sword__101.flac')).equals(was) && !there('takes/removed/sword__101.flac') && s.recordings[0].authors === 'Zoë Example, B. Someone' && told('sword') === 'sword__1.flac,sword__113.flac' && !json('picks.json').sword.some(r => r.take === 101), 'taken out it stays on the page, with its file and its record');
  await studio.press('sound-unpick', { id: 'sword', n: 113 }); s = await of('sword'); say(s.used === 1 && s.lacks === s.ways.length * perWay - 2, 'with no recording in use the sound lacks its takes again', [s.used, s.lacks]); await page.waitForFunction(() => /None of them is in the game now/.test(document.querySelector('.snd[data-id="sword"]').innerText)); await shot('sounds-r2-out');
  await T.stop(studio.child); studio = await T.startStudio(repo, own, fake.address, [], studio.port); await first.locator('[data-act="pick"]').click(); await T.until(async () => (await of('sword')).recordings[0].use, 'the recording to be used again'); await studio.press('sound-pick', { id: 'sword', n: 113 });
  say(JSON.stringify(json('picks.json').sword.slice(1)) === JSON.stringify(picks.sword) && fs.readFileSync(at('picked/sword__101.flac')).equals(was) && (await of('sword')).lacks === 0, 'put back after a new start of the program it is the same, record and file', json('picks.json').sword);
  say(!faults.length, 'the page had no fault', faults); await browser.close(); await T.stop(studio.child); await T.stop(fake.child);
}
async function music() {
  const repo = withAll(T.makeRepo('sounds-music')), fake = await T.startFake('ok', 40), studio = await T.startStudio(repo, path.join(T.work, 'own-sounds-mu'), fake.address), list = inUse(repo), there = f => fs.existsSync(path.join(repo, 'sound', f));
  await T.until(async () => (await sounds(studio)).comfy.state === 'ready', 'ComfyUI to be found');
  await studio.press('sound-make', { trial: true }); await idle(studio, 'the trial with ambience and music');
  const sent = (await fake.received()).map(j => j.prompt), files = sent.map(g => g[1].inputs.ckpt_name);
  say(files.filter((f, i) => i && f !== files[i - 1]).length === 1, 'with music in the list there are two models, and each is loaded once', [...new Set(files)]);
  const town = list.find(x => x.id === 'mus-town'), sung = town.ways.find(w => w.plan.language === 'la' && /^Sung/.test(w.name)), v = sent.find(x => x[3].inputs.caption === sung.prompt);
  const played = town.ways.find(w => w.plan.language === 'zxx'), p = sent.find(x => x[3].inputs.caption === played.prompt);
  say(p && p[3].class_type === 'TextEncodeAceMusicFlash' && p[3].inputs.lyrics === played.lyrics && /^(\[[^\]]+\]\s*)+$/.test(played.lyrics) && /^Instrumental, no voices\./.test(played.prompt) && p[3].inputs['plan_mode.plan'].includes('language: zxx'), 'a piece without voices has its sections and no line to sing', p);
  say(v && v[3].class_type === 'TextEncodeAceMusicFlash' && v[3].inputs.lyrics === sung.lyrics && v[3].inputs.duration === sung.seconds && v[3].inputs['plan_mode.plan'].includes(`bpm: ${sung.plan.bpm}\ncaption: ${JSON.stringify(sung.prompt)}\nduration: 0\nkeyscale: ${sung.plan.key}\nlanguage: la\ntimesignature: ${sung.plan.time}`)
    && v[5].class_type === 'EmptyAceMusicFlashLatentAudio' && v[5].inputs.seconds.join() === '3,1' && v[6].inputs.sampler_name === 'ab3' && v[6].inputs.steps === 15 && v[8].class_type === 'SaveAudioOpus' && v[8].inputs.quality === '192k', 'a sung piece has its lines, its key, its metre, and the workflow of the music model', v);
  say(there('takes/mus-town__1.opus') && there('takes/sword__1.flac') && !there('takes/mus-town__1.flac'), 'what goes on for minutes is kept in a small file, an effect in a lossless one');

  await T.stop(studio.child); await T.stop(fake.child);
}

// Two computers with one repository: the takes stay on the computer that made them, and what was chosen is on both.
async function sync() {
  const { execFileSync } = require('child_process');
  const git = (where, ...what) => execFileSync('git', ['-C', where, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'core.hooksPath=/dev/null', ...what], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const maker = T.makeRepo('sounds-maker'), hub = path.join(T.work, 'sounds-hub.git'), other = path.join(T.work, 'sounds-other-computer');
  for (const f of ['.gitattributes', '.gitignore', 'sound/.gitignore']) fs.copyFileSync(path.join(T.repoRoot, f), path.join(maker, f));
  git(maker, 'init', '-q', '-b', 'main'); git(maker, 'add', '-A'); git(maker, 'commit', '-q', '-m', 'start');
  git(T.work, 'clone', '-q', '--bare', maker, hub); git(maker, 'remote', 'add', 'origin', hub); git(T.work, 'clone', '-q', hub, other);
  const send = (where, what) => { git(where, 'add', '-A'); git(where, 'commit', '-q', '-m', what); git(where, 'pull', '-q', '--no-rebase', '--no-edit', 'origin', 'main'); git(where, 'push', '-q', 'origin', 'main'); }, get = where => git(where, 'pull', '-q', 'origin', 'main');
  const fake = await T.startFake('ok', 40), a = await T.startStudio(maker, path.join(T.work, 'own-sounds-1'), fake.address), b = await T.startStudio(other, path.join(T.work, 'own-sounds-2'), fake.address);
  for (const x of [a, b]) await T.until(async () => (await sounds(x)).comfy.state === 'ready', 'ComfyUI to be found');
  const w0 = async studio => (await sounds(studio)).sounds.find(x => x.id === 'sword').ways[0], of = async studio => (await w0(studio)).made.map(m => m.n + (m.use ? '!' : '')).join(), way = (await w0(a)).id, takes = inUse(maker).find(x => x.id === 'sword').takes;
  await a.press('sound-more', { id: 'sword', way, count: 4 }); await idle(a, 'the sword');
  await a.press('sound-pick', { id: 'sword', n: 3 }); await a.press('sound-remove', { id: 'sword', n: 4 });
  send(maker, 'the sword'); get(other);
  const sent = git(maker, 'ls-files', 'sound').trim().split('\n').map(f => f.slice(6)).sort();
  say(sent.join() === '.gitignore,picked/manifest.js,picked/sword__3.flac,picks.json,sounds.json,voices/manifest.js' && await of(a) === '1,2,3!', 'of what was made only what was chosen is synced', [sent, await of(a)]);
  say(await of(b) === '3!' && (await fetch(b.address + '/sound?id=sword&n=3')).status === 200 && Object.keys(manifest(other)).join() === 'sword', 'on the other computer the chosen one is there, under its direction', await of(b));
  say((await w0(b)).lacks === takes - 1, 'and it counts as made there', await w0(b));
  await b.press('sound-more', { id: 'sword', way, count: 1 }); await idle(b, 'one more there');
  say(await of(b) === '3!,4', 'a take made there does not get the number of the chosen one', await of(b));
  await b.press('sound-unpick', { id: 'sword', n: 3 }); send(other, 'taken out'); get(maker);
  say(await of(a) === '1,2,3' && Object.keys(manifest(maker)).length === 0, 'what is taken out there is out here, and the take itself is still here', await of(a));
  say(await of(b) === '4' && (await w0(b)).lacks === Math.max(0, takes - 2) && fs.existsSync(path.join(other, 'sound', 'takes', 'removed', 'sword__3.flac')), 'and there it lies with the deleted ones and is not made again as missing', await w0(b));
  // the takes are gone from this computer: what is in the game stays, and new ones go on from its number
  await a.press('sound-pick', { id: 'sword', n: 2 }); fs.rmSync(path.join(maker, 'sound', 'takes'), { recursive: true });
  say(await of(a) === '2!', 'without the folder of the takes the chosen ones are still there', await of(a));
  await a.press('sound-more', { id: 'sword', way, count: 1 }); await idle(a, 'one more');
  say(await of(a) === '2!,3', 'and new ones go on from their number', await of(a));
  await T.stop(a.child); await T.stop(b.child); await T.stop(fake.child);
}

// The takes lay in sound/incoming once, and there they were synced. The Studio moves them to a folder of their own at its start: they leave the
// repository with the next commit, and stay on the computer that made them. A list for the game that a sync left broken is written anew.
async function moved() {
  const { execFileSync } = require('child_process');
  const git = (where, ...what) => execFileSync('git', ['-C', where, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'core.hooksPath=/dev/null', ...what], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const repo = T.makeRepo('sounds-moved'), at = f => path.join(repo, 'sound', f), put = (f, t) => { fs.mkdirSync(path.dirname(at(f)), { recursive: true }); fs.writeFileSync(at(f), t); }, flac = t => Buffer.concat([Buffer.from('fLaC'), Buffer.from(t), Buffer.alloc(100)]);
  const [a, b] = inUse(repo).find(x => x.id === 'sword').ways, rec = w => ({ way: w.id, prompt: w.prompt, seconds: 2, model: 'stable_audio_3_medium.safetensors' });
  for (const n of [1, 2, 3]) put(`incoming/sword__${n}.flac`, flac('sword ' + n));
  put('incoming/removed/sword__4.flac', flac('sword 4')); put('incoming/mus-map__1.opus', Buffer.concat([Buffer.from('OggS'), Buffer.alloc(100)]));
  put('incoming/takes.json', JSON.stringify({ sword__1: rec(a), sword__2: rec(a), sword__3: rec(b), sword__4: rec(b), 'mus-map__1': { way: 'a', prompt: 'a road' } }));
  put('picked/sword__2.flac', flac('sword 2')); put('picks.json', JSON.stringify({ sword: [{ ...rec(a), take: 2 }] }));
  put('picked/manifest.js', '<<<<<<< HEAD\nwindow.GRAVITAS_SOUNDS = {"v":2,"sounds":{}};\n=======\nwindow.GRAVITAS_SOUNDS = {"v":2,"sounds":{"axe":{}}};\n>>>>>>> 1234\n');
  // here already: the same first take, another second one, and one that was deleted here
  put('takes/sword__1.flac', flac('sword 1')); put('takes/sword__3.flac', flac('another third')); put('takes/takes.json', JSON.stringify({ sword__1: rec(a), sword__3: rec(a) }));
  for (const f of ['.gitattributes', '.gitignore', 'sound/.gitignore']) fs.copyFileSync(path.join(T.repoRoot, f), path.join(repo, f));
  git(repo, 'init', '-q', '-b', 'main'); git(repo, 'add', '-A'); git(repo, 'add', '-f', 'sound/incoming'); git(repo, 'commit', '-q', '-m', 'as it was');
  const studio = await T.startStudio(repo, path.join(T.work, 'own-sounds-v'), 'http://127.0.0.1:9');
  say(!fs.existsSync(at('incoming')) && fs.readFileSync(at('takes/sword__2.flac')).equals(flac('sword 2')) && fs.existsSync(at('takes/removed/sword__4.flac')) && fs.existsSync(at('takes/mus-map__1.opus')), 'the takes have moved, the deleted ones and those of the music too', fs.readdirSync(path.join(repo, 'sound')));
  say(fs.readFileSync(at('takes/sword__3.flac')).equals(flac('another third')) && fs.readFileSync(at('takes/sword__5.flac')).equals(flac('sword 3')) && fs.readdirSync(at('takes')).filter(f => f.startsWith('sword')).length === 4, 'the same take is kept once, and another one under the same number has a number of its own', fs.readdirSync(at('takes')));
  const records = JSON.parse(fs.readFileSync(at('takes/takes.json'), 'utf8')); say(records.sword__5.way === b.id && records.sword__3.way === a.id && records.sword__4.way === b.id && records['mus-map__1'].prompt === 'a road', 'their records went with them', records);
  say(Object.keys(manifest(repo)).join() === 'sword' && !/<<<|>>>/.test(fs.readFileSync(at('picked/manifest.js'), 'utf8')), 'a list for the game that a sync left broken is right again after the start', fs.readFileSync(at('picked/manifest.js'), 'utf8'));
  const sword = (await sounds(studio)).sounds.find(x => x.id === 'sword'); say(sword.ways[0].made.map(m => m.n + (m.use ? '!' : '')).join() === '1,2!,3' && sword.ways[1].made.map(m => m.n).join() === '5', 'the page has them under their directions', sword);
  git(repo, 'add', '-A'); git(repo, 'commit', '-q', '-m', 'the takes are out');
  say(git(repo, 'ls-files', 'sound').trim().split('\n').map(f => f.slice(6)).sort().join() === '.gitignore,picked/manifest.js,picked/sword__2.flac,picks.json,sounds.json,voices/manifest.js' && git(repo, 'status', '--short') === '' && fs.existsSync(at('takes/sword__1.flac')), 'with the next commit they are out of the repository, and still here', git(repo, 'ls-files', 'sound'));
  await T.stop(studio.child);
}

// What was made and chosen with the Studio before it knew directions: nothing of it may be lost.
async function before() {
  const repo = T.makeRepo('sounds-before'), at = f => path.join(repo, 'sound', f), put = (f, t) => { fs.mkdirSync(path.dirname(at(f)), { recursive: true }); fs.writeFileSync(at(f), t); }, flac = t => Buffer.concat([Buffer.from('fLaC'), Buffer.from(t), Buffer.alloc(100)]);
  for (const n of [1, 2, 3]) put(`incoming/sword__${n}.flac`, flac('sword ' + n));
  for (const n of [1, 2]) put(`incoming/hammer__${n}.flac`, flac('hammer ' + n));
  put('incoming/bell__1.flac', flac('bell'));
  put('incoming/takes.json', JSON.stringify({ sword__1: { prompt: 'old words', seconds: 3 }, sword__2: { prompt: 'old words', seconds: 3 }, sword__3: { prompt: 'mine', seconds: 3 }, bell__1: { prompt: 'an old bell', seconds: 6 } }));
  put('words.json', JSON.stringify({ sword: { prompt: 'mine', seconds: 5 } }));
  put('picked/sword.flac', flac('sword 2')); put('picks.json', JSON.stringify({ sword: { take: 2, prompt: 'old words', seconds: 3 } }));   // chosen on the page
  put('picked/hammer.flac', flac('hammer 2'));   // chosen without a record
  put('picked/arrow.flac', flac('from elsewhere'));   // a sound no take is known of
  const fake = await T.startFake('ok', 40), studio = await T.startStudio(repo, path.join(T.work, 'own-sounds-b'), fake.address);
  const s = await T.until(async () => { const n = await sounds(studio); return n.comfy.state === 'ready' && n; }, 'ComfyUI to be found'), of = id => s.sounds.find(x => x.id === id);
  const told = Object.fromEntries(Object.entries(manifest(repo)).map(([k, v]) => [k, v.files.map(f => f.file).join()]));
  say(JSON.stringify(told) === JSON.stringify({ sword: 'sword__2.flac', hammer: 'hammer__2.flac', arrow: 'arrow__0.flac' }) && !fs.existsSync(at('picked/sword.flac')), 'the sounds the game had are still its sounds', told);
  say(of('sword').old.length === 3 && of('sword').old.find(m => m.n === 2).use && of('hammer').old.length === 2 && of('bell').old.length === 1 && of('arrow').old[0].use, 'the earlier takes are there, below the new directions', [of('sword').old, of('hammer').old, of('arrow').old]);
  const own = of('sword').ways.find(w => w.own);
  say(own && own.prompt === 'mine' && own.seconds === 5 && of('sword').ways[0].prompt !== 'mine' && of('sword').lacks > 0, 'the words written then are a direction of their own, and the new directions are to be made', own);
  await studio.press('sound-make', { id: 'sword' }); await idle(studio, 'the new directions');
  const n = (await sounds(studio)).sounds.find(x => x.id === 'sword');
  say(n.lacks === 0 && n.old.length === 3 && Math.min(...n.ways.flatMap(w => w.made.map(m => m.n))) === 4, 'new takes count on from the earlier ones', n);
  await T.stop(studio.child); await T.stop(fake.child);
}

// The model of a direction was changed in the list: what the earlier one made stays, says so, and the direction is made anew.
async function other() {
  const repo = T.makeRepo('sounds-other'), at = f => path.join(repo, 'sound', f), put = (f, t) => { fs.mkdirSync(path.dirname(at(f)), { recursive: true }); fs.writeFileSync(at(f), t); };
  const axe = JSON.parse(fs.readFileSync(at('sounds.json'), 'utf8')).sounds.find(x => x.id === 'axe'), rec = w => ({ way: w.id, prompt: w.prompt, seconds: 2, model: 'stable_audio_3_small_sfx.safetensors' });
  for (const n of [1, 2]) put(`incoming/axe__${n}.flac`, Buffer.concat([Buffer.from('fLaC'), Buffer.from('axe ' + n), Buffer.alloc(100)]));
  put('incoming/takes.json', JSON.stringify({ axe__1: rec(axe.ways[0]), axe__2: rec(axe.ways[0]) }));
  const fake = await T.startFake('ok', 40), studio = await T.startStudio(repo, path.join(T.work, 'own-sounds-o'), fake.address);
  await T.until(async () => (await sounds(studio)).comfy.state === 'ready', 'ComfyUI to be found');
  const first = async () => (await sounds(studio)).sounds.find(x => x.id === 'axe').ways[0]; let w = await first();
  say(w.made.length === 2 && w.made.every(m => /small/i.test(m.by) && !m.before) && w.lacks === axe.takes, 'takes of another model stay with their direction and say which model made them, and the direction still lacks its own', w);
  await studio.press('sound-make', { id: 'axe' }); await idle(studio, 'the axe with the model of the list'); w = await first();
  say(w.lacks === 0 && w.made.length === 2 + axe.takes && w.made.filter(m => m.by).length === 2, 'the direction is made with the model of the list, and nothing earlier is lost', w);
  say((await studio.press('sound-pick', { id: 'axe', n: 1 })).ok && manifest(repo).axe.files.length === 1, 'an earlier one can be used all the same');
  await T.stop(studio.child); await T.stop(fake.child);
}

async function pictures() {
  const repo = T.makeRepo('sounds-pictures'), fake = await T.startFake('ok', 250), studio = await T.startStudio(repo, path.join(T.work, 'own-sounds-p'), fake.address);
  await T.until(async () => (await studio.state()).comfy.state === 'ready' && (await sounds(studio)).comfy.state === 'ready', 'both to be ready');
  await studio.press('paint-missing', { group: 'characters' });
  await T.until(async () => (await fake.received()).length >= 2, 'pictures to be handed over');
  await studio.press('sound-more', { id: 'axe', way: 'a', count: 4 });
  await T.until(async () => (await studio.state()).line.now === 'sounds', 'the page of the pictures to say why they wait');
  say(true, 'the page of the pictures says that sounds are being made');
  await idle(studio, 'the four takes');
  const order = (await fake.received()).map(j => Object.values(j.prompt).some(b => /^SaveAudio/.test(b.class_type)) ? 's' : 'p').join('');
  say(/^p{1,4}s{4}p*$/.test(order), 'the pictures wait until the sounds are made, and then go on', order);
  await T.until(async () => (await fake.received()).filter(j => !Object.values(j.prompt).some(b => /^SaveAudio/.test(b.class_type))).length > (order.match(/^p+/) || [''])[0].length, 'the pictures to go on');
  say(true, 'the pictures go on by themselves');
  await T.stop(studio.child); await T.stop(fake.child);
}

async function missing() {
  const repo = withAll(T.makeRepo('sounds-missing'));
  process.env.SOUND = 'medium,text,voice'; const fake = await T.startFake('ok', 40); delete process.env.SOUND;
  const studio = await T.startStudio(repo, path.join(T.work, 'own-sounds-m'), fake.address);
  let s = await T.until(async () => { const n = await sounds(studio); return n.comfy.state === 'ready' && n; }, 'ComfyUI to be found');
  const lack = Object.fromEntries(s.comfy.missing.map(m => [m.file, m]));
  say(s.comfy.missing.length === 1 && /0\.49/.test(lack['ace_music_v1_flash_int8_convrot.safetensors'].update) && !lack['ace_music_v1_flash_int8_convrot.safetensors'].url, 'that music needs a newer ComfyUI is said, and the small model, which nothing in the list needs, is not asked for', s.comfy);
  const a = await studio.press('sound-make', { trial: true });
  say(a.ok && /needs the music model was left out/.test(a.message), 'the effects are made without them, and what is left out is said', a);
  s = await idle(studio, 'the effects of the trial');
  say(s.sounds.filter(x => x.trial).every(x => x.ways.every(w => w.made.length === (w.model === 'medium' ? x.takes : 0))), 'the effects are there');
  const b = await studio.press('sound-more', { id: 'mus-title', way: s.sounds.find(x => x.id === 'mus-title').ways.find(w => w.lyrics).id });
  say(!b.ok && b.message.includes('ace_music_v1_flash_int8_convrot.safetensors'), 'a piece of music says which file it needs', b);
  // three faults in a row stop the line, and the reason is told
  await fake.set({ mode: 'execerror' });
  await studio.press('sound-make', { group: 'table' });
  s = await idle(studio, 'the line to be emptied');
  say(/3 takes in a row/.test(s.line.notice || '') && /CUDA out of memory/.test(s.line.notice), 'three faults in a row stop the line, with the reason', s.line);
  await fake.set({ mode: 'ok' });
  // ComfyUI goes away and comes back
  await T.stop(fake.child);
  await T.until(async () => (await sounds(studio)).comfy.state === 'away', 'ComfyUI to be away', 40);
  say(true, 'ComfyUI is away: it is said');
  await T.stop(studio.child);
}

(async () => {
  const only = process.argv[2], all = { thePage, aside, recorded, music, moved, before, sync, other, pictures, missing };
  try { for (const k of Object.keys(all)) if (!only || only === k) await all[k](); }
  catch (e) { say(false, 'the test ran to its end', e.stack); }
  await T.cleanUp();
  console.log(bad ? bad + ' bad' : 'all good');
  process.exit(bad ? 1 : 0);
})();
