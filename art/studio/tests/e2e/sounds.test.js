// The page of the sounds in a real browser: listening, switching off, the loudness, a file of one's own, replacing, removing, silence on purpose, the music and where it is played, what was
// marked in the game, what earlier versions generated, and what the game is told. ComfyUI is not there at all: this page does not need it. The sounds are short tones made here.
//   node sounds.test.js [part]     STUDIO_EXE names the program (see lib.js); SHOTS=<folder> keeps pictures of the page
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { chromium } = require('playwright');
const T = require('./lib.js');
let bad = 0;
const say = (ok, what, more = '') => { console.log((ok ? 'ok   ' : 'BAD  ') + what + (ok ? '' : ' ' + (typeof more === 'string' ? more : JSON.stringify(more)))); if (!ok) bad++; };
const NOWHERE = 'http://127.0.0.1:1';

// A tone as a WAV file, 16 bits, with silence before and after it. Lying in the repository under the name .flac or .opus it is still a WAV: the browser looks at what is in a file.
function wav(seconds, { hz = 440, height = .3, silence = 0, rate = 24000, channels = 1 } = {}) {
  const n = Math.round((seconds + 2 * silence) * rate), b = Buffer.alloc(44 + n * 2 * channels);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2 * channels, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(channels, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2 * channels, 28); b.writeUInt16LE(2 * channels, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2 * channels, 40);
  for (let i = 0; i < n; i++) { const t = i / rate - silence, v = t < 0 || t > seconds ? 0 : height * Math.sin(2 * Math.PI * hz * t); for (let c = 0; c < channels; c++) b.writeInt16LE(Math.round(v * 32767 * (c ? .6 : 1)), 44 + (i * channels + c) * 2); }
  return b;
}
const told = (repo, file, name) => { const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(repo, 'sound', file), 'utf8'), box); return JSON.parse(JSON.stringify(box.window[name])); };
const manifest = repo => told(repo, 'picked/manifest.js', 'GRAVITAS_SOUNDS').sounds, music = repo => told(repo, 'music/manifest.js', 'GRAVITAS_MUSIC').pieces;

// A repository with recordings of a few sounds, two pieces of music if asked for, and nothing else.
function withSounds(name, pieces) {
  const repo = T.makeRepo(name), put = (f, x) => { f = path.join(repo, 'sound', f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof x === 'string' || Buffer.isBuffer(x) ? x : JSON.stringify(x, null, 2) + '\n'); };
  const rec = (take, name, by, licence, seconds) => ({ way: 'recorded', name, prompt: 'Made of: ' + name, by, licence, seconds, made: '2026-12-31T00:00:00Z', take });
  put('picks.json', { sword: [rec(101, 'Clang one', 'Ann', 'CC0 1.0', .5), rec(102, 'Clang two', 'Ben, Cy', 'CC BY 3.0, CC0 1.0', .6), rec(103, 'Clang three', 'Cy', 'Public domain', .4)], axe: [rec(101, 'A long chop', 'Dee', 'CC0 1.0', 1.9)], bell: [rec(101, 'Bell', '', '', 1.9)], 'amb-heath': [rec(101, 'Wind in dry grass', 'Eve', 'CC BY 4.0', 6), rec(102, 'Crows', 'Fay', 'CC0 1.0', 5)] });
  put('picked/sword__101.flac', wav(.5)); put('picked/sword__102.flac', wav(.6, { hz: 500 })); put('picked/sword__103.flac', wav(.4, { hz: 600 })); put('picked/axe__101.flac', wav(1.9)); put('picked/bell__101.flac', wav(1.9, { hz: 700 }));
  put('picked/amb-heath__101.opus', wav(6, { hz: 200, height: .05 })); put('picked/amb-heath__102.opus', wav(5, { hz: 220, height: .05 }));
  if (pieces) {
    put('music/dark-woods.opus', wav(8, { hz: 300 })); put('music/last-light.opus', wav(7, { hz: 350 }));
    put('music/music.json', { version: 1, pieces: [['dark-woods', 'Dark woods', 'G. H.', 8, ['road', 'death']], ['last-light', 'Last light', 'I. J.', 7, []]].map(([id, title, by, seconds, moods]) => ({ id, file: id + '.opus', title, by, licence: 'CC BY 4.0', licence_url: 'https://creativecommons.org/licenses/by/4.0/', page: 'https://example.org/' + id, credit: `“${title}” by ${by}`, seconds, moods })) });
  }
  return { repo, put, there: f => fs.existsSync(path.join(repo, 'sound', f)), json: f => JSON.parse(fs.readFileSync(path.join(repo, 'sound', f), 'utf8')) };
}
async function open(browser, studio, size = { width: 1534, height: 862 }) {
  const page = await browser.newPage({ viewport: size }), faults = [];
  page.setDefaultTimeout(15000);
  page.on('pageerror', e => faults.push(e.message)); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') faults.push(m.text()); }); page.on('dialog', d => { faults.push('a window of the browser: ' + d.message()); d.dismiss(); });
  await page.goto(studio.address + '/'); await page.click('.tab:has-text("Sounds")'); await page.waitForSelector('.snd'); await page.waitForFunction(() => G);
  page.rec = (key, more = '') => page.locator(`.rec[data-key="${key}"]${more ? ' ' + more : ''}`); page.act = (key, act) => page.rec(key, `[data-act="${act}"]`); page.group = id => page.click(`.grp[data-id="${id}"]`); page.faults = faults;
  page.shot = async name => { if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); };
  return page;
}
const state = studio => T.getJson(studio.address + '/api/sounds'), launch = () => chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const now = page => page.evaluate(() => now && { key: now.key, playing: now.playing, at: place(), gain: now.g.gain.value / now.base });

async function theSounds() {
  const { repo, put, there, json } = withSounds('sounds'), studio = await T.startStudio(repo, path.join(T.work, 'own-sounds'), NOWHERE), browser = await launch(), page = await open(browser, studio), words = s => page.locator(s).first().innerText();
  const mine = path.join(T.work, 'My_own clang.wav'), long = path.join(T.work, 'long.wav'), text = path.join(T.work, 'notes.wav'); fs.writeFileSync(mine, wav(.7, { silence: .4, channels: 2 })); fs.writeFileSync(long, wav(3)); fs.writeFileSync(text, 'no sound at all');
  const choose = async (button, file) => { const [f] = await Promise.all([page.waitForEvent('filechooser'), page.click(button)]); await f.setFiles(file); };

  // what is there
  const sum = await words('#sum');
  say(sum.includes('7 recordings of 87 sounds, no music yet. None is switched off.') && /No sound yet: A spear thrusts, .+, and 71 more\.$/.test(sum), 'the head says how many there are, and which sounds have none', sum);
  say(await page.locator('.snd').count() === 87 && await page.locator('#rows .rec').count() === 7 && (await words('.empty')).startsWith('There is no music yet'), 'all sounds stand on the page, and a line says that there is no music yet');
  say(!/ComfyUI|prompt|seed|model/i.test(await words('body')), 'nothing on the page speaks of ComfyUI');
  await page.group('fight');
  say((await words('.snd[data-id="spear"] .nothing')) === 'No recording yet. The game plays A sword cuts instead.' && (await words('.snd[data-id="water"] .nothing')) === 'No recording yet. Nothing is heard here.', 'a sound with nothing says what the game plays instead, as the game’s own file has it');
  say((await words('.snd[data-id="sword"] .wh')).startsWith('Hits with a sword'), 'and each says where it is heard');
  say(await page.rec('sword__102', '.li a').count() === 2 && (await page.rec('sword__102', '.li a').first().getAttribute('href')).includes('/by/3.0'), 'the licences are links');
  say(await page.rec('axe__101', '.le.warn').count() === 1 && await page.rec('sword__101', '.le.warn').count() === 0, 'an effect that is too long shows its length in the colour of a warning');
  await page.group('road'); say(await page.rec('bell__101', '.le.warn').count() === 0 && (await page.rec('bell__101', '.un').innerText()) === 'origin not noted', 'a bell may be longer; and an origin nobody noted is said to be so');

  // listening: one at a time
  await page.group('ambience'); await page.act('amb-heath__101', 'play').click(); await page.waitForFunction(() => now?.playing && place() > .4);
  say(await page.rec('amb-heath__101', '.play.on').count() === 1 && parseFloat(await page.rec('amb-heath__101', '.pos i').evaluate(e => e.style.width)) > 3, 'a recording plays, with a line that shows how far');
  await page.act('amb-heath__102', 'play').click(); await page.waitForFunction(() => now?.key === 'amb-heath__102' && now.playing);
  say(await page.locator('.play.on').count() === 1, 'another one takes its place'); await page.act('amb-heath__102', 'play').click();
  const held = (await now(page)).at; await page.waitForTimeout(300); say((await now(page)).at === held && !(await now(page)).playing, 'a long one pauses');
  const line = await page.act('amb-heath__101', 'seek').boundingBox(); await page.mouse.click(line.x + line.width / 2, line.y + 5); await page.waitForFunction(() => now?.key === 'amb-heath__101' && now.playing); say(Math.abs((await now(page)).at - 3) < .7, 'a click on the line goes to that place', await now(page));
  await page.keyboard.press('Escape'); say(await now(page) === null, 'Escape ends it');
  await page.group('fight'); await page.rec('sword__102', '.tt').hover(); await page.keyboard.press('Space'); await page.waitForFunction(() => now?.key === 'sword__102');
  await page.rec('sword__103', '.tt').hover(); await page.keyboard.press('Space'); await page.waitForFunction(() => now?.key === 'sword__103'); say(true, 'the space key plays the row under the pointer');
  await page.rec('sword__101').focus(); await page.keyboard.press('Space'); await page.waitForFunction(() => now?.key === 'sword__101'); say(await page.evaluate(() => scrollY) === 0, 'or the row the Tab key went to, and the page does not scroll');
  await page.evaluate(() => { window.order = []; const b = begin; begin = (m, key, ...x) => { order.push([key, x[3]?.most, x[3]?.rate]); return b(m, key, ...x); }; });
  await page.click('.snd[data-id="sword"] [data-act="turns"]'); await page.waitForFunction(() => order.length === 3 && !now && !turns);
  const order = await page.evaluate(() => order); say(new Set(order.map(o => o[0])).size === 3 && order.every(o => o[1] === 1 && Math.abs(o[2] - 1) < .05), 'as in the game: each once, by turns, each a little different', order);

  // on and off
  await page.act('sword__102', 'switch').click(); await T.until(() => manifest(repo).sword.files.length === 2, 'the game to be told');
  say(json('picks.json').sword[1].off === true && json('picks.json').sword[1].prompt === 'Made of: Clang two' && there('picked/sword__102.flac') && await page.rec('sword__102').evaluate(e => e.classList.contains('mute')), 'switched off: the file stays, the row is dimmed, the game does not play it');
  await page.group('off'); say(await page.locator('#rows .rec').count() === 1 && (await words('.more')) === '2 more recordings of this sound', 'and it stands under “Switched off”');
  await page.act('sword__102', 'switch').click(); await page.waitForSelector('.empty'); await T.until(() => !('off' in json('picks.json').sword[1]), 'the note to go'); say(manifest(repo).sword.files.length === 3, 'switched on again');

  // the loudness
  await page.group('ambience'); await page.act('amb-heath__101', 'play').click(); await page.waitForFunction(() => now?.playing);
  const box = await page.act('amb-heath__101', 'gain').boundingBox(); await page.mouse.move(box.x + box.width / 2, box.y + 10); await page.mouse.down(); await page.mouse.move(box.x + box.width / 4, box.y + 10, { steps: 6 }); await page.waitForTimeout(250);
  const under = await now(page), shown = await page.rec('amb-heath__101', '.vol output').innerText(); say(under.gain < .6 && under.gain > .4 && /^−[56](\.5)? dB$/.test(shown) && !('gain' in manifest(repo)['amb-heath'].files[0]), 'the slider is heard while it is drawn', [under, shown]);
  await page.mouse.up(); await T.until(() => manifest(repo)['amb-heath'].files[0].gain < -4, 'the loudness to be saved'); say(json('picks.json')['amb-heath'][0].gain === manifest(repo)['amb-heath'].files[0].gain, 'and saved when it is let go');
  await page.act('amb-heath__101', 'gain').dblclick(); await T.until(() => !('gain' in manifest(repo)['amb-heath'].files[0]), 'the loudness to be 0 again'); await page.waitForFunction(() => waits === 0); say((await page.rec('amb-heath__101', '.vol output').innerText()) === '0 dB' && await page.act('amb-heath__101', 'gain').inputValue() === '0', 'a double click sets it to 0');
  await page.act('amb-heath__101', 'gain').focus(); await page.keyboard.press('End'); await T.until(() => manifest(repo)['amb-heath'].files[0].gain === 6, 'the loudest'); await page.keyboard.press('Home'); await T.until(() => manifest(repo)['amb-heath'].files[0].gain === -12, 'the quietest'); say(true, 'from -12 to +6 dB, by the keys as well'); await page.keyboard.press('Escape');

  // silence on purpose
  await page.group('fight'); await page.click('.snd[data-id="spear"] [data-act="silent"]'); await T.until(() => manifest(repo).spear?.silent, 'the silence');
  say(JSON.stringify(manifest(repo).spear) === '{"group":"fight","files":[],"silent":true}' && json('settings.json').silent.join() === 'spear' && (await words('.snd[data-id="spear"] .nothing')).startsWith('Silent on purpose'), 'a sound stays silent on purpose');
  await page.click('.snd[data-id="spear"] [data-act="silent"]'); await T.until(() => !manifest(repo).spear, 'the silence to end'); say(true, 'and may be heard again');

  // a file of one's own
  await choose('.snd[data-id="water"] [data-act="put"]', mine); await page.waitForSelector('.put');
  say(/^a file for “/i.test(await words('.put h3')) && await page.inputValue('#pName') === 'My own clang' && await page.locator('.put .lo').count() === 0 && /repository is public/.test(await words('.put p')), 'the page asks what the file is, and says that the repository is public');
  await page.click('#tryit'); await page.waitForFunction(() => now?.key === 'form'); say(true, 'it can be heard before it is put in');
  await page.fill('#pBy', 'Me & <others>'); await page.waitForTimeout(3300); say(await page.inputValue('#pBy') === 'Me & <others>', 'what is being written stays while the page asks for news');
  await page.fill('#pLicence', 'CC0 1.0'); await page.fill('#pLink', 'https://example.org/clang'); await page.click('.put [data-act="send"]'); await T.until(() => manifest(repo).water, 'the file to be in the game');
  const r = json('picks.json').water[0]; say(r.way === 'own' && r.name === 'My own clang' && r.by === 'Me & <others>' && r.licence === 'CC0 1.0' && r.link === 'https://example.org/clang' && r.take >= 501 && r.take <= 999 && Math.abs(r.seconds - .7) < .08 && fs.readFileSync(path.join(repo, 'sound', 'picked', `water__${r.take}.opus`)).subarray(0, 4).toString() === 'OggS', 'it is in the game, without the silence around it', r);
  await page.waitForSelector(`.rec[data-key="water__${r.take}"]`); say(await page.locator('.put').count() === 0 && (await page.rec('water__' + r.take, '.by a').getAttribute('href')) === 'https://example.org/clang' && (await words('.toast')).includes('is in the game now'), 'and on the page');
  await page.act('water__' + r.take, 'play').click(); await page.waitForFunction(() => now?.key.startsWith('water__')); say(true, 'the browser plays what the program wrote');
  await choose('.snd[data-id="water"] [data-act="put"]', long); await page.waitForSelector('.put .lo'); say(/should end within 1\.2 seconds/.test(await words('.put .got')), 'one that is too long is said to be so'); await page.shot('sounds-put'); await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('.put'));
  await choose('.snd[data-id="water"] [data-act="put"]', text); await page.waitForFunction(() => /cannot be taken: this browser cannot read it/.test(document.querySelector('#toast').innerText)); say(await page.locator('.put').count() === 0, 'a file that is no sound is refused in words');
  // dropped, with nothing said about it
  const drop = (at, name, file) => page.evaluate(async ([at, name, b]) => { const d = new DataTransfer(); d.items.add(new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], name, { type: 'audio/wav' })); const e = document.querySelector(at); for (const t of ['dragover', 'drop']) e.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: d })); }, [at, name, fs.readFileSync(file).toString('base64')]);
  await drop('.snd[data-id="bolt"] .wh', 'bolt.wav', mine); await page.waitForSelector('.put'); await page.locator('#pName').press('Enter'); await T.until(() => manifest(repo).bolt, 'the dropped file'); const dropped = 'bolt__' + json('picks.json').bolt[0].take;
  say((await page.rec(dropped, '.un').innerText()) === 'origin not noted', 'a file can be dropped on a sound, and its origin may stay open'); await page.act(dropped, 'describe').click(); await page.fill('#pBy', 'Somebody'); await page.click('.put [data-act="saveform"]'); await T.until(() => json('picks.json').bolt[0].by === 'Somebody', 'the author'); await page.waitForFunction(() => waits === 0 && !document.querySelector('.put')); say(true, 'and be noted later');
  await drop('.top', 'x.wav', mine); say((await words('.toast')) === 'Drop the file on the sound it is for.', 'dropped beside the sounds it does nothing');
  // in place of another
  await choose('.rec[data-key="sword__101"] [data-act="replace"]', mine); await page.waitForSelector('.put'); say(/^instead of “clang one”$/i.test(await words('.put h3')), 'a file takes the place of a recording'); await page.click('.put [data-act="send"]'); await T.until(() => !there('picked/sword__101.flac'), 'the old one to leave');
  say(there('takes/removed/sword__101.flac') && json('takes/takes.json').sword__101.name === 'Clang one' && json('picks.json').sword.map(x => x.way).join() === 'recorded,recorded,own' && manifest(repo).sword.files.length === 3, 'and the old one lies among the removed ones');
  await page.group('own'); say(await page.locator('#rows .rec').count() === 3, '“Put in by you” shows them');
  // away with one
  await page.group('fight'); await page.act('sword__102', 'remove').click(); say(/moves to sound\/takes\/removed/.test(await words('.under')) && there('picked/sword__102.flac'), 'removing asks once, on the page'); await page.click('.under [data-act="no"]'); say(await page.locator('.under').count() === 0, 'and may be left');
  await page.act('sword__102', 'remove').click(); await page.click('.under [data-act="yesremove"]'); await T.until(() => !there('picked/sword__102.flac'), 'the recording to leave'); say(there('takes/removed/sword__102.flac') && json('picks.json').sword.length === 2, 'the file is moved, not erased');

  // the search
  const head = async () => (await words('#head h2')).toLowerCase();
  await page.fill('#find', 'crows'); say(await page.locator('#rows .rec').count() === 1 && await head() === 'found', 'the search finds a recording by its name, whatever stands on the left'); await page.fill('#find', 'arrive in a town'); say(await page.locator('.snd').count() === 1, 'and a sound by where it is heard'); await page.locator('#find').press('Escape'); say(await head() === 'fight', 'Escape goes back');
  // a sync brings something while the page is open
  put('picked/horn__101.flac', wav(.4)); const p = json('picks.json'); p.horn = [{ way: 'recorded', name: 'Horn', by: 'K', licence: 'CC0 1.0', seconds: .4, take: 101 }]; put('picks.json', p); await page.group('road'); await page.waitForSelector('.rec[data-key="horn__101"]'); say(manifest(repo).horn.files.length === 1, 'what a sync brings appears by itself');
  say(page.faults.length === 0, 'no fault on the page', page.faults);

  // the program is closed and started again; the game's file cannot be read
  await page.route('**/play/game/ui/sound.js', x => x.abort()); await page.group('fight'); await page.reload(); await page.waitForSelector('.rec'); await page.act('sword__103', 'play').click(); await page.waitForFunction(() => now?.key === 'sword__103'); say((await words('.snd[data-id="spear"] .nothing')).trim() === 'No recording yet.', 'without the game’s file the page still plays, and says nothing it does not know');
  await T.stop(studio.child); await page.waitForSelector('#offline:not([hidden])'); say(true, 'the page says when the program is closed');
  await browser.close();
}

async function theMusic() {
  const { repo, there, json } = withSounds('music', true), studio = await T.startStudio(repo, path.join(T.work, 'own-music'), NOWHERE), browser = await launch(), page = await open(browser, studio), words = s => page.locator(s).first().innerText();
  await page.group('music'); say(await page.locator('#rows .rec').count() === 2 && (await words('.counts')) === 'Tick where each piece may be played. 1 piece is ticked nowhere.' && music(repo).map(p => p.id).join() === 'dark-woods', 'the pieces, and which the game plays');
  say(JSON.stringify(music(repo)[0]) === '{"id":"dark-woods","file":"dark-woods.opus","title":"Dark woods","by":"G. H.","seconds":8,"moods":["road","death"]}', 'what the game is told of a piece', music(repo)[0]);
  const mood = (id, m) => page.locator(`.rec[data-key="music/${id}"] [data-act="mood"][data-m="${m}"]`);
  await mood('last-light', 'great').click(); await mood('last-light', 'title').click(); await T.until(() => music(repo).length === 2 && music(repo)[1].moods.length === 2, 'the places'); say(music(repo)[1].moods.join() === 'title,great' && json('music/music.json').pieces[1].page === 'https://example.org/last-light', 'a piece may be played in several places');
  await mood('last-light', 'death').focus(); await page.keyboard.press('Space'); await T.until(() => music(repo)[1].moods.length === 3, 'the key'); await page.waitForFunction(() => waits === 0); say(await page.evaluate(() => document.activeElement.dataset.m === 'death'), 'by the keys as well, and the focus stays where it is');
  await page.act('music/dark-woods', 'play').click(); await page.waitForFunction(() => now?.playing && place() > .3); const base = await page.evaluate(() => now.base); say(Math.abs(20 * Math.log10(base) + 5) < .1, 'a piece plays, as loud as in the game: its file, 5 dB below', base); await page.keyboard.press('Escape');
  await page.act('music/dark-woods', 'switch').click(); await T.until(() => music(repo).length === 1, 'the piece to be off'); await page.act('music/last-light', 'gain').focus(); await page.keyboard.press('ArrowRight'); await T.until(() => music(repo)[0].gain === .5, 'the loudness'); say(json('music/music.json').pieces[0].off === true, 'switched off, and another a little louder');
  const mine = path.join(T.work, 'Morning_tune.wav'); fs.writeFileSync(mine, wav(4, { channels: 2 })); const choose = async button => { const [f] = await Promise.all([page.waitForEvent('filechooser'), page.click(button)]); await f.setFiles(mine); await page.waitForSelector('.put'); };
  await choose('#head [data-act="put"]'); await page.fill('#pBy', 'Me'); await page.fill('#pLicence', 'CC BY 4.0'); await page.click('.put [data-act="send"]'); await T.until(() => json('music/music.json').pieces.length === 3, 'the piece to be in');
  const m = json('music/music.json').pieces[2]; say(m.id === 'morning-tune' && m.file === 'morning-tune.opus' && m.licence_url.includes('/by/4.0') && m.moods.length === 0 && m.way === 'own' && there('music/morning-tune.opus') && (await words('.toast')).includes('Tick where'), 'a piece of one’s own', m);
  await page.waitForFunction(() => !document.querySelector('.put')); await choose('.rec[data-key="music/last-light"] [data-act="replace"]'); await page.fill('#pName', 'Evening'); await page.click('.put [data-act="send"]'); await T.until(() => !there('music/last-light.opus'), 'the old piece to leave');
  say(json('music/music.json').pieces.map(p => p.id).join() === 'dark-woods,evening,morning-tune' && music(repo)[0].id === 'evening' && music(repo)[0].moods.join() === 'title,great,death' && there('takes/removed/last-light.opus'), 'one takes the place of another, and is played where that was');
  await page.act('music/dark-woods', 'remove').click(); await page.click('.under [data-act="yesremove"]'); await T.until(() => !there('music/dark-woods.opus'), 'the piece to leave'); say(there('takes/removed/dark-woods.opus') && json('takes/takes.json')['dark-woods'].title === 'Dark woods', 'a piece is moved, not erased');
  say(page.faults.length === 0, 'no fault on the page', page.faults); await browser.close(); await T.stop(studio.child);
}

// The marks: set from the page of the game, as the game's settings do it.
async function theMarks() {
  const { repo, there, json } = withSounds('marks', true), studio = await T.startStudio(repo, path.join(T.work, 'own-marks'), NOWHERE), browser = await launch(), game = await browser.newPage();
  await game.goto(studio.address + '/repo/play/game/index.html');
  const mark = body => game.evaluate(async b => { const r = await fetch('/api/sound/mark', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); return [r.status, await r.json()]; }, body), read = () => game.evaluate(async () => { const r = await fetch('/repo/sound/marks.json', { cache: 'no-store' }); return r.ok ? r.json() : r.status; });
  say(JSON.stringify(await read()) === '{}' && !there('marks.json'), 'before anything is marked there is no file, and the game is told of no marks');
  const [status, answer] = await mark({ key: 'amb-heath__101', mark: 'out', note: 'too loud' }); await mark({ key: 'amb-heath__102', mark: 'review' }); await mark({ key: 'music/dark-woods', mark: 'review', note: '<b>slow</b>' });
  const all = await read(); say(status === 200 && answer.ok && /flagged for removal/.test(answer.message) && all['amb-heath__101'].mark === 'out' && all['amb-heath__101'].note === 'too loud' && !isNaN(new Date(all['music/dark-woods'].at)), 'the game marks what is playing, and reads the marks');
  say((await mark({ key: 'amb-heath__999', mark: 'out' }))[0] === 400 && (await mark({ key: 'music/dark-woods', mark: 'x' }))[0] === 400 && (await mark({}))[0] === 400, 'nonsense is refused');
  const raw = (h, method = 'POST', body = '{"key":"sword__101","mark":"out"}') => fetch(studio.address + '/api/sound/mark', { method, headers: h, body: method === 'GET' ? undefined : body }).then(r => r.status);
  say(await raw({ 'Content-Type': 'application/json', Origin: 'https://example.org' }) === 403 && await raw({ 'Content-Type': 'text/plain' }) === 400 && await raw({}, 'GET') === 404 && !('sword__101' in await read()), 'another page cannot mark anything');
  const put = (h, q = 'to=water') => fetch(studio.address + '/api/sound/put?' + q, { method: 'POST', headers: h, body: Buffer.alloc(4000, 7) }).then(r => r.status); say(await put({ 'Content-Type': 'application/octet-stream', Origin: 'https://example.org' }) === 403 && await put({ 'Content-Type': 'text/plain' }) === 400 && await put({ 'Content-Type': 'application/octet-stream' }, 'to=../x') === 400, 'or put a file in');

  const page = await open(browser, studio), words = s => page.locator(s).first().innerText(); await page.group('marked'); say((await words('.grp[data-id="marked"] .gc')) === '3' && await page.locator('#rows .rec').count() === 3 && await page.locator('.under').count() === 3, 'the page shows what is marked');
  const first = await words('.under.red'); say(/^Flagged for removal: too loud \d{1,2} \w+ 20\d\d, \d\d:\d\d/.test(first.replace(/\s+/g, ' ')) && (await page.locator('.under').nth(2).innerText()).includes('<b>slow</b>'), 'with the note and the date', first); await page.shot('sounds-marked');
  await page.click('.under [data-act="unmark"][data-key="amb-heath__102"]'); await T.until(async () => !('amb-heath__102' in await read()), 'the mark to go'); say(manifest(repo)['amb-heath'].files.length === 2, 'a mark is taken away');
  await page.click('.under [data-act="markoff"][data-key="music/dark-woods"]'); await T.until(() => music(repo).length === 0, 'the piece to be off'); await T.until(async () => !('music/dark-woods' in await read()), 'its mark to go'); say(json('music/music.json').pieces[0].off, 'a marked piece is switched off');
  await page.click('.under [data-act="remove"]'); await page.click('.under [data-act="yesremove"]'); await T.until(() => there('takes/removed/amb-heath__101.opus'), 'the recording to leave'); say(JSON.stringify(await read()) === '{}', 'and one is removed, and its mark with it'); await page.waitForSelector('.empty:has-text("Nothing is marked")');
  say(page.faults.length === 0, 'no fault on the page', page.faults); await browser.close(); await T.stop(studio.child);
}

// A computer that had 0.7.0: takes nobody chose, removed ones, the older folder "incoming", a recording that was taken out, generated sounds that are still in the game, and the voices.
async function theFirstStart() {
  const { repo, put, there, json } = withSounds('upgrade'), old = n => Buffer.concat([Buffer.from('fLaC'), Buffer.alloc(n)]), at = f => path.join(repo, 'sound', f), own = path.join(T.work, 'own-upgrade');
  const recorded = json('picks.json').sword[0]; put('takes/takes.json', { sword__1: { way: 'a', prompt: 'a sword', seed: 5, model: 'sfx', take: 1 }, sword__2: { way: 'own-1', take: 2 }, sword__104: { ...recorded, take: 104, name: 'Taken out' }, 'mus-title__2': { way: 'a', take: 2 } });
  for (const f of ['takes/sword__1.flac', 'takes/sword__2.flac', 'takes/removed/axe__3.flac', 'takes/removed/axe__3-2.flac', 'takes/mus-title__2.opus', 'incoming/bell__2.flac']) put(f, old(400000)); put('takes/sword__104.flac', wav(.3)); put('words.json', { sword: { a: 'other words' } });
  put('takes/voices/hero/crone/voice-1.flac', old(1000)); put('takes/voices/hero/crone/takes.json', '{}\n'); put('picked/foe-dies__8.flac', old(500)); const p = json('picks.json'); p['foe-dies'] = [{ way: 'b', prompt: 'x', take: 8 }]; p['mus-title'] = [{ way: 'a', take: 1 }]; put('picks.json', p); put('picked/mus-title__1.opus', old(500));
  put('picked/manifest.js', '<<<<<<< HEAD\nwindow.GRAVITAS_SOUNDS = {"v":2,"sounds":{}};\n=======\nwindow.GRAVITAS_SOUNDS = {"v":2,"sounds":{"axe":{}}};\n>>>>>>> 1234\n'); fs.mkdirSync(own, { recursive: true });
  const voices = T.hashesUnder(at('takes/voices')), studio = await T.startStudio(repo, own, NOWHERE), browser = await launch(), page = await open(browser, studio), words = s => page.locator(s).first().innerText();
  const m = manifest(repo); say(!m['foe-dies'] && !m['mus-title'] && m.sword.files.length === 3 && !('foe-dies' in json('picks.json')) && !('mus-title' in json('picks.json')), 'the first start: what was generated is no longer in the game', [m, Object.keys(json('picks.json'))]);
  say(there('picked/sword__104.flac') && !there('takes/sword__104.flac') && json('picks.json').sword[3].off === true && json('picks.json').sword[3].name === 'Taken out', 'a recording that was taken out is back, switched off');
  const band = await words('#old'); say(/^On this computer there are still 8 sounds that earlier versions generated \(2 MB\)\. The game no longer uses them\./.test(band), 'a band says what is left', band);
  await page.click('[data-act="askold"]'); say(/Erase 8 generated sounds\? They cannot be brought back\./.test(await words('#old')) && there('takes/sword__1.flac'), 'and asks once'); await page.click('[data-act="clearold"]'); await page.waitForFunction(() => !document.querySelector('#old'));
  const left = T.filesUnder(at('')).filter(f => f.startsWith('takes/') || f.startsWith('incoming/') || f === 'words.json'); say(left.sort().join() === 'takes/voices/hero/crone/takes.json,takes/voices/hero/crone/voice-1.flac' && JSON.stringify(T.hashesUnder(at('takes/voices'))) === JSON.stringify(voices), 'they are gone; the voices were not touched', left);
  say((await state(studio)).old.count === 0 && page.faults.length === 0, 'and nothing else is said of them', page.faults); await browser.close(); await T.stop(studio.child);
  const before = T.hashesUnder(at('')), again = await T.startStudio(repo, own, NOWHERE); await state(again); say(JSON.stringify(T.hashesUnder(at(''))) === JSON.stringify(before), 'the next start changes no file'); await T.stop(again.child);
}

// Nothing lies over anything else, and nothing is cut off, on the large screen and on the laptop.
async function theLook() {
  const { repo } = withSounds('look', true), studio = await T.startStudio(repo, path.join(T.work, 'own-look'), NOWHERE), browser = await launch();
  await T.postJson(studio.address + '/api/sound/gain', { key: 'sword__101', gain: -11.5 }); await T.postJson(studio.address + '/api/sound/mark', { key: 'music/dark-woods', mark: 'out', note: 'a note' });
  for (const size of [{ width: 1917, height: 1078 }, { width: 1534, height: 862 }, { width: 1366, height: 768 }]) {
    const page = await open(browser, studio, size), wrong = [];
    for (const id of ['all', 'fight', 'road', 'ambience', 'music']) {
      await page.group(id); wrong.push(...await page.evaluate(id => {
        const out = [], cells = '.play, .tt, .by, .li, .un, .le, .places, .sw, .vol, .ac'; if (document.documentElement.scrollWidth > innerWidth) out.push('the page is wider than the window');
        for (const r of document.querySelectorAll('.rec')) { const l = [...r.querySelectorAll(cells)].map(e => [e.className, e.getBoundingClientRect(), e]), b = r.getBoundingClientRect(); for (let i = 0; i < l.length; i++) { const [n, x, e] = l[i]; if (i && x.left < l[i - 1][1].right - .5) out.push(`${n} lies over ${l[i - 1][0]}`); if (x.right > b.right || x.top < b.top || x.bottom > b.bottom) out.push(n + ' leaves the row'); if (/^(ac|vol|le|places)/.test(n) && [...e.children].some(c => { const q = c.getBoundingClientRect(); return q.left < x.left - .5 || q.right > x.right + .5; })) out.push(n + ' is cut off'); } }
        for (const kind of ['.snd .rec', '.music .rec']) for (const c of ['.tt', '.sw', '.vol', '.ac']) { const at = new Set([...document.querySelectorAll(kind + ' ' + c)].map(e => Math.round(e.getBoundingClientRect().left))); if (at.size > 1) out.push(`${c} is not one column: ${[...at]}`); } return out.map(o => id + ': ' + o); }, id));
    }
    say(wrong.length === 0, `${size.width}x${size.height}: the columns stand under each other, and nothing is cut off or covered`, [...new Set(wrong)].slice(0, 6)); await page.shot('sounds-' + size.width); await page.close();
  }
  await browser.close(); await T.stop(studio.child);
}

(async () => {
  for (const part of [theSounds, theMusic, theMarks, theFirstStart, theLook]) if (!process.argv[2] || part.name === process.argv[2]) {
    console.log('--- ' + part.name);
    try { await part(); } catch (e) { console.log('BAD  stopped: ' + e.stack); bad++; }
  }
  await T.cleanUp();
  console.log(bad ? `${bad} things are wrong` : 'All tests passed.'); process.exit(bad ? 1 : 0);
})();
