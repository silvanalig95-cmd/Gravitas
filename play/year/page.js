// The page only shows the state and passes clicks to the rules in world.js and fight.js. It holds no rules of its own.
// Two habits run through it: every standard value has its symbol beside it, and everything that can be explained explains itself on hover.
'use strict';
const W = World, F = Fight, app = document.getElementById('app'), tipBox = document.getElementById('tips'), KEY = 'gravitas-year-1';
let S = null, sel = null, hint = '', piles = false, seen = new Set(), shown = '', TIPS = {}, tipN = 0;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const fnv = (v, ...a) => typeof v === 'function' ? v(...a) : v;
const sg = n => (n > 0 ? '+' : '−') + Math.abs(n);
const ic = (name, cls) => `<svg class="ic k-${name} ${cls || ''}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const T = (key, html) => `<span class="term" data-tip="t:${key}">${html}</span>`;
const tip = html => { const id = 'x' + tipN++; TIPS[id] = html; return `data-tip="${id}"`; };
const head = right => `<div class="head"><h1>GRAVITAS</h1><span class="sub">The turning year · second draft of the week</span><span class="right">${right || ''}</span></div>`;
const SLOT_IC = { hand: 'hand', body: 'armor', feet: 'feet', charm: 'charm' };
const TIER = ['Common', 'Uncommon', 'Rare'];
const seasonOf = w => Math.floor(((w - 1) % W.YEAR) / W.SEASON);

// ---- the glossary: every term the game uses, explained once. A term inside an explanation can be hovered in its turn.
const attrLine = (k, what) => () => { const v = S ? S.me.attr[k] : null, b = v == null ? 0 : Math.floor(v / 2);
  return `<p>${what}</p>${v == null ? '' : `<p>Yours is <b>${v}</b>: ${b ? `<b>+${b}</b> now` : 'no bonus yet'}. The next point of bonus comes at ${(b + 1) * 2}.</p>`}<p>It is also added to the two dice whenever a ${T('check', 'check')} calls for it.</p>`; };
const TERMS = {
  coin: { name: 'Coin', icon: 'coin', text: () => `<p>Money. Every week costs ${T('bread', 'bread and a roof')}, and most things worth having cost more.</p><p>A ${T('deed', 'deed')}’s price is paid when you plan it and returned if you change your mind.</p>` },
  body: { name: 'Body', icon: 'body', text: () => `<p>Your health, in the fight and out of it. At 0 you are dead, and the life is over.</p><p>An idle week under a roof mends ${W.IDLE}. Hunger, hard roads, and blows wear it down. In a fight, losing ${F.WOUND_AT} or more in one round also leaves a ${T('wound', 'Wound')}.</p>` },
  max: { name: 'Greatest Body', icon: 'max', text: () => `<p>The most ${T('body', 'Body')} you can have. Hard labour raises it.</p>` },
  nerve: { name: 'Nerve', icon: 'nerve', text: () => `<p>Composure, spent a point at a time.</p><p>Outside a fight: ${T('steel', 'steel yourself')} for +${W.PUSH} on a ${T('check', 'check')}.</p><p>In a fight: throw your hand away and draw as many again.</p><p>${T('will', 'Will')} sets how much you can hold. A vigil, a blessing, or letting a beaten enemy go restores it.</p>` },
  name: { name: 'Name', icon: 'name', text: () => `<p>What is said of you. It opens doors: the castellan’s table, his tollhouse, his armoury. Some men on the road step aside for it.</p><p>It is also the measure of the life when it ends.</p>` },
  week: { name: 'The week', icon: 'week', text: () => `<p>The week is the turn. You plan one ${T('deed', 'deed')}, do your ${T('free', 'small business')} at once, and end the week.</p><p>Then the plan is settled, the world moves, and a report tells you how it went.</p><p>A year is ${W.YEAR} weeks, in four seasons of ${W.SEASON}. Its calendar comes round again, and each year is harder than the last.</p>` },
  deed: { name: 'Deed', icon: 'deed', kind: 'Takes the week', text: () => `<p>The main thing you do in a week. You <b>plan</b> it now; it is <b>settled when the week ends</b>, and the report shows how it went.</p><p>One deed a week. A second is possible by ${T('strain', 'pushing yourself')}.</p>` },
  bond: { name: 'Commitment', icon: 'bond', kind: 'Takes several weeks', text: () => `<p>Work, training, or a cure that runs for several weeks and <b>pays at the end</b>.</p><p>While it lasts you stay where you are. Each week you may let one week pass, or all of them at once, which stops whenever something happens.</p><p>You can walk away, on the terms each commitment states.</p>` },
  free: { name: 'Free act', icon: 'free', kind: 'Done at once', text: () => `<p>Small business that takes less than a week: buying, asking, a night’s vigil. It is <b>done the moment you choose it</b>, and you see the result at once.</p><p>Each is limited by its own nature: by stock, or to once a week, a season, or a year.</p>` },
  road: { name: 'Roads', icon: 'road', text: () => `<p>A <b>short road</b> is a free act: you arrive at once. One a week, and whatever you had planned at the old place is dropped.</p><p>A <b>long road</b> is the week’s ${T('deed', 'deed')}: you arrive when the week ends, and more can happen on the way.</p><p>${T('snow', 'Snow')} closes the hill pass and the thaw floods the ford.</p>` },
  check: { name: 'Check', icon: 'check', text: () => `<p>A risk. Two dice are thrown and one of your five attributes is added.</p><p><b class="good">Works</b>: the total reaches the target.<br><b style="color:var(--half)">Half works</b>: it falls short by 1 or 2, where a half measure is possible.<br><b class="bad">Fails</b>: anything less.</p><p>You see the odds before you commit, and can ${T('steel', 'steel yourself')} for +${W.PUSH}.</p>` },
  steel: { name: 'Steel yourself', icon: 'nerve', text: () => `<p>Spend 1 ${T('nerve', 'Nerve')} for +${W.PUSH} on a ${T('check', 'check')}. For a planned deed the Nerve is spent when the week ends.</p>` },
  strain: { name: 'Pushing yourself', icon: 'body', text: () => `<p>A second ${T('deed', 'deed')} in the same week. It costs ${W.STRAIN} ${T('body', 'Body')} when the week ends, before the deed is settled.</p>` },
  idle: { name: 'An idle week', icon: 'body', text: () => `<p>A week with no deed. Under a roof it mends ${W.IDLE} ${T('body', 'Body')}. You still pay for ${T('bread', 'bread and a roof')}.</p>` },
  bread: { name: 'Bread and a roof', icon: 'bread', text: () => `<p>What a week costs you in ${T('coin', 'coin')}: ${S ? W.bread(S) : 4} now. One more in the ${T('snow', 'snow')}, and one more for every year that passes.</p><p>Each ${T('companion', 'companion')} eats on top of that.</p><p>If you cannot pay, you go hungry: −3 ${T('body', 'Body')}.</p><p>${T('board', 'Board')} spares you the bread, but not the companions.</p>` },
  board: { name: 'Board', icon: 'bread', text: () => `<p>Most work feeds and houses you while it lasts, so those weeks cost you no ${T('bread', 'bread')}. The wage at the end is smaller for it.</p>` },
  might: { name: 'Might', icon: 'might', kind: 'Attribute', text: attrLine('might', 'Strength and weight. Every 2 points add <b>1 to what your attack cards deal</b>.') },
  finesse: { name: 'Finesse', icon: 'finesse', kind: 'Attribute', text: attrLine('finesse', 'Speed and a light hand. Every 2 points add <b>1 to what your guard cards block</b>.') },
  wits: { name: 'Wits', icon: 'wits', kind: 'Attribute', text: attrLine('wits', `Learning and a sharp eye. Every 2 points add <b>1 to your curses</b>: more ${T('hex', 'Hex')}, and a deeper weakening.`) },
  will: { name: 'Will', icon: 'will', kind: 'Attribute', text: attrLine('will', `Stubbornness. Every 2 points let you hold <b>1 more ${T('nerve', 'Nerve')}</b>, beyond the 2 everyone has.`) },
  presence: { name: 'Presence', icon: 'presence', kind: 'Attribute', text: attrLine('presence', `How a room turns when you enter it. Every 2 points add <b>1 to your ${T('companion', 'companions')}’ cards</b>.`) },
  wound: { name: 'Wound', icon: 'wound', kind: 'Burden', text: () => `<p>A dead card in your fight deck: it takes a place in your hand and does nothing.</p><p>You get one by losing ${F.WOUND_AT} or more ${T('body', 'Body')} in a single round. The infirmary and the relic at St. Orran’s mend them.</p>` },
  debt: { name: 'Debt', icon: 'debt', kind: 'Burden', text: () => `<p>What you owe the Creditor at Saltmere, and by when. Pay there, in full.</p><p>If the day passes, it finds you. A Debt <i>card</i> in your deck costs you 1 ${T('effort', 'Effort')} whenever it is drawn.</p>` },
  effort: { name: 'Effort', icon: 'effort', text: () => `<p>What you spend to play cards in a fight: ${F.EFFORT} each round. Unspent Effort is lost.</p>` },
  guard: { name: 'Guard', icon: 'guard', text: () => `<p>Guard absorbs an attack before your ${T('body', 'Body')} does. It is gone when the round ends, unless a card keeps it.</p>` },
  hex: { name: 'Hex', icon: 'hex', text: () => `<p>A curse that stays. At the end of every round the enemy loses Body equal to its Hex. It never fades.</p>` },
  weak: { name: 'Weakened', icon: 'hex', text: () => `<p>A weakened enemy’s attacks are lowered, for as many rounds as the number shows.</p>` },
  rumor: { name: 'Rumor', icon: 'rumor', text: () => `<p>Something the world knows and you did not. A rumor puts its dates on your calendar: a muster, a feast, a dark moon.</p><p>Taverns sell them, work brings them, and some are read off the gate when you first arrive.</p>` },
  snow: { name: 'Snow', icon: 'snow', text: () => `<p>Weeks 14 to 24 of every year. A long road costs 2 ${T('body', 'Body')}, the hill pass is shut until spring, and ${T('bread', 'bread')} costs 1 more.</p>` },
  companion: { name: 'Companion', icon: 'companion', text: () => `<p>Someone who travels with you. A companion is a card in your fight deck, made stronger by ${T('presence', 'Presence')}, and a mouth to feed every week.</p>` },
  gear: { name: 'Gear', icon: 'hand', text: () => `<p>Four places to carry something: hand, body, feet, and charm. One thing in each, and each does one clear thing.</p><p>A better piece replaces a worse one, and the old one is sold.</p><p>${T('rarity', 'Rarity')} shows in the colour.</p>` },
  rarity: { name: 'Rarity', icon: 'card', text: () => `<p><span class="t0">Common</span>, <span class="t1">Uncommon</span>, <span class="t2">Rare</span>. Cards and gear share the colours. The rarer, the stronger, and the harder to come by.</p>` },
  holding: { name: 'Holding', icon: 'holding', text: () => `<p>Something that is yours and stays where it is. The Thornford tollhouse pays 4 ${T('coin', 'coin')} every week, wherever you are.</p>` },
  clock: { name: 'Track', icon: 'clock', text: () => `<p>Something that fills a step at a time. A full track pays out, or comes due.</p>` },
  job: { name: 'Errand', icon: 'job', text: () => `<p>Work that pays when you reach another place by a set week. Taking it is free. Failing it has a price.</p>` },
  limit: { name: 'Limits', icon: 'limit', text: () => `<p>${T('free', 'Free acts')} and some deeds can only be done so often: once a week, a season, or a year, or while the stock lasts.</p>` },
  reavers: { name: 'The Reavers', icon: 'reavers', text: () => `<p>A band that moves along the roads, one place a week at most. The map shows its next two moves.</p><p>A place it holds is shut, and it will have seen you. The band is stronger every season. Break one, and a worse one comes up the river some weeks later.</p>${S && S.reavers.alive ? `<p>Strength now: <b>${S.reavers.lvl}</b>, Body ${F.FOES.reavers.body(S.reavers.lvl)}.</p>` : ''}` },
  salve: { name: 'Salve', icon: 'salve', text: () => `<p>A pot mends ${W.SALVE} ${T('body', 'Body')}, at any time outside a fight.</p>` },
  card: { name: 'Your fight deck', icon: 'card', text: () => `<p>What you can do in a fight. It grows with what you learn and find, and is fouled by ${T('wound', 'Wounds')} and ${T('debt', 'Debts')}.</p><p>Your attributes and ${T('gear', 'gear')} make its cards stronger. A smaller deck brings your best cards round more often.</p>` },
};

// ---- values with their symbols
const val = (k, text, cls) => `<span class="v ${cls || ''}" data-tip="t:${k}">${ic(k)} ${text}</span>`;
const coin = n => val('coin', n), bodyV = n => val('body', n);
function itemTip(id) { const I = W.ITEMS[id], cur = S && S.me.gear[I.slot];
  return tip(`<h4 class="t${I.tier}">${ic(SLOT_IC[I.slot], 't' + I.tier)}${esc(I.name)}</h4><span class="k">${W.SLOTS[I.slot]} · <span class="t${I.tier}">${TIER[I.tier]}</span></span><p><b>${esc(I.text)}</b></p>${cur && cur !== id ? `<p>Replaces your ${esc(W.ITEMS[cur].name)}.</p>` : ''}<p class="foot">${T('gear', 'One thing in each place.')}</p>`); }
function cardTip(id) { const K = F.CARDS[id]; return tip(`<h4 class="t${Math.min(K.tier, 3)}">${esc(K.name)}</h4><span class="k">${K.type === 'burden' ? 'Burden' : `${K.type} · ${F.TIERS[K.tier]} · ${K.cost} Effort`}</span><p><b>${esc(F.text(id, S && S.me))}</b></p>`); }
// one thing that happened or may happen, with its symbol
function fxOne(it) { if (it.say != null) return `<span>${esc(it.say)}</span>`; const n = it.n, c = n > 0 ? 'up' : 'dn';
  switch (it.k) {
    case 'coin': case 'body': case 'nerve': case 'name': return val(it.k, `${sg(n)} ${{ coin: 'coin', body: 'Body', nerve: 'Nerve', name: 'Name' }[it.k]}`, c);
    case 'max': return val('max', `${sg(n)} greatest Body`, c);
    case 'attr': return val(it.id, `${sg(n)} ${W.ATTRS[it.id]}`, c);
    case 'mend': return val('wound', n > 1 ? 'every Wound mended' : 'a Wound mended', 'up');
    case 'item': return `<span class="v t${W.ITEMS[it.id].tier}" ${itemTip(it.id)}>${ic(SLOT_IC[W.ITEMS[it.id].slot], 't' + W.ITEMS[it.id].tier)} ${esc(W.ITEMS[it.id].name)}</span>`;
    case 'salve': return val('salve', 'a pot of salve');
    case 'rumor': return it.text ? `<span>${ic('rumor')} <i>“${esc(it.text)}”</i></span>` : val('rumor', n > 1 ? `${n} rumors` : 'a rumor');
    case 'comp': return val('companion', `${esc(W.COMPS[it.id].name)} joins you`);
    case 'holding': return val('holding', 'the Thornford tollhouse');
    case 'card': return val('card', 'a card to choose');
    case 'shed': return val('card', 'lay one card down for good');
    case 'find': return `<span>${n > 1 ? 'a find: silver, a blade, or something stranger' : 'a small find'}</span>`;
    case 'clock': return val('clock', `${esc(W.CLOCKS[it.id].name)} ${it.of ? `${it.at} of ${it.of}` : sg(n)}`);
    case 'fight': return `<span class="v dn">${ic('fight')} a fight: ${esc(F.FOES[it.foe].name)}</span>`;
    case 'deed': return `<span class="v gold">${ic('name')} ${esc(it.text)}</span>`; }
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
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieHtml = (v, sm) => `<div class="die ${sm ? 'sm' : ''}" role="img" aria-label="${v}">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<span class="${PIPS[v].includes(i) ? 'p' : ''}"></span>`).join('')}</div>`;
const VERD = { win: 'It works', half: 'Half works', lose: 'It fails' };
// a thrown check, shown: the dice, what was added, the total against the target, the verdict
function thrown(R, sm) { const total = R.dice[0] + R.dice[1] + R.add; return `<div class="dice">${R.dice.map(v => dieHtml(v, sm)).join('')}<span>+ ${R.add} ${T(R.attr, W.ATTRS[R.attr])}${R.pushed ? ` with ${T('nerve', 'Nerve')}` : ''} = <b class="num">${total}</b> against ${R.target}</span><span class="verd ${R.grade}">${VERD[R.grade]}</span></div>`; }
// the chances of a check, as a bar and three numbers
function oddsBar(o) { return `<span class="odd"><span class="ob"><i style="width:${o.win}%"></i><u style="width:${o.half}%"></u></span><span><b class="good">${o.win}%</b>${o.half ? ` · <b style="color:var(--half)">${o.half}%</b>` : ''} · <b class="bad">${o.lose}%</b></span></span>`; }
function checkRows(c) { return `<div class="rows"><b>The throw</b><span>${ic('check')} two dice + ${T(c.attr, W.ATTRS[c.attr])} ${c.have}${c.odds.luck ? ` + ${c.odds.luck} from your charm` : ''}${c.odds.add - c.have - c.odds.luck > 0 ? ` + ${W.PUSH} ${T('nerve', 'Nerve')}` : ''}, against <b>${c.target}</b></span>
  <b class="w">Works · ${c.odds.win}%</b><span>${fx(c.win, 'no harm done')}</span>${c.half ? `<b class="h">Half · ${c.odds.half}%</b><span>${fx(c.half)}</span>` : ''}<b class="l">Fails · ${c.odds.lose}%</b><span>${fx(c.lose)}</span></div>`; }

function save() { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) {} }
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 2 && s.me && W.HEROES[s.me.id] ? s : null; } catch (e) { return null; } }

function setup() { return head() + `
  <ol class="rules">
    <li><b>The week is the turn.</b> Plan one ${T('deed', 'deed')}, do your ${T('free', 'small business')} at once, and end the week. A report tells you how everything went.</li>
    <li><b>Three kinds of action.</b> A ${T('deed', 'deed')} takes the week. A ${T('bond', 'commitment')} takes several and pays at the end. A ${T('free', 'free act')} is done at once and is limited by its own nature.</li>
    <li><b>Things have a place and a date</b>, and the calendar comes round every year: harvest, fair, snow, thaw. You cannot be everywhere.</li>
    <li><b>A risk shows its odds first</b>, and can work, half work, or fail. See ${T('check', 'checks')}.</li>
    <li><b>You grow three ways:</b> better cards, higher attributes, and ${T('gear', 'gear')}. Each attribute strengthens one kind of card in a fight.</li>
    <li><b>Nothing ends the life but death.</b> Every year costs more, and the ${T('reavers', 'reavers')} grow stronger. Hover over anything <span class="term">underlined</span>, any symbol, or any action to have it explained.</li>
  </ol>
  <div class="lab" style="margin-bottom:8px">Who are you</div>
  <div class="heroes">${Object.entries(W.HEROES).map(([id, H]) => `<button class="hero" data-hero="${id}">
    <img class="px" src="img/${id}.png" width="96" height="128" alt="">
    <span><span class="name">${esc(H.name)}</span><br><span class="line">${esc(H.line)}</span><span class="way">${esc(H.way)}</span>
      <small class="st">${val('body', `Body ${H.body}`)}${val('coin', `${H.coin} coin`)}${val('nerve', `Nerve ${2 + Math.floor(H.attr.will / 2)}`)}</small>
      <small class="st">${Object.keys(W.ATTRS).map(k => val(k, `${W.ATTRS[k]} ${H.attr[k]}`)).join('')}</small>
      <small>${esc(H.trait)}</small><small><span class="lab">Fight deck</span>${names(H.deck)}</small></span></button>`).join('')}</div>`; }

// ---- the map
const ICON = { 'Hamlet': 'M4 18v-5l4-3 4 3v5z M13 18v-4l3.5-2.5L20 14v4z', 'Market town': 'M3 19v-6l4-3 4 3v6z M11 19V8l4.5-3.5L20 8v11z M14.5 19v-4h2v4', 'Crossing': 'M2 15h20 M5 15c0-6 14-6 14 0 M7.5 15v4 M16.5 15v4',
  'Keep': 'M6 20V8h2.4V5.5h2.4V8h2.4V5.5h2.4V8H18v12z M11 20v-4.5h2V20', 'Abbey': 'M5 20v-8l7-5 7 5v8z M12 7V2.5 M10 4.3h4 M10.6 20v-4.5h2.8V20', 'Barrow': 'M2 19c3-10 17-10 20 0z M10.5 14v-3h3v3' };
const TERRAIN = `<path class="water" d="M566 30C540 120 520 210 500 290S430 372 396 398"/>
  <path class="land" d="M240 96q10-14 20 0M262 104q10-14 20 0M318 100q10-14 20 0M224 44q9-12 18 0M344 46q9-12 18 0M150 80q10-14 20 0M40 150q10-14 20 0M60 86q9-12 18 0"/>
  <path class="land" d="M250 286h26M258 294h30M330 282h24M322 292h30M240 302h22M344 268h18"/>
  <path class="land" d="M410 362l5-12 5 12M426 370l5-12 5 12M500 368l5-12 5 12M516 356l5-12 5 12M394 346l5-12 5 12M534 344l5-12 5 12M420 300l5-12 5 12"/>
  <path class="land" d="M56 352h36M50 362h44M64 372h34M150 356h30M144 366h36M40 300h26"/>
  <path class="land" d="M540 150q10-14 20 0M556 96q9-12 18 0M440 70q10-14 20 0M380 84q10-14 20 0M400 70q9-12 18 0"/>`;
function arrow(a, b, cls) { const d = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, ox = -uy * 9, oy = ux * 9;
  return `<line class="threat ${cls}" marker-end="url(#ah)" x1="${a.x + ux * 26 + ox}" y1="${a.y + uy * 26 + oy}" x2="${b.x - ux * 30 + ox}" y2="${b.y - uy * 30 + oy}"/>`; }
function mapSvg() { const P = W.places(S), by = Object.fromEntries(P.map(p => [p.id, p])), r = S.reavers; let s = '';
  for (const e of W.roads(S)) { if (!e.shown) continue; const a = by[e.a], b = by[e.b], hot = a.here || b.here ? 'hot' : '', mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, lab = e.closed ? 'shut' : e.kind;
    s += `<line class="road ${e.kind} ${hot} ${e.closed ? 'shut' : ''}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><g class="rd ${hot} ${e.closed ? 'shut' : ''}" transform="translate(${mx},${my})" ${tip(`<h4>${ic('road')}${e.kind === 'short' ? 'A short road' : 'A long road'}</h4><p>${e.kind === 'short' ? 'Taken at once, as a free act. One a week.' : 'The week’s deed: you arrive when the week ends.'}</p>${e.tag === 'ford' ? '<p>It crosses the ford, which floods in the thaw.</p>' : ''}${e.tag === 'pass' ? '<p>It crosses the hill pass, which is shut all winter.</p>' : ''}${e.closed ? `<div class="no">${esc(e.closed)}</div>` : ''}<p class="foot">${T('road', 'About roads')}</p>`)}><rect x="-19" y="-8.500" width="38" height="17" rx="2"/><text y="3.500">${lab.toUpperCase()}</text></g>`; }
  const cur = by[W.LINE[r.cur.i]], n1 = by[W.LINE[r.plan[0].i]], n2 = by[W.LINE[r.plan[1].i]];
  if (r.alive && cur.shown && n1.shown && n1 !== cur) s += arrow(cur, n1, '');
  if (r.alive && n1.shown && n2.shown && n2 !== n1) s += arrow(n1, n2, 'far');
  for (const p of P) { if (!p.shown) continue; const mk = p.marks.slice(0, 2).join(' · ') + (p.marks.length > 2 ? ' …' : '');
    s += `<g class="node ${p.here ? 'here' : ''} ${p.known ? '' : 'dim'} ${p.way && !p.way.closed ? 'near' : ''} ${sel === p.id ? 'sel' : ''}" data-place="${p.id}" transform="translate(${p.x},${p.y})" tabindex="0" role="button" aria-label="${esc(p.known ? p.name : 'An unknown place')}">
      <circle r="19"/>${p.known ? `<path class="pic" d="${ICON[p.kind]}" transform="translate(-12,-12.5)"/>` : '<text class="q" y="6">?</text>'}
      <text class="nm" y="38">${p.known ? esc(p.name) : 'Unknown'}</text>${mk ? `<text class="mk" y="53">${esc(mk)}</text>` : ''}
      ${p.here ? '<path class="you" d="M0-40l6.5 8.5-6.5 8.5-6.5-8.5z"/>' : ''}${p.reavers ? '<path class="rv" d="M17-34v20M17-34h15l-4.5 5.5 4.5 5.5H17z"/>' : ''}${p.mine ? '<path class="own" d="M-25-20l5-5 5 5-5 5z"/>' : ''}</g>`; }
  return `<svg viewBox="0 0 600 400" class="mapsvg" role="img" aria-label="The country around you"><defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0l10 5-10 5z" fill="#c5544c"/></marker></defs>${TERRAIN}${s}</svg>`; }
function roadBtn(r) { if (!r) return '<span class="habit">No road from here.</span>'; if (r.off) return `<span class="bad">${esc(r.off)}</span>`;
  return r.kind === 'short' ? `<button class="go" data-go="${r.to}">${ic('road')} Take the short road now</button>` : `<button class="${r.planned >= 0 ? 'on' : 'go'}" data-plan="${r.key}">${ic('road')} ${r.planned >= 0 ? 'Planned ✓' : 'Plan the long road'}</button>`; }
function placeInfo() { const p = W.places(S).find(q => q.id === sel); if (!p || p.here) return `<div class="info">${W.raided(S) ? '<span class="bad">The reavers are here.</span> ' : ''}Select a place on the map to see what you know of it.</div>`;
  const P = W.PLACES[p.id], go = roadBtn(W.routes(S).find(r => r.to === p.id));
  if (!p.known) return `<div class="info"><span class="name">A road leads on</span><br>Nobody has told you what lies at the end of it.<br>${go}</div>`;
  const has = p.seen ? W.ACTS[p.id].filter(D => !D.when || D.when(S)).map(D => fnv(D.name, S)).join(' · ') : 'You know it by name only.';
  return `<div class="info"><span class="name">${esc(P.name)}</span> <span class="lab">${P.kind}</span>${p.reavers ? ' <span class="bad">· the reavers hold it</span>' : p.reaversNext ? ' <span class="bad">· the reavers come next week</span>' : ''}<br><span class="line">${esc(P.line)}</span><br><small>${esc(has)}</small><br>${go}</div>`; }

// ---- the week
const KIND = { deed: ['deed', 'Deed', 'takes the week'], bond: ['bond', 'Commitment', 'several weeks'], free: ['free', 'Free act', 'done at once'] };
const perText = l => l.per === 'ever' ? 'once only' : l.n === 1 ? `once a ${l.per}` : `${l.left} of ${l.n} left this ${l.per}`;
// everything about one action, for its hover box
function actTip(a) { const K = KIND[a.kind], rows = [];
  if (a.cost) rows.push(['Price', `${coin(a.cost)}${a.kind === 'free' ? '' : ', paid when planned, returned if you change your mind'}`]);
  if (a.kind === 'bond') rows.push(['Lasts', a.weeks ? `${ic('week')} ${plural(a.weeks, 'week')}, and you stay here for them` : `${ic('week')} week by week, until you are whole or walk away`]);
  if (a.board) rows.push(['Board', `${ic('bread')} ${T('board', 'you are fed')}: no bread to buy while it lasts`]);
  if (a.each && a.each.length) rows.push(['Each week', fx(a.each)]);
  if (a.done && a.done.length) rows.push(['At the end', fx(a.done)]);
  if (a.turns) rows.push(['On the way', 'things may happen, for better or worse']);
  if (a.quit) rows.push(['Walk away', a.quitPer ? `${coin(a.quitPer)} for each week done` : fx(a.quit, 'you leave with nothing')]);
  if (a.gains && !a.job) rows.push([a.kind === 'free' ? 'At once' : 'When the week ends', fx(a.gains)]);
  if (a.job) rows.push(['Deliver to', `${esc(W.PLACES[a.job.to].name)}, by the end of week ${a.job.by}`], ['On arrival', fx(a.job.fx)], ['If you fail', fx(a.job.lapse)]);
  if (a.foe) { const Fo = F.FOES[a.foe.id]; rows.push(['A fight', `${ic('fight')} ${esc(Fo.name)}, ${ic('body')} Body ${Fo.body(a.foe.lvl)}`], ['Its way', esc(Fo.habit)], ['If you win', fx(a.foe.win, 'you live')]); }
  if (a.limit) rows.push(['Limit', `${ic('limit')} ${perText(a.limit)}`]);
  if (a.rests) rows.push(['Afterwards', `not offered again for ${plural(a.rests, 'week')}`]);
  if (a.until) rows.push(['Offered', a.until === S.week ? 'this week only' : `until the end of week ${a.until}`]);
  const body = rows.length ? `<div class="rows">${rows.map(r => `<b>${r[0]}</b><span>${r[1]}</span>`).join('')}</div>` : '';
  const checks = a.check ? checkRows(a.check) : a.ways ? a.ways.map(w => `<p style="margin-top:9px"><b>${esc(w.label)}</b></p>${w.attr ? checkRows(w) : `<div class="rows"><b class="w">Sure</b><span>${fx(w.sure)}</span></div>`}`).join('') : '';
  const strain = a.strain && !a.off ? `<p>${ic('body')} A second deed this week means ${T('strain', 'pushing yourself')}: −${W.STRAIN} Body.</p>` : '';
  return tip(`<h4>${ic(K[0])}${esc(a.name)}</h4><span class="k">${T(K[0], K[1])} · ${K[2]}</span><p>${esc(a.text)}</p>${body}${checks}${strain}${a.off ? `<div class="no">${esc(a.off)}</div>` : ''}`); }
// a free act: a small tile, two to a row. The price sits on the button, and the rest is in the hover box.
function smallTile(a) { const I = a.item && W.ITEMS[a.item], nm = I ? I.name : a.name;
  const chips = (a.limit && !I ? `<span class="chip" data-tip="t:limit">${ic('limit')}${perText(a.limit)}</span>` : '') + (a.until ? `<span class="chip hot">${a.until === S.week ? 'this week only' : 'until week ' + a.until}</span>` : '') + (a.offer ? '<span class="chip gold">passing</span>' : '') + (a.fair ? '<span class="chip cool">the fair</span>' : '');
  const out = a.off ? `<div class="out no">${esc(a.off)}</div>` : I ? `<div class="tx">${esc(I.text)}</div>` : a.check ? `<div class="out">${ic('check')} ${T(a.check.attr, W.ATTRS[a.check.attr])} ${a.check.have} against ${a.check.target} ${oddsBar(a.check.odds)}</div>` : a.job ? `<div class="out">${ic('job')} ${fx(a.job.fx)} at ${esc(W.PLACES[a.job.to].name)}, by week ${a.job.by}</div>` : a.gains && a.gains.length ? `<div class="out">→ ${fx(a.gains)}</div>` : `<div class="tx">${esc(a.text)}</div>`;
  const label = a.check ? 'Try' : a.job ? 'Take it' : I || /^Buy/.test(a.name) ? 'Buy' : a.cost ? 'Pay' : 'Do it';
  return `<div class="act free sm ${a.off ? 'off' : ''}"><div>${ic(I ? SLOT_IC[I.slot] : 'free', I ? 't' + I.tier : '')} <span class="nm more ${I ? 't' + I.tier : ''}" ${actTip(a)}>${esc(nm)}</span> <span class="chips" style="margin-left:4px;vertical-align:middle">${chips}</span></div>${out}<div class="do"><button class="${a.off ? '' : 'go'}" data-act="${a.key}" ${a.off ? 'disabled' : ''}>${label}<small>${a.cost ? `${ic('coin')} ${a.cost}` : 'at once'}</small></button></div></div>`; }
function tile(a) { if (a.kind === 'free') return smallTile(a); const K = KIND[a.kind], planned = a.planned >= 0;
  const chips = (a.cost ? `<span class="chip gold" data-tip="t:coin">${ic('coin')}${a.cost}</span>` : '') + (a.kind === 'bond' && a.weeks ? `<span class="chip cool" data-tip="t:bond">${ic('week')}${plural(a.weeks, 'week')}</span>` : '') + (a.board ? `<span class="chip" data-tip="t:board">${ic('bread')}fed</span>` : '')
    + (a.limit && !a.item ? `<span class="chip" data-tip="t:limit">${ic('limit')}${perText(a.limit)}</span>` : '') + (a.until ? `<span class="chip hot">${a.until === S.week ? 'this week only' : 'until week ' + a.until}</span>` : '') + (a.offer ? '<span class="chip gold">passing</span>' : '') + (a.fair ? '<span class="chip cool">the fair</span>' : '') + (a.strain && !a.off && !planned ? `<span class="chip hot" data-tip="t:strain">${ic('body')}push −${W.STRAIN}</span>` : '');
  let out = '';
  if (a.off) out = `<div class="out no">${esc(a.off)}</div>`;
  else if (a.check) out = `<div class="out">${ic('check')} ${T(a.check.attr, W.ATTRS[a.check.attr])} ${a.check.have} against ${a.check.target} ${oddsBar(a.check.odds)} → ${fx(a.check.win, 'no harm done')}</div>`;
  else if (a.foe) out = `<div class="out">${ic('fight')} A fight: ${esc(F.FOES[a.foe.id].name)}, Body ${F.FOES[a.foe.id].body(a.foe.lvl)} → ${fx(a.foe.win, 'you live')}</div>`;
  else if (a.kind === 'bond') out = `<div class="out">${a.each && a.each.length ? `Each week: ${fx(a.each)}. ` : ''}${a.done && a.done.length ? `At the end: ${fx(a.done)}` : ''}</div>`;
  else if (a.job) out = `<div class="out">${ic('job')} → ${fx(a.job.fx)} at ${esc(W.PLACES[a.job.to].name)}, by week ${a.job.by}</div>`;
  else if (a.ways) out = `<div class="out">→ ${fx(a.ways[0].attr ? a.ways[0].win : a.ways[0].sure)}</div>`;
  else if (a.gains && a.gains.length) out = `<div class="out">→ ${fx(a.gains)}</div>`;
  const clocks = a.clocks.map(c => `<span class="clk ${c.bad ? 'bad' : ''}" data-tip="t:clock">${ic('clock')} ${c.name} ${Array.from({ length: c.of }, (_, i) => `<i class="${i < c.n ? 'on' : ''}"></i>`).join('')}</span>`).join('');
  let btn;
  if (a.ways) btn = a.ways.map(w => `<button class="${planned && a.way === w.i ? 'on' : ''}" data-plan="${a.key}" data-way="${w.i}" ${a.off ? 'disabled' : ''}>${esc(w.label)}${planned && a.way === w.i ? ' ✓' : ''}<small>${w.attr ? `${W.ATTRS[w.attr]} ${w.target} · ${w.odds.win}%` : 'sure'}</small></button>`).join('');
  else if (a.kind === 'free') btn = `<button class="${a.off ? '' : 'go'}" data-act="${a.key}" ${a.off ? 'disabled' : ''}>${a.check ? 'Try' : a.job ? 'Take it' : a.cost ? 'Buy' : 'Do it'}<small>at once</small></button>`;
  else if (a.under != null) btn = `<button class="on" disabled>Under way<small>${a.weeks ? `week ${a.under + 1} of ${a.weeks}` : `week ${a.under + 1}`}</small></button>`;
  else btn = `<button class="${planned ? 'on' : a.off ? '' : 'go'}" data-plan="${a.key}" ${a.off ? 'disabled' : ''}>${planned ? 'Planned ✓' : a.kind === 'bond' ? 'Commit' : 'Plan'}<small>${planned ? 'click to drop' : a.off ? 'not now' : a.strain ? `push: −${W.STRAIN} Body` : a.kind === 'bond' ? (a.weeks ? plural(a.weeks, 'week') : 'week by week') : 'this week'}</small></button>`;
  return `<div class="act ${a.kind} ${a.off ? 'off' : ''} ${planned ? 'planned' : ''}"><div>${ic(a.item ? SLOT_IC[W.ITEMS[a.item].slot] : K[0], a.item ? 't' + W.ITEMS[a.item].tier : K[0])} <span class="nm more ${a.item ? 't' + W.ITEMS[a.item].tier : ''}" ${actTip(a)}>${esc(a.name)}</span> <span class="chips" style="margin-left:6px;vertical-align:middle">${chips}</span></div><div class="tx">${esc(a.text)}</div>${out}${clocks ? `<div class="tx">${clocks}</div>` : ''}<div class="do">${btn}</div></div>`; }
function roadTile(r) { const nm = r.name || 'a place you have not seen', planned = r.planned >= 0, long = r.kind === 'long';
  const warn = (r.reavers ? '<span class="bad">The reavers hold it.</span> ' : r.reaversNext ? '<span class="bad">The reavers come there next week.</span> ' : '') + (r.body ? `Snow: ${val('body', '−' + r.body + ' Body', 'dn')}. ` : '');
  const btn = long ? `<button class="${planned ? 'on' : r.off ? '' : 'go'}" data-plan="${r.key}" ${r.off ? 'disabled' : ''}>${planned ? 'Planned ✓' : 'Plan'}<small>${planned ? 'click to drop' : r.off ? 'not now' : r.strain ? `push: −${W.STRAIN} Body` : 'the week’s deed'}</small></button>` : `<button class="${r.off ? '' : 'go'}" data-go="${r.to}" ${r.off ? 'disabled' : ''}>Go now<small>${r.off ? 'not now' : 'at once'}</small></button>`;
  return `<div class="act road sm ${r.off ? 'off' : ''} ${planned ? 'planned' : ''}">
    <div>${ic('road')} <span class="nm more" ${tip(`<h4>${ic('road')}To ${esc(nm)}</h4><span class="k">${long ? `${T('deed', 'Deed')} · the long road takes the week` : `${T('free', 'Free act')} · a short road, taken at once`}</span><p>${long ? 'You set out now and arrive when the week ends. Nearly half the time, something happens on the way.' : 'You are there at once. One short road a week, and whatever you planned here is dropped. Now and then something happens on the way.'}</p>${r.tag === 'ford' ? '<p>It crosses the ford, which floods in the thaw.</p>' : ''}${r.tag === 'pass' ? '<p>It crosses the hill pass, shut all winter.</p>' : ''}${r.off ? `<div class="no">${esc(r.off)}</div>` : ''}<p class="foot">${T('road', 'About roads')}</p>`)}>To ${esc(nm)}</span> <span class="chips" style="margin-left:4px;vertical-align:middle"><span class="chip ${long ? 'cool' : ''}">${long ? `${ic('week')}long road` : 'short road'}</span></span></div>${r.off ? `<div class="out no">${esc(r.off)}</div>` : warn ? `<div class="tx">${warn}</div>` : ''}<div class="do">${btn}</div></div>`; }

function planPanel(acts) { const P = W.plans(S), m = S.me, bound = S.bound, keep = W.upkeep(S), fed = W.boarded(S);
  const slot = (p, i) => { if (!p) { const msg = i === 0 ? 'Nothing planned. Choose a deed, a commitment, or a long road, or let the week go by idle.' : m.body <= W.STRAIN ? 'You are too spent for a second deed.' : `A second deed, if you ${T('strain', 'push yourself')}: ${val('body', '−' + W.STRAIN + ' Body', 'dn')}.`; return `<div class="slot empty"><span class="n">${i + 1}</span><span>${msg}</span></div>`; }
    if (p.bond) return `<div class="slot full"><span class="n">${ic('bond')}</span><div><span class="nm">${esc(p.name)}</span><div class="sm">${p.of ? `Week ${p.n + 1} of ${p.of}` : `Week ${p.n + 1}`}${p.board ? ` · ${T('board', 'fed')}` : ''}${p.each && p.each.length ? ` · each week: ${fx(p.each)}` : ''}${p.done.length ? ` · at the end: ${fx(p.done)}` : ''}</div>${p.of ? `<div class="bar gold"><i style="width:${100 * p.n / p.of}%"></i></div>` : ''}
      <div class="btns"><button data-do="walk" ${tip(`<h4>Walk away</h4><p>You leave now, after ${plural(p.n, 'week')}, and are free to plan and travel again.</p><div class="rows"><b>You get</b><span>${fx(p.quit, 'nothing')}</span></div>`)}>Walk away</button></div></div></div>`;
    if (p.gone) return `<div class="slot full"><span class="n">${i + 1}</span><div><span class="nm">${esc(p.name)}</span><div class="sm bad">The chance is gone.</div><div class="btns"><button class="x" data-unplan="${i}">Drop ×</button></div></div></div>`;
    const a = acts.find(x => x.key === p.key), c = p.check;
    const sm = p.road ? `${ic('road')} You arrive when the week ends.` : c ? `${ic('check')} ${p.wayLabel ? esc(p.wayLabel) + ': ' : ''}${T(c.attr, W.ATTRS[c.attr])} ${c.have}${p.push ? ` + ${W.PUSH}` : ''} against ${c.target} ${oddsBar(c.odds)}` : a && a.foe ? `${ic('fight')} A fight: ${esc(F.FOES[a.foe.id].name)}` : p.kind === 'bond' ? `${ic('bond')} ${p.weeks ? `The first of ${plural(p.weeks, 'week')}.` : 'Week by week.'}` : a && a.gains ? `→ ${fx(a.gains)}` : '';
    return `<div class="slot full"><span class="n">${i + 1}</span><div><span class="nm ${a ? 'more' : ''}" ${a ? actTip(a) : ''}>${esc(p.name)}</span>${p.cost ? ` <span class="chip gold">${ic('coin')}${p.cost} paid</span>` : ''}${i === 1 ? ` <span class="chip hot">${ic('body')}−${W.STRAIN} push</span>` : ''}<div class="sm">${sm}</div>
      <div class="btns">${c ? `<button class="${p.push ? 'on' : ''}" data-steel="${i}" ${p.canPush ? '' : 'disabled'} data-tip="t:steel">${ic('nerve')} ${p.push ? 'Steeled ✓' : `Steel · +${W.PUSH}`}</button>` : ''}<button class="x" data-unplan="${i}">Drop ×</button></div></div></div>`; };
  const idle = !P[0] && !P[1], roof = W.PLACES[S.at].roof && !W.raided(S);
  const fore = [`<span data-tip="t:bread">${ic('bread')} ${fed ? (keep ? `Fed by your work; your companions cost ${coin('−' + keep)}` : 'Fed by your work') : `Bread and a roof ${val('coin', '−' + keep, m.coin < keep ? 'dn' : '')}${m.coin < keep ? ' <b class="bad">which you cannot pay: −3 Body</b>' : ''}`}</span>`,
    idle ? `<span data-tip="t:idle">${ic('body')} ${roof ? (m.body >= m.max ? 'Idle: you are whole, so it mends nothing' : `Idle: mends ${val('body', '+' + Math.min(W.IDLE, m.max - m.body) + ' Body', 'up')}`) : 'Idle: mends nothing here'}</span>` : '',
    m.holding ? `<span data-tip="t:holding">${ic('holding')} The tollhouse pays ${val('coin', '+4', 'up')}</span>` : ''].filter(Boolean).join('');
  return `<div class="plan"><div class="ph"><span class="lab term" style="color:var(--acc2)" data-tip="t:week">${ic('week')} This week’s plan</span><span class="habit">${bound ? 'You are committed here. Small business is still yours to do.' : 'Settled when you end the week. Free acts and short roads happen at once.'}</span></div>
    <div class="slots">${slot(P[0], 0)}${slot(P[1], 1)}</div>
    <div class="endrow"><div class="fore">${fore}</div><div class="eb">${P[0] && (P[0].bond || P[0].kind === 'bond') ? `<button data-do="auto" ${tip(`<h4>${ic('bond')}Until it is done</h4><p>Lets the weeks of the commitment pass one after another, and shows one report for all of them.</p><p>It stops at once if something happens: an event, a fight, or the reavers on their way to you.</p>`)}>Until it is done${(P[0].of || P[0].weeks) ? ` · ${plural((P[0].of || P[0].weeks) - (P[0].n || 0), 'week')}` : ''}</button>` : ''}
      <button class="go" data-do="week">${ic('week')} End the week</button></div></div></div>`; }

function week() { const m = S.me, H = W.HEROES[m.id], P = W.PLACES[S.at], cal = W.calendar(S), acts = W.actions(S), routes = W.routes(S), r = S.reavers, wounds = F.wounds(S), debts = m.deck.filter(c => c === 'debt').length, M = F.mods(m);
  const w = W.woy(S), y = W.year(S), nm = W.nerveMax(S), keep = W.upkeep(S);
  const top = `<div class="top">
    <div><div class="lab">The week</div><span class="big" data-tip="t:week">${ic('week')}Week ${w}</span> <small>${W.SEASONS[W.season(S)]} · year ${y}</small></div>
    <div><div class="lab">Body</div><div class="bar own"><i style="width:${Math.max(0, 100 * m.body / m.max)}%"></i></div><span class="num" data-tip="t:body">${ic('body')} ${m.body} / ${m.max}</span>${wounds ? ` · <span class="bad" data-tip="t:wound">${ic('wound')} ${plural(wounds, 'Wound')}</span>` : ''}</div>
    <div><div class="lab">Nerve</div><span class="big" data-tip="t:nerve">${ic('nerve')}<span class="pips">${'<i></i>'.repeat(m.nerve)}${'<i class="off"></i>'.repeat(Math.max(0, nm - m.nerve))}</span></span></div>
    <div><div class="lab">Coin</div><span class="big" data-tip="t:coin">${ic('coin')}${m.coin}</span></div>
    <div><div class="lab">Name</div><span class="big" data-tip="t:name">${ic('name')}${m.name}</span></div>
    <div><div class="lab">The week costs</div><span class="big" data-tip="t:bread">${ic('bread')}${keep ? '−' + keep : '0'}</span> <small>${W.boarded(S) ? 'fed by your work' : 'bread and a roof'}</small></div></div>`;
  const cells = Array.from({ length: W.HORIZON }, (_, i) => { const wk = S.week + i, wy = (wk - 1) % W.YEAR + 1, se = seasonOf(wk), on = cal.filter(c => c.from <= wk && c.to >= wk), marks = on.filter(c => c.date !== 'snow' && (c.from === wk || i === 0));
    const icn = c => c.job ? 'job' : c.date === 'snow' ? 'snow' : c.id === 'debt' ? 'debt' : c.bad ? 'limit' : 'name';
    const rv = r.alive && i === 1 && W.LINE[r.plan[0].i] === S.at ? `<em class="bad">${ic('reavers')}Reavers</em>` : '';
    return `<div class="s${se} ${i === 0 ? 'now' : ''} ${(wy - 1) % W.SEASON === 0 ? 'first' : ''}" ${!on.length ? '' : tip(`<h4>${ic('week')}Week ${wy}</h4><span class="k">${W.SEASONS[se]} · year ${Math.floor((wk - 1) / W.YEAR) + 1}${i === 0 ? ' · this week' : ` · in ${plural(i, 'week')}`}</span>${on.length ? on.map(c => `<p><b>${esc(c.label)}</b>${c.place ? ` · ${esc(W.PLACES[c.place].name)}` : ''}${c.from !== c.to ? ` · weeks ${(c.from - 1) % W.YEAR + 1}–${(c.to - 1) % W.YEAR + 1}` : ''}<br>${esc(c.text)}</p>`).join('') : '<p>Nothing you know of.</p>'}`)}>
      <span class="n"><span>${wy}</span><span>${(wy - 1) % W.SEASON === 0 || i === 0 ? W.SEASONS[se] : ''}</span></span>${rv}${marks.slice(0, rv ? 1 : 2).map(c => `<em class="${c.bad ? 'bad' : c.job ? 'job' : ''}">${ic(icn(c))}${esc(c.short)}</em>`).join('')}${on.some(c => c.date === 'snow') && marks.length < 2 && !rv ? `<em style="color:#b8d4ea">${ic('snow')}${i === 0 || wy === 14 ? 'Snow' : ''}</em>` : ''}</div>`; }).join('');
  const where = i => { const p = W.places(S).find(q => q.id === W.LINE[i]); return p.known ? W.PLACES[p.id].name : p.shown ? 'a place you have not seen' : 'somewhere beyond your map'; };
  const rv = r.alive ? `<div class="bad"><b data-tip="t:reavers">${ic('reavers')} The reavers</b> · strength ${r.lvl}<small>At ${where(r.cur.i)} now. ${r.plan[0].i === r.cur.i ? 'They stay' : `They move to ${where(r.plan[0].i)}`} next week, and ${r.plan[1].i === r.plan[0].i ? 'stay there' : `on to ${where(r.plan[1].i)}`} the week after.</small></div>` : `<div><b data-tip="t:reavers">${ic('reavers')} No reavers</b><small>The band is broken. Another will come up the river before long.</small></div>`;
  const wkTxt = c => c.from <= S.week && c.to >= S.week ? (c.to === S.week ? 'This week' : `Now, until week ${(c.to - 1) % W.YEAR + 1}`) : c.from === c.to ? `Week ${(c.from - 1) % W.YEAR + 1}` : `Weeks ${(c.from - 1) % W.YEAR + 1}–${(c.to - 1) % W.YEAR + 1}`;
  const coming = cal.map(c => `<div class="${c.bad ? 'bad' : c.job ? 'job' : ''}"><b>${wkTxt(c)} · ${esc(c.label)}</b>${c.place ? ` · ${esc(W.PLACES[c.place].name)}` : ''}<small>${esc(c.text)}${c.fx ? ' ' + fx(c.fx) : ''}</small></div>`).join('');
  const eff = { might: M.atk - (m.kit.atk || 0), finesse: M.grd - (m.kit.grd || 0), wits: M.hex, will: Math.floor(m.attr.will / 2), presence: M.comp }, effLab = { might: 'atk', finesse: 'grd', wits: 'hex', will: 'nerve', presence: 'comp' };
  const gear = Object.keys(W.SLOTS).map(s => { const id = m.gear[s], I = id && W.ITEMS[id]; return I ? `<div class="g${I.tier}" ${itemTip(id)}>${ic(SLOT_IC[s], 't' + I.tier)}<b class="t${I.tier}">${esc(I.name)}</b><small>${esc(I.text)}</small></div>` : `<div data-tip="t:gear">${ic(SLOT_IC[s])}<b>${W.SLOTS[s]}</b><small>Empty</small></div>`; }).join('');
  const carry = [
    !S.debt.paid ? `<div class="bad"><b data-tip="t:debt">${ic('debt')} A debt</b> · ${coin(S.debt.owed)} to the Creditor<small>Due at Saltmere by the end of week ${S.debt.due}${S.debt.due >= S.week ? ` (in ${plural(S.debt.due - S.week, 'week')})` : ''}.${debts ? ` ${plural(debts, 'Debt card')} in your deck.` : ''}</small></div>` : '',
    wounds ? `<div class="bad"><b data-tip="t:wound">${ic('wound')} ${plural(wounds, 'Wound')}</b><small>Dead cards in your deck until mended.</small></div>` : '',
    ...S.jobs.map(j => `<div class="job"><b data-tip="t:job">${ic('job')} ${esc(j.name)}</b><small>Be at ${W.PLACES[j.to].name} by the end of week ${j.by}: ${fx(W.describe(S, j.fx))}</small></div>`),
    ...m.comps.map(c => `<div><b data-tip="t:companion">${ic('companion')} ${W.COMPS[c].name}</b><small>A card in your deck. ${coin(W.COMPS[c].keep)} each week.</small></div>`),
    m.holding ? `<div><b data-tip="t:holding">${ic('holding')} The Thornford tollhouse</b><small>Yours. It pays ${coin(4)} each week.</small></div>` : '',
    m.salve ? `<div><b data-tip="t:salve">${ic('salve')} ${plural(m.salve, 'pot')} of salve</b> <button class="link" data-do="salve" ${m.body >= m.max ? 'disabled' : ''}>Use one · +${W.SALVE} Body</button></div>` : '',
    ...Object.keys(S.clocks).filter(k => S.clocks[k] > 0).map(k => `<div data-tip="t:clock"><b>${ic('clock')} ${W.CLOCKS[k].name}</b><small>${S.clocks[k]} of ${W.CLOCKS[k].of}.</small></div>`)].join('');
  const group = (kind, list, note) => list.length ? `<div class="grp"><div class="lab">${ic(KIND[kind][0])}<span data-tip="t:${KIND[kind][0]}" class="term">${KIND[kind][1]}s</span><small>${note}</small></div><div class="acts ${kind === 'free' ? 'two' : ''}">${list.map(tile).join('')}</div></div>` : '';
  const here = W.raided(S) ? '<div class="closed">The reavers hold the street. Nothing is open. Take a road, or let the week pass and hope they move on.</div>' : W.shut(S) ? '<div class="closed">The gate is shut until the snow eases. Nobody answers.</div>'
    : group('deed', acts.filter(a => a.kind === 'deed'), 'planned now, settled when the week ends') + group('bond', acts.filter(a => a.kind === 'bond'), 'several weeks, paid at the end') + group('free', acts.filter(a => a.kind === 'free'), 'done at once, each limited in its own way');
  return head(`<span class="sub">${esc(H.name)}</span><button class="link" data-do="home">Abandon this life</button>`) + top + `<div class="cal">${cells}</div>
  <div class="main"><div class="col colA">
      <div class="panel map">${mapSvg()}<div class="legend"><span><i></i>short road</span><span><i class="lg"></i>long road</span>${r.alive ? '<span><i class="th"></i>the reavers’ next two moves</span>' : ''}</div>${placeInfo()}
        <div class="grp" style="margin:4px 6px 6px"><div class="lab">${ic('road')}<span data-tip="t:road" class="term">Roads from here</span><small>short: at once · long: the week’s deed</small></div><div class="acts">${routes.map(roadTile).join('')}</div></div></div>
      <div class="panel"><div class="lab" style="margin-bottom:8px">What is coming · the next ${W.HORIZON} weeks</div><div class="list">${rv}${coming}</div></div>
    </div><div class="col colB">
      <div class="panel place"><img class="px banner" src="img/${S.at}.png" width="364" height="150" alt="" style="height:96px;object-fit:cover;object-position:50% 62%">
        <div class="hd"><span class="name">${esc(P.name)}</span><span class="lab">${P.kind}</span><span class="line">${esc(P.line)}</span></div>
        ${S.note ? `<div class="note"><b class="t">${esc(S.note.title)}.</b> ${told(S.note.lines)}</div>` : ''}
        ${planPanel(acts)}${here}</div>
    </div><div class="col colC">
      <div class="panel"><div class="sheet-top"><img class="px" src="img/${m.id}.png" width="72" height="96" alt=""><div><div class="name">${esc(H.name)}</div><div class="line">${esc(H.line)}</div><div class="habit" style="margin-top:4px" data-tip="t:name">${ic('name')} ${esc(W.title(m.name))}</div></div></div>
        <div class="attrs">${Object.keys(W.ATTRS).map(k => `<div data-tip="t:${k}">${ic(k)}<b>${m.attr[k]}</b><span>${W.ATTRS[k]}</span><em>${eff[k] ? `+${eff[k]} ${effLab[k]}` : ''}</em></div>`).join('')}</div>
        <div class="lab" style="margin-bottom:5px" data-tip="t:gear">Gear</div><div class="gear">${gear}</div>
        <div class="list">${carry}<div><b data-tip="t:card">${ic('card')} Your fight deck</b> · ${m.deck.length} cards<small>${names(m.deck)}</small></div></div></div>
      <div class="panel"><div class="lab" style="margin-bottom:6px">The chronicle</div><div class="chron">${S.log.slice(-14).reverse().map(l => `<div><b>Y${Math.floor((l.w - 1) / W.YEAR) + 1} · WK ${(l.w - 1) % W.YEAR + 1}</b>${esc(l.t)}</div>`).join('')}</div></div>
    </div></div>`; }

// ---- what opens over the week: an event, a check, a result, the week's report, cards
function foeBox(id, lvl) { const K = F.FOES[id]; return `<div class="who"><img class="px" src="img/${id}.png" width="72" height="96" alt=""><div><div class="name">${esc(K.name)}</div><div class="line">${esc(K.line)}</div><div class="habit" style="margin-top:4px">${ic('body')} Body ${K.body(lvl || 0)}. ${esc(K.habit)}</div></div></div>`; }
const ENT_IC = e => e.turn ? 'week' : e.kind === 'fight' ? 'fight' : e.kind === 'road' ? 'road' : e.kind === 'bond' ? 'bond' : 'deed';
function veil() { const X = W.table(S); if (!X) return ''; let h = '', wide = '';
  if (X.kind === 'event') h = `${X.art ? `<img class="px banner" src="img/${X.art}.png" width="364" height="150" alt="">` : ''}${X.who ? `<div class="met"><img class="px" src="img/${X.who}.png" width="54" height="72" alt=""><div><div class="bigt">${esc(X.title)}</div><div class="line">${esc(X.text)}</div></div></div>` : `<div class="bigt">${esc(X.title)}</div><div class="line">${esc(X.text)}</div>`}
    ${X.foe ? foeBox(X.foe, X.lvl) : ''}<div class="opts">${X.options.map((o, i) => `<button class="opt" data-choose="${i}" ${o.off ? 'disabled' : ''}><b>${esc(o.label)}</b>${o.off ? `<span>${esc(o.off)}</span>` : o.check ? `<span class="more" ${tip(`<h4>${ic('check')}${esc(o.label)}</h4><span class="k">${T('check', 'A check')}</span>${checkRows(o.check)}`)}>${ic('check')} ${W.ATTRS[o.check.attr]} ${o.check.have} against ${o.check.target} ${oddsBar(o.check.odds)} → ${fx(o.check.win, 'no harm done')}</span>` : `<span>→ ${fx(o.gains)}</span>`}</button>`).join('')}</div>`;
  else if (X.kind === 'check') { const o = X.odds; h = `<div class="lab">${X.from ? esc(X.from) : T('check', 'A check')}</div><div class="bigt">${esc(X.title)}</div>
    <div>${ic('check')} Two dice + your ${T(X.attr, W.ATTRS[X.attr])} (${X.have})${o.luck ? ` + ${o.luck} from your charm` : ''}${X.push ? ` + ${W.PUSH} for your ${T('nerve', 'Nerve')}` : ''}. You need <b>${X.target}</b> or more.${X.cost ? ` It costs ${coin(X.cost)} either way.` : ''}</div>
    <div class="odds3 ${X.half ? '' : 'two'}"><div class="w"><span class="lab">It works</span><span class="pc">${o.win}%</span>${fx(X.win, 'no harm done')}</div>${X.half ? `<div class="h"><span class="lab">Half works</span><span class="pc">${o.half}%</span>${fx(X.half)}</div>` : ''}<div class="l"><span class="lab">It fails</span><span class="pc">${o.lose}%</span>${fx(X.lose)}</div></div>
    <div class="row"><button class="go" data-do="roll">${ic('check')} Throw</button><button class="${X.push ? 'on' : ''}" data-do="push" ${X.canPush ? '' : 'disabled'} data-tip="t:steel">${ic('nerve')} ${X.push ? 'Steeled ✓' : `Steel yourself · +${W.PUSH}`}</button><button data-do="back">Back</button></div>`; }
  else if (X.kind === 'result') h = `${X.art ? `<img class="px banner" src="img/${X.art}.png" width="364" height="150" alt="">` : ''}
    ${X.who ? `<div class="who" style="margin:0 0 4px"><img class="px" src="img/${X.who}.png" width="72" height="96" alt=""><div><div class="bigt" style="margin-top:0">${esc(X.title)}</div>${(X.last || []).map(l => `<div class="habit">${esc(l)}</div>`).join('')}</div></div>` : `<div class="bigt">${esc(X.title)}</div>`}
    ${X.dice ? thrown(X) : ''}<div class="lines">${X.lines.map(l => `<div>${fxOne(l)}</div>`).join('') || (X.dice || X.who ? '' : '<div>Nothing comes of it.</div>')}</div><div class="row"><button class="go" data-choose="0">${X.go || 'Go on'}</button></div>`;
  else if (X.kind === 'report') { wide = 'wide'; const many = X.entries.some(e => e.w !== X.from); let last = null;
    h = `<div class="lab">${ic('week')} How it went</div><div class="bigt">${many ? `Weeks ${(X.from - 1) % W.YEAR + 1} to ${(X.entries[X.entries.length - 1].w - 1) % W.YEAR + 1}` : `Week ${(X.from - 1) % W.YEAR + 1}`}</div><div class="rep">${X.entries.map(e => { const hd = many && e.w !== last ? `<div class="wkh">Week ${(e.w - 1) % W.YEAR + 1}</div>` : ''; last = e.w;
      return `${hd}<div class="ent ${e.grade || ''} ${e.turn ? 'turn' : ''}"><div class="eh">${ic(ENT_IC(e))}<span class="nm">${esc(e.title)}${e.turn && e.next ? ` · week ${(e.next - 1) % W.YEAR + 1} begins` : ''}</span>${e.grade && !e.dice ? `<span class="verd ${e.grade}">${VERD[e.grade]}</span>` : ''}${e.done ? '<span class="verd win">Done</span>' : ''}</div>${e.dice ? thrown(e, true) : ''}<div class="eb">${told(e.lines) || (e.kind === 'bond' ? 'The work goes on.' : 'Nothing comes of it.')}</div></div>`; }).join('')}</div>
    <div class="row"><button class="go" data-choose="0">Go on</button></div>`; }
  else if (X.kind === 'cards') { wide = 'wide'; h = `<div class="lab">${ic('card')} Your fight deck · ${S.me.deck.length} cards</div><div class="bigt">Choose one to keep</div><div class="habit">${names(S.me.deck)}</div>
    <div class="grid" style="grid-template-columns:repeat(3,1fr)">${X.ids.map((id, i) => cardHtml(id, { tag: 'button', attr: `data-choose="${i}"` })).join('')}</div><div class="row"><button data-choose="-1">Take nothing</button><span class="habit">A smaller deck brings your best cards round more often. ${T('rarity', 'Rarity')} shows in the colour.</span></div>`; }
  else if (X.kind === 'shed') { wide = 'wide'; h = `<div class="bigt">Lay one card down for good</div><div class="habit">A Wound or a Debt counts. A companion laid down is a companion sent away.</div>
    <div class="grid">${S.me.deck.map((id, i) => cardHtml(id, { tag: 'button', attr: `data-choose="${i}"`, cls: S.me.deck.length > 5 ? '' : 'no' })).join('')}</div><div class="row"><button data-choose="-1">Keep them all</button></div>`; }
  return `<div class="veil"><div class="sheet ${wide}">${h}</div></div>`; }

// ---- the fight
function fight() { const G = S.fight, h = S.me, f = G.foe, H = W.HEROES[h.id], K = F.FOES[f.id], it = G.intent, P = F.preview(S), R = G.turn, w = F.wounds(S), M = F.mods(h), nm = W.nerveMax(S);
  const cut = it.atk != null && P.incoming !== it.atk;
  const what = (it.atk != null ? `<span class="atk">${ic('fight')} Attack ${cut ? `<s>${it.atk}</s> ${P.incoming}` : it.atk}</span>` : '') + (it.guard ? `<span class="grd" data-tip="t:guard">${ic('guard')} Guard ${f.guard !== it.guard ? `<s>${it.guard}</s> ${f.guard}` : it.guard}</span>` : '') + (it.atk == null && !it.guard ? '<span>No attack</span>' : '');
  const chips = (f.hex ? `<span class="chip hex" data-tip="t:hex">${ic('hex')}Hex ${f.hex}</span>` : '') + (f.weak ? `<span class="chip weak" data-tip="t:weak">Weakened ${f.weak}</span>` : '') + (f.aim ? '<span class="chip">Aiming</span>' : '') + (f.rage && f.id === 'reavers' ? '<span class="chip hot">Roused</span>' : '');
  const gems = '<i></i>'.repeat(R.effort) + '<i class="off"></i>'.repeat(Math.max(0, F.EFFORT - R.effort));
  const mine = (R.edge ? `<span class="chip hot">Attacks +${R.edge}</span>` : '') + (G.keep ? '<span class="chip gold">Guard is kept</span>' : '') + (G.bonus ? `<span class="chip gold">Next round +${G.bonus} Effort</span>` : '');
  const src = (attr, gear) => `${attr[1] ? `${T(attr[0], W.ATTRS[attr[0]])} ${h.attr[attr[0]]} gives +${attr[1]}` : ''}${attr[1] && gear ? ', ' : ''}${gear ? `your ${T('gear', 'gear')} +${gear}` : ''}`;
  const edge = [M.atk ? `<span class="chip" ${tip(`<h4>${ic('might')}Attack cards +${M.atk}</h4><p>${src(['might', M.atk - (h.kit.atk || 0)], h.kit.atk)}.</p><p class="foot">Already counted in the numbers on your cards.</p>`)}>${ic('might')}attacks +${M.atk}</span>` : '',
    M.grd ? `<span class="chip" ${tip(`<h4>${ic('finesse')}Guard cards +${M.grd}</h4><p>${src(['finesse', M.grd - (h.kit.grd || 0)], h.kit.grd)}.</p><p class="foot">Already counted in the numbers on your cards.</p>`)}>${ic('finesse')}guards +${M.grd}</span>` : '',
    M.hex ? `<span class="chip" ${tip(`<h4>${ic('wits')}Curses +${M.hex}</h4><p>${src(['wits', M.hex], 0)}.</p>`)}>${ic('wits')}curses +${M.hex}</span>` : '',
    M.comp && h.comps.length ? `<span class="chip" ${tip(`<h4>${ic('presence')}Companions +${M.comp}</h4><p>${src(['presence', M.comp], 0)}.</p>`)}>${ic('presence')}companions +${M.comp}</span>` : '',
    M.ward ? `<span class="chip" ${tip(`<h4>${ic('armor')}Armour</h4><p>You begin every round with ${M.ward} ${T('guard', 'Guard')}.</p>`)}>${ic('armor')}${M.ward} Guard each round</span>` : ''].join('');
  const hand = G.hand.map(c => cardHtml(c.id, { tag: 'button', attr: `data-card="${c.uid}"`, cls: (F.refusal(S, c) ? 'no ' : '') + (seen.has(c.uid) ? '' : 'new') })).join('');
  const boxes = [['You take', P.taken, it.atk == null ? 'nothing comes' : `attack ${P.incoming} − Guard ${P.guard}`], ['Hex takes', P.tick, P.tick ? 'when the round ends' : '&nbsp;'], ['It keeps', Math.max(0, f.body - P.tick), K.breakAt ? `gives up at ${K.breakAt} or less` : `of ${f.max}`]];
  let verdict = '', vc = '';
  if (P.dies) { verdict = 'This kills you.'; vc = 'bad'; } else if (P.wound) { verdict = `A wound: ${F.WOUND_AT} or more in one round puts a Wound in your deck.`; vc = 'bad'; } else if (P.fellsLate) { verdict = 'The Hex finishes it when the round ends, after it has acted.'; vc = 'good'; }
  return head('<span class="sub">A fight</span>') + `<div class="fight">
  <div class="foe panel"><div class="ft"><img class="px" src="img/${f.id}.png" width="120" height="160" alt="">
      <div><div class="name">${esc(K.name)}</div><div class="line">${esc(K.line)}</div><div class="lab" style="margin-top:10px">${ic('body')} Body</div><div class="bar"><i style="width:${Math.max(0, 100 * f.body / f.max)}%"></i>${K.breakAt ? `<b style="left:${100 * K.breakAt / f.max}%"></b>` : ''}</div><span class="num">${Math.max(0, f.body)} / ${f.max}</span><div class="chips" style="margin-top:6px;display:flex">${chips}</div></div></div>
    <div class="intent"><div class="lab">Round ${G.round} · it intends</div><div class="name">${esc(it.name)}</div><div class="what">${what}</div><div class="line">${esc(it.text)}</div></div></div>
  <div class="notes"><div class="habit">${esc(K.habit)}${K.breakAt ? ` Bring it to ${K.breakAt} or less and it is over, and you gain 1 Nerve for letting it end there.` : ''}</div></div>
  <div class="mine">
    <div class="me"><img class="px" src="img/${h.id}.png" width="54" height="72" alt="">
      <div data-tip="t:body"><div class="name">${esc(H.name)}</div><div class="bar own"><i style="width:${Math.max(0, 100 * h.body / h.max)}%"></i></div><span class="num">${ic('body')} Body ${h.body} / ${h.max}</span>${w ? ` · <span class="bad" data-tip="t:wound">${ic('wound')} ${plural(w, 'Wound')}</span>` : ''}</div>
      <div style="text-align:right" data-tip="t:nerve"><div class="lab">Nerve</div>${ic('nerve')} <span class="pips">${'<i></i>'.repeat(h.nerve)}${'<i class="off"></i>'.repeat(Math.max(0, nm - h.nerve))}</span></div></div>
    <div class="status"><span data-tip="t:effort"><span class="lab">Effort</span><span class="gems" role="img" aria-label="${R.effort} Effort">${gems}</span></span><span data-tip="t:guard"><span class="lab">Guard</span>${ic('guard')} <span class="bigv">${G.guard}</span></span><span class="chips">${mine}${edge}</span></div>
    <div class="hand">${hand || '<span class="line">Your hand is empty.</span>'}</div>
    <div class="piles">To draw ${G.draw.length} · Discarded ${G.discard.length}${G.spent.length ? ` · Spent ${G.spent.length}` : ''} · <button class="link" data-do="piles">${piles ? 'Hide the piles' : 'Look through the piles'}</button>
      ${piles ? `<div>Still to draw: ${names(G.draw.map(c => c.id), true)}</div><div>Discarded: ${names(G.discard.map(c => c.id), true)}</div>` : ''}</div>
    <div class="preview">${boxes.map(b => `<div><span class="lab">${b[0]}</span><span class="n">${b[1]}</span><small>${b[2]}</small></div>`).join('')}</div>
    <div class="verdict ${vc}">${verdict}</div>
    <div class="row" style="margin-top:0"><button class="go" data-do="end">End the round</button><button data-do="nerve" ${h.nerve && G.hand.length ? '' : 'disabled'} data-tip="t:nerve">${ic('nerve')} New hand · Nerve ${h.nerve}</button><button data-do="yield" ${K.yieldOk ? '' : 'disabled'}>Yield</button><span class="habit">${esc(K.yieldText)}</span></div>
    <div class="hint2">${esc(hint)}</div>
    ${G.log.length ? `<div class="log"><div class="lab">This round</div>${G.log.map(l => `<div>${esc(l)}</div>`).join('')}</div>` : ''}${G.last.length ? `<div class="log"><div class="lab">Last round</div>${G.last.map(l => `<div>${esc(l)}</div>`).join('')}</div>` : ''}
  </div></div>`; }

function over() { const o = S.over, m = S.me, H = W.HEROES[m.id], yrs = Math.floor((o.week - 1) / W.YEAR), wks = (o.week - 1) % W.YEAR + 1;
  const gear = Object.values(m.gear).filter(Boolean).map(id => `<span class="t${W.ITEMS[id].tier}" ${itemTip(id)}>${esc(W.ITEMS[id].name)}</span>`).join(', ');
  return head() + `<div class="mid"><div class="lab" style="margin-top:12px">${esc(H.name)} · ${yrs ? `${plural(yrs, 'year')} and ${plural(wks, 'week')}` : plural(o.week, 'week')}</div>
    <div class="bigt">${esc(o.why)}</div>
    <div class="line">${esc(W.title(m.name))}. In the full game, what you built passes on or is lost here.</div>
    <div class="tally">${val('name', `Name ${m.name}`)}${val('coin', `${m.coin} coin`)}${val('week', `${o.week} weeks lived`)}${m.holding ? val('holding', 'a holding') : ''}${m.comps.length ? val('companion', m.comps.map(c => W.COMPS[c].name).join(' and ')) : ''}</div>
    <div class="panel" style="margin-bottom:12px"><div class="lab" style="margin-bottom:6px">What will be said of you</div><div class="lines" style="margin:0">${S.deeds.map(d => `<div>${esc(d)}.</div>`).join('') || '<div>Nothing much.</div>'}</div></div>
    <div class="panel" style="margin-bottom:12px"><div class="lab" style="margin-bottom:6px">What you had become</div><div class="tally" style="margin:0 0 6px">${Object.keys(W.ATTRS).map(k => val(k, `${W.ATTRS[k]} ${m.attr[k]}`)).join('')}</div>${gear ? `<div>Gear: ${gear}</div>` : ''}<div style="margin-top:4px">Fight deck, ${m.deck.length} cards: ${names(m.deck)}</div></div>
    <div class="panel" style="margin-bottom:14px"><div class="lab" style="margin-bottom:6px">The chronicle</div><div class="chron">${S.log.slice(-10).reverse().map(l => `<div><b>Y${Math.floor((l.w - 1) / W.YEAR) + 1} · WK ${(l.w - 1) % W.YEAR + 1}</b>${esc(l.t)}</div>`).join('')}</div></div>
    <div class="row"><button class="go" data-hero="${m.id}">Again as ${esc(H.name)}</button><button data-do="home">Choose another</button></div></div>`; }

function render() { const now = !S ? 'setup' : S.over ? 'over' : S.fight ? 'fight' : 'week' + S.at; closeTips(0); TIPS = {}; tipN = 0;
  app.innerHTML = !S ? setup() : S.over ? over() : S.fight ? fight() : week() + veil();
  seen = new Set(S && S.fight ? S.fight.hand.map(c => c.uid) : []); if (now !== shown) { shown = now; window.scrollTo(0, 0); } save(); }

app.addEventListener('click', e => { const t = e.target.closest('[data-hero],[data-place],[data-go],[data-plan],[data-unplan],[data-steel],[data-act],[data-choose],[data-card],[data-do]'); if (!t || t.disabled) return; const d = t.dataset; hint = '';
  if (d.hero) { S = W.start(d.hero, (Math.random() * 2 ** 32) | 0); sel = null; piles = false; }
  else if (d.go) { if (W.travel(S, d.go)) sel = null; }
  else if (d.plan) W.plan(S, d.plan, d.way != null ? +d.way : undefined);
  else if (d.unplan != null) W.unplan(S, +d.unplan);
  else if (d.steel != null) W.steel(S, +d.steel);
  else if (d.place) sel = sel === d.place ? null : d.place;
  else if (d.act) W.act(S, d.act);
  else if (d.choose != null) W.choose(S, +d.choose);
  else if (d.card) { const c = S.fight.hand.find(x => x.uid === +d.card), why = c && F.refusal(S, c); if (why) hint = why; else if (c) W.card(S, c.uid); }
  else if (d.do === 'week') { W.endWeek(S, false); sel = null; }
  else if (d.do === 'auto') { W.endWeek(S, true); sel = null; }
  else if (d.do === 'walk') W.walk(S);
  else if (d.do === 'roll') W.roll(S);
  else if (d.do === 'push') W.push(S);
  else if (d.do === 'back') W.back(S);
  else if (d.do === 'salve') W.salve(S);
  else if (d.do === 'end') W.endRound(S);
  else if (d.do === 'nerve') W.nerve(S);
  else if (d.do === 'yield') W.yieldFight(S);
  else if (d.do === 'piles') piles = !piles;
  else if (d.do === 'home') { if (S.over || confirm('Abandon this life and choose again?')) S = null; }
  render(); });
app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-place]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

// ---- hover explanations. A box opens beside what you point at; a term inside a box opens another on top of it.
const layers = []; let hideT = null, showT = null, due = null; const WAIT = 320;
const later = (a, level) => { if (due === a) return; clearTimeout(showT); due = a; showT = setTimeout(() => { due = null; if (a.isConnected) openTip(a, level); }, level ? 180 : WAIT); };
const never = () => { clearTimeout(showT); due = null; };
function tipHtml(key) { if (key.startsWith('t:')) { const t = TERMS[key.slice(2)]; return t ? `<h4>${t.icon ? ic(t.icon) : ''}${t.name}</h4>${t.kind ? `<span class="k">${t.kind}</span>` : ''}${fnv(t.text)}` : null; } return TIPS[key] || null; }
function closeTips(from) { while (layers.length > from) { const l = layers.pop(); if (l) l.el.remove(); } }
function placeTip(el, anchor, level) { const r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, vw = window.innerWidth, vh = window.innerHeight, gap = 8; let x, y;
  const pr = level > 0 && layers[level - 1] ? layers[level - 1].el.getBoundingClientRect() : null;
  if (pr && (pr.right + 4 + w <= vw - 6 || pr.left - 4 - w >= 6)) { x = pr.right + 4 + w <= vw - 6 ? pr.right + 4 : pr.left - 4 - w; y = r.top - 12; }   // a box opened from a box stands beside it
  else if (r.width > 300 || r.height > 120) { x = r.right + gap + w <= vw ? r.right + gap : r.left - gap - w >= 0 ? r.left - gap - w : Math.max(6, vw - w - 6); y = r.top; if (x > r.left - w && x < r.right && r.right + gap + w > vw && r.left - gap - w < 0) y = r.bottom + gap; }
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
