// Voice lines and the decision when an enemy would leave, in a real browser:  node play/game/voices.test.js <packed folder>   (made by pack.js)
// 1. Against every enemy at three levels and in two window sizes, played through by chance, the box of a voice line lies across nothing but
//    the speaker's own picture, and takes no clicks.  2. The decision opens by itself, cannot be closed or passed over, and each answer ends the fight.
// 3. The switch in the menu turns the lines off and on.
'use strict';
const path = require('path'); const { chromium } = require('playwright');
async function press(p, re) { for (const x of await p.$$('button')) if (re.test((await x.innerText()).trim())) { await x.click(); return true; } return false; }
let bad = 0; const say = (ok, what, more) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', what, more == null ? '' : more); };
(async () => { const page = 'file://' + path.resolve(process.argv[2] || __dirname, 'index.html'); const b = await chromium.launch(); const errs = [];
  // ---- 1. where the box lies ----
  const part = process.argv[3], done = async () => { say(!errs.length, 'no errors in the browser', errs[0]); await b.close(); console.log(bad ? bad + ' bad' : 'all good'); process.exit(bad ? 1 : 0); };   // a part: 1600, 1366, or decide; without one all three
  for (const [w, h] of [[1600, 900], [1366, 768]]) { if (part && part !== String(w)) continue; const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(e.message));
    await p.goto(page + '?fast=1'); await p.waitForTimeout(500); const ids = (await p.evaluate(() => Object.keys(Fight.FOES))); const over = []; let boxes = 0, caps = 0, above = 0, quiet = 0; const feet = [];
    for (const id of ids) for (const lvl of [0, 4, 8]) { const r = await p.evaluate(async ([id, lvl]) => { const heroes = Object.keys(Run.D.heroes), S = Run.newRun(7 + lvl, heroes[(id.length + lvl) % heroes.length]); S.me.body = S.me.max = 60 + lvl * 20;
        const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(el); Fight.begin(S, id, lvl, { chase: true });
        const v = FightView.mount(el, S, { art: () => null, fast: true, you: { name: 'x', fig: null }, place: null, terms: null, onEnd() {} }); await new Promise(r => setTimeout(r, 60));
        const out = { seen: 0, caps: 0, quiet: !(S.fight.voice && S.fight.voice.now), hit: [] };
        // the box as it stands now, against every part of the screen that shows something, but the speaker's own picture and a sheet the box lies above
        const look = when => { const box = el.querySelector('.gv-voice'); if (!box) return; const a = box.getBoundingClientRect(), who = box.classList.contains('me') ? 'me' : 'foe', top = box.parentNode.classList.contains('top'); out.seen++; if (box.classList.contains('foot')) { out.caps++; (out.feet = out.feet || []).push(who + ' ' + when); } if (box.classList.contains('above')) out.above = (out.above || 0) + 1;
          if (getComputedStyle(box).pointerEvents !== 'none') out.hit.push(when + ': takes clicks'); if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) out.hit.push(when + ': leaves the window');
          for (const x of el.querySelectorAll(top ? '.gv-over .kit-sheet' : '.gv-main *')) { if ((!top && x.children.length) || x.closest('.gv-fig-' + who)) continue; const c = x.getBoundingClientRect(), cs = getComputedStyle(x); if (c.width < 2 || c.height < 2 || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
            if (c.left < a.right - 1 && c.right > a.left + 1 && c.top < a.bottom - 1 && c.bottom > a.top + 1) out.hit.push(when + ': ' + (x.closest('[class]') || x).className + ' "' + (x.textContent || '').trim().slice(0, 24) + '"'); } };
        look('start'); let n = 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
        // one level is played through by chance; the screen is drawn again, and the box looked at, whenever another line stands
        const line = () => { const now = S.fight.voice && S.fight.voice.now; return now ? now.who + now.text : ''; }; let last = line();
        for (let i = 0; lvl === 4 && i < 80 && !S.fight.done; i++) { const F = S.fight; if (Fight.flees(S)) Fight.letGo(S); else if (F.ask) Fight.choose(S, F.hand.slice(0, F.ask.n).map(c => c.uid)); else { const can = F.hand.filter(c => !Fight.refusal(S, c)); if (can.length && r() < .6) Fight.play(S, can[Math.floor(r() * can.length)].uid); else Fight.endRound(S); }
          const now = line(); if (now && now !== last) { v.render(); await new Promise(r => setTimeout(r, 0)); look('round ' + S.fight.round + (S.fight.done ? ', ' + S.fight.done : Fight.flees(S) ? ', the decision' : '')); } last = now; }
        v.destroy(); el.remove(); return out; }, [id, lvl]);
      boxes += r.seen; caps += r.caps; above += r.above || 0; if (r.feet) feet.push(`${id} at level ${lvl}: ${r.feet.join(', ')}`); if (r.quiet) quiet++; if (r.hit.length) over.push(`${id} at level ${lvl}: ${r.hit.slice(0, 3).join(', ')}`); }
    say(!over.length && !caps, `${w}x${h}: a voice line lies across nothing, no picture either, and takes no clicks`, `${boxes} times a line stood (${above} above the enemy's picture, ${caps} across a picture's foot), ${quiet} fights begin in silence` + (feet.length ? '\n     across a foot: ' + feet.slice(0, 8).join('; ') : '') + (over.length ? '\n     ' + over.slice(0, 12).join('\n     ') : ''));
    await p.close(); }
  if (part && part !== 'decide') return done();
  // ---- 2. the decision, and 3. the switch ----
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => errs.push(e.message));
  const start = async (doom) => { await p.goto(page); await p.waitForTimeout(500); if (await press(p, /^TAKE THE ROAD$/i)) await p.waitForTimeout(250); await press(p, /^THE SELLSWORD/i); await p.waitForTimeout(250); await press(p, /TAKE THE ROAD/i); await p.waitForFunction(() => GAME.state && GAME.state.me, null, { timeout: 30000 }); await p.waitForTimeout(700);
    await p.evaluate(n => { const S = GAME.state; S.modal = null; S.queue = []; S.me.body = S.me.max = 200; Fight.begin(S, 'tollmen', 2, { chase: true }); const F = S.fight; if (n) { F.foe.body = F.foe.breakAt + 1; F.doom.push({ at: F.round, n, on: 'foe' }); } GAME.state = S; }, doom); await p.waitForTimeout(1500); await p.waitForFunction(() => { const c = GAME.state.fight && GAME.state.fight.hand[0]; return c && document.querySelector('[data-uid="' + c.uid + '"]') && !(GAME.fight && GAME.fight.busy); }, null, { timeout: 30000 }).catch(() => {}); };
  const st = () => p.evaluate(() => { const S = GAME.state, F = S.fight; return { done: F && F.done, round: F && F.round, flee: !!(F && Fight.flees(S)), played: F && F.turn.played, sheet: !!document.querySelector('.gv-over .fleep'), voice: !!document.querySelector('.gv-voice'), now: F && F.voice && F.voice.now && F.voice.now.why, chased: F && F.chased }; });
  await start(0); let s = await st(); say(s.voice && s.now === 'start', 'a line stands when the fight begins', s.now);
  const uid = await p.evaluate(() => GAME.state.fight.hand[0].uid), bx = await (await p.$('[data-uid="' + uid + '"]')).boundingBox(); await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height * .6); await p.waitForFunction(() => GAME.state.fight.turn.played === 1 && !document.querySelector('.gv-voice'), null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(300);
  s = await st(); say(s.played === 1 && !s.voice, 'the first card is played at once, and the line goes with the action', `played ${s.played}`);
  // The decision opens when the round has been played out, which takes longer on a busy machine: wait for the sheet, not for a time.
  await start(4); await p.keyboard.press('Space'); await p.waitForTimeout(400); await p.keyboard.press('Space'); await p.waitForSelector('.gv-over .fleep', { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(300); s = await st(); const r0 = s.round;
  say(s.flee && s.sheet && !s.done, 'the enemy would leave: the decision opens by itself', JSON.stringify(s)); say(s.voice && s.now === 'breaks', 'the enemy has its word over the decision', s.now);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Space'); await p.waitForTimeout(600); await p.keyboard.press('1'); await p.waitForTimeout(600); s = await st();
  say(s.flee && s.sheet && s.round === r0 && !s.done, 'Esc, Space and a number key do not pass over the decision', JSON.stringify(s));
  const txt = await p.evaluate(() => document.querySelector('.gv-over .fleep').textContent); say(/\d+%/.test(txt) && /ransom of \d+ coin/.test(txt), 'the sheet names the chance and the ransom as numbers', (txt.match(/\d+%/) || [])[0]);
  await p.click('[data-do="letgo"]'); await p.waitForTimeout(700); s = await st(); say(s.done === 'broke' && !s.chased, 'let the enemy go: the fight ends as before', s.done);
  await start(4); await p.keyboard.press('Space'); await p.waitForTimeout(400); await p.keyboard.press('Space'); await p.waitForTimeout(2500); await p.click('[data-do="chase"]'); await p.waitForTimeout(700); s = await st();
  say(s.chased && s.done === (s.chased.won ? 'slain' : 'broke'), 'go after the enemy: the chance decides, and the fight ends', JSON.stringify(s.chased));
  const end = await p.evaluate(() => (document.querySelector('.gv-over .kit-sheet') || {}).textContent || ''); say(/You went after the enemy/.test(end), 'the end sheet says which way it went', end.slice(0, 90).replace(/\s+/g, ' '));
  // the switch, through the menu of the game: off, a fight begins without a box; on again, the line that stands is shown
  await p.goto(page); await p.waitForTimeout(500); if (await press(p, /^TAKE THE ROAD$/i)) await p.waitForTimeout(250); await press(p, /^THE SELLSWORD/i); await p.waitForTimeout(250); await press(p, /TAKE THE ROAD/i); await p.waitForTimeout(900); await press(p, /^MENU/i); await p.waitForTimeout(400);
  const label = () => p.evaluate(() => (document.querySelector('[data-do="voices"]') || {}).textContent || ''); const l0 = await label(); await p.click('[data-do="voices"]'); await p.waitForTimeout(300); const l1 = await label();
  say(/shown/i.test(l0) && /off/i.test(l1), 'the menu has the switch, and it says how it stands', `${l0.trim()} -> ${l1.trim()}`); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.evaluate(() => { const S = GAME.state; S.modal = null; S.queue = []; Fight.begin(S, 'tollmen', 2, { chase: true }); GAME.state = S; }); await p.waitForTimeout(1500); s = await st();
  say(!s.voice && s.now === 'start', 'lines turned off: the rules still choose a line, the screen shows none', s.now);
  await p.evaluate(() => { FightView.voices.set(true); GAME.fight.render(); }); await p.waitForSelector('.gv-voice', { state: 'attached', timeout: 8000 }).catch(() => {}); s = await st(); say(s.voice, 'turned on again: the standing line is shown');
  await done(); })();
