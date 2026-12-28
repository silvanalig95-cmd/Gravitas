// The page only shows the state and passes clicks to the rules in world.js and fight.js. It holds no rules of its own.
// Three habits run through it: every standard value has its symbol beside it; an explanation opens only from a name, a value, or an underlined term;
// and the screen shows one decision at a time: three things the place offers, or a road.
'use strict';
const W = World, F = Fight, app = document.getElementById('app'), tipBox = document.getElementById('tips'), KEY = 'gravitas-road-1';
let S = null, hint = '', piles = false, seen = new Set(), shown = '', TIPS = {}, tipN = 0;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const fnv = (v, ...a) => typeof v === 'function' ? v(...a) : v;
const sg = n => (n > 0 ? '+' : '−') + Math.abs(n);
const ic = (name, cls) => `<svg class="ic k-${name} ${cls || ''}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const T = (key, html) => `<span class="term" data-tip="t:${key}">${html}</span>`;
const tip = html => { const id = 'x' + tipN++; TIPS[id] = html; return `data-tip="${id}"`; };
const head = right => `<div class="head"><h1>GRAVITAS</h1><span class="sub">The long road · third draft of the turn</span><span class="right">${right || ''}</span></div>`;
const SLOT_IC = { hand: 'hand', off: 'guard', body: 'armor', feet: 'feet', charm: 'charm', pack: 'pack' };
const TIER = ['Common', 'Uncommon', 'Rare'];
// symbol, label, and the word on the button, for each kind of thing a place offers
const KIND = { fight: ['fight', 'A fight', 'Fight'], venture: ['venture', 'A venture', 'Go in'], meet: ['rumor', 'An encounter', 'Hear it out'], shop: ['shop', 'Trade', 'See the goods'], train: ['deed', 'Training', 'Train'], rest: ['rest', 'Rest', 'Rest'], work: ['deed', 'Work', 'Do it'] };

// ---- the glossary: every term the game uses, explained once. A term inside an explanation can be hovered in its turn.
const attrLine = (k, fight, haz, more) => () => { const v = S ? S.me.attr[k] : null, b = v == null ? 0 : Math.floor(v / 2);
  return `<p>${fight}</p>${v == null ? '' : `<p>Yours is <b>${v}</b>: ${b ? `<b>+${b}</b> now` : 'no bonus yet'}. The next point of bonus comes at ${(b + 1) * 2}.</p>`}<p>In a ${T('venture', 'venture')}: at 3 you ${T('ward', 'shrug off')} one <b>${haz}</b>, and at 5, two.</p>${more || ''}<p class="foot">Some choices are only open to those with enough of it.</p>`; };
const TERMS = {
  turn: { name: 'The turn', icon: 'week', text: () => `<p>A turn is one choice: one of the three things the place offers, or a road to the next place. There is no calendar.</p><p>The land grows harder with the turns you have lived and the roads behind you${S ? `: enemies are now at strength <b>${W.level(S)}</b>` : ''}. Whoever ${T('pursuer', 'follows you')} keeps walking.</p>` },
  coin: { name: 'Coin', icon: 'coin', text: () => `<p>Money. It buys ${T('gear', 'gear')}, lessons, beds, and hired men. Nothing else you can win is as easy to lose.</p>` },
  body: { name: 'Body', icon: 'body', text: () => `<p>Your health, in a fight and out of it. At 0 you are dead, and the life is over.</p><p>Rest, food, and ${T('salve', 'salve')} mend it. In a fight, losing ${F.WOUND_AT} or more in one round also leaves a ${T('wound', 'Wound')}.</p>` },
  max: { name: 'Greatest Body', icon: 'max', text: () => `<p>The most ${T('body', 'Body')} you can have. Hard living raises it.</p>` },
  nerve: { name: 'Nerve', icon: 'nerve', text: () => `<p>Composure, spent a point at a time.</p><p>In a ${T('venture', 'venture')}: once, let a hazard pass that would have ended it; or slip past a guardian.</p><p>In a fight: throw your hand away and draw as many again.</p><p>${T('will', 'Will')} sets how much you can hold${S ? ` (${W.nerveMax(S)} now)` : ''}. Vigils, blessings, and a broken enemy give it back.</p>` },
  name: { name: 'Name', icon: 'name', text: () => `<p>What is said of you. It is the measure of the life when it ends, and it opens a few doors before that.</p><p>Fulfilling an ${T('ambition', 'ambition')} and killing what ${T('pursuer', 'follows you')} raise it most.</p>` },
  salve: { name: 'Salve', icon: 'salve', text: () => `<p>A pot mends ${W.SALVE} ${T('body', 'Body')}, at any time outside a fight. Using it does not take your ${T('turn', 'turn')}.</p>` },
  wound: { name: 'Wound', icon: 'wound', kind: 'Burden', text: () => `<p>A dead card in your fight deck: it takes a place in your hand and does nothing.</p><p>You get one by losing ${F.WOUND_AT} or more ${T('body', 'Body')} in a single round, or from a snare. Leeches, infirmaries, and some beds mend them.</p>` },
  might: { name: 'Might', icon: 'might', kind: 'Attribute', text: attrLine('might', 'Strength and weight. Every 2 points add <b>1 to what your attack cards deal</b>.', 'Rockfall') },
  finesse: { name: 'Finesse', icon: 'finesse', kind: 'Attribute', text: attrLine('finesse', 'Speed and a light hand. Every 2 points add <b>1 to what your guard cards block</b>.', 'Snare') },
  wits: { name: 'Wits', icon: 'wits', kind: 'Attribute', text: attrLine('wits', `Learning and a sharp eye. Every 2 points add <b>1 to your curses</b>: more ${T('hex', 'Hex')}, and a deeper weakening.`, 'False Trail', `<p>Every 2 points also let you ${T('peek', 'look ahead')} once more in a venture.</p>`) },
  will: { name: 'Will', icon: 'will', kind: 'Attribute', text: attrLine('will', `Stubbornness. Every 2 points let you hold <b>1 more ${T('nerve', 'Nerve')}</b>, beyond the 2 everyone has.`, 'Dread') },
  presence: { name: 'Presence', icon: 'presence', kind: 'Attribute', text: attrLine('presence', `How a room turns when you enter it. Every 2 points add <b>1 to your ${T('follower', 'followers')}’ cards</b>, and let <b>one more follow you</b>.`, 'Watch') },
  gear: { name: 'Gear', icon: 'hand', text: () => `<p>Six places to carry something: hand, off hand, body, feet, charm, and pack. One thing in each, and each does one clear thing.</p><p>A new piece replaces the old one, which is sold for a third of its price.</p><p>${T('rarity', 'Rarity')} shows in the colour.</p>` },
  rarity: { name: 'Rarity', icon: 'card', text: () => `<p><span class="t0">Common</span>, <span class="t1">Uncommon</span>, <span class="t2">Rare</span>. Cards and gear share the colours. The rarer, the stronger, and the harder to come by.</p>` },
  follower: { name: 'Followers', icon: 'companion', text: () => `<p>Those who travel with you. Each is a card in your fight deck, made stronger by ${T('presence', 'Presence')}, and each helps in ${T('venture', 'ventures')} in its own way.</p><p>You can keep 1, and one more for every 2 Presence${S ? ` (${W.compMax(S)} now)` : ''}.</p>` },
  trait: { name: 'Traits', icon: 'trait', text: () => `<p>What you are, beyond the numbers. A trait opens something, and most of them close something too. You begin with one and gather others by what you do.</p>` },
  venture: { name: 'Venture', icon: 'venture', text: () => `<p>A place you go into: a barrow, a deep wood, a crypt, a table. It is a small deck of <b>finds</b> and <b>${T('hazard', 'hazards')}</b>. You are told what is in it, but not the order.</p><p>Turn one card at a time. Finds pile up in your hands. <b>Leave whenever you like</b> and keep them all.</p><p>If a hazard ends the venture, you lose everything you were carrying, and it hurts.</p>` },
  hazard: { name: 'Hazard', icon: 'venture', text: () => `<p>A bad card in a ${T('venture', 'venture')}. The <b>first</b> of a kind only warns you. The <b>second</b> of that kind ends the venture.</p><p>Each kind answers to one attribute: with enough of it you ${T('ward', 'shrug off')} a card. Gear, ${T('follower', 'followers')}, and ${T('trait', 'traits')} shrug off more.</p><p>When the end comes, 1 ${T('nerve', 'Nerve')} lets that card pass instead, <b>once in each venture</b>.</p><p>A <b>guardian</b> gives no warning: fight it, or slip past for 1 Nerve.</p>` },
  ward: { name: 'Shrugging off', icon: 'ward', text: () => `<p>A ${T('hazard', 'hazard')} you shrug off does nothing at all: no warning, no harm.</p><p>An attribute of 3 shrugs off one card of its kind in every venture, and 5 shrugs off two. Some gear, followers, and traits add one each.</p>` },
  peek: { name: 'Looking ahead', icon: 'wits', text: () => `<p>In a ${T('venture', 'venture')}, you may look at the next card before deciding to turn it or leave. Every 2 ${T('wits', 'Wits')} give one look in each venture, and a lantern, the Foundling, or the Sight give one more.</p>` },
  pursuer: { name: 'What follows you', icon: 'skull', text: () => { const H = S && W.hunterView(S); return `<p>Someone is on your road. It starts ${W.LEAD} roads behind and gains one road on two turns of every three.</p><p>Travelling <b>onward</b> keeps the distance. Staying to rest, train, or dig lets it close. Going <b>back</b> walks towards it.</p><p>When it reaches you, you fight. Kill it for ${T('name', 'Name')}, coin, and a Rare card. After some turns a stronger one takes up the road.</p>${H && !H.away ? `<p><b>${esc(H.name)}</b>: ${ic('body')} Body ${H.body}. ${esc(F.FOES[H.id].habit)}</p>` : ''}`; } },
  ambition: { name: 'Ambition', icon: 'amb', text: () => `<p>What you have chosen to want: a chain of steps across the land.</p><p>A step shows itself as one of your three choices, marked in gold, whenever you stand in the right kind of place. Finish the chain for ${T('name', 'Name')} and a lasting gain, and choose again.</p>` },
  find: { name: 'Find', icon: 'find', text: () => `<p>A good card in a ${T('venture', 'venture')}: coin, gear, salve, a lesson, a name. Finds pile up in your hands as you turn them, and are yours only once you leave.</p>` },
  foul: { name: 'Foul choices', icon: 'trait', text: () => `<p>Theft, false judgement, robbing the dead and the helpless. Usually the easy coin. The Oathbound will not take them.</p>` },
  effort: { name: 'Effort', icon: 'effort', text: () => `<p>What you spend to play cards in a fight: ${F.EFFORT} each round. Unspent Effort is lost.</p>` },
  guard: { name: 'Guard', icon: 'guard', text: () => `<p>Guard absorbs an attack before your ${T('body', 'Body')} does. It is gone when the round ends, unless a card keeps it.</p>` },
  hex: { name: 'Hex', icon: 'hex', text: () => `<p>A curse that stays. At the end of every round the enemy loses Body equal to its Hex. It never fades.</p>` },
  weak: { name: 'Weakened', icon: 'hex', text: () => `<p>A weakened enemy’s attacks are lowered, for as many rounds as the number shows.</p>` },
  card: { name: 'Your fight deck', icon: 'card', text: () => `<p>What you can do in a fight. It grows with what you learn and find, and is fouled by ${T('wound', 'Wounds')}.</p><p>Your attributes and ${T('gear', 'gear')} make its cards stronger. A smaller deck brings your best cards round more often.</p>` },
};

// ---- values with their symbols
const val = (k, text, cls) => `<span class="v ${cls || ''}" data-tip="t:${k}">${ic(k)} ${text}</span>`;
const coin = n => val('coin', n);
function itemTip(id) { const I = W.ITEMS[id], cur = S && S.me.gear[I.slot];
  return tip(`<h4 class="t${I.tier}">${ic(SLOT_IC[I.slot], 't' + I.tier)}${esc(I.name)}</h4><span class="k">${W.SLOTS[I.slot]} · <span class="t${I.tier}">${TIER[I.tier]}</span></span><p><b>${esc(I.text)}</b></p>${cur && cur !== id ? `<p>Replaces your ${esc(W.ITEMS[cur].name)}.</p>` : ''}<p class="foot">${T('gear', 'One thing in each place.')}</p>`); }
const itemName = id => `<span class="v t${W.ITEMS[id].tier}" ${itemTip(id)}>${ic(SLOT_IC[W.ITEMS[id].slot], 't' + W.ITEMS[id].tier)} ${esc(W.ITEMS[id].name)}</span>`;
function cardTip(id) { const K = F.CARDS[id]; return tip(`<h4 class="t${Math.min(K.tier, 3)}">${esc(K.name)}</h4><span class="k">${K.type === 'burden' ? 'Burden' : `${K.type} · ${F.TIERS[K.tier]} · ${K.cost} Effort`}</span><p><b>${esc(F.text(id, S && S.me))}</b></p>`); }
const traitTip = id => tip(`<h4>${ic('trait')}${esc(W.TRAITS[id].name)}</h4><span class="k">Trait</span><p><b>${esc(W.TRAITS[id].text)}</b></p>`);
const compTip = id => tip(`<h4>${ic('companion')}${esc(W.COMPS[id].name)}</h4><span class="k">Follower</span><p><b>${esc(W.COMPS[id].text)}</b></p><p>In a fight: ${esc(F.text(W.COMPS[id].card, S && S.me))}</p>`);
function foeTip(id, lvl) { const K = F.FOES[id]; return tip(`<h4>${ic('fight')}${esc(K.name)}</h4><span class="k">${ic('body')} Body ${K.body(lvl || 0)}</span><p><i>${esc(K.line)}</i></p><p>${esc(K.habit)}</p><p class="foot">${K.yieldOk ? esc(K.yieldText) + ' if you yield.' : 'It takes no surrender: ' + esc(K.yieldText)}</p>`); }
function hazTip(k, name, wards) { const H = W.HAZ[k];
  return tip(H.fight ? `<h4>${ic('fight')}${esc(name)}</h4><span class="k">Guardian</span><p>${esc(H.text)}</p><p>Win, and you keep what you carry and go on. Slipping past costs 1 ${T('nerve', 'Nerve')}.</p>`
    : `<h4>${ic(H.attr)}${esc(name)}</h4><span class="k">${T('hazard', 'Hazard')} · answers to ${T(H.attr, W.ATTRS[H.attr])}</span><p>${esc(H.text)}</p><p>The first warns. The second ends the venture: you lose what you carry, and ${fx(H.bust)}.</p>${wards != null ? `<p>${wards ? `You ${T('ward', 'shrug off')} <b>${wards}</b>.` : 'You shrug off none.'}</p>` : ''}`); }
const POOL = { spoils: 'a card to choose', train: 'a card to choose, likely Uncommon', fine: 'a card to choose, Uncommon or Rare', rare: 'a Rare card to choose', curses: 'a curse to choose' };
// one thing that happened or may happen, with its symbol
function fxOne(it) { if (it.say != null) return `<span>${esc(it.say)}</span>`; const n = it.n, c = n > 0 ? 'up' : 'dn';
  switch (it.k) {
    case 'coin': case 'body': case 'nerve': case 'name': return val(it.k, `${sg(n)} ${{ coin: 'coin', body: 'Body', nerve: 'Nerve', name: 'Name' }[it.k]}`, c);
    case 'max': return val('max', `${sg(n)} greatest Body`, c);
    case 'nmax': return val('nerve', `${sg(n)} Nerve you can hold`, c);
    case 'attr': return val(it.id, `${sg(n)} ${W.ATTRS[it.id]}`, c);
    case 'mend': return val('wound', n > 1 ? 'every Wound mended' : 'a Wound mended', 'up');
    case 'wound': return val('wound', 'a Wound', 'dn');
    case 'item': return itemName(it.id);
    case 'gear': return `<span class="v t${it.tier}" data-tip="t:gear">${ic(it.slot ? SLOT_IC[it.slot] : 'hand', 't' + it.tier)} ${it.tier === 1 ? 'an' : 'a'} ${TIER[it.tier]} ${it.slot ? `piece for the ${W.SLOTS[it.slot].toLowerCase()}` : 'piece of gear'}</span>`;
    case 'salve': return val('salve', n === 1 ? 'a pot of salve' : n > 0 ? `${n} pots of salve` : 'a pot of salve spent', n > 0 ? '' : 'dn');
    case 'comp': return `<span class="v up" ${compTip(it.id)}>${ic('companion')} ${esc(W.COMPS[it.id].name)} joins you</span>`;
    case 'trait': return `<span class="v gold" ${traitTip(it.id)}>${ic('trait')} ${esc(W.TRAITS[it.id].name)}</span>`;
    case 'card': return `<span class="v t${F.CARDS[it.id].tier}" ${cardTip(it.id)}>${ic('card')} ${esc(F.CARDS[it.id].name)}</span>`;
    case 'cards': return val('card', POOL[it.pool] || POOL.spoils);
    case 'shed': return val('card', 'lay one card down for good');
    case 'reveal': return `<span class="v">${ic('road')} you learn what lies two roads on</span>`;
    case 'chase': return `<span class="v ${n > 0 ? 'dn' : 'up'}" data-tip="t:pursuer">${ic('skull')} what follows you ${n > 0 ? 'gains' : 'loses'} ${plural(Math.abs(n), 'road')}</span>`;
    case 'toss': return `<span>an even chance: ${fx(it.win)}, or ${fx(it.lose)}</span>`;
    case 'fight': return `<span><span class="v dn">${ic('fight')} a fight: <span class="more" ${foeTip(it.foe, fnv(it.lvl, S))}>${esc(F.FOES[it.foe].name)}</span></span>${it.win && it.win.length ? ` for ${fx(it.win)}` : ''}</span>`;
    case 'step': return `<span class="v gold">${ic('amb')} ${esc(it.text)}</span>`; }
  return ''; }
const fx = (items, none) => items && items.length ? `<span class="fx">${items.map(fxOne).join('')}</span>` : none == null ? 'nothing' : none;
// what happened, told: the sentences first, then the values
function told(items) { const says = items.filter(i => i.say != null).map(i => esc(i.say)).join(' '), vals = items.filter(i => i.say == null); return says + (says && vals.length ? ' ' : '') + (vals.length ? fx(vals) : ''); }
const TYPE = { attack: 'Attack', guard: 'Guard', trick: 'Trick', curse: 'Curse', companion: 'Companion', burden: 'Burden' };
const GLYPH = { attack: 'hand', guard: 'guard', trick: 'effort', curse: 'hex', companion: 'companion', burden: 'debt' };
function cardHtml(id, o = {}) { const K = F.CARDS[id], tag = o.tag || 'div';
  return `<${tag} class="card t${K.tier} ${K.type} ${o.cls || ''}" ${o.attr || ''}><span class="ct"><span class="cost ${K.cost == null ? 'none' : ''}"><b>${K.cost == null ? '×' : K.cost}</b></span><svg class="gl" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${GLYPH[K.type]}"/></svg></span>
    <span class="nm">${K.name}</span><span class="ty">${K.type === 'burden' ? 'Burden' : `<span>${TYPE[K.type]}</span><i>${F.TIERS[K.tier]}</i>`}</span><span class="tx">${esc(F.text(id, S && S.me))}</span></${tag}>`; }
function names(list, sorted) { const n = {}; for (const id of list) n[id] = (n[id] || 0) + 1; const ids = Object.keys(n); if (sorted) ids.sort((a, b) => F.CARDS[a].name.localeCompare(F.CARDS[b].name));
  return ids.map(id => `<span class="cn t${F.CARDS[id].tier}" ${cardTip(id)}>${F.CARDS[id].name}${n[id] > 1 ? ' ×' + n[id] : ''}</span>`).join(', ') || 'none'; }

function save() { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) {} }
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 1 && s.me && s.map && W.HEROES[s.me.id] ? s : null; } catch (e) { return null; } }

// ---- choosing who you are
function setup() { return head() + `
  <ol class="rules">
    <li><b>A turn is one choice.</b> The place you stand in offers three things. Take one, or take a road to the next place. See ${T('turn', 'the turn')}.</li>
    <li><b>Your character is the game.</b> Five attributes, six pieces of ${T('gear', 'gear')}, ${T('follower', 'followers')}, ${T('trait', 'traits')}, and a ${T('card', 'fight deck')}. Every choice feeds one of them or leans on one.</li>
    <li><b>A ${T('venture', 'venture')} is a deck you turn one card at a time.</b> You may leave whenever you like and keep what you carry. Stay one card too long and you lose it.</li>
    <li><b>You want something, and something wants you.</b> You choose an ${T('ambition', 'ambition')} to chase across the land, and a ${T('pursuer', 'pursuer')} walks the road behind you.</li>
    <li><b>Nothing ends the life but death.</b> The land is made as you walk it, and it grows harder the longer you last. Hover over a name, a value, or anything <span class="term">underlined</span> to have it explained.</li>
  </ol>
  <div class="lab" style="margin-bottom:8px">Who are you</div>
  <div class="heroes">${Object.entries(W.HEROES).map(([id, H]) => `<button class="hero" data-hero="${id}">
    <img class="px" src="img/${id}.png" width="96" height="128" alt="">
    <span><span class="name">${esc(H.name)}</span><br><span class="line">${esc(H.line)}</span><span class="way">${esc(H.way)}</span>
      <small class="st">${val('body', `Body ${H.body}`)}${val('coin', `${H.coin} coin`)}${val('nerve', `Nerve ${2 + Math.floor(H.attr.will / 2) + (W.TRAITS[H.trait].nerve || 0)}`)}</small>
      <small class="st">${Object.keys(W.ATTRS).map(k => val(k, `${W.ATTRS[k]} ${H.attr[k]}`)).join('')}</small>
      <small><span class="lab">Trait</span><b style="color:var(--text)">${esc(W.TRAITS[H.trait].name)}.</b> ${esc(W.TRAITS[H.trait].text)}</small>
      <small><span class="lab">Followed by</span>${esc(F.FOES[H.hunter].name)}. ${esc(F.FOES[H.hunter].line)}</small>
      <small><span class="lab">Fight deck</span>${names(H.deck)}</small></span></button>`).join('')}</div>`; }

// ---- the land, as far as you know it: where you are, the roads on and back, and how close the thing behind you is
const ICON = { hamlet: 'M4 18v-5l4-3 4 3v5z M13 18v-4l3.5-2.5L20 14v4z', town: 'M3 19v-6l4-3 4 3v6z M11 19V8l4.5-3.5L20 8v11z M14.5 19v-4h2v4', crossing: 'M2 15h20 M5 15c0-6 14-6 14 0 M7.5 15v4 M16.5 15v4',
  keep: 'M6 20V8h2.4V5.5h2.4V8h2.4V5.5h2.4V8H18v12z M11 20v-4.5h2V20', abbey: 'M5 20v-8l7-5 7 5v8z M12 7V2.5 M10 4.3h4 M10.6 20v-4.5h2.8V20', ruin: 'M2 19c3-10 17-10 20 0z M10.5 14v-3h3v3', wild: 'M12 3.500l-4.500 7h2.500l-4 6.500h12l-4-6.500h2.500z M12 17v3.500' };
const TERR = ['<path class="terr" d="M-24 11l10-17 6 9 8-15 11 23"/>', '<path class="terr" d="M-15 11l6-15 6 15z M3 11l7-18 7 18z"/>', '<path class="terr water" d="M-24-3q5.500-5 11 0t11 0 11 0 11 0 M-17 7q5.500-5 11 0t11 0 11 0"/>'];
const typeTip = t => tip(`<h4>${esc(W.TYPES[t].name)}</h4><span class="k">A kind of place</span><p>${esc(W.TYPES[t].offers)}</p><p class="foot">What a place holds is fixed when you first reach it. Three of those things are offered each turn.</p>`);
function stripSvg() { const V = W.mapView(S), n = W.here(S), X = c => 470 + (c - n.c) * 178, Y = r => 50 + r * 66, R = 21, y0 = 250, by = Object.fromEntries(V.nodes.map(a => [a.id, a])); let s = `<line class="axis" x1="16" y1="${y0}" x2="1084" y2="${y0}"/>`;
  for (const col of V.rows) { s += `<text class="tick" x="${X(col.c)}" y="${y0 + 15}">${col.c === 0 ? 'where you began' : col.c === n.c ? `${col.c} · here` : col.c}</text>`; col.has.forEach((h, r) => { if (!h) s += `<g transform="translate(${X(col.c)} ${Y(r)})">${TERR[r]}</g>`; }); }
  for (const e of V.edges) { const a = by[e.a], b = by[e.b]; if (!a || !b) continue; const x1 = X(a.c), y1 = Y(a.r), x2 = X(b.c), y2 = Y(b.r), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    s += `<line class="edge ${e.hot ? 'hot' : ''} ${a.type && b.type ? '' : 'far'}" x1="${x1 + ux * (R + 3)}" y1="${y1 + uy * (R + 3)}" x2="${x2 - ux * (R + 3)}" y2="${y2 - uy * (R + 3)}"/>`; }
  for (const a of V.nodes) { const go = a.near && !S.busy, nm = a.name ? esc(a.name) : '';
    s += `<g class="node ${a.here ? 'here' : ''} ${go ? 'go' : ''} ${a.type ? '' : 'unk'} ${a.spent ? 'spent' : ''} ${a.here || a.near ? '' : 'dim'}" transform="translate(${X(a.c)} ${Y(a.r)})" ${go ? `data-go="${a.id}" tabindex="0" role="button" aria-label="Take the road to ${nm}"` : ''}><circle r="${R}"/>
      ${a.type ? `<path class="pic" d="${ICON[a.type]}" transform="translate(-12 -12)"/>` : '<text class="q" y="6">?</text>'}${a.name ? `<text class="nm" y="${R + 17}" ${tip(`<h4>${nm}</h4><span class="k">${esc(W.TYPES[a.type].name)}${a.here ? ' · you are here' : a.near === 'on' ? ' · one road on' : a.near === 'back' ? ' · one road back' : ''}</span><p>${esc(W.TYPES[a.type].offers)}</p>${a.spent ? '<p>You have used up what it had, but for what stays.</p>' : a.seen && !a.here ? '<p>You have been here.</p>' : ''}${a.near ? '<p class="foot">Taking the road there is your turn.</p>' : ''}`)}>${nm}</text>` : ''}</g>`; }
  if (V.hunter != null) { const H = W.hunterView(S), off = V.hunter < n.c - 2.6, hx = off ? 34 : X(V.hunter);
    s += `<line class="trail" x1="16" y1="${y0}" x2="${hx}" y2="${y0}"/><g class="hunt" transform="translate(${hx} ${y0})"><circle r="10"/><path d="M-4.500-1a4.500 4.500 0 119 0c0 1.900-.8 2.900-1.900 3.500V5h-5.200V2.500C-3.700 1.900-4.500.9-4.500-1z"/><text x="15" y="-7" data-tip="t:pursuer">${esc(H.name)}${off ? ` · ${plural(H.behind, 'road')} behind` : ''}</text></g>`; }
  return `<svg class="stripsvg" viewBox="0 0 1100 272" role="img" aria-label="The land around you">${s}</svg>`; }

// ---- what you want and what wants you
function ambTip(A) { return `<h4>${ic('amb')}${esc(A.name)}</h4><span class="k">Your ambition</span><p><i>${esc(A.line)}</i></p><div class="rows">${A.steps.map((s, i) => `<b class="${i < A.step ? 'w' : ''}">${i < A.step ? 'Done' : i === A.step ? 'Now' : 'Then'}</b><span>${esc(s.text)}</span>`).join('')}<b>For</b><span>${esc(A.reward)}</span></div>`; }
function jbar() { const A = W.ambView(S), H = W.hunterView(S), n = W.here(S), close = H.behind != null && H.behind <= 2, on = H.behind == null ? 0 : Math.max(0, Math.min(W.LEAD, W.LEAD + 1 - H.behind));
  const amb = A ? `<span class="lab">${ic('amb')} You want</span><span class="nm more" ${tip(ambTip(A))}>${esc(A.name)}</span><div class="steps">${A.steps.map((s, i) => `<span class="${i < A.step ? 'done' : i === A.step ? 'now' : ''}">${esc(s.text)}</span>`).join('')}</div>` : `<span class="lab">${ic('amb')} You want</span><span class="habit">nothing yet.</span>`;
  const hunt = H.away ? `<span class="lab">${ic('skull')} Behind you</span><span class="nm more" data-tip="t:pursuer">Nobody, for now</span><small>${esc(H.name)} is dead. A stronger one takes up the road in ${plural(H.away, 'turn')}.</small>`
    : `<span class="lab">${ic('skull')} Behind you</span><span class="nm more" data-tip="t:pursuer">${esc(H.name)}</span><small class="${close ? 'bad' : ''}"><span class="chase ${close ? 'hot' : ''}" style="margin-left:0">${'<i class="on"></i>'.repeat(on)}${'<i></i>'.repeat(W.LEAD - on)}</span>${H.behind === 0 ? 'Here.' : `${plural(H.behind, 'road')} behind`} · ${ic('body')} Body ${H.body}</small>`;
  return `<div class="jbar"><div><span class="big" data-tip="t:turn">${ic('week')} Turn ${S.turn}</span><small>${n.c ? `${plural(n.c, 'road')} from where you began` : 'where you began'}</small></div><div>${amb}</div><div>${hunt}</div></div>`; }

// ---- one of the three things the place offers
const wayTip = c => tip(`<h4>${esc(c.label)}</h4>${c.off ? `<p class="no">${esc(c.off)}</p>` : ''}<p>${fx(c.fx, 'Nothing comes of it.')}</p>`);
function wareLine(w) { const what = w.t === 'item' ? itemName(w.id) : w.t === 'salve' ? val('salve', 'a pot of salve') : w.t === 'heal' ? val('body', `mend ${w.n} Body`) : w.t === 'mend' ? val('wound', 'every Wound mended') : val('card', 'lay one card down for good');
  return `<span style="${w.sold ? 'opacity:.5;text-decoration:line-through' : ''}">${what} · ${coin(w.price)}</span>`; }
function ventureBody(v) { const hz = v.haz.reduce((a, h) => a + h.n, 0);
  return `<div><b>${v.cards} cards:</b> ${val('find', plural(v.finds, 'find'))} and ${plural(hz, 'hazard')}.</div>
    <div class="hz">${v.haz.map(h => `<span><span class="more" ${hazTip(h.k, h.name, h.fight ? null : h.wards)}>${esc(h.name)}</span> ×${h.n}${h.fight ? ` <span class="bad">${ic('fight')} a guardian</span>` : h.wards ? ` <span class="w">${ic('ward')} you shrug off ${Math.min(h.wards, h.n)}</span>` : ''}</span>`).join('')}</div>
    ${v.peeks ? `<div>${ic('wits')} You may ${T('peek', 'look ahead')} ${v.peeks === 1 ? 'once' : `${v.peeks} times`}.</div>` : ''}${v.best.length ? `<div class="gold">${ic('amb')} Somewhere in there: ${esc(v.best.join(', '))}.</div>` : ''}`; }
function choice(o) { const K = KIND[o.kind] || KIND.meet; let bd = '';
  if (o.kind === 'fight') bd = `<div class="foeline"><img class="px" src="img/${o.foe.id}.png" width="42" height="56" alt=""><div><b class="more" ${foeTip(o.foe.id, o.foe.lvl)}>${esc(F.FOES[o.foe.id].name)}</b><br>${val('body', `Body ${o.foe.body}`)}</div></div><div><span class="lab">If you win</span>${fx(o.win)}</div>`;
  else if (o.venture) bd = ventureBody(o.venture);
  else if (o.kind === 'shop') bd = `<div><span class="lab">For sale</span>${o.wares.map(wareLine).join('<br>') || 'Nothing is left.'}</div>`;
  else if (o.choices) bd = `${o.hint ? `<div>${esc(o.hint)}</div>` : ''}<div><span class="lab">${o.kind === 'meet' ? 'What you could do' : 'You choose one'}</span><ul class="ways">${o.choices.map(c => `<li class="${c.off ? 'off' : ''}"><span class="more" ${wayTip(c)}>${esc(c.label)}</span></li>`).join('')}</ul></div>`;
  else bd = `<div><span class="lab">You get</span>${fx(o.fx, 'nothing but the time')}</div>`;
  if (o.cost) bd += `<div><span class="lab">It costs</span>${coin(`${o.cost} coin`)}</div>`;
  return `<div class="ch k-${o.kind} ${o.amb ? 'amb' : ''} ${o.off ? 'off' : ''}">
    <div class="kd"><span class="lab">${ic(K[0])} ${K[1]}</span>${o.amb ? `<span class="chip gold" data-tip="t:ambition">${ic('amb')}Your ambition</span>` : o.stay ? `<span class="chip" ${tip('<h4>Stays</h4><p>This is not used up when you choose it. It will be offered here again.</p>')}>stays</span>` : ''}</div>
    <div class="nm">${esc(o.name)}</div><div class="tx">${esc(o.text)}</div><div class="bd">${bd}</div>
    <div class="ft">${o.off ? `<span class="no">${esc(o.off)}</span>` : '<span></span>'}<button class="go" data-pick="${o.i}" ${o.off ? 'disabled' : ''}>${K[2]}</button></div></div>`; }
const roadBtn = r => `<button class="rd ${r.dir} ${r.toward ? 'warn' : ''}" data-go="${r.to}" ${r.off ? 'disabled' : ''}>${ic('road')} ${r.dir === 'on' ? 'On to' : 'Back to'} ${esc(r.name)}<small><span ${typeTip(r.type)}>${esc(W.TYPES[r.type].name)}</span>${r.seen ? ' · seen' : ''}${r.toward ? ' · towards what follows you' : ''}</small></button>`;

// ---- who you are: the sheet every choice feeds or leans on
function sheet() { const m = S.me, H = W.HEROES[m.id], nm = W.nerveMax(S), M = F.mods(m), w = W.wounds(S), a = m.attr, h2 = k => Math.floor(a[k] / 2);
  const gives = { might: h2('might') ? `attacks +${h2('might')}` : '', finesse: h2('finesse') ? `guards +${h2('finesse')}` : '', wits: h2('wits') ? `curses +${h2('wits')}` : '', will: `Nerve ${nm}`, presence: `${W.compMax(S)} follow` };
  const slots = Object.keys(W.SLOTS).map(s => { const id = m.gear[s], I = id && W.ITEMS[id]; return I ? `<div class="g${I.tier}">${ic(SLOT_IC[s], 't' + I.tier)}<b class="t${I.tier} more" ${itemTip(id)}>${esc(I.name)}</b><small>${esc(I.text)}</small></div>` : `<div>${ic(SLOT_IC[s])}<span>${W.SLOTS[s]}: nothing</span></div>`; }).join('');
  return `<div class="panel"><div class="sheet-top"><img class="px" src="img/${m.id}.png" width="72" height="96" alt="">
      <div><div class="name">${esc(H.name)}</div><div class="habit">${esc(W.title(m.name))}</div><div class="bar own"><i style="width:${Math.max(0, 100 * m.body / m.max)}%"></i></div><span class="num" data-tip="t:body">${ic('body')} ${m.body} / ${m.max}</span>${w ? ` · <span class="bad" data-tip="t:wound">${ic('wound')} ${plural(w, 'Wound')}</span>` : ''}</div></div>
    <div class="vitals"><span data-tip="t:nerve">${ic('nerve')} <span class="pips">${'<i></i>'.repeat(m.nerve)}${'<i class="off"></i>'.repeat(Math.max(0, nm - m.nerve))}</span></span>${val('coin', `${m.coin} coin`)}${val('name', `Name ${m.name}`)}<span>${val('salve', `${m.salve} salve`)}<button data-do="salve" ${m.salve && m.body < m.max ? '' : 'disabled'}>Use</button></span></div>
    <div class="attrs">${Object.keys(W.ATTRS).map(k => `<div data-tip="t:${k}">${ic(k)}<b>${a[k]}</b><span>${W.ATTRS[k]}</span><em>${gives[k]}</em></div>`).join('')}</div>
    <div class="sec"><span class="lab" data-tip="t:trait">${ic('trait')} Traits</span></div>
    <div class="tr">${m.traits.map(t => `<div><b>${esc(W.TRAITS[t].name)}.</b> ${esc(W.TRAITS[t].text)}</div>`).join('')}</div>
    <div class="sec"><span class="lab" data-tip="t:gear">${ic('hand')} Gear</span></div><div class="gear">${slots}</div>
    <div class="sec"><span class="lab" data-tip="t:follower">${ic('companion')} Followers</span><span class="habit">${m.comps.length} of ${W.compMax(S)}</span></div>
    <div class="tr">${m.comps.map(c => `<div><b class="more" ${compTip(c)}>${esc(W.COMPS[c].name)}</b></div>`).join('') || '<div>Nobody walks with you.</div>'}</div>
    <div class="sec"><span class="lab" data-tip="t:card">${ic('card')} Fight deck</span><span class="habit">${plural(m.deck.length, 'card')}</span></div>
    <div style="font-size:14.5px;color:var(--muted)">${names(m.deck, true)}</div></div>`; }

// ---- the default screen: the land, the place, three things to choose from, and the roads
function road() { const n = W.here(S), Ty = W.TYPES[n.type], os = W.offers(S), rs = W.roads(S);
  return head('<button class="link" data-do="home">Abandon this life</button>') + jbar() + `<div class="main"><div class="col">
    <div class="panel strip">${stripSvg()}</div>
    <div class="panel"><div class="placehd"><img class="px banner" src="img/${Ty.art}.png" width="364" height="150" alt="">
        <div><div class="lab"><span class="more" ${typeTip(n.type)}>${esc(Ty.name)}</span></div><div class="bigt">${esc(n.name)}</div><div class="line">${esc(Ty.lines[n.line])}</div></div></div>
      ${S.said && S.said.length ? `<div class="said" style="margin-top:10px">${S.said.map(esc).join(' ')}</div>` : ''}
      ${S.busy ? '' : `<div class="pick"><span class="lab">${ic('week')} Turn ${S.turn} · choose one</span><span class="habit">Whatever you take is your turn. So is a road.</span></div>`}
      ${S.busy ? '<div class="habit" style="margin-top:10px">The turn is under way.</div>' : `<div class="deal">${os.map(choice).join('')}</div>
      <div class="roads"><span class="lab">Or take a road</span>${rs.map(roadBtn).join('')}</div>`}
    </div></div>
    <div class="col">${sheet()}</div></div>`; }

// ---- what opens over the road: an ambition to choose, an encounter, a result, cards, goods, a venture
function foeBox(id, lvl) { const K = F.FOES[id]; return `<div class="who"><img class="px" src="img/${id}.png" width="72" height="96" alt=""><div><div class="name">${esc(K.name)}</div><div class="line">${esc(K.line)}</div><div class="habit" style="margin-top:4px">${ic('body')} Body ${K.body(lvl || 0)}. ${esc(K.habit)}</div></div></div>`; }
const met = X => X.who ? `<div class="met"><img class="px" src="img/${X.who}.png" width="54" height="72" alt=""><div>` : X.art ? `<img class="px banner" src="img/${X.art}.png" width="364" height="150" alt=""><div><div>` : '<div><div>';
function ventureSheet() { const V = S.venture, D = W.VENTURES[V.id], m = S.me, o = W.ventureOdds(S), left = W.ventureLeft(S), P = V.pending, hn = k => W.hazName(D, k), top = V.deck[V.deck.length - 1];
  const tc = t => { const c = t.card; if (t.how === 'find') return `<div class="tc h-find"><b>${esc(c.f.label)}</b>${fx(c.f.fx)}</div>`;
    return `<div class="tc h-${t.how}"><b>${esc(hn(c.k))}</b>${{ ward: 'Shrugged off.', warn: 'A warning. The next one ends it.', bust: 'It ends here.', steel: 'Let pass, for 1 Nerve.', fight: 'Beaten.' }[t.how]}</div>`; };
  const next = V.done || !V.deck.length ? '' : V.peeked ? `<div class="tc next seen"><span><b>Next</b>${top.t === 'find' ? esc(top.f.label) : esc(hn(top.k))}</span></div>` : `<div class="tc next"><span>${plural(V.deck.length, 'card')}<br>face down</span></div>`;
  const key = [['find', 'a find'], ['ward', 'a hazard you shrug off'], ['warn', 'a warning'], ['fight', 'a guardian'], ['bust', 'the end of it']].filter(k => o[k[0]]);
  const hz = Object.keys(left.haz).map(k => { const H = W.HAZ[k], st = H.fight ? '<span class="bad">a guardian</span>' : V.wards[k] > 0 ? `<span class="good">you shrug off the next${V.wards[k] > 1 ? ' ' + V.wards[k] : ''}</span>` : V.live[k] ? '<span class="bad">you have been warned: the next ends it</span>' : 'the first only warns';
    return `<div><span class="more" ${hazTip(k, hn(k), H.fight ? null : V.wards[k] || 0)}>${esc(hn(k))}</span> ×${left.haz[k]} · ${st}</div>`; }).join('') || '<div>No hazard is left.</div>';
  let act = '';
  if (V.done) { const d = V.done; act = d.how === 'bust' ? `<div class="crisis"><div class="name">${d.kind ? esc(hn(d.kind)) + '. ' + esc(W.HAZ[d.kind].ends) : 'You are driven out.'}</div><div>${d.lost.length ? `You lose what you were carrying: ${d.lost.map(f => esc(f.label)).join(', ')}.` : 'You were carrying nothing.'} ${told(d.items)}</div></div>`
      : `<div class="said" style="margin-top:12px"><b>${d.how === 'clean' ? 'Every card is turned.' : 'You leave while you can.'}</b> You come out with: ${d.items.length ? told(d.items) : 'nothing'}.</div>`;
    act += `<div class="row"><button class="go" data-do="vclose">Go on</button></div>`; }
  else if (P && P.type === 'bust') act = `<div class="crisis"><div class="name">${esc(hn(P.card.k))}, a second time</div><div>${esc(W.HAZ[P.card.k].ends)} Unless you steel yourself, the venture ends: you lose what you carry, and ${fx(W.HAZ[P.card.k].bust)}. You can do this once in a venture.</div>
      <div class="row"><button class="go" data-do="vsteel">${ic('nerve')} Steel yourself · 1 Nerve</button><button data-do="vface">Take it</button><span class="habit">You have ${m.nerve} Nerve.</span></div></div>`;
  else if (P) { const foe = W.HAZ[P.card.k].fight; act = `<div class="crisis"><div class="name">${esc(hn(P.card.k))}</div><div>${esc(W.HAZ[P.card.k].text)} Win, and you keep what you carry and may go on.</div>${foeBox(foe, W.level(S))}
      <div class="row"><button class="go" data-do="vface">${ic('fight')} Fight</button><button data-do="vsteel" ${m.nerve ? '' : 'disabled'}>${ic('nerve')} Slip past · 1 Nerve</button><span class="habit">You have ${m.nerve} Nerve.</span></div></div>`; }
  else act = `<div class="row"><button class="go" data-do="vturn">Turn the next card</button><button data-do="vleave">Leave with what you carry</button><button data-do="vpeek" ${V.peeks && !V.peeked ? '' : 'disabled'}>${ic('wits')} Look ahead · ${V.peeks} left</button></div>`;
  return `<div class="veil"><div class="sheet vent"><div class="vt"><img class="px banner" src="img/${D.art}.png" width="364" height="150" alt=""><div><div class="lab">${ic('venture')} A venture</div><div class="bigt">${esc(D.name)}</div><div class="line">${esc(D.line)}</div></div></div>
    ${V.done || !V.deck.length ? '' : `<div class="lab" style="margin-top:12px">The next card will be</div><div class="oddrow" role="img" aria-label="${key.map(k => `${k[1]} ${o[k[0]]}%`).join(', ')}">${key.map(k => `<i class="o-${k[0]}" style="width:${o[k[0]]}%"></i>`).join('')}</div><div class="oddkey">${key.map(k => `<span><i class="o-${k[0]}"></i><b>${o[k[0]]}%</b> ${k[1]}</span>`).join('')}</div>`}
    <div class="turned">${V.turned.map(tc).join('')}${next}</div>${act}
    <div class="vcols"><div><span class="lab">${ic('find')} You carry</span>${V.pile.length ? V.pile.map(f => `<div><b style="color:var(--text)">${esc(f.label)}:</b> ${fx(f.fx)}</div>`).join('') : V.done ? 'Nothing now.' : 'Nothing yet. It is only yours once you leave.'}</div>
      <div><span class="lab">Still in the deck</span><div>${left.finds.length ? `${plural(left.finds.length, 'find')}: ${left.finds.map(f => esc(f.label)).sort().join(', ')}.` : 'No find is left.'}</div><div style="margin-top:5px">${hz}</div></div></div></div></div>`; }
function veil() { if (S.venture) return ventureSheet(); const X = S.modal, m = S.me; if (!X) return ''; let h = '', cls = '';
  if (X.kind === 'ambs') { cls = 'vent'; h = `<div class="lab">${ic('amb')} ${S.ambDone.length ? 'What now' : 'Before you set out'}</div><div class="bigt">What do you want?</div>
    <div class="line">An ambition is a chain of steps across the land. A step is offered, marked in gold, when you stand in the right kind of place. Finish it for Name and a lasting gain, then choose again.</div>
    <div class="ambs">${X.ids.map((id, i) => { const A = W.ambCard(S, id); return `<button class="amb" data-choose="${i}"><span class="nm">${esc(A.name)}</span><span class="line">${esc(A.line)}</span><ol>${A.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><span class="rw">${ic('name')} ${esc(A.reward)}</span></button>`; }).join('')}</div>`; }
  else if (X.kind === 'meet') { const cs = W.choicesOf(S), H = W.hunterView(S), hunted = X.src[0] === 'hunter';
    h = `${met(X)}<div class="lab">${hunted ? ic('skull') + ' It has caught up with you' : X.road ? ic('road') + ' On the road' : (KIND[X.k] || KIND.meet)[1]}</div><div class="bigt">${esc(X.title)}</div></div></div><div class="line" style="margin-top:6px">${esc(X.text)}</div>${X.foe ? foeBox(X.foe.id, X.foe.lvl) : ''}
      <div class="opts">${cs.map((c, i) => `<button class="opt" data-choose="${i}" ${c.off ? 'disabled' : ''}><b>${esc(c.label)}</b>${c.off ? `<span>${esc(c.off)}</span>` : ''}<small>${hunted ? `It takes no terms. If you win: ${fx([{ k: 'coin', n: 10 + 2 * H.lvl }, { k: 'name', n: 4 }, { k: 'cards', pool: 'rare' }])}` : fx(c.fx, 'Nothing comes of it.')}</small></button>`).join('')}</div>`; }
  else if (X.kind === 'result') h = `${met(X)}<div class="lab">${ic('week')} Turn ${S.turn}</div><div class="bigt">${esc(X.title)}</div></div></div>${X.text ? `<div class="line" style="margin-top:6px">${esc(X.text)}</div>` : ''}${X.items.length ? `<div class="lines"><div>${told(X.items)}</div></div>` : ''}<div class="row"><button class="go" data-do="next">Go on</button></div>`;
  else if (X.kind === 'cards') { cls = 'wide'; h = `<div class="lab">${ic('card')} ${esc(X.title)}</div><div class="bigt">A card for your fight deck</div><div class="line">It stays for good. A lean deck brings your best cards round more often, so taking none is a real choice.</div>
    <div class="grid" style="grid-template-columns:repeat(3,1fr)">${X.ids.map(id => cardHtml(id, { tag: 'button', attr: `data-take="${id}"` })).join('')}</div><div style="font-size:14.5px;color:var(--muted);margin-top:8px">Your deck, ${plural(m.deck.length, 'card')}: ${names(m.deck, true)}</div><div class="row"><button data-take="">Take none</button></div>`; }
  else if (X.kind === 'shed') { cls = 'vent'; h = `<div class="lab">${ic('card')} Your fight deck</div><div class="bigt">Lay one card down for good</div><div class="line">It leaves your deck and does not come back.</div>
    <div class="grid">${m.deck.map((id, i) => cardHtml(id, { tag: 'button', attr: `data-shed="${i}"` })).join('')}</div><div class="row"><button data-shed="">Keep them all</button></div>`; }
  else if (X.kind === 'shop') { const ws = W.wares(S), what = w => w.t === 'item' ? [itemName(w.id), W.ITEMS[w.id].text] : w.t === 'salve' ? [val('salve', 'A pot of salve'), `Mends ${W.SALVE} Body at any time outside a fight.`] : w.t === 'heal' ? [val('body', 'Be tended'), `Mends ${w.n} Body now.`] : w.t === 'mend' ? [val('wound', 'Have your Wounds seen to'), 'Every Wound leaves your deck.'] : [val('card', 'Unlearn something'), 'Lay one card of your deck down for good.'];
    h = `${met(X)}<div class="lab">${ic('shop')} Trade</div><div class="bigt">${esc(X.title)}</div></div></div><div class="line" style="margin-top:6px">${esc(X.text)}</div>
      <div class="opts">${ws.map((w, i) => { const d = what(w); return `<div class="ware ${w.sold ? 'sold' : ''}"><span>${d[0]}</span><small>${esc(d[1])}${w.off && !w.sold ? ` <span class="bad">${esc(w.off)}</span>` : ''}</small><button data-buy="${i}" ${w.off ? 'disabled' : ''}>${w.sold ? 'Sold' : `${ic('coin')} ${w.price}`}</button></div>`; }).join('') || '<div class="habit">Nothing is left.</div>'}</div>
      ${X.said ? `<div class="said" style="margin-top:10px">${esc(X.said)}</div>` : ''}<div class="row"><button class="go" data-do="next">Done here</button><span>${coin(`${m.coin} coin`)} in your purse</span></div>`; }
  return `<div class="veil"><div class="sheet ${cls}">${h}</div></div>`; }

// ---- the fight: it opens only when one arises
function fight() { const G = S.fight, h = S.me, f = G.foe, H = W.HEROES[h.id], K = F.FOES[f.id], it = G.intent, P = F.preview(S), R = G.turn, w = F.wounds(S), M = F.mods(h), nm = W.nerveMax(S), C = S.fctx || { win: [] };
  const cut = it.atk != null && P.incoming !== it.atk;
  const what = (it.atk != null ? `<span class="atk">${ic('fight')} Attack ${cut ? `<s>${it.atk}</s> ${P.incoming}` : it.atk}</span>` : '') + (it.guard ? `<span class="grd" data-tip="t:guard">${ic('guard')} Guard ${f.guard !== it.guard ? `<s>${it.guard}</s> ${f.guard}` : it.guard}</span>` : '') + (it.atk == null && !it.guard ? '<span>No attack</span>' : '');
  const chips = (f.hex ? `<span class="chip hex" data-tip="t:hex">${ic('hex')}Hex ${f.hex}</span>` : '') + (f.weak ? `<span class="chip weak" data-tip="t:weak">Weakened ${f.weak}</span>` : '') + (f.aim ? '<span class="chip">Aiming</span>' : '') + (f.rage && f.id === 'reavers' ? '<span class="chip hot">Roused</span>' : '');
  const gems = '<i></i>'.repeat(R.effort) + '<i class="off"></i>'.repeat(Math.max(0, F.EFFORT - R.effort));
  const mine = (R.edge ? `<span class="chip hot">Attacks +${R.edge}</span>` : '') + (G.keep ? '<span class="chip gold">Guard is kept</span>' : '') + (G.bonus ? `<span class="chip gold">Next round +${G.bonus} Effort</span>` : '');
  const src = (attr, gear) => `${attr[1] ? `${T(attr[0], W.ATTRS[attr[0]])} ${h.attr[attr[0]]} gives +${attr[1]}` : ''}${attr[1] && gear ? ', ' : ''}${gear ? `your ${T('gear', 'gear')} and ${T('trait', 'traits')} +${gear}` : ''}`;
  const edge = [M.atk ? `<span class="chip" ${tip(`<h4>${ic('might')}Attack cards +${M.atk}</h4><p>${src(['might', M.atk - (h.kit.atk || 0)], h.kit.atk)}.</p><p class="foot">Already counted in the numbers on your cards.</p>`)}>${ic('might')}attacks +${M.atk}</span>` : '',
    M.grd ? `<span class="chip" ${tip(`<h4>${ic('finesse')}Guard cards +${M.grd}</h4><p>${src(['finesse', M.grd - (h.kit.grd || 0)], h.kit.grd)}.</p><p class="foot">Already counted in the numbers on your cards.</p>`)}>${ic('finesse')}guards +${M.grd}</span>` : '',
    M.hex ? `<span class="chip" ${tip(`<h4>${ic('wits')}Curses +${M.hex}</h4><p>${src(['wits', M.hex - (h.kit.hex || 0)], h.kit.hex)}.</p>`)}>${ic('wits')}curses +${M.hex}</span>` : '',
    M.comp && h.comps.length ? `<span class="chip" ${tip(`<h4>${ic('presence')}Followers +${M.comp}</h4><p>${src(['presence', M.comp], 0)}.</p>`)}>${ic('presence')}followers +${M.comp}</span>` : '',
    M.ward ? `<span class="chip" ${tip(`<h4>${ic('armor')}Armour</h4><p>You begin every round with ${M.ward} ${T('guard', 'Guard')}.</p>`)}>${ic('armor')}${M.ward} Guard each round</span>` : ''].join('');
  const hand = G.hand.map(c => cardHtml(c.id, { tag: 'button', attr: `data-card="${c.uid}"`, cls: (F.refusal(S, c) ? 'no ' : '') + (seen.has(c.uid) ? '' : 'new') })).join('');
  const boxes = [['You take', P.taken, it.atk == null ? 'nothing comes' : `attack ${P.incoming} − Guard ${P.guard}`], ['Hex takes', P.tick, P.tick ? 'when the round ends' : '&nbsp;'], ['It keeps', Math.max(0, f.body - P.tick), K.breakAt ? `gives up at ${K.breakAt} or less` : `of ${f.max}`]];
  let verdict = '', vc = '';
  if (P.dies) { verdict = 'This kills you.'; vc = 'bad'; } else if (P.wound) { verdict = `A wound: ${F.WOUND_AT} or more in one round puts a Wound in your deck.`; vc = 'bad'; } else if (P.fellsLate) { verdict = 'The Hex finishes it when the round ends, after it has acted.'; vc = 'good'; }
  const win = C.win.filter(x => x.k !== 'amb');
  return head(`<span class="sub">${esc(C.title || 'A fight')}</span>`) + `<div class="fight">
  <div class="foe panel"><div class="ft"><img class="px" src="img/${f.id}.png" width="120" height="160" alt="">
      <div><div class="name">${esc(K.name)}</div><div class="line">${esc(K.line)}</div><div class="lab" style="margin-top:10px">${ic('body')} Body</div><div class="bar"><i style="width:${Math.max(0, 100 * f.body / f.max)}%"></i>${K.breakAt ? `<b style="left:${100 * K.breakAt / f.max}%"></b>` : ''}</div><span class="num">${Math.max(0, f.body)} / ${f.max}</span><div class="chips" style="margin-top:6px;display:flex">${chips}</div></div></div>
    <div class="intent"><div class="lab">Round ${G.round} · it intends</div><div class="name">${esc(it.name)}</div><div class="what">${what}</div><div class="line">${esc(it.text)}</div></div></div>
  <div class="notes"><div class="habit">${esc(K.habit)}${K.breakAt ? ` Bring it to ${K.breakAt} or less and it is over, and you gain 1 Nerve for letting it end there.` : ''}</div>${win.length ? `<div style="margin-top:8px;color:var(--muted)"><span class="lab">If you win</span><br>${fx(win)}</div>` : ''}</div>
  <div class="mine">
    <div class="me"><img class="px" src="img/${h.id}.png" width="54" height="72" alt="">
      <div><div class="name">${esc(H.name)}</div><div class="bar own"><i style="width:${Math.max(0, 100 * h.body / h.max)}%"></i></div><span class="num" data-tip="t:body">${ic('body')} Body ${h.body} / ${h.max}</span>${w ? ` · <span class="bad" data-tip="t:wound">${ic('wound')} ${plural(w, 'Wound')}</span>` : ''}</div>
      <div style="text-align:right" data-tip="t:nerve"><div class="lab">Nerve</div>${ic('nerve')} <span class="pips">${'<i></i>'.repeat(h.nerve)}${'<i class="off"></i>'.repeat(Math.max(0, nm - h.nerve))}</span></div></div>
    <div class="status"><span data-tip="t:effort"><span class="lab">Effort</span><span class="gems" role="img" aria-label="${R.effort} Effort">${gems}</span></span><span data-tip="t:guard"><span class="lab">Guard</span>${ic('guard')} <span class="bigv">${G.guard}</span></span><span class="chips">${mine}${edge}</span></div>
    <div class="hand">${hand || '<span class="line">Your hand is empty.</span>'}</div>
    <div class="piles">To draw ${G.draw.length} · Discarded ${G.discard.length}${G.spent.length ? ` · Spent ${G.spent.length}` : ''} · <button class="link" data-do="piles">${piles ? 'Hide the piles' : 'Look through the piles'}</button>
      ${piles ? `<div>Still to draw: ${names(G.draw.map(c => c.id), true)}</div><div>Discarded: ${names(G.discard.map(c => c.id), true)}</div>` : ''}</div>
    <div class="preview">${boxes.map(b => `<div><span class="lab">${b[0]}</span><span class="n">${b[1]}</span><small>${b[2]}</small></div>`).join('')}</div>
    <div class="verdict ${vc}">${verdict}</div>
    <div class="row" style="margin-top:0"><button class="go" data-do="end">End the round</button><button data-do="nerve" ${h.nerve && G.hand.length ? '' : 'disabled'}>${ic('nerve')} New hand · Nerve ${h.nerve}</button><button data-do="yield" ${K.yieldOk ? '' : 'disabled'}>Yield</button><span class="habit">${esc(K.yieldText)}</span></div>
    <div class="hint2">${esc(hint)}</div>
    ${G.log.length ? `<div class="log"><div class="lab">This round</div>${G.log.map(l => `<div>${esc(l)}</div>`).join('')}</div>` : ''}${G.last.length ? `<div class="log"><div class="lab">Last round</div>${G.last.map(l => `<div>${esc(l)}</div>`).join('')}</div>` : ''}
  </div></div>`; }

// ---- the end
function over() { const o = S.over, m = S.me, H = W.HEROES[m.id];
  const gear = Object.values(m.gear).filter(Boolean).map(id => `<span class="t${W.ITEMS[id].tier}" ${itemTip(id)}>${esc(W.ITEMS[id].name)}</span>`).join(', ');
  return head() + `<div class="mid"><div class="lab" style="margin-top:12px">${esc(H.name)} · ${plural(o.turn, 'turn')}</div>
    <div class="bigt">${esc(o.cause)}</div>
    <div class="line">${esc(W.title(m.name))}. In the full game, what you built passes on or is lost here.</div>
    <div class="tally">${val('name', `Name ${m.name}`)}<span class="v" data-tip="t:turn">${ic('week')} ${plural(o.turn, 'turn')} lived</span><span class="v">${ic('road')} ${plural(o.far, 'road')} from where you began</span><span class="v">${ic('fight')} ${plural(o.fights, 'fight')}</span><span class="v" data-tip="t:pursuer">${ic('skull')} ${plural(o.hunters, 'pursuer')} killed</span>${val('coin', `${m.coin} coin`)}</div>
    <div class="panel" style="margin-bottom:12px"><div class="lab" style="margin-bottom:6px">What you wanted, and had</div><div class="lines" style="margin:0">${o.ambs.map(a => `<div>${esc(W.AMBS[a].name)}.</div>`).join('') || '<div>Nothing you set your heart on.</div>'}</div></div>
    <div class="panel" style="margin-bottom:12px"><div class="lab" style="margin-bottom:6px">What you had become</div><div class="tally" style="margin:0 0 6px">${Object.keys(W.ATTRS).map(k => val(k, `${W.ATTRS[k]} ${m.attr[k]}`)).join('')}</div>
      <div>Traits: ${m.traits.map(t => `<span class="more" ${traitTip(t)}>${esc(W.TRAITS[t].name)}</span>`).join(', ')}</div>${gear ? `<div style="margin-top:4px">Gear: ${gear}</div>` : ''}${m.comps.length ? `<div style="margin-top:4px">Followers: ${m.comps.map(c => esc(W.COMPS[c].name)).join(', ')}</div>` : ''}<div style="margin-top:4px">Fight deck, ${plural(m.deck.length, 'card')}: ${names(m.deck, true)}</div></div>
    <div class="panel" style="margin-bottom:14px"><div class="lab" style="margin-bottom:6px">The chronicle</div><div class="chron">${S.log.slice(-12).reverse().map(l => `<div><b>TURN ${l.w}</b>${esc(l.t)}</div>`).join('')}</div></div>
    <div class="row"><button class="go" data-hero="${m.id}">Again as ${esc(H.name)}</button><button data-do="home">Choose another</button></div></div>`; }

function render() { const now = !S ? 'setup' : S.over ? 'over' : S.fight ? 'fight' : 'road' + S.at; closeTips(0); TIPS = {}; tipN = 0;
  app.innerHTML = !S ? setup() : S.over ? over() : S.fight ? fight() : road() + veil();
  seen = new Set(S && S.fight ? S.fight.hand.map(c => c.uid) : []); if (now !== shown) { shown = now; window.scrollTo(0, 0); } save(); }

app.addEventListener('click', e => { const t = e.target.closest('[data-hero],[data-go],[data-pick],[data-choose],[data-take],[data-shed],[data-buy],[data-card],[data-do]'); if (!t || t.disabled) return; const d = t.dataset; hint = '';
  if (d.hero) { S = W.start(d.hero, (Math.random() * 2 ** 32) | 0); piles = false; }
  else if (d.go) W.travel(S, d.go);
  else if (d.pick != null) W.pickOpt(S, +d.pick);
  else if (d.choose != null) W.choose(S, +d.choose);
  else if (d.take != null) W.takeCard(S, d.take || null);
  else if (d.shed != null) W.shed(S, d.shed === '' ? null : +d.shed);
  else if (d.buy != null) W.buy(S, +d.buy);
  else if (d.card) { const c = S.fight.hand.find(x => x.uid === +d.card), why = c && F.refusal(S, c); if (why) hint = why; else if (c) W.card(S, c.uid); }
  else if (d.do === 'next') W.next(S);
  else if (d.do === 'salve') W.salve(S);
  else if (d.do === 'vturn') W.ventureTurn(S);
  else if (d.do === 'vleave') W.ventureLeave(S);
  else if (d.do === 'vpeek') W.venturePeek(S);
  else if (d.do === 'vsteel') W.ventureSteel(S);
  else if (d.do === 'vface') W.ventureFace(S);
  else if (d.do === 'vclose') W.ventureClose(S);
  else if (d.do === 'end') W.endRound(S);
  else if (d.do === 'nerve') W.nerve(S);
  else if (d.do === 'yield') W.yieldFight(S);
  else if (d.do === 'piles') piles = !piles;
  else if (d.do === 'home') { if (S.over || confirm('Abandon this life and choose again?')) S = null; }
  render(); });
app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[data-go]')) { e.preventDefault(); W.travel(S, e.target.dataset.go); render(); } });

// ---- hover explanations. A box opens beside what you point at, after a short wait; a term inside a box opens another on top of it.
const layers = []; let hideT = null, showT = null, due = null; const WAIT = 320;
const later = (a, level) => { if (due === a) return; clearTimeout(showT); due = a; showT = setTimeout(() => { due = null; if (a.isConnected) openTip(a, level); }, level ? 180 : WAIT); };
const never = () => { clearTimeout(showT); due = null; };
function tipHtml(key) { if (key.startsWith('t:')) { const t = TERMS[key.slice(2)]; return t ? `<h4>${t.icon ? ic(t.icon) : ''}${t.name}</h4>${t.kind ? `<span class="k">${t.kind}</span>` : ''}${fnv(t.text)}` : null; } return TIPS[key] || null; }
function closeTips(from) { while (layers.length > from) { const l = layers.pop(); if (l) l.el.remove(); } }
function placeTip(el, anchor, level) { const r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, vw = window.innerWidth, vh = window.innerHeight, gap = 8; let x, y;
  const pr = level > 0 && layers[level - 1] ? layers[level - 1].el.getBoundingClientRect() : null;
  if (pr && (pr.right + 4 + w <= vw - 6 || pr.left - 4 - w >= 6)) { x = pr.right + 4 + w <= vw - 6 ? pr.right + 4 : pr.left - 4 - w; y = r.top - 12; }   // a box opened from a box stands beside it
  else { x = r.left; y = r.bottom + gap; if (y + h > vh - 6 && r.top - gap - h >= 6) y = r.top - gap - h; }
  el.style.left = Math.max(6, Math.min(x, vw - w - 6)) + 'px'; el.style.top = Math.max(6, Math.min(y, vh - h - 6)) + 'px'; }
function openTip(anchor, level) { const html = tipHtml(anchor.dataset.tip); if (!html) return; closeTips(level); const el = document.createElement('div'); el.className = 'tip lv' + Math.min(level, 2); el.dataset.level = level; el.setAttribute('role', 'tooltip'); el.innerHTML = html; tipBox.appendChild(el); placeTip(el, anchor, level); layers[level] = { el, anchor }; }
document.addEventListener('mouseover', e => { if (!e.target.closest) return; clearTimeout(hideT); const inTip = e.target.closest('.tip'), a = e.target.closest('[data-tip]');
  if (inTip) { const L = +inTip.dataset.level; if (a && inTip.contains(a)) { if (!layers[L + 1] || layers[L + 1].anchor !== a) later(a, L + 1); } else { never(); hideT = setTimeout(() => closeTips(L + 1), 260); } return; }
  if (a) { if (!layers[0] || layers[0].anchor !== a) later(a, 0); else { never(); hideT = setTimeout(() => closeTips(1), 260); } return; }
  never(); hideT = setTimeout(() => closeTips(0), 220); });
document.addEventListener('focusin', e => { const a = e.target.closest && e.target.closest('#app [data-tip]'); if (a && e.target.matches(':focus-visible')) openTip(a, 0); });
document.addEventListener('focusout', () => { never(); clearTimeout(hideT); hideT = setTimeout(() => closeTips(0), 220); });
window.addEventListener('scroll', () => { never(); closeTips(0); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTips(0); });

// a saved game is picked up where it was left, also when the page itself is replaced by a newer one
const hot = window.claude && window.claude.hot;
function boot(data) { S = (data && data.S) || load(); render(); }
if (hot && hot.snapshot) hot.snapshot(() => ({ S }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
