// Opens the fight screen against every enemy of the built data at three levels, in a real browser, and reports any that fails.
// Run after any change to ui/fight-view.js, ui/kit.js or the data:  node play/game/screens.test.js [folder with index.html] [part/of, such as 0/3: every third enemy, so that three of them can run side by side]
// Needs Playwright with its browser (present in the cloud sessions; elsewhere: npm i playwright).
'use strict';
const path = require('path'); const { chromium } = require('playwright');
(async () => { const page = path.resolve(process.argv[2] || __dirname, 'index.html');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  await p.goto('file://' + page + '?fast=1'); await p.waitForTimeout(500);
  const [part, of] = (process.argv[3] || '0/1').split('/').map(Number), ids = (await p.evaluate(() => Object.keys(Fight.FOES))).filter((x, i) => i % of === part); const bad = [];
  for (const id of ids) for (const lvl of [0, 4, 8]) { const before = errs.length;
    const r = await p.evaluate(async ([id, lvl]) => { const S = Run.newRun(7, Object.keys(Run.D.heroes)[0]); let msg = null;
      const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(el);
      try { Fight.begin(S, id, lvl, {}); const v = FightView.mount(el, S, { art: () => null, fast: true, you: { name: 'x', fig: null }, place: null, terms: null, onEnd() {} });
        await new Promise(r => setTimeout(r, 200)); if (!el.querySelector('.gv')) msg = 'nothing was drawn'; v.destroy(); } catch (e) { msg = (e.stack || e.message).split('\n').slice(0, 3).join(' | '); }
      el.remove(); return msg; }, [id, lvl]);
    if (r || errs.length > before) bad.push(`${id} at level ${lvl}: ${r || errs[errs.length - 1]}`); }
  // The Stone Rite: a Rite and an Ally on your side of the field, against each enemy of the school. Their plates are drawn, the Rite is shown Ripe
  // after its rounds, and the Release control (which is no card) releases it.
  for (const id of ['stonebull', 'wychelm', 'hildeth', 'yearking'].filter(x => ids.includes(x))) { const before = errs.length;
    const r = await p.evaluate(async id => { if (!Run.D.heroes.stonekeeper) return null; const S = Run.newRun(11, 'stonekeeper'), wait = ms => new Promise(r => setTimeout(r, ms)); S.me.body = S.me.max = 90; let msg = null;
      const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(el);
      try { Fight.begin(S, id, 2, {}); const F = S.fight, v = FightView.mount(el, S, { art: () => null, fast: true, you: { name: 'x', fig: null }, place: null, terms: null, onEnd() {} });
        const lay = cid => { const c = { uid: F.uid++, id: cid }; F.hand.push(c); F.turn.effort = 3; if (!Fight.play(S, c.uid)) throw new Error('could not play ' + cid); };
        lay('nr_thorn'); lay('nr_boar'); F.ev = []; v.render(); await wait(150);
        if (!el.querySelector('.gv-rite') || !el.querySelector('.gv-ally')) msg = 'no plate for the Rite or for the Ally'; else if (!el.querySelector('.gv-rite [data-do="release"]')) msg = 'no Release control on the plate of the Rite';
        for (let i = 0; i < 2 && !F.done; i++) { F.me.guard = 99; Fight.endRound(S); } F.ev = []; v.render(); await wait(150);
        if (!msg && !F.done) { if (!Fight.field(S).rite || !Fight.field(S).rite.ripe) msg = 'the Rite is not Ripe after 2 rounds'; else if (!el.querySelector('.gv-rite .ripe')) msg = 'the plate does not show that the Rite is Ripe';
          else { el.querySelector('.gv-rite [data-do="release"]').click(); await wait(500); if (F.rite) msg = 'the Release control did not release the Rite'; else if (el.querySelector('.gv-rite')) msg = 'the plate of a released Rite is still drawn'; } }
        v.destroy(); } catch (e) { msg = (e.stack || e.message).split('\n').slice(0, 3).join(' | '); }
      el.remove(); return msg; }, id);
    if (r || errs.length > before) bad.push(`${id} with a Rite and an Ally on the field: ${r || errs[errs.length - 1]}`); }
  // ==== WOLFSKIN begin: the plate of your form stands clear of the enemy's cards and of the numbers; the plate changes you, the hand turns over, and the Claim is shown ====
  for (const [w, h] of [[1917, 1078], [1534, 862]]) if (ids.includes('tollmen')) { const before = errs.length; await p.setViewportSize({ width: w, height: h });
    const r = await p.evaluate(async () => { if (!Run.D.heroes.wolfcoat) return null; const S = Run.newRun(11, 'wolfcoat'), wait = ms => new Promise(r => setTimeout(r, ms)); S.me.body = S.me.max = 90; let msg = null; const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(el);
      try { Fight.begin(S, 'tollmen', 2, {}); const F = S.fight, v = FightView.mount(el, S, { art: () => null, fast: true, you: { name: 'x', fig: null }, place: null, terms: null, onEnd() {} }); for (const id of ['ws_door', 'ws_knife']) F.hand.push({ uid: F.uid++, id }); F.turn.effort = 3; F.ev = []; v.render(); await wait(150);
        const box = s => [...el.querySelectorAll(s)].map(n => n.getBoundingClientRect()).filter(b => b.width), hit = () => box('.gv-form').some(a => ['.fc', '.gv-sum .tk', '.gv-side .bar', '.gv-fig-foe', '.gv-hand .cw'].flatMap(box).some(o => a.left < o.right - 1 && o.left < a.right - 1 && a.top < o.bottom - 1 && o.top < a.bottom - 1));
        const b = el.querySelector('.gv-form [data-do="change"]'); if (!b) msg = 'no plate for the form'; else if (hit()) msg = 'the plate of the form lies over something else';
        else { b.click(); await wait(900); const two = F.hand.filter(c => Fight.CARDS[c.id].other); if (!F.ws.wolf) msg = 'the plate did not change the form'; else if (two.some(c => Fight.CARDS[c.id].side !== 'wolf')) msg = 'a card did not turn over'; else if (!/Take the Door Down/i.test(el.textContent)) msg = 'the hand still shows the human side';
          F.ws.claim = 9; F.turn.wsPlate = false; F.turn.effort = 3; F.ev = []; v.render(); await wait(150); if (!msg && !/9/.test((el.querySelector('.gv-form') || {}).textContent || '')) msg = 'the Claim is not on the plate'; if (!msg && hit()) msg = 'the plate of a wolf lies over something else'; }
        v.destroy(); } catch (e) { msg = (e.stack || e.message).split('\n').slice(0, 3).join(' | '); }
      el.remove(); return msg; });
    if (r || errs.length > before) bad.push(`The Wolfcoat at ${w} by ${h}: ${r || errs[errs.length - 1]}`); }
  // ==== WOLFSKIN end ====
  // ==== EXPANSION 5c begin: the bones lie beside the Effort and over nothing else, four of them or eight; a card asks, a bone is clicked, and it is spent; a bone clicked without a question opens its box ====
  for (const [w, h] of [[1917, 1078], [1534, 862], [1366, 768]]) if (ids.includes('tollmen')) { const before = errs.length; await p.setViewportSize({ width: w, height: h });
    const r = await p.evaluate(async () => { if (!Run.D.heroes.tallyman) return null; const S = Run.newRun(11, 'tallyman'), wait = ms => new Promise(r => setTimeout(r, ms)); S.me.body = S.me.max = 90; let msg = null; const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(el);
      try { Fight.begin(S, 'tollmen', 2, {}); const F = S.fight, v = FightView.mount(el, S, { art: () => null, fast: true, you: { name: 'x', fig: null }, place: null, terms: null, onEnd() {} }); F.hand = ['kb_number', 'kb_pair', 'kb_count', 'strike', 'guard'].map(id => ({ uid: F.uid++, id })); F.kb.b = [1, 3, 4, 6].map((n, i) => ({ id: i + 1, n })); F.turn.effort = 3; F.ev = []; v.render(); await wait(150);
        const box = s => [...el.querySelectorAll(s)].map(n => n.getBoundingClientRect()).filter(b => b.width), bones = () => [...el.querySelectorAll('.kb-row .kb-bone')], hit = () => { const a = box('.kb-row')[0]; return ['.fc', '.gv-sum .tk', '.gv-side .bar', '.gv-fig-foe', '.gv-hand .cw', '.gv-effort .gems'].find(s => box(s).some(o => a.left < o.right - 1 && o.left < a.right - 1 && a.top < o.bottom - 1 && o.top < a.bottom - 1)); };
        if (bones().length !== 4) msg = bones().length + ' bones are drawn'; else if (!/Venus/.test(el.querySelector('.kb-row').textContent)) msg = 'the Venus is not named'; else if (hit()) msg = 'the bones lie over ' + hit();
        if (!msg) { const c = F.hand.find(c => c.id === 'kb_number'), a = F.foe.body; [...el.querySelectorAll('.gv-hand [data-uid]')].find(n => +n.dataset.uid === c.uid).click(); await wait(250); if (!F.ask || F.ask.bones !== 'one') msg = 'the card does not ask for a bone'; else { bones()[3].click(); await wait(400); if (F.ask || !F.kb.b[3].spent) msg = 'the bone that was clicked is not spent'; else if (F.foe.body === a && !F.foe.guard) msg = 'nothing was dealt'; } }
        if (!msg) { bones()[0].click(); await wait(200); if (!/Turn/.test(el.textContent)) msg = 'no box opens at a bone'; document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(100); }
        F.kb.b = [1, 3, 4, 6, 6, 1, 3, 4].map((n, i) => ({ id: i + 1, n })); F.kb.count = 61; F.ev = []; v.render(); await wait(200); if (!msg && bones().length !== 8) msg = bones().length + ' of 8 bones are drawn'; if (!msg && hit()) msg = '8 bones lie over ' + hit(); if (!msg && !/61/.test(el.querySelector('.kb-row').textContent)) msg = 'the count is not shown';
        v.destroy(); } catch (e) { msg = (e.stack || e.message).split('\n').slice(0, 3).join(' | '); }
      el.remove(); return msg; });
    if (r || errs.length > before) bad.push(`The Tallyman at ${w} by ${h}: ${r || errs[errs.length - 1]}`); }
  // ==== EXPANSION 5c end ====
  // Where you can see the enemy's next round, its cards stand small beside the row, each of them once, clear of the row and of the enemy's picture.
  await p.setViewportSize({ width: 1920, height: 1080 }); let seen = 0;
  for (const id of ids) { const before = errs.length;
    const r = await p.evaluate(id => { const S = Run.newRun(13, 'crone'); S.me.body = S.me.max = 99; let msg = null; const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(el);
      try { Fight.begin(S, id, 2, {}); const F = S.fight; F.pw.foresee = 1; Fight.endRound(S); if (!F.done && !F.ask && F.ahead && F.ahead[0].length) { const v = FightView.mount(el, S, { art: () => null, fast: true, you: { name: 'x', fig: null }, place: null, terms: null, onEnd() {} });
          const all = s => [...el.querySelectorAll(s)].map(n => n.getBoundingClientRect()), small = all('.ahead .pc'), preps = el.querySelectorAll('.prep:not(.off)').length, want = F.ahead[0].length - preps;
          if (small.length !== want) msg = `${small.length} small cards for ${want} cards of the next round`;
          for (const a of [...small, ...all('.ahead .plab')]) for (const o of [...all('.fc'), ...all('.prep .pc'), ...all('.gv-fig-foe'), ...all('.gv-sum .tk')]) if (a.left < o.right - 1 && o.left < a.right - 1 && a.top < o.bottom - 1 && o.top < a.bottom - 1) msg = msg || 'a small card of the next round lies over something else';
          // the plates beside the numbers of the round lie clear of the numbers, of the Health bars, of the enemy's pile and of the Effort
          const hit = () => { for (const a of all('.fxs > *')) for (const o of ['.gv-sum .tk', '.gv-side .bar', '.gv-fdeck', '.gv-effort', '.fc'].flatMap(all)) if (o.width && a.left < o.right - 1 && o.left < a.right - 1 && a.top < o.bottom - 1 && o.top < a.bottom - 1) return true; return false; };
          if (hit()) msg = msg || 'a plate beside the numbers lies over something else';
          v.destroy(); if (!msg) msg = 1; } } catch (e) { msg = (e.stack || e.message).split('\n').slice(0, 3).join(' | '); }
      el.remove(); return msg; }, id);
    if (r === 1 && errs.length === before) seen++; else if (r || errs.length > before) bad.push(`${id}, next round in sight: ${r || errs[errs.length - 1]}`); }
  if (seen < ids.length * .8) bad.push(`the next round was looked at for only ${seen} of ${ids.length} enemies`);
  await b.close(); console.log(`The next round in sight: ${seen} enemies.`); console.log(`${ids.length} enemies at 3 levels: ${ids.length * 3 - bad.length} of ${ids.length * 3} fight screens opened.`);
  if (bad.length) { console.log(bad.slice(0, 12).join('\n')); process.exit(1); } })();
