//   node play/game/input.test.js <packed folder>     (made by pack.js)
// Input while a card is flying: one click plays the next card, one Space ends the round, a drag can begin, a double click plays one card only,
// and a Space during the enemy's turn only skips it.
const { chromium } = require('playwright'); const path = require('path');
// A button is pressed where it stands on the screen, as a player does it: a screen that draws itself anew puts another button at the same place, and an element held on to would be gone.
// On a loaded machine the button may still be on its way in, so it is looked for until it is shown (3 s at most)
async function press(p, re) { for (let i = 0; i < 30; i++) { const at = await p.evaluate(([src, fl]) => { const re = new RegExp(src, fl), x = [...document.querySelectorAll('button')].find(b => b.offsetParent && re.test(b.innerText.trim())); if (!x) return null; const r = x.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [re.source, re.flags]); if (at) { await p.mouse.click(...at); return true; } await p.waitForTimeout(100); } return false; }
let bad = 0; const say = (ok, what, more) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', what, more == null ? '' : more); };
async function main() {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const start = async () => { await p.goto('file://' + path.resolve(process.argv[2], 'index.html')); await p.waitForTimeout(500);  if (await press(p, /^TAKE THE ROAD$/i)) await p.waitForTimeout(250);  await press(p, /^THE SELLSWORD/i); await p.waitForTimeout(250); await press(p, /TAKE THE ROAD/i); await p.waitForTimeout(700); await p.evaluate(() => { const S = GAME.state; S.me.body = S.me.max = 200; S.me.deck.forEach((c, i) => { c.id = i % 2 ? 'strike' : 'guard'; }); Fight.begin(S, 'tourney', 3); GAME.state = S; }); await p.waitForTimeout(1200); };
  const st = () => p.evaluate(() => { const F = GAME.state.fight; return { hand: F.hand.map(c => c.uid), round: F.round, played: F.turn.played, effort: F.turn.effort }; });
  // the card's place on screen: on a loaded machine the hand may still be on its way in, so the box is asked for until the card is shown (3 s at most)
  const mid = async uid => { let bx = null; for (let i = 0; i < 30 && !bx; i++) { const el = await p.$('[data-uid="' + uid + '"]'); bx = el && await el.boundingBox(); if (!bx) await p.waitForTimeout(100); } if (!bx) throw new Error('card ' + uid + ' is not shown'); return [bx.x + bx.width / 2, bx.y + bx.height * 0.6]; };
  await start(); let s = await st(); const [a, c, d] = s.hand;
  await p.mouse.click(...await mid(a)); await p.waitForTimeout(80); await p.mouse.click(...await mid(c)); await p.waitForTimeout(80); let t = await st(); say(t.played === 2, 'second card on its first click, 80 ms after the first', t.played);
  await p.waitForTimeout(40); await p.keyboard.press('Space'); await p.waitForTimeout(120); t = await st(); say(t.round === 2, 'round ends on the first Space while a card flies', 'round ' + t.round);
  await p.keyboard.press('Space'); await p.waitForTimeout(500); t = await st(); say(t.round === 2, 'Space during the enemy\'s turn only skips', 'round ' + t.round);
  await p.waitForTimeout(1500); await start(); s = await st();
  await p.mouse.dblclick(...await mid(s.hand[1])); await p.waitForTimeout(900); t = await st(); say(t.played === 1, 'a double click plays one card', t.played);
  // both cards have been played: seen as soon as it is so, and given time on a busy machine
  const twice = async () => { const t0 = Date.now(); for (;;) { const v = await st(); if (v.played >= 2 || Date.now() - t0 > 5000) return v; await p.waitForTimeout(50); } };
  await start(); s = await st(); await p.mouse.click(...await mid(s.hand[0])); await p.waitForTimeout(80);
  const [x, y] = await mid(s.hand[3]); await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(60); for (let i = 1; i <= 8; i++) { await p.mouse.move(x, y - i * 40); await p.waitForTimeout(16); } await p.mouse.up(); t = await twice(); say(t.played === 2 && !t.hand.includes(s.hand[3]), 'a drag begun while a card flies plays the card', t.played);
  await start(); s = await st(); await p.mouse.click(...await mid(s.hand[0])); await p.waitForTimeout(80); await p.keyboard.press('1'); t = await twice(); say(t.played === 2, 'a number key counts while a card flies', t.played);
  await start(); s = await st(); await p.mouse.click(...await mid(s.hand[0])); await p.waitForTimeout(80); await press(p, /^END THE ROUND/i); await p.waitForTimeout(200); t = await st(); say(t.round === 2, 'the button ends the round while a card flies', 'round ' + t.round);
  await p.waitForTimeout(3000); s = await st(); const r0 = s.round; await p.mouse.click(...await mid(s.hand[0])); await p.waitForTimeout(1200); t = await st(); say(t.played === 1 && t.round === r0, 'a plain click still plays one card', t.played);
  say(!errs.length, 'no errors in the browser', errs[0]); await b.close(); console.log(bad ? bad + ' bad' : 'all good'); process.exit(bad ? 1 : 0);
}
main();
