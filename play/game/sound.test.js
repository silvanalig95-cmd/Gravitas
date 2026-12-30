// What the game lets you hear, in a real browser: a list of sounds is put before the page (test tones, no files of the designer), a run is
// played, and the page says what it played. Without a list there is no button and no sound, and the game is the same.
//   node sound.test.js             SHOT=<file> keeps a picture of the levels
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.resolve(__dirname, '..', '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
let bad = 0; const say = (ok, what, more = '') => { console.log((ok ? 'ok   ' : 'BAD  ') + what + (ok ? '' : ' ' + JSON.stringify(more))); if (!ok) bad++; };
const ALL = JSON.parse(fs.readFileSync(path.join(root, 'sound', 'sounds.json'), 'utf8')).sounds, AWAY = JSON.parse(fs.readFileSync(path.join(root, 'sound', 'sounds.json'), 'utf8')).aside || [];
// a tone with .3 s of silence before it, as loud as asked: what the player has to cut off and to level
const wav = (secs, amp, hz) => { const rate = 22050, n = Math.round(secs * rate), b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = Math.round(.3 * rate); i < n; i++) b.writeInt16LE(Math.round(Math.sin(i / rate * hz * 6.283) * amp * 32000), 44 + i * 2); return b; };
const SHORT = wav(1, .2, 220), LONG = wav(6, .5, 110);
// a server for each part, with the list of sounds it is to have
const serve = (list, asked) => http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/sound/picked/manifest.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end('window.GRAVITAS_SOUNDS = ' + JSON.stringify({ v: 2, sounds: list || {} }) + ';'); }
  if (u.startsWith('/sound/picked/')) { const file = path.basename(u).replace(/\.\w+$/, ''), id = file.replace(/__\d+$/, ''); asked.push(file); if (id === 'hammer') { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': 'audio/wav' }); return r.end(/^(amb|mus)-/.test(id) ? LONG : SHORT); }
  const f = path.join(root, u); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
const entry = (ids, n = 1) => Object.fromEntries(ids.map(id => [id, { group: 'x', files: Array.from({ length: n }, (_, i) => ({ file: `${id}__${i + 1}.${/^(amb|mus)-/.test(id) ? 'opus' : 'flac'}`, size: 1, take: i + 1 })) }]));

(async () => { const servers = [], b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  const page = async (l, q = '') => { const asked = [], server = serve(l, asked); servers.push(server); await new Promise(d => server.listen(0, '127.0.0.1', d)); const at = `http://127.0.0.1:${server.address().port}/play/game/index.html`, p = await b.newPage({ viewport: { width: 1534, height: 862 }, deviceScaleFactor: process.env.SHOT ? 2 : 1 }), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(at + q); await p.waitForFunction(() => window.GAME); await p.waitForTimeout(400); return { p, errs, asked, at }; };
  const state = p => p.evaluate(() => GameSound.state), played = async p => Object.keys((await state(p)).played), until = async (f, ms = 8000) => { const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) return null; await new Promise(d => setTimeout(d, 80)); } };
  try {
    const parts = {
      async none() { const { p, errs, asked, at } = await page(null); await p.mouse.click(700, 840); say(await p.locator('#snd').count() === 0 && (await state(p)).on === false && !asked.length, 'no sound picked: no button, nothing asked for'); say(!errs.length, 'and no fault', errs); await p.close(); },
      async all() { const { p, errs, asked, at } = await page(entry(ALL.map(s => s.id))), sheet = () => p.evaluate(() => (GAME.state.modal || {}).kind || null);
        say((await state(p)).on === false && !asked.length, 'before the first click nothing plays');
        await p.mouse.click(20, 850); say(await until(async () => (await state(p)).mus === 'mus-title'), 'the title has its music after the first click', await state(p));
        // a run on the map
        await p.evaluate(() => { const S = Run.newRun(5, 'sergeant'); GAME.state = S; }); const s1 = await until(async () => { const s = await state(p); return s.amb && s.mus === 'mus-map' && s; }); say(!!s1 && /^amb-/.test(s1.amb), 'on the road: the land is heard, and the music of the road', await state(p));
        const near = await p.evaluate(() => { const S = GAME.state, w = Run.ways(S)[0]; GAME.travel ? GAME.travel(w.to != null ? w.to : w.site) : Run.travel(S, w.to != null ? w.to : w.site); GAME.state = S; return S.map.at; });
        say(await until(async () => (await played(p)).includes('steps') || (await played(p)).includes('ferry')), 'a road walked is heard', [near, await played(p)]);
        // coin, gear, a card upgraded: known from the difference, whatever gave it
        await p.evaluate(() => { const S = GAME.state; S.me.coin += 7; S.me.deck[0].up = true; GAME.state = S; }); say(await until(async () => { const l = await played(p); return l.includes('coin-in') && l.includes('upgrade'); }), 'coin and an upgraded card are heard', await played(p));
        // the levels
        await p.click('#snd'); await p.waitForSelector('#sndp:not([hidden])'); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
        const over = await p.evaluate(() => { const a = document.getElementById('snd').getBoundingClientRect(), f = document.getElementById('full').getBoundingClientRect(); return !document.getElementById('full').hidden && a.right > f.left; }); say(!over, 'the button stands beside the one for the full screen');
        await p.locator('#sndp input').nth(2).fill('0'); say(await until(async () => (await state(p)).mus === null), 'music at nothing: the music ends');
        await p.click('#sndp button'); await p.evaluate(() => { GAME.state.me.coin += 1; }); say(await p.evaluate(() => JSON.parse(localStorage.getItem('gravitas.sound')).off === true && GameSound.play('bell') === false), 'turned off: nothing plays, and it is remembered');
        say(!errs.length, 'no fault', errs); await p.close(); },
      async fight() { const { p, errs, asked, at } = await page(entry(ALL.map(s => s.id)), '?try=ratcatcher&hero=sergeant'); const foes = await p.evaluate(() => Object.keys(Fight.FOES).slice(0, 1)); if (!(await p.locator('.gv').count())) await p.goto(at + '?try=' + foes[0] + '&hero=sergeant'); await p.waitForSelector('.gv .slot', { timeout: 15000 }); await p.mouse.click(20, 850); await p.waitForTimeout(500);
        say(await until(async () => (await state(p)).mus === 'mus-fight'), 'a fight has its own music', await state(p));
        const kinds = await p.evaluate(async () => { const wait = ms => new Promise(d => setTimeout(d, ms)); for (let r = 0; r < 4 && GAME.state && GAME.state.fight && !GAME.state.fight.done; r++) { for (let i = 0; i < 3; i++) { const n = document.querySelector('.slot .playable'); if (!n) break; n.click(); await wait(750); } const e = [...document.querySelectorAll('button')].find(x => /END THE ROUND/i.test(x.textContent)); if (e) e.click(); await wait(2600); } return Object.keys(GameSound.state.played); });
        say(!kinds.includes('card-play') && (kinds.includes('sword') || kinds.includes('hammer') || kinds.includes('spear')) && kinds.includes('guard-up'), 'blows and Guard are heard, and the playing of a card is not', kinds); say(kinds.some(k => k === 'guard-holds' || k === 'guard-breaks' || k === 'struck'), 'and what a blow comes to', kinds); say(!errs.length, 'no fault', errs); await p.close(); },
      async few() { const { p, errs, asked, at } = await page(entry(['sword', 'hammer', 'guard-up', 'mus-fight', 'amb-heath'])); await p.mouse.click(20, 850); await p.waitForTimeout(200);
        const f = await p.evaluate(() => ['axe', 'dagger', 'stone', 'mus-lord', 'amb-forest', 'fire', 'you-die'].map(GameSound.find)); say(JSON.stringify(f) === JSON.stringify(['sword', 'sword', 'hammer', 'mus-fight', 'amb-heath', null, null]), 'a sound without a take gives way to its next of kin, or to silence', f);
        await p.evaluate(() => { GameSound.play('stone'); GameSound.play('fire'); GameSound.play('sword'); }); await p.waitForTimeout(500); say(asked.includes('hammer__1') && asked.includes('sword__1') && !asked.includes('fire__1') && !errs.length, 'a file that is gone is silence, not a fault', [asked, errs]);
        // what goes on goes on without a gap, begins where the sound begins, and is as loud as its kind should be, whatever the file was
        await p.evaluate(() => { window.LOG = []; const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (at, from, len) { LOG.push([this.buffer.duration, at, from, len]); return start.apply(this, arguments); }; });
        await p.evaluate(() => { GAME.state = Run.newRun(5, 'sergeant'); }); const log = await until(async () => { const l = (await p.evaluate(() => LOG)).filter(x => x[0] > 5); return l.length >= 3 && l; }, 20000);
        say(!!log && log.every((x, i) => !i || (x[1] < log[i - 1][1] + log[i - 1][3] && x[1] > log[i - 1][1] + log[i - 1][3] - 2)) && Math.abs(log[0][2] - .3) < .03, 'ambience goes round without a gap, and the silence at the head of a take is cut off', log);
        const lv = await p.evaluate(async () => { const f = async (id, amp) => { const c = new OfflineAudioContext(1, 1, 22050), n = 44100, b = c.createBuffer(1, n, 22050), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.sin(i / 22050 * 440 * 6.283) * amp; return amp * GameSound.measure(b, id).gain; }; return [await f('sfx', .1), await f('sfx', .8), await f('amb', .1), await f('amb', .9)]; });
        say(Math.abs(lv[0] - lv[1]) < .01 && Math.abs(lv[2] - lv[3]) < .005 && lv[2] < lv[0] / 4, 'a quiet take and a loud one come out alike, and ambience stays far under an effect', lv);
        // every stroke of the fight has a sound in the list
        const miss = await p.evaluate(ids => { const has = new Set(ids), out = new Set(); for (const k in Fight.CARDS) { const s = FightFx.styleOf(Object.assign({ id: k }, Fight.CARDS[k])), id = GameSound.STROKE[s] || s; if (!has.has(id)) out.add(s); } return [...out]; }, ALL.map(s => s.id)); say(!miss.length, 'every kind of blow has a sound of its own in the list', miss); await p.close(); } };
    // several takes of a sound: by turns, all of them before one comes again, never the same twice in a row; and ambience goes on with its next take
    parts.turns = async () => { const { p, errs, asked } = await page(entry(['sword', 'bell', 'amb-heath', 'mus-fight'], 3)); await p.mouse.click(20, 850); await p.waitForTimeout(200);
      const t = await p.evaluate(() => Array.from({ length: 300 }, () => GameSound.turn('sword').take)), rounds = Array.from({ length: 100 }, (_, i) => new Set(t.slice(i * 3, i * 3 + 3)).size);
      say(t.every((x, i) => !i || x !== t[i - 1]) && rounds.every(n => n === 3) && new Set(rounds.map((_, i) => t.slice(i * 3, i * 3 + 3).join())).size === 6, 'takes of a sound are heard by turns, in every order, and never one twice in a row', t.slice(0, 24));
      await p.evaluate(() => { GAME.state = Run.newRun(5, 'sergeant'); }); const heard = []; await until(async () => { const f = (await state(p)).files.amb; if (f && f !== heard[heard.length - 1]) heard.push(f); return heard.length >= 4; }, 25000);
      say(heard.length >= 4 && new Set(heard.slice(0, 3)).size === 3, 'when a take of the ambience ends, the next one goes on', heard); say(!errs.length, 'no fault', errs); await p.close(); };
    // the ear: a deep blow and a bright one come out alike to it, so the deep one is given more strength
    parts.deep = async () => { const { p } = await page(entry(['sword'])); const g = await p.evaluate(() => { const c = new OfflineAudioContext(1, 1, 44100), f = hz => { const n = 44100, b = c.createBuffer(1, n, 44100), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.sin(i / 44100 * hz * 6.283) * .1; return 20 * Math.log10(GameSound.measure(b, 'sfx').gain); }; return [f(50) - f(1000), f(4000) - f(1000)]; });
      say(g[0] > 2.5 && g[0] < 7 && g[1] < -2.5 && g[1] > -4.5, 'a deep sound is given more strength than a bright one, as the ear needs it', g); await p.close(); };
    // effects only, as it is now: ambience and music are set aside, and the committed list names none of them
    parts.effects = async () => { const { p, errs, asked } = await page(entry(ALL.filter(s => !AWAY.includes(s.group)).map(s => s.id))); await p.mouse.click(20, 850); await p.evaluate(() => { GAME.state = Run.newRun(5, 'sergeant'); });
      await p.click('#snd'); await p.waitForSelector('#sndp:not([hidden])'); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT.replace(/(\.\w+)$/, '-effects$1') });
      const rows = await p.locator('#sndp label').allInnerTexts(); say(rows.length === 1 && rows[0].trim() === 'Volume', 'effects only: the panel has one level', rows);
      await p.evaluate(() => { GAME.state.me.coin += 7; GAME.state = GAME.state; }); say(await until(async () => (await played(p)).includes('coin-in')), 'the effects are heard', await played(p)); await p.waitForTimeout(400);
      const s = await state(p); say(!s.amb && !s.mus && !s.want.amb && !s.want.mus && !asked.some(f => /^(amb|mus)-/.test(f)) && !errs.length, 'and no ambience and no music', [s.want, asked, errs]); await p.close(); };
    { const box = {}; new Function('window', fs.readFileSync(path.join(root, 'sound', 'picked', 'manifest.js'), 'utf8'))(box); const told = Object.entries(box.GRAVITAS_SOUNDS.sounds);
      say(told.every(([id, e]) => ALL.some(s => s.id === id && !AWAY.includes(s.group)) && e.files.every(f => fs.statSync(path.join(root, 'sound', 'picked', f.file)).size === f.size)), 'the committed list names only sounds that are in use, with their files', told.map(x => x[0])); }
    await Promise.all(Object.values(parts).map(f => f()));
  } catch (e) { say(false, 'the test ran to its end', e.stack.slice(0, 600)); }
  await b.close(); servers.forEach(x => x.close()); console.log(bad ? bad + ' bad' : 'all good'); process.exit(bad ? 1 : 0); })();
