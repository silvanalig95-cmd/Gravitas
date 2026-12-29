// The sheets of a run that ask for a choice, in a real browser:  node play/game/sheets.test.js <packed folder>   (made by pack.js)
// 1. No word of a screen's click handler stands twice: in a switch the second case of one name is never reached, and its sheet cannot be
//    answered (the choice of a card to upgrade was stuck that way, behind the errand board's 'pick').
// 2. The choice of a card from the deck takes a click on a card, and on "None of them", for every reason it is asked.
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
  say(!errs.length, 'no errors in the browser', errs[0]); await b.close(); console.log(bad ? bad + ' bad' : 'all good'); process.exit(bad ? 1 : 0); }
main();
