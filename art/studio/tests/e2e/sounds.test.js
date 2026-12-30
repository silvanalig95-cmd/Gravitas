// The page of the sounds in a real browser, against the stand-in for ComfyUI: making the trial, listening, choosing a
// take, other words, deleting, a missing model, a fault, pictures that wait for the sounds, and what the game is told.
//   node sounds.test.js            STUDIO_EXE names the program (see lib.js); SHOTS=<folder> keeps pictures of the page
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { chromium } = require('playwright');
const T = require('./lib.js');
let bad = 0;
const say = (ok, what, more = '') => { console.log((ok ? 'ok   ' : 'BAD  ') + what + (ok ? '' : ' ' + (typeof more === 'string' ? more : JSON.stringify(more)))); if (!ok) bad++; };

function withSounds(name) {
  const repo = T.makeRepo(name), to = path.join(repo, 'sound');
  fs.mkdirSync(to, { recursive: true });
  fs.copyFileSync(path.join(T.repoRoot, 'sound', 'sounds.json'), path.join(to, 'sounds.json'));
  return repo;
}
const sounds = studio => T.getJson(studio.address + '/api/sounds');
const idle = (studio, what) => T.until(async () => { const s = await sounds(studio); return s.line.count === 0 && s; }, what, 60);
const manifest = repo => { const box = { window: {} }; const f = path.join(repo, 'sound', 'picked', 'manifest.js'); if (!fs.existsSync(f)) return null; vm.runInNewContext(fs.readFileSync(f, 'utf8'), box); return box.window.GRAVITAS_SOUNDS.sounds; };

async function thePage() {
  const repo = withSounds('sounds'), fake = await T.startFake('ok', 60), studio = await T.startStudio(repo, path.join(T.work, 'own-sounds'), fake.address);
  const tone = process.env.TONE; if (tone) await fake.set({ tone });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1534, height: 862 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1 }), faults = [];
  page.on('pageerror', e => faults.push(e.message));
  page.on('console', m => { if (m.type() === 'error') faults.push(m.text()); });
  const shot = async name => { if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); };
  await page.goto(studio.address + '/');
  await page.click('.tab:has-text("Sounds")');
  await page.waitForSelector('.snd');
  await page.waitForFunction(() => document.querySelector('#comfy').innerText.includes('ready to make sounds'));
  const list = JSON.parse(fs.readFileSync(path.join(repo, 'sound', 'sounds.json'), 'utf8')).sounds, trial = list.filter(s => s.trial), want = trial.reduce((n, s) => n + s.takes, 0);
  say(await page.locator('.snd').count() === trial.length, `the page opens on the trial: ${trial.length} sounds`);
  await shot('sounds-1-empty');

  await page.click('button:has-text("Make the trial")');
  await page.waitForFunction(() => /is making|about to begin/.test(document.querySelector('#making').innerText));
  await T.until(async () => (await sounds(studio)).sounds.some(s => s.made.length), 'the first take');
  await shot('sounds-2-making');
  let s = await idle(studio, 'the trial to be made');
  say(trial.every(t => s.sounds.find(x => x.id === t.id).made.length === t.takes), `the trial: ${want} takes`, s.sounds.filter(x => x.trial).map(x => x.id + ' ' + x.made.length).join(', '));
  const sent = (await fake.received()).filter(j => Object.values(j.prompt).some(b => b.class_type === 'SaveAudio')).map(j => j.prompt);
  const files = sent.map(g => g[1].inputs.ckpt_name), turn = files.findIndex(f => f.includes('medium'));
  say(sent.length === want && turn > 0 && files.slice(turn).every(f => f.includes('medium')), 'each take is sent once, and each model is loaded once', { sent: sent.length, turn });
  const g = sent[0], first = trial.find(t => g[3].inputs.text === t.prompt);
  say(first && g[2].inputs.type === 'stable_audio' && g[5].inputs.seconds === first.seconds && g[6].inputs.steps === 8 && g[6].inputs.cfg === 1 && g[6].inputs.sampler_name === 'lcm' && g[1].inputs.ckpt_name === 'audio\\stable_audio_3_small_sfx.safetensors', 'the workflow has the words, the length, and the settings of the list', g);

  // choose the second take of the sword
  const sword = page.locator('.snd[data-id="sword"]');
  await sword.locator('[data-act="pick"][data-n="2"]').click();
  await page.waitForSelector('.snd[data-id="sword"] .take.pick');
  const read = f => fs.readFileSync(path.join(repo, 'sound', f));
  say(read('picked/sword.flac').equals(read('incoming/sword__2.flac')) && Object.keys(manifest(repo)).join() === 'sword' && manifest(repo).sword.take === 2, 'the chosen take is the sound of the game, and the game is told', manifest(repo));
  say(JSON.parse(read('picks.json')).sword.take === 2 && JSON.parse(read('picks.json')).sword.prompt === list.find(x => x.id === 'sword').prompt, 'what it was made with is on record');
  // listening
  await sword.locator('.play').nth(1).click();
  if (tone) { await page.waitForFunction(() => document.querySelector('.snd[data-id="sword"] .play.on')); say(true, 'a take plays'); }
  await shot('sounds-3-picked');
  if (tone) { await sword.locator('.play').nth(1).click(); await page.waitForFunction(() => !document.querySelector('.play.on')); say(true, 'and stops'); }
  // the search for what is still to choose
  await page.click('.filters button:has-text("To choose")');
  say(await page.locator('.snd').count() === trial.length - 1, 'the filter "To choose" leaves the chosen sound out');
  await page.click('.filters button:has-text("All")');

  // other words, and takes with them
  await sword.locator('[data-act="edit"]').click();
  await page.fill('#wIn', 'A rusty blade drawn over bone');
  await page.waitForTimeout(3000);
  say(await page.inputValue('#wIn') === 'A rusty blade drawn over bone', 'a text goes on being typed while the page is brought up to date');
  await page.fill('#sIn', '4');
  await shot('sounds-4-words');
  await page.click('[data-act="wordsMake"]');
  s = await T.until(async () => { const n = await sounds(studio), x = n.sounds.find(y => y.id === 'sword'); return x.made.length === 6 && n; }, 'three takes with the new words');
  const now = s.sounds.find(x => x.id === 'sword'), last = (await fake.received()).at(-1).prompt;
  say(now.changed && now.made.filter(m => m.before).length === 3 && last[3].inputs.text === 'A rusty blade drawn over bone' && last[5].inputs.seconds === 4, 'takes with the new words, and the earlier ones are marked', now);
  say(new Set((await fake.received()).map(j => j.prompt).filter(p => p[8] && p[8].inputs.filename_prefix.includes('/sword__')).map(p => p[6].inputs.seed)).size === 6, 'every take has a seed of its own');
  say(JSON.stringify(JSON.parse(read('words.json'))) === JSON.stringify({ sword: { prompt: 'A rusty blade drawn over bone', seconds: 4 } }), 'the new words are kept beside the list, which is not changed');

  // deleting: the file is moved, and its number is not given again
  await page.waitForSelector('.snd[data-id="sword"] [data-act="remove"][data-n="6"]');
  await sword.locator('[data-act="remove"][data-n="6"]').click();
  await T.until(async () => (await sounds(studio)).sounds.find(x => x.id === 'sword').made.length === 5, 'the take to go');
  say(fs.existsSync(path.join(repo, 'sound', 'incoming', 'removed', 'sword__6.flac')), 'a deleted take is moved aside, not erased');
  await studio.press('sound-more', { id: 'sword', count: 1 });
  s = await idle(studio, 'one more take');
  say(s.sounds.find(x => x.id === 'sword').made.map(m => m.n).join() === '1,2,3,4,5,7', 'its number is not used again', s.sounds.find(x => x.id === 'sword').made);
  await studio.press('sound-words', { id: 'sword', prompt: '' });
  s = await sounds(studio);
  say(!s.sounds.find(x => x.id === 'sword').changed, 'back to the first words');
  await studio.press('sound-unpick', { id: 'sword' });
  say(!fs.existsSync(path.join(repo, 'sound', 'picked', 'sword.flac')) && Object.keys(manifest(repo)).length === 0 && fs.existsSync(path.join(repo, 'sound', 'incoming', 'sword__2.flac')), 'a sound can be taken out of the game, and its take stays');
  // a pick made by the script, without a record
  fs.copyFileSync(path.join(repo, 'sound', 'incoming', 'hammer__3.flac'), path.join(repo, 'sound', 'picked', 'hammer.flac'));
  const same = tone ? 1 : 3;   // with a tone every take is the same file, and the first of them is it
  s = await sounds(studio);
  say(s.sounds.find(x => x.id === 'hammer').pick === same && manifest(repo).hammer.take === same, 'a take that was picked with the script is recognised', s.sounds.find(x => x.id === 'hammer'));

  // names from outside
  const status = async u => (await fetch(studio.address + u)).status;
  say(await status('/sound?id=../../sounds&n=1') === 404 && await status('/sound?id=sword&n=99') === 404 && await status('/sound?id=sword&n=1') === 200, 'only takes of sounds in the list are given out');
  // nothing hides behind anything, on two window sizes
  for (const [w, h] of [[1534, 862], [1180, 760]]) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150);
    const over = await page.evaluate(() => [...document.querySelectorAll('.take, .snd .sh, #making .row, .panel')].filter(e => e.scrollWidth > e.clientWidth + 1).length + (document.documentElement.scrollWidth > innerWidth ? 100 : 0));
    say(over === 0, `everything fits at ${w} by ${h}`, String(over));
  }
  say(!faults.length, 'the page has no faults', faults);
  await browser.close(); await T.stop(studio.child); await T.stop(fake.child);
}

async function pictures() {
  const repo = withSounds('sounds-pictures'), fake = await T.startFake('ok', 250), studio = await T.startStudio(repo, path.join(T.work, 'own-sounds-p'), fake.address);
  await T.until(async () => (await studio.state()).comfy.state === 'ready' && (await sounds(studio)).comfy.state === 'ready', 'both to be ready');
  await studio.press('paint-missing', { group: 'characters' });
  await T.until(async () => (await fake.received()).length >= 2, 'pictures to be handed over');
  await studio.press('sound-more', { id: 'axe', count: 4 });
  await T.until(async () => (await studio.state()).line.now === 'sounds', 'the page of the pictures to say why they wait');
  say(true, 'the page of the pictures says that sounds are being made');
  await idle(studio, 'the four takes');
  const order = (await fake.received()).map(j => Object.values(j.prompt).some(b => b.class_type === 'SaveAudio') ? 's' : 'p').join('');
  say(/^p{1,4}s{4}p*$/.test(order), 'the pictures wait until the sounds are made, and then go on', order);
  await T.until(async () => (await fake.received()).filter(j => !Object.values(j.prompt).some(b => b.class_type === 'SaveAudio')).length > (order.match(/^p+/) || [''])[0].length, 'the pictures to go on');
  say(true, 'the pictures go on by themselves');
  await T.stop(studio.child); await T.stop(fake.child);
}

async function missing() {
  const repo = withSounds('sounds-missing');
  process.env.SOUND = 'sfx,text'; const fake = await T.startFake('ok', 40); delete process.env.SOUND;
  const studio = await T.startStudio(repo, path.join(T.work, 'own-sounds-m'), fake.address);
  let s = await T.until(async () => { const n = await sounds(studio); return n.comfy.state === 'ready' && n; }, 'ComfyUI to be found');
  say(s.comfy.missing.length === 1 && s.comfy.missing[0].file === 'stable_audio_3_medium.safetensors' && s.comfy.missing[0].url.startsWith('https://huggingface.co/Comfy-Org/stable-audio-3/'), 'the missing model is named, with its address', s.comfy);
  const a = await studio.press('sound-make', { trial: true });
  say(a.ok && /5 sounds were left out/.test(a.message), 'the effects are made without it, and what is left out is said', a);
  s = await idle(studio, 'the effects of the trial');
  say(s.sounds.filter(x => x.trial && x.model === 'medium').every(x => !x.made.length) && s.sounds.filter(x => x.trial && x.model === 'sfx').every(x => x.made.length === 3), 'the effects are there');
  const b = await studio.press('sound-more', { id: 'mus-title' });
  say(!b.ok && b.message.includes('stable_audio_3_medium.safetensors'), 'a piece of music says which file it needs', b);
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
  const only = process.argv[2], all = { thePage, pictures, missing };
  try { for (const k of Object.keys(all)) if (!only || only === k) await all[k](); }
  catch (e) { say(false, 'the test ran to its end', e.stack); }
  await T.cleanUp();
  console.log(bad ? bad + ' bad' : 'all good');
  process.exit(bad ? 1 : 0);
})();
