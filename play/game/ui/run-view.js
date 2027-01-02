// Gravitas — the screens of a run: the title, the map with what happens on it, and the end.
// RunView.start(el, { data, art, saves, store, starts }) runs the whole game in el. `saves` keeps the run: { load, save, clear, old }. saves.old() says whether a run
// of an earlier version of the game lies there, which cannot be continued: `store` is where such runs lie, and it is cleared when a new run begins.
// starts() gives the places to begin that the title offers (World.offers), for the player to choose one. Without it the run chooses.
// Every rule is asked of Run and Fight; nothing is decided here.
// What a choice gives and costs is asked of Run.gives and drawn as tiles: the same tiles on an option of an event, on a door, on an
// offer of a service and on a result. Load fight.js, run.js, the data, kit.js and fight-view.js first.
// The sheets do not belong to the map. Any screen can have one laid over it, by name:
//   GAME.open({ event }, done) · GAME.open({ doors }, done) · GAME.open({ service, offers }, done) · GAME.open({ reward }, done) · GAME.open({ cards }, done)
//   GAME.open({ gear }, done) (all as Run.open takes them) and GAME.open({ character: true }, done). `done(choices, S)` is called when all of it is closed.
//   GAME.journal(on) shows or hides the journal of the promises held, over the map. The key J does the same.
//   GAME.character(on) shows or hides the character as a sheet over whatever is on the screen, a fight included. The key C does the same.
// start(el, { ..., onChoice(choice, S) }) hears every choice the player makes on a sheet (the choice is what Run writes to S.last).
(function (root) {
'use strict';
const doc = root.document, K = root.Kit, esc = K.esc;
const DESIGN = { w: 1600, h: 900, minW: 1600, minH: 880 };   // the layout is 1600 wide; smaller windows scale it down whole
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---------------------------------------------------------------------------------------------------- symbols of these screens
// Every symbol is the kit's (its drawings and their source: drafts/symbols/symbols.js). An errand is 'e-' and its kind, a school 's-' and its name.
const ic = (n, cls) => K.icon(n, cls);
const SLOT_IC = { hand: 'hand', off: 'guard', body: 'mail', feet: 'feet', charm: 'charm', pack: 'pack' };
const schoolIc = id => K.icons['s-' + id] ? 's-' + id : 's-common';
// a price or a gain written in words gets its symbol: "4 coin", "3 Health", "1 Nerve"
const WORD = { coin: ['coin', 'k-coin', 'coin'], body: ['body', 'k-body', 'Health'], health: ['body', 'k-body', 'Health'], nerve: ['nerve', 'k-nerve', 'Nerve'] };
const marked = html => html.replace(/(^|[\s(>])(\d+) (coin|Body|Health|Nerve)\b/g, (m, a, n, w) => { const s = WORD[w.toLowerCase()]; return `${a}${ic(s[0], s[1])} <b class="num">${n}</b> ${s[2]}`; });

// a rules text in its place on a screen: in lines as the kit sets them, or in sentences with the symbols of its amounts
const told = (t, o) => { const h = named(K.lines(String(t || ''), o)); return h.startsWith('<p') ? marked(h) : h; };
// a follower or a piece of gear whom a text names as what it gives: the name is underlined, and the pointer on it shows who or what that is, with the card it brings
const NAMED = { of: null, l: [] };
function named(html) { const D = LIVE.D; if (!D || !/ joins? you|ou get |as a <b|as a follower/.test(html)) return html; if (NAMED.of !== D) { NAMED.of = D; NAMED.l = Object.values(D.followers).map(G => ['rvFollower', G]).concat(Object.values(D.gear).map(G => ['rvGear', G])).map(([k, G]) => ({ k, id: G.id, n: esc(G.name), card: [].concat(G.card || [], G.cards || []).find(id => root.Fight.CARDS[id]) })).sort((a, b) => b.n.length - a.n.length); }
  for (const x of NAMED.l) { if (!html.includes(x.n)) continue; for (let at = html.indexOf(x.n); at >= 0; at = html.indexOf(x.n, at + 1)) { const before = html.slice(0, at), after = html.slice(at + x.n.length); if (before.lastIndexOf('<') > before.lastIndexOf('>') || /[\w’]$/.test(before) || /^\w/.test(after)) continue;
      if (!(x.k === 'rvFollower' ? /^(<\/b>)? (joins? you|as a )/.test(after) : /ou get (the )?(<b[^>]*>)?$/.test(before))) continue; const h = `<span class="term who"${K.tip(Object.assign({ [x.k]: x.id }, x.card ? { card: x.card } : null))}>${x.n}</span>`; html = before + h + after; break; } } return html; }

// ---------------------------------------------------------------------------------------------------- what opens from a tile
// Gear, a follower, a trait, a school and an enemy explain themselves from their tile: the thing whole, and the card it brings beside it.
// The kit asks every page for what it does not know itself; the game that is on the screen answers.
const LIVE = { D: null, S: () => null, slots: {} };
const para = (t, cls) => t ? K.lines(String(t), { tips: false, cls }) : '';   // a text in lines stands as a list, one in sentences as a paragraph (Kit.lines)
const beside = (cardId, html) => cardId && root.Fight.CARDS[cardId] ? `<div>${K.card({ id: cardId }, LIVE.S(), { tips: false })}</div><div class="by">${html}</div>` : html;
K.tip.use(spec => { const D = LIVE.D, S = LIVE.S(); if (!D || !spec || typeof spec !== 'object') return null;
  if (spec.rvGear) { const G = D.gear[spec.rvGear]; if (!G) return null; const slot = LIVE.slots[G.slot] || G.slot, w = S && S.me && LIVE.swap ? LIVE.swap(G.id) : {}, old = w.old ? D.gear[w.old] : null, moved = w.moved ? D.gear[w.moved] : null, note = S && S.me && LIVE.note ? LIVE.note(G.id) : '';
    return beside(spec.card, `<div class="fhead">${K.tile('gear', G.id, { size: 96 })}<div><h4>${esc(G.name)}</h4><span class="k">${esc(K.RARITY[G.tier] || '')} gear · ${esc(slot)} slot</span></div></div>${para(G.text)}${moved ? `<p class="no">${esc(moved.name)} goes to the Mule${old ? `, and ${esc(old.name)} is left behind` : ''}.</p>` : old ? `<p class="no">It replaces ${esc(old.name)} in your ${esc(slot)} slot.</p>` : ''}${para(note)}${para(G.line, 'foot')}`); }
  if (spec.rvFollower) { const G = D.followers[spec.rvFollower]; return G ? beside(spec.card, `<div class="fhead">${K.tile('follower', G.id, { size: 96 })}<div><h4>${esc(G.name)}</h4><span class="k">Follower</span></div></div>${para(G.text)}${para(spec.t)}${para(S && S.me && LIVE.note && S.me.followers.includes(G.id) ? LIVE.note(G.id) : '')}${para(G.line, 'foot')}`) : null; }
  if (spec.rvTrait) { const G = D.traits[spec.rvTrait]; return G ? beside(spec.card, `<h4>${ic('trait')}${esc(G.name)}</h4><span class="k">Trait</span>${para(G.text)}${para(spec.t)}${para(G.line, 'foot')}`) : null; }
  if (spec.rvSchool) { const G = D.schools[spec.rvSchool]; return G ? `<h4>${ic(schoolIc(spec.rvSchool))}${esc(G.name)}</h4><span class="k">School</span>${para(spec.t)}${para(G.line)}${para(G.plays)}${para(G.beats, 'foot')}` : null; }
  if (spec.rvFoe) { const G = D.foes[spec.rvFoe]; return G ? `<h4>${ic('fight')}${esc(G.name)}</h4><span class="k">A fight</span>${[].concat(spec.t || []).map(t => para(t)).join('')}${para(G.line, 'foot')}` : null; }
  return null; });

function start(el, opts) {
  const R = root.Run, X = root.Fight, D = opts.data, A = opts.art || (() => null), none = { load: () => null, save() {}, clear() {} }, store = opts.saves || none, old1 = opts.store || none;   // a run of version 1 is never loaded: old1 is only cleared
  const mapRuns = () => !!(R.D.world && R.D.land && root.MapView);
  let S = null, fight = null, ui = { sheet: null, hero: Object.keys(D.heroes)[0], seen: null, moving: false, target: null, said: null, promise: null, giving: null, start: null, offers: null, given: {} };
  const mapEl = doc.createElement('div'); mapEl.className = 'rv-map'; mapEl.style.display = 'none'; el.appendChild(mapEl);   // the map lies under every other screen
  const rv = doc.createElement('div'); rv.className = 'rv'; el.appendChild(rv);
  K.config({ art: opts.art, state: () => S }); if (D.glossary && K.learn) K.learn(D.glossary);   // the words of the game, so that every term explains itself
  LIVE.D = D; LIVE.S = () => S; LIVE.slots = R.SLOTS; LIVE.swap = id => R.swapOf(S, id); LIVE.note = id => R.company.note(S, id);
  const fig = (id, mul, o) => K.figure(id, mul, o);
  const gl = key => K.gloss(key) ? key : null;   // a word explains itself where the glossary holds it
  const cardsOf = G => [].concat(G.card || [], G.cards || []).filter(id => X.CARDS[id]);
  const attrName = a => R.ATTRS[a] || a;
  const attrTip = a => gl(a) || { h: attrName(a), k: 'Attribute' };

  // ------------------------------------------------------------------------------------------------ tiles: one for each thing given, paid or asked
  // a picture of the kit (Kit.tile) as one of these tiles: the picture, a plate across it, and the name under it
  const pic = (cls, kind, id, cap, tip, tag) => `<span class="tl p ${cls}"${K.tip(tip)}><span class="kt">${K.tile(kind, id, { size: 54 })}${tag ? `<i class="tg">${tag}</i>` : ''}</span><span class="cap">${esc(cap)}</span></span>`;
  const box = (cls, inner, cap, tip, tag) => `<span class="tl ${cls}"${K.tip(tip)}><span class="sq">${inner}${tag ? `<i class="tg">${tag}</i>` : ''}</span>${cap ? `<span class="cap">${cap}</span>` : ''}</span>`;
  const gearSpec = id => { const G = D.gear[id] || {}, c = cardsOf(G)[0]; return Object.assign({ rvGear: id }, c ? { card: c } : null); };
  const cardTile = (id, up, o) => { o = o || {}; if (!X.CARDS[id]) return ''; const ref = { id, up: !!up, ed: o.ed || undefined }, C = X.def(ref);
    return `<span class="tl c${o.bad ? ' bad' : ''}${o.dim ? ' dim' : ''}"${K.tip({ card: id, up: !!up, ed: o.ed || undefined, t: o.t, from: o.from, at: o.at })}><span class="cd">${K.card(ref, S, { tips: false })}${o.n > 1 ? `<i class="tg n">×${o.n}</i>` : ''}${o.tag ? `<i class="tg">${o.tag}</i>` : ''}</span><span class="cap">${esc(C.name)}</span></span>`; };
  // a card face down: its rarity is told by its colour, its name is not
  const backTile = (tier, cap, text) => `<span class="tl c back r${tier == null ? 'x' : tier}"${K.tip({ h: cap, k: 'Not shown until you take it', t: text })}><span class="cd">${K.back({ scale: .25 })}</span><span class="cap">${esc(cap)}</span></span>`;
  const gearTile = (id, o) => { o = o || {}; const G = D.gear[id]; return G ? pic(`g r${G.tier || 0}${o.dim ? ' dim' : ''}`, 'gear', id, G.name, gearSpec(id), o.tag) : ''; };
  const gearBack = (tier, cap, text) => box(`g back r${tier == null ? 'x' : tier}`, ic('armour'), esc(cap), { h: cap, k: 'Not shown until you take it', t: text });
  const followerTile = (id, o) => { o = o || {}; const G = D.followers[id]; if (!G) return ''; const c = cardsOf(G)[0]; return pic(`f${o.dim ? ' dim' : ''}${o.bad ? ' bad' : ''}`, 'follower', id, G.name, Object.assign({ rvFollower: id, t: o.t }, c ? { card: c } : null), o.tag); };
  const traitTile = (id, o) => { o = o || {}; const G = D.traits[id]; if (!G) return ''; const c = cardsOf(G)[0];
    return `<span class="tl t${o.dim ? ' dim' : ''}"${K.tip(Object.assign({ rvTrait: id, t: o.t }, c ? { card: c } : null))}><span class="sq">${ic('trait')}${o.tag ? `<i class="tg">${o.tag}</i>` : ''}</span><span class="cap">${esc(G.name)}</span></span>`; };
  const schoolTile = (id, t) => { const G = D.schools[id]; return G ? `<span class="tl s sc-${esc(id)}"${K.tip({ rvSchool: id, t })}><span class="sq">${ic(schoolIc(id))}</span><span class="cap">${esc(G.name)}</span></span>` : ''; };
  const group = (head, body, cls, tip) => `<span class="grp${cls ? ' ' + cls : ''}"><span class="gh"${K.tip(tip)}>${head}</span><span class="gbody">${body || '<span class="nil">Nothing</span>'}</span></span>`;
  const CARRY = { noGate: 'The next enemy lets you pass', gateIdle: 'Next enemy: no card in round 1', noHeal: 'No healing', noDread: 'No Dread' };
  // one thing of the list Run.gives returns
  function tile(it) { const n = it.n, sg = K.signed, val = (sym, kc, num, cap, word) => box(`v ${kc}${it.bad ? ' bad' : ''}`, `${ic(sym)}<b>${num}</b>`, cap, { h: cap, t: it.text, words: word && gl(word) ? [word] : undefined });
    const sign = (sym, cap, cls, tag) => box(`i${cls ? ' ' + cls : ''}${it.bad ? ' bad' : ''}`, ic(sym), esc(cap), { h: cap, t: it.text }, tag);
    switch (it.k) {
      case 'coin': return val('coin', 'k-coin', sg(n), 'Coin', 'coin');
      case 'oneup': return cardTile(it.id, true, { tag: 'Upgraded' }); case 'onelost': return cardTile(it.id, it.up, { tag: 'Lost', bad: true });   // EXPANSION 4E (added line): one card of yours, by its name
      case 'body': return val('body', 'k-body', sg(n), 'Health', 'health');
      case 'max': return val('max', 'k-body', sg(n), 'Maximum Health', 'health');
      case 'nerve': return val('nerve', 'k-nerve', it.full ? 'All' : sg(n), 'Nerve', 'nerve');
      case 'nerveMax': return val('nerve', 'k-nerve', sg(n), 'Maximum Nerve', 'nerve');
      case 'attr': return val(it.id, 'k-attr', sg(n), esc(attrName(it.id)), it.id);
      case 'card': return it.id ? cardTile(it.id, it.up, { ed: it.ed }) : backTile(it.tier, `${K.RARITY[it.tier || 0]} card`, it.text);
      case 'burden': return it.id ? cardTile(it.id, false, { n, bad: true }) : box('i bad', ic('burden'), esc(plural(n, 'Burden')), { h: plural(n, 'Burden'), t: it.text, words: gl('burden') ? ['burden'] : undefined });
      case 'cards': { const body = it.ids ? it.ids.map((id, j) => cardTile(id, it.ups && it.ups[j])).join('') : it.tiers ? it.tiers.map(t => backTile(t, `${K.RARITY[t]} card`, it.text)).join('') : Array.from({ length: n }, () => backTile(null, it.type ? `${it.type} card` : 'A card', it.text)).join('');
        return group(n > 1 ? `Choose 1 of ${n} cards` : 'A card on offer', body, 'pickof', { h: n > 1 ? `Choose 1 of ${n} cards` : 'A card on offer', t: it.text }); }
      case 'gear': return it.id ? gearTile(it.id) : gearBack(it.tier, `${K.RARITY[it.tier || 0]} gear`, it.text);
      case 'gears': { const body = it.ids ? it.ids.map(id => gearTile(id)).join('') : it.tiers ? it.tiers.map(t => gearBack(t, `${K.RARITY[t]} gear`, it.text)).join('') : Array.from({ length: n }, () => gearBack(null, it.slot && R.SLOTS[it.slot] ? `${R.SLOTS[it.slot]} gear` : 'Gear', it.text)).join('');
        const head = n === 1 ? 'Gear on offer' : it.take > 1 ? `Choose up to ${it.take} of ${n} pieces` : `Choose 1 of ${n} pieces`; return group(head, body, 'pickof', { h: head, t: it.text }); }
      case 'follower': return it.id ? followerTile(it.id) : sign('companion', 'A follower');
      case 'unfollow': return followerTile(it.id, { tag: 'Leaves', bad: true, t: it.text });
      case 'dismiss': return sign('leave', '1 follower leaves');
      case 'uncursed': return it.id ? gearTile(it.id, { tag: 'Taken off', dim: true }) : sign('curse', 'Free of a Cursed piece', 'good');   // EXPANSION 3B
      case 'trait': return it.id ? traitTile(it.id) : sign('trait', 'A trait');
      case 'untrait': return traitTile(it.id, { tag: 'Lost', dim: true, t: it.text });
      case 'remove': return sign('remove', `Remove ${it.burden === 'only' ? plural(n, 'Burden') : plural(n, 'card')}`, 'good');
      case 'upgrade': return sign('upgrade', `Upgrade ${plural(n, 'card')}`, 'good') + (it.ed ? sign('card', `Special edition: ${root.Editions.LIST[it.ed].name}`, 'good') : '');
      case 'hold': return sign('held', 'Make 1 card Held', 'good');
      case 'edition': return sign('card', 'A special edition', 'good');
      case 'mend': { const name = it.id === 'any' ? 'Burden' : (X.CARDS[it.id] || { name: it.id }).name; return sign('mend', n === 'all' ? `Every ${name}` : `${n} ${name}${n === 1 ? '' : 's'}`, 'good', 'Removed'); }
      case 'schools': return sign('s-any', 'A new school');
      case 'school': return it.id ? schoolTile(it.id, it.text) : sign('s-any', 'A new school');
      case 'carry': return sign('flag', CARRY[it.id] || 'Something you carry with you');
      case 'reveal': return sign('sight', it.level >= 3 ? `What ${plural(n, 'site')} ${n === 1 ? 'holds' : 'hold'}` : `${plural(n, 'site')} shown on the map`, 'good');
      case 'fight': { const f = it.foe && D.foes[it.foe], cap = it.none ? 'No fight' : f ? f.name : 'A fight', t = [it.text].concat(it.rules || []);
        const me = f ? pic('fo bad', 'enemy', it.foe, cap, { rvFoe: it.foe, t }) : box(`i fo${it.none ? '' : ' bad'}`, ic(it.none ? 'none' : 'fight'), esc(cap), { h: cap, t });
        return me + (it.win && it.win.length ? group('If you win', tiles(it.win), 'win') : ''); }
      case 'chance': { const p = Math.round(it.p * 100); return `<span class="alt">${group(`${p} in 100`, tiles(it.yes), 'odds', { h: `${p} in 100`, t: `This happens ${p} times in 100.` })}${group(`${100 - p} in 100`, tiles(it.no), 'odds', { h: `${100 - p} in 100`, t: `This happens ${100 - p} times in 100.` })}</span>`; }
      case 'test': { const name = attrName(it.attr), t = { h: `A test of ${name}`, t: it.text };
        return `<span class="alt">${group(`${ic(it.attr)} ${esc(name)} ${it.n} or more`, tiles(it.yes), it.pass ? 'now' : 'not', t)}${group(`${ic(it.attr)} ${esc(name)} below ${it.n}`, tiles(it.no), it.pass ? 'not' : 'now', t)}</span>`; }
      case 'pick': { const plain = ['coin', 'body', 'max', 'nerve', 'nerveMax', 'attr', 'card', 'gear', 'follower', 'trait', 'remove', 'upgrade', 'hold', 'mend', 'burden', 'school', 'carry'], one = o => o.items.filter(x => x.k !== 'need' && x.k !== 'law');
        // a further choice between single things is one row of tiles: each tile is one of the choices, and says so when it opens
        if (it.options.length > 1 && it.options.every(o => one(o).length === 1 && plain.includes(one(o)[0].k) && !o.lack)) return group(`Then choose 1 of ${it.options.length}`, it.options.map(o => tile(Object.assign({}, one(o)[0], { text: `${o.label}. ${one(o)[0].text}` }))).join(''), 'or', { h: `Then choose 1 of ${it.options.length}`, t: it.text });
        return `<span class="alt then"><span class="thenl">Then you choose 1</span>${it.options.map(o => group(esc(o.label), tiles(o.items), o.lack ? 'or not' : 'or', { h: o.label, t: [o.hint, o.lack].filter(Boolean) })).join('')}</span>`; }
      case 'errand': { const v = (R.errands(S) || { held: [] }).held.find(e => e.id === it.id); return !v ? sign('promise', it.what === 'break' ? 'A promise broken' : 'A promise') : it.what === 'keep' ? keptTiles(v) : it.what === 'break' ? brokenTiles(v) : cardTile(R.ERRANDS.card, false, { bad: true }); }
      default: return ''; } }
  // favour with a realm, up or down; what a promise gives when it is kept, and what it costs when it is broken
  const rivalsHurt = v => v.favours.slice(1).filter(x => x.n), favTile = (n, name, text, label) => box(`v k-attr${n < 0 ? ' bad' : ''}`, `${ic('favour')}<b>${n ? sg0(n) : '0'}</b>`, label || 'Favour', { h: `Favour with ${name}`, t: text, words: gl('favour') ? ['favour'] : undefined }), sg0 = n => K.signed(n);
  const keptTiles = v => (v.coin ? tile({ k: 'coin', n: v.coin, text: `You gain ${v.coin} coin.` }) : '') + (v.pays ? backTile(v.tier, `${v.rarity} card`, v.says.reward) : box('i', ic('remove'), 'A Promise leaves', { h: 'A Promise', t: v.says.reward })) + (v.realm ? favTile(v.favours[0].n, v.realm.name, v.favours[0].n ? `Your favour with ${v.realm.name} rises by 1.` : `Your favour with ${v.realm.name} is already ${K.signed(v.favours[0].now)}.`) : '') + (rivalsHurt(v).length ? favTile(-1, 'the rivals of ' + v.realm.name, rivalsHurt(v).map(x => `Your favour with ${x.name} falls by 1.`), 'Rivals’ favour') : '');
  // the same as words, where the names of the realms must be read: “Favour with the Kingdom of Sevar +1”
  const favWord = (x, t) => `<span class="term"${K.tip({ h: `Favour with ${x.name}`, k: 'Favour', t, words: gl('favour') ? ['favour'] : undefined })}>${ic('favour')} Favour with ${esc(x.name)} <b class="fav${x.n > 0 ? ' up' : x.n < 0 ? ' down' : ''}">${x.n ? K.signed(x.n) : `stays at ${K.signed(x.now)}`}</b></span>`;
  const brokenTiles = v => cardTile(R.ERRANDS.broken, false, { bad: true, t: 'A Promise in your deck becomes a Broken Oath.' }) + (v.realm ? favTile(-1, v.realm.name, `Your favour with ${v.realm.name} falls by 1.`) : '');
  function tiles(items) { return (items || []).map(tile).join(''); }
  // what an option asks of the character: one plate for each, in green where the character meets it and in red where not
  function asks(items) { const cost = k => items.some(x => x.k === k && x.n < 0);
    const l = items.filter(x => x.k === 'need' && !((x.what === 'coin' || x.what === 'nerve') && cost(x.what)) && !(x.what === 'body' && x.met)).map(x => { const cls = `ask${x.met ? ' met' : ' unmet'}${x.what === 'foul' ? ' foul' : ''}`, mark = ic(x.met ? 'tick' : 'none', 'rvmark');
      if (x.what === 'foul') return `<span class="${cls}"${K.tip({ h: 'Foul', t: x.text, words: gl('foul') ? ['foul'] : undefined })}>${ic('s-foul')}Foul</span>`;
      if (x.what === 'attr') return `<span class="${cls}"${K.tip({ h: `Needs ${attrName(x.id)} ${x.n}`, t: `You have ${attrName(x.id)} ${S.me.attr[x.id] || 0}.`, words: gl(x.id) ? [x.id] : undefined })}>${ic(x.id)}${esc(attrName(x.id))} ${x.n}${mark}</span>`;
      if (x.what === 'trait' || x.what === 'notTrait') { const G = D.traits[x.id] || { name: x.id }; return `<span class="${cls}"${K.tip({ rvTrait: x.id, t: x.text })}>${ic('trait')}${x.what === 'notTrait' ? 'Not ' : ''}${esc(G.name)}${mark}</span>`; }
      if (x.what === 'coin' || x.what === 'nerve' || x.what === 'body') return `<span class="${cls}"${K.tip({ h: 'Needed', t: x.text })}>${ic(x.what, 'k-' + x.what)}${esc(x.text.replace(/^Needs /, '').replace(/\.$/, ''))}${mark}</span>`;
      return `<span class="${cls}"${K.tip({ h: 'Needed', t: x.text })}>${esc(x.text.replace(/^Needs /, '').replace(/\.$/, '').replace(/^./, c => c.toUpperCase()))}${mark}</span>`; });
    return l.length ? `<span class="asks">${l.join('')}</span>` : ''; }
  const givesOf = (o, veil) => { const items = R.gives(S, o, { veil: !!veil }); return { items, asks: asks(items), tiles: tiles(items) }; };
  // The choices of an event stand side by side: all of them in one row up to four, three to a row when there are five or six.
  // A choice that would stand taller than 420px in its column (conditions, steps of its own, cards to choose from) needs the width:
  // then two stand in a row, on the widest sheet. That is measured once the sheet is drawn.
  let sideFit = rv => { const side = rv.querySelector('.opts.side'); if (side && !side.classList.contains('deep') && [...side.children].some(o => o.offsetHeight > 420)) { side.classList.add('deep'); side.style.setProperty('--n', Math.min(2, side.children.length)); } artFit(rv); };
  // The picture of a window (Kit.scene) is as much smaller as the window would otherwise stand too tall for the screen. Somebody stays in view at every size; a place that would
  // become too low a band lies beside the words only (flat), and gives way altogether in the end (none).
  // What came of a choice opens where the choice stood: the same upper edge, the same width, the same picture.
  const sceneFit = rv => { for (const s of rv.querySelectorAll('.rv-sheet:has(> .k-scene)')) { const v = s.closest('.rv-veil'), c = getComputedStyle(v), pad = parseFloat(c.paddingTop), room = v.clientHeight - pad - parseFloat(c.paddingBottom), who = !!s.querySelector(':scope > .k-scene.who'), after = s.classList.contains('after') && ui.evat, k = who ? '--sh' : '--wh', set = n => s.style.setProperty(k, n + 'px');
      const over = () => Math.max(s.scrollHeight, s.offsetHeight) - room, flat = () => { const h = s.querySelector(':scope > :is(.ehead, .wv-head)'); s.classList.add('flat'); if (h) set(h.offsetTop + h.offsetHeight + 26); };
      if (after) { s.style.width = after[1] + 'px'; if (after[2]) set(after[2]); } const o = over(); if (o > 0) { const n = Math.floor(parseFloat(getComputedStyle(s).getPropertyValue(k)) - o); if (who) { set(Math.max(s.matches('.joined') ? 84 : 100, n)); if (over() > 0 && s.matches('.joined')) s.classList.add('close'); } else if (n >= 200) set(n); else { flat(); if (over() > 0) s.classList.add('none'); } }
      if (after && over() <= 0) { s.style.alignSelf = 'start'; s.style.marginTop = Math.max(0, Math.min(after[0] - pad, room - s.offsetHeight)) + 'px'; } }
    const e = rv.querySelector('.rv-sheet.event:not(.ordeal, .od-new, .gfight)'); if (e) ui.evat = [e.offsetTop, e.offsetWidth, parseFloat(e.style.getPropertyValue('--wh')) || parseFloat(e.style.getPropertyValue('--sh')) || 0]; };
  // Cards and gear under one result: where the window is too low for one above the other, they stand side by side (abreast), then a little smaller; the first step that holds everything
  // without scrolling is taken, and if none does, the one that leaves the least to scroll.
  const JOIN = ['', 'tight', 'abreast', 'abreast tight', 'tight tighter', 'abreast tight tighter'], joinFit = j => { let best = null; const set = k => { j.classList.remove('tight', 'tighter', 'abreast'); if (k) j.classList.add(...k.split(' ')); };
    for (const k of JOIN) { set(k); const o = j.scrollHeight - j.clientHeight; if (o <= 1) return; if (!best || o < best[1]) best = [k, o]; } set(best[0]); };
  // Where what an event asks and gives needs the height, its painting gives way: first to a low band, then altogether.
  const artFit = rv => { const j = rv.querySelector('.rv-sheet.joined.two'); if (j) { joinFit(j); if (j.classList.contains('still') && ui.join) j.scrollTop = ui.join.top || 0; } const o = rv.classList.contains('beside') && rv.querySelector('.rv-sheet.ordeal'); if (o && !o.classList.contains('painted') && !o.classList.contains('slim') && o.scrollHeight > o.clientHeight + 1) o.classList.add('slim'); sceneFit(rv); const s = rv.querySelector('.rv-sheet.painted, .rv-sheet.doors'), v = s && s.closest('.rv-veil'); if (!s) return; if (rv.classList.contains('beside')) { for (const k of ['low', 'low slim', 'none slim']) { if (s.scrollHeight <= s.clientHeight + 1) return; s.classList.remove('low'); s.classList.add(...k.split(' ')); } return; } const c = getComputedStyle(v), room = v.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom);
    for (const k of ['low', 'none', 'none slim']) { if (Math.max(s.scrollHeight, s.offsetHeight) <= room + 1) return; s.classList.remove('low'); s.classList.add(...k.split(' ')); } };
  // what happened, as the rules report it (the `out` of a result), drawn with the same tiles
  function outTiles(out) { const worded = fx => tile(R.gives(S, { fx: [fx] })[0] || {}), l = (out || []).map(o => { const name = id => (X.CARDS[id] || { name: id }).name;
      switch (o.k) {
        case 'coin': case 'body': case 'max': case 'nerve': case 'nerveMax': return o.n ? worded([o.k, o.n]) : '';
        case 'attr': return o.n ? worded(['attr', o.id, o.n]) : '';
        case 'card': return cardTile(o.id, o.up, { tag: 'Added', ed: o.ed });
        case 'burden': { const c = S && S.me ? S.me.deck.filter(c => c.id === o.id && c.from).pop() : null; return cardTile(o.id, false, Object.assign({ n: o.n, bad: true, tag: 'Added' }, c ? { from: c.from, at: c.at } : null)); }
        case 'mended': case 'lost': return cardTile(o.id, o.up, { tag: 'Removed', dim: true, t: `${name(o.id)} is removed from your deck.` });
        case 'left': return D.followers[o.id] ? followerTile(o.id, { tag: 'Left you', dim: true }) : cardTile(o.id, o.up, { tag: 'Left here', dim: true, t: `${name(o.id)} is no longer in your deck.` });
        case 'upgraded': return cardTile(o.id, true, { tag: 'Upgraded', ed: o.ed });
        case 'edition': { const E = root.Editions.LIST[o.ed]; return cardTile(o.id, o.up, { tag: 'Special', ed: o.ed, t: `${o.blow ? `${name(o.id)} dealt the last blow. It` : name(o.id)} is a special edition from now on (${E.name}). It plays the same.` }); }
        case 'held': return cardTile(o.id, o.up, { tag: 'Held', t: `${name(o.id)} is Held from now on.` });
        case 'gear': return gearTile(o.id);
        case 'dropped': return gearTile(o.id, { tag: 'Put down', dim: true });
        case 'follower': return followerTile(o.id, { tag: 'Joined' });
        case 'trait': return traitTile(o.id);
        case 'untrait': return traitTile(o.id, { tag: 'Lost', dim: true });
        case 'turned': return cardTile(o.id, false, { bad: true, t: o.text });
        case 'school': return schoolTile(o.id, 'This school is open to you now. Its cards are among the cards you are offered.');
        default: return ''; } }).join(''), favs = (out || []).filter(o => o.k === 'favour').map(o => favWord(o, o.text)).join(''), says = (out || []).filter(o => o.say || (o.k === 'burden' && o.why)).map(o => `<p class="say">${esc(o.say || `${(X.CARDS[o.id] || {}).name || 'A Burden'}: ${o.why}`)}</p>`).join('');
    return (l ? `<div class="gives outs">${l}</div>` : '') + (favs ? `<p class="efav">${favs}</p>` : '') + says; }
  // What came of it, in the head of a result: the tiles, and beside them, where there is room, every line that says more (else under them, in two columns if they are wide enough).
  // So a result with many lines stays low, and what you choose next stands on the same screen.
  function came(out) { const h = outTiles(out); if (!h) return ''; const b = doc.createElement('div'); b.innerHTML = h; const l = [...b.children], says = l.filter(e => e.matches('p')); if (!says.length) return h;
    return `<div class="rv-came${l.length === says.length ? ' bare' : ''}">${l.filter(e => !says.includes(e)).map(e => e.outerHTML).join('')}<div class="lines">${says.map(e => e.outerHTML).join('')}</div></div>`; }
  const person = (id, w, h) => K.plate('figure', id, w || 110, h || 142);   // someone met on the way, in the Plate frame

  // ------------------------------------------------------------------------------------------------ the side panel: who you are
  const schoolBadge = id => { const G = D.schools[id] || { name: id }; return `<span class="sbadge sc-${esc(id)}"${K.tip({ rvSchool: id })}>${ic(schoolIc(id))}</span>`; };
  const stat = (sym, kc, num, label, tip, act) => `<span class="stat${act ? ' can' : ''}"${act ? ` data-do="${act}" role="button"` : ''}${K.tip(tip)}><span>${ic(sym, kc)}<b>${num}</b></span><i>${label}</i></span>`;
  // the inventory: one square for each slot the game has. A filled square shows the piece; an empty one shows what the slot is for.
  // `size` is the side of the square (80 in the panel); `named` writes the name of the piece and of the slot under it (the character sheet).
  function gearSlot(s, size, named) { const id = S.me.gear[s], G = id && D.gear[id], z = size || 80, st = size ? ` style="width:${z}px;height:${z}px"` : '';
    const sq = G ? `<span class="gslot full"${st}${K.tip(gearSpec(id))}>${K.tile('gear', id, { size: z })}</span>`
      : `<span class="gslot empty"${st}${K.tip({ h: `${R.SLOTS[s]} slot`, k: 'Gear', t: `You carry nothing in your ${R.SLOTS[s]} slot.` })}>${ic(SLOT_IC[s] || 'pack')}<em>${esc(R.SLOTS[s])}</em></span>`;
    return named ? `<span class="named${G ? ` r${G.tier || 0}` : ' none'}">${sq}<b>${G ? esc(G.name) : 'Nothing'}</b><i>${esc(R.SLOTS[s])}</i></span>` : sq; }
  function followerSlot(f, size, named) { const G = f && D.followers[f], z = size || 58, st = size ? ` style="width:${z}px;height:${z}px"` : '';
    const sq = !G ? `<span class="fslot empty"${st}${K.tip({ h: 'Room for a follower', k: 'Follower', t: 'You can lead 1 follower, and 1 more for every 2 points of Presence.' })}>${ic('companion')}</span>`
      : `<span class="fslot full"${st}${K.tip(Object.assign({ rvFollower: f }, cardsOf(G)[0] ? { card: cardsOf(G)[0] } : null))}>${K.tile('follower', f, { size: z })}${G.wish && !named && !wishMade(f) ? '<em class="wmark">Wish</em>' : '' /* EXPANSION 4D */}</span>`;
    return named ? `<span class="named${G ? '' : ' none'}">${sq}<b>${G ? esc(G.name) : 'Nobody'}</b>${G && G.wish ? `<em class="wish${wishMade(f) ? ' made' : ''}">${esc(R.wishShort(S, f))}</em>` : '' /* EXPANSION 4D */}</span>` : sq; }
  // EXPANSION 4D (added line): a wish. In the side strip the tile says that there is one, as long as it is open; under the name on the sheet of the character stands which
  const wishMade = f => !!((S.me.co || {})[f] || {}).wish;
  const healthRow = m => `<div class="health"><div class="hl"><span class="t-label"${K.tip(gl('health'))}>Health</span><span class="barnum">${K.val('body', `${Math.max(0, m.body)} / ${m.max}`, { tip: gl('health') })}</span></div>${K.bar(Math.max(0, m.body), m.max, { me: 1 })}</div>`;
  const nerveRow = m => `<div class="row">${ic('nerve', 'k-nerve')}<span class="term"${K.tip(gl('nerve'))}>Nerve</span>${K.pips(m.nerve, m.nerveMax)}</div>${flaskRow(m) /* EXPANSION 5b */}`;
  // EXPANSION 5b: what was left in the Kettle after the last fight goes with you in your Flask, and stands under your Nerve
  function flaskRow(m) { const l = m.flask && m.flask.in || []; if (!l.length) return ''; const n = k => l.filter(x => x === k).length; return `<div class="row">${ic('flask')}<span class="term"${K.tip({ h: 'Your Flask', i: 'flask', t: [(K.gloss('flask') || {}).text].filter(Boolean).concat(`In it now: ${['herb', 'salt', 'ash'].filter(n).map(k => `${n(k)} ${{ herb: 'Herb', salt: 'Salt', ash: 'Ash' }[k]}`).join(', ')}.`) })}>Flask</span><span class="flask-in">${l.map(k => ic(k)).join('')}</span></div>`; }
  const statsRow = (m, b, deck) => `<div class="stats">${stat('coin', 'k-coin', m.coin, 'Coin', gl('coin'))}${stat('card', '', m.deck.length, 'Fight deck', { h: 'Your fight deck', t: `${plural(m.deck.length, 'card')}.${deck ? ' Select this to see every card.' : ''}` }, deck ? 'deck' : null)}${stat('burden', 'k-wound', b, b === 1 ? 'Burden' : 'Burdens', gl('burden'))}</div>`;
  const journalBtn = () => { const n = heldNow().length; return K.btn(`Journal${n ? ` <b class="n">${n}</b>` : ''} <span class="key">J</span>`, { quiet: true, attrs: 'data-do="journal"' }); };
  function side() { const m = S.me, b = R.burdens(S).length, cap = m.followers.length + Math.max(0, R.room(S));
    return `<aside class="rv-side"><div class="whoami">${fig(m.fig, 1, { of: 'hero/' + m.hero })}<div class="meinfo"><div class="t-name who">${nameOf(m)}</div><div class="t-label">Schools</div><div class="schools">${m.schools.map(schoolBadge).join('')}</div></div></div>
      ${healthRow(m)}<div class="scroll">
      ${nerveRow(m)}
      ${statsRow(m, b, true)}
      <h3>Attributes</h3><div class="attrs">${Object.keys(R.ATTRS).map(a => `<span class="attr"${K.tip(attrTip(a))}>${ic(a)}<i>${esc(attrName(a).slice(0, 3))}</i><b>${m.attr[a] || 0}</b></span>`).join('')}</div>
      ${m.traits.length ? `<h3>Traits</h3><div class="traits">${m.traits.map(t => { const G = D.traits[t] || { name: t }, c = cardsOf(G)[0]; return `<span class="trait"${K.tip(Object.assign({ rvTrait: t }, c ? { card: c } : null))}>${ic('trait')}${esc(G.name)}</span>`; }).join('')}</div>` : ''}
      <h3>Gear</h3><div class="inv">${R.slotsOf(S).map(s => gearSlot(s)).join('')}</div>
      <h3>Followers<span>${m.followers.length} of ${cap}</span></h3><div class="fols">${Array.from({ length: Math.max(cap, 1) }, (_, i) => followerSlot(m.followers[i])).join('')}</div></div>
      <div class="foot">${K.btn('Character <span class="key">C</span>', { quiet: true, attrs: 'data-do="character"' })}${S.map ? journalBtn() : ''}${K.btn('Menu', { quiet: true, attrs: 'data-do="menu"' })}</div></aside>`; }
  // the character as a sheet of its own: the same things as the panel, larger and with their names, to lay over any screen (a fight included)
  function characterSheet(still) { const m = S.me, b = R.burdens(S).length, cap = m.followers.length + Math.max(0, R.room(S));
    const school = s => { const C = D.schools[s] || { name: s }; return `<div class="sch">${schoolBadge(s)}<div><b>${esc(C.name)}</b><span>${esc(C.line || '')}</span></div></div>`; };
    const trait = t => { const G = D.traits[t] || { name: t }, c = cardsOf(G)[0]; return `<div class="ctrait"><span class="trait"${K.tip(Object.assign({ rvTrait: t }, c ? { card: c } : null))}>${ic('trait')}${esc(G.name)}</span>${K.lines(G.text || '', { tips: false })}</div>`; };
    // the Ordeals that are over: the story, the day it ended, and what became of you; the rule only where no trait above says it already
    const ended = (S.map || S.g /* EXPANSION 6b: and in the Gauntlet */) && R.ordealMarks ? R.ordealMarks(S) : [], ordeal = o => `<div class="ctrait"><span class="trait">${ic('name')}${esc(o.title)}</span><div><p>${esc(o.life)} <i>${S.g ? 'Stretch' /* EXPANSION 6b */ : 'Day'} ${o.day}</i></p>${m.traits.some(t => (D.traits[t] || {}).name === o.name) ? '' : K.lines(o.rule || '', { tips: false })}</div></div>`;
    return K.sheet({ title: esc(m.name), sub: 'Your character', style: 'width:1080px', body: `<div class="rv-char"><div class="cleft">${fig(m.fig, 2, { of: 'hero/' + m.hero })}${healthRow(m)}${nerveRow(m)}${statsRow(m, b, !still)}</div>
      <div class="cright"><h3>Schools</h3><div class="cschools">${m.schools.map(school).join('')}</div>
        <h3>Attributes</h3><div class="attrs">${Object.keys(R.ATTRS).map(a => `<span class="attr"${K.tip(attrTip(a))}>${ic(a)}<i>${esc(attrName(a))}</i><b>${m.attr[a] || 0}</b></span>`).join('')}</div>
        ${m.traits.length ? `<h3>Traits</h3><div class="ctraits">${m.traits.map(trait).join('')}</div>` : ''}
        ${ended.length ? `<h3>Ordeals</h3><div class="ctraits cords">${ended.map(ordeal).join('')}</div>` : ''}
        <h3>Gear</h3><div class="cinv${R.slotsOf(S).length > 6 ? ' seven' : ''}">${R.slotsOf(S).map((s, i, l) => gearSlot(s, l.length > 6 ? 88 : 104, true)).join('')}</div>
        <h3>Followers<span>${m.followers.length} of ${cap}</span></h3><div class="cfols">${Array.from({ length: Math.max(cap, 1) }, (_, i) => followerSlot(m.followers[i], 104, true)).join('')}</div></div></div>` }); }

  // ------------------------------------------------------------------------------------------------ the map: the main screen of a run
  // The painter (ui/map-view.js) draws the continent in an element of its own, under these screens: render() builds .rv anew each time
  // and must not build the map anew with it. Sheets and the fight lie over the map. With no sheet open, only the strip of the character
  // does. The painter asks these screens what the player knows of a site (know), what to say of it (describe), and what to say of where
  // the player stands (status); it tells them when the player travels or makes camp.
  let mapView = null, mapW = null, mapSig = '';
  const onMap = () => !!(S && !S.over && S.map && root.MapView && R.world(S));
  const mapFree = sheet => onMap() && !fight && !ui.moving && (sheet || !ui.sheet) && !ui.fault && !ui.od && !S.modal && !S.pending && !S.fight && !S.map.busy;
  let sigOf = () => { const M = S.map, m = S.me; let k = 0; for (const id in M.seen) k += M.seen[id]; return [M.at, M.day, k, M.dealt, Object.keys(M.done).length, M.lords, m.body, m.max, m.nerve, m.coin, S.carry.noHeal ? 1 : 0, S.modal ? 1 : 0, (M.errands || []).map(e => e.id + (e.found ? '+' : '')).join('/'), JSON.stringify(M.favour || {}), M.order ? M.order.to + (M.order.calm ? 'c' : '') : '', ui.promise, planMode(), ui.pick, ui.peek, ui.spot].join(); };
  function showMap() { const W = R.world(S), fast = !!opts.fast;
    if (!mapView || mapW !== W) { dropMap(); mapW = W; mapEl.style.display = ''; const A2 = W.fake && root.MapFake ? root.MapFake : root.World || {};
      mapView = root.MapView.mount(mapEl, { W, at: S.map.at, biomes: A2.BIOMES, sea: A2.SEA, grades: R.D.land.GRADE_TEXT.map(t => t.replace(/^\w+ land\. /, '')), know: s => S && S.map ? R.know(S, s.id) : 0, describe, status, errands: marks, cover: () => { const b = rv.querySelector('.rv-strip'), m = mapEl.getBoundingClientRect(), c = b && b.getBoundingClientRect(); return c ? [c.right - m.left, c.bottom - m.top] : null; }, onTravel, pick: planPick, onCamp: () => { if (mapFree() && !R.campOff(S)) act('camp'); } }); mapSig = sigOf(); }
    if (!mapView.dress) mapView.dress = dressPanel;
    if (!mapView.days) mapView.days = e => R.daysOf(S, e);   // the days a way takes this character (a mount, a guide: run.js, “the company”)
    if (!mapView.state) { mapView.state = s => S && S.map && S.map.done[s.id] ? (R.returnOf(S, s.id) || {}).state || '' : ''; mapWon = -1; }   // what has become of the sites you have dealt with (MAP.md, "Coming back")
    if (mapWon !== (S.map.won | 0)) { mapWon = S.map.won | 0; mapSig = ''; }                                                                // towns, services and enemies that ran change with the fights you win
    mapEl.style.visibility = ''; const sig = sigOf(), at = S.map.at;
    // the marker follows the rules: after a yielded fight it walks back along the way it came
    if (mapView.at !== at) { if (ui.target !== at) { ui.target = at; mapSig = sig; mapView.set({ at, instant: fast }).then(() => { if (ui.target === at) ui.target = null; }); } }
    else if (sig !== mapSig) { mapSig = sig; mapView.refresh(); } }
  function dropMap() { if (mapView) mapView.destroy(); mapView = null; mapW = null; mapSig = ''; ui.target = null; ui.moving = false; ui.said = null; mapEl.style.display = 'none'; mapEl.style.left = mapEl.style.right = ''; mapEl.classList.remove('planned'); planKept = null; }
  // what just happened on the map, to say under the strip
  const sayNote = lead => { const out = (S.note || []).filter(Boolean), html = outTiles(out); ui.said = lead || html ? { lead: lead || '', html } : null; };
  // The player goes to a neighbouring site. The rules settle it at once; the marker walks the way first, and then the sheet or the fight opens.
  function onTravel(site) { if (!mapFree() || !site) return; const id = site.id; if (!R.travel(S, id)) return; K.tip.hide(); ui.said = null; if ((S.note || []).some(o => o && o.say)) sayNote(''); store.save(S); heard();
    if (root.GameSound && !opts.fast) root.GameSound.road(site.sub); ui.moving = true; ui.target = S.map.at; mapSig = sigOf(); const there = () => { ui.moving = false; ui.target = null; settle(); };
    mapView.set({ at: S.map.at, instant: !!opts.fast }).then(there, there); }
  // The camp: one sheet to choose how many nights, with what each choice gives and risks. What came of it is told on one sheet of the rules (a result).
  const risk = c => `${Math.round(c * 10) / 10}%`, LONG = 7;
  function campSheet() { const C = R.campPlan(S), m = S.me, L = R.standing(S).land; if (C.off) return ''; const N = C.nights, full = N.find(x => x.body >= m.max), last = N[N.length - 1], hurt = m.body < m.max && C.heal > 0;
    const show = N.length <= LONG ? N : N.filter((x, i) => i < LONG - 1 || x === last || x === full);
    const row = x => { const end = hurt && x === full ? 'Until your Health is full' : x === last && !hurt ? 'Until your Nerve is full' : x === last ? 'Until Health and Nerve are full' : '';
      return `<button type="button" class="opt cnight" data-do="camp:${x.n}"><span class="cn"><b>${plural(x.n, 'night')}</b>${end ? `<i>${end}</i>` : ''}</span><span class="cv">${K.icon('body', 'k-body')} <b>${x.body}</b><i>of ${m.max}</i></span><span class="cv">${K.icon('nerve', 'k-nerve')} <b>${x.nerve}</b><i>of ${m.nerveMax}</i></span><span class="cv"><b>${plural(x.days, 'day')}</b>${x.late.length ? `<em class="term"${K.tip({ h: 'Too late for an errand', t: x.late.map(t => `The last day of “${t}” passes while you camp. That breaks the promise.`) })}>breaks a promise</em>` : ''}</span><span class="cv cr">${K.icon('fight')} <b>${risk(x.chance)}</b></span></button>`; };
    return K.sheet({ title: 'Make camp', sub: `${esc(L.name)} · ${GRADES()[gradeHere()]} land`, style: 'width:860px', body: `<div class="rv-camp">
      <div class="chead"><span>Nights</span><span>Health</span><span>Nerve</span><span>Time</span><span class="term"${K.tip({ h: 'Chance of an attack', t: 'The chance that you are attacked before these nights are over. An attack ends the camp.' })}>Attack</span></div>
      <div class="opts">${show.map(row).join('')}</div>${C.noHeal ? `<p class="text">${esc(C.noHeal)}</p>` : ''}
      <div class="crule">${K.lines(C.why)}${C.watch.length ? `<div class="cwatch"><span class="t-label">On watch</span>${C.watch.map(w => `<span><b>${esc(w.name)}</b> ${risk(w.n)} less risk each night</span>`).join('')}</div>` : ''}${C.slept ? `<div class="cwatch"><span class="t-label">Before</span><span>You have camped ${plural(C.slept, 'night')} at this site.</span></div>` : ''}</div></div>` }); }
  const GRADES = () => R.D.land.GRADES, gradeHere = () => R.sight(S, S.map.at).land.grade;

  // ---- the promises held, as the painter shows them. One of them is the one whose way is drawn: the one last promised or chosen in the journal ----
  const heldNow = () => (S && S.map && R.errands(S) || { held: [] }).held, chosenId = l => ui.promise === 'none' ? null : l.some(v => v.id === ui.promise) ? ui.promise : l.length ? l[0].id : null;
  function marks() { const mode = planMode(); if (mode) return planMarks(mode); const l = heldNow(), on = chosenId(l); return l.map(v => ({ title: v.title, label: v.to && v.to.name ? v.to.name : v.title, left: v.left, flag: 'A promise', late: v.can === false, chosen: v.id === on, to: v.shown, land: v.shown == null && v.land ? v.land.id : null, maybe: v.maybe, way: v.way && v.way.edges.length ? v.way : null })); }
  const favourTip = f => ({ h: f.line, k: 'Favour', t: [f.now].concat(f.rules) }), favourVal = f => `<span class="term fav${f.n > 0 ? ' up' : f.n < 0 ? ' down' : ''}"${K.tip(favourTip(f))}>${f.mark}</span>`;

  const SORT = { healer: 'A healer', rest: 'A place to rest', smith: 'A smith', trader: 'A trader', trainer: 'A trainer', shrine: 'A shrine' };
  const inl = html => html ? `<span class="rv rv-in">${html}</span>` : '';      // tiles of these screens inside the painter's panel
  const foeName = (id, called) => { const f = D.foes[id]; return f ? `<span class="thing"${K.tip({ rvFoe: id, t: S.met && S.met[id] ? [f.habit].filter(Boolean) : [] })}>${esc(called || f.name)}</span>` : 'An enemy'; };
  const range = (t, word) => !t ? '' : t[0] === t[1] ? `${K.RARITY[t[0]]} ${word}` : `${K.RARITY[t[0]]} to ${K.RARITY[t[1]]} ${word}`;
  // what a fight pays, in words: coin by the enemy's level, cards to choose from, gear, a trophy
  function paysWords(p, lvl) { if (!p) return ''; const bits = [`${ic('coin', 'k-coin')} <b>${p.coin[0] + p.coin[1] * lvl}</b> coin`];
    if (p.cards && p.cards.n) bits.push(`<span class="term"${K.tip({ h: 'Cards on offer', t: `If you win, you are offered ${plural(p.cards.n, 'card')} (${range(p.cards.tier, p.cards.n === 1 ? 'card' : 'cards')}) and may add 1 of them to your deck.` })}>1 of ${plural(p.cards.n, 'card')}</span>`);
    if (p.gear && p.gear.n) bits.push(`<span class="term"${K.tip({ h: 'Gear on offer', t: `If you win, you are offered ${plural(p.gear.n, 'piece')} of gear (${range(p.gear.tier, 'gear')}) and may take 1 of them.` })}>1 of ${plural(p.gear.n, 'piece')} of gear</span>`);
    if (p.trophy >= 1) bits.push(`<span class="term"${K.tip({ h: 'A trophy', t: 'If you slay the enemy, 1 of the enemy’s own cards is among the cards you are offered.' })}>a trophy</span>`);
    return bits.join(', '); }
  // the level of the enemy at a site, and in the hover what it is made of
  const levelRow = (id, lvl) => { const l = R.levelOf(S, id); return ['Enemy level', `<span class="term"${K.tip({ h: 'Enemy level', t: (l ? [l.parts.map(p => `[${p.n < 0 ? '' : '+'}${p.n}${p.n ? '!' : ''}] ${p.why}`).join('\n')] : []).concat(R.strength(S).rule.split('\n')[0]) })}>${l ? l.level : lvl}</span>`]; };
  const strongTip = () => { const T = R.strength(S); return { h: 'How strong enemies are', k: T.text, t: [T.rule] }; };
  // What the panel of the map says of a site. An unknown site: only that something is there. A known kind: what kind. Known contents:
  // what land.js deals there. Always the land and its law, and (by the painter) the way there and its days.
  function describe(s) { if (!S || !S.map) return {}; const v = R.sight(S, s.id); if (!v) return {}; const L = v.land, P = L && R.lawPlace(L), d = v.holds, out = { rows: [], notes: [] };
    out.ret = v.ret || null; if (v.ret && v.ret.state === 'back') v.done = false;   // what a return finds (MAP.md, "Coming back"). A site whose enemy is back is told as any site held by enemies
    if (L) { const up = v.kind === 'elite' ? 'a stronger enemy' : v.kind === 'lord' ? 'the lord of the land' : '', T = R.strength(S), about = R.D.land.GRADE_TEXT[L.grade]; out.land = { name: L.name, kind: P ? P.name : '', tip: K.tip({ h: `A ${GRADES()[L.grade]} land`, t: [about.replace(/^\S+ land\. /, ''), 'A land is as hard as this in every run.'] }) };
      out.dangerTip = K.tip({ h: 'Danger', t: [about].concat(up ? `This is ${up}, 1 level above the others.` : [], T.text) }); if (L.law && L.law.name) out.law = { name: L.law.name, html: K.lines(L.law.short), tip: K.tip({ h: L.law.name, k: `The law of ${L.name}`, t: [L.law.text].concat(P && P.twist && !L.lordDown ? [P.twist] : []) }) }; }
    if (v.favour) out.realmRows = [['Favour', favourVal(v.favour)]];
    if (v.people && v.people.length) { const say = 'in this realm is against its own people:', W = R.world(S), realm = W.realms[s.realm]; out.realmTip = K.tip({ h: realm.name.replace(/^./, c => c.toUpperCase()), k: realm.ruler || 'Realm', t: `About 1 fight in 3 ${say} ${v.people.map(f => D.foes[f].name).join(', ')}.` });
      if (!v.here) out.people = `About <b>1 fight in 3</b> ${say} ${v.people.map(f => foeName(f)).join(', ')}.`; }   // where you stand, the panel is full of the ways that lead on: there the name of the realm says it
    for (const e of v.errands || []) out.rows.push(['Your errand', `<span class="term"${K.tip({ h: e.title, k: e.name, t: [e.line, e.says.more, e.says.day] })}>${esc(e.title)}</span> <i>${e.left == null ? '' : e.left > 0 ? `${plural(e.left, 'day')} left` : 'Today is the last day'}</i>`]);
    const hunt = (v.errands || []).find(e => e.kind === 'hunt');
    const lordDown = !!(L && L.lordDown), foe = v.kind === 'fight' || v.kind === 'elite' || v.kind === 'lord', town = v.kind === 'town', service = v.kind === 'service';
    if (v.here) { const C = R.campPlan(S), free = mapFree(), can = !C.off && free;
      out.text = S.map.busy ? '' : !v.done ? 'The door here is still shut. You may go to it again, or travel on and come back later.' : d && (town || service || s.kind === 'start') ? d.holds : 'You have dealt with this site.';
      if (d && d.title && !s.name && (town || service)) out.title = d.title;
      out.camp = { off: !can, label: 'Make camp', hint: can ? C.risk ? `The ${C.slept ? 'next' : 'first'} night: ${C.risk}% risk of an attack.` : 'Nobody is left here to attack you.' : free ? C.off : '' };
      if (lordDown) out.notes.push({ text: 'The lord of this land is beaten.', good: true });
      return out; }
    if (v.level < 2) { if (lordDown) out.notes.push({ text: 'The lord of this land is beaten.', good: true }); return out; }
    if (v.done && d && (town || service)) { out.text = d.holds; if (d.title && !s.name) out.title = d.title; out.holds = (d.shops || []).map(x => ({ name: x.name, text: x.holds, good: x.sort === 'healer' || x.sort === 'rest' })); return out; }   // a town or a service you have been to still offers what it holds
    if (v.done) { if (d && (town || service)) { out.text = `${d.holds} You have been here, and you can enter again.`; if (d.title && !s.name) out.title = d.title; } return out; }
    // ---- the kind is known ----
    if (foe) { if (v.kind === 'lord' && lordDown) out.notes.push({ text: 'The lord of this land is beaten. Nobody holds this seat.', good: true });
      else out.notes.push({ text: v.kind === 'lord' ? `You arrive at the gate${v.level < 3 ? ', and there you see who holds the seat and at what level. You' : '. There you'} may turn back. Once you are in, you cannot yield to the lord of a land.` : 'The fight begins when you arrive. If you yield, you go back to the site you came from, and the enemy stays here.', bad: true });
      if (v.kind === 'lord' && !lordDown && P && P.twist) out.notes.push({ text: P.twist, html: K.lines(P.twist) });
      if (v.named && !lordDown) out.notes.push({ text: 'This lord holds this seat in every run.' }); }
    if (town && !S.map.told[s.id]) { const r = R.KNOW[s.sub] || R.KNOW.village; out.notes.push({ text: r.text, good: true }); }
    if (v.kind === 'event' && v.sub === 'door' && v.level < 3) out.notes.push({ text: 'You may leave the door shut and come back later.' });
    if (v.kind === 'crossing' && v.level < 3) out.notes.push({ text: 'A crossing asks a toll, or a guard bars the way. Once you have paid or won, you cross freely for the rest of the run.' });
    if (v.level < 3 || !d) return out;
    // ---- what the site holds is known ----
    out.text = d.holds || undefined; if (v.kind === 'event' && d.holds) out.said = K.lines(d.holds, { tips: false, cls: 'mv-say' }); if (d.title && !s.name) out.title = d.title;
    if (foe && !(v.kind === 'lord' && lordDown) && d.foe) { const T = d.term && D.terms.find(t => t.id === d.term), lvl = hunt ? hunt.level : v.foeLevel;
      out.rows.push(['Enemy', hunt ? `${foeName(hunt.foe)} <i>${esc(hunt.band || '')}</i>` : foeName(d.foe, d.called)], levelRow(s.id, lvl)); if (T && !hunt) out.rows.push(['Condition', `<span class="thing"${K.tip({ h: T.name, k: 'A condition on this fight', t: T.rule || T.line })}>${esc(T.name)}</span>`]);
      out.rows.push(['A win pays', paysWords(d.pays, lvl)]); }
    else if (town || service) out.holds = (d.shops || []).map(x => ({ name: x.name, text: x.holds, good: x.sort === 'healer' || x.sort === 'rest' }));
    else if (v.kind === 'cache' && d.cache) out.rows.push(['It holds', inl(tiles(R.gives(S, { fx: d.cache.fx })))]);
    else if (v.kind === 'event' && d.door) { const o = { label: d.label, fx: d.door.fx, need: d.need, foul: d.door.foul }, G = givesOf(o), no = R.lack(S, o);
      out.rows.push(['Behind the door', inl((G.asks || '') + G.tiles) || 'Nothing']); if (no) out.notes.push({ text: `You cannot open this door now. ${no}`, bad: true }); out.notes.push({ text: 'You may leave the door shut and come back later.' }); }
    else if (v.kind === 'crossing') { if (d.toll) out.rows.push(['Toll', `${ic('coin', 'k-coin')} <b>${d.toll.coin}</b> coin`]); if (d.foe) out.rows.push(['Guard', foeName(d.foe)], levelRow(s.id, v.foeLevel)); }
    return out; }
  // ---- places that remember you, and the pictures of places (MAP.md, "Coming back"; ui/README.md, "Pictures of places") ----
  // The picture of a place, where one is painted: the place's own (site/<its name>), else its kind in this kind of country (site/<kind>-<family>), else its kind
  // (site/<kind>), else the country itself (place/<kind of land>). A place keeps its picture: where several are painted, the site chooses among them (the key).
  // A site whose kind you do not know, an event, and a site that is emptied show the country alone. Null where nothing is painted: then no picture is shown.
  const slugOf = t => String(t || '').toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const PIC_KIND = { town: s => s.sub || 'town', service: s => s.sub, crossing: s => s.sub, fight: () => 'fight', elite: () => 'fight', lord: () => 'lord', cache: () => 'cache' }, EMPTIED = { fight: 1, elite: 1, cache: 1 };
  function placePic(s, known, sort) { const W = R.world(S), L = W && W.lands[s.land], P = L && D.places[L.kind], gone = !sort && EMPTIED[s.kind] && S.map.done[s.id] && !['back'].includes((R.returnOf(S, s.id) || {}).state);
    const k = sort || (known && !gone && PIC_KIND[s.kind] ? PIC_KIND[s.kind](s) : null), key = 'site ' + s.id + (sort ? ' ' + sort : '');
    for (const n of [k && !sort && s.name ? 'site/' + slugOf(s.name) : null, k && P ? `site/${k}-${P.family}` : null, k ? 'site/' + k : null, L && !sort ? 'place/' + L.kind : null]) if (n && K.final(n, key)) return { name: n, key };
    return null; }
  // a service that nobody keeps (a pond, a chapel, a hut by the road): its own painting (place/svc-<id> or figure/svc-<id>), else the one of its kind in this kind of country
  const svcPic = (id, sort, land) => { const fam = (D.places[land] || {}).family, n = ['figure/svc-' + id, 'place/svc-' + id, sort && fam ? `site/${sort}-${fam}` : null, sort ? 'site/' + sort : null].find(n => n && K.final(n)); return n ? { name: n, key: 'svc ' + id } : null; };
  const placePlate = (p, w, h, cls) => p ? K.plate(p.name.slice(0, p.name.indexOf('/')), p.name.slice(p.name.indexOf('/') + 1), w, h, { look: p.key, cls }) : '';
  // the one line that says what a return finds, with its rule on hover: in the panel of the map, and on the sheet of a town or a service
  const retLine = (r, cls) => r && r.text ? `<p class="rv-ret s-${r.fresh ? 'new' : r.state || 'open'}${cls ? ' ' + cls : ''}"><i></i><span${r.rule ? ` class="term"${K.tip({ h: r.state === 'quiet' || r.state === 'back' ? 'An enemy that ran' : 'New offers', t: r.rule })}` : ''}>${esc(r.text)}</span></p>` : '';
  let mapWon = -1;
  { const told = describe; describe = s => { const out = told(s), r = out.ret; if (!S || !S.map) return out;
      const p = placePic(s, R.know(S, s.id) >= 2); if (p) out.banner = placePlate(p, 348, 132, 'mv-plate');
      if (r && r.text) { const own = out.text && out.text !== 'You have dealt with this site.' ? out.said || `<p class="mv-say">${esc(out.text)}</p>` : ''; out.text = out.text || r.text; out.said = retLine(r) + own; }
      return out; }; }
  // what the law of the land you stand in has counted so far
  function landState(st) { const L = st.land, v = (L && L.vars) || {}, bits = []; if (!L) return '';
    if (L.kind === 'market-town' && !L.lordDown) bits.push(`A fight here can be skipped for ${ic('coin', 'k-coin')} <b>${R.LAND['market-town'].buyOff(S)}</b> coin.`);
    if (L.kind === 'pilgrim-road' && v.stations) bits.push(`Stations passed: <b>${v.stations}</b>. You left something at <b>${v.left || 0}</b>.`);
    if (L.kind === 'catacomb') bits.push(`Wake: <b>${v.wake || 0}</b>.`);
    if (L.kind === 'mine' && v.deepest) bits.push(`Deepest level won: <b>${v.deepest}</b>.`);
    if (L.kind === 'fallen-hall' && v.met && !v.down) bits.push(`Fights against the Revenant Knight: <b>${v.met}</b>. The enemy has <b>${v.body}</b> Health left.`);
    if (L.kind === 'ferry' && v.fares && v.fares.length) bits.push(`Cards paid as a fare: <b>${v.fares.length}</b>.`);
    if (L.kind === 'old-road' && (v.guard || v.piles)) bits.push(`Carried to your next fight here: <b>${v.guard || 0}</b> Guard${v.piles ? `, and your deck as the last fight left it` : ''}.`);
    if (L.kind === 'standing-stones' && v.swap) bits.push(`Exchanged while you are here: <b>${esc(attrName(v.swap[0]))}</b> and <b>${esc(attrName(v.swap[1]))}</b>.`);
    if (L.lordDown) bits.push('The lord of this land is beaten.');
    return bits.length ? `<p class="rvm-state">${bits.join(' ')}</p>` : ''; }
  // where the player stands: the day, the land, and a way back into a town, a service, or a door left shut
  function status() { if (!S || !S.map) return ''; const T = R.strength(S), st = R.standing(S), L = st && st.land;
    const again = st && st.again && mapFree() ? `<button type="button" class="btn quiet rvm-again" data-rv="visit">${st.again === 'door' ? 'Go to the door' : st.again === 'town' ? `Enter ${esc(st.name || 'the town')}` : 'Enter again'}</button>` : '';
    return `<p class="rvm-day"><b>Day ${S.map.day}.</b> <span class="term"${K.tip(strongTip())}>${esc(T.text)}</span></p>${L ? `<p class="rvm-land">You stand in <b>${esc(L.name)}</b>.</p>${landState(st)}` : ''}${again}`; }
  // The character while the map is open: a strip in the corner of the map. The whole sheet opens with C, or from the portrait.
  function strip() { const m = S.me, b = R.burdens(S).length, st = R.standing(S), L = st && st.land, law = L && L.law, P = L && R.lawPlace(L);
    return `<div class="rv-strip"><button type="button" class="sface" data-do="character"${K.tip({ h: m.name, k: 'Your character', t: 'Select this, or press C, to see your attributes, your gear, and your followers.' })}>${fig(m.fig, .5, { of: 'hero/' + m.hero, box: [66, 82] })}</button>
      <div class="swho"><div class="sname"><span class="t-name">${nameOf(m)}</span><span class="schools">${m.schools.map(schoolBadge).join('')}</span></div>${healthRow(m)}${nerveRow(m)}</div>
      <div class="sstats">${stat('coin', 'k-coin', m.coin, 'Coin', gl('coin'))}${stat('card', '', m.deck.length, 'Fight deck', { h: 'Your fight deck', t: `${plural(m.deck.length, 'card')}. Select this to see every card.` }, 'deck')}${stat('burden', 'k-wound', b, b === 1 ? 'Burden' : 'Burdens', gl('burden'))}</div>
      ${law && law.name ? `<div class="slaw"><span class="t-label">The law of this land</span><b class="term"${K.tip({ h: law.name, k: `The law of ${L.name}`, t: [law.text].concat(P && P.twist && !L.lordDown ? [P.twist] : []) })}>${esc(law.name)}</b><i>${esc(L.name)}</i></div>` : ''}
      <div class="sbtn">${K.btn('Character <span class="key">C</span>', { quiet: true, attrs: 'data-do="character"' })}${journalBtn()}${K.btn('Menu', { quiet: true, attrs: 'data-do="menu"' })}</div></div>
      ${ui.said ? `<div class="rv-said">${ui.said.lead ? `<b>${esc(ui.said.lead)}</b>` : ''}${ui.said.html}</div>` : ''}`; }
  // ---- where you stand, in the strip and in the panel. The strip has one block for it: the land and its law (with the symbol of the law), and the realm with its
  // colour, its ruler, and your favour there. So no box of its own hangs over the map: the map's "You stand in" box is not shown in the game (run-view.css).
  // In the panel the block of the law holds the counts the law keeps (Run.lawNow: Wake, the Health the Revenant Knight has left, the level of the mine, the price of
  // the market), and a law that is new to you is marked once. These lie over describe(), landState() and strip(), whose own lines stay as they are. ----
  // A law is new to you when the land you entered has another law than the land you left: it is marked while you stand at the site where you entered.
  const lawFresh = () => { if (!S || !S.map) return false; const W = R.world(S), s = W.sites[S.map.at], land = W.lands[s.land], k = land ? R.lawKey(S, land) : null, m = ui.lawMark || (ui.lawMark = { run: null });
    if (m.run !== S) { Object.assign(m, { run: S, land: s.land, kind: k, at: null }); return false; }
    if (m.land !== s.land) { m.at = k && k !== m.kind ? S.map.at : null; m.land = s.land; m.kind = k; } else if (m.at != null && m.at !== S.map.at) m.at = null;
    return m.at === S.map.at; };
  const tallyHtml = now => !now || !now.tally.length ? '' : `<div class="rv-tally">${now.tally.map(c => `<div class="tl"><span>${esc(c.label)}</span><b>${c.n}${c.of != null ? `<i> of ${c.of}</i>` : ''}${c.unit ? `<i> ${esc(c.unit)}</i>` : ''}</b>${c.bar && c.of ? `<u><s style="width:${Math.round(100 * c.n / c.of)}%"></s></u>` : ''}${c.now ? `<p>${esc(c.now)}</p>` : ''}${c.note ? `<p>${esc(c.note)}</p>` : ''}</div>`).join('')}</div>`;
  { const told = describe, stripped = strip;
    describe = s => { const out = told(s); if (!out.law || !S || !S.map) return out; const W = R.world(S), mine = W.sites[S.map.at].land === s.land, now = mine ? R.lawNow(S) : null;
      if (now) out.law.html = (lawFresh() ? '<div class="rv-lawnew">A different law holds here</div>' : '') + out.law.html + tallyHtml(now); return out; };
    landState = st => st.land && st.land.lordDown ? '<p class="rvm-state">The lord of this land is beaten.</p>' : '';
    strip = () => { const h = stripped(); if (!S || !S.map) return h; const W = R.world(S), s = W.sites[S.map.at], st = R.standing(S), L = st && st.land, P = L && R.lawPlace(L), law = L && L.law && L.law.name ? L.law : null, Rm = s.realm >= 0 ? W.realms[s.realm] : null, d = describe(s), T = (root.MapView && root.MapView.TINT) || [];
      const tint = Rm ? (T[Rm.tint & 7] || [150, 150, 150]).map(v => Math.round(v + (255 - v) * .14)).join(',') : '', fav = (d.realmRows || []).filter(r => r[2] !== 'panel').map(r => `${esc(r[0])} ${r[1]}`).join(' · '), up = t => String(t || '').replace(/^./, c => c.toUpperCase());
      const land = L ? `<div class="sw-land"><span class="t-label">You stand in</span><b class="sw-name">${esc(up(L.name))}</b>${law ? `<span class="sw-law term${lawFresh() ? ' new' : ''}"${K.tip({ h: law.name, k: `The law of ${L.name}`, t: [law.text].concat(P && P.twist && !L.lordDown ? [P.twist] : []) })}>${K.icon('law-' + L.kind + (L.second ? '-2' : ''))}${esc(law.name)}</span>` : ''}</div>` : '';
      const realm = `<div class="sw-realm"><span class="t-label">Realm</span>${Rm ? `<b class="sw-name"><i class="chip" style="background:rgb(${tint})"></i><span class="term"${d.realmTip || K.tip({ h: up(Rm.name), k: 'Realm', t: Rm.ruler ? `${up(Rm.ruler)} holds this realm.` : 'A realm.' })}>${esc(up(d.realm || Rm.name))}</span></b><span class="sw-ruler"><i>${esc(Rm.ruler || '')}</i>${fav ? `<em>${fav}</em>` : ''}</span>` : '<b class="sw-name"><i class="chip none"></i>No lord’s land</b><span class="sw-ruler"><i>No realm holds this ground.</i></span>'}</div>`;
      return h.replace(/<div class="slaw">[\s\S]*?<\/div>(?=\s*<div class="sbtn">)/, '').replace('<div class="sbtn">', () => `<div class="swhere${roomy() ? '' : ' stack'}">${land}${realm}</div><div class="sbtn">`); };
    // Side by side where the strip has room beside the panel of the map (it is as wide as 1340 then, at most); else one under the other.
    const roomy = () => { const side = mapEl && mapEl.querySelector('.mv-side'), z = K.zoom || 1, edge = side && side.offsetWidth ? side.getBoundingClientRect().left : root.innerWidth || 1600; return (edge - rv.getBoundingClientRect().left) / z >= 1340 + 16 + 14; };
    root.addEventListener('resize', () => { const w = rv.querySelector('.rv-strip .swhere'); if (w) w.classList.toggle('stack', !roomy()); }); }
  // a town: its services, each of which opens its own sheet, and what the town has told
  const favourLine = f => `<p class="favline">${ic('favour')}<span>Favour with <b>${esc(f.name)}</b>:</span> ${favourVal(f)}</p>`;
  // the lords every town of a realm knows: who, where, how strong now, and how far. The kind of site and its way are on the map from then on
  function lordRows(M) { const l = S.map ? R.lordsKnown(S, M.site) : []; if (!l.length) return ''; const say = x => `<span class="tlord${x.down ? ' down' : ''}"><b>${x.down ? esc(x.title) : foeName(x.foe, x.title)}</b><span>${esc(x.name)}, in ${esc(x.land)}${root.DeathsView ? root.DeathsView.lordRow(x) : '' /* THE DEATHS (added) */}</span>${x.down ? '<i>Beaten</i>' : `<i>level ${x.level}</i>`}<i>${x.days == null ? 'No way' : x.past.length ? `<span class="term"${K.tip({ h: plural(x.days, 'day'), t: `Every way to ${x.name} leads through the seat of another lord. The shortest way leads through ${x.past.join(' and ')}.` })}>${plural(x.days, 'day')}</span>` : plural(x.days, 'day')}</i></span>`;
    return `<div class="tlords"><span class="t-label term"${K.tip({ h: 'Lords known here', t: [R.KNOW.lords.text, 'The level is the level of the lord now. The days are the shortest way from this town.'] })}>Lords known here</span>${l.map(say).join('')}</div>`; }
  function townSheet(M) { const B = S.map ? R.boardOf(S, M.site) : null, size = { village: 'A village', town: 'A town', city: 'A city' }[M.size] || 'A town', m = S.me;
    return sheet('town', `<div class="ehead"><div><div class="t-label">${size}</div><h3>${esc(M.title)}</h3><p class="text">${esc(M.line || '')}</p></div><div class="purse">${K.val('coin', m.coin, { tip: gl('coin'), label: 'coin' })}${K.val('body', `${m.body} / ${m.max}`, { tip: gl('health'), label: 'Health' })}</div></div>
      ${B && B.favour ? favourLine(B.favour) : ''}
      <div class="tknows"><span class="t-label term"${K.tip({ h: `What ${size.toLowerCase()} knows`, t: M.rule })}>What the town knows</span><p>${esc(M.said || '')}</p>${lordRows(M)}</div>
      <div class="tshops">${B ? `<button type="button" class="tshop board" data-do="board"><span class="tface">${ic('promise')}</span><span class="tbody"><span class="t-label">The board of the town</span><b>${B.offers.length ? plural(B.offers.length, 'errand') : 'No errand now'}</b><i>What the town asks of a traveller, and what it pays.</i><span class="tholds">${[...new Set(B.offers.map(v => v.name))].join(' · ')}${B.low ? ' · without pay' : ''}</span></span><span class="tgo">Read</span></button>` : ''}${M.shops.map((s, j) => `<button type="button" class="tshop" data-do="shop:${j}">${s.who && A('figure', s.who) ? person(s.who, 60, 78) : `<span class="tface">${ic('shop')}</span>`}<span class="tbody">${(SORT[s.sort] || '').toLowerCase() === String(s.name).toLowerCase() ? '' : `<span class="t-label">${esc(SORT[s.sort] || 'A service')}</span>`}<b>${esc(s.name)}</b><i>${esc(s.line || '')}</i><span class="tholds">${esc(s.holds || '')}</span></span><span class="tgo">Enter</span></button>`).join('') || '<p class="nil">Nobody here offers anything.</p>'}</div>
      <div class="foot">${K.btn(`Leave ${esc(M.title)}`, { attrs: 'data-do="next"' })}</div>`); }

  // ------------------------------------------------------------------------------------------------ errands: the board of a town, and the journal
  // The board of a town and the journal are one screen, with the map in its middle: on the left a short list, on the map a flag at every goal, and on the
  // right the one errand that is chosen, whose way is drawn. The list says only what one compares: where to, how far, and what it pays.
  const facts = l => `<dl class="facts">${l.filter(Boolean).map(([k, v, c]) => `<div${c ? ` class="${c}"` : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`, val = (label, tip, cls) => `<span class="term${cls ? ' ' + cls : ''}"${K.tip(tip)}>${label}</span>`;
  const KINDSITE = { village: 'a village', town: 'a town', city: 'a city', bridge: 'a bridge', ford: 'a ford', ferry: 'a ferry', pass: 'a pass' }, goalKind = t => KINDSITE[t.sub] || (t.kind === 'lord' ? 'the seat of a lord' : 'a site');
  const promiseCard = () => val('A Promise', { card: R.ERRANDS.card }), PLAN = { list: 408, item: 396 };
  const planMode = () => !S || !onMap() || ui.moving || fight || ui.fault ? '' : ui.sheet === 'journal' ? 'journal' : !ui.sheet && S.modal && S.modal.kind === 'board' ? 'board' : '';
  // what the list holds: { v: the errand, k: its key, n: its number on the list and on the map }. The errands on offer come first, then the promises held
  let planKept = null; const planRows = mode => { const B = mode === 'board' ? R.boardOf(S, S.modal.site) : null, E = R.errands(S), rows = (B ? B.offers.filter(v => !E.held.some(h => h.id === v.id)).map(v => ({ v, k: 'o' + v.j, n: v.j + 1, offer: true })) : []).concat(E.held.map((v, i) => ({ v, k: String(v.id), n: (B ? B.offers.length : 0) + i + 1 }))); return { B, E, rows, on: pickedOf(rows) }; };
  const pickedOf = rows => rows.find(x => x.k === ui.pick) || rows.find(x => x.offer && !x.v.off) || rows.find(x => x.k === ui.promise) || rows[0] || null;
  // the sites an errand can lead to where it names none: { id, tag, way }, the nearest first, lettered A, B, C on the map and in the text beside it
  let spotKept = { key: '', l: new Map() }; const spotsOf = v => { if (v.shown != null || !(v.maybe || []).length) return []; const key = [S.seed, S.map.at, S.map.day].join(); if (spotKept.key !== key) spotKept = { key, l: new Map() }; const k = v.maybe.join(); if (!spotKept.l.has(k)) spotKept.l.set(k, v.maybe.map(id => ({ id, way: R.wayTo(S, id) })).filter(x => x.way).sort((a, b) => a.way.days - b.way.days).map((x, i) => Object.assign(x, { tag: 'ABCDEFGHIJ'[i] }))); return spotKept.l.get(k); };
  const goalName = v => v.to && v.to.name ? v.to.name.replace(/^the /, 'The ') : v.shown != null ? `A site in ${v.land.name}` : `${(v.maybe || []).length} sites in ${v.land.name}`, awayOf = v => !v.way ? 'no way there' : v.way.days ? v.shown == null && spotsOf(v).length > 1 && spotsOf(v)[0].way.days !== spotsOf(v)[spotsOf(v).length - 1].way.days ? `${spotsOf(v)[0].way.days} to ${plural(spotsOf(v)[spotsOf(v).length - 1].way.days, 'day')} away` : v.shown == null && spotsOf(v).length ? `${plural(spotsOf(v)[0].way.days, 'day')} away` : `${plural(v.way.days, 'day')} away` : 'here';
  // what speaks for or against an errand, in a word or two: too far, on the way of a promise you hold, the nearest, the best paid
  function planTags(P) { const o = P.rows.filter(x => x.offer), out = new Map(P.rows.map(x => [x.k, []])), one = (f, best) => { const l = o.map(f), m = best(...l); return l.filter(n => n === m).length === 1 ? o[l.indexOf(m)] : null; };
    for (const x of P.rows) { const v = x.v; if (v.says.late) out.get(x.k).push(['Too far', 'bad', v.says.late]);
      if (x.offer && v.shown != null) { const h = P.E.held.find(q => q.shown === v.shown || (q.way && q.way.sites.includes(v.shown))); if (h) out.get(x.k).push(['On your way', 'good', h.shown === v.shown ? `“${h.title}” leads to the same place.` : `It lies on the shortest way to ${goalName(h)}, where you have promised to go.`]); } }
    if (o.length > 1) { const near = one(x => x.v.way ? x.v.way.days : 999, Math.min), pay = one(x => x.v.pays ? x.v.tier * 1000 + x.v.coin : -1, Math.max); if (near) out.get(near.k).push(['Nearest', '', 'The shortest way of all errands on this board.']); if (pay) out.get(pay.k).push(['Pays most', '', 'The best card and the most coin of all errands on this board.']); } return out; }
  // a character's name where room is short: the personal name, then what the character is, small
  const nameOf = m => m.given ? `${esc(m.given)} <i class="what">${esc(m.what.charAt(0).toLowerCase() + m.what.slice(1))}</i>` : esc(m.name);
  function planRow(x, on, tags) { const v = x.v; return `<button type="button" class="erow${on ? ' on' : ''}${x.offer ? '' : ' held'}${v.off ? ' off' : ''}" data-do="pick:${esc(x.k)}" data-pick="${esc(x.k)}"><span class="en">${x.n}</span><span class="eb"><b>${esc(v.title)}</b><span class="eg">${esc(goalName(v))}</span><span class="etags"><i>${awayOf(v)}</i>${tags.map(([t, c, why]) => `<em class="${c}"${K.tip({ h: t, t: why })}>${t}</em>`).join('')}</span></span>
      <span class="ep">${x.offer || v.left == null ? v.pays ? `<span>${ic('coin', 'k-coin')}<b class="nm">${v.coin}</b></span><span class="thing r${v.tier}">${ic('card')}${esc(v.rarity)}</span>` : x.offer ? '<i>no pay</i>' : '' : `<span class="${v.says.late ? 'bad' : ''}"><b class="nm">${v.left}</b> ${v.left === 1 ? 'day' : 'days'} left</span>`}</span></button>`; }
  // the errand that is chosen, in full
  function planItem(x, mode) { if (!x) return ''; const v = x.v, y = v.says, land = v.land ? esc(v.land.name) : '', days = v.way ? v.way.days : null, no = x.offer ? v.off : R.giveUpOff(S, v.id), ask = !x.offer && ui.giving === v.id;
    const goal = v.to && v.to.name ? `${val(esc(v.to.name), { h: v.to.name, k: 'Where the errand ends', t: [y.where, y.more] })}<i>${goalKind(v.to)} in ${land}</i>` : `${val(v.shown != null ? 'A site' : `1 of these ${(v.maybe || []).length} sites`, { h: v.title, k: 'Where the errand ends', t: [y.where, y.more] })}<i>in ${land}${v.shown != null ? ', marked on the map' : ''}</i>${spotsOf(v).length ? `<span class="espots${x.offer ? '' : ' held'}">${spotsOf(v).map(q => `<span data-spot="${q.id}"><b>${q.tag}</b>${q.way.days ? plural(q.way.days, 'day') : 'here'}</span>`).join('')}</span>` : ''}`;
    const fav = v.favours.filter((q, i) => !i || q.n).map(q => `<li>${ic('favour')}<span>${q.n ? `<b class="fav ${q.n > 0 ? 'up' : 'down'}">${K.signed(q.n)}</b> ${val('Favour', { h: `Favour with ${q.name}`, k: 'Favour', t: y.reward.replace(/^.*?(?=Your favour)/, '') })} with ${esc(q.name)}` : `Favour with ${esc(q.name)} stays at ${K.signed(q.now)}`}</span></li>`).join('');
    return `<aside class="rv-plan item"><div class="pscroll"><div class="ptop"><span class="eic">${ic('e-' + v.kind)}</span><div><div class="t-label">${x.offer ? esc(v.name) : 'You have promised this'}</div><h3>${esc(v.title)}</h3></div></div><p class="eline">${esc(v.line)}</p>
      ${facts([['Goal', goal], v.foe ? ['Enemy', `${foeName(v.foe)}<i>level ${v.level}</i>`] : null])}
      <div class="etime${y.late ? ' late' : ''}">${v.left == null ? '' : `<div class="ebar"><i style="width:${days == null ? 0 : clampN(days / Math.max(1, v.left), 0, 1) * 100}%"></i></div>`}<p><span>${val(days == null ? 'No way there' : v.shown == null && spotsOf(v).length > 1 ? `${plural(days, 'day')} for all ${spotsOf(v).length}` : `${plural(days, 'day')} on foot`, { h: 'The shortest way', t: [y.way, R.errands(S).way] })}</span><span>${v.left == null ? val('No last day', { h: 'No last day', t: y.day }) : val(x.offer ? `${plural(v.left, 'day')} to do it` : v.left > 0 ? `${plural(v.left, 'day')} left` : 'Today is the last day', { h: 'The last day', t: [y.day].concat(y.late || []) }, y.late ? 'bad' : '')}</span></p></div>
      <section class="ekeep"><div class="t-label">When you keep it</div><ul>${v.pays ? `<li>${ic('coin', 'k-coin')}<span><b class="nm">${v.coin}</b> coin</span></li><li>${ic('card')}<span>${val(`1 of 3 ${esc(v.rarity)} cards`, { h: `1 of 3 ${v.rarity} cards`, t: y.reward }, 'thing r' + v.tier)}</span></li>` : `<li>${ic('none')}<span>${val('No coin and no card', { h: 'An errand without pay', t: y.reward })}</span></li>`}${fav}${v.tells ? `<li>${ic('renown')}<span><b class="fav up">${K.signed(v.tells)}</b> ${val('Renown', { h: 'Renown', k: 'What is told of you', t: gl('renown') ? gl('renown').text : '' })}</span></li>` : ''}</ul></section>
      <section class="ebreak"><div class="t-label">When you break it</div><ul><li>${ic('burden')}<span>${val('A Broken Oath', { card: R.ERRANDS.broken, t: y.broken })} in your deck</span></li>${v.realm ? `<li>${ic('favour')}<span><b class="fav down">${K.signed(-1)}</b> Favour with ${esc(v.realm.name)}</span></li>` : ''}</ul></section></div>
      <div class="pfoot">${x.offer ? `<p>${v.off ? `<span class="bad">${esc(v.off)}</span>` : `Until then ${promiseCard()} lies in your deck.`}</p>${K.btn('Promise it', { off: !!no, attrs: `data-do="take:${v.j}"` })}` : ask ? `<p class="bad">The promise is broken then, at once.</p><div class="two">${K.btn('Give it up', { quiet: true, cls: 'bad', attrs: `data-do="giveup:${esc(v.id)}"` })}${K.btn('Keep it', { quiet: true, attrs: 'data-do="giving:none"' })}</div>` : mode === 'board' ? '<p>You can give it up in the journal, on the road.</p>' : `${no ? `<p>${esc(no)}</p>` : ''}${K.btn('Give it up', { quiet: true, off: !!no, attrs: `data-do="giving:${esc(v.id)}"` })}`}</div></aside>`; }
  const clampN = (v, a, b) => v < a ? a : v > b ? b : v;
  function planList(mode, P) { const { B, E, rows } = P, tags = planTags(P), row = x => planRow(x, P.on === x, tags.get(x.k)), offers = rows.filter(x => x.offer), held = rows.filter(x => !x.offer), full = E.held.length >= E.limit;
    const slots = `<div class="eslots${full ? ' full' : ''}"><span class="t-label term"${K.tip({ h: 'Promises held', t: [E.rule] })}>Promises held</span><span class="pips">${Array.from({ length: E.limit }, (_, i) => `<i class="${i < E.held.length ? 'on' : ''}"></i>`).join('')}</span></div>`;
    if (mode === 'board') { const M = S.modal; return `<aside class="rv-plan list"><div class="pscroll"><div class="phead"><div class="t-label">The board of</div><h3>${esc(M.title)}</h3>${B.favour ? favourLine(B.favour) : ''}</div>
        ${offers.length ? `<div class="erows">${offers.map(row).join('')}</div>` : '<p class="jnone">The town asks nothing of you now.</p>'}
        ${held.length ? `<div class="t-label esub">You have promised</div><div class="erows">${held.map(row).join('')}</div>` : ''}</div>
      <div class="pfoot">${slots}<p>${val('New errands', { h: 'When the board changes', t: B.text })} after ${plural(B.changes, 'more fight')} won.</p>${K.btn(`Back to ${esc(M.title)} <span class="key">Esc</span>`, { quiet: true, attrs: 'data-do="next"' })}</div></aside>`; }
    const T = R.strength(S), fav = Object.keys(S.map.favour || {}).filter(id => S.map.favour[id]).map(id => { const W = R.world(S), L = W.realms[id], t = L && W.sites.find(x => x.realm === +id); return t && R.favourOf(S, t.id); }).filter(Boolean);
    return `<aside class="rv-plan list journal"><div class="pscroll"><div class="phead"><div class="t-label">Journal</div><h3>Your promises</h3></div>
        ${held.length ? `<div class="erows">${held.map(row).join('')}</div>` : '<p class="jnone">You have promised nothing. Some people ask a promise of you as their price.</p>'}
        <section class="jsec"><div class="t-label">Favour</div>${fav.length ? facts(fav.map(f => [esc(f.name), favourVal(f)])) : '<p>No realm thinks well or ill of you yet.</p>'}</section>
        <section class="jsec"><div class="t-label">Enemies</div><p>${val(esc(T.text.replace(/\.$/, '')), strongTip())}.</p><p class="jgrades">${[1, 2, 3].map(g => { const [a, ...b] = R.D.land.GRADE_TEXT[g].split('. '); return val(a.replace(/ land$/, ''), { h: a, t: b.join('. ') }, 'g' + g); }).join('')}</p></section>
        <section class="jsec">${facts([['Promises kept', `<b class="nm">${E.kept}</b>`], ['Promises broken', `<b class="nm">${E.broken}</b>`]])}</section></div>
      <div class="pfoot">${slots}${K.btn(`${S.modal && S.modal.title ? `Back to ${esc(S.modal.title)}` : 'Back to the map'} <span class="key">Esc</span>`, { quiet: true, attrs: 'data-do="journal"' })}</div></aside>`; }
  // What the map shows while the screen is open: a flag at every goal. An errand on offer has its number and its name there, a promise the days left
  function planMarks(mode) { const P = planRows(mode), on = P.rows.find(x => x.k === ui.peek) || P.on, far = w => w && w.days ? ` · ${plural(w.days, 'day')}` : ''; return P.rows.map(({ v, k, n, offer }) => ({ short: String(n), spots: spotsOf(v).map(q => ({ id: q.id, way: q.way, hot: ui.spot === q.id, text: q.tag + far(q.way) })), title: v.title, label: goalName(v), left: v.left, late: v.can === false, chosen: !!on && on.k === k, to: v.shown, land: v.shown == null && v.land ? v.land.id : null, maybe: v.maybe, way: v.way && v.way.edges.length ? v.way : null, offer: !!offer, text: `${v.to && v.to.name ? v.to.name : v.title}${far(v.way)}` })); }
  // The map stands between the two panels, and shows where you are and every site of the chosen errand at once, as near as that allows. It goes back to where it was when the screen closes
  function layPlan(mode, z) { const P = mode ? planRows(mode) : null, w = mode ? [PLAN.list * z, P.rows.length ? PLAN.item * z : 0] : [0, 0], key = mode ? `${mode}${w.join()}${P.on ? P.on.k : ''}` : ''; if (!mapView || (planKept ? planKept.key : '') === key) return;
    const was = planKept, before = was ? was.before : { x: mapView.centre.x, y: mapView.centre.y, level: mapView.level }; mapEl.classList.toggle('planned', !!mode); mapEl.style.left = w[0] + 'px'; mapEl.style.right = w[1] + 'px'; mapView.fit(); planKept = mode ? { key, before } : null;
    if (!mode) { mapView.look(before.x, before.y, before.level); return; }
    const W = R.world(S), pts = [W.sites[S.map.at]].concat(...(P.on ? [P.on] : []).map(x => (x.v.shown != null ? [x.v.shown] : x.v.maybe || []).map(i => W.sites[i]))), xs = pts.map(p => p.x), ys = pts.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), box = mapEl.querySelector('.mv-map'), Z = mapView.levels; let lv = 0;
    while (lv < Z.length - 1 && ((x1 - x0) * Z[lv] > box.clientWidth - 190 || (y1 - y0) * Z[lv] > box.clientHeight - 170)) lv++; mapView.look((x0 + x1) / 2, (y0 + y1) / 2, lv); }
  const repick = k => { ui.pick = k; ui.giving = null; const v = heldNow().find(e => String(e.id) === k); if (v) ui.promise = v.id; };
  const planPick = id => { const mode = planMode(); if (!mode) return false; const l = planRows(mode).rows.filter(x => x.v.shown === id), i = l.findIndex(x => x.k === ui.pick), x = l[(i + 1) % l.length]; if (x) { repick(x.k); render(); } return !!x; };

  // ------------------------------------------------------------------------------------------------ the title: who takes the road
  function title() { const saved = store.load(), old = store.old ? store.old() : null, H = D.heroes[ui.hero];
    const school = s => { const C = D.schools[s] || { name: s }; return `<div class="sch">${schoolBadge(s)}<div><b>${esc(C.name)}</b><span>${esc(C.line || '')}</span></div></div>`; };
    return `<div class="rv-title"><header><h1>GRAVITAS</h1><span class="sub">A road with no end, and nine ways to walk it</span></header>
      <div class="heroes">${Object.entries(D.heroes).map(([id, h]) => `<button type="button" class="hero${id === ui.hero ? ' on' : ''}" aria-pressed="${id === ui.hero}" data-do="hero:${id}"><span class="hpic">${fig(h.fig, .82)}</span><span class="hb"><span class="t-name">${esc(h.name)}</span>
        <span class="vals">${K.val('body', h.body, { tip: gl('health'), label: 'Health' })}${K.val('coin', h.coin, { tip: gl('coin'), label: 'coin' })}</span><span class="hsch">${(h.schools || []).map(schoolBadge).join('')}</span></span></button>`).join('')}</div>
      <div class="about"><div><div class="t-label">Attributes</div><div class="attrs">${Object.keys(R.ATTRS).map(a => `<span class="attr"${K.tip(attrTip(a))}>${ic(a)}<i>${esc(attrName(a).slice(0, 3))}</i><b>${H.attr[a] || 0}</b></span>`).join('')}</div>
          <div class="t-label" style="margin-top:18px">Begins with</div><div class="minis">${Object.entries(H.deck.concat(startCards(H)).reduce((a, id) => (a[id] = (a[id] || 0) + 1, a), {})).map(([id, n]) => K.mini({ id }, null, { n })).join('')}</div></div>
        <div><div class="t-label">${plural(H.schools.length, 'school')} open to this character</div>${H.schools.map(school).join('')}</div>
        <div>${H.line ? `<p class="hline">${esc(H.line)}</p>` : ''}<div class="t-label">What is hard</div><p class="hard">${esc(H.hard || '')}</p></div></div>
      ${startRow()}
      <div class="go">${saved && !saved.over ? K.btn(`Go on: ${esc(saved.me.name)}, day ${saved.map.day}`, { attrs: 'data-do="resume"' }) : ''}${K.btn(`Take the road as ${esc(H.name)}`, { quiet: !!(saved && !saved.over), attrs: 'data-do="begin"' })}</div>
      ${old ? '<p class="small old">The run you saved with an earlier version of the game cannot be continued.</p>' : ''}<p class="small">An early build. The game saves itself after every step.</p></div>`; }
  // Where the run begins: three places the title offers, or none of them, and then the run draws one of all there are. Chance is chosen beforehand, so nobody has to choose.
  const A_KIND = { 'market-town': 'a market', 'pilgrim-road': 'a pilgrim road', 'old-road': 'an old road', 'standing-stones': 'standing stones', heath: 'a heath', ferry: 'a ferry', garrison: 'a garrison', 'fallen-hall': 'a fallen hall', battlefield: 'a battlefield', mine: 'a mine', 'ice-road': 'an ice road', catacomb: 'a catacomb' };
  function nearWords(o) { const l = [...new Set(o.near.filter(x => x.kind !== o.land.kind).map(x => A_KIND[x.kind]))].slice(0, 3); return `${o.town ? `${o.town.name} is ${plural(o.town.days, 'day')} away. ` : ''}Near: ${l.length > 2 ? `${l.slice(0, -1).join(', ')}, and ${l[l.length - 1]}` : l.join(' and ')}.`; }
  function startRow() { if (!opts.starts || !mapRuns()) return ''; if (!ui.offers) { ui.offers = opts.starts(); ui.start = null; } const up = t => esc(t.replace(/^./, c => c.toUpperCase())), n = opts.starts.all, on = (a, body) => `<button type="button" class="begin${ui.start === a ? ' on' : ''}" aria-pressed="${ui.start === a}" data-do="start:${a == null ? 'none' : a}">${body}</button>`;
    return `<div class="begins"><div class="t-label">Where you begin</div><div class="blist">${on(null, `<b>Leave it to chance</b><i>Anywhere on the map</i><span>You begin at 1 of ${n || 'the'} places. Each lies in a Quiet land, near a town.</span>`)}${ui.offers.map(o => on(o.site, `<b>${up(o.land.name)}</b><i>${up(o.realm.name)}</i><span>${esc(nearWords(o))}</span>`)).join('')}</div></div>`; }
  const startCards = H => [].concat((H.gear || []).flatMap(g => cardsOf(D.gear[g] || {})), (H.traits || []).flatMap(t => cardsOf(D.traits[t] || {})), (H.followers || []).flatMap(f => cardsOf(D.followers[f] || {})));

  // ------------------------------------------------------------------------------------------------ what happens: the sheets over the map
  // The painting of an event: over the door it lies behind, and at the right of its sheet, fading into the panel. It shows who you meet, so no portrait stands beside it.
  const evArt = (id, w) => id && K.final('event/' + id) ? `<div class="evart">${K.pix('', w, Math.round(w * 832 / 1216), 1, '', '', 'event/' + id)}</div>` : '';
  const evOf = M => M.kind === 'event' ? M.id : M.kind === 'result' && M.did && S.last && (S.last.sheet === 'event' || S.last.sheet === 'door') ? S.last.id : null;
  const whoScene = (id, foe) => foe && D.foes[foe] ? K.scene('enemy/' + foe) : id && A('figure', id) ? K.scene('figure/' + id) : '';
  const whoFig = (id, foe) => foe && D.foes[foe] ? K.plate('foe', foe, 110, 142) : id && A('figure', id) ? person(id) : '';   // an enemy by its own picture, anybody else by the figure
  // A door holds one thing. What it asks, costs and gives stands on it: its kind and size while the door is closed, and the thing itself
  // where you know it already.
  function doorCard(d, j, reveal) { const o = R.doorOption(S, d), e = o.event, no = R.lack(S, o), G = givesOf(o, !reveal), art = evArt(e.id, 384);
    return `<div class="door${art ? ' painted' : ''}${no ? ' shut' : ''}${o.foul ? ' foul' : ''}">${art}<div class="top">${art ? '' : e.who && A('figure', e.who) ? person(e.who, 84, 110) : '<span class="unk">?</span>'}<div><h4>${esc(e.name)}</h4><p class="fl">${esc(e.line || '')}</p></div></div>
      <div class="hold"><div class="t-label">Behind this door</div>${o.label ? `<div class="does">${esc(o.label)}</div>` : ''}${G.asks}${G.tiles ? `<div class="gives">${G.tiles}</div>` : told(o.hint || 'You gain nothing and lose nothing here.', { tips: false, cls: 'nil' })}</div>
      ${no ? `<p class="lack">${esc(no)}</p>` : ''}${K.btn('Open this door', { quiet: true, off: !!no, attrs: `data-do="door:${j}"` })}</div>`; }
  // a part of the joined sheet that is answered: the same cards or pieces in the same places, no longer to be pressed
  function settled(p) { const t = doc.createElement('template'); t.innerHTML = p.html; const put = (e, i) => e.classList.add(i === p.took ? 'took' : 'gone');
    t.content.querySelectorAll('.cardpick').forEach((e, i) => { put(e, i); e.removeAttribute('data-do'); e.disabled = true; let l = e.querySelector('.t-label'); if (i === p.took) { if (!l) { l = doc.createElement('span'); l.className = 't-label'; e.append(l); } l.textContent = 'Taken'; } });
    t.content.querySelectorAll('.gear').forEach((e, i) => { put(e, i); const b = e.querySelector('.btnrow button'); if (b) { b.removeAttribute('data-do'); b.disabled = true; b.classList.add('jtook'); if (i === p.took) b.textContent = 'Taken'; } });
    const sub = t.content.querySelector('.jsub'); if (sub) sub.textContent = p.kind === 'cards' ? 'In your deck' : 'You carry it'; return t.innerHTML; }
  // Whatever asks for an answer stands in a window in the middle of the screen: what happens on the road, and then, at the same place, what came of the choice.
  let aside = Object.assign(() => '', { large: () => false });   // what else may stand in that panel while no sheet of the rules is open: the Ordeal (ui/ordeal-view.js)
  function modal() { const M = S.modal; if (!M) return '';
    if (M.kind === 'doors') { const ds = R.doorsOf(S), shut = !ds.some(d => !R.doorLack(S, d)), n = ds.length;
      return sheet('doors', `<div class="dhead"><div class="t-label">${esc(M.title)}</div><h3>${n === 3 ? 'Three doors' : n === 1 ? 'A door' : plural(n, 'door')}</h3><p class="text">${shut ? (n > 1 ? 'You cannot open any of these doors. You walk on.' : 'You cannot open this door. You walk on.') : n > 1 ? `You open 1 door, and what is behind it happens at once. The other ${n === 2 ? 'door stays' : `${n - 1} doors stay`} shut.` : 'If you open the door, what is behind it happens at once.'}${M.reveal ? (n > 1 ? ' You know what is behind each door.' : ' You know what is behind this door.') : ''}</p></div>
        <div class="doors">${ds.map((d, j) => doorCard(d, j, M.reveal)).join('')}</div>${shut || M.leave ? `<div class="foot">${K.btn('Walk on', { quiet: !shut, attrs: 'data-do="door:none"' })}</div>` : ''}`); }
    const art = K.scene(evOf(M) && 'event/' + evOf(M)), pic = art || whoScene(M.who, M.foe);
    if (M.kind === 'event') return sheet('event', `${pic}<div class="ehead"><div><div class="t-label">${esc(M.from || (M.parting ? 'The lord of this land is beaten' : 'On the way'))}</div><h3>${esc(M.title)}</h3><p class="text">${K.rich(M.text || '')}</p></div></div>
      <div class="opts side" style="--n:${M.options.length > 4 ? 3 : M.options.length}" data-n="${M.options.length}">${M.options.map((o, j) => { const no = o.off || R.lack(S, o), G = givesOf(o), hint = o.hint && (!M.id || !G.tiles), said = t => G.asks ? String(t).split('\n').filter(l => !/^(\S+:\s*)?(\[[^\]]*\]\s*)?Needs? /.test(l)).join('\n') : t;   // an event of the data says in its hint what the tiles now show
        return `<button type="button" class="opt${o.foul ? ' foul' : ''}${no ? ' off' : ''}"${no ? ' aria-disabled="true"' : ` data-do="choose:${j}"`}><span class="otext"><b>${esc(o.label)}</b>${G.asks}${hint && said(o.hint) ? `<span class="hint">${told(said(o.hint), { tips: false })}</span>` : ''}${no && !/class="ask unmet/.test(G.asks) ? `<em>${esc(no === true ? 'You cannot choose this.' : no)}</em>` : ''}</span>${G.tiles ? `<span class="gives">${G.tiles}</span>` : !hint && !G.asks && !no ? '<span class="gives none">You gain nothing and lose nothing.</span>' : ''}</button>`; }).join('')}</div>`);
    if (M.kind === 'result') { const how = M.broke != null || M.kept != null ? 'Your errand' : M.camp ? 'Your camp' : M.how ? ({ slain: 'The enemy is slain', broke: M.spared ? 'You let the enemy go' : 'The enemy got away', yield: 'You yielded', left: 'The enemy withdrew' }[M.how] || '') : M.did ? `${M.from ? esc(M.from) + ' · ' : ''}${M.door ? 'Behind the door you opened' : 'You chose'}: ${esc(M.did)}` : 'What happened';
      const after = art && M.did ? ' after' : '', head = `${pic}<div class="ehead"><div><div class="t-label">${how}</div><h3>${esc(M.title)}</h3><p class="text">${K.rich(M.text || '')}</p>${came(M.out)}</div></div>`, L = R.choices(S);
      // One sheet in place of two or three: the choices that follow at once (the spoils of a fight, what an event teaches, a piece of gear) stand under
      // what happened, cards and gear side by side. What you take joins what the result says; the sheet closes with the last answer (Run.answer).
      // Where cards and gear stand on one sheet, it keeps its shape until both are answered: what you took is marked, what you did not take is dimmed (ui.join
      // holds what was drawn, for as long as the sheet stands).
      if (L.length) { const one = N => N.kind === 'cards' ? N.cards.length === 1 : N.ids.length === 1, part = (N, q, two) => `<section class="jpart of-${N.kind}"><div class="jhead"><h4>${esc(N.title)}</h4></div>${N.text ? `<p class="text">${esc(N.text)}</p>` : ''}${N.out && N.out.length ? outTiles(N.out) : ''}<div class="t-label jsub">${N.kind === 'cards' ? cardsLabel(N) : gearLabel(N)}</div>${N.kind === 'cards' ? pickRow(N, `answer:${q}`, L.length > 1 || two) : gearRow(N, `answer:${q}`)}</section>`;
        const mark = [S.seed, S.stats && S.stats.fights, M.title, M.did || M.how || ''].join('|'); if (L.length > 1) ui.join = { mark, out: M.out, parts: L.map((N, q) => ({ kind: N.kind, html: part(N, q), took: null })) };
        const J = L.length === 1 && ui.join && ui.join.mark === mark && ui.join.parts.some(p => p.kind === L[0].kind) ? ui.join : null;
        if (J) return sheet('result joined two still', `${pic}<div class="ehead"><div><div class="t-label">${how}</div><h3>${esc(M.title)}</h3><p class="text">${K.rich(M.text || '')}</p>${came(J.out)}</div></div><div class="jparts">${J.parts.map(p => p.kind === L[0].kind ? part(L[0], 0, true) : settled(p)).join('')}</div><div class="foot">${K.btn(L[0].kind === 'cards' ? 'Take no card' : one(L[0]) ? 'Leave the piece' : 'Leave the gear', { quiet: true, attrs: 'data-do="answer:none"' })}</div>`);
        const none = L.length > 1 ? 'Take none of it' : one(L[0]) ? 'Leave it' : L[0].kind === 'cards' ? 'Take none' : 'Leave them';
        return sheet(`result joined${L.length > 1 ? ' two' : after}`, `${head}<div class="jparts">${L.map((N, q) => part(N, q)).join('')}</div><div class="foot">${K.btn(none, { quiet: true, attrs: 'data-do="answer:none"' })}</div>`); }
      return sheet('result' + after, `${head}
        <div class="foot">${K.btn(S.pending && !S.queue.length ? 'To the fight' : 'Go on', { attrs: 'data-do="next"' })}</div>`); }
    if (M.kind === 'cards') return sheet('cards', `<div class="t-label">${cardsLabel(M)}</div><h3>${esc(M.title)}</h3>${M.text ? `<p class="text">${esc(M.text)}</p>` : ''}${M.kept != null ? outTiles(M.out) : ''}
      ${pickRow(M, 'card')}
      <div class="foot">${K.btn('Take none', { quiet: true, attrs: 'data-do="card:none"' })}</div>`);
    if (M.kind === 'gear') return sheet('gearpick', `<div class="t-label">${gearLabel(M)}</div><h3>${esc(M.title)}</h3>
      ${gearRow(M, 'gear')}<div class="foot">${K.btn(M.ids.length > 1 ? 'Leave them' : 'Leave it', { quiet: true, attrs: 'data-do="gear:none"' })}</div>`);
    if (M.kind === 'deck') { const why = { upgrade: ['Upgrade 1 card', 'Choose 1 card. It is upgraded for the rest of the run.'], remove: ['Remove 1 card', 'Choose 1 card. It is removed from your deck for the rest of the run.'], hold: ['Make 1 card Held', 'Choose 1 card. A Held card stays in your hand until you play it.'], fare: ['The fare', 'Choose 1 card. The ferryman keeps it for the rest of the run.'], leave: ['Leave 1 card behind', 'Choose 1 card. It stays here for the rest of the run.'], edition: ['A special edition', 'Choose 1 card. It looks like this for the rest of the run, and plays the same.'] }[M.why] || ['Choose a card', ''];
      const list = S.me.deck.map((c, i) => [c, i]).filter(([c]) => R.eligible(S, c));
      return sheet('deckpick', `<div class="t-label">${esc(why[1])}</div><h3>${esc(M.title || why[0])}</h3><div class="grid">${list.map(([c, i]) => `<button type="button" class="cardpick" data-do="deckpick:${i}">${K.card(M.why === 'upgrade' ? { id: c.id, up: true, ed: M.ed || c.ed } : M.why === 'edition' ? { id: c.id, up: c.up, ed: root.Editions.own(S, c, i) } : c, S)}</button>`).join('')}</div>
        <div class="foot">${M.must ? '' : K.btn('None of them', { quiet: true, attrs: 'data-do="deckpick:none"' })}</div>`); }
    if (M.kind === 'town') return townSheet(M);
    if (M.kind === 'shop') { const off = R.offersOf(S), pic = S.g && M.who ? K.scene('figure/' + M.who) : '';   // in the Gauntlet a keeper stands where everybody stands: at the top right. In a town place-view.js lays the sheet anew
      return sheet('shop', `${pic}<div class="ehead">${pic ? '' : whoFig(M.who)}<div><div class="t-label">${M.town ? `A service in ${esc(M.town.title)}` : 'A service'}</div><h3>${esc(M.title)}</h3><p class="text">${esc(M.line || '')}</p></div><div class="purse">${K.val('coin', S.me.coin, { tip: gl('coin'), label: 'coin' })}${K.val('body', `${S.me.body} / ${S.me.max}`, { tip: gl('health'), label: 'Health' })}</div></div>
        <div class="shopbody"><div class="offers">${off.map((o, j) => o.ware === 'card' ? '' : offer(o, j)).join('')}</div>${off.some(o => o.ware === 'card') ? `<div class="wcards">${off.map((o, j) => o.ware === 'card' ? offer(o, j) : '').join('')}</div>` : ''}</div>
        <div class="foot${S.note && S.note.length ? ' with' : ''}">${S.note && S.note.length ? `<div class="bought"><span class="t-label">You got</span>${outTiles(S.note)}</div>` : ''}${K.btn(M.town ? `Back to ${esc(M.town.title)}` : 'Leave', { attrs: 'data-do="next"' })}</div>`); }   // what you just got stands in the foot, beside the way out: both stay in sight while the offers scroll
    return ''; }
  const sheet = (cls, body) => `<div class="rv-veil"><div class="rv-sheet ${cls}">${body}</div></div>`;
  // the cards of a choice in a row, and the line that says what the choice is
  const cardsLabel = M => M.kept != null ? esc(M.label) : M.price ? `For ${M.price} coin` : M.cards.length > 1 ? 'Add 1 of these cards to your deck, or none' : 'Add this card to your deck, or leave it';
  const pickRow = (M, verb, under) => `<div class="pick">${M.cards.map((c, j) => `<button type="button" class="cardpick${c.trophy ? ' trophy' : ''}" data-do="${verb}:${j}">${K.card(c, S)}${c.trophy ? `<span class="t-label"${K.tip({ h: 'A trophy', t: 'A card of the enemy, made yours. Only a slain enemy leaves one.' })}>${under ? 'A trophy' : 'A trophy: a card of the enemy, made yours'}</span>` : ''}</button>`).join('')}</div>`;
  // the same for gear
  const gearLabel = M => M.left > 1 ? `Take up to ${M.left} of these pieces` : M.ids.length > 1 ? 'Take 1 of these pieces, or none' : 'Take this piece, or leave it';
  const gearRow = (M, verb) => `<div class="gears n${M.ids.length}">${M.ids.map((id, j) => gearCard(id, `<span class="btnrow">${K.btn('Take it', { quiet: true, off: !!(R.equipOff && R.equipOff(S, id)), attrs: `data-do="${verb}:${j}"` })}</span>`)).join('')}</div>`;
  // ---- the sheet of a town or a service you stand in: the picture of the place, and one line on what a return finds (laid over modal(), whose own lines stay as they are) ----
  const NEW_TAG = '<em class="tnew">New</em>', siteNow = () => R.world(S).sites[S.map.at];
  function townKept(h, M) { const here = R.returnHere(S), pic = placePlate(placePic(siteNow(), true), 146, 99, 'eplace'); if (pic) h = h.replace('<div class="ehead">', () => '<div class="ehead">' + pic);
    if (here) h = h.replace(/(<div class="ehead">.*?)<p class="text">[^<]*<\/p>/, (all, a) => a + retLine(here));   // under the name stands what a return finds; the services it names stand in the rows below
    if (here && here.fresh) h = h.split('<button type="button" class="tshop').map((p, i) => { const m = i ? /^[^>]*data-do="(board|shop:(\d+))"/.exec(p) : null, isNew = m && (m[1] === 'board' ? here.board : here.shops.includes(`${M.site}:${(M.shops[+m[2]] || {}).id}`)); return isNew ? p.replace('<span class="tgo">', () => NEW_TAG + '<span class="tgo">') : p; }).join('<button type="button" class="tshop');
    // the sign of each kind of service beside its label, and as the tile of a row that shows nobody; in the line of what the town knows, beside each kind it counts
    h = h.split('<button type="button" class="tshop').map((p, i) => { const m = i ? /^[^>]*data-do="(board|shop:(\d+))"/.exec(p) : null, sg = m ? K.kind(m[1] === 'board' ? 'board' : (M.shops[+m[2]] || {}).sort) : ''; if (!sg) return p;
      return p.replace(/<span class="tface">.*?<\/span>/, () => `<span class="tface">${sg}</span>`).replace(/<span class="tbody">(?:<span class="t-label">|<b>)/, all => all + sg + ' '); }).join('<button type="button" class="tshop');
    h = h.replace(/(<div class="tknows">.*?<p>)([^<]*)(<\/p>)/, (all, a, t, z) => a + kindsIn(t) + z);
    return h; }
  function shopKept(h, M) { const here = M.key ? R.returnHere(S, M.key) : null, s = siteNow(), d = (R.sight(S, s.id).holds || {}).shops || [], x = d.find(y => y.id === M.service), shown = h.includes('<div class="ehead"><span class="kit-plate');
    const pic = shown ? '' : placePlate(s.kind === 'service' ? placePic(s, true) : x && x.sort ? placePic(s, true, x.sort) : null, 146, 99, 'eplace'); if (pic) h = h.replace('<div class="ehead">', () => '<div class="ehead">' + pic);
    { const sg = x && K.kind(x.sort), own = x && SORT[x.sort] && SORT[x.sort].toLowerCase() !== String(M.title).toLowerCase() ? SORT[x.sort] : 'A service'; if (sg) h = h.replace(/<div class="t-label">A service( in [^<]*)?<\/div>/, (all, where) => `<div class="t-label">${sg} ${own}${where || ''}</div>`); }   // which kind of service this is, by its sign
    if (here) h = h.replace(/(<div class="ehead">.*?<p class="text">[^<]*<\/p>)/, all => all + retLine(here)).replace(/<span class="once"[^>]*>Once per visit<\/span>/g, () => `<span class="once"${K.tip({ h: 'Once', t: ['You can take this offer once. It is back when this place has new offers.', here.rule] })}>Once</span>`);
    return h; }
  // a lord is beaten: the sheets that follow lie before the empty seat (screen/victory), where it is painted
  // (turned down as the ground of a fight is, so that a sheet or a screen full of words reads well before it; `full`: the picture as it is painted, for the title, which has few words)
  const backdrop = (name, cls) => K.final(name) ? K.pix('', 1536, 864, 1, 'rv-back' + (cls ? ' ' + cls : ''), 'dusk', name).replace('<canvas ', () => cls === 'full' ? '<canvas data-tone="2" ' : '<canvas ') : '';
  { const laid = modal; modal = () => { let h = laid(); const M = S && S.modal; if (!h || !M || !S.map || !onMap()) return h;
      if (M.kind === 'town') h = townKept(h, M); else if (M.kind === 'shop') h = shopKept(h, M); else if (M.kind === 'result' && M.ret) { const mark = h.includes('<div class="jhead">') ? '<div class="jhead">' : '<div class="foot">'; h = h.replace(mark, () => `<p class="rv-ret s-${/again/.test(M.ret) ? 'quiet' : 'over'} after${mark.includes('jhead') ? ' mid' : ''}"><i></i><span>${esc(M.ret)}</span></p>${mark}`); }   // what becomes of the site belongs to what happened: it stands over the choice of cards, where there is one
      const won = S.map.busy && S.map.busy.lord ? backdrop('screen/victory') : ''; if (won) h = h.replace('<div class="rv-veil">', () => '<div class="rv-veil backed">' + won);
      return h; }; }
  // a piece of gear laid out in full: where it is taken or bought
  function gearCard(id, foot) { const G = D.gear[id], w = R.swapOf(S, id), old = w.old, c = cardsOf(G)[0], O = old && old !== id ? D.gear[old] : null, M = w.moved ? D.gear[w.moved] : null;
    return `<div class="gear r${G.tier}">${K.tile('gear', id, { size: 96 })}<div class="gbody"><div class="t-label">${esc(K.RARITY[G.tier] || '')} · ${esc(R.SLOTS[G.slot] || G.slot)} slot</div><h4>${esc(G.name)}</h4>${K.lines(G.text || '')}${G.line ? `<p class="fl">${esc(G.line)}</p>` : ''}
      ${c ? `<div class="brings">${K.mini({ id: c })}</div>` : ''}${w.bound ? `<p class="swap">${esc(R.equipOff(S, id))}</p>` : M ? `<p class="swap"><span class="thing r${M.tier || 0}"${K.tip(gearSpec(w.moved))}>${esc(M.name)}</span> goes to the Mule${O ? `, and <span class="thing r${O.tier || 0}"${K.tip(gearSpec(old))}>${esc(O.name)}</span> is left behind` : ''}.</p>` : O ? `<p class="swap">It replaces <span class="thing r${O.tier || 0}"${K.tip(gearSpec(old))}>${esc(O.name)}</span> in your ${esc(R.SLOTS[G.slot] || G.slot)} slot.</p>` : ''}</div>${foot || ''}</div>`; }
  // ==== EXPANSION 3C begin: a piece of a Pair says so where you already wear the other one ====
  { const laid = gearCard; gearCard = (id, foot) => { const P = S && S.me && R.pairOf ? R.pairOf(S, id) : null, h = laid(id, foot); return P && P.worn ? h.replace('<p class="fl">', () => `<p style="color:var(--good)">You wear ${esc(P.name)}, so the Pair is whole.</p><p class="fl">`) : h; }; }
  // ==== EXPANSION 3C end ====
  // where your favour changes the price, the usual price stands struck through beside it
  const favourPrice = o => { const f = S.map && R.favourOf(S, S.modal && S.modal.town ? S.modal.town.site : S.map.at); return `<b class="term${o.price > o.usual ? ' bad' : ' good'}"${o.why ? K.tip({ h: 'This price', k: 'Price', t: o.why.split('\n').concat(f && (f.good || f.bad) ? [f.now] : []) }) : f ? K.tip(favourTip(f)) : ''}>${o.price}</b>`; };
  let keeperLine = () => '';   // what a keeper is like and what they take: the block KEEPERS below
  function offer(o, j) { const price = o.fare ? esc(o.fare) : o.price ? `${ic('coin', 'k-coin')} ${o.usual ? `<s>${o.usual}</s> ${favourPrice(o)}` : `<b>${o.price}</b>`}<span class="unit"> coin</span>` : 'No cost', buy = label => `<div class="buy"><span class="price">${price}</span>${K.btn(label, { quiet: true, off: !!o.off, attrs: `data-do="buy:${j}"` })}${o.off ? `<em${o.price && /^Costs \d+ coin\.?$/.test(o.off) ? ' class="dear"' : ''}>${esc(o.off)}</em>` : ''}</div>`;
    if (o.ware === 'card') return `<div class="wcard${o.off ? ' off' : ''}">${K.card({ id: o.id, up: o.up, ed: o.ed }, S)}${buy('Buy')}</div>`;
    if (o.ware === 'gear') return `<div class="offer ware${o.off ? ' off' : ''}">${gearCard(o.id, '')}${buy('Buy')}</div>`;
    const G = givesOf(o);
    const once = o.perVisit && !o.taken ? `<span class="once"${K.tip({ h: 'Once per visit', t: 'You can take this offer once on each visit.' })}>Once<i> per visit</i></span>` : '';
    return `<div class="offer${o.off ? ' off' : ''}${o.taken ? ' taken' : ''}"><div class="svc"><h4>${esc(o.label || 'An offer')}</h4>${told(o.text)}${G.asks}${once}</div>${G.tiles ? `<span class="gives">${G.tiles}</span>` : ''}${buy('Take it')}</div>`; }

  // ------------------------------------------------------------------------------------------------ the end of a run
  function over() { const O = S.over, st = O.stats || {}, cell = ([a, b]) => `<div><span>${a}</span><b>${b || 0}</b></div>`;
    return `<div class="rv-over"><div class="t-label">The road ends here${O.land ? `, in ${esc(O.land)}` : ''}</div><h2 class="big">${esc(S.me.name)} is dead</h2><p class="fl">${esc(O.cause || '')}</p>
      <div class="tally three">${[['Days survived', O.days], ['Sites dealt with', O.sites], ['Lords beaten', O.lords]].map(cell).join('')}</div>
      <div class="tally">${[['Moves made', O.moves], ['Camps made', O.camps], ['Fights', st.fights], ['Enemies slain', st.slain], ['Enemies that got away', st.broke - (st.spared || 0)], ['Enemies you let go', st.spared || 0], ['Coin earned', st.coin], ['Cards taken', st.cards], ['Promises kept', st.kept], ['Promises broken', st.unkept]].map(cell).join('')}<div class="score"><span>Reckoning</span><b>${O.score || 0}</b></div></div>
      <div class="go">${K.btn('Another takes the road', { attrs: 'data-do="title"' })}${K.btn('See the deck', { quiet: true, attrs: 'data-do="deck"' })}</div></div>`; }

  // ------------------------------------------------------------------------------------------------ the deck, laid out
  function deckSheet() { const order = { attack: 0, guard: 1, trick: 2, curse: 3, companion: 4, burden: 5 }, l = S.me.deck.slice().sort((a, b) => (order[X.def(a).type] - order[X.def(b).type]) || X.def(a).name.localeCompare(X.def(b).name));
    return K.sheet({ title: 'Your fight deck', sub: plural(l.length, 'card'), body: `<div class="kit-grid">${l.map(c => K.card(c, S)).join('')}</div>` }); }
  function faultSheet() { return K.sheet({ title: 'The fight would not open', sub: 'A fault in the game, not in your play', close: false, body: `<div class="menu wide"><p>Your run is saved, with this fight still to be fought. The fault, for the report: <b>${esc(ui.fault)}</b></p>${K.btn('Try again', { attrs: 'data-do="retry"' })}${K.btn('Give up this run', { quiet: true, attrs: 'data-do="abandon"' })}</div>` }); }
  // voice lines: what the people of a fight say, in a box beside them. The fight screen keeps the choice (FightView.voices) and leaves them out when it is off.
  const voices = () => root.FightView && root.FightView.voices, voicesBtn = () => { const v = voices(); return v ? (root.Anims ? K.btn('Animations in a fight', { quiet: true, attrs: 'data-do="anims"' }) : '') + soundBtn() + K.btn(`Voice lines: ${v.on ? 'shown' : 'off'}`, { quiet: true, attrs: 'data-do="voices"' }) + K.btn(`Rounds: ${root.FightView.byCard.on ? 'card by card (trial)' : 'you, then the enemy'}`, { quiet: true, attrs: `data-do="bycard"${K.tip({ h: 'Rounds card by card', k: 'On trial', t: ['When this is on, the enemy plays its next card after each card you play. When you end the round, the enemy plays the cards it has left.', 'The enemy gains Guard only when it plays the card that gives it.', 'It holds from your next fight on.'] })}` }) : ''; };
  // the levels of the sound, kept by ui/sound.js. Its panel stands where there is anything to hear.
  const soundBtn = () => root.GameSound && root.GameSound.open && doc.getElementById('snd') ? K.btn('Sound levels <span class="key">S</span>', { quiet: true, attrs: 'data-do="sound"' }) : '';
  function menuSheet() { return K.sheet({ title: 'Gravitas', sub: 'The game saves itself after every step', body: `<div class="menu">${K.btn('Back to the map', { attrs: 'data-close="1"' })}${root.GameBook ? K.btn('The Book of the Land', { quiet: true, attrs: 'data-do="book"' }) : ''}${voicesBtn()}${worksList().length || spokenNote() ? K.btn(worksList().length ? 'Whose words these are' : 'Whose voices these are', { quiet: true, attrs: 'data-do="works"' }) : ''}${root.GRAVITAS_SOUND_CREDITS || root.GRAVITAS_MUSIC_CREDITS ? K.btn('Whose sounds and music these are', { quiet: true, attrs: 'data-do="sounds"' }) : ''}${K.btn('Give up this run', { quiet: true, attrs: 'data-do="abandon"' })}</div>` }); }
  // the works that lines of the game are taken from (D.works, made by data/build.js from the lines in use)
  function worksList() { return (root.GameData && root.GameData.DATA.works) || []; }
  // the recorded voices (ui/voices.js), where there are any
  function spokenNote() { return root.GameVoice && root.GameVoice.any() ? '<p class="spoken">The voices are made by a machine from descriptions in words. No real person was recorded or imitated.</p>' : ''; }
  // whose recordings the effects and the ambience are made of (sound/picked/credits.js; the full list with every use: sound/CREDITS.md)
  function soundsSheet() { const l = root.GRAVITAS_SOUND_CREDITS || [], T = root.GRAVITAS_MUSIC_CREDITS || [], sum = l => l.reduce((a, w) => a + w.of.length, 0), rows = l => `<ul>${l.map(w => `<li><b>${esc(w.by)}</b><span>${w.of.map(([t, li, at]) => `${at ? `<a href="${esc(at)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)} (${esc(li)})`).join(', ')}</span></li>`).join('')}</ul>`;
    return K.sheet({ title: 'Whose sounds and music these are', sub: [T.length && `${plural(sum(T), 'piece')} by ${T.length} composers`, l.length && `${plural(sum(l), 'recording')} by ${l.length} people`].filter(Boolean).join(', '), body: `<div class="works">${T.length ? `<p>The music. Each piece was cut at both ends and levelled; its licence allows it to be used when the name is given.</p>${rows(T)}` : ''}${l.length ? `<p>The effects and the ambience are cut and mixed from these recordings. Their licences allow it: CC0 and public domain, or CC BY, which asks that the name is given.</p>${rows(l)}` : ''}</div>` }); }
  function worksSheet() { const l = worksList(); if (!l.length) return K.sheet({ title: 'Whose voices these are', body: `<div class="works">${spokenNote()}</div>` }); return K.sheet({ title: 'Whose words these are', sub: `${plural(l.length, 'work')} that people wrote, lightly modernised`, body: `<div class="works">${spokenNote()}<p>A line with the mark ${root.Sources ? root.Sources.sign : ''} is taken from one of these books and records. Rest the pointer on the mark to see which one, and how it was written there. Every line without the mark was written for this game.</p><ul>${l.map(w => `<li><b>${w.link ? `<a href="${esc(w.link)}" target="_blank" rel="noopener">${esc(w.title)}</a>` : esc(w.title)}</b>${w.by ? `<span>${esc(w.by)}</span>` : ''}${w.note ? `<i>${esc(w.note)}</i>` : ''}</li>`).join('')}</ul></div>` }); }

  // ------------------------------------------------------------------------------------------------ the full screens before their pictures
  // The title (screen/title), the choice of a character (screen/heroes) and the end of a run (screen/death) lie before their painted pictures, turned down as
  // the ground of a fight is, so that every word stays easy to read. Without a picture a screen looks as it did. Where the title is painted, the game opens
  // with it alone: the name, and the way on. Without it the game opens with the choice of a character, as before. (Laid over title(), render() and act().)
  // ---- signs and rule words, set into the screens after they are written ----
  // A line that counts kinds of site carries the sign of each kind (Kit.kind, the map's own signs): "1 enemy and 1 stronger enemy".
  const KIND_WORDS = [['stronger enem(?:y|ies)', 'elite'], ['enem(?:y|ies)', 'fight'], ['seats? of lords?|seats? of a lord', 'lord'], ['events?', 'event'], ['caches?', 'cache'], ['towns?', 'town'], ['healers?', 'healer'], ['places? to rest', 'rest'], ['smiths?', 'smith'], ['traders?', 'trader'], ['trainers?', 'trainer'], ['shrines?', 'shrine']];
  const KIND_RX = new RegExp(`(\\d+) (${KIND_WORDS.map(w => w[0]).join('|')})\\b`, 'g'), kindOfWord = w => (KIND_WORDS.find(k => new RegExp(`^(?:${k[0]})$`).test(w)) || [])[1];
  const kindsIn = t => t.replace(KIND_RX, (all, n, w) => { const sg = K.kind(kindOfWord(w)); return sg ? `<span class="pr"><span>${n}</span>${sg}<span>${w}</span></span>` : all; });
  // A rule word in a rules line of these screens stands bold behind its symbol, as on a card, and once in a line: the words a card marks (Health, Wounds, Nerve,
  // Guard, Effort, coin), and the words of the road: follower, gear, card, Favour and Burden, each with the symbol the character's panel shows for it.
  // Only lines of rules are marked (LINES), never a line of flavour: there "card" or "favour" is a plain word.
  const KEYS = [[/\bHealth\b/, 'body'], [/\bWounds?\b/, 'wound'], [/\bNerve\b/, 'nerve'], [/\bGuard\b/, 'guard'], [/\bEffort\b/, 'effort'], [/\bcoin\b/, 'coin'], [/\bfollowers?\b/, 'companion'], [/\bgear\b/, 'hand'], [/\bcards?\b/, 'card'], [/\b[Ff]avour\b/, 'favour'], [/\bBurdens?\b/, 'burden']];
  const keyWord = (w, icn) => { const h = K.rich(`**${w}**`); return /<svg/.test(h) ? h : `<span class="pr">${ic(icn, 'sym-ash')}${h}</span>`; };
  const LINES = '.tshop:not(.board) .tholds, .offer .svc > p, .offer .svc li, .opt .hint p, .opt .hint li, .door .hold p.nil, .crule p, .crule li, .mv-holds span';
  function keyLine(el) { const used = new Set(KEYS.filter(k => el.querySelector('.k-' + k[1])).map(k => k[1])), walk = doc.createTreeWalker(el, 4), nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    for (const n of nodes) { if (n.parentElement.closest('.kw, .pr, svg, s, .num, .n')) continue; let t = n.nodeValue, h = '', hit = false;
      for (;;) { let best = null; for (const k of KEYS) { if (used.has(k[1])) continue; const m = k[0].exec(t); if (m && (!best || m.index < best.m.index)) best = { k, m }; } if (!best) break;
        hit = true; used.add(best.k[1]); h += esc(t.slice(0, best.m.index)) + keyWord(best.m[0], best.k[1]); t = t.slice(best.m.index + best.m[0].length); }
      if (hit) { const s = doc.createElement('span'); s.innerHTML = h + esc(t); n.replaceWith(...s.childNodes); } } }
  const dress = box => { for (const el of box.querySelectorAll(LINES)) keyLine(el); };
  // the map's panel: the rule words of what a place holds, and the sign of each service beside its name
  const dressPanel = (side, s) => { dress(side); const shops = S && S.map ? ((R.sight(S, s.id).holds || {}).shops || []) : []; side.querySelectorAll('.mv-holds > div > b').forEach((b, i) => { const sg = shops[i] && K.kind(shops[i].sort); if (sg) b.insertAdjacentHTML('afterbegin', sg + ' '); }); };
  ui.front = true;
  const frontOn = () => !S && !ui.wait && ui.front && !!K.final('screen/title');
  const waysWord = () => { const n = Object.keys(D.heroes).length; return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen' /* WOLFSKIN: four words more */][n] || String(n); };   // the count of characters, in a word
  function front() { const saved = store.load(), old = store.old ? store.old() : null, go = saved && !saved.over;
    return `<div class="rv-front"><h1>GRAVITAS</h1><p class="sub">A road with no end, and ${waysWord()} ways to walk it</p>
      <div class="go">${go ? K.btn(`Go on: ${esc(saved.me.name)}, day ${saved.map.day}`, { attrs: 'data-do="resume"' }) : ''}${K.btn('Take the road', { quiet: !!go, attrs: 'data-do="roads"' })}${root.GameBook ? K.btn('The Book of the Land', { quiet: true, attrs: 'data-do="book"' }) : ''}</div>
      ${old ? '<p class="small old">The run you saved with an earlier version of the game cannot be continued.</p>' : ''}<p class="small">An early build. The game saves itself after every step.</p></div>`; }
  // ---- the choice of a character (laid over title(), whose own lines above are no longer drawn) ----
  // Three parts. On the left the characters as small tiles, two in a row (from the ninth character on three in a row on a wide page, or more rows of smaller tiles on a narrow one); in the middle the painting of the one chosen, whole and as large as the height of
  // the window allows; on the right what one compares: Health and coin, the schools, the attributes, what the character begins with and what is hard, and
  // under that where the road begins and the way on. Every character has the same places for the same things, so nothing moves when another is chosen.
  // A click on a tile chooses, and so do the left and right arrows. The sizes of the pictures are worked out here, from the height the screen has.
  function choice() { const saved = store.load(), old = store.old ? store.old() : null, H = D.heroes[ui.hero], go = saved && !saved.over && !K.final('screen/title'), HH = parseFloat(rv.style.height) || DESIGN.h;
    const nH = Object.keys(D.heroes).length, WW = parseFloat(rv.style.width) || DESIGN.w, tight = nH > 12 && WW < 1760 /* WOLFSKIN: from the thirteenth on they stand three in a row on every page, and a narrow page gives them the room from the large picture */, ph = Math.round(tight ? Math.min(384, HH * .43) : Math.max(520, Math.min(780, HH * .66))), pw = Math.round(ph * 2 / 3), cols = nH > 12 || nH > 8 && nH % 2 && WW >= 1760 ? 3 : 2, rows = Math.max(4, Math.ceil(nH / cols)), th = Math.floor(Math.max(rows > 4 ? 54 : 100, Math.min(cols > 2 ? 150 : 176, (HH - 153) / rows - 67))), tw = Math.round(th * .75);   // up to eight characters stand two in a row. From the ninth on they stand on smaller plates, so that the text beside them keeps its width; an uneven number stands three in a row where the page is wide
    const school = s => { const C = D.schools[s] || { name: s }; return `<div class="sch">${schoolBadge(s)}<div><b>${esc(C.name)}</b><span>${esc(C.line || '')}</span></div></div>`; }, chip = (icn, name, tip) => `<span class="trait"${K.tip(tip)}>${ic(icn)}${esc(name)}</span>`;
    const minis = deckMinis(H);
    return `<div class="rv-title rv-choice"><header><h1>GRAVITAS</h1><span class="sub">A road with no end, and ${waysWord()} ways to walk it</span></header>
      <div class="cbody"><div class="heroes" style="grid-template-columns:repeat(${cols}, auto)">${Object.entries(D.heroes).map(([id, h]) => `<button type="button" class="hero${id === ui.hero ? ' on' : ''}" aria-pressed="${id === ui.hero}" data-do="hero:${id}">${K.plate('hero', id, tw, th)}<span class="t-name">${esc(h.name)}</span><span class="hsch">${(h.schools || []).map(schoolBadge).join('')}</span></button>`).join('')}</div>
        <div class="cpic">${K.plate('hero', ui.hero, pw, ph)}</div>
        <div class="cabout" style="min-height:${ph}px"><div class="chead"><h2 style="font-size:${headSize(ui.hero)}px"><label class="gname" data-v="${esc(givenOf(ui.hero) || 'Name')}"${K.tip({ h: 'Your character’s name', t: 'Write a name of your own, or take one of those suggested. With no name, your character is simply ' + H.name + '.' })}><input id="rv-given" type="text" size="1" maxlength="16" value="${esc(givenOf(ui.hero))}" placeholder="Name" autocomplete="off" spellcheck="false" aria-label="Your character’s name"></label><span class="gwhat">${esc(whatOf(ui.hero))}</span></h2><span class="vals">${K.val('body', H.body, { tip: gl('health'), label: 'Health' })}${K.val('coin', H.coin, { tip: gl('coin'), label: 'coin' })}</span><p class="hline">${esc(H.line || '')}</p>${(H.names || []).length > 1 ? K.btn('Another name', { quiet: true, cls: 'gnew', attrs: 'data-do="rename"' }) : ''}</div>
          <div class="ctwo"><div><div class="t-label">${plural(H.schools.length, 'school')} open to this character</div>${H.schools.map(school).join('')}<div class="t-label cdeck">The first cards</div><div class="minis">${minis}</div></div>
            <div><div class="t-label">Attributes</div><div class="attrs">${Object.keys(R.ATTRS).map(a => `<span class="attr"${K.tip(attrTip(a))}>${ic(a)}<i>${esc(attrName(a).slice(0, 3))}</i><b>${H.attr[a] || 0}</b></span>`).join('')}</div>
              ${startThings(H)}</div></div>
          <div class="chard"><div class="t-label">What is hard</div><p class="hard">${esc(H.hard || '')}</p></div>
          <div class="cfoot">${startRow()}<div class="go">${go ? K.btn(`Go on: ${esc(saved.me.name)}, day ${saved.map.day}`, { attrs: 'data-do="resume"' }) : ''}${K.btn(`Take the road as <span class="as">${esc(R.givenName(givenOf(ui.hero)) || H.name)}</span>`, { quiet: !!go, attrs: 'data-do="begin"' })}<p class="small${old ? ' old' : ''}">${old ? 'The run you saved with an earlier version of the game cannot be continued.' : 'An early build. The game saves itself after every step.'}</p></div></div></div></div></div>`; }
  // THE PAIRS: what a character may begin with, and the cards of the deck it begins with
  // What a character begins with: one thing that always belongs to them (H.always), and one of a few that the player chooses (ui.items holds the choice for each character; the first one until something is chosen)
  const itemOn = id => { const L = R.heroOf(id).items || [], k = (ui.items || {})[id]; return L.includes(k) ? k : L[0] || null; }, setItem = (id, k) => { ui.items = ui.items || {}; ui.items[id] = k; }, anyItem = id => { const L = R.heroOf(id).items || []; setItem(id, L[Math.floor(Math.random() * L.length)]); };
  const itemIc = id => D.traits[id] ? 'trait' : D.gear[id] ? SLOT_IC[D.gear[id].slot] || 'hand' : 'companion';
  const startThings = H => { const on = itemOn(ui.hero), tip = id => K.tip(D.traits[id] ? { rvTrait: id } : D.gear[id] ? { rvGear: id } : { rvFollower: id }); return `<div class="t-label">Always begins with</div><div class="minis">${itemChips({ items: [H.always] })}</div><div class="t-label cone">Choose one more</div><div class="minis">${(H.items || []).map(id => `<button type="button" class="trait may${id === on ? ' on' : ''}" aria-pressed="${id === on}" data-do="item:${id}"${tip(id)}>${ic(itemIc(id))}${esc((D.traits[id] || D.gear[id] || D.followers[id]).name)}</button>`).join('')}</div>`; };
  const hint = (icn, name, tip) => `<span class="trait"${K.tip(tip)}>${ic(icn)}${esc(name)}</span>`;
  const itemChips = H => (H.items || []).map(id => D.traits[id] ? hint('trait', D.traits[id].name, { rvTrait: id }) : D.gear[id] ? hint(SLOT_IC[D.gear[id].slot] || 'hand', D.gear[id].name, { rvGear: id }) : D.followers[id] ? hint('companion', D.followers[id].name, { rvFollower: id }) : '').join('');
  const deckMinis = H => Object.entries(H.deck.reduce((a, id) => (a[id] = (a[id] || 0) + 1, a), {})).map(([id, n]) => K.mini({ id }, null, { n })).join('');
  // The personal name of the character being chosen: a fitting one is suggested, the player may write their own, and an empty field is "no name".
  function givenOf(id) { if (ui.given[id] == null) { const n = R.heroOf(id).names || []; ui.given[id] = n.length ? n[Math.floor(Math.random() * n.length)] : ''; } return ui.given[id]; }
  // what follows the name in the heading ("the Sergeant"; "The Sergeant" when the field is empty), and a size at which the whole heading stays on one line
  function whatOf(id) { const w = R.heroOf(id).name; return R.givenName(givenOf(id)) ? w.charAt(0).toLowerCase() + w.slice(1) : w; }
  function headSize(id) { const n = (givenOf(id) || 'Name').length + 1 + R.heroOf(id).name.length, top = ui.mode === 'gauntlet' && root.PairsView ? 40 : 30 /* the Gauntlet's screen has more room for it */; return n <= 22 ? top : Math.max(19, Math.floor(top * 22 / n)); }
  // Typing does not redraw the screen (the field would lose the caret): the heading and the button follow the field by hand.
  rv.addEventListener('input', e => { const t = e.target; if (!t || t.id !== 'rv-given' || !choosing()) return; const clean = t.value.replace(/[^\p{L}\p{M}' \-]/gu, '');
    if (clean !== t.value) { const at = Math.max(0, (t.selectionStart || 0) - (t.value.length - clean.length)); t.value = clean; t.setSelectionRange(at, at); } ui.given[ui.hero] = clean;
    const h = rv.querySelector('.rv-choice .chead h2'), w = h && h.querySelector('.gwhat'), as = rv.querySelector('.rv-choice [data-do="begin"] .as'); t.parentNode.dataset.v = clean || 'Name';
    if (h) h.style.fontSize = headSize(ui.hero) + 'px'; if (w) w.textContent = whatOf(ui.hero); if (as) as.textContent = R.givenName(clean) || R.heroOf(ui.hero).name; });
  rv.addEventListener('keydown', e => { if (e.target && e.target.id === 'rv-given' && e.key === 'Enter' && !e.repeat) { e.preventDefault(); act('begin'); } });
  const choosing = () => !S && !ui.wait && !fight && !frontOn();
  doc.addEventListener('keydown', e => { if (!rv.isConnected || !choosing() || ui.sheet || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '') || e.altKey || e.ctrlKey || e.metaKey) return; const ids = ui.ids ? ui.ids() : Object.keys(D.heroes) /* THE PAIRS: in the Gauntlet the arrows go through the roster */, i = ids.indexOf(ui.hero); e.preventDefault(); act('hero:' + ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length]); });
  { const titled = title, drawn = render, acted = act;
    title = () => frontOn() ? front() : choice();
    act = d => { if (d === 'roads') { ui.front = false; K.tip.hide(); return render(); } if (d === 'resume' || d === 'begin') ui.front = false; return acted(d); };
    render = () => { drawn(); if (!fight) { dress(rv); hear(); } if (fight || rv.classList.contains('onmap')) return; rv.classList.toggle('choosing', choosing()); rv.classList.toggle('ended', !!(S && S.over)); const name = ui.wait ? 'screen/title' : !S ? (frontOn() ? 'screen/title' : 'screen/heroes') : S.over ? 'screen/death' : '', b = name && backdrop(name, frontOn() || ui.wait ? 'full' : '');
      if (b) { rv.insertAdjacentHTML('afterbegin', b); rv.classList.add('backed'); if (frontOn()) rv.classList.add('front'); K.paint(rv.firstElementChild); } }; }

  // What is heard here: sound.js is told where you stand and what lies open, and works out the rest from what has changed.
  // A great fight has music of its own: a lord or gatekeeper, a rival, a pursuer.
  const greatFight = () => { if (!fight || !S || !S.fight) return false; const f = root.Fight.FOES[S.fight.foe.id] || {}; return !!(S.ctx && S.ctx.kind === 'boss') || f.role === 'boss' || !!f.rival || /^[rh]-/.test(S.fight.foe.id || ''); };
  function hear() { const Q = root.GameSound; if (!Q || (S && ui.moving)) return; let v = { fight: !!fight, great: greatFight(), camp: ui.sheet === 'camp' };
    try { const st = S && S.map ? R.standing(S) : null; if (st) { const W = R.world(S), c = R.scene && st.kind === 'town' ? R.scene(S, st.site) : null, T = c && (c.siege ? 'siege' : c.fever ? 'fever' : null); v = Object.assign(v, { kind: st.kind, sub: st.sub, land: st.land && st.land.kind, ground: W.sites[st.site].biome, coast: !!st.land && /coast|shore/i.test((W.realms[(W.lands[st.land.id] || {}).realm] || {}).name || ''), rain: ((S.map.start || 0) * 31 + (S.map.day || 0) * 17) % 7 === 0, trouble: T }); } else if (S && S.g) v.land = S.g.kind; Q.look(S, v); } catch (e) { if (root.console) root.console.warn(e); } }

  // ------------------------------------------------------------------------------------------------ drawing and doing
  const workSheets = {};   // THE WORK (added line): the sheets the player opens for a follower: 'send' and 'held' (work-view.js)
  function render() { if (K.lookAt) K.lookAt(S); if (fight) return; const f = K.scaled(rv, K.fit(el, DESIGN));
    // a sheet lies over whatever screen there is: the map, or, for a character with no map under it, an empty room (.rv-board)
    const map = onMap(), top = () => ui.fault ? faultSheet() : ui.sheet === 'deck' && S ? deckSheet() : ui.sheet === 'character' && S ? characterSheet() : ui.sheet === 'camp' && onMap() ? campSheet() : workSheets[ui.sheet] && onMap() ? workSheets[ui.sheet]() : ui.sheet === 'menu' ? menuSheet() : ui.sheet === 'works' ? worksSheet() : ui.sheet === 'sounds' ? soundsSheet() : '';
    // On the map these screens are clear: the map shows through, with the strip of the character over it, or a sheet and the whole panel.
    if (map) { const mode = planMode(); showMap(); layPlan(mode, f.z); const M = !ui.moving && !mode ? S.modal ? modal() : aside() : ''; const by = M && !S.modal && !aside.large(); rv.className = 'rv onmap' + (M ? by ? ' beside' : ' sheeted' : ''); let plan = ''; if (by) { const w = root.innerWidth <= 1280 ? 360 : 400; rv.style.setProperty('--bw', w + 'px'); rv.style.setProperty('--bz', 1 / f.z); rv.style.setProperty('--bs', w / f.z + 'px'); } if (mode) { const P = planRows(mode); plan = planList(mode, P) + planItem(P.on, mode); }
      rv.innerHTML = (mode ? plan : by ? `${strip()}<div class="rv-main">${M}</div>` : M ? `<div class="rv-main">${M}</div>${side()}` : strip()) + top(); K.paint(rv); sideFit(rv); return; }
    dropMap(); const main = ui.wait ? '<div class="rv-wait"><h1>GRAVITAS</h1><p>The map is being unrolled.</p></div>' : !S ? title() : S.over ? over() : '<div class="rv-board"></div>';
    rv.className = 'rv' + (!S || ui.wait ? ' bare' : ''); rv.innerHTML = `<div class="rv-main">${main}${S && !S.over && !ui.wait ? modal() : ''}</div>${S && !ui.wait ? side() : ''}${top()}`; K.paint(rv); sideFit(rv); }
  function settle() { if (S) { if (S.over) store.clear(); else store.save(S); } if (S && S.fight && !S.fight.done) return openFight(); if (S && S.fight && S.fight.done) { R.fightOver(S); return settle(); } closed(); render(); }
  // ---- sheets by name, and what was chosen on them ----
  function heard() { if (!S || !S.last || S.last === ui.last) return; ui.last = S.last; if (ui.ask) ui.ask.said.push(S.last); if (opts.onChoice) opts.onChoice(S.last, S); }
  function closed() { const a = ui.ask; if (!a || !S || !(S.over || (!S.modal && !S.pending && !S.fight))) return; ui.ask = null; if (a.done) a.done(a.said, S); }
  function open(what, done) { if (!S || S.over || !what) return false; if (what.character) { ui.charDone = done || null; character(true); return true; }
    if (!R.open(S, what)) return false; const was = ui.ask; ui.ask = { said: was ? was.said : [], done: was && was.done ? (l, s) => { was.done(l, s); if (done) done(l, s); } : done || null }; settle(); return true; }
  // the character as a sheet. Over a fight it lies in a layer of its own, because these screens are put away while a fight is on;
  // the fight is told that something lies over it (pause), and takes no keys and no clicks until the sheet is gone.
  let over0 = null; const pauseFight = b => { if (fight && fight.pause) fight.pause(b); };
  const fitTo = box => K.scaled(box, K.fit(el, DESIGN));
  function character(on) { if (!S || S.over) return false; const now = fight ? !!over0 : ui.sheet === 'character'; if (on == null) on = !now; if (on === now) return now; K.tip.hide();
    if (fight) { if (on) { over0 = doc.createElement('div'); over0.className = 'rv rv-float'; fitTo(over0); over0.innerHTML = characterSheet(true); el.appendChild(over0); K.paint(over0);
        over0.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c && (c.dataset.close !== 'veil' || e.target === c)) character(false); }); pauseFight(true); } else { over0.remove(); over0 = null; pauseFight(false); } }
    else { ui.sheet = on ? 'character' : null; render(); }
    if (!on) { const d = ui.charDone; ui.charDone = null; if (d) d([], S); } return on; }
  // the journal over the map, or over the sheet that is open there. Not in a fight
  function journal(on) { if (!onMap() || fight || ui.moving || ui.fault) return false; const now = ui.sheet === 'journal'; if (on == null) on = !now; ui.sheet = on ? 'journal' : null; ui.giving = null; ui.pick = ui.peek = null; K.tip.hide(); render(); return on; }
  const dropFloat = () => { if (over0) { over0.remove(); over0 = null; pauseFight(false); } };
  function openFight() { const st = S.map ? R.standing(S) : null, L = st && st.land, pl = L ? { name: L.name, kind: L.kind } : null, P = pl && R.lawPlace(L), T = S.ctx && S.ctx.term && D.terms.find(t => t.id === S.ctx.term); K.tip.hide(); rv.style.display = 'none'; mapEl.style.visibility = 'hidden'; if (ui.sheet === 'character') ui.sheet = null;
    // a fault in the fight screen must never leave the player before a blank page: say so, keep the run, offer another try
    try { mountFight(pl, P, T); hear(); } catch (e) { fight = null; dropFloat(); [...el.children].forEach(c => { if (c !== rv && c !== mapEl) c.remove(); }); rv.style.display = ''; K.config({ art: opts.art, state: () => S }); ui.fault = String(e && e.message || e); if (root.console) root.console.error(e); render(); } }
  function mountFight(pl, P, T) {
    fight = root.FightView.mount(el, S, { art: opts.art, fast: !!opts.fast, you: { name: S.me.given || S.me.name, fig: S.me.fig }, place: pl ? { name: pl.name, src: A('place', pl.kind) } : null,
      terms: T ? T.items ? T : { name: T.name, rule: T.rule || T.line, what: 'condition on this fight', terms: T.terms } : P && P.lawName ? { name: P.lawName, rule: P.law, what: 'law of this land' } : null, onEnd: closeFight, onCharacter: () => character(true) }); }
  function closeFight() { const v = fight; fight = null; dropFloat(); if (v) v.destroy(); rv.style.display = ''; K.config({ art: opts.art, state: () => S }); if (S && S.fight && S.fight.done) R.fightOver(S); settle(); }
  // a game saved by an older build is brought to the shape this one plays (a door once named an event with all its options)
  const tidy = s => s && R.tidy ? R.tidy(s) : s;
  // The map takes a moment to draw for the first time: the player is told so before the work begins.
  function unroll(go) { if (!mapRuns() || opts.fast) return go(); ui.wait = true; render(); root.setTimeout(() => { ui.wait = false; go(); }, 60); }
  function act(d) { const at = d.indexOf(':'), k = at < 0 ? d : d.slice(0, at), a = at < 0 ? undefined : d.slice(at + 1), i = a === 'none' ? null : +a; K.tip.hide();
    switch (k) {
      case 'hero': ui.hero = a; return render();
      case 'start': ui.start = i; return render();
      case 'item': if ((R.heroOf(ui.hero).items || []).includes(d.slice(5))) setItem(ui.hero, d.slice(5)); return render();
      case 'anybody': { const l = Object.keys(D.heroes).filter(x => x !== ui.hero); ui.hero = l[Math.floor(Math.random() * l.length)]; anyItem(ui.hero); return render(); }
      case 'rename': { const n = (R.heroOf(ui.hero).names || []).filter(x => x !== ui.given[ui.hero]); if (n.length) ui.given[ui.hero] = n[Math.floor(Math.random() * n.length)]; return render(); }
      case 'begin': return unroll(() => { old1.clear(); S = R.newRun(Math.floor(Math.random() * 2147483647), ui.hero, { start: ui.start, given: givenOf(ui.hero), item: itemOn(ui.hero) /* THE PAIRS: the thing the player chose */, ordeal: { recent: root.OrdealView ? root.OrdealView.recent() : [] } }); ui.offers = null; settle(); });   // a run of an earlier version cannot be continued, and makes way
      case 'camp': if (at < 0) { if (!mapFree() || R.campOff(S)) return; ui.sheet = 'camp'; return render(); } if (ui.sheet !== 'camp' || !mapFree(true) || !R.camp(S, i)) return; ui.sheet = null; ui.said = null; break;
      case 'resume': return unroll(() => { S = tidy(store.load()); settle(); });
      case 'title': S = null; ui.sheet = null; return render();
      case 'retry': ui.fault = null; return settle();
      case 'abandon': store.clear(); S = null; ui.sheet = null; ui.fault = null; return render();
      case 'bycard': { const b = root.FightView && root.FightView.byCard; if (b) b.set(!b.on); return render(); }
      case 'book': root.GameBook.open(); return;   // the lore as a wiki (ui/book.js)
      case 'anims': root.Anims.open(); return;   // ANIMATIONS (added line)
      case 'sound': root.GameSound.open(true); return;
      case 'voices': { const v = voices(); if (v) v.set(!v.on); return render(); }
      case 'deck': case 'menu': case 'works': case 'sounds': ui.sheet = k; return render();
      case 'character': character(); return;
      case 'journal': journal(); return;
      case 'pick': ui.peek = null; repick(a); return render();
      case 'giving': ui.giving = i === null ? null : a; return render();
      case 'giveup': if (!R.giveUp(S, a)) return; ui.sheet = null; ui.giving = ui.pick = null; break;
      case 'board': if (!R.board(S)) return; ui.pick = ui.peek = null; break;
      case 'take': if (!R.take(S, i)) return; ui.promise = S.last.id; ui.pick = String(S.last.id); break;
      case 'visit': if (!mapFree() || !R.visit(S)) return; ui.said = null; break;
      case 'shop': R.shop(S, i); break;
      case 'door': R.door(S, i); break;
      case 'choose': R.choose(S, i); break;
      case 'next': R.next(S); break;
      case 'card': R.takeCard(S, i); break;
      case 'answer': { const [q, j] = String(a).split(':'); if (q === 'none') { for (let n = R.choices(S).length; n; n--) R.answer(S, 0, null); } else { const N = R.choices(S)[+q], kind = N && N.kind, sh = rv.querySelector('.rv-sheet.joined'); R.answer(S, +q, +j); const p = ui.join && kind && !R.choices(S).some(X => X.kind === kind) && ui.join.parts.find(p => p.kind === kind); if (p) { p.took = +j; ui.join.top = sh ? sh.scrollTop : 0; } } break; }   // a choice that stands under a result
      case 'gear': R.takeGear(S, i); break;
      case 'deckpick': R.pickCard(S, i); break;   // not 'pick': that word is the errand board's, above, and a second case of one name is never reached
      case 'buy': R.buy(S, i); break;
      default: return; }
    heard(); settle(); }
  rv.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c && (c.dataset.close !== 'veil' || e.target === c)) { if (ui.fault) return; if (ui.sheet === 'character') return void character(false); ui.sheet = null; return render(); } const d = e.target.closest('[data-do]'); if (d && !d.disabled) act(d.dataset.do); });
  // the pointer on an errand of the list draws its way on the map, without choosing it
  const peek = k => { if (k === ui.peek || !planMode()) return; ui.peek = k; mapSig = sigOf(); if (mapView) mapView.refresh(); };
  rv.addEventListener('mouseover', e => { const b = e.target.closest('[data-pick]'); peek(b ? b.dataset.pick : null); });
  rv.addEventListener('mouseout', e => { if (!(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-pick]'))) peek(null); });
  // the pointer on one of the lettered sites of an errand draws the way to that one
  rv.addEventListener('mouseover', e => { const b = e.target.closest('[data-spot]'), id = b ? +b.dataset.spot : null; if (id === (ui.spot == null ? null : ui.spot) || !planMode()) return; ui.spot = id; mapSig = sigOf(); if (mapView) mapView.refresh(); });
  // Keys. C shows and hides the character on every screen of a run, and J the journal on the map; Escape closes the sheet that is open. In a fight the fight screen
  // hears C itself and asks for the sheet (onCharacter); once the sheet lies over the fight, C and Escape close it and no key reaches the
  // fight (this listener hears a key before the fight screen does).
  doc.addEventListener('keydown', e => { if (!rv.isConnected) return; const stop = () => { e.stopImmediatePropagation(); e.preventDefault(); }, typing = /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '');
    const shown = fight ? !!over0 : ui.sheet === 'character', isC = (e.key === 'c' || e.key === 'C') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat;
    if (fight) { if (!over0) return; if (e.key === 'Escape' || isC) character(false); return stop(); }
    const mode = !typing && !e.ctrlKey && !e.metaKey && !e.altKey ? planMode() : '';
    if (mode) { const P = planRows(mode), i = P.rows.indexOf(P.on), go = x => { if (x) { ui.peek = null; repick(x.k); render(); } return stop(); };
      if (e.key === 'Escape') { if (mode === 'journal') journal(false); else act('next'); return stop(); }
      if (e.key >= '1' && e.key <= '9') return go(P.rows.find(x => x.n === +e.key)); if (e.key === 'ArrowDown') return go(P.rows[i + 1]); if (e.key === 'ArrowUp') return go(P.rows[i - 1]);
      if (e.key === 'Enter' && !e.repeat && P.on && P.on.offer && !P.on.v.off && !(e.target && e.target.closest && e.target.closest('button'))) { act('take:' + P.on.v.j); return stop(); } }
    if (e.key === 'Escape') { if (shown) { character(false); return stop(); } if (ui.sheet && !ui.fault) { ui.sheet = null; render(); } return; }
    if (isC && S && !S.over && !ui.fault) { character(); return stop(); }
    if ((e.key === 'j' || e.key === 'J') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat && onMap()) { journal(); return stop(); } }, true);
  // The painter of the map hears keys on the window, and stays under a sheet or a fight: there it must hear none (1 to 9 would choose a
  // way under a fight). This listener is set before the painter's own, so it is asked first. C is the character on every screen of a
  // run, so the painter's C (centre the map) is not heard: Home and the space bar centre it.
  root.addEventListener('keydown', e => { if (mapView && !mapFree()) e.stopImmediatePropagation(); });
  mapEl.addEventListener('click', e => { const b = e.target.closest('[data-rv]'); if (b && !b.disabled) act(b.dataset.rv); });
  let sizing = 0; root.addEventListener('resize', () => { clearTimeout(sizing); sizing = setTimeout(() => { if (over0) fitTo(over0); if (!fight) render(); }, 90); });
  // ---- THE LIVING LAND, step 1 (ui/living-view.js): the tidings of a town, a village or an inn on its sheet, the Tidings of the Journal, what is known of a land's troubles in the panel of the map,
  // and ink on the map. These lie over modal(), planList(), describe() and showMap(), whose own lines stay as they are ----
  { const LV = root.LivingView; if (LV && R.Troubles) { const laid = modal, listed = planList, told = describe, shown = showMap;
      modal = () => { const h = laid(), M = S && S.modal; return h && M && S.map && onMap() ? LV.sheet(R, S, M, h) : h; };
      planList = (mode, P) => { const h = listed(mode, P); return mode === 'board' || !S || !S.map || !onMap() ? h : LV.journal(R, S, h); };
      describe = s => { const out = told(s); return S && S.map && onMap() ? LV.describe(R, S, s, out) : out; };
      showMap = () => { shown(); if (mapView && !mapView.ink) { mapView.ink = env => { if (S && S.map) LV.ink(R, S, env); }; mapView.legendMore = () => LV.legend(); mapView.landNow = s => { const v = S && S.map && R.know(S, s.id) >= 1 ? R.sight(S, s.id) : null; return v && v.land && v.land.usual ? { grade: v.land.grade, usual: v.land.usual } : null; }; mapView.refresh(); } }; } }
  // gauntlet: the mode without a map lays its own screens and steps over these functions (ui/gauntlet-view.js). A run on the map is left as it is
  if (root.GauntletView) { const g = { get S() { return S; }, set S(s) { S = s; }, ui, store, opts, el, rv, doc, D, esc, ic, plural, tile, outTiles, backdrop, sheet, choosing, givenOf, whatOf, headSize, itemChips, itemOn, anyItem, itemIc, deckMinis, schoolBadge, schoolIc, attrTip, attrName, gl, closed, fighting: () => !!fight, offer: (o, j) => offer(o, j), whoFig: id => whoFig(id), gearCard: (id, foot) => gearCard(id, foot) /* 4E */, artFit, svcPic, placePlate, keeperLine: kp => keeperLine(kp), act: d => act(d), render: () => render(), settle: () => settle(), was: { front, choice, startRow, modal, render, over, menuSheet, settle, mountFight, act } };   // gauntlet:
    ({ front, choice, startRow, modal, render, over, menuSheet, settle, mountFight, act } = root.GauntletView.lay(g)); }   // gauntlet:
  render();
  // ==================================================================================================================================================
  // KEEPERS (added block). Keepers with a character, the week, the day of a town, and strangers (play/game/keepers.js; design/world/living/KEEPERS.md).
  // Laid over what stands above, which stays as it is: tile(), offer(), townSheet(), modal(), status(), describe() and act().
  //   a town      Its services, its board, the choice of its day and a stranger stand side by side as rectangles, three to a row (two where there are two
  //               or four), everything in a rectangle on its middle axis: the kind, the name, the line, what can be had there one thing to a line, and
  //               the way in at the foot. The rectangles scroll. The head and the foot of the sheet stay.
  //   a keeper    The sheet of a service says who keeps it, of which temper, and what they take. A price that is not coin stands where the coin stands.
  //   the week    The day of the week stands beside the day, on the map and on a town's sheet.
  // ==================================================================================================================================================
  { K.kinds.today = ['hourglass', 'calm']; K.kinds.stranger = ['man', 'calm'];   // the signs of the two kinds of rectangle that are no service
    // what can be had at a service, one thing to a line: the symbol, and the keyword in bold
    const HAS = { heal: ['body', 'Heal **Health**'], wound: ['wound', 'Remove **Wounds**'], burden: ['burden', 'Remove **Burdens**'], nerve: ['nerve', 'Regain **Nerve**'], upgrade: ['upgrade', '**Upgrade** cards'], remove: ['remove', '**Remove** cards'],
      hold: ['held', 'Make a card **Held**'], gear: ['hand', 'Get **gear**'], card: ['card', 'Get **cards**'], attr: ['might', 'Raise an **attribute**'], max: ['max', 'Raise maximum **Health**'], follower: ['companion', 'Take on a **follower**'],
      coin: ['coin', 'Get **coin**'], sites: ['sight', 'Learn of **sites**'] };
    // what a keeper takes that is not coin, and what an offer costs that is not coin: one symbol each
    const WANT = { job: 'promise', trophy: 'name', card: 'card', health: 'body', nerve: 'nerve', debt: 'burden', promise: 'promise', news: 'rumor', favour: 'favour', free: 'tick', coin: 'coin', load: 'load' };
    const bold = t => esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'), line = (sym, t, cls) => `<span${cls ? ` class="${cls}"` : ''}>${ic(sym)}${bold(t)}</span>`;
    const hasList = s => (s.has || []).map(k => HAS[k] ? line(HAS[k][0], HAS[k][1]) : '').join('') + (s.keeper && s.want && s.want !== 'coin' && s.wants ? line(WANT[s.want] || 'coin', s.wants, 'twant') : '');
    const costHtml = c => `<span class="price kcost">${ic(WANT[c.k] || 'coin')}${esc(c.text)}</span>`;
    const painted = x => x && x.pic && K.final('figure/' + x.pic) ? x.pic : x ? x.stand : null;   // a keeper's own picture once it is painted, and until then the figure that stands in
    // ---- what the rules of keepers.js give: later, favour, news, an upgrade that wears off ----
    const LAW = { klater: it => ['hourglass', plural(it.n, 'fight') + ' later'], knews: () => ['rumor', 'News'], kwear: it => ['upgrade', 'For ' + plural(it.n, 'fight')], kroad: it => [it.lord ? 'sight' : 'road', it.lord ? 'How the lord fights' : 'The road ahead'] };
    { const tile0 = tile; tile = it => { if (!it || it.k !== 'law' || !it.text) return tile0(it);
        if (it.id === 'kfavour') return box(`v k-attr${it.bad ? ' bad' : ''}`, `${ic('favour')}<b>${K.signed(it.n)}</b>`, 'Favour', { h: 'Favour', t: it.text, words: gl('favour') ? ['favour'] : undefined });
        const w = LAW[it.id] && LAW[it.id](it); if (!w) return tile0(it); const inner = it.id === 'klater' ? tiles(R.gives(S, { fx: it.fx })) : '';
        return box(`i${it.bad ? ' bad' : ''}`, ic(w[0]), esc(w[1]), { h: w[1], t: it.text, words: it.id === 'knews' && gl('news') ? ['news'] : undefined }) + inner; }; }
    // ---- an offer: what is asked in place of coin stands where the coin stands ----
    { const offer0 = offer; offer = (o, j) => { const h = offer0(o, j); return o.cost ? h.replace('<span class="price">No cost</span>', () => costHtml(o.cost)) : h; }; }
    // ---- EXPANSION 3K begin ---- the second way to pay that a temper gives (one small button under the usual one), what a cheat has put on a thing, and the signs of what the new people give
    { const offer1 = offer; offer = (o, j) => { let h = offer1(o, j); if (o.mark) h = h.replace(/(<div class="buy"><span class="price.*?<\/span>)(?=<button)/, (all, a) => `${a}<span class="kmark">${ic('burden')}Brings a Debt</span>`); const w = o.way; if (!w || (o.off && w.off)) return h;   // where coin is what is missing, the second way stands below the reason
        const i = o.off && h.lastIndexOf('</em>') > h.lastIndexOf('</button>') ? h.lastIndexOf('</em>') + 5 : h.lastIndexOf('</button>') + 9, tip = K.tip({ h: w.name.replace(/^or (.)/, (all, c) => c.toUpperCase()), k: 'Another way to pay', t: w.tip.concat(w.off ? '> ' + w.off : []) }), b = `<span class="kwrap"${tip}>${K.btn(w.name, { quiet: true, cls: 'kway', off: !!w.off, attrs: `data-do="kway:${j}"` })}</span>`; return h.slice(0, i) + b + h.slice(i); };
      const tile1 = tile; tile = it => it && it.k === 'law' && it.sym ? box(`i${it.bad ? ' bad' : ''}`, ic(it.sym), esc(it.tag), { h: it.tag, t: it.text }, it.n > 1 && it.id === 'kprep' ? `${it.n} fights` : undefined) : tile1(it);
      const act1 = act; act = d => { if (String(d).indexOf('kway:') !== 0) return act1(d); K.tip.hide(); if (!R.keepWay || !R.keepWay(S, +d.slice(5))) return; heard(); settle(); }; }
    // ---- EXPANSION 3K end ----
    // ---- the sheet of a town ----
    const weekLine = M => { const w = M.week, d = M.day; if (!w) return ''; const tip = K.tip({ h: 'The week', t: [w.text, w.market ? `The market here is held on ${w.market.name}.` : ''].filter(Boolean), words: gl('week') ? ['week'] : undefined });
      const market = w.market && !(d && d.id === 'market') ? ` <span class="tmk">Market here on ${esc(w.market.name)}${w.market.away === 1 ? ', tomorrow' : ''}.</span>` : '';
      return `<p class="tday">${ic('hourglass')}<b class="term"${tip}>${esc(w.name)}.</b>${d ? ` <b>${esc(d.name)}.</b> ${d.offer ? '' : esc(d.line) + ' '}${K.rich(d.does || '')}` : ''}${market}</p>`; };
    const doTile = (what, kind, label, name, flavour, o) => { if (!o) return ''; const rows = String(o.text || '').split('\n').map(t => `<span>${K.rich(t.replace(/^> /, ''))}</span>`).join('');
      const price = o.cost ? costHtml(o.cost) : `<span class="price">${o.price ? `${ic('coin', 'k-coin')} <b>${o.price}</b> coin` : 'No cost'}</span>`;
      return `<div class="tshop tdo${o.foul ? ' foul' : ''}${o.taken ? ' taken' : ''}"><span class="tbody"><span class="t-label">${K.kind(kind)} ${esc(label)}</span><b>${esc(name)}</b><i>${esc(flavour || '')}</i></span><span class="thas"><span class="tlabel"><b>${esc(o.label || '')}</b></span>${rows}${o.foul ? `<span class="tfoul">${ic('s-foul')}Foul</span>` : ''}</span><span class="tbuy">${price}${K.btn(o.taken ? 'Taken' : 'Take it', { quiet: true, off: !!o.off, attrs: `data-do="ktake:${what}"` })}${o.off && !o.taken ? `<em>${esc(o.off)}</em>` : ''}</span></div>`; };
    // ==== EXPANSION 4D begin ==== a stranger with whom more than one thing can be done: the same rectangle, with one part for each option. Once one is chosen, the others stay in their places, closed
    const optTile = (kind, label, name, flavour, l) => { const one = (o, i) => { const rows = String(o.text || '').split('\n').map(t => `<span${/^> /.test(t) ? ' class="tnote"' : ''}>${K.rich(t.replace(/^> /, ''))}</span>`).join(''), price = o.cost ? costHtml(o.cost) : `<span class="price">${o.price ? `${ic('coin', 'k-coin')} <b>${o.price}</b> coin` : 'No cost'}</span>`;
        return `<span class="topt${o.foul ? ' foul' : ''}${o.taken ? ' taken' : l.some(x => x.taken) ? ' past' : ''}"><span class="thas"><span class="tlabel"><b>${esc(o.label || '')}</b></span>${rows}${o.foul ? `<span class="tfoul">${ic('s-foul')}Foul</span>` : ''}</span><span class="tbuy">${price}${K.btn(o.taken ? 'Taken' : 'Take it', { quiet: true, off: !!o.off, attrs: `data-do="ktake:stranger${i ? ':' + i : ''}"` })}<em>${o.off && !o.taken ? esc(o.off) : ''}</em></span></span>`; };
      return `<div class="tshop tdo opts"><span class="tbody"><span class="t-label">${K.kind(kind)} ${esc(label)}</span><b>${esc(name)}</b><i>${esc(flavour || '')}</i></span>${l.map(one).join('')}</div>`; };
    const toldRows = M => (M.told4 || []).map(t => `<p class="favline told4">${ic(/\bcoin\b/.test(t) ? 'coin' : 'companion')}<span>${esc(t)}</span></p>`).join('');
    // ==== EXPANSION 4D end ====
    { const townSheet0 = townSheet; townSheet = M => { let h = townSheet0(M); if (!S.map || !M.week) return h; const a = h.indexOf('<div class="tshops">'), z = h.lastIndexOf('<div class="foot">'); if (a < 0 || z < a) return h;
        const B = R.boardOf(S, M.site), kinds = B ? [...new Map(B.offers.map(v => [v.kind, v.name])).entries()] : [], l = [];
        if (B) l.push(`<button type="button" class="tshop board" data-do="board"><span class="tbody"><span class="t-label">The board of the town</span><b>${B.offers.length ? plural(B.offers.length, 'errand') : 'No errand now'}</b><i>What the town asks of a traveller, and what it pays.</i></span><span class="thas">${kinds.map(([k, n]) => line(K.icons['e-' + k] ? 'e-' + k : 'promise', `**${n}**`)).join('')}${B.low ? line('coin', 'Without pay') : ''}</span><span class="tgo">Read</span></button>`);
        M.shops.forEach((s, j) => l.push(`<button type="button" class="tshop" data-do="shop:${j}"><span class="tbody">${(SORT[s.sort] || '').toLowerCase() === String(s.name).toLowerCase() ? '' : `<span class="t-label">${esc(SORT[s.sort] || 'A service')}</span>`}<b>${esc(s.name)}</b><i>${esc(s.line || '')}</i></span><span class="thas">${hasList(s)}</span><span class="tgo">Enter</span></button>`));
        if (M.day && M.day.offer) l.push(doTile('day', 'today', 'Today', M.day.name, M.day.line, R.townOffer(S, 'day')));
        { const many = M.stranger && R.townOffers ? R.townOffers(S, 'stranger', M) : []; if (many.length > 1) l.push(optTile('stranger', 'A stranger', M.stranger.name, M.stranger.line, many)); else /* EXPANSION 4D (added words) */ if (M.stranger) l.push(doTile('stranger', 'stranger', 'A stranger', M.stranger.name, M.stranger.line, R.townOffer(S, 'stranger'))); }
        const cells = l.filter(Boolean), two = cells.length === 2 || cells.length === 4, got = S.last && S.last.sheet === 'town' && S.last.took && S.note && S.note.length;
        // what can be done here comes first; the tidings (living-view.js, at the mark) and what the town knows follow below it
        const kn = h.indexOf('<div class="tknows">'), knows = kn >= 0 && kn < a ? h.slice(kn, a) : '', top = knows ? h.slice(0, kn) : h.slice(0, a);
        h = top + `<div class="tshops">${cells.join('') || '<p class="nil">Nobody here offers anything.</p>'}</div>\n      <!--tidings-->${knows}` + h.slice(z);
        if (got) h = h.replace(/<div class="foot">(?![\s\S]*<div class="foot">)/, () => `<div class="foot with"><div class="bought"><span class="t-label">You got</span>${outTiles(S.note)}</div>`);
        h = h.replace('<div class="rv-sheet town">', () => `<div class="rv-sheet town kt${two ? ' two' : ''}">`);
        return h.replace(/(<div class="ehead">.*?<p class="text">[^<]*<\/p>)/, all => all + weekLine(M)).replace('<div class="tshops">', all => toldRows(M) /* EXPANSION 4D */ + all); }; }
    // ---- the sheet of a keeper: who, of which temper, and what they take. The picture is the keeper's own once it is painted ----
    { const modal0 = modal; modal = () => { const M = S && S.modal, kp = M && M.kind === 'shop' ? M.keeper : null; if (!kp) return modal0(); const who = M.who; M.who = painted(kp) || who; let h; try { h = modal0(); } finally { M.who = who; } if (!h) return h;
        const line2 = keeperLine(kp);
        { const m4 = R.memoryNow && R.memoryNow(S, kp); if (m4) return h.replace(/(<div class="ehead">.*?<p class="text">)([^<]*)(<\/p>)/, (all, a, was, z) => a + esc('“' + m4.say + '”') + z + line2); }   // EXPANSION 4D (added line): what the keeper remembers is said in place of the usual line
        return h.replace(/(<div class="ehead">.*?<p class="text">[^<]*<\/p>)/, all => all + line2); }; }
    // EXPANSION 3K (added line): the rule of the temper, and what it does to you now
    const temperLine = kp => { if (R.law(S).fare) return ''; const n = R.temperNow ? R.temperNow(S, kp) : null; return ` ${K.rich(kp.temperText, { sym: false })}${n ? ` <span class="know${n.pct < 0 ? ' good' : n.pct > 0 ? ' bad' : ''}">${K.rich(n.text, { sym: false })}</span>` : ''}`; };
    keeperLine = kp => { if (!kp) return '';
        const T = `<b class="term"${K.tip({ h: kp.temperName, k: 'Temper', t: [kp.temperText, kp.known ? 'This keeper knows you, and asks 10% less coin than at your first visit.' : ''].filter(Boolean), words: gl('temper') ? ['temper'] : undefined })}>${esc(kp.temperName)}.</b>${temperLine(kp)}`;
        return `<p class="kline">${T} ${R.law(S).fare ? `${ic('card')}In this land every service takes 1 card of yours instead.` : kp.wants === 'Takes coin.' ? '' : `<span class="kwant">${ic(WANT[kp.want] || 'coin')}${bold(kp.wants || '')}</span>`}${kp.known ? ' <span class="kknown">Knows you.</span>' : ''}${memFlag(kp)}</p>`; };
    // EXPANSION 4D (added line): what this keeper remembers of you, as a flag under the temper: one word or three, and one rule. Once it has done what it does it stays, dimmed, until you leave
    const memFlag = kp => { const m = R.memoryNow ? R.memoryNow(S, kp) : null; return m ? `<span class="kmem${m.used ? ' used' : m.bad ? ' bad' : ''}"><b class="term"${K.tip({ h: m.name, k: 'What this keeper remembers', t: [m.text].concat(m.used ? ['It has had its effect.'] : []) })}>${esc(m.name)}.</b> ${K.rich(m.text, { sym: false })}</span>` : ''; };
    // ---- the day of the week beside the day, and the market day of a town in what the map says of it ----
    { const status0 = status; status = () => { const h = status0(), w = S && S.map && R.weekOf ? R.weekOf(S) : null; return w ? h.replace(/<b>Day (\d+)\.<\/b>/, (all, n) => `<b>Day ${n}.</b> <b class="term rvm-wd"${K.tip({ h: 'The week', t: [w.text, `Today is ${w.name}.${w.holy ? ' It is the holy day.' : ''}`], words: gl('week') ? ['week'] : undefined })}>${esc(w.name)}.</b>`) : h; }; }
    { const told0 = describe; describe = s => { const out = told0(s), v = S && S.map && s && s.kind === 'town' && R.weekOf && R.know(S, s.id) >= 2 ? R.weekOf(S, s.id) : null;
        if (v && v.market && out.rows) out.rows.push(['Market day', `${esc(v.market.name)} <i>${v.market.away === 0 ? 'today' : v.market.away === 1 ? 'tomorrow' : `in ${v.market.away} days`}</i>`]); return out; }; }
    // ---- a sheet of a town that goes on below says so beside Leave, until its end is in view ----
    { const more = () => { const el = rv.querySelector('.rv-sheet.town.kt'); if (el) el.classList.toggle('more', el.scrollHeight - el.scrollTop - el.clientHeight > 14); }, soon = () => root.requestAnimationFrame && root.requestAnimationFrame(more);
      const modal1 = modal; modal = () => { const M = S && S.modal; if (M && M.kind === 'town') soon(); return modal1(); }; rv.addEventListener('scroll', more, true); root.addEventListener('resize', soon); }
    // ---- the choice of a town's day, and the offer of a stranger ----
    { const act0 = act; act = d => { if (String(d).indexOf('ktake:') !== 0) return act0(d); K.tip.hide(); if (!R.townDo || !R.townDo(S, d.slice(6))) return; heard(); settle(); }; }
  }
  // ==================================================================================================================================================
  // end of KEEPERS
  // ==================================================================================================================================================
  // ==================================================================================================================================================
  // THE HAND (added block). Deeds, loads, ties and Renown (play/game/deeds.js; design/world/living/DEEDS.md). What they look like is in ui/deeds-view.js.
  // Laid over modal(), outTiles(), strip(), characterSheet(), planList(), describe() and act(), whose own lines stay as they are.
  // ==================================================================================================================================================
  if (root.DeedsView && R.deeds) { const DV = root.DeedsView.make({ R, S: () => S, esc, plural, sheet, stat, outTiles: o => outTiles(o) }), here = () => !!(S && S.map && onMap());
    { const town0 = townSheet; townSheet = M => here() ? DV.town(M, town0(M)) : town0(M); }   // before the tidings are laid in
    { const modal0 = modal; modal = () => { const M = S && S.modal; if (!M || !here()) return modal0(); if (M.kind === 'market') return DV.market(M); const h = modal0(); if (!h) return h;
        return M.kind === 'town' ? DV.dealings(M, h) : M.kind === 'result' && M.living && M.living.shut ? DV.shut(M, h) : M.kind === 'result' && M.deed ? DV.outcome(M, h) : h; }; }
    // Renown gained or lost stands among what you got, as coin and Favour do
    /* Renown from two causes at once is one tile, and its explanation names both */
    { const out0 = outTiles; outTiles = out => { const h = out0(out), rn = (out || []).filter(o => o.k === 'law' && o.id === 'renown' && o.n), one1 = rn.length > 1 ? [{ n: rn.reduce((n, o) => n + o.n, 0), text: rn.map(o => o.text).filter(Boolean).join('\n') }].map(o => Object.assign(o, { bad: o.n < 0 })).filter(o => o.n) : rn, t = one1.map(o => box(`v k-attr${o.bad ? ' bad' : ''}`, `${ic('renown')}<b>${K.signed(o.n)}</b>`, 'Renown', { h: 'Renown', t: o.text, words: gl('renown') ? ['renown'] : undefined })).join(''); if (!t) return h;
        return h.startsWith('<div class="gives outs">') ? h.replace('<div class="gives outs">', all => all + t) : `<div class="gives outs">${t}</div>` + h; }; }
    { const strip0 = strip; strip = () => here() ? DV.intoStats(strip0(), 'sstats') : strip0(); }
    { const side0 = side; side = () => here() ? DV.intoStats(side0(), 'stats') : side0(); }
    { const sheet0 = characterSheet; characterSheet = still => here() ? DV.character(sheet0(still)) : sheet0(still); }
    { const list0 = planList; planList = (mode, P) => { const h = list0(mode, P); return mode === 'board' || !here() ? h : DV.journal(h); }; }
    { const told0 = describe; describe = s => { const out = told0(s); return here() && s ? DV.describe(s, out) : out; }; }
    { const act0 = act, does = { deed: a => R.deed(S, a), market: () => R.openMarket(S), buy: a => S.modal.kind === 'market' && R.trade(S, a, false), sell: a => S.modal.kind === 'market' && R.trade(S, a, true), tell: a => R.tellTidings(S, a) };
      act = d => { const [k, a] = String(d).split(':'), f = does[k]; if (!f || !S || !S.modal || (k === 'buy' && S.modal.kind !== 'market')) return act0(d); K.tip.hide(); if (!f(a)) return; heard(); settle(); }; }
    render();
  }
  // ==================================================================================================================================================
  // end of THE HAND
  // ==================================================================================================================================================
  // ==================================================================================================================================================
  // THE ROAD (added block). People on the road and rivals (play/game/wanderers.js; design/world/living/WANDERERS.md). What they look like is in ui/wanderers-view.js.
  // Laid over townSheet(), modal(), strip(), describe(), showMap() and act(), whose own lines stay as they are. A run without a map has none of it.
  // ==================================================================================================================================================
  if (root.WanderersView && root.DeedsView && R.roadMeeting) { const RV = root.WanderersView.make({ R, S: () => S, esc, plural, sheet, outTiles: o => outTiles(o), deeds: root.DeedsView.make({ R, S: () => S, esc, plural, sheet, stat, outTiles: o => outTiles(o) }) }), here = () => !!(S && S.map && onMap());
    { const town0 = townSheet; townSheet = M => here() ? RV.town(M, town0(M)) : town0(M); }
    { const modal0 = modal; modal = () => { const M = S && S.modal; if (!M || !here()) return modal0(); if (M.kind === 'road') return RV.meeting(M); const foe = M.foe, own = M.kind === 'result' && M.road && foe && !K.final('enemy/' + foe) && /^r-/.test(foe); if (own) M.foe = null; let h; try { h = modal0(); } finally { if (own) M.foe = foe; } return !h ? h : M.kind === 'result' && M.road ? RV.outcome(M, h) : M.road && (M.kind === 'town' || M.kind === 'shop') ? RV.tidings(M, h) : h; }; }
    { const strip0 = strip; strip = () => here() ? RV.strip(strip0()) : strip0(); }
    { const told0 = describe; describe = s => { const out = told0(s); return here() && s ? RV.describe(s, out) : out; }; }
    { const shown0 = showMap; showMap = () => { shown0(); if (mapView && mapView.ink && !mapView.roadInk) { const ink0 = mapView.ink, legend0 = mapView.legendMore; mapView.roadInk = true; mapView.ink = env => { ink0(env); RV.ink(env); }; mapView.legendMore = () => (legend0 ? legend0() : '') + RV.legend(); mapView.refresh(); } }; }
    { const act0 = act, does = { road: a => R.roadDo(S, a), meet: a => R.roadOpen(S, a), await: a => R.roadWait(S, a) };
      act = d => { const i = String(d).indexOf(':'), f = i > 0 && does[String(d).slice(0, i)]; if (!f || !S || !S.map) return act0(d); K.tip.hide(); if (!f(String(d).slice(i + 1))) return; ui.said = null; heard(); settle(); }; }
    // Escape leaves a meeting, as it leaves the board of a town
    root.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.repeat || !rv.isConnected || fight || !here() || ui.sheet || ui.fault || !S.modal || S.modal.kind !== 'road') return; e.stopImmediatePropagation(); e.preventDefault(); act('next'); }, true);
    render();
  }
  // ==================================================================================================================================================
  // end of THE ROAD
  // ==================================================================================================================================================
  // ==================================================================================================================================================
  // THE WAYS (added block). How you travel, the leads, and who is after you (play/game/ways.js; design/world/living/WAYS.md). What they look like is in ui/ways-view.js.
  // Laid over townSheet(), modal(), strip(), describe(), dressPanel (through the map), campSheet(), showMap() and act(), whose own lines stay as they are. A run without a map has none of it.
  // ==================================================================================================================================================
  if (root.WaysView && root.DeedsView && R.manners) { const WV = root.WaysView.make({ R, S: () => S, esc, plural, sheet, outTiles: o => outTiles(o), deeds: root.DeedsView.make({ R, S: () => S, esc, plural, sheet, stat, outTiles: o => outTiles(o) }) }), here = () => !!(S && S.map && onMap());
    { const town0 = townSheet; townSheet = M => here() ? WV.town(M, town0(M)) : town0(M); }
    { const modal0 = modal; modal = () => { const M = S && S.modal; if (!M || !here()) return modal0(); if (M.kind === 'hunt') return WV.hunt(M); if (M.kind === 'lead') return WV.lead(M); const h = modal0(); return !h ? h : M.kind === 'result' && (M.hunt || M.lead) ? WV.sheetOf(M, WV.outcome(M, h)) : ['town', 'shop'].includes(M.kind) ? WV.sheetOf(M, h) : h; }; }
    { const strip0 = strip; strip = () => here() ? WV.strip(strip0()) : strip0(); }
    { const told0 = describe; describe = s => { const out = told0(s); return here() && s ? WV.describe(s, out) : out; }; }
    { const camp0 = campSheet; campSheet = () => WV.camp(camp0()); }
    { const shown0 = showMap; showMap = () => { shown0(); if (mapView && mapView.ink && !mapView.waysInk) { const ink0 = mapView.ink, legend0 = mapView.legendMore, dress0 = mapView.dress; mapView.waysInk = true; mapView.ink = env => { ink0(env); WV.ink(env); }; mapView.legendMore = () => (legend0 ? legend0() : '') + WV.legend(); mapView.dress = (side, s) => { dress0(side, s); if (here()) WV.dress(side, s, !!(mapView && mapView.selected && mapView.selected.id === s.id)); }; mapView.refresh(); } }; }
    const how = (id, m) => { if (R.setManner(S, id, m)) { K.tip.hide(); store.save(S); mapView.refresh(); } };
    { const act0 = act, does = { hunt: a => R.huntDo(S, a), hunter: () => R.huntOpen(S), lead: a => R.leadOpen(S, a), leaddo: a => R.leadDo(S, a) };
      act = d => { const [k, a, b] = String(d).split(':'); if (!S || !S.map) return act0(d); if (k === 'how') return mapFree() ? how(+b, a === R.manner(S, +b) ? 'march' : a) : undefined; if (k === 'offroad') return R.setManner(S, +a, 'off') ? onTravel(R.world(S).sites[+a]) : undefined;
        const f = does[k]; if (!f) return act0(d); K.tip.hide(); if (k === 'hunter') ui.sheet = null; if (!f(a)) return; ui.said = null; if (!S.modal && (S.note || []).some(o => o && o.say)) sayNote(''); heard(); settle(); }; }
    // M takes the next manner that can be taken, for the way that is chosen. Enter leaves the road where that is the only way there. Escape leaves the two sheets
    root.addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !rv.isConnected || fight || !here() || ui.sheet || ui.fault || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return; const done = () => { e.stopImmediatePropagation(); e.preventDefault(); }, X = S.modal;
      if (X) { if (e.key === 'Escape' && !X.near && (X.kind === 'hunt' || X.kind === 'lead')) { done(); act('next'); } return; } const s = mapFree() && mapView && mapView.selected; if (!s) return;
      if (e.key === 'm' || e.key === 'M') { const l = R.manners(S, s.id).filter(x => !x.off), i = l.findIndex(x => x.id === (R.manner(S, s.id) || 'off')); if (l.length > 1) { done(); how(s.id, l[(i + 1) % l.length].id); } } else if (e.key === 'Enter' && !(e.target && e.target.closest && e.target.closest('button'))) { const l = R.manners(S, s.id); if (l.length && l[0].id === 'off' && !l[0].off && !(R.roads && (R.roads(S, s.id) || {}).quick)) { done(); act('offroad:' + s.id); } } }, true);
    render();
  }
  // ==================================================================================================================================================
  // end of THE WAYS
  // ==================================================================================================================================================
  // ==================================================================================================================================================
  // THE REALMS (added block). A land at peace, the empty seat, and what realms do (play/game/realms.js; design/world/living/REALMS.md). What they look like is in ui/realms-view.js.
  // Laid over townSheet(), modal(), strip(), describe(), showMap() and act(), whose own lines stay as they are. A run without a map has none of it.
  // ==================================================================================================================================================
  if (root.RealmsView && root.DeedsView && R.seatView) { const DVW = root.DeedsView.make({ R, S: () => S, esc, plural, sheet, stat, outTiles: o => outTiles(o) }), RL = root.RealmsView.make({ R, S: () => S, esc, plural, sheet, placePic, outTiles: o => outTiles(o), deeds: DVW }), here = () => !!(S && S.map && onMap());
    { const town0 = townSheet; townSheet = M => here() ? RL.town(M, town0(M)) : town0(M); }
    { const modal0 = modal; modal = () => { const M = S && S.modal; if (!M || !here()) return modal0(); if (M.kind === 'seat') return RL.seat(M); if (M.kind === 'post') return RL.post(M); const h = modal0(); return h && (M.peace || M.seat || M.toward) ? RL.band(M, h) : h; }; }
    { const strip0 = strip; strip = () => here() ? RL.strip(strip0()) : strip0(); }
    { const told0 = describe; describe = s => { const out = told0(s); return here() && s ? RL.describe(s, out) : out; }; }
    { const shown0 = showMap; showMap = () => { shown0(); if (mapView && mapView.ink && !mapView.realmsInk) { const ink0 = mapView.ink, legend0 = mapView.legendMore; mapView.realmsInk = true; mapView.ink = env => { ink0(env); RL.ink(env); }; mapView.legendMore = () => (legend0 ? legend0() : '') + RL.legend(); mapView.landMark = id => RL.landMark(id); mapView.refresh(); } }; }
    { const act0 = act, does = { seat: a => R.seatDo(S, a), post: a => R.postDo(S, a), fine: () => R.payFine(S) };
      act = d => { const [k, a] = String(d).split(':'), f = does[k]; if (!f || !S || !S.map) return act0(d); K.tip.hide(); if (!f(a)) return; ui.said = null; if (!S.modal && (S.note || []).length) sayNote(''); heard(); settle(); }; }
    // Escape turns back from wardens. From an empty seat nobody turns away: to leave it is one of the answers
    root.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.repeat || !rv.isConnected || fight || !here() || ui.sheet || ui.fault || !S.modal || S.modal.kind !== 'post') return; e.stopImmediatePropagation(); e.preventDefault(); act('next'); }, true);
    render();
  }
  // ==================================================================================================================================================
  // end of THE REALMS
  // ==================================================================================================================================================
  // THE DEATHS (added block). Rulers and lords who die without you (play/game/deaths.js; design/world/living/DEATHS.md). What they look like is in ui/deaths-view.js.
  // Laid over townSheet(), strip(), describe(), showMap() and act(), after THE REALMS. No sheet of its own, and nothing that opens by itself. A run without a map has none of it.
  // ==================================================================================================================================================
  if (root.DeathsView && root.RealmsView && root.DeedsView && R.rulerNow) { const DVW = root.DeedsView.make({ R, S: () => S, esc, plural, sheet, stat, outTiles: o => outTiles(o) }), RV2 = root.RealmsView.make({ R, S: () => S, esc, plural, sheet, placePic, outTiles: o => outTiles(o), deeds: DVW }), DL = root.DeathsView.make({ R, S: () => S, plural, deeds: DVW, badge: RV2.badge }), here = () => !!(S && S.map && onMap());
    { const town0 = townSheet; townSheet = M => here() ? DL.town(M, town0(M)) : town0(M); }
    { const strip0 = strip; strip = () => here() ? DL.strip(strip0()) : strip0(); }
    { const told0 = describe; describe = s => { const out = told0(s); return here() && s ? DL.describe(s, out) : out; }; }
    { const shown0 = showMap; showMap = () => { shown0(); if (mapView && mapView.ink && !mapView.deathsInk) { const ink0 = mapView.ink, legend0 = mapView.legendMore; mapView.deathsInk = true; mapView.ink = env => { ink0(env); DL.ink(env); }; mapView.legendMore = () => (legend0 ? legend0() : '') + DL.legend(); mapView.refresh(); } }; }
    { const act0 = act; act = d => { if (d !== 'pardon:buy' || !S || !S.map) return act0(d); K.tip.hide(); if (!R.buyPardon(S)) return; ui.said = null; heard(); settle(); }; }
    render();
  }
  // end of THE DEATHS
  // ==================================================================================================================================================
  // ==================================================================================================================================================
  // TRAVEL ORDERS (added block). A place further along the roads: chosen on the map, walked to stop by stop (play/game/orders.js). What they look like is in ui/orders-view.js.
  // Laid over the dress of the panel, the ink of the map, showMap() and act(). Every leg is one onTravel(), so what waits at a stop is laid before the player as ever. A run without a map has none of it.
  // ==================================================================================================================================================
  if (root.OrdersView && R.roads) { const OV = root.OrdersView.make({ R, S: () => S, esc, kindOf: s => { const d = describe(s) || {}; return d.title || d.kind || 'A place'; } }), here = () => !!(S && S.map && onMap()), busyKey = e => e.repeat || e.ctrlKey || e.metaKey || e.altKey || !rv.isConnected || fight || !here() || ui.sheet || ui.fault || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');
    const lay = () => { const m = mapEl.querySelector('.mv-map'); if (!m) return; let d = m.querySelector('.or-hold'); if (!d) { d = doc.createElement('div'); d.className = 'or-hold'; m.appendChild(d); } const h = here() && !S.modal && !S.pending && !S.map.busy ? OV.plate() : ''; if (d.dataset.h !== h) { d.dataset.h = h; d.innerHTML = h; } };
    { const shown0 = showMap; showMap = () => { shown0(); if (mapView && mapView.ink && !mapView.ordersInk) { const ink0 = mapView.ink, dress0 = mapView.dress; mapView.ordersInk = true; mapView.ink = env => { ink0(env); if (here() && !planMode()) OV.ink(env, mapView.selected); }; mapView.dress = (side, s) => { dress0(side, s); if (here()) OV.dress(side, s, !!(mapView.selected && mapView.selected.id === s.id)); }; mapView.onFar = s => { if (mapFree()) act('order:' + s.id); }; mapView.refresh(); } lay(); }; }
    { const act0 = act; act = d => { const [k, a, b] = String(d).split(':'); if (k !== 'order') return act0(d); if (!here() || !mapFree(true)) return; ui.sheet = null; K.tip.hide(); if (a === 'end') { if (R.dropOrder(S)) { store.save(S); mapView.refresh(); lay(); } return; }
        if (a !== 'on' && !R.setOrder(S, +a, b === 'calm')) return; const o = R.order(S); if (o && o.next) onTravel(R.world(S).sites[o.next.site]); }; }
    // a promise in the ledger, where its goal is a place on the map: the way there is one button
    { const item0 = planItem; planItem = (x, mode) => { const h = item0(x, mode), v = x && x.v; if (!h || mode !== 'journal' || x.offer || !here() || v.shown == null || v.shown === S.map.at || ui.giving === v.id || !mapFree(true)) return h; const o = R.order(S), r = R.roads(S, v.shown), w = r && r.quick; if (!w) return h; return h.replace('<div class="pfoot">', () => `<div class="pfoot">${K.btn(`${o && o.to === v.shown ? 'Go on' : 'Go there'} · ${plural(w.days, 'day')}`, { attrs: `data-do="order:${o && o.to === v.shown ? 'on' : v.shown}"` })}`); }; }
    // Space goes on while an order stands, and Enter sets out for a far place that is chosen. On a sheet that has one button and asks nothing, both press it: so a walk is one key after the other,
    // and nothing is walked past. A sheet that has only just come does not hear them yet, so that a key pressed for the last one does not close it unread
    let since = { M: null, t: 0 }; { const plain = render; render = () => { plain(); const M = S && S.modal; if (M !== since.M) since = { M, t: root.performance.now() }; }; }
    root.addEventListener('keydown', e => { if ((e.key !== ' ' && e.key !== 'Enter') || busyKey(e)) return; const done = () => { e.stopImmediatePropagation(); e.preventDefault(); if (doc.activeElement && doc.activeElement !== doc.body) doc.activeElement.blur(); };
      if (S.modal) { const l = [...rv.querySelectorAll('.rv-sheet [data-do]')].filter(b => b.tagName === 'BUTTON' && !b.disabled); if (l.length !== 1 || l[0].dataset.do !== 'next' || S.g) return; done(); if (root.performance.now() - since.t > (opts.fast ? 0 : 350)) act('next'); return; }
      if (!mapFree()) return; if (e.key === ' ') { if (R.order(S)) { done(); act('order:on'); } return; }
      const s = mapView && mapView.selected; if (s && !(e.target && e.target.closest && e.target.closest('button')) && !R.ways(S).some(w => w.site === s.id) && (R.roads(S, s.id) || {}).quick) { done(); act('order:' + s.id); } }, true);
    render();
  }
  // ==================================================================================================================================================
  // end of TRAVEL ORDERS
  // ==================================================================================================================================================
  // ==================================================================================================================================================
  // THE WORK (added block). Followers with work, and work in camp (play/game/work.js; design/world/living/WORK.md). What they look like is in ui/work-view.js.
  // Two sheets that only the player opens (ui.sheet 'send' and 'held'). Laid over strip(), side(), characterSheet(), campSheet(), describe(), showMap() and act(), whose own lines stay as they are.
  // ==================================================================================================================================================
  if (root.WorkView && R.workOffers) { const WK = root.WorkView.make({ R, S: () => S, esc, plural, ui }), here = () => !!(S && S.map && onMap()); workSheets.send = () => WK.send(); workSheets.held = () => WK.held();
    { const strip0 = strip; strip = () => here() ? WK.strip(strip0()) : strip0(); }
    { const side0 = side; side = () => here() ? WK.side(side0()) : side0(); }
    { const sheet0 = characterSheet; characterSheet = still => here() ? WK.character(sheet0(still), still) : sheet0(still); }
    { const camp0 = campSheet; campSheet = () => WK.camp(camp0()); }
    { const told0 = describe; describe = s => { const out = told0(s); return here() && s ? WK.describe(s, out) : out; }; }
    { const shown0 = showMap; showMap = () => { shown0(); if (mapView && mapView.ink && !mapView.workInk) { const ink0 = mapView.ink, legend0 = mapView.legendMore, dress0 = mapView.dress; mapView.workInk = true; mapView.ink = env => { ink0(env); WK.ink(env); }; mapView.legendMore = () => (legend0 ? legend0() : '') + WK.legend(); mapView.dress = (box, s) => { dress0(box, s); if (here()) WK.dress(box, s); }; mapView.refresh(); } }; }
    const openSend = (site, who) => { if (!onMap() || fight || ui.moving || ui.fault || S.modal || R.workWhy(S) || !S.me.followers.length) return false; ui.sendTo = site; if (who) ui.sendWho = who; ui.sheet = 'send'; K.tip.hide(); render(); return true; };
    { const act0 = act; act = d => { const i = String(d).indexOf(':'), k = i < 0 ? String(d) : String(d).slice(0, i), a = i < 0 ? '' : String(d).slice(i + 1); if (!S || !S.map) return act0(d);
        if (k === 'sendto') return openSend(+a); if (k === 'send' && !a) return openSend(null); if (k === 'who') { ui.sendWho = a; K.tip.hide(); return render(); } if (k === 'held') { if (!mapFree()) return; ui.sheet = 'held'; K.tip.hide(); return render(); }
        if (k === 'eve') { const [who, id] = a.split('/'); if (ui.sheet !== 'camp' || !R.campSet(S, who, id)) return; K.tip.hide(); store.save(S); return render(); }
        if (k === 'workmap') { ui.sheet = null; K.tip.hide(); render(); const s = R.world(S).sites[+a]; if (mapView && mapView.look) mapView.look(s.x, s.y); return; }
        if (k !== 'send' && k !== 'call') return act0(d); K.tip.hide(); if (k === 'send' ? !R.sendWork(S, ui.sendWho, a, ui.sendTo) : !R.workAnswer(S, a)) return; ui.sheet = null; ui.said = null; if ((S.note || []).length) sayNote(''); heard(); settle(); }; }
    // F opens the sheet, for the place that is chosen on the map if there is one, and closes it again
    root.addEventListener('keydown', e => { if ((e.key !== 'f' && e.key !== 'F') || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !rv.isConnected || fight || !here() || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
      if (ui.sheet === 'send') { ui.sheet = null; render(); } else { const s = mapFree() && mapView && mapView.selected; if (!mapFree() || !openSend(s && s.id !== S.map.at && R.know(S, s.id) >= 1 ? s.id : null)) return; } e.stopImmediatePropagation(); e.preventDefault(); }, true);
    render();
  }
  // ==================================================================================================================================================
  // end of THE WORK
  // ==================================================================================================================================================
  // ==================================================================================================================================================
  // THE LEDGER (added block). The Journal in the frame of a book with six leaves (play/game/ledger.js; design/world/living/LEDGER.md). What they look like is in ui/ledger-view.js.
  // The first leaf is the Journal as it was: ui.sheet stays 'journal', and the promises, their keys and the way on the map are those above. The other five are ui.sheet 'ledger'.
  // Laid over planList(), planItem(), layPlan(), dropMap(), strip(), side(), over(), render() and act(), whose own lines stay as they are. A run without a map has none of it.
  // ==================================================================================================================================================
  if (root.LedgerView && R.ledger && root.MapView) { const LG = root.LedgerView.make({ R, S: () => S, ui, rv, esc, plural, favourVal, placePic }), here = () => LG.here() && !!R.world(S), fitted = () => K.fit(el, DESIGN);
    { const list0 = planList; planList = (mode, P) => { const h = list0(mode, P); return mode === 'journal' && here() ? LG.list(h, P) : h; }; }
    { const item0 = planItem; planItem = (x, mode) => item0(x, mode).replace('You can give it up in the journal, on the road.', 'You can give it up in the ledger, on the road.'); }
    // the live map stands in the frame of the book, between the two panels, and shows at once where you are and what is chosen
    { const lay0 = layPlan, drop0 = dropMap; dropMap = () => { drop0(); mapEl.classList.remove('mv-booked'); mapEl.style.top = mapEl.style.bottom = ''; };
      layPlan = (mode, z) => { if (mode !== 'journal' || !here() || !mapView) { if (mapEl.style.top) { mapEl.classList.remove('mv-booked'); mapEl.style.top = mapEl.style.bottom = ''; } return lay0(mode, z); } const f = fitted(), B = LG.box(f, planRows(mode)); if (planKept && planKept.key === B.key) return;
        const was = planKept, before = was ? was.before : { x: mapView.centre.x, y: mapView.centre.y, level: mapView.level }, W = R.world(S), pts = [S.map.at, ...B.sites].map(i => W.sites[i]), xs = pts.map(p => p.x), ys = pts.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        mapEl.classList.add('planned', 'mv-booked'); for (const [k, v] of [['left', B.l], ['right', B.r], ['top', B.t], ['bottom', B.b]]) mapEl.style[k] = v * f.z + 'px'; mapView.fit(); planKept = { key: B.key, before }; const m = mapEl.querySelector('.mv-map'), Z = mapView.levels; let lv = 0;
        while (lv < Z.length - 1 && ((x1 - x0) * Z[lv] > m.clientWidth - 190 * f.z || (y1 - y0) * Z[lv] > m.clientHeight - 170 * f.z)) lv++; mapView.look((x0 + x1) / 2, (y0 + y1) / 2, lv); }; }
    { const named = h => h.replace(/(data-do="journal"[^>]*>)Journal/, '$1Ledger'), strip0 = strip, side0 = side, over0 = over; strip = () => named(strip0()); side = () => named(side0()); over = () => here() ? LG.over(over0()) : over0(); }
    { const plain = render; render = () => { if (fight) return plain(); const leaf = here() && ui.sheet === 'ledger' && !ui.fault, first = here() && planMode() === 'journal', was = rv.dataset.leaf || '', now = leaf ? LG.leafNow() : first ? 'tidings' : ''; if (leaf || first) LG.keep(); rv.dataset.leaf = now; rv.classList.toggle('ledgered', !!now);
        if (leaf) { K.scaled(rv, fitted()); if (S.over) plain(); else rv.className = 'rv onmap ledgered'; const h = LG.html(); if (S.over) { rv.insertAdjacentHTML('beforeend', h); rv.classList.add('ledgered'); } else rv.innerHTML = h; K.paint(rv); LG.after(was !== now); return; }
        plain(); if (first) { const l = rv.querySelector('.rv-plan.list'), i = rv.querySelector('.rv-plan.item'); if (l) { const P = planRows('journal'), a = l.outerHTML, b = i ? i.outerHTML : ''; l.remove(); if (i) i.remove(); rv.insertAdjacentHTML('afterbegin', LG.tidings(P, a, b)); rv.classList.add('ledgered'); K.paint(rv); LG.after(was !== now); } } }; }
    { const act0 = act; act = d => { if (!here() || fight || ui.moving || ui.fault) return act0(d); const r = LG.act(d === 'journal' && S.over ? 'ledger:chronicle' : d); if (!r) return act0(d); K.tip.hide(); if (r === 'map') { const id = +String(d).split(':')[1], s = R.world(S).sites[id]; ui.sheet = null; render(); if (mapView && s) mapView.look(s.x, s.y, Math.min(1, mapView.levels.length - 1)); return; } render(); }; }
    // a key is heard here before the page hears it: the leaves are turned, and the lists gone through, on every leaf
    root.addEventListener('keydown', e => { if (!rv.isConnected || fight || !here() || ui.fault || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return; const d = LG.key(e); if (!d) return; e.stopImmediatePropagation(); e.preventDefault(); if (d !== 'none') act(d); }, true);
    if (root.requestIdleCallback) root.requestIdleCallback(LG.load); else setTimeout(LG.load, 400);
    render();
  }
  // ==================================================================================================================================================
  // end of THE LEDGER
  // ==================================================================================================================================================
  // ==================================================================================================================================================
  // THE PLACE (added block). A town, a service, a market and a meeting in a town: the list on the left, and what is open beside it (ui/place-view.js, ui/signs.js).
  // Laid over modal() and act() after every view that adds something to a town, so that it finds what they added. A run without a map has none of it.
  // ==================================================================================================================================================
  if (root.PlaceView && root.Signs) { const laid = modal, act0 = act, here = () => !!(S && S.map && onMap()), as = x => x ? x.pic && K.final('figure/' + x.pic) ? x.pic : x.stand : null;
    const PV = root.PlaceView.make({ R, S: () => S, esc, ui, sheet, placePlate, placePic, site: siteNow, render: () => render(), act: d => d === 'settle' ? settle() : act(d), back: () => { R.next(S); heard(); },
      laid: T => { const M = S.modal; S.modal = T; try { return laid(); } finally { S.modal = M; } }, portrait: (x, w, h) => { const id = as(x); return id && A('figure', id) ? person(id, w, h) : ''; } });
    modal = () => { const h = laid(), M = S && S.modal; return h && M && here() ? PV.lay(M, h) : h; };
    act = d => { if (String(d).indexOf('place:') !== 0) return act0(d); K.tip.hide(); if (here()) PV.act(d); };
    { const plain = render; render = () => { PV.keep(rv); plain(); PV.drawn(rv); }; rv.addEventListener('scroll', () => PV.more(rv), true); }
    render();
  }
  // end of THE PLACE
  // ==== EXPANSION 3V begin: one quiet line outside of fights (../voice-road.js chooses it), beside your character's picture: in the panel at the right of a sheet, or under the strip of the map ====
  // It takes the place of the word "Schools" and never lies over a picture or a number. The switch for voice lines in the menu covers it.
  if (root.VoiceRoad) { const VR = root.VoiceRoad.make({ Run: R, Fight: X, Land: root.Land, data: D }), on = () => { const v = voices(); return !v || v.on; }; let last = null;
    // A line that has a recording (ui/voices.js) is spoken when it appears, and stands until it has been said, also when the run has moved on. One that waits for its turn shows when its turn comes.
    const GV = root.GameVoice, by = n => n.who === 'me' ? 'hero/' + S.me.hero : 'follower/' + n.who, heard = n => GV && n ? GV.state(by(n), n.text) : ''; let shown = null, said = null, run = null, wait = 0; const loaded = () => { if (S && S !== run) { run = S; const n = VR.now(S); said = n ? n.text : null; } };   // a line that stood in a run when it was loaded is read, and not spoken again
    const current = () => { let n = S && !S.over && on() ? VR.now(S) : null; if (!GV) return n; if (S && S.fight && !S.fight.done) return shown = null; if (n && said !== n.text) { said = n.text; GV.say(by(n), n.text); } if (S && !S.over && on() && shown && (!n || n.text !== shown.text) && heard(shown) === 'spoken' && (!n || heard(n) === 'waits')) { clearTimeout(wait); wait = setTimeout(again, 200); return shown; } return shown = n; };
    const again = () => { const was = shown, n = current(); if (n && was && n.text === was.text) return; if (rv.querySelector('.rv-line.fol') || (n && n.who !== 'me')) return render(); for (const p of rv.querySelectorAll('.rv-line')) { const h = line(); if (h) p.outerHTML = h; else p.remove(); } };
    // A follower speaks beside their own picture (the user, 1 January), never in your character's place. Beside a sheet it is a speech bubble to the left of the panel: its tip points at their tile, which is lit, and it goes
    // after VoiceRoad.STAND (not while the pointer is on it or on the tile, nor while it is still being spoken). On the map, where no follower is shown, their picture stands before the line.
    let heldBy = null, gone = 0; const fol = n => n && n.who !== 'me' && D.followers[n.who];
    const clear = () => { const p = rv.querySelector('.rv-bub'), n = shown; if (!p || !heldBy) return; if (p.matches(':hover') || (rv.querySelector('.rv-side .fslot.speaks') || p).matches(':hover') || (n && heard(n) === 'spoken')) { gone = setTimeout(clear, 400); return; } heldBy.over = true; p.remove(); for (const t of rv.querySelectorAll('.fslot.speaks')) t.classList.remove('speaks'); };
    const beside = (h, n) => { if (!heldBy || heldBy.text !== n.text || heldBy.S !== S) { clearTimeout(gone); heldBy = { text: n.text, S }; gone = setTimeout(clear, root.VoiceRoad.STAND); } if (heldBy.over) return h; const i = S.me.followers.indexOf(n.who), at = h.indexOf('<div class="fols'); let k = -1;
      return (i < 0 || at < 0 ? h : h.slice(0, at) + h.slice(at).replace(/<span class="fslot full/g, x => ++k === i ? x + ' speaks' : x)) + line(true, i < 0).replace('class="rv-line', 'class="rv-bub rv-line'); };
    // where the bubble stands: its tip at the height of the tile, and its body where it lies over the fewest buttons
    const place = () => { const b = rv.querySelector('.rv-bub'), a = rv.querySelector('.rv-side'); if (!b || !a) return; const t = a.querySelector('.fslot.speaks') || a.querySelector('.fols') || a, R0 = rv.getBoundingClientRect(), z = R0.width / rv.offsetWidth || 1, q = e => { const r = e.getBoundingClientRect(); return { l: (r.left - R0.left) / z, t: (r.top - R0.top) / z, r: (r.right - R0.left) / z, b: (r.bottom - R0.top) / z }; };
      const A = q(a), T = q(t), y = Math.min((T.t + T.b) / 2, A.b - 30), w = b.offsetWidth, H = b.offsetHeight, left = A.l - 15 - w, tops = [y - H / 2, y - H + 20, y - 20].map(x => Math.round(Math.max(8, Math.min(x, rv.offsetHeight - H - 8)))), over = [...rv.querySelectorAll('.rv-main button, .rv-main .btn, .rv-main [data-do]')].map(q);
      const cost = x => over.reduce((n, o) => n + Math.max(0, Math.min(o.r, left + w) - Math.max(o.l, left)) * Math.max(0, Math.min(o.b, x + H) - Math.max(o.t, x)), 0), top = tops.reduce((m, x) => cost(x) < cost(m) ? x : m); b.style.left = Math.round(left) + 'px'; b.style.top = top + 'px'; b.style.setProperty('--tip', Math.round(Math.max(14, Math.min(H - 14, y - top))) + 'px'); };
    { const fit0 = sideFit; sideFit = el => { const x = fit0(el); if (el === rv) place(); return x; }; }
    const line = (named, face) => { const n = current(); if (!n) return ''; const sound = /^\*.*\*$/.test(n.text), F = fol(n), fresh = last !== n.text; last = n.text;
      return `<p class="rv-line${F ? ' fol' : ''}${sound ? ' snd' : ''}${fresh ? ' new' : ''}">${F && face ? K.tile('follower', n.who, { size: 34 }) : ''}${F && named ? `<b>${esc(F.name.replace(/^The /, ''))}</b>` : ''}${esc(sound ? n.text.slice(1, -1) : `“${n.text}”`)}</p>`; };
    { const settle0 = settle; settle = () => { if (S && !S.over && !(S.fight && !S.fight.done)) { try { loaded(); VR.look(S, !!ui.od); } catch (e) { if (root.console) root.console.warn(e); } } settle0(); }; }
    { const side0 = side; side = () => { const h = side0(), n = current(); if (fol(n)) return beside(h, n); const l = line(); return l ? h.replace(/<div class="meinfo">([\s\S]*?)<div class="t-label">Schools<\/div>/, (all, name) => `<div class="meinfo says">${name}${l}`) : h; }; }
    { const strip0 = strip; strip = () => { const h = strip0(), l = line(true, true); return l ? h.replace('<div class="rv-strip">', () => `<div class="rv-strip">${l}`) : h; }; }
    { const visit = Math.floor(Math.random() * 720), choice0 = choice; choice = () => { const h = choice0(), V = (X.VOICES.more || {}).heroes || {}, P = (V[ui.hero] || {}).pick || [], l = on() && P.length ? P[visit % P.length] : null; if (l && GV) GV.say('hero/' + ui.hero, l, 'at once'); return l ? h.replace(/(<p class="hline">[^<]*)(<\/p>)/, (all, a, z) => `${a}<span class="hsay">${/^\*.*\*$/.test(l) ? esc(l.slice(1, -1)) : `“${esc(l)}”`}</span>${z}`) : h; }; }
    render();
  }
  // ==== EXPANSION 3V end ====
  // ==== THE ORDEAL begin (ui/ordeal-view.js): the plate under your character on the map, the panel at the right, and the flags. Laid over strip(), marks(), act(), settle(), and the panel's own aside() ====
  if (root.OrdealView && R.ordealNow) { const OV = root.OrdealView.make({ R, S: () => S, K, esc, ui, sheet, evArt, told, pickRow }), here = () => !!(S && S.map && onMap());
    aside = Object.assign(() => here() ? OV.panel() : '', { large: OV.large });
    { const settle0 = settle; settle = () => { if (S && S.map && !S.over && !(S.fight && !S.fight.done)) { if (!S.map.ordeal && R.ordealOn && !S.gauntlet) R.ordealOn(S, { recent: root.OrdealView.recent(), late: true }); if (S.modal || S.pending) { OV.read(); ui.od = null; } else OV.look(); if (R.ordealIds) root.OrdealView.keep(S.seed, R.ordealIds(S)); } settle0(); }; }
    { const strip0 = strip; strip = () => { const h = strip0(), p = here() && !ui.moving ? OV.plate() : ''; return p ? h.replace('<div class="rv-strip">', () => `<div class="rv-strip">${p}`) : h; }; }
    { const marks0 = marks; marks = () => { const l = marks0(); return here() && !planMode() ? OV.marks(l) : l; }; }
    // a decision cannot be put off once you are there, so the map tells of it before you go
    { const told0 = describe; describe = s => { const out = told0(s); if (here() && s && s.id !== S.map.at && R.ordealAsks && R.ordealAsks(S).includes(s.id)) (out.rows = out.rows || []).unshift(['Your Ordeal', `<span class="term"${K.tip({ h: 'Your Ordeal', t: ['A decision waits for you here. Once you have arrived, you have to choose before you can travel on or camp.'] })}>A decision waits here</span>`]); return out; }; }
    { const sig0 = sigOf; sigOf = () => sig0() + '|' + OV.sig(); }
    { const act0 = act; act = d => { if (String(d).indexOf('ordeal:') !== 0) return act0(d); K.tip.hide(); if (!here()) return; const did = OV.act(String(d).slice(7)); if (!did) return; if (did === 'draw') return ui.od ? render() : settle(); ui.said = null; if (!S.modal && (S.note || []).length) sayNote(''); heard(); settle(); }; }
    doc.addEventListener('keydown', e => { if (e.key !== 'Escape' || !ui.od || ui.sheet || fight || !here()) return; act('ordeal:close'); });
    render(); }
  // ==== THE ORDEAL end ====
  // ==================================================================================================================================================
  return { get state() { return S; }, set state(s) { if (root.Lines) root.Lines.run(s ? s.seed : null); S = tidy(s); settle(); }, get fight() { return fight; }, get map() { return mapView; }, render, act, closeFight, open, character, journal };
}

root.RunView = { start };
})(typeof self !== 'undefined' ? self : this);
