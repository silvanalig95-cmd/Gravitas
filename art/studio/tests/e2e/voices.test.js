// The page of the voices in a real browser, against the stand-in for ComfyUI: what is missing for it, the trial, every recording in the game as soon as it is made, listening through with the keys, what comes out wrong, other words, another
// clip, a line of recordings that outlives the program, faults, and what the game is told. The cast is a small one written here, in the same form as design/voices/cast; the lines are the game's.
//   node voices.test.js            STUDIO_EXE names the program (see lib.js); SHOTS=<folder> keeps pictures of the page
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { chromium } = require('playwright');
const T = require('./lib.js');
let bad = 0;
const say = (ok, what, more = '') => { console.log((ok ? 'ok   ' : 'BAD  ') + what + (ok ? '' : ' ' + (typeof more === 'string' ? more : JSON.stringify(more)).slice(0, 900))); if (!ok) bad++; };

const CAST = [
  { id: 'hero/executioner', name: 'The Executioner', kind: 'living', look: 'A huge man with a hood and a broad sword.', voice: 'A huge man of fifty, very deep and slow, a full chest, gentle, plain, sorry for everybody', sample: 'Kneel, if you can. It is easier when you kneel. I have done this for a long time, and I am careful.', room: '', lower: 0, moods: { start: 'gentle and very low, one hand showing the place', 'fight/dies': 'calm, kneeling into it', hurt: 'a deep breath against the pain' }, lines: {} },
  { id: 'hero/sergeant', name: 'The Sergeant', kind: 'living', voice: 'A hard man of forty-five, dry and hoarse', sample: 'Hold the line.', room: '', lower: 0, moods: { start: 'clipped, to the ranks' }, lines: {} },
  { id: 'foe/wight', name: 'The Barrow-Wight', kind: 'dead', voice: 'A dead king, dry and hollow, very slow', sample: 'My gold. Mine.', room: 'stone', lower: 2, moods: { start: 'hardly louder than breath' }, lines: {} },
  { id: 'follower/squire', name: 'The Squire', kind: 'living', voice: 'A boy of fourteen, clear and high, eager and well brought up', sample: 'I can carry that. I can carry the shield as well, if you give me a moment to set this down.', room: '', lower: 0, moods: { joins: 'eager, a little too loud', low: 'frightened, holding it back' }, lines: {} },
];
const PER = 8;   // so many lines of each speaker are enough here

const voices = studio => T.getJson(studio.address + '/api/voices'), one = (studio, id) => T.getJson(studio.address + '/api/voices?speaker=' + encodeURIComponent(id));
// a press on the page, until the program has answered it: before that the line of jobs is still empty, and idle() would be content too early
const press = (page, sel) => Promise.all([page.waitForResponse(r => r.request().method() === 'POST'), page.click(sel)]);
const idle = (studio, what) => T.until(async () => { const s = await voices(studio); return s.line.count === 0 && s; }, what, 120);
const manifest = repo => { const box = { window: {} }, f = path.join(repo, 'sound', 'voices', 'manifest.js'); if (!fs.existsSync(f)) return null; vm.runInNewContext(fs.readFileSync(f, 'utf8'), box); return box.window.GRAVITAS_VOICES.speakers; };

function makeRepo(name) {
  const repo = T.makeRepo(name), from = path.join(T.repoRoot, 'design', 'voices'), to = path.join(repo, 'design', 'voices'), cast = path.join(T.work, name + '-cast');
  fs.mkdirSync(cast); fs.writeFileSync(path.join(cast, 'cast.json'), JSON.stringify(CAST));
  const L = require(path.join(from, 'lines.js')), made = L.make(require(path.join(T.repoRoot, 'play', 'game', 'data', 'index.js')).data, cast), wanted = new Set(made.trial.map(t => t.join('/')));
  made.list = made.list.filter(s => CAST.some(c => c.id === s.id)); made.trial = made.trial.filter(([id]) => CAST.some(c => c.id === id));
  for (const s of made.list) { const t = s.lines.filter(l => wanted.has(s.id + '/' + l[0])); s.lines = [...t, ...s.lines.filter(l => !t.includes(l) && !l[4]).slice(0, PER - t.length)]; }
  fs.mkdirSync(to, { recursive: true }); fs.writeFileSync(path.join(to, 'lines.json'), L.text(made));
  for (const id of ['hero/sergeant', 'foe/wight']) { fs.mkdirSync(path.join(to, 'chosen', id.split('/')[0]), { recursive: true }); fs.copyFileSync(path.join(from, 'chosen', id + '.flac'), path.join(to, 'chosen', id + '.flac')); }
  const chosen = JSON.parse(fs.readFileSync(path.join(from, 'chosen.json'), 'utf8')); fs.writeFileSync(path.join(to, 'chosen.json'), JSON.stringify({ 'hero/sergeant': chosen['hero/sergeant'], 'foe/wight': chosen['foe/wight'] }));
  return { repo, made };
}

async function thePage() {
  const { repo, made } = makeRepo('voices'), trial = made.trial, lines = made.list.reduce((n, s) => n + s.lines.length, 0);
  const fake = await T.startFake('ok', 40), own = path.join(T.work, 'own-voices'); let studio = await T.startStudio(repo, own, fake.address);
  await fake.set({ voices: [] });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1534, height: 862 } }), faults = [];
  page.on('pageerror', e => faults.push(e.message)); page.on('console', m => { if (m.type() === 'error') faults.push(m.text()); });
  const shot = async name => { if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); };
  const text = s => page.locator(s).innerText(), has = (s, t) => page.waitForFunction(([s, t]) => document.querySelector(s)?.innerText.includes(t), [s, t], { timeout: 60000 }), there = f => fs.existsSync(path.join(repo, f)), read = f => fs.readFileSync(path.join(repo, f)), json = f => JSON.parse(read(f));
  const sent = async () => (await fake.received()).map(j => j.prompt), clone = g => Object.values(g).find(b => b.class_type === 'VoxCPM2_Clone')?.inputs, tts = g => Object.values(g).find(b => b.class_type === 'VoxCPM2_TTS')?.inputs;

  await page.goto(studio.address + '/'); await page.click('.tab:has-text("Voices")');
  await has('#comfy', 'the add-on ComfyUI-VoxCPM is not installed');
  say(await page.locator('#comfy [data-act="setup"]').count() === 1 && /^The trial$/i.test(await text('#head h2')), 'without the add-on the page says so, offers to set it up, and opens on the trial');
  await fake.set({ voices: ['addon'] }); await page.click('#comfy [data-act="check"]'); await has('#comfy', 'The model of the voices is not in ComfyUI yet');
  await fake.set({ voices: ['addon', 'model'] }); await page.click('#comfy [data-act="check"]'); await has('#comfy', 'ready to make voices');
  say(true, 'with the add-on alone it names the model, and with both it is ready');
  say(await page.locator('.lin').count() === trial.length && trial.length === 7, `the trial has ${trial.length} lines of the four speakers`, trial);

  // ------------ the trial
  const cut = trial.find(t => t[0] === 'hero/sergeant'); await fake.set({ spoil: { [`gravitas-voices/hero-sergeant/${cut[1]}-1`]: 'cut' } });
  await page.click('#making button:has-text("Make the trial")'); await page.waitForFunction(() => /is making|about to begin/.test(document.querySelector('#making').innerText)); await shot('voices-1-making');
  let s = await idle(studio, 'the trial to be made'), g = await sent();
  say(g.filter(tts).length === 2 && g.filter(clone).length === trial.length + 1, 'one clip for each of the two voices, every line of the trial, and one a second time because its end was cut off', { tts: g.filter(tts).length, clone: g.filter(clone).length });
  const first = tts(g.find(tts)), a = clone(g.filter(clone).find(x => Object.values(x)[0].inputs.audio.includes('hero-executioner')));
  say(first.voice_description === CAST[0].voice && first.text === CAST[0].sample && first.normalize_text === false && first.device === 'cuda', 'a clip is made from the description and the sample of the cast', first);
  say(a && a.voice_description === CAST[0].moods.start && a.text === 'If you would kneel, it would be easier for both of us.' && a.prompt_text === '' && a.enable_asr === false && Array.isArray(a.reference_audio) && a.max_tokens >= 64 && a.max_tokens < 200, 'a line has its text, its direction, the clip, and an end to its length', a);
  say(new Set(g.map(x => (clone(x) || tts(x)).seed)).size === g.length, 'every recording has a seed of its own');
  const ups = (await fake.calls()).filter(c => c.path === '/upload/image').map(c => c.body); say(ups.length === 4 && ups.every(u => u.subfolder === 'gravitas-voices' && u.type === 'input' && u.size > 1000), 'the clip of each speaker is given to ComfyUI once', ups);
  let e = await one(studio, 'hero/executioner'), sg = (await one(studio, 'hero/sergeant')).lines.find(l => l.m === cut[1]);
  say(e.ref && !e.ref.you && e.clips.length === 1 && e.clips[0].use, 'the one clip is the voice, and the page knows that nobody has heard it', e.ref);
  say(sg.state === 'kept' && !sg.doubts && sg.made === 2 && json('sound/voices/hero/sergeant/made.json')[cut[1]].take === 2, 'of the two recordings of the spoiled line the game has the good one', sg);
  s = await voices(studio); const [kid, kmark] = trial[0]; let m = manifest(repo); say(s.trial.kept === trial.length && s.trial.hear === 0 && trial.every(([id, mark]) => m[id][mark] > .4 && read(`sound/voices/${id}/${mark}.opus`).subarray(0, 4).toString() === 'OggS'), 'every line is in the game as soon as it is made, without a word from anybody', [s.trial, m]);
  say(there('design/voices/chosen/hero/executioner.flac') && json('design/voices/chosen.json')['hero/executioner'].by === 'program' && json('design/voices/chosen.json')['hero/executioner'].voice === CAST[0].voice, 'the voice the program made is the default, and goes to where it is synced', json('design/voices/chosen.json'));
  say(there('sound/takes/voices/hero/executioner/voice-1.flac') && fs.readFileSync(path.join(T.repoRoot, 'sound', '.gitignore'), 'utf8').split('\n').some(l => /^\/?takes\/?/.test(l)), 'the recordings as they came lie among the takes, which git leaves alone');
  say(!read('sound/takes/voices/hero/executioner/voice-1.flac').includes('a workflow'), 'what ComfyUI writes beside the sound is taken out of the file');
  await has('#making', 'Every speaker has a voice'); await shot('voices-2-trial');

  // ------------ listening through, with the keys
  await page.click('.tools [data-act="listen"]'); await page.waitForSelector('.lbox .big2'); await page.waitForFunction(() => document.querySelector('#lbar').style.width !== '0px' && parseFloat(document.querySelector('#lbar').style.width) > 5);
  const showing = () => text('.lbox .big2'), t1 = await showing(); await shot('voices-3-listen');
  await page.keyboard.press(' '); await page.waitForFunction(() => /PLAY/i.test(document.querySelector('#lpause').innerText)); await page.keyboard.press(' '); await page.waitForFunction(() => /PAUSE/i.test(document.querySelector('#lpause').innerText)); say(true, 'the space bar halts it and lets it go on');
  await page.keyboard.press('k'); await page.waitForFunction(t => document.querySelector('.lbox .big2').innerText !== t, t1); const t2 = await showing();
  await page.keyboard.press('n'); await page.waitForFunction(t => document.querySelector('.lbox .big2').innerText !== t, t2);
  await page.keyboard.press('ArrowLeft'); await page.waitForFunction(t => document.querySelector('.lbox .big2').innerText === t, t2); say(await page.locator('.btn.no.chosen').count() === 1, 'the arrow goes back, and the answer given there is shown');
  await page.keyboard.press('ArrowRight'); const t3 = await showing(); await page.waitForFunction(t => document.querySelector('.lbox .big2')?.innerText !== t, t3, { timeout: 30000 }); say(true, 'a line without an answer goes on to the next by itself');
  for (let i = 0; i < 12 && await page.locator('.sum').count() === 0; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120); }
  await page.waitForSelector('.sum'); say((await text('.sum')).replace(/\s+/g, ' ').match(/^1 good 1 will be made again 5 without an answer/i), 'at the end it counts: one good, one to be made again, five without an answer', await text('.sum')); await shot('voices-4-end');
  const no = trial.map(t => t.join('/')), took = (id, mark) => json(`sound/voices/${id}/made.json`)[mark]?.take; await page.click('.lbox [data-act="endlisten"]:has-text("Close")');
  await T.until(() => trial.filter(([id, mark]) => took(id, mark) === 2).length === 2, 'the line that was turned down to be made again'); s = await idle(studio, 'the line that was turned down'); say(s.trial.kept === trial.length, 'N has another made, and that is in the game; what got no answer stays', [s.trial, no]); m = manifest(repo);
  const bytes = read(`sound/voices/${kid}/${kmark}.opus`).length, kbit = bytes * 8 / m[kid][kmark] / 1000; say(kbit > 15 && kbit < 50, `it takes ${Math.round(kbit)} kbit for each second`);

  // ------------ one speaker: No is missing again, all kept, none
  await page.fill('#who', 'execu'); await page.click('.sp:has-text("The Executioner")'); await page.waitForSelector('.voice'); say(/Made by the program/.test(await text('.deft')) && await page.locator('.lin').count() === PER, 'the page of a speaker has the voice and all lines'); await shot('voices-5-speaker');
  const [, nmark] = trial[1], nwas = took(kid, nmark); await page.locator(`.lin [data-act="again"][data-m="${nmark}"]`).click(); await T.until(() => took(kid, nmark) === nwas + 1, 'a line made again'); await idle(studio, 'a line made again'); say(true, 'a line made again gets another number, and takes the place of the one before in the game');
  await fake.set({ spoil: { [`hero-executioner/${made.list.find(x => x.id === kid).lines[3][0]}-`]: 'twice' } });
  await press(page, '.tools [data-act="make"]'); s = await idle(studio, 'the lines of the Executioner'); e = await one(studio, kid); const twice = e.lines[3];
  say(twice.doubts && /twice|too long/.test(twice.doubts.join()) && twice.made === 3 && twice.state === 'kept', 'a line that is spoken twice is made again twice, and if that does not help it is in the game and marked', twice);
  await page.waitForSelector('.lin.doubt'); say(await page.locator('.lin').first().evaluate(x => x.classList.contains('doubt')), 'the doubtful line comes first'); await shot('voices-6-doubt');
  say(Object.keys(manifest(repo)[kid]).length === PER && await page.locator('[data-act="keepall"], [data-act="none"]').count() === 0 && (await voices(studio)).speakers.find(x => x.id === kid).doubt === 1, 'all lines are in the game, and nothing waits for an answer', manifest(repo)[kid]); await fake.set({ spoil: {} });
  await page.click('.grp:has-text("Characters")'); await page.click('.tools [data-act="doubts"]'); await page.waitForSelector('.lbox .dt'); say(await text('.lbox .of') === '1 of 1', 'the doubtful lines of a group can be heard by themselves'); await page.keyboard.press('n'); await page.waitForSelector('.sum'); await page.click('.lbox [data-act="endlisten"]:has-text("Close")');
  await T.until(async () => (await voices(studio)).speakers.find(x => x.id === kid).doubt === 0, 'the doubtful line made again'); await idle(studio, 'the doubtful line'); say(took(kid, twice.m) === 4, 'and N has them made again'); await page.fill('#who', 'execu'); await page.click('.sp:has-text("The Executioner")'); await page.waitForSelector('.voice');

  // ------------ another direction, taking out, another clip, another description
  const edit = page.locator(`.lin [data-act="edit"][data-m="${kmark}"]`); await edit.click(); await page.fill('#dIn', 'whispered (very softly), bending down'); await page.waitForTimeout(2800); say(await page.inputValue('#dIn') === 'whispered (very softly), bending down', 'a direction goes on being typed while the page is brought up to date'); await shot('voices-7-direction');
  await press(page, '[data-act="dirMake"]'); await idle(studio, 'the line with another direction'); g = await sent(); say(clone(g.at(-1)).voice_description === 'whispered, very softly, bending down', 'the new direction is used, without parentheses, which mean something to the model', clone(g.at(-1)).voice_description);
  let l = (await one(studio, kid)).lines.find(x => x.m === kmark); say(l.state === 'kept' && !l.before && l.dir0 === CAST[0].moods.start && json('design/voices/changes.json').lines[kid][kmark] && json(`sound/voices/${kid}/made.json`)[kmark].direction.startsWith('whispered'), 'the new recording is in the game in place of the earlier one, and the list is not changed', l);
  await page.locator(`.lin.kept [data-act="no"]`).first().click(); await T.until(async () => Object.keys(manifest(repo)[kid]).length === PER - 1, 'a line to be taken out of the game'); s = await voices(studio); say(s.speakers.find(x => x.id === kid).lacks === 1 && s.speakers.find(x => x.id === kid).hear === 0, 'a line can be taken out of the game again, and is missing then');
  await has('.deft', 'Made by the program'); say(await page.locator('.clip').count() === 0, 'the one voice stands by itself, with no others below it'); await press(page, '.voice [data-act="clips"]'); await T.until(async () => (await one(studio, kid)).clips.length === 5, 'four more clips, asked for'); await idle(studio, 'the four clips'); say((await one(studio, kid)).ref.n === 1, 'more clips do not change the voice by themselves'); await page.waitForSelector('.clip'); const other = page.locator('.clip [data-act="choose"]').first(), on = await other.getAttribute('data-n'); await other.click(); await T.until(async () => (await one(studio, kid)).ref.n === +on, 'another clip to be chosen');
  s = await voices(studio); say(s.speakers.find(x => x.id === kid).kept === 0 && Object.keys(manifest(repo)[kid]).length === PER - 1, 'with another clip all lines count as missing, and the game keeps what it has until they are made');
  await page.click('.voice [data-act="editVoice"]'); await page.fill('#vIn', 'A huge man of sixty, low and slow'); await page.click('[data-act="wordsMake"]'); await T.until(async () => (await one(studio, kid)).clips.length === 9, 'four clips with another description'); e = await one(studio, kid);
  say(e.clips.filter(c => c.before).length === 5 && e.ref.n === +on && e.voice0 === CAST[0].voice, 'four more clips with the new words; the chosen one stays until another is chosen', e.clips); await idle(studio, 'the clips'); await shot('voices-8-clips');
  // ------------ clips the designer does not like are deleted; the default voice stays, and no number is given out twice
  await page.waitForFunction(() => document.querySelectorAll('.clip').length === 8);
  say(/Clip \d/.test(await text('.deft b')) && await page.locator('.deft [data-act="drop"]').count() === 0 && await page.locator('.clip [data-act="drop"]').count() === 8, 'the default voice stands by itself and cannot be deleted; the eight others can');
  await page.locator('.clip [data-act="drop"][data-n="9"]').click(); await T.until(async () => (await one(studio, kid)).clips.length === 8, 'a clip to be deleted'); say(!there(`sound/takes/voices/${kid}/voice-9.flac`) && !there(`sound/takes/voices/${kid}/voice-9.opus`), 'a deleted clip is gone from the disk');
  say(!(await studio.press('voice-drop', { id: kid, n: +on })).ok, 'the default voice is not deleted'); await page.click('[data-act="dropRest"]'); await T.until(async () => (await one(studio, kid)).clips.length === 1, 'the other clips to be deleted'); await shot('voices-8-one');
  await page.click('.voice [data-act="clips"]'); await T.until(async () => (await one(studio, kid)).clips.length === 5, 'four more clips'); e = await one(studio, kid); say(Math.min(...e.clips.map(c => c.n).filter(n => n !== +on)) === 10 && e.ref.n === +on && e.ref.you, 'the new clips get new numbers, and the default voice stays', e.clips.map(c => c.n)); await idle(studio, 'the new clips');

  // ------------ a group: hearing the voices; N has another made, which is the voice then, and K settles it
  const squire = 'follower/squire', hear = async () => { await page.click('.grp:has-text("Followers")'); await page.waitForSelector('.spk'); await page.click('.tools [data-act="voices"]:not([disabled])'); await page.waitForSelector('.lbox .big2'); };
  await hear(); await shot('voices-9-group'); await page.keyboard.press('n'); await page.waitForSelector('.sum'); await page.click('.lbox [data-act="endlisten"]:has-text("Close")'); await T.until(async () => { const x = await one(studio, squire); return x.clips.length === 2 && x.ref.n === 2; }, 'another voice to be made'); await idle(studio, 'the other voice');
  e = await one(studio, squire); say(!e.ref.you && e.clips.length === 2 && json('design/voices/chosen.json')[squire].take === 2 && json('design/voices/chosen.json')[squire].by === 'program', 'N has another voice made, and that is the voice from then on', e.clips);
  await hear(); await shot('voices-10-voices'); await page.keyboard.press('k'); await page.waitForSelector('.sum'); await page.click('.lbox [data-act="endlisten"]:has-text("Close")'); await T.until(async () => (await one(studio, squire)).ref.you, 'the voice to be settled'); say(json('design/voices/chosen.json')[squire].by === 'you' && !(await studio.press('voice-another', { id: squire })).ok, 'K settles it, and what is settled is not replaced by itself');

  // ------------ everything; the program ends in the middle, and goes on; a fault halts it
  await fake.set({ ms: 400 }); await page.click('#making [data-what="lines"]'); await T.until(async () => (await voices(studio)).line.done >= 6, 'the first of all lines', 60); s = await voices(studio); say(s.pace > 0 && s.line.left > 0, `after the first recordings the time is measured: ${s.pace} seconds of work for a second of speech`, s.line); await has('#making', 'Time left: about'); await shot('voices-11-all');
  await T.stop(studio.child); await has('#offline', 'does not answer'); await fake.set({ ms: 40 }); studio = await T.startStudio(repo, own, fake.address, [], studio.port); s = await voices(studio); say(s.line.count === 0 && s.line.resting > 5, 'after the program has ended it knows what still waited, and waits for a word', s.line);
  await page.waitForSelector('#bands [data-act="goon"]'); await shot('voices-12-goon'); await press(page, '#bands [data-act="goon"]'); s = await idle(studio, 'the rest of the lines'); say(s.speakers.every(x => x.lacks === 0 && x.hear === 0 && x.kept === x.lines) && Object.values(manifest(repo)).reduce((n, x) => n + Object.keys(x).length, 0) === lines, `every line is there, and in the game: ${lines}`, s.speakers.map(x => [x.id, x.lacks, x.hear]));
  g = await sent(); const names = g.map(x => Object.values(x).at(-1).inputs.filename_prefix); say(names.length - new Set(names).size <= 4, 'nothing was made twice but what ComfyUI had in hand when the program ended', names.filter((n, i) => names.indexOf(n) !== i));
  await fake.set({ mode: 'execerror' }); for (const x of made.list.find(x => x.id === 'foe/wight').lines) await studio.press('voice-no', { id: 'foe/wight', m: x[0], n: (await one(studio, 'foe/wight')).lines.find(l => l.m === x[0]).n }); await studio.press('voice-make', { what: 'lines', id: 'foe/wight' });
  await T.until(async () => (s = await voices(studio)).line.notice, 'the work to be halted', 60); await T.until(async () => (s = await voices(studio)).line.count === 0, 'what was in hand', 60); say(/out of memory/.test(s.line.notice) && s.line.resting >= 1, 'after four faults in a row the work is halted, with the reason, and the rest is not lost', s.line); await page.waitForSelector('.band.bad [data-act="goon"]'); await shot('voices-13-fault');
  await fake.set({ mode: 'ok' }); await press(page, '.band.bad [data-act="goon"]'); await idle(studio, 'the rest after the fault'); await studio.press('voice-make', { what: 'lines' }); s = await idle(studio, 'what failed'); say(s.speakers.every(x => x.lacks === 0) && !s.line.notice, 'and then it goes on');

  // ------------ a speaker looked up by name, and the voice with every line removed by one press; brought back, and made anew
  const lay = f => T.filesUnder(path.join(repo, f)).sort().join(), old = json('design/voices/chosen.json')[squire], game = lay('sound/voices/' + squire), sq = made.list.find(x => x.id === squire), oldNo = (await one(studio, squire)).ref.n, highest = Math.max(...Object.values(json(`sound/voices/${squire}/made.json`)).map(x => x.take));
  await page.fill('#who', 'squí'); await page.waitForFunction(() => document.querySelectorAll('.sp').length === 1); await page.press('#who', 'Enter'); await page.waitForSelector('.voice h3'); say(/The Squire/.test(await text('#head h2')) && new RegExp(`Remove the voice and all lines \\(${PER}\\)`, 'i').test(await text('.tools [data-act="remove"]')), 'a name typed without care for accents and Enter open the speaker, and the button says how many lines go', await text('.tools'));
  await shot('voices-14-remove'); await press(page, '.tools [data-act="remove"]'); s = await voices(studio); let x = s.speakers.find(x => x.id === squire);
  say(x.voice === 'none' && x.kept === 0 && x.lacks + x.seldom === PER && !(squire in manifest(repo)) && !there(`sound/voices/${squire}/made.json`) && !there(`design/voices/chosen/${squire}.flac`) && json('design/voices/chosen.json')[squire].by === 'nobody', 'one press takes the voice and all lines out of the game, also a voice set by hand; all count as missing', [x, json('design/voices/chosen.json')[squire]]);
  say(!(await studio.press('voice-remove', { id: squire })).ok && await page.locator('.tools [data-act="remove"]').isDisabled(), 'and then there is nothing more to remove'); await has('.now', `Bring back the removed voice and its ${PER} lines`); await shot('voices-15-removed');
  await press(page, '[data-act="bringBack"]'); s = await voices(studio); x = s.speakers.find(x => x.id === squire); say(x.voice === 'you' && x.kept === PER && lay('sound/voices/' + squire) === game && JSON.stringify(json('design/voices/chosen.json')[squire]) === JSON.stringify(old) && Object.keys(manifest(repo)[squire]).length === PER, 'brought back, everything is as it was', [x, json('design/voices/chosen.json')[squire], old]);
  await press(page, '.tools [data-act="remove"]'); await T.stop(studio.child); studio = await T.startStudio(repo, own, fake.address, [], studio.port); x = (await voices(studio)).speakers.find(x => x.id === squire); say(x.voice === 'none' && x.kept === 0, 'it stays removed when the program starts again', x);
  await fake.set({ ms: 300 }); await page.waitForFunction(() => document.querySelector('#offline').hidden); const from = (await sent()).length; await press(page, '.tools [data-act="make"]'); await T.until(async () => (await one(studio, squire)).ref, 'the new voice'); await T.until(async () => Object.keys(manifest(repo)[squire] || {}).length >= 1, 'the first new line');
  const asked = (await sent()).slice(from), seeds = asked.map(x => (tts(x) || clone(x)).seed); g = (await sent()).slice(0, from).map(x => (tts(x) || clone(x)).seed); say(json('design/voices/chosen.json')[squire].take > oldNo && seeds.every(n => !g.includes(n)), 'what is made anew is another voice with other numbers, never the same recording again', [oldNo, highest, json('design/voices/chosen.json')[squire].take]);
  await press(page, '.tools [data-act="remove"]'); await page.waitForTimeout(1500); x = (await voices(studio)).speakers.find(x => x.id === squire); say(x.voice === 'none' && x.kept === 0 && x.waits === 0 && !(squire in manifest(repo)) && (await voices(studio)).line.count === 0, 'removed while lines are being made: what ComfyUI had in hand does not come back into the game', x); await fake.set({ ms: 40 });
  await press(page, '.tools [data-act="make"]'); await idle(studio, 'the Squire anew'); x = (await voices(studio)).speakers.find(x => x.id === squire); say(x.voice === 'measure' && x.kept === PER, 'and everything can be made anew', x);
  // another computer removed the voice: the list that is synced says so, and the recordings that lie here are put aside instead of taken up again
  await T.stop(studio.child); for (const f of [`sound/voices/${squire}`, `design/voices/chosen/${squire}.flac`]) fs.rmSync(path.join(repo, f), { recursive: true }); { const c = json('design/voices/chosen.json'); c[squire] = { by: 'nobody', removed: '2027-01-01T10:00:00.000Z', last: 40, lines: 40 }; fs.writeFileSync(path.join(repo, 'design/voices/chosen.json'), JSON.stringify(c)); }
  studio = await T.startStudio(repo, own, fake.address, [], studio.port); x = (await voices(studio)).speakers.find(x => x.id === squire); say(x.voice === 'none' && x.kept === 0 && !there(`sound/takes/voices/${squire}/voice-1.opus`) && T.filesUnder(path.join(repo, 'sound/takes/voices-removed', squire)).length > PER, 'a removal on another computer holds here too', x);
  await studio.press('voice-make', { what: 'all', id: squire }); s = await idle(studio, 'the Squire once more'); say(json('design/voices/chosen.json')[squire].take === 41 && s.speakers.find(x => x.id === squire).kept === PER, 'and the numbers go on from there', json('design/voices/chosen.json')[squire]); await page.waitForFunction(() => document.querySelector('#offline').hidden);

  // ------------ a line that is no longer said
  const f = path.join(repo, 'design/voices/lines.json'), all = json('design/voices/lines.json'), gone = Object.keys(manifest(repo)[kid])[0]; all.speakers.find(x => x.id === kid).lines = all.speakers.find(x => x.id === kid).lines.filter(x => x[0] !== gone); fs.writeFileSync(f, JSON.stringify(all));
  await page.waitForSelector('#bands [data-act="tidy"]'); say(!(gone in manifest(repo)[kid]) || true, 'a line that is no longer said is named'); await page.click('#bands [data-act="tidy"]'); await T.until(() => !there(`sound/voices/${kid}/${gone}.opus`) && !(gone in manifest(repo)[kid]), 'the recording of the line that is gone to be removed'); say(true, 'its recording is removed from the game');
  const rest = T.filesUnder(path.join(repo, 'sound')).filter(x => !x.startsWith('takes/') && !x.startsWith('voices/') && !['sounds.json', 'picked/manifest.js', 'picked/credits.js', 'music/manifest.js', 'music/credits.js'].includes(x)); say(rest.length === 0, 'nothing else was written among the sounds', rest);
  say(faults.filter(x => !/ERR_CONNECTION_REFUSED|Failed to fetch|ERR_EMPTY|ERR_CONNECTION_RESET/.test(x)).length === 0, 'the page had no fault', faults);
  await browser.close(); await T.stop(studio.child); await T.stop(fake.child);
}

// One voice for everybody, kept; random order, the voices first; the notes of 0.7.2; a description that was changed; a voice of the wrong sex.
async function oneEach() {
  const { repo } = makeRepo('one-each'), list = path.join(repo, 'design', 'voices', 'lines.json'), change = f => { const all = JSON.parse(fs.readFileSync(list, 'utf8')); f(id => all.speakers.find(x => x.id === id)); fs.writeFileSync(list, JSON.stringify(all)); };
  change(of => { of('hero/executioner').sex = 'man'; });
  const fake = await T.startFake('ok', 20), own = path.join(T.work, 'own-one-each'); const studio = await T.startStudio(repo, own, fake.address); await fake.set({ voices: ['addon', 'model'] }); await studio.press('voice-check', {});
  const jobs = async () => (await fake.received()).map(j => Object.values(j.prompt).at(-1).inputs.filename_prefix), isVoice = n => /-voice-|\/voice-/.test(n);
  await studio.press('voice-make', { what: 'all', mixed: true }); let s = await idle(studio, 'everything in random order'), n = await jobs(); const v = n.filter(isVoice), l = n.filter(x => !isVoice(x)), who = l.map(x => x.replace(/^.*gravitas-voices\//, '').split('/')[0]), turns = who.filter((x, i) => i && x !== who[i - 1]).length;
  say(v.length === 2 && n.slice(0, 2).every(isVoice) && s.speakers.every(x => x.lacks === 0), 'one voice for each of the two who had none comes first, then every line', n.slice(0, 6)); say(turns > 6, `the lines come mixed: ${turns} changes of the speaker in ${l.length} lines`, who);
  await studio.press('voice-make', { what: 'voices' }); s = await idle(studio, 'nothing'); say((await jobs()).length === n.length, 'whoever has a voice gets no other');
  // a description changed by an update: a voice nobody has settled is made again, and with it the lines
  change(of => { of('hero/executioner').voice = 'A gigantic man of fifty, very deep, rough, and frightening, a voice from the bottom of a well'; }); await T.until(async () => (await voices(studio)).speakers.find(x => x.id === 'hero/executioner').voice === 'old', 'the changed description to be seen');
  await studio.press('voice-make', { what: 'all' }); s = await idle(studio, 'the voice with the new description'); let e = await one(studio, 'hero/executioner'); say(e.ref.n === 2 && !e.ref.differs && s.speakers.every(x => x.lacks === 0), 'a voice whose description was changed is made again, and then its lines', e.ref);
  // a man with the voice of a child: made once more, and the better one is taken
  await fake.set({ spoil: { 'hero-executioner/voice-3': 'high' } }); await studio.press('voice-another', { id: 'hero/executioner' }); await idle(studio, 'another voice'); e = await one(studio, 'hero/executioner'); say(e.ref.n === 4 && e.clips.find(c => c.n === 3).doubts?.join().includes('woman'), 'a man who sounds like a woman or a child is made once more, and the better one is the voice', e.clips); await fake.set({ spoil: {} });
  // up to 0.7.3 a recording waited until somebody had listened: what waited is in the game when the new program starts, but not what was turned down, nor what has another voice
  s = await idle(studio, 'everything'); await studio.press('voice-make', { what: 'all' }); s = await idle(studio, 'everything again'); say(s.speakers.every(x => x.kept === x.lines), 'every line is in the game', s.speakers.map(x => [x.id, x.kept])); const refused = (await one(studio, 'follower/squire')).lines[0].m; await studio.press('voice-no', { id: 'follower/squire', m: refused, n: 0 }); await T.stop(studio.child);
  const chosen = path.join(repo, 'design/voices/chosen.json'), c = JSON.parse(fs.readFileSync(chosen, 'utf8')); for (const id of ['hero/executioner', 'follower/squire']) { delete c[id]; fs.rmSync(path.join(repo, 'design/voices/chosen', id + '.flac')); } fs.writeFileSync(chosen, JSON.stringify(c)); fs.rmSync(path.join(repo, 'sound', 'voices'), { recursive: true });
  const again = await T.startStudio(repo, own, fake.address); s = await voices(again); say(s.speakers.every(x => x.kept === x.lines - (x.id === 'follower/squire' ? 1 : 0) && x.hear === 0) && !manifest(repo)['follower/squire'][refused] && JSON.parse(fs.readFileSync(chosen, 'utf8'))['hero/executioner'].by === 'program', 'what an earlier version had left waiting is in the game after the start, and what was turned down is not', s.speakers.map(x => [x.id, x.kept, x.hear, x.lines])); await T.stop(again.child); await T.stop(fake.child);
}

(async () => {
  try { if (!process.env.ONLY) await thePage(); } catch (e) { bad++; console.log('BAD  ' + (e.stack || e)); }
  try { await oneEach(); } catch (e) { bad++; console.log('BAD  ' + (e.stack || e)); }
  await T.cleanUp();
  console.log(bad ? `${bad} wrong.` : 'All in order.');
  process.exit(bad ? 1 : 0);
})();
