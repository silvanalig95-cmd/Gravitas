// The sheets of a run that ask for a choice, in a real browser:  node play/game/sheets.test.js <packed folder>   (made by pack.js)
// 1. No word of a screen's click handler stands twice: in a switch the second case of one name is never reached, and its sheet cannot be
//    answered (the choice of a card to upgrade was stuck that way, behind the errand board's 'pick').
// 2. The choice of a card from the deck takes a click on a card, and on "None of them", for every reason it is asked.
// 5. What ends a fight and the cards it leaves stand in one sheet.  6. The way out of a long sheet stays in the window.
'use strict';
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
let bad = 0; const say = (ok, what, more) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'BAD  ') + what + (ok || more == null ? '' : '  → ' + more)); };
async function press(p, re) { for (const x of await p.$$('button')) if (re.test((await x.innerText()).trim())) { await x.click(); return true; } return false; }
// the text of a switch from its opening brace to the matching closing one
function block(src, open) { let depth = 1, i = open; while (i < src.length && depth) { const ch = src[i++]; if (ch === '{') depth++; else if (ch === '}') depth--; } return src.slice(open, i); }
// the labels of one switch that stand twice; the switches inside it are looked at on their own
function twice(src) { const found = [];
  for (const m of src.matchAll(/switch \(([^)]+)\) \{/g)) { let body = block(src, m.index + m[0].length);
    for (let n = body.search(/switch \([^)]+\) \{/); n >= 0; n = body.search(/switch \([^)]+\) \{/)) { const at = body.indexOf('{', n) + 1; body = body.slice(0, n) + body.slice(at + block(body, at).length); }
    const seen = new Set(); for (const c of body.matchAll(/case '([^']+)':/g)) { if (seen.has(c[1])) found.push(`'${c[1]}' in switch (${m[1]})`); seen.add(c[1]); } }
  return found; }
async function main() {
  for (const f of ['ui/run-view.js', 'ui/fight-view.js', 'ui/map-view.js', 'ui/kit.js']) { const t = twice(fs.readFileSync(path.join(__dirname, f), 'utf8')); say(!t.length, `${f}: no case stands twice in a switch`, t.join(', ')); }
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(process.argv[2], 'index.html') + '?fast=1'); await p.waitForTimeout(500);
  if (await press(p, /^TAKE THE ROAD$/i)) await p.waitForTimeout(250); await press(p, /^THE SERGEANT/i); await p.waitForTimeout(250);
  // 3. The character's own name: one is suggested, another can be asked for, the player's own is cleaned, and the run carries it.
  const names = await p.evaluate(() => Run.D.heroes.sergeant.names), first = await p.inputValue('#rv-given'); say(names.length >= 10 && names.includes(first), 'a fitting name is suggested for the character', first);
  await press(p, /^ANOTHER NAME$/i); await p.waitForTimeout(200); const second = await p.inputValue('#rv-given'); say(second !== first && names.includes(second), '"Another name" gives another one', second);
  await p.click('#rv-given'); await p.keyboard.press('Control+A'); await p.keyboard.type('Var0 <the> Old-9'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150);
  const shown = await p.evaluate(() => [document.querySelector('#rv-given').value, document.querySelector('.gwhat').innerText.toLowerCase(), document.querySelector('.hero.on .t-name').innerText.toLowerCase(), document.querySelector('[data-do="begin"]').innerText.toLowerCase()]);
  say(shown[0] === 'Var the Old-' && shown[1] === 'the sergeant' && shown[2] === 'the sergeant' && /as var the old$/.test(shown[3]), 'typing keeps letters only, an arrow key moves in the field and not to another character', JSON.stringify(shown));
  await press(p, /TAKE THE ROAD/i); await p.waitForTimeout(1500);
  const me = await p.evaluate(() => { const m = GAME.state.me; return [m.name, m.given, m.what, (document.querySelector('.rv-strip .t-name') || {}).innerText]; }); say(me[0] === 'Var the Old the Sergeant' && me[1] === 'Var the Old' && /var the old/i.test(me[3] || ''), 'the run carries the name, and the strip shows it', JSON.stringify(me));
  const ask = (why, more) => p.evaluate(([why, more]) => { const S = GAME.state; S.fight = null; S.queue = []; S.modal = Object.assign({ kind: 'deck', why, n: 1 }, more || {}); GAME.state = S; }, [why, more]);
  const st = () => p.evaluate(() => { const S = GAME.state; return { modal: S.modal ? S.modal.kind : null, deck: S.me.deck.length, up: S.me.deck.filter(c => c.up).length, held: S.me.deck.filter(c => c.hold).length, cards: document.querySelectorAll('.cardpick').length, none: [...document.querySelectorAll('button')].some(x => /^NONE OF THEM$/i.test(x.innerText.trim())) }; });
  await ask('upgrade', { type: 'attack' }); await p.waitForTimeout(500); let a = await st(); say(a.modal === 'deck' && a.cards > 0 && a.none, 'the choice of a card to upgrade is shown, with "None of them"', JSON.stringify(a));
  await p.click('.cardpick'); await p.waitForTimeout(500); let t = await st(); say(t.modal !== 'deck' && t.up === a.up + 1, 'a click on a card upgrades it and closes the sheet', JSON.stringify(t));
  await ask('upgrade'); await p.waitForTimeout(400); a = await st(); await press(p, /^NONE OF THEM$/i); await p.waitForTimeout(500); t = await st(); say(t.modal !== 'deck' && t.up === a.up, '"None of them" closes the sheet and changes nothing', JSON.stringify(t));
  await ask('remove'); await p.waitForTimeout(400); a = await st(); await p.click('.cardpick'); await p.waitForTimeout(500); t = await st(); say(t.modal !== 'deck' && t.deck === a.deck - 1, 'a click on a card removes it and closes the sheet', JSON.stringify(t));
  await ask('hold'); await p.waitForTimeout(400); a = await st(); await p.click('.cardpick'); await p.waitForTimeout(500); t = await st(); say(t.modal !== 'deck' && t.held === a.held + 1, 'a click on a card makes it Held and closes the sheet', JSON.stringify(t));
  // 5. What ends a fight and the cards it leaves stand in one sheet: a card taken, or none, answers both.
  const win = () => p.evaluate(() => { const S = GAME.state; S.fight = null; S.modal = null; S.queue = []; S.pending = null; S.map.busy = null; const w = Run.world(S), at = w.sites[S.map.at], near = w.sites.filter(s => s.kind === 'fight' && !S.map.done[s.id] && s.id !== S.map.at).sort((x, y) => Math.hypot(x.x - at.x, x.y - at.y) - Math.hypot(y.x - at.x, y.y - at.y));
    // the nearest site where a fight does begin (a land's law may let a fight be bought off, and the first answer may be that)
    let how = null; for (const f of near.slice(0, 12)) { S.fight = null; S.modal = null; S.queue = []; S.pending = null; S.map.busy = null; Run.jump(S, f.id, true); let n = 0; while (!S.fight && S.modal && n++ < 20) { if (S.modal.kind === 'event' && S.modal.options) Run.choose(S, S.modal.options.length - 1); else if (!Run.next(S)) break; } if (!S.fight) continue;
      // (a fight in a place with more than one room leaves a further sheet behind its cards: such a site is passed over, so that the check sees a plain win)
      S.fight.foe.body = 0; S.fight.done = 'slain'; Run.fightOver(S); how = [S.modal && S.modal.kind, S.queue.map(m => m.kind).join()].join(' then '); if (how === 'result then cards') break; } GAME.state = S; return how; });
  const one = () => p.evaluate(() => { const S = GAME.state, sh = document.querySelectorAll('.rv-sheet'), s = sh[0]; return { sheets: sh.length, joined: !!s && s.classList.contains('joined'), head: s ? (s.querySelector('h3') || {}).innerText : '', cards: s ? s.querySelectorAll('.cardpick').length : 0, buttons: s ? [...s.querySelectorAll('.foot .btn')].map(x => x.innerText.trim().toUpperCase()).join() : '', modal: S.modal ? S.modal.kind : null, queue: S.queue.length, deck: S.me.deck.length }; });
  let w1 = await win(); await p.waitForTimeout(600); a = await one(); say(w1 === 'result then cards' && a.sheets === 1 && a.joined && a.cards > 0 && a.buttons === 'TAKE NONE', 'a won fight shows its result and its cards in one sheet', w1 + ' ' + JSON.stringify(a));
  await p.click('.rv-sheet.joined .cardpick'); await p.waitForTimeout(500); t = await one(); say(!t.modal && !t.queue && t.deck === a.deck + 1, 'a click on a card there takes it and closes the sheet', JSON.stringify(t));
  w1 = await win(); await p.waitForTimeout(600); a = await one(); await press(p, /^TAKE NONE$/i); await p.waitForTimeout(500); t = await one(); say(a.joined && !t.modal && !t.queue && t.deck === a.deck, '"Take none" there closes the sheet and adds nothing', w1 + ' ' + JSON.stringify(t));
  // 6. The way out of a sheet stays in the window however long the sheet is, and the wheel moves what lies above it.
  for (const [vw, vh] of [[1600, 900], [1366, 700]]) { await p.setViewportSize({ width: vw, height: vh }); await p.waitForTimeout(300);
    // a healer with more offers than a window holds
    await p.evaluate(() => { const S = GAME.state; S.fight = null; S.modal = null; S.queue = []; S.pending = null; S.map.busy = null; const w = Run.world(S), at = w.sites[S.map.at], hs = w.sites.filter(s => s.kind === 'service' && s.sub === 'healer' && !S.map.done[s.id]).sort((x, y) => Math.hypot(x.x - at.x, x.y - at.y) - Math.hypot(y.x - at.x, y.y - at.y));
      for (const h of hs.slice(0, 8)) { S.fight = null; S.modal = null; S.queue = []; S.pending = null; S.map.busy = null; Run.jump(S, h.id, true); if (S.modal && S.modal.kind === 'shop' && S.modal.offers && S.modal.offers.length) break; }   // the nearest healer that opens as a service
      S.modal.offers = S.modal.offers.concat(S.modal.offers.map(o => Object.assign({}, o)), S.modal.offers.map(o => Object.assign({}, o))); GAME.state = S; }); await p.waitForTimeout(500);
    const foot = () => p.evaluate(() => { const s = document.querySelector('.rv-sheet'), bt = s && s.querySelector('.foot .btn'); if (!bt) return null; const r = bt.getBoundingClientRect(), q = s.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), sheet: Math.round(q.bottom), win: innerHeight, scrolls: s.scrollHeight > s.clientHeight + 4, at: Math.round(s.scrollTop), seen: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === bt || bt.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) }; });
    let f = await foot(); for (let n = 0; n < 20; n++) { await p.waitForTimeout(200); const g = await foot(); if (f && g && g.top === f.top) break; f = g; }   // until the sheet has opened and stands still
    say(f && f.scrolls && f.seen && f.bottom <= f.sheet && f.bottom <= f.win && f.top > 0, `${vw}x${vh}: the way out of a long sheet is in the window`, JSON.stringify(f));
    await p.mouse.move(vw / 2 - 160, vh / 2); await p.mouse.wheel(0, 500); await p.waitForTimeout(300); const g = await foot(); say(g && g.at > 0 && g.seen && g.bottom <= g.win && Math.abs(g.top - f.top) <= 3, `${vw}x${vh}: the wheel moves the offers and the way out stays where it is`, JSON.stringify(g));
    await press(p, /^LEAVE$/i); await p.waitForTimeout(300); const left = await p.evaluate(() => !GAME.state.modal || GAME.state.modal.kind !== 'shop'); say(left, `${vw}x${vh}: and a click on it leaves`); }
  say(!errs.length, 'no errors in the browser', errs[0]); await b.close(); console.log(bad ? bad + ' bad' : 'all good'); process.exit(bad ? 1 : 0); }
main();
