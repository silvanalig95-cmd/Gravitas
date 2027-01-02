// The list of all fight animations: which of them play. The player turns each one on or off, sees it play beside the list, and finds on top
// what was shown last in the fight that is on. Opened from the menu, in a fight from the button in the corner or with A.
//
//   Anims.on(id)              does this one play? ids: the strokes of ui/fight-fx.js (data/strokes.js: KINDS), and the MOVES below
//   Anims.set(id, on)         one; Anims.all(on, ids): all, or these; Anims.reset(): as delivered
//   Anims.shown(id, name)     the fight says what it has just played, and for which card (the list on top)
//   Anims.enter(pause)        a fight begins: the button in the corner stands. pause(b): the fight takes no keys and clicks while the list is open.
//   Anims.leave()             the fight is over
//   Anims.open(), Anims.close()
//
// What a player turned off is kept in the browser (KEY) as the difference from what is delivered (OFF), so a new animation plays until it is turned off.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, doc = root.document, KEY = 'gravitas.anims', B = root.Strokes || (node ? require('../data/strokes.js') : null);
  const NAMES = {
    cut: 'Sword cut', cuts: 'Quick cuts', heavy: 'Great sword', lunge: 'Sword thrust', dagger: 'Dagger', knife: 'Thrown knife', reap: 'Scythe', axe: 'Axe', hammer: 'Hammer', club: 'Club or staff', whip: 'Whip',
    spear: 'Spear', pikes: 'Row of spears', lance: 'Lance', fist: 'Fist or boot', bash: 'Blow with a shield', charge: 'Charge', hooves: 'Hooves', mob: 'Many weapons at once', shout: 'Shout', arrow: 'Arrows', bolt: 'Crossbow bolt',
    sling: 'Sling stone', stone: 'Falling stones', dust: 'Sand in the eyes', claws: 'Claws', bite: 'Jaws', birds: 'Birds', swarm: 'Rats', snatch: 'Snatched coin', rope: 'Rope', irons: 'Chain',
    blood: 'Blood', fire: 'Fire', lightning: 'Lightning', light: 'Light from above', hex: 'Hex', dread: 'Darkness', cold: 'Cold', roots: 'Roots', water: 'Wave', spirits: 'Spirits', poison: 'Poison',
    rally: 'Banner', horn: 'Horn', bell: 'Bell', sharpen: 'Whetstone', ready: 'Raised weapon', aim: 'Drawn bow', feint: 'Feint', measure: 'Measured distance', drink: 'Flask', mend: 'Bandage', breath: 'Breath', net: 'Net',
    strew: 'Caltrops', read: 'Open book', oath: 'Sword in the ground', gauntlet: 'Thrown gauntlet', candles: 'Candles', cards: 'Fan of cards', dice: 'Dice', pay: 'Coins', sands: 'Hourglass',
    shatter: 'Broken shield', heal: 'Healing', bleed: 'Bleed', curse: 'Hex on a character', fear: 'Fear', weaken: 'Weakened', stronger: 'Grows stronger', doom: 'Doom',
    guard: 'One shield', shields: 'Row of shields', hedge: 'Hedge of spears', wall: 'Wall', stand: 'Firm stand', parry: 'Parry', dodge: 'Dodge', ward: 'Ward', armour: 'Armour', bark: 'Bark' };
  // what moves beside the strokes. Each has its own line in ui/fight-view.js or ui/fight-fx.js that asks here
  const MOVES = {
    shake: ['The picture shakes', 'When a character loses Health.'], push: ['Your card jumps forward', 'With each hit of a card you play.'], flash: ['An enemy card lights up', 'When it answers your attack.'], stop: ['A shield stops the blow', 'When Guard takes all of an attack.'],
    edge: ['The card’s edge lights up', 'When the card is played.'], rich: ['Rare cards are richer', 'More light, dust, and echoes for Uncommon cards and better.'], pulse: ['Numbers swell', 'When a number or a plate changes.'], glow: ['Slow pulsing light', 'On cards whose condition is met, and on marks.'], fly: ['Cards fly', 'Between the piles, the hand, and the table. Off: they are simply there.'], shimmer: ['Special cards shimmer', 'The slow light on the rare editions of cards, in a fight and outside it. Off: they keep their looks and stand still. Play it again to see the next edition.'],
    turn: ['Cards turn over', 'When you change form, each two-sided card in your hand. Off: they show their other side at once.'] };   // WOLFSKIN (added line)
  MOVES.bones = ['Bones are thrown and turned', 'At the start of a round, when a card throws them again, and when one is turned. Off: they show their new side at once.'];   // EXPANSION 5c (added line)
  const GROUPS = [['blow', 'Attacks'], ['spell', 'Spells'], ['skill', 'Tricks'], ['state', 'What happens to a character'], ['move', 'Movements of the screen'], ['defence', 'Defences']];
  const NOTES = { defence: 'Off as delivered: Guard gained shows no animation unless you turn one on here.' };
  const sortOf = id => MOVES[id] ? 'move' : B && B.KINDS[id] ? B.KINDS[id].sort : null, IDS = Object.keys(B ? B.KINDS : {}).concat(Object.keys(MOVES)), OFF = new Set(IDS.filter(id => sortOf(id) === 'defence'));
  const nameOf = id => MOVES[id] ? MOVES[id][0] : NAMES[id] || id;

  let kept = {}; try { const k = JSON.parse(root.localStorage.getItem(KEY) || 'null'); if (k && typeof k === 'object') for (const id of IDS) if (typeof k[id] === 'boolean') kept[id] = k[id]; } catch (e) { /* no store here */ }
  const keep = () => { try { root.localStorage.setItem(KEY, JSON.stringify(kept)); } catch (e) { /* the choice lasts as long as the page */ } };
  const on = id => id in kept ? kept[id] : !OFF.has(id), put = (id, v) => { if (v === !OFF.has(id)) delete kept[id]; else kept[id] = v; };
  const still = () => { if (doc && doc.documentElement) doc.documentElement.classList.toggle('no-shimmer', !on('shimmer')); };   // the editions of cards are shown outside a fight as well
  const hooks = new Set(), told = () => { keep(); still(); for (const f of hooks) f(); }; still();   // the fight that is on sets its classes anew
  const set = (id, v) => { if (!IDS.includes(id)) return; put(id, !!v); told(); }, all = (v, ids) => { for (const id of ids || IDS) put(id, !!v); told(); }, reset = () => { kept = {}; told(); };

  // ---- which cards show it. A card that strikes shows its blow, any other what it is
  let by = null; function cardsOf(id) { if (!by) { by = {}; const C = root.Fight && root.Fight.CARDS || {}; for (const k in C) { const D = C[k], own = B.of(D), l = new Set(B.hits(D) ? [B.blow(D)] : [own]); if (B.KINDS[own] && B.KINDS[own].sort === 'defence') l.add(own); for (const s of l) (by[s] = by[s] || []).push(D); }
      for (const s in by) by[s].sort((a, b) => (a.foe || a.tier == null ? 1 : 0) - (b.foe || b.tier == null ? 1 : 0) || (a.tier || 0) - (b.tier || 0)); } return by[id] || []; }

  // ---- what the fight has shown
  let last = [], fight = null; const shown = (id, name) => { last = [{ id, name: name || null }, ...last.filter(x => x.id !== id)].slice(0, 8); };

  // ---- the list
  let box = null, now = null, field = null, again = 0; const W = 900, H = 500, Z = .56, ME = { x: 34, y: 46, w: 214, h: 352 }, FOE = { x: W - 34 - 214, y: 46, w: 214, h: 352 }, CARD = { x: W / 2 - 108, y: 92, w: 216, h: 304 };
  const esc = s => root.Kit.esc(s), T = s => `<div class="t-label">${s}</div>`;
  const row = (id, sub) => `<button type="button" class="an-row${on(id) ? ' on' : ''}${now === id ? ' at' : ''}" data-an="${id}" aria-pressed="${on(id)}"><i class="an-sw"></i><span><b>${esc(nameOf(id))}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;
  const countOf = id => { const n = cardsOf(id).length; return n ? `${n} ${n === 1 ? 'card' : 'cards'}` : ''; };
  function group([key, title]) { const l = IDS.filter(id => sortOf(id) === key); if (key !== 'move' && key !== 'state') l.sort((a, b) => cardsOf(b).length - cardsOf(a).length);
    return `<section><header>${T(title)}<span class="an-n">${l.filter(on).length} of ${l.length} on</span><button type="button" class="an-t" data-all="1" data-of="${key}">All on</button><button type="button" class="an-t" data-all="0" data-of="${key}">All off</button></header>${NOTES[key] ? `<p>${NOTES[key]}</p>` : ''}<div class="an-grid">${l.map(id => row(id, MOVES[id] ? null : countOf(id))).join('')}</div></section>`; }
  const list = () => (fight && last.length ? `<section class="an-last"><header>${T('Shown last in this fight')}</header><div class="an-grid">${last.map(x => row(x.id, x.name)).join('')}</div></section>` : '') + GROUPS.map(group).join('');
  function detail() { const id = now, l = cardsOf(id), names = [...new Set(l.map(D => D.name))], n = 14; return `<div class="an-of"><h3>${esc(nameOf(id))}</h3><p>${MOVES[id] ? esc(MOVES[id][1]) : l.length ? `<span class="dim">${countOf(id)}:</span> ${names.slice(0, n).map(esc).join(', ')}${names.length > n ? `, <span class="dim">and ${names.length - n} more</span>` : ''}` : 'Shown when a card has this effect beside others.'}</p></div>
      <div class="an-do">${root.Kit.btn(on(id) ? 'Turn it off' : 'Turn it on', { attrs: 'data-turn="1"' })}${root.Kit.btn('Play it again', { quiet: true, attrs: 'data-again="1"' })}</div>`; }
  // a small table: your frame, a card, the enemy's frame
  function stageHtml() { const K = root.Kit, f = (r, cls, of) => `<div class="an-f ${cls}" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px">${K.figure(null, 2, { w: 107, h: 176, of, box: [r.w, r.h] })}</div>`; return `<div class="an-table" style="width:${W}px;height:${H}px;transform:scale(${Z})">${f(ME, 'me', 'hero/sworn')}${f(FOE, 'foe', 'enemy/h-raedwulf')}<div class="an-c" style="left:${CARD.x}px;top:${CARD.y}px"></div><div class="an-fx"></div></div>`; }
  const q = s => box && box.querySelector(s);
  function play(id) { clearTimeout(again); if (!box) return; if (!field) field = root.FightFx.field({ doc, layer: q('.an-fx'), size: () => ({ W, H, k: Z * scale() * (root.devicePixelRatio || 1) }), box: w => w === 'me' ? ME : FOE }); field.clear();
    const D = cardsOf(id)[0], own = B.KINDS[id] ? B.KINDS[id].own : false, K = root.Kit, c = q('.an-c'), move = !!MOVES[id], ex = move ? { shake: 'strike', push: 'strike', flash: 'strike', stop: 'strike', edge: 'strike', glow: 'strike', pulse: 'strike', fly: 'strike', shimmer: 't_greatswing', turn: 'ws_door' }[id] : null, big = id === 'rich' ? (cardsOf('heavy').find(x => x.tier >= 3) || cardsOf('axe').find(x => x.tier >= 3)) : null, card = big || (ex ? root.Fight.CARDS[ex] : D);
    const E = root.Editions, ed = id === 'shimmer' && E ? E.IDS[edAt++ % E.IDS.length] : undefined; c.innerHTML = card ? K.card({ id: card.id, ed }, null, { tips: false, side: card.foe || card.tier == null ? 'foe' : undefined }) : ''; K.paint(c); const from = card ? CARD : null, tier = card && card.tier || 0, tool = card ? B.tool(card, id) : null, anim = (e, fr, ms, o) => e && e.animate(fr, Object.assign({ duration: ms, easing: 'ease-out' }, o));
    if (!move) return void field.play(id, own ? 'me' : 'foe', { from, tier, soft: own, tool, ms: 125 });
    const foe = q('.an-f.foe'), cut = (o) => field.play('cut', 'foe', Object.assign({ from, tier: 0, ms: 125, edge: false }, o)), jolt = [{ translate: '0 0' }, { translate: '-11px 0' }, { translate: '9px 0' }, { translate: '-5px 0' }, { translate: '0 0' }];
    if (id === 'shake') { cut(); anim(foe, jolt, 280, { delay: 125 }); } else if (id === 'push') { cut(); anim(c, [{ translate: '0 0' }, { translate: '34px -8px' }, { translate: '0 0' }], 200); } else if (id === 'flash') anim(c, [{ filter: 'none' }, { filter: 'brightness(1.7)' }, { filter: 'none' }], 320); else if (id === 'stop') cut({ blocked: true }); else if (id === 'edge') field.play('ready', 'me', { from, tier: 0, soft: true, ms: 125 });
    else if (id === 'rich') field.play(B.blow(card), 'foe', { from: CARD, tier, tool: B.tool(card, B.blow(card)), ms: 125 }); else if (id === 'pulse') anim(c, [{ scale: 1 }, { scale: 1.08 }, { scale: 1 }], 280); else if (id === 'glow') anim(c, [{ boxShadow: '0 0 0 3px #f59c2f80' }, { boxShadow: '0 0 0 3px #f59c2f, 0 0 18px 4px #ff801899' }, { boxShadow: '0 0 0 3px #f59c2f80' }], 1400); else if (id === 'fly') anim(c, [{ transform: 'translate(-330px, 190px) scale(.25)', opacity: .2 }, { transform: 'none', opacity: 1 }], 300);
    else if (id === 'turn') { const e = c.querySelector('.card'); anim(e, [{ transform: 'none' }, { transform: 'scaleX(0)' }], 95); setTimeout(() => { if (now !== 'turn' || !c.isConnected) return; c.innerHTML = K.card({ id: 'ws_door-wolf' }, null, { tips: false }); K.paint(c); anim(c.querySelector('.card'), [{ transform: 'scaleX(0)' }, { transform: 'none' }], 120); }, 95); }   // WOLFSKIN (added line)
    else if (id === 'bones' && root.BonesView) { c.innerHTML = `<div style="position:absolute;left:0;right:0;top:120px;text-align:center;scale:1.8">${root.BonesView.dice([6, 1, 4, 3])}</div>`; [...c.querySelectorAll('.kb-dice i')].forEach((n, i) => anim(n, [{ transform: 'translateY(26px) rotate(-60deg)', opacity: 0 }, { transform: 'translateY(-8px) rotate(14deg)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 260, { delay: i * 50, fill: 'backwards' })); } }   // EXPANSION 5c (added line)
  let edAt = 0; const scale = () => { const f = root.Kit.fit(doc.documentElement, { w: 1600, h: 900 }); return f && f.z || 1; };
  function draw() { if (!box) return; const l = q('.an-list'), at = l ? l.scrollTop : 0; q('.an-list').innerHTML = list(); l.scrollTop = at; q('.an-side').innerHTML = detail(); q('.an-sum').textContent = `${IDS.filter(on).length} of ${IDS.length} animations are on`; }
  function pick(id, still) { if (!box || (now === id && !still)) return; now = id; for (const e of box.querySelectorAll('.an-row')) e.classList.toggle('at', e.dataset.an === id); q('.an-side').innerHTML = detail(); play(id); }
  const plain = () => { const say = v => IDS.filter(id => on(id) === v).map(id => `${nameOf(id)} (${id})`).join(', ') || 'none'; return `Gravitas, fight animations.\nOn: ${say(true)}.\nOff: ${say(false)}.`; };
  function copy(b) { const done = ok => { const t = b.textContent; b.textContent = ok ? 'Copied' : 'Not copied'; setTimeout(() => { b.textContent = t; }, 1400); }, old = () => { const t = doc.createElement('textarea'); t.value = plain(); t.style.cssText = 'position:fixed;left:-999px'; doc.body.appendChild(t); t.select(); let ok = false; try { ok = doc.execCommand('copy'); } catch (e) { /* not allowed */ } t.remove(); done(ok); };
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(plain()).then(() => done(true), old); else old(); }
  function size() { if (!box) return; root.Kit.scaled(q('.an-in'), root.Kit.fit(doc.documentElement, { w: 1600, h: 900 })); }
  function open() { if (!doc || box || !root.FightFx || !root.Kit) return false; const K = root.Kit; if (K.tip) K.tip.hide(); if (fight) fight(true); now = fight && last.length ? last[0].id : IDS.find(id => sortOf(id) === 'blow');
    box = doc.createElement('div'); box.className = 'an-veil'; box.innerHTML = `<div class="an-in"><div class="an-sheet"><header class="an-head"><h2>Animations in a fight</h2><span class="an-sum"></span></header><div class="an-two"><div class="an-list"></div><div class="an-right"><div class="an-stage">${stageHtml()}</div><div class="an-side"></div></div></div>
      <footer>${K.btn(fight ? 'Back to the fight' : 'Close', { cls: 'gold', attrs: 'data-shut="1"' })}<span></span>${K.btn('All on', { quiet: true, attrs: 'data-all="1"' })}${K.btn('All off', { quiet: true, attrs: 'data-all="0"' })}${K.btn('As delivered', { quiet: true, attrs: 'data-reset="1"' })}${K.btn('Copy the list', { quiet: true, attrs: 'data-copy="1"' })}</footer></div></div>`;
    doc.body.appendChild(box); size(); draw(); K.paint(q('.an-stage')); let hover = 0;
    box.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) { if (e.target === box || e.target.classList.contains('an-in')) close(); return; } const d = t.dataset;
      if (d.an) { set(d.an, !on(d.an)); draw(); if (now !== d.an) pick(d.an); else if (on(d.an)) play(d.an); } else if (d.turn) { set(now, !on(now)); draw(); } else if (d.again) play(now); else if (d.all) { all(d.all === '1', d.of ? IDS.filter(id => sortOf(id) === d.of) : null); draw(); } else if (d.reset) { reset(); draw(); } else if (d.copy) copy(t); else if (d.shut) close(); });
    // pointing at one plays it: the whole list can be looked through without a click
    box.addEventListener('mouseover', e => { const r = e.target.closest('.an-row'); clearTimeout(hover); if (r) hover = setTimeout(() => pick(r.dataset.an), 140); });
    doc.addEventListener('keydown', keys, true); root.addEventListener('resize', size); again = setTimeout(() => play(now), 350); return true; }
  function keys(e) { if (e.ctrlKey || e.metaKey || e.altKey) return; e.stopImmediatePropagation(); if (e.key === 'Escape' || e.key === 'a' || e.key === 'A') { e.preventDefault(); close(); } }
  function close() { if (!box) return; clearTimeout(again); if (field) field.clear(); field = null; box.remove(); box = null; doc.removeEventListener('keydown', keys, true); root.removeEventListener('resize', size); if (fight) fight(false); }

  // ---- in a fight: a button in the corner beside the other two, and the key A
  let button = null; const place = () => { if (!button) return; const n = ['full', 'snd'].map(i => doc.getElementById(i)).filter(b => b && !b.hidden).length; button.style.right = 9 + 32 * n + 'px'; };
  const onA = e => { if (box || !fight || e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.key !== 'a' && e.key !== 'A') || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return; e.preventDefault(); open(); };
  function enter(pause, hook) { if (!doc) return; leave(); fight = pause || (() => {}); last = []; if (hook) { hooks.add(hook); hook(); } if (!button) { button = doc.createElement('button'); button.type = 'button'; button.id = 'anm'; button.title = 'Animations (A)'; button.setAttribute('aria-label', 'Animations'); button.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 19 15.5 8.500M13 4.500l6.500 6.500M17.500 4l2.500 2.500"/><path d="M4 8.500h4M6 6.500v4M17 17h4M19 15v4"/></svg>'; button.addEventListener('click', () => { button.blur(); if (box) close(); else open(); }); }
    doc.body.appendChild(button); place(); setTimeout(place, 60); doc.addEventListener('keydown', onA); }
  function leave() { if (!doc) return; close(); hooks.clear(); fight = null; if (button) button.remove(); doc.removeEventListener('keydown', onA); }

  root.Anims = { on, set, all, reset, shown, enter, leave, open, close, plain, IDS, OFF, NAMES, MOVES, nameOf, sortOf, cardsOf, get isOpen() { return !!box; }, get last() { return last.slice(); } };
  if (node) module.exports = root.Anims;
})(typeof window !== 'undefined' ? window : globalThis);
