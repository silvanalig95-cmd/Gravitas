// Gravitas — the screens of a run: the title, the roads, a place and what happens in it, and the end.
// RunView.start(el, { data, art, store }) runs the whole game in el. Every rule is asked of Run and Fight; nothing is decided here.
// What a choice gives and costs is asked of Run.gives and drawn as tiles: the same tiles on an option of an event, on a door, on an
// offer of a service and on a result. Load fight.js, run.js, the data, kit.js and fight-view.js first.
// The sheets do not belong to the walk through a place. Any screen can have one laid over it, by name:
//   GAME.open({ event }, done) · GAME.open({ doors }, done) · GAME.open({ service, offers }, done) · GAME.open({ reward }, done) · GAME.open({ cards }, done)
//   GAME.open({ gear }, done) (all as Run.open takes them) and GAME.open({ character: true }, done). `done(choices, S)` is called when all of it is closed.
//   GAME.character(on) shows or hides the character as a sheet over whatever is on the screen, a fight included. The key C does the same.
// start(el, { ..., onChoice(choice, S) }) hears every choice the player makes on a sheet (the choice is what Run writes to S.last).
(function (root) {
'use strict';
const doc = root.document, K = root.Kit, esc = K.esc;
const DESIGN = { w: 1600, h: 900, minW: 1600, minH: 880 };   // the layout is 1600 wide; smaller windows scale it down whole
const NODE = { gate: ['fight', 'The gate'], fight: ['fight', 'A fight'], boss: ['skull', 'The way out'], door: ['doors', 'Three doors'], service: ['shop', 'A service'], unknown: [null, 'Unknown'], gone: ['tick', ''] };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---------------------------------------------------------------------------------------------------- symbols of these screens
// Drawn as the kit draws its own: 24 by 24, in line. A name the table does not hold is asked of the kit.
const FRAME = '<path d="M7 3.5h10v17H7z"/>', DAGGER = '<path d="M12 21.5 9.8 12h4.4zM8 12h8M12 12V6.2"/><circle cx="12" cy="4.7" r="1.4"/>';
const SYMBOLS = {
  upgrade: FRAME + '<path d="M12 16.5v-8M9 11.5l3-3 3 3"/>', remove: FRAME + '<path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/>', held: FRAME + '<path d="M9.8 13V11a2.2 2.2 0 014.4 0v2M9 13h6v3.8H9z"/>',
  mend: '<path d="M5.5 10h13l2 10h-17zM9 10V7.5a3 3 0 016 0V10"/><path d="M8.5 15l2.5 2.5 4.5-5"/>',
  leave: '<circle cx="9" cy="7.5" r="3"/><path d="M3.5 19.5c0-3.6 2.4-6 5.5-6 1.2 0 2.3.4 3.2 1M14.5 17.5h6M18 15l2.5 2.5L18 20"/>', foul: DAGGER,
  // the schools
  's-oath': '<path d="M12 2.5l1.6 2.2v10.2h-3.2V4.7zM7.5 15h9M12 15v4.2"/><circle cx="12" cy="20.4" r="1.2"/>',
  's-counter': '<path d="M4 20.5V8.5h3.2V6h3.2v2.5h3.2V6h3.2v2.5H20v12zM4 12.5h16M4 16.5h16M9.5 12.5v4M14.5 8.5v4M14.5 16.5v4"/>',
  's-quick': '<path d="M4.5 14 12 3.5M8.5 18.5 17 6M13 20.5l6.5-9.5"/>', 's-foul': DAGGER, 's-faith': '<path d="M12 3.5v17M7.5 8.5h9M8 20.5h8"/>',
  's-blood': '<path d="M12 3.5c2.4 4 5 6.5 5 9.3a5 5 0 01-10 0c0-2.8 2.6-5.3 5-9.3zM9.5 12.5h5M9.5 15h3.5"/>', 's-any': '<path d="M12 3.5l7 4v9l-7 4-7-4v-9z"/><circle cx="12" cy="12" r="2.6"/>',
};
const ic = (n, cls) => SYMBOLS[n] ? `<svg class="ic k-${n}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${SYMBOLS[n]}</svg>` : K.icon(n, cls);
const SLOT_IC = { hand: 'hand', off: 'guard', body: 'armour', feet: 'feet', charm: 'charm', pack: 'pack' };
const schoolIc = id => SYMBOLS['s-' + id] ? 's-' + id : 's-any';
const skulls = n => `<span class="skulls"${K.tip({ h: 'Danger', t: ['1 skull: a fight a fresh character should win.', '3 skulls: a fight that can kill you.'][n > 2 ? 1 : 0] })}>${[0, 1, 2].map(i => ic('skull', i < n ? '' : 'off')).join('')}</span>`;
// a price or a gain written in words gets its symbol: "4 coin", "3 Health", "1 Nerve"
const WORD = { coin: ['coin', 'k-coin', 'coin'], body: ['body', 'k-body', 'Health'], health: ['body', 'k-body', 'Health'], nerve: ['nerve', 'k-nerve', 'Nerve'] };
const marked = html => html.replace(/(^|[\s(>])(\d+) (coin|Body|Health|Nerve)\b/g, (m, a, n, w) => { const s = WORD[w.toLowerCase()]; return `${a}${ic(s[0], s[1])} <b class="num">${n}</b> ${s[2]}`; });

// ---------------------------------------------------------------------------------------------------- what opens from a tile
// Gear, a follower, a trait, a school and an enemy explain themselves from their tile: the thing whole, and the card it brings beside it.
// The kit asks every page for what it does not know itself; the game that is on the screen answers.
const LIVE = { D: null, S: () => null, slots: {} };
const para = (t, cls) => t ? `<p${cls ? ` class="${cls}"` : ''}>${K.rich(String(t), { tips: false })}</p>` : '';
const beside = (cardId, html) => cardId && root.Fight.CARDS[cardId] ? `<div>${K.card({ id: cardId }, LIVE.S(), { tips: false })}</div><div class="side">${html}</div>` : html;
K.tip.use(spec => { const D = LIVE.D, S = LIVE.S(); if (!D || !spec || typeof spec !== 'object') return null;
  if (spec.rvGear) { const G = D.gear[spec.rvGear]; if (!G) return null; const slot = LIVE.slots[G.slot] || G.slot, old = S && S.me && S.me.gear[G.slot] && S.me.gear[G.slot] !== G.id ? D.gear[S.me.gear[G.slot]] : null;
    return beside(spec.card, `<h4>${esc(G.name)}</h4><span class="k">${esc(K.RARITY[G.tier] || '')} gear · ${esc(slot)} slot</span>${para(G.text)}${old ? `<p class="no">It replaces ${esc(old.name)} in your ${esc(slot)} slot.</p>` : ''}${para(G.line, 'foot')}`); }
  if (spec.rvFollower) { const G = D.followers[spec.rvFollower]; return G ? beside(spec.card, `<h4>${esc(G.name)}</h4><span class="k">Follower</span>${para(G.text)}${para(spec.t)}${para(G.line, 'foot')}`) : null; }
  if (spec.rvTrait) { const G = D.traits[spec.rvTrait]; return G ? beside(spec.card, `<h4>${ic('trait')}${esc(G.name)}</h4><span class="k">Trait</span>${para(G.text)}${para(spec.t)}${para(G.line, 'foot')}`) : null; }
  if (spec.rvSchool) { const G = D.schools[spec.rvSchool]; return G ? `<h4>${ic(schoolIc(spec.rvSchool))}${esc(G.name)}</h4><span class="k">School</span>${para(spec.t)}${para(G.line)}${para(G.plays)}${para(G.beats, 'foot')}` : null; }
  if (spec.rvFoe) { const G = D.foes[spec.rvFoe]; return G ? `<h4>${ic('fight')}${esc(G.name)}</h4><span class="k">A fight</span>${[].concat(spec.t || []).map(t => para(t)).join('')}${para(G.line, 'foot')}` : null; }
  return null; });

function start(el, opts) {
  const R = root.Run, X = root.Fight, D = opts.data, A = opts.art || (() => null), store = opts.store || { load: () => null, save() {}, clear() {} };
  let S = null, fight = null, ui = { sel: null, sheet: null, hero: Object.keys(D.heroes)[0], seen: null };
  const rv = doc.createElement('div'); rv.className = 'rv'; el.appendChild(rv);
  K.config({ art: opts.art, state: () => S }); if (D.glossary && K.learn) K.learn(D.glossary);   // the words of the game, so that every term explains itself
  LIVE.D = D; LIVE.S = () => S; LIVE.slots = R.SLOTS;
  const danger = id => { const f = D.foes[id]; return f ? Math.max(1, Math.min(3, f.stage || 1)) : 0; };
  const fig = (id, mul, o) => K.figure(id, mul, o);
  const gl = key => K.gloss(key) ? key : null;   // a word explains itself where the glossary holds it
  const cardsOf = G => [].concat(G.card || [], G.cards || []).filter(id => X.CARDS[id]);
  const attrName = a => R.ATTRS[a] || a;
  const attrTip = a => gl(a) || { h: attrName(a), k: 'Attribute' };

  // ------------------------------------------------------------------------------------------------ tiles: one for each thing given, paid or asked
  // a picture in a square, with a symbol behind it for when there is no picture or the picture does not load (the kit then marks its holder: noart)
  const px = (src, w, h, mul, sym, crop) => `${src ? `<span class="px"${crop ? ` style="left:${crop[0]}px;top:${crop[1]}px"` : ''}>${K.pix(src, w, h, mul)}</span>` : ''}<span class="fb">${ic(sym)}</span>`;
  const box = (cls, inner, cap, tip, tag) => `<span class="tl ${cls}"${K.tip(tip)}><span class="sq">${inner}${tag ? `<i class="tg">${tag}</i>` : ''}</span>${cap ? `<span class="cap">${cap}</span>` : ''}</span>`;
  const gearSpec = id => { const G = D.gear[id] || {}, c = cardsOf(G)[0]; return Object.assign({ rvGear: id }, c ? { card: c } : null); };
  const cardTile = (id, up, o) => { o = o || {}; if (!X.CARDS[id]) return ''; const ref = { id, up: !!up }, C = X.def(ref);
    return `<span class="tl c${o.bad ? ' bad' : ''}${o.dim ? ' dim' : ''}"${K.tip({ card: id, up: !!up, t: o.t })}><span class="cd">${K.card(ref, S, { tips: false })}${o.n > 1 ? `<i class="tg n">×${o.n}</i>` : ''}${o.tag ? `<i class="tg">${o.tag}</i>` : ''}</span><span class="cap">${esc(C.name)}</span></span>`; };
  // a card face down: its rarity is told by its colour, its name is not
  const backTile = (tier, cap, text) => `<span class="tl c back r${tier == null ? 'x' : tier}"${K.tip({ h: cap, k: 'Not shown until you take it', t: text })}><span class="cd">${K.back({ scale: .25 })}</span><span class="cap">${esc(cap)}</span></span>`;
  const gearTile = (id, o) => { o = o || {}; const G = D.gear[id]; if (!G) return ''; const src = G.art ? A('item', G.art, G.tier) : null;
    return `<span class="tl g r${G.tier || 0}${o.dim ? ' dim' : ''}"${K.tip(gearSpec(id))}><span class="sq pic">${px(src, 96, 96, .5, SLOT_IC[G.slot] || 'pack')}${o.tag ? `<i class="tg">${o.tag}</i>` : ''}</span><span class="cap">${esc(G.name)}</span></span>`; };
  const gearBack = (tier, cap, text) => box(`g back r${tier == null ? 'x' : tier}`, ic('armour'), esc(cap), { h: cap, k: 'Not shown until you take it', t: text });
  const followerTile = (id, o) => { o = o || {}; const G = D.followers[id]; if (!G) return ''; const c = cardsOf(G)[0], src = G.who ? A('figure', G.who) : null;
    return `<span class="tl f${o.dim ? ' dim' : ''}${o.bad ? ' bad' : ''}"${K.tip(Object.assign({ rvFollower: id, t: o.t }, c ? { card: c } : null))}><span class="sq pic por">${px(src, 96, 128, 1, 'companion', [-21, -8])}${o.tag ? `<i class="tg">${o.tag}</i>` : ''}</span><span class="cap">${esc(G.name)}</span></span>`; };
  const traitTile = (id, o) => { o = o || {}; const G = D.traits[id]; if (!G) return ''; const c = cardsOf(G)[0];
    return `<span class="tl t${o.dim ? ' dim' : ''}"${K.tip(Object.assign({ rvTrait: id, t: o.t }, c ? { card: c } : null))}><span class="sq">${ic('trait')}${o.tag ? `<i class="tg">${o.tag}</i>` : ''}</span><span class="cap">${esc(G.name)}</span></span>`; };
  const schoolTile = (id, t) => { const G = D.schools[id]; return G ? `<span class="tl s sc-${esc(id)}"${K.tip({ rvSchool: id, t })}><span class="sq">${ic(schoolIc(id))}</span><span class="cap">${esc(G.name)}</span></span>` : ''; };
  const group = (head, body, cls, tip) => `<span class="grp${cls ? ' ' + cls : ''}"><span class="gh"${K.tip(tip)}>${head}</span><span class="gbody">${body || '<span class="nil">Nothing</span>'}</span></span>`;
  const CARRY = { noGate: 'No fight at the next gate', gateIdle: 'A slow start at the next gate', noHeal: 'No healing', noDread: 'No Dread' };
  // one thing of the list Run.gives returns
  function tile(it) { const n = it.n, sg = K.signed, val = (sym, kc, num, cap, word) => box(`v ${kc}${it.bad ? ' bad' : ''}`, `${ic(sym)}<b>${num}</b>`, cap, { h: cap, t: it.text, words: word && gl(word) ? [word] : undefined });
    const sign = (sym, cap, cls, tag) => box(`i${cls ? ' ' + cls : ''}${it.bad ? ' bad' : ''}`, ic(sym), esc(cap), { h: cap, t: it.text }, tag);
    switch (it.k) {
      case 'coin': return val('coin', 'k-coin', sg(n), 'Coin', 'coin');
      case 'body': return val('body', 'k-body', sg(n), 'Health', 'health');
      case 'max': return val('max', 'k-body', sg(n), 'Greatest Health', 'health');
      case 'nerve': return val('nerve', 'k-nerve', it.full ? 'All' : sg(n), 'Nerve', 'nerve');
      case 'nerveMax': return val('nerve', 'k-nerve', sg(n), 'Greatest Nerve', 'nerve');
      case 'attr': return val(it.id, 'k-attr', sg(n), esc(attrName(it.id)), it.id);
      case 'card': return it.id ? cardTile(it.id, it.up) : backTile(it.tier, `${K.RARITY[it.tier || 0]} card`, it.text);
      case 'burden': return it.id ? cardTile(it.id, false, { n, bad: true }) : box('i bad', ic('burden'), esc(plural(n, 'Burden')), { h: plural(n, 'Burden'), t: it.text, words: gl('burden') ? ['burden'] : undefined });
      case 'cards': { const body = it.ids ? it.ids.map((id, j) => cardTile(id, it.ups && it.ups[j])).join('') : it.tiers ? it.tiers.map(t => backTile(t, `${K.RARITY[t]} card`, it.text)).join('') : Array.from({ length: n }, () => backTile(null, it.type ? `${it.type} card` : 'A card', it.text)).join('');
        return group(n > 1 ? `Choose 1 of ${n} cards` : 'A card on offer', body, 'pickof', { h: n > 1 ? `Choose 1 of ${n} cards` : 'A card on offer', t: it.text }); }
      case 'gear': return it.id ? gearTile(it.id) : gearBack(it.tier, `${K.RARITY[it.tier || 0]} gear`, it.text);
      case 'gears': { const body = it.ids ? it.ids.map(id => gearTile(id)).join('') : it.tiers ? it.tiers.map(t => gearBack(t, `${K.RARITY[t]} gear`, it.text)).join('') : Array.from({ length: n }, () => gearBack(null, it.slot && R.SLOTS[it.slot] ? `${R.SLOTS[it.slot]} gear` : 'Gear', it.text)).join('');
        const head = n === 1 ? 'Gear on offer' : it.take > 1 ? `Choose up to ${it.take} of ${n}` : `Choose 1 of ${n}`; return group(head, body, 'pickof', { h: head, t: it.text }); }
      case 'follower': return it.id ? followerTile(it.id) : sign('companion', 'A follower');
      case 'unfollow': return followerTile(it.id, { tag: 'Leaves', bad: true, t: it.text });
      case 'dismiss': return sign('leave', '1 follower leaves');
      case 'trait': return it.id ? traitTile(it.id) : sign('trait', 'A trait');
      case 'untrait': return traitTile(it.id, { tag: 'Lost', dim: true, t: it.text });
      case 'remove': return sign('remove', `Remove ${it.burden === 'only' ? plural(n, 'Burden') : plural(n, 'card')}`, 'good');
      case 'upgrade': return sign('upgrade', `Upgrade ${plural(n, 'card')}`, 'good');
      case 'hold': return sign('held', 'Make 1 card Held', 'good');
      case 'mend': { const name = it.id === 'any' ? 'Burden' : (X.CARDS[it.id] || { name: it.id }).name; return sign('mend', n === 'all' ? `Every ${name}` : `${n} ${name}${n === 1 ? '' : 's'}`, 'good', 'Removed'); }
      case 'schools': return sign('s-any', 'A new school');
      case 'school': return it.id ? schoolTile(it.id, it.text) : sign('s-any', 'A new school');
      case 'carry': return sign('flag', CARRY[it.id] || 'At the next place');
      case 'fight': { const f = it.foe && D.foes[it.foe], src = f && f.fig ? A('figure', f.fig) : null, cap = it.none ? 'No fight' : f ? f.name : 'A fight', t = [it.text].concat(it.rules || []);
        const me = f ? `<span class="tl fo bad"${K.tip({ rvFoe: it.foe, t })}><span class="sq pic por">${px(src, 96, 128, 1, 'fight', [-21, -8])}</span><span class="cap">${esc(cap)}</span></span>` : box(`i fo${it.none ? '' : ' bad'}`, ic(it.none ? 'none' : 'fight'), esc(cap), { h: cap, t });
        return me + (it.win && it.win.length ? group('If you win', tiles(it.win), 'win') : ''); }
      case 'chance': { const p = Math.round(it.p * 100); return `<span class="alt">${group(`${p} in 100`, tiles(it.yes), 'odds', { h: `${p} in 100`, t: `This happens ${p} times in 100.` })}${group(`${100 - p} in 100`, tiles(it.no), 'odds', { h: `${100 - p} in 100`, t: `This happens ${100 - p} times in 100.` })}</span>`; }
      case 'test': { const name = attrName(it.attr), t = { h: `A test of ${name}`, t: it.text };
        return `<span class="alt">${group(`${ic(it.attr)} ${esc(name)} ${it.n} or more`, tiles(it.yes), it.pass ? 'now' : 'not', t)}${group(`${ic(it.attr)} ${esc(name)} below ${it.n}`, tiles(it.no), it.pass ? 'not' : 'now', t)}</span>`; }
      case 'pick': { const plain = ['coin', 'body', 'max', 'nerve', 'nerveMax', 'attr', 'card', 'gear', 'follower', 'trait', 'remove', 'upgrade', 'hold', 'mend', 'burden', 'school', 'carry'], one = o => o.items.filter(x => x.k !== 'need' && x.k !== 'law');
        // a further choice between single things is one row of tiles: each tile is one of the choices, and says so when it opens
        if (it.options.length > 1 && it.options.every(o => one(o).length === 1 && plain.includes(one(o)[0].k) && !o.lack)) return group(`Then choose 1 of ${it.options.length}`, it.options.map(o => tile(Object.assign({}, one(o)[0], { text: `${o.label}. ${one(o)[0].text}` }))).join(''), 'or', { h: `Then choose 1 of ${it.options.length}`, t: it.text });
        return `<span class="alt then"><span class="thenl">Then you choose 1</span>${it.options.map(o => group(esc(o.label), tiles(o.items), o.lack ? 'or not' : 'or', { h: o.label, t: [o.hint, o.lack].filter(Boolean) })).join('')}</span>`; }
      default: return ''; } }
  function tiles(items) { return (items || []).map(tile).join(''); }
  // what an option asks of the character: one plate for each, in green where the character meets it and in red where not
  function asks(items) { const cost = k => items.some(x => x.k === k && x.n < 0);
    const l = items.filter(x => x.k === 'need' && !((x.what === 'coin' || x.what === 'nerve') && cost(x.what)) && !(x.what === 'body' && x.met)).map(x => { const cls = `ask${x.met ? ' met' : ' unmet'}${x.what === 'foul' ? ' foul' : ''}`, mark = ic(x.met ? 'tick' : 'none', 'rvmark');
      if (x.what === 'foul') return `<span class="${cls}"${K.tip({ h: 'Foul', t: x.text, words: gl('foul') ? ['foul'] : undefined })}>${ic('foul')}Foul</span>`;
      if (x.what === 'attr') return `<span class="${cls}"${K.tip({ h: `Needs ${attrName(x.id)} ${x.n}`, t: `You have ${attrName(x.id)} ${S.me.attr[x.id] || 0}.`, words: gl(x.id) ? [x.id] : undefined })}>${ic(x.id)}${esc(attrName(x.id))} ${x.n}${mark}</span>`;
      if (x.what === 'trait' || x.what === 'notTrait') { const G = D.traits[x.id] || { name: x.id }; return `<span class="${cls}"${K.tip({ rvTrait: x.id, t: x.text })}>${ic('trait')}${x.what === 'notTrait' ? 'Not ' : ''}${esc(G.name)}${mark}</span>`; }
      if (x.what === 'coin' || x.what === 'nerve' || x.what === 'body') return `<span class="${cls}"${K.tip({ h: 'Needed', t: x.text })}>${ic(x.what, 'k-' + x.what)}${esc(x.text.replace(/^Needs /, '').replace(/\.$/, ''))}${mark}</span>`;
      return `<span class="${cls}"${K.tip({ h: 'Needed', t: x.text })}>${esc(x.text.replace(/^Needs /, '').replace(/\.$/, '').replace(/^./, c => c.toUpperCase()))}${mark}</span>`; });
    return l.length ? `<span class="asks">${l.join('')}</span>` : ''; }
  const givesOf = (o, veil) => { const items = R.gives(S, o, { veil: !!veil }); return { items, asks: asks(items), tiles: tiles(items) }; };
  // what happened, as the rules report it (the `out` of a result), drawn with the same tiles
  function outTiles(out) { const worded = fx => tile(R.gives(S, { fx: [fx] })[0] || {}), l = (out || []).map(o => { const name = id => (X.CARDS[id] || { name: id }).name;
      switch (o.k) {
        case 'coin': case 'body': case 'max': case 'nerve': case 'nerveMax': return o.n ? worded([o.k, o.n]) : '';
        case 'attr': return o.n ? worded(['attr', o.id, o.n]) : '';
        case 'card': return cardTile(o.id, o.up, { tag: 'Added' });
        case 'burden': return cardTile(o.id, false, { n: o.n, bad: true, tag: 'Added' });
        case 'mended': case 'lost': return cardTile(o.id, o.up, { tag: 'Removed', dim: true, t: `${name(o.id)} is removed from your deck.` });
        case 'left': return cardTile(o.id, o.up, { tag: 'Left here', dim: true, t: `${name(o.id)} is no longer in your deck.` });
        case 'upgraded': return cardTile(o.id, true, { tag: 'Upgraded' });
        case 'held': return cardTile(o.id, o.up, { tag: 'Held', t: `${name(o.id)} is Held from now on.` });
        case 'gear': return gearTile(o.id);
        case 'dropped': return gearTile(o.id, { tag: 'Put down', dim: true });
        case 'follower': return followerTile(o.id, { tag: 'Joined' });
        case 'trait': return traitTile(o.id);
        case 'untrait': return traitTile(o.id, { tag: 'Lost', dim: true });
        case 'school': return schoolTile(o.id, 'This school is open to you now. Its cards are among the cards you are offered.');
        default: return ''; } }).join(''), says = (out || []).filter(o => o.say).map(o => `<p class="say">${esc(o.say)}</p>`).join('');
    return (l ? `<div class="gives outs">${l}</div>` : '') + says; }
  const banner = (kind, mul) => { const src = A('place', kind); return src ? K.pix(src, 364, 150, mul || 1, 'ban') : `<div class="ban none"></div>`; };

  // ------------------------------------------------------------------------------------------------ the side panel: who you are
  const schoolBadge = id => { const G = D.schools[id] || { name: id }; return `<span class="sbadge sc-${esc(id)}"${K.tip({ rvSchool: id })}>${ic(schoolIc(id))}</span>`; };
  const stat = (sym, kc, num, label, tip, act) => `<span class="stat${act ? ' can' : ''}"${act ? ` data-do="${act}" role="button"` : ''}${K.tip(tip)}><span>${ic(sym, kc)}<b>${num}</b></span><i>${label}</i></span>`;
  // the inventory: one square for each slot the game has. A filled square shows the piece; an empty one shows what the slot is for.
  // `size` is the side of the square (80 in the panel); `named` writes the name of the piece and of the slot under it (the character sheet).
  function gearSlot(s, size, named) { const id = S.me.gear[s], G = id && D.gear[id], src = G && G.art ? A('item', G.art, G.tier) : null, z = size || 80, st = size ? ` style="width:${z}px;height:${z}px"` : '';
    const sq = G ? `<span class="gslot full pic r${G.tier || 0}"${st}${K.tip(gearSpec(id))}>${px(src, 96, 96, (z - 2) / 96, SLOT_IC[s] || 'pack')}<em>${esc(G.name)}</em></span>`
      : `<span class="gslot empty"${st}${K.tip({ h: `${R.SLOTS[s]} slot`, k: 'Gear', t: `You carry nothing in your ${R.SLOTS[s]} slot.` })}>${ic(SLOT_IC[s] || 'pack')}<em>${esc(R.SLOTS[s])}</em></span>`;
    return named ? `<span class="named${G ? ` r${G.tier || 0}` : ' none'}">${sq}<b>${G ? esc(G.name) : 'Nothing'}</b><i>${esc(R.SLOTS[s])}</i></span>` : sq; }
  function followerSlot(f, size, named) { const G = f && D.followers[f], z = size || 58, st = size ? ` style="width:${z}px;height:${z}px"` : '', mul = z / 58;
    const sq = !G ? `<span class="fslot empty"${st}${K.tip({ h: 'Room for a follower', k: 'Follower', t: 'You can lead 1 follower, and 1 more for every 2 points of Presence.' })}>${ic('companion')}</span>`
      : `<span class="fslot full pic por"${st}${K.tip(Object.assign({ rvFollower: f }, cardsOf(G)[0] ? { card: cardsOf(G)[0] } : null))}>${px(G.who ? A('figure', G.who) : null, 96, 128, mul, 'companion', [-(96 * mul - z) / 2, -8 * mul])}<em>${esc(G.name)}</em></span>`;
    return named ? `<span class="named${G ? '' : ' none'}">${sq}<b>${G ? esc(G.name) : 'Nobody'}</b></span>` : sq; }
  const healthRow = m => `<div class="health"><div class="hl"><span class="t-label"${K.tip(gl('health'))}>Health</span><span class="barnum">${K.val('body', `${Math.max(0, m.body)} / ${m.max}`, { tip: gl('health') })}</span></div>${K.bar(Math.max(0, m.body), m.max, { me: 1 })}</div>`;
  const nerveRow = m => `<div class="row">${ic('nerve', 'k-nerve')}<span class="term"${K.tip(gl('nerve'))}>Nerve</span>${K.pips(m.nerve, m.nerveMax)}</div>`;
  const statsRow = (m, b, deck) => `<div class="stats">${stat('coin', 'k-coin', m.coin, 'Coin', gl('coin'))}${stat('card', '', m.deck.length, 'Fight deck', { h: 'Your fight deck', t: `${plural(m.deck.length, 'card')}.${deck ? ' Select this to see every card.' : ''}` }, deck ? 'deck' : null)}${stat('burden', 'k-wound', b, b === 1 ? 'Burden' : 'Burdens', gl('burden'))}</div>`;
  function side() { const m = S.me, b = R.burdens(S).length, cap = m.followers.length + Math.max(0, R.room(S));
    return `<aside class="rv-side"><div class="whoami">${fig(m.fig, 1)}<div class="meinfo"><div class="t-name who">${esc(m.name)}</div><div class="t-label">Schools</div><div class="schools">${m.schools.map(schoolBadge).join('')}</div></div></div>
      ${healthRow(m)}<div class="scroll">
      ${nerveRow(m)}
      ${statsRow(m, b, true)}
      <h3>Attributes</h3><div class="attrs">${Object.keys(R.ATTRS).map(a => `<span class="attr"${K.tip(attrTip(a))}>${ic(a)}<i>${esc(attrName(a).slice(0, 3))}</i><b>${m.attr[a] || 0}</b></span>`).join('')}</div>
      ${m.traits.length ? `<h3>Traits</h3><div class="traits">${m.traits.map(t => { const G = D.traits[t] || { name: t }, c = cardsOf(G)[0]; return `<span class="trait"${K.tip(Object.assign({ rvTrait: t }, c ? { card: c } : null))}>${ic('trait')}${esc(G.name)}</span>`; }).join('')}</div>` : ''}
      <h3>Gear</h3><div class="inv">${Object.keys(R.SLOTS).map(s => gearSlot(s)).join('')}</div>
      <h3>Followers<span>${m.followers.length} of ${cap}</span></h3><div class="fols">${Array.from({ length: Math.max(cap, 1) }, (_, i) => followerSlot(m.followers[i])).join('')}</div></div>
      <div class="foot">${K.btn('Character <span class="key">C</span>', { quiet: true, attrs: 'data-do="character"' })}${K.btn('Menu', { quiet: true, attrs: 'data-do="menu"' })}</div></aside>`; }
  // the character as a sheet of its own: the same things as the panel, larger and with their names, to lay over any screen (a fight included)
  function characterSheet(still) { const m = S.me, b = R.burdens(S).length, cap = m.followers.length + Math.max(0, R.room(S));
    const school = s => { const C = D.schools[s] || { name: s }; return `<div class="sch">${schoolBadge(s)}<div><b>${esc(C.name)}</b><span>${esc(C.line || '')}</span></div></div>`; };
    const trait = t => { const G = D.traits[t] || { name: t }, c = cardsOf(G)[0]; return `<div class="ctrait"><span class="trait"${K.tip(Object.assign({ rvTrait: t }, c ? { card: c } : null))}>${ic('trait')}${esc(G.name)}</span><p>${K.rich(G.text || '', { tips: false })}</p></div>`; };
    return K.sheet({ title: esc(m.name), sub: 'Your character', style: 'width:1080px', body: `<div class="rv-char"><div class="cleft">${fig(m.fig, 2)}${healthRow(m)}${nerveRow(m)}${statsRow(m, b, !still)}</div>
      <div class="cright"><h3>Schools</h3><div class="cschools">${m.schools.map(school).join('')}</div>
        <h3>Attributes</h3><div class="attrs">${Object.keys(R.ATTRS).map(a => `<span class="attr"${K.tip(attrTip(a))}>${ic(a)}<i>${esc(attrName(a))}</i><b>${m.attr[a] || 0}</b></span>`).join('')}</div>
        ${m.traits.length ? `<h3>Traits</h3><div class="ctraits">${m.traits.map(trait).join('')}</div>` : ''}
        <h3>Gear</h3><div class="cinv">${Object.keys(R.SLOTS).map(s => gearSlot(s, 104, true)).join('')}</div>
        <h3>Followers<span>${m.followers.length} of ${cap}</span></h3><div class="cfols">${Array.from({ length: Math.max(cap, 1) }, (_, i) => followerSlot(m.followers[i], 104, true)).join('')}</div></div></div>` }); }

  // ------------------------------------------------------------------------------------------------ the title: who takes the road
  function title() { const saved = store.load(), H = D.heroes[ui.hero];
    const school = s => { const C = D.schools[s] || { name: s }; return `<div class="sch">${schoolBadge(s)}<div><b>${esc(C.name)}</b><span>${esc(C.line || '')}</span></div></div>`; };
    return `<div class="rv-title"><header><h1>GRAVITAS</h1><span class="sub">A road with no end, and three ways to walk it</span></header>
      <div class="heroes">${Object.entries(D.heroes).map(([id, h]) => `<button type="button" class="hero${id === ui.hero ? ' on' : ''}" data-do="hero:${id}">${fig(h.fig, 1.5)}<span class="t-name">${esc(h.name)}</span><span class="fl">${esc(h.line || '')}</span>
        <span class="vals">${K.val('body', h.body, { tip: gl('health'), label: 'Health' })}${K.val('coin', h.coin, { tip: gl('coin'), label: 'coin' })}<span class="hsch">${(h.schools || []).map(schoolBadge).join('')}</span></span></button>`).join('')}</div>
      <div class="about"><div><div class="t-label">Attributes</div><div class="attrs">${Object.keys(R.ATTRS).map(a => `<span class="attr"${K.tip(attrTip(a))}>${ic(a)}<i>${esc(attrName(a).slice(0, 3))}</i><b>${H.attr[a] || 0}</b></span>`).join('')}</div>
          <div class="t-label" style="margin-top:18px">Begins with</div><div class="minis">${Object.entries(H.deck.concat(startCards(H)).reduce((a, id) => (a[id] = (a[id] || 0) + 1, a), {})).map(([id, n]) => K.mini({ id }, null, { n })).join('')}</div></div>
        <div><div class="t-label">${plural(H.schools.length, 'school')} open to this character</div>${H.schools.map(school).join('')}</div>
        <div><div class="t-label">What is hard</div><p class="hard">${esc(H.hard || '')}</p></div></div>
      <div class="go">${saved && !saved.over ? K.btn(`Go on: ${esc(saved.me.name)}, ${plural(saved.depth, 'place')} in`, { attrs: 'data-do="resume"' }) : ''}${K.btn(`Take the road as ${esc(H.name)}`, { quiet: !!(saved && !saved.over), attrs: 'data-do="begin"' })}</div>
      <p class="small">An early build. Pictures are placeholders. The game saves itself after every step.</p></div>`; }
  const startCards = H => [].concat((H.gear || []).flatMap(g => cardsOf(D.gear[g] || {})), (H.traits || []).flatMap(t => cardsOf(D.traits[t] || {})), (H.followers || []).flatMap(f => cardsOf(D.followers[f] || {})));

  // ------------------------------------------------------------------------------------------------ three roads
  function roads() { const been = S.been.map(k => (D.places[k] || {}).name || k);
    return `<div class="rv-roads"><div class="t-label">${S.depth ? plural(S.depth, 'place') + ' behind you' : 'The start of the road'}</div><h2 class="big">Three roads lead on</h2><p class="fl">Each takes you to its place, and each place has a law of its own.</p>
      <div class="ways">${S.roads.map((r, i) => { const P = D.places[r.kind], f = D.foes[r.gate] || {};
        return `<div class="way">${banner(r.kind)}<div class="t-label kind">${esc(P.name)} ${skulls(P.danger || 1)}</div><h3>${esc(r.name)}</h3><p class="fl">${esc(P.line || '')}</p>
          <div class="sec"><div class="t-label">At the gate</div><div class="gate">${fig(f.fig, .75)}<div><div class="t-name">${esc(f.name || 'Nobody')}</div><p>${esc(f.line || '')}</p>${skulls(danger(r.gate))}</div></div></div>
          <div class="sec law"><div class="t-label">The law of the place</div><div class="lawname">${esc(P.lawName || '')}</div><p>${K.rich(P.law || '')}</p></div>
          ${K.btn('Take this road', { quiet: true, attrs: `data-do="road:${i}"` })}</div>`; }).join('')}</div>
      <div class="trail"><span class="t-label">The road so far</span>${been.length ? been.slice(-6).map(n => `<span>${esc(n)}</span>`).join('') : '<span>Nothing yet. That changes.</span>'}</div>
      ${S.note && S.note.length ? `<div class="notes">${outTiles(S.note)}</div>` : ''}</div>`; }

  // ------------------------------------------------------------------------------------------------ a place: its map
  const nodeKind = n => n.type === 'go' ? n.step : n.type;
  const nodeName = (pl, P, ci, ni, n) => n.type === 'gate' ? P.gateAt || 'The Gate' : n.type === 'boss' ? P.wayoutAt || 'The Way Out' : n.type === 'fight' ? ((P.fightsAt || [])[(ci + ni) % Math.max(1, (P.fightsAt || []).length)] || 'A Fight') : n.name || '';
  function placeScreen() { const pl = S.place, P = D.places[pl.kind], L = R.law(S), n = pl.cols.length, open = !S.modal && !pl.busy && pl.at < n;
    const W = 1196, Hh = 350, cx = i => n === 1 ? W / 2 : 92 + i * (W - 184) / (n - 1), cy = (k, j) => k === 1 ? 180 : k === 2 ? [116, 250][j] : [82, 182, 282][j];
    const pos = (i, j) => [cx(i), cy(pl.cols[i].nodes.length, j)];
    let lines = '';
    for (let i = 0; i + 1 < n; i++) pl.cols[i].nodes.forEach((a, j) => pl.cols[i + 1].nodes.forEach((b, k) => { const [x1, y1] = pos(i, j), [x2, y2] = pos(i + 1, k), walked = a.done && (b.done || (i + 1 === pl.at && pl.pos === k && pl.busy)), ahead = a.done && i + 1 === pl.at;
      if (i < pl.at && !a.done) return; lines += `<path d="M${x1} ${y1}L${x2} ${y2}" class="${walked ? 'walked' : ahead ? 'ahead' : ''}"/>`; }));
    if (ui.sel == null || !open || !pl.cols[pl.at].nodes[ui.sel]) ui.sel = open ? 0 : null;
    const nodes = pl.cols.map((c, i) => c.nodes.map((x, j) => { const [px, py] = pos(i, j), kind = nodeKind(x), can = open && i === pl.at, sel = can && ui.sel === j, gone = i < pl.at && !x.done, f = x.foe && D.foes[x.foe];
      return `<button type="button" class="nd k-${kind}${x.done ? ' done' : ''}${can ? ' can' : ''}${sel ? ' sel' : ''}${gone ? ' gone' : ''}${x.type === 'boss' ? ' out' : ''}" style="left:${px}px;top:${py}px"${can ? ` data-do="sel:${j}"` : ' disabled'}>${x.done ? ic('tick') : NODE[kind][0] ? ic(NODE[kind][0]) : '?'}</button>
        <div class="ndl${can || x.done ? ' on' : ''}${gone ? ' gone' : ''}" style="left:${px}px;top:${py + (x.type === 'boss' ? 48 : 40)}px">${esc(nodeName(pl, P, i, j, x))}${f && !x.done ? `<br>${skulls(danger(x.foe))}` : ''}</div>`; }).join('')).join('');
    const heads = pl.cols.map((c, i) => `<div class="colh${i === pl.at ? ' on' : ''}" style="left:${cx(i)}px">${i + 1} · ${c.type === 'gate' ? 'Arrive' : c.type === 'go' ? 'A place to go' : c.type === 'fight' ? 'A fight' : c.type === 'wayout' ? 'The way out' : 'Last call'}</div>`).join('');
    return `<div class="rv-place"><div class="phead">${banner(pl.kind, 2)}<div class="ptext"><div class="t-label">${esc(P.name)} · a stay of ${n} steps ${skulls(P.danger || 1)}</div><h2 class="big">${esc(pl.name)}</h2><p class="fl">${esc(P.line || '')}</p>
        <div class="law"><div class="t-label">The law of the place · ${esc(P.lawName || '')}</div><p>${K.rich(P.law || '')}</p>${lawState(pl, L)}</div></div></div>
      <div class="pmap"><svg viewBox="0 0 ${W} ${Hh}">${lines}</svg>${heads}${nodes}</div>
      ${open ? detail(pl, P, L) : `<div class="detail idle"><p class="fl">${S.modal ? '' : 'The road goes on.'}</p></div>`}</div>`; }
  // what the law has counted so far, where a law counts
  function lawState(pl, L) { const v = pl.vars || {}, bits = [];
    if (L.buyOff) bits.push(v.bought ? 'You have bought off 1 fight here. No other fight here can be bought off.' : `You can buy off 1 fight here for ${ic('coin', 'k-coin')} <b>${L.buyOff(S) || '?'}</b> coin.`);
    if (v.wake != null) bits.push(`Wake: <b>${v.wake}</b>`); if (v.level) bits.push(`Level reached: <b>${v.level}</b>`); if (v.stations) bits.push(`Stations passed: <b>${v.stations}</b>`); if (v.met) bits.push(`Fights against the Revenant Knight: <b>${v.met}</b>`);
    return bits.length ? `<p class="state">${bits.join(' · ')}</p>` : ''; }
  function detail(pl, P, L) { const j = ui.sel, x = pl.cols[pl.at].nodes[j], kind = nodeKind(x), name = nodeName(pl, P, pl.at, j, x);
    if (x.foe) { const f = D.foes[x.foe] || {}, T = x.term && D.terms.find(t => t.id === x.term), price = L.buyOff && x.type !== 'gate' && !(pl.vars || {}).bought ? L.buyOff(S) : 0, known = (S.met || {})[x.foe];
      return `<div class="detail">${fig(f.fig, .75)}<div class="dmain"><div class="t-label">${x.type === 'gate' ? 'At the gate' : x.type === 'boss' ? 'At the way out' : 'A fight on the way'} · ${esc(name)}</div>
          <h4>${esc(f.name || 'Nobody')} ${skulls(danger(x.foe))}</h4><p class="fl">${esc(f.line || '')}${known && f.habit ? ` <span class="habit">${esc(f.habit)}</span>` : ''}</p></div>
        <div class="dside">${T ? `<div class="t-label">A harder fight, for more</div><p><b>${esc(T.name)}.</b> ${K.rich(T.rule || T.line || '')}</p>` : x.type === 'boss' && (P.wayoutLine || P.twist) ? `<div class="t-label">The way out</div><p>${K.rich(P.wayoutLine || P.twist)}</p>` : x.type === 'gate' && P.gateLine ? `<div class="t-label">The gate</div><p>${esc(P.gateLine)}</p>` : ''}</div>
        <div class="dbtn">${K.btn('Fight', { attrs: `data-do="enter:${j}"` })}${price ? K.btn(`Buy off this fight · ${price} coin`, { quiet: true, off: S.me.coin < price, attrs: `data-do="buyoff:${j}"` }) : ''}</div></div>`; }
    const what = kind === 'door' ? 'Three doors · you open one, and the other two stay shut' : kind === 'service' ? 'A service · you can buy what you can pay for' : 'Unknown · one event with several choices';
    // where the law of the place shows what is ahead, the doors and the event are named before you go there
    const ds = kind === 'door' && x.doors ? R.nodeDoors(S, x) : null, ev = kind === 'unknown' && x.event ? D.events.find(e => e.id === x.event) : null;
    const seen = ds && ds.length ? ['The doors here', ds.map(d => esc(R.doorOption(S, d).event.name)).join(' · ')] : ev ? ['What is here', esc(ev.name)] : ['What may be here', esc(x.holds || 'Nobody can say.')];
    return `<div class="detail">${x.who ? fig(x.who, .75) : `<span class="nd sel k-${kind} still">${NODE[kind][0] ? ic(NODE[kind][0]) : '?'}</span>`}<div class="dmain"><div class="t-label">${what}</div><h4>${esc(name)}</h4><p class="fl">${esc(kind === 'service' && D.services[x.service] ? D.services[x.service].line || '' : '')}</p></div>
      <div class="dside"><div class="t-label">${seen[0]}</div><p>${seen[1]}</p></div><div class="dbtn">${K.btn('Go there', { attrs: `data-do="enter:${j}"` })}</div></div>`; }

  // ------------------------------------------------------------------------------------------------ what happens: the sheets over the place
  const whoFig = id => id && A('figure', id) ? fig(id, 1) : '';
  // A door holds one thing. What it asks, costs and gives stands on it: its kind and size while the door is closed, and the thing itself
  // where the law of the place shows what is behind every door.
  function doorCard(d, j, reveal) { const o = R.doorOption(S, d), e = o.event, no = R.lack(S, o), G = givesOf(o, !reveal);
    return `<div class="door${no ? ' shut' : ''}${o.foul ? ' foul' : ''}"><div class="top">${e.who && A('figure', e.who) ? fig(e.who, .75) : '<span class="unk">?</span>'}<div><h4>${esc(e.name)}</h4><p class="fl">${esc(e.line || '')}</p></div></div>
      <div class="hold"><div class="t-label">Behind this door</div>${o.label ? `<div class="does">${esc(o.label)}</div>` : ''}${G.asks}${G.tiles ? `<div class="gives">${G.tiles}</div>` : `<p class="nil">${o.hint ? marked(K.rich(o.hint, { tips: false })) : 'You gain nothing and lose nothing here.'}</p>`}</div>
      ${no ? `<p class="lack">${esc(no)}</p>` : ''}${K.btn('Open this door', { quiet: true, off: !!no, attrs: `data-do="door:${j}"` })}</div>`; }
  function modal() { const M = S.modal; if (!M) return '';
    if (M.kind === 'doors') { const ds = R.doorsOf(S), shut = !ds.some(d => !R.doorLack(S, d)), n = ds.length;
      return sheet('doors', `<div class="dhead"><div class="t-label">${esc(M.title)}</div><h3>${n === 3 ? 'Three doors' : n === 1 ? 'A door' : plural(n, 'door')}</h3><p class="text">${shut ? (n > 1 ? 'You cannot open any of these doors. You walk on.' : 'You cannot open this door. You walk on.') : n > 1 ? `You open 1 door, and what is behind it happens at once. The other ${n === 2 ? 'door stays' : `${n - 1} doors stay`} shut.` : 'If you open the door, what is behind it happens at once.'}${M.reveal ? (R.law(S).reveal ? ' The law of this place shows you what is behind each door.' : n > 1 ? ' You know what is behind each door.' : ' You know what is behind this door.') : ''}</p></div>
        <div class="doors">${ds.map((d, j) => doorCard(d, j, M.reveal)).join('')}</div>${shut || M.leave ? `<div class="foot">${K.btn('Walk on', { quiet: !shut, attrs: 'data-do="door:none"' })}</div>` : ''}`); }
    if (M.kind === 'event') return sheet('event', `<div class="ehead">${whoFig(M.who)}<div><div class="t-label">${esc(M.from || (M.parting ? 'Before you leave' : 'On the way'))}</div><h3>${esc(M.title)}</h3><p class="text">${K.rich(M.text || '')}</p></div></div>
      <div class="opts">${M.options.map((o, j) => { const no = o.off || R.lack(S, o), G = givesOf(o), hint = o.hint && (!M.id || !G.tiles);   // an event of the data says in its hint what the tiles now show
        return `<button type="button" class="opt${o.foul ? ' foul' : ''}${no ? ' off' : ''}"${no ? ' aria-disabled="true"' : ` data-do="choose:${j}"`}><span class="otext"><b>${esc(o.label)}</b>${G.asks}${hint ? `<span class="hint">${marked(K.rich(o.hint, { tips: false }))}</span>` : ''}${no ? `<em>${esc(no === true ? 'You cannot choose this.' : no)}</em>` : ''}</span>${G.tiles ? `<span class="gives">${G.tiles}</span>` : ''}</button>`; }).join('')}</div>`);
    if (M.kind === 'result') { const how = M.how ? ({ slain: 'The enemy is slain', broke: 'The enemy broke', yield: 'You yielded', left: 'The enemy withdrew' }[M.how] || '') : M.did ? `${M.from ? esc(M.from) + ' · ' : ''}${M.door ? 'Behind the door you opened' : 'You chose'}: ${esc(M.did)}` : 'What happened';
      return sheet('result', `<div class="ehead">${whoFig(M.who)}<div><div class="t-label">${how}</div><h3>${esc(M.title)}</h3><p class="text">${K.rich(M.text || '')}</p>${outTiles(M.out)}</div></div>
        <div class="foot">${K.btn(S.pending && !S.queue.length ? 'To the fight' : 'Go on', { attrs: 'data-do="next"' })}</div>`); }
    if (M.kind === 'cards') return sheet('cards', `<div class="t-label">${M.price ? `For ${M.price} coin` : M.cards.length > 1 ? 'Add 1 of these cards to your deck, or none' : 'Add this card to your deck, or leave it'}</div><h3>${esc(M.title)}</h3>
      <div class="pick">${M.cards.map((c, j) => `<button type="button" class="cardpick${c.trophy ? ' trophy' : ''}" data-do="card:${j}">${K.card(c, S)}${c.trophy ? '<span class="t-label">A trophy: a card of the enemy, made yours</span>' : ''}</button>`).join('')}</div>
      <div class="foot">${K.btn('Take none', { quiet: true, attrs: 'data-do="card:none"' })}</div>`);
    if (M.kind === 'gear') return sheet('gearpick', `<div class="t-label">${M.left > 1 ? `Take up to ${M.left} of these pieces` : M.ids.length > 1 ? 'Take 1 of these pieces, or none' : 'Take this piece, or leave it'}</div><h3>${esc(M.title)}</h3>
      <div class="gears">${M.ids.map((id, j) => gearCard(id, `<span class="btnrow">${K.btn('Take it', { quiet: true, attrs: `data-do="gear:${j}"` })}</span>`)).join('')}</div><div class="foot">${K.btn(M.ids.length > 1 ? 'Leave them' : 'Leave it', { quiet: true, attrs: 'data-do="gear:none"' })}</div>`);
    if (M.kind === 'deck') { const why = { upgrade: ['Upgrade 1 card', 'Choose 1 card. It is upgraded for the rest of the run.'], remove: ['Remove 1 card', 'Choose 1 card. It is removed from your deck for the rest of the run.'], hold: ['Make 1 card Held', 'Choose 1 card. A Held card stays in your hand until you play it.'], fare: ['The fare', 'Choose 1 card. The ferryman keeps it for the rest of the run.'], leave: ['Leave 1 card behind', 'Choose 1 card. It stays here for the rest of the run.'] }[M.why] || ['Choose a card', ''];
      const list = S.me.deck.map((c, i) => [c, i]).filter(([c]) => R.eligible(S, c));
      return sheet('deckpick', `<div class="t-label">${esc(why[1])}</div><h3>${esc(M.title || why[0])}</h3><div class="grid">${list.map(([c, i]) => `<button type="button" class="cardpick" data-do="pick:${i}">${K.card(M.why === 'upgrade' ? { id: c.id, up: true } : c, S)}</button>`).join('')}</div>
        <div class="foot">${M.must ? '' : K.btn('None of them', { quiet: true, attrs: 'data-do="pick:none"' })}</div>`); }
    if (M.kind === 'shop') { const off = R.offersOf(S);
      return sheet('shop', `<div class="ehead">${whoFig(M.who)}<div><div class="t-label">A service</div><h3>${esc(M.title)}</h3><p class="text">${esc(M.line || '')}</p></div><div class="purse">${K.val('coin', S.me.coin, { tip: gl('coin'), label: 'coin' })}${K.val('body', `${S.me.body} / ${S.me.max}`, { tip: gl('health'), label: 'Health' })}</div></div>
        <div class="shopbody"><div class="offers">${off.map((o, j) => o.ware === 'card' ? '' : offer(o, j)).join('')}</div>${off.some(o => o.ware === 'card') ? `<div class="wcards">${off.map((o, j) => o.ware === 'card' ? offer(o, j) : '').join('')}</div>` : ''}</div>
        ${S.note && S.note.length ? `<div class="bought"><span class="t-label">You got</span>${outTiles(S.note)}</div>` : ''}<div class="foot">${K.btn('Leave', { attrs: 'data-do="next"' })}</div>`); }
    return ''; }
  const sheet = (cls, body) => `<div class="rv-veil"><div class="rv-sheet ${cls}">${body}</div></div>`;
  // a piece of gear laid out in full: where it is taken or bought
  function gearCard(id, foot) { const G = D.gear[id], old = S.me.gear[G.slot], c = cardsOf(G)[0], src = G.art ? A('item', G.art, G.tier) : null, O = old && old !== id ? D.gear[old] : null;
    return `<div class="gear r${G.tier}"><span class="gpic pic r${G.tier || 0}">${px(src, 96, 96, 1, SLOT_IC[G.slot] || 'pack')}</span><div class="gbody"><div class="t-label">${esc(K.RARITY[G.tier] || '')} · ${esc(R.SLOTS[G.slot] || G.slot)} slot</div><h4>${esc(G.name)}</h4><p>${K.rich(G.text || '')}</p>${G.line ? `<p class="fl">${esc(G.line)}</p>` : ''}
      ${c ? `<div class="brings">${K.mini({ id: c })}</div>` : ''}${O ? `<p class="swap">It replaces <span class="thing r${O.tier || 0}"${K.tip(gearSpec(old))}>${esc(O.name)}</span> in your ${esc(R.SLOTS[G.slot] || G.slot)} slot.</p>` : ''}</div>${foot || ''}</div>`; }
  function offer(o, j) { const price = o.fare ? esc(o.fare) : o.price ? `${ic('coin', 'k-coin')} <b>${o.price}</b> coin` : 'No cost', buy = label => `<div class="buy"><span class="price">${price}</span>${K.btn(label, { quiet: true, off: !!o.off, attrs: `data-do="buy:${j}"` })}${o.off ? `<em>${esc(o.off)}</em>` : ''}</div>`;
    if (o.ware === 'card') return `<div class="wcard${o.off ? ' off' : ''}">${K.card({ id: o.id, up: o.up }, S)}${buy('Buy')}</div>`;
    if (o.ware === 'gear') return `<div class="offer ware${o.off ? ' off' : ''}">${gearCard(o.id, '')}${buy('Buy')}</div>`;
    const G = givesOf(o);
    const once = o.perVisit && !o.taken ? `<span class="once"${K.tip({ h: 'Once per visit', t: 'You can take this offer once on each visit.' })}>Once per visit</span>` : '';
    return `<div class="offer${o.off ? ' off' : ''}${o.taken ? ' taken' : ''}"><div class="svc"><h4>${esc(o.label || 'An offer')}</h4><p>${marked(K.rich(o.text || ''))}</p>${G.asks}${once}</div>${G.tiles ? `<span class="gives">${G.tiles}</span>` : ''}${buy('Take it')}</div>`; }

  // ------------------------------------------------------------------------------------------------ the end of a run
  function over() { const O = S.over, st = O.stats || {};
    return `<div class="rv-over"><div class="t-label">The road ends here</div><h2 class="big">${esc(S.me.name)} is dead</h2><p class="fl">${esc(O.cause || '')}</p>
      <div class="tally">${[['Places passed', st.places], ['Fights', st.fights], ['Enemies slain', st.slain], ['Enemies broken', st.broke], ['Ways out won', st.bosses], ['Coin earned', st.coin], ['Cards taken', st.cards]].map(([a, b]) => `<div><span>${a}</span><b>${b || 0}</b></div>`).join('')}<div class="score"><span>Reckoning</span><b>${O.score || 0}</b></div></div>
      <div class="go">${K.btn('Another takes the road', { attrs: 'data-do="title"' })}${K.btn('See the deck', { quiet: true, attrs: 'data-do="deck"' })}</div></div>`; }

  // ------------------------------------------------------------------------------------------------ the deck, laid out
  function deckSheet() { const order = { attack: 0, guard: 1, trick: 2, curse: 3, companion: 4, burden: 5 }, l = S.me.deck.slice().sort((a, b) => (order[X.def(a).type] - order[X.def(b).type]) || X.def(a).name.localeCompare(X.def(b).name));
    return K.sheet({ title: 'Your fight deck', sub: plural(l.length, 'card'), body: `<div class="kit-grid">${l.map(c => K.card(c, S)).join('')}</div>` }); }
  function faultSheet() { return K.sheet({ title: 'The fight would not open', sub: 'A fault in the game, not in your play', close: false, body: `<div class="menu wide"><p>Your run is saved, with this fight still to be fought. The fault, for the report: <b>${esc(ui.fault)}</b></p>${K.btn('Try again', { attrs: 'data-do="retry"' })}${K.btn('Give up this run', { quiet: true, attrs: 'data-do="abandon"' })}</div>` }); }
  function menuSheet() { return K.sheet({ title: 'Gravitas', sub: 'The game saves itself after every step', body: `<div class="menu">${K.btn('Back to the road', { attrs: 'data-close="1"' })}${K.btn('Give up this run', { quiet: true, attrs: 'data-do="abandon"' })}</div>` }); }

  // ------------------------------------------------------------------------------------------------ drawing and doing
  function render() { if (fight) return; const f = K.fit(el, DESIGN); rv.style.width = f.w + 'px'; rv.style.height = f.h + 'px'; rv.style.transform = `scale(${f.z})`;
    // a sheet lies over whatever screen there is: the roads, a place, or a screen these files do not draw (its room is .rv-board)
    const main = !S ? title() : S.over ? over() : S.phase === 'roads' ? roads() : S.phase === 'place' && S.place ? placeScreen() : '<div class="rv-board"></div>';
    rv.className = 'rv' + (!S ? ' bare' : ''); rv.innerHTML = `<div class="rv-main">${main}${S && !S.over ? modal() : ''}</div>${S ? side() : ''}${ui.fault ? faultSheet() : ui.sheet === 'deck' && S ? deckSheet() : ui.sheet === 'character' && S ? characterSheet() : ui.sheet === 'menu' ? menuSheet() : ''}`; K.paint(rv); }
  function settle() { if (S) { if (S.over) store.clear(); else store.save(S); } if (S && S.fight && !S.fight.done) return openFight(); if (S && S.fight && S.fight.done) { R.fightOver(S); return settle(); } closed(); render(); }
  // ---- sheets by name, and what was chosen on them ----
  function heard() { if (!S || !S.last || S.last === ui.last) return; ui.last = S.last; if (ui.ask) ui.ask.said.push(S.last); if (opts.onChoice) opts.onChoice(S.last, S); }
  function closed() { const a = ui.ask; if (!a || !S || !(S.over || (!S.modal && !S.pending && !S.fight))) return; ui.ask = null; if (a.done) a.done(a.said, S); }
  function open(what, done) { if (!S || S.over || !what) return false; if (what.character) { ui.charDone = done || null; character(true); return true; }
    if (!R.open(S, what)) return false; const was = ui.ask; ui.ask = { said: was ? was.said : [], done: was && was.done ? (l, s) => { was.done(l, s); if (done) done(l, s); } : done || null }; settle(); return true; }
  // the character as a sheet. Over a fight it lies in a layer of its own, because these screens are put away while a fight is on;
  // the fight is told that something lies over it (pause), and takes no keys and no clicks until the sheet is gone.
  let over0 = null; const pauseFight = b => { if (fight && fight.pause) fight.pause(b); };
  const fitTo = box => { const f = K.fit(el, DESIGN); box.style.width = f.w + 'px'; box.style.height = f.h + 'px'; box.style.transform = `scale(${f.z})`; };
  function character(on) { if (!S || S.over) return false; const now = fight ? !!over0 : ui.sheet === 'character'; if (on == null) on = !now; if (on === now) return now; K.tip.hide();
    if (fight) { if (on) { over0 = doc.createElement('div'); over0.className = 'rv rv-float'; fitTo(over0); over0.innerHTML = characterSheet(true); el.appendChild(over0); K.paint(over0);
        over0.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c && (c.dataset.close !== 'veil' || e.target === c)) character(false); }); pauseFight(true); } else { over0.remove(); over0 = null; pauseFight(false); } }
    else { ui.sheet = on ? 'character' : null; render(); }
    if (!on) { const d = ui.charDone; ui.charDone = null; if (d) d([], S); } return on; }
  const dropFloat = () => { if (over0) { over0.remove(); over0 = null; pauseFight(false); } };
  function openFight() { const pl = S.place, P = pl && D.places[pl.kind], T = S.ctx && S.ctx.term && D.terms.find(t => t.id === S.ctx.term); K.tip.hide(); rv.style.display = 'none'; if (ui.sheet === 'character') ui.sheet = null;
    // a fault in the fight screen must never leave the player before a blank page: say so, keep the run, offer another try
    try { mountFight(pl, P, T); } catch (e) { fight = null; dropFloat(); [...el.children].forEach(c => { if (c !== rv) c.remove(); }); rv.style.display = ''; K.config({ art: opts.art, state: () => S }); ui.fault = String(e && e.message || e); if (root.console) root.console.error(e); render(); } }
  function mountFight(pl, P, T) {
    fight = root.FightView.mount(el, S, { art: opts.art, fast: !!opts.fast, you: { name: S.me.name, fig: S.me.fig }, place: pl ? { name: pl.name, src: A('place', pl.kind) } : null,
      terms: T ? { name: T.name, rule: T.rule || T.line } : P && P.lawName ? { name: P.lawName, rule: P.law } : null, onEnd: closeFight, onCharacter: () => character(true) }); }
  function closeFight() { const v = fight; fight = null; dropFloat(); if (v) v.destroy(); rv.style.display = ''; K.config({ art: opts.art, state: () => S }); if (S && S.fight && S.fight.done) R.fightOver(S); settle(); }
  // a game saved by an older build is brought to the shape this one plays (a door once named an event with all its options)
  const tidy = s => s && R.tidy ? R.tidy(s) : s;
  function act(d) { const [k, a] = d.split(':'), i = a === 'none' ? null : +a; K.tip.hide();
    switch (k) {
      case 'hero': ui.hero = a; return render();
      case 'begin': S = R.newRun(Math.floor(Math.random() * 2147483647), ui.hero); ui.sel = null; return settle();
      case 'resume': S = tidy(store.load()); return settle();
      case 'title': S = null; ui.sheet = null; return render();
      case 'retry': ui.fault = null; return settle();
      case 'abandon': store.clear(); S = null; ui.sheet = null; ui.fault = null; return render();
      case 'deck': case 'menu': ui.sheet = k; return render();
      case 'character': character(); return;
      case 'road': R.takeRoad(S, i); ui.sel = null; break;
      case 'sel': if (ui.sel === i) { R.enter(S, i); ui.sel = null; break; } ui.sel = i; return render();
      case 'enter': R.enter(S, i); ui.sel = null; break;
      case 'buyoff': R.buyOff(S, i); break;
      case 'door': R.door(S, i); break;
      case 'choose': R.choose(S, i); break;
      case 'next': R.next(S); break;
      case 'card': R.takeCard(S, i); break;
      case 'gear': R.takeGear(S, i); break;
      case 'pick': R.pickCard(S, i); break;
      case 'buy': R.buy(S, i); break;
      default: return; }
    heard(); settle(); }
  rv.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c && (c.dataset.close !== 'veil' || e.target === c)) { if (ui.fault) return; if (ui.sheet === 'character') return void character(false); ui.sheet = null; return render(); } const d = e.target.closest('[data-do]'); if (d && !d.disabled) act(d.dataset.do); });
  // Keys. C shows and hides the character on every screen of a run; Escape closes the sheet that is open. In a fight the fight screen
  // hears C itself and asks for the sheet (onCharacter); once the sheet lies over the fight, C and Escape close it and no key reaches the
  // fight (this listener hears a key before the fight screen does).
  doc.addEventListener('keydown', e => { if (!rv.isConnected) return; const stop = () => { e.stopImmediatePropagation(); e.preventDefault(); }, typing = /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '');
    const shown = fight ? !!over0 : ui.sheet === 'character', isC = (e.key === 'c' || e.key === 'C') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat;
    if (fight) { if (!over0) return; if (e.key === 'Escape' || isC) character(false); return stop(); }
    if (e.key === 'Escape') { if (shown) { character(false); return stop(); } if (ui.sheet && !ui.fault) { ui.sheet = null; render(); } return; }
    if (isC && S && !S.over && !ui.fault) { character(); return stop(); } }, true);
  let sizing = 0; root.addEventListener('resize', () => { clearTimeout(sizing); sizing = setTimeout(() => { if (over0) fitTo(over0); if (!fight) render(); }, 90); });
  render();
  return { get state() { return S; }, set state(s) { S = tidy(s); settle(); }, get fight() { return fight; }, render, act, closeFight, open, character };
}

root.RunView = { start };
})(typeof self !== 'undefined' ? self : this);
