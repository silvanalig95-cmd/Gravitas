// Gravitas — the interface kit: the card, symbols, hover explanations, values and bars. Every function returns HTML as a string
// unless it says otherwise. Nothing here knows about any one screen. Load fight.js first, so that cards can be read from it.
(function (root) {
'use strict';
const doc = root.document, X = () => root.Fight;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CFG = { art: () => null, state: () => null };
function config(o) { Object.assign(CFG, o); return api; }

// ---------------------------------------------------------------------------------------------------------------- symbols
const HEART = '<path d="M12 20.5s-7.5-4.6-7.5-10.4a4.2 4.2 0 017.5-2.6 4.2 4.2 0 017.5 2.6c0 5.8-7.5 10.4-7.5 10.4z"/>';
const SKULL = '<path d="M6 11a6 6 0 1112 0c0 2.5-1 3.8-2.5 4.7V19.5h-7v-3.8C7 14.8 6 13.5 6 11zM10.5 19.5v-2M13.5 19.5v-2"/><circle cx="9.7" cy="11" r="1.2"/><circle cx="14.3" cy="11" r="1.2"/>';
const ICONS = {
  // what you have
  body: HEART, max: HEART + '<path d="M12 9.5v5M9.5 12h5"/>',
  guard: '<path d="M12 3 5 6v5.5c0 4.2 3 7.4 7 9.5 4-2.1 7-5.3 7-9.5V6z"/>',
  effort: '<path d="M12 3.5 20.5 12 12 20.5 3.5 12z"/>',
  nerve: '<path d="M12 3c1 3.6 5.2 5.6 5.2 10.2a5.2 5.2 0 01-10.4 0c0-2 1-3.3 2-4.3.3 1.6 1 2.5 1.9 2.7C10.3 8.6 11 5.5 12 3z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/>',
  // what is done to a fighter
  hex: '<path d="M2.5 12c2.6-4.2 5.8-6.3 9.5-6.3s6.9 2.1 9.5 6.3c-2.6 4.2-5.8 6.3-9.5 6.3S5.1 16.2 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
  bleed: '<path d="M12 3c3 5 6.2 8 6.2 11.3a6.2 6.2 0 01-12.4 0C5.8 11 9 8 12 3z"/><path d="M9.3 14.7a2.9 2.9 0 002.3 2.5"/>',
  fear: SKULL, skull: SKULL,
  weak: '<path d="M6 5.5l6 6 6-6M6 12.5l6 6 6-6"/>',
  armour: '<path d="M8.5 4l3.5 2 3.5-2 5 3.5-2 4-2.5-1.2V20H8v-9.7l-2.5 1.2-2-4z"/>',
  counter: '<path d="M4 9h15M15.5 5.5 19 9l-3.5 3.5M20 15H5M8.5 11.5 5 15l3.5 3.5"/>',
  wound: '<path d="M6 18 18 6M7.6 13.6l2.8 2.8M10.6 10.6l2.8 2.8M13.6 7.6l2.8 2.8"/>',
  // the six kinds of card
  fight: '<path d="M4.5 4.5l11 11M4.5 4.5H8M4.5 4.5V8M19.5 4.5l-11 11M19.5 4.5H16M19.5 4.5V8M6 13.5l4.5 4.5M18 13.5 13.5 18M7.5 16.5l-3 3M16.5 16.5l3 3"/>',
  trick: '<path d="M12 3.5 19 12 12 20.5 5 12z"/><path d="M12 8.5 14.8 12 12 15.5 9.2 12z"/>',
  companion: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c0-3.6 2.4-6 5.5-6s5.5 2.4 5.5 6"/><circle cx="16.8" cy="9.2" r="2.3"/><path d="M16.5 13.7c2.4.3 4 2.3 4 5.3"/>',
  burden: '<path d="M5.5 10h13l2 10h-17zM9 10V7.5a3 3 0 016 0V10"/>',
  // the table
  pile: '<rect x="7" y="6.5" width="11" height="14" rx="1.5"/><path d="M5 17.5V5a1.5 1.5 0 011.5-1.5H15"/>',
  card: '<rect x="6" y="3.5" width="12" height="17" rx="1.5"/><path d="M12 8.5l2.5 3.5-2.5 3.5L9.5 12z"/>',
  hourglass: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4.5 4 5.3 4 8.5s-4 4-4 8.5M16 3.5c0 4.5-4 5.3-4 8.5s4 4 4 8.5"/>',
  none: '<circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  hidden: '<path d="M2.5 12c2.6-4.2 5.8-6.3 9.5-6.3s6.9 2.1 9.5 6.3c-2.6 4.2-5.8 6.3-9.5 6.3S5.1 16.2 2.5 12z"/><path d="M5 19 19 5"/>',
  law: '<path d="M6 3.5h10.5a2 2 0 012 2v15H8a2 2 0 01-2-2zM9.5 8.5H15M9.5 12.5H15M9.5 16.5h3"/>',
  flag: '<path d="M6 21V3.5M6 4h12.5L15 8l3.5 4H6"/>',
  // the character and the road, for the screens outside a fight
  might: '<path d="M5.5 10h13l2 10h-17zM9 10V7.5a3 3 0 016 0V10"/>',
  finesse: '<path d="M20 4C12 4 7 9 6.5 17M6.5 17c5.5 0 10-3.5 12-9.5M6.5 17 4 20.5M6.5 17l5.5-6"/>',
  wits: '<circle cx="8" cy="8" r="4.2"/><path d="M11 11l9.5 9.5M16 16l2.2-2.2M18.8 18.8 21 16.6"/>',
  will: '<path d="M2.5 19.5 9 8.5l3.2 5 3.3-8.5 6 14.5z"/>',
  presence: '<path d="M4.5 16.5 3 7.5l5.5 4L12 5l3.5 6.5 5.5-4-1.5 9zM4.5 20h15"/>',
  name: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  road: '<path d="M8.5 21 10.5 3M15.5 21 13.5 3M12 5v2.5M12 10.5v3M12 16.5v3"/>',
  rest: '<path d="M19.5 14.2A8 8 0 019.8 4.5a7.6 7.6 0 109.7 9.7z"/>',
  shop: '<path d="M12 4v16M7.5 20h9M5 8h14M5 8l-2.5 6a2.7 2.7 0 005 0zM19 8l-2.5 6a2.7 2.7 0 005 0z"/>',
  find: '<path d="M4 10.5a4 4 0 014-4h8a4 4 0 014 4V19H4zM4 12.5h16M12 11v3.5"/>',
  doors: '<path d="M3.5 20V8a2.5 2.5 0 015 0v12zM9.75 20V8a2.25 2.25 0 014.5 0v12zM15.5 20V8a2.5 2.5 0 015 0v12z"/>',
  venture: '<path d="M6 20.5V10a6 6 0 0112 0v10.5M3.5 20.5h17M12 12.5v4"/>',
  pack: '<path d="M5 9h14l-1 11.5H6zM9 9V6.5a3 3 0 016 0V9M9.5 13.5h5"/>',
  hand: '<path d="M19.5 4.5 8.5 15.5M19.5 4.5v4.2M19.5 4.5h-4.2M6 13l5 5M7.5 16.5l-3 3"/>',
  feet: '<path d="M8.5 4H14v9l5.5 3v4h-11zM8.5 16.5h4"/>',
  charm: '<path d="M7 3c0 5 2.5 8 5 8s5-3 5-8M12 11l3.5 4.5L12 20l-3.5-4.5z"/>',
  holding: '<path d="M6 20.5V8h2.4V5.5h2.4V8h2.4V5.5h2.4V8H18v12.5zM11 20.5V16h2v4.5"/>',
  trait: '<path d="M12 3.5l7 4v9l-7 4-7-4v-9zM12 8.5v7M9 12h6"/>',
  rumor: '<path d="M4 5h16v11H10.5L5.5 20v-4H4z"/><path d="M8 9h8M8 12.5h5"/>',
  salve: '<path d="M9 3.5h6M10 3.5v5L5.5 18a2 2 0 001.8 2.5h9.4a2 2 0 001.8-2.5L14 8.5v-5M7.5 14.5h9"/>',
};
const icon = (n, cls) => `<svg class="ic k-${n}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.none}</svg>`;

// ---------------------------------------------------------------------------------------------------------------- the glossary
// keyword → { name, kind, icon, text }, or just the text. A page may add its own words or replace these.
const R = Object.assign({ effort: 3, hand: 5, woundAt: 7, weak: 6, wearyAt: 9 }, X() && X().RULES);
const glossary = {
  body: { name: 'Body', icon: 'body', text: 'What is left of you. At 0 you are dead. An enemy at 0 is slain.' },
  guard: { name: 'Guard', icon: 'guard', text: 'Stops that much of a blow, and is spent doing it. What is left is gone when the round ends. An enemy’s Guard stands from the moment its cards are shown.' },
  effort: { name: 'Effort', icon: 'effort', text: `What your cards cost. You have ${R.effort} each round, and what you do not spend is lost.` },
  nerve: { name: 'Nerve', icon: 'nerve', text: 'Spend 1 to steel yourself: throw your hand away and draw as many cards again.' },
  coin: { name: 'Coin', icon: 'coin', text: 'What you pay with.' },
  hex: { name: 'Hex', icon: 'hex', text: 'When a round ends, whoever carries Hex loses that much Body. Guard does not stop it. On an enemy it stays; on you it fades by 1 each round.' },
  bleed: { name: 'Bleed', icon: 'bleed', text: 'When the bleeder attacks, it first loses Body equal to its Bleed, and its Bleed is then halved. Guard does not stop it.' },
  fear: { name: 'Fear', icon: 'fear', text: 'An enemy breaks at 1 more Body for each Fear on it, but never above half its greatest Body. Fear does not fade. Presence adds to the Fear your cards give.' },
  weakened: { name: 'Weakened', icon: 'weak', text: `Every attack of a Weakened fighter deals ${R.weak} less. It lasts the rounds shown.` },
  armour: { name: 'Armour', icon: 'armour', text: 'Each of your attacks loses the enemy’s Armour before it lands. Hex, Bleed and Fear do not.' },
  counter: { name: 'Counter', icon: 'counter', text: 'While a card showing Counter is on the table, each card of yours that strikes costs you that much Body.' },
  wound: { name: 'Wound', icon: 'wound', kind: 'Burden', text: `A dead card. One joins your deck for good when you lose ${R.woundAt} Body or more in one round.` },
  burden: { name: 'Burden', icon: 'burden', text: 'A card that cannot be played. It takes a place in your hand.' },
  held: { name: 'Held', text: 'If it is in your hand when the round ends, it stays there, and you draw one card fewer.' },
  unplayed: { name: 'Unplayed', text: 'Happens if the card is still in your hand when the round ends.' },
  thrown: { name: 'Thrown', text: 'Happens when you spend Nerve with the card in your hand.' },
  foul: { name: 'Foul', text: 'A dishonourable card. Playing one breaks every Oath in your deck for good.' },
  oath: { name: 'Oath', text: 'Better than its price. If you play a Foul card, every Oath in your deck becomes a Broken Oath, for good.' },
  'once in a fight': { name: 'Once in a fight', text: 'After it is played, it is out of the deck until the fight ends.' },
  'used up': { name: 'Used up', text: 'Leaves your deck for good when it is played.' },
  litany: { name: 'Litany', text: 'Grows by the number it shows for each Litany card you have played before it in this fight.' },
  signature: { name: 'Signature', text: 'A card that is in your deck while you carry the thing, the follower or the trait it belongs to, and leaves with it.' },
  'begins in hand': { name: 'Begins in hand', text: 'The card is in your first hand of every fight, in place of one draw.' },
  'follow-up': { name: 'Follow-up', text: 'A Follow-up effect happens if you have already attacked this round.' },
  blood: { name: 'Blood', icon: 'body', text: 'Blood N: you lose N Body as you play the card.' },
  raw: { name: 'Raw', text: 'A Raw effect happens if you lost Body last round, to the enemy or to your own Blood cards.' },
  unmarked: { name: 'Unmarked', text: 'An Unmarked effect happens if the enemy attacked you last round and you lost no Body in that round, to it or to your own cards.' },
  goad: { name: 'Goad', text: 'One card the enemy shows that is not an attack goes back on top of its deck, and it plays the next attack card of its deck in its place. The Mindless cannot be goaded.' },
  open: { name: 'Open', text: 'The enemy is Open in a round when it shows no attack: its back is turned.' },
  'reads you': { name: 'Reads you', text: 'What this card does depends on what you do this round, or on whether you lost Body last round. The enemy never sees your hand.' },
  stays: { name: 'Stays', icon: 'hourglass', text: 'The card is played again every round, until you take its number from the enemy’s Body in one round.' },
  crowded: { name: 'Crowded', text: 'Next round you draw 1 card fewer.' },
  winded: { name: 'Winded', text: 'Next round you have 1 less Effort.' },
  loosed: { name: 'Loosed', text: 'A blow from out of reach: a bolt, an arrow, a stone, a shot. Guard stops it like any other blow.' },
  'wind-up': { name: 'Wind-up', icon: 'hourglass', text: 'This card prepares another. Next round the enemy plays the card it brings.' },
  spoil: { name: 'Spoil', icon: 'none', text: 'A wind-up shows a number. Take that much from the enemy’s Body in the round it winds up, and the card it is preparing never comes.' },
  stalled: { name: 'Stalled', icon: 'hourglass', text: 'A stalled enemy does nothing this round. Next round it does what it showed.' },
  breaks: { name: 'Breaking', icon: 'flag', text: 'An enemy that can break gives up the fight when its Body falls to the point marked on its bar. Fear raises that point.' },
  yield: { name: 'Yield', text: 'Give up the fight. The enemy takes its price, and you go on.' },
  raised: { name: 'Changed number', text: 'The number as it stands now, with what you are and carry counted in. Every 2 points of Might add 1 to attacks, Finesse to Guard, Wits to Hex, and Presence to companions and Fear.' },
  dead: { name: 'The Dead', kind: 'Nature', text: 'The Dead do not bleed, do not fear, and do not break.' },
  bodiless: { name: 'Bodiless', kind: 'Nature', text: 'Your attacks deal half to the Bodiless. Hex is not halved.' },
  fearless: { name: 'Fearless', kind: 'Nature', text: 'Takes no Fear.' },
  mindless: { name: 'Mindless', kind: 'Nature', text: 'Cannot be stalled or Weakened, and a feint takes nothing from its attacks.' },
  serves: { name: 'Serves a lord', kind: 'Nature', text: 'A lawman or a liveried man. Some cards work only on such men, or never on them.' },
  band: { name: 'Band', kind: 'Nature', text: 'Several men with one Body. Each time it loses a man’s worth of Body, a man is down, and its cards count the men left.' },
  attack: { name: 'Attack', icon: 'fight', kind: 'Kind of card', text: 'Strikes the enemy. Every 2 points of Might add 1 to each attack.' },
  trick: { name: 'Trick', icon: 'trick', kind: 'Kind of card', text: 'Changes the round rather than the enemy.' },
  curse: { name: 'Curse', icon: 'hex', kind: 'Kind of card', text: 'Works on the enemy without a blow. Every 2 points of Wits add 1 to Hex.' },
  companion: { name: 'Companion', icon: 'companion', kind: 'Kind of card', text: 'Someone who fights beside you. Every 2 points of Presence add 1 to what a companion does.' },
};
const ALIAS = { weak: 'weakened', armor: 'armour', once: 'once in a fight', used: 'used up', 'the dead': 'dead', stall: 'stalled', followup: 'follow-up', windup: 'wind-up', 'wind up': 'wind-up', broken: 'breaks', 'break': 'breaks', wounds: 'wound', oaths: 'oath' };
const norm = s => String(s).toLowerCase().replace(/[:.,;]+$/, '').trim();
// a word on an enemy's card may mean another thing than on yours
const FOEWORD = { held: 'wind-up' }, side = (w, foe) => foe && FOEWORD[w] ? FOEWORD[w] : w;
// A page teaches the kit the words of its game: { key: { name, rule or text, icon, kind } }, or key: 'the rule'. A word the kit knows already
// keeps its symbol and takes the new rule. Returns the kit.
function learn(words) { for (const k of Object.keys(words || {})) { const w = typeof words[k] === 'string' ? { text: words[k] } : words[k] || {}, name = w.name || k, key = norm(name), at = glossary[key] ? key : ALIAS[key] && glossary[ALIAS[key]] ? ALIAS[key] : key, old = glossary[at] && typeof glossary[at] === 'object' ? glossary[at] : {};
    glossary[at] = Object.assign({}, old, { name: old.name || name, text: w.text || w.rule || old.text || '' }, w.icon ? { icon: w.icon } : null, w.kind ? { kind: w.kind } : null); if (norm(k) !== at && !glossary[norm(k)]) ALIAS[norm(k)] = at; } return api; }
function gloss(key) { let k = norm(key); k = glossary[k] ? k : ALIAS[k] || k; const g = glossary[k]; return !g ? null : typeof g === 'string' ? { name: String(key).replace(/[:.,;]+$/, ''), text: g } : g; }

// ---------------------------------------------------------------------------------------------------------------- hover explanations
// An element explains itself if it carries data-tip: a glossary word, 'card:id', or a description made with Kit.tip({ h, k, i, t, words, card }).
// Give it only to names, bold keywords, values with a symbol and underlined terms, so that nothing opens from a large area.
const TIP = { wait: 280, off: false, el: null, anchor: null, timer: 0, resolvers: [] };
function tip(spec) { return spec == null ? '' : ` data-tip="${esc(typeof spec === 'string' ? spec : JSON.stringify(spec))}"`; }
function tipHtml(spec, a) {
  for (const f of TIP.resolvers) { const h = f(spec, a); if (h) return h; }
  if (typeof spec === 'string') { if (spec.startsWith('card:')) return cardTip({ card: spec.slice(5) }); const g = gloss(spec); return g ? tipHtml({ h: g.name, i: g.icon, k: g.kind, t: g.text }) : null; }
  if (spec.card) return cardTip(spec);
  let h = spec.h ? `<h4>${spec.i ? icon(spec.i) : ''}${esc(spec.h)}</h4>` : '';
  if (spec.k) h += `<span class="k">${esc(spec.k)}</span>`;
  if (spec.t) h += [].concat(spec.t).filter(Boolean).map(t => `<p>${rich(t, { tips: false })}</p>`).join('');
  if (spec.no) h += `<p class="no">${esc(spec.no)}</p>`;
  if (spec.words) h += spec.words.map(w => { const g = gloss(w); return g ? `<div class="w"><b>${esc(g.name)}</b>${rich(g.text, { tips: false })}</div>` : ''; }).join('');
  if (spec.foot) h += `<p class="foot">${esc(spec.foot)}</p>`;
  return h || null;
}
// a card shown whole, with its words explained beside it
function cardTip(spec) { const F = X(); if (!F) return null; let id = spec.card, up = !!spec.up; if (/\+$/.test(id)) { id = id.slice(0, -1); up = true; }
  if (!F.CARDS[id]) return null; const ref = { id, up }, S = CFG.state(), I = info(ref, S, { side: spec.side });
  return `<div>${card(ref, S, { side: spec.side, tips: false })}</div><div class="side">${tipHtml({ h: I.K.name, k: I.kind, t: spec.t, words: I.words, foot: spec.foot })}</div>`; }
function showTip(a) { if (TIP.off || !a.isConnected) return; let spec = a.getAttribute('data-tip'); if (!spec) return; if (spec[0] === '{') { try { spec = JSON.parse(spec); } catch (e) { return; } }
  const html = tipHtml(spec, a); if (!html) return; const el = TIP.el = doc.createElement('div'); el.className = 'kit-tip' + (typeof spec === 'object' && spec.card || (typeof spec === 'string' && spec.startsWith('card:')) ? ' withcard' : ''); el.setAttribute('role', 'tooltip'); el.innerHTML = html; doc.body.appendChild(el);
  const r = a.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, vw = root.innerWidth, vh = root.innerHeight, gap = 9;
  let x = r.left + Math.min(0, (r.width - Math.min(w, 60)) / 2), y = r.bottom + gap; if (y + h > vh - 6) y = r.top - gap - h >= 6 ? r.top - gap - h : Math.max(6, vh - h - 6);
  if (y < r.bottom && y + h > r.top) x = r.right + gap + w <= vw - 6 ? r.right + gap : r.left - gap - w;   // no room above or below: stand beside it
  const host = a.closest('.cw'); if (host) { const c = host.getBoundingClientRect(); x = c.right + gap + w <= vw - 6 ? c.right + gap : c.left - gap - w; y = Math.max(6, Math.min(r.top - 8, vh - h - 6)); }   // opened from a card: beside the card, never over its words
  el.style.left = Math.round(Math.max(6, Math.min(x, vw - w - 6))) + 'px'; el.style.top = Math.round(y) + 'px'; }
function hideTip() { clearTimeout(TIP.timer); TIP.anchor = null; if (TIP.el) { TIP.el.remove(); TIP.el = null; } }
if (doc) {
  doc.addEventListener('mouseover', e => { const a = e.target.closest && e.target.closest('[data-tip]'); if (a === TIP.anchor) return; hideTip(); if (!a || TIP.off) return; TIP.anchor = a; TIP.timer = setTimeout(() => showTip(a), TIP.wait); });
  doc.addEventListener('mousedown', hideTip, true); doc.addEventListener('scroll', hideTip, true); doc.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  doc.documentElement.addEventListener('mouseleave', hideTip);
}
tip.hide = hideTip; tip.use = f => { TIP.resolvers.push(f); }; tip.html = tipHtml;
Object.defineProperty(tip, 'wait', { get: () => TIP.wait, set: n => { TIP.wait = n; } });
Object.defineProperty(tip, 'off', { get: () => TIP.off, set: b => { TIP.off = !!b; if (b) hideTip(); } });
const term = (key, label) => `<span class="term"${tip(key)}>${label == null ? esc((gloss(key) || { name: key }).name) : label}</span>`;

// ---------------------------------------------------------------------------------------------------------------- words on a card
// **keyword** is bold and explains itself. [7] is a number, [9+] a number changed in your favour, [9!] one changed against you.
function rich(s, o) { o = o || {}; const tips = o.tips !== false;
  return esc(s).replace(/\*\*(.+?)\*\*/g, (_, w) => { const k = side(norm(w), o.foe); return `<b class="kw"${tips && gloss(k) ? tip(k) : ''}>${w}</b>`; })
    .replace(/\[(-?\d+)([+^!]?)\]/g, (_, n, m) => `<span class="n${m === '!' ? ' dn' : m ? ' up' : ''}"${m === '+' && tips ? tip('raised') : ''}>${n}</span>`)
    .replace(/\u0001/g, '<span class="n up">').replace(/\u0002/g, '</span>').replace(/\n/g, '<br>'); }
// what an upgrade changed, marked for rich(): changed numbers, and sentences that are new
const SENT = /[^.!?]+[.!?]*\s*/g, NUM = /\[(-?\d+)[+!]?\]/g;
function changed(base, up) { const B = base.match(SENT) || [], shape = s => s.replace(NUM, '#').trim();
  return (up.match(SENT) || []).map(s => { if (B.some(b => b.trim() === s.trim())) return s; const b = B.find(b => shape(b) === shape(s));
    if (!b) return '\u0001' + s.replace(/\s+$/, '') + '\u0002' + (/\s$/.test(s) ? ' ' : ''); const old = b.match(NUM) || []; let i = 0; return s.replace(NUM, (m, n) => old[i++] === m ? m : `[${n}^]`); }).join(''); }

// ---------------------------------------------------------------------------------------------------------------- pictures
// Small pixel pictures are drawn on a canvas at a whole multiple of their size, without smoothing. Where the size on screen is not a
// whole multiple (a card that has risen, a window smaller than the design), the next whole multiple is drawn and fitted, so pixels stay even.
const IMGS = new Map(); let ZOOM = 1;
function load(src) { let r = IMGS.get(src); if (!r) { r = { img: new Image(), ok: null, wait: new Set() }; IMGS.set(src, r);
  r.img.onload = () => { r.ok = true; r.wait.forEach(draw); r.wait.clear(); }; r.img.onerror = () => { r.ok = false; r.wait.forEach(draw); r.wait.clear(); }; r.img.src = src; } return r; }
// What never changes is drawn into the picture once. A CSS filter on the element would do the same work again for every frame of
// every animation near it, which is what made the fight screen slow.
//   data-fx="dusk": a bright picture is darkened where it is bright, so that figures and cards stand out before it. The local
//   brightness is taken on a coarse grid and spread widely (a third of the width, half of the height); the brighter it is, the
//   more the picture is turned down there. Where the browser will not let a picture's points be read (a page opened from a
//   file), the picture gets the class fx-live and the style sheet may run a filter on it instead.
const GAIN = [1, 1, .8, .65, .54, .45, .39, .34, .3, .27, .24];
function dusked(r) { if (r.dusk !== undefined) return r.dusk; const w = r.img.naturalWidth, h = r.img.naturalHeight; r.dusk = null;
  try { const c = doc.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(r.img, 0, 0); const d = g.getImageData(0, 0, w, h), p = d.data;
    const gw = Math.min(w, 48), gh = Math.min(h, 24), num = new Float64Array(gw * gh), den = new Float64Array(gw * gh);
    for (let y = 0; y < h; y++) { const gy = Math.min(gh - 1, Math.floor(y * gh / h)); for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = p[i + 3] / 255, k = gy * gw + Math.min(gw - 1, Math.floor(x * gw / w)); num[k] += (.2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2]) / 255 * a; den[k] += a; } }
    const blur = (src, n, m, sig, across) => { const out = new Float64Array(src.length), wt = []; for (let k = 0; k < n; k++) wt.push(Math.exp(-k * k / (2 * sig * sig)));
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let v = 0; for (let q = 0; q < n; q++) v += src[across ? j * n + q : q * m + j] * wt[Math.abs(q - i)]; out[across ? j * n + i : i * m + j] = v; } return out; };
    const N = blur(blur(num, gw, gh, .3 * gw, true), gh, gw, .5 * gh, false), D = blur(blur(den, gw, gh, .3 * gw, true), gh, gw, .5 * gh, false), lum = new Float64Array(gw * gh); for (let k = 0; k < lum.length; k++) lum[k] = D[k] > 0 ? N[k] / D[k] : 0;
    for (let y = 0; y < h; y++) { const fy = Math.max(0, Math.min(gh - 1, (y + .5) * gh / h - .5)), y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0;
      for (let x = 0; x < w; x++) { const fx = Math.max(0, Math.min(gw - 1, (x + .5) * gw / w - .5)), x0 = Math.floor(fx), x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0;
        const v = (lum[y0 * gw + x0] * (1 - tx) + lum[y0 * gw + x1] * tx) * (1 - ty) + (lum[y1 * gw + x0] * (1 - tx) + lum[y1 * gw + x1] * tx) * ty, t = Math.max(0, Math.min(1, v)) * 10, k = Math.min(9, Math.floor(t)), gain = GAIN[k] + (t - k) * (GAIN[k + 1] - GAIN[k]), i = (y * w + x) * 4;
        p[i] *= gain; p[i + 1] *= gain; p[i + 2] *= gain; } }
    g.putImageData(d, 0, 0); r.dusk = c; } catch (e) { r.dusk = null; }
  return r.dusk; }
// A figure's outline (2 points wide, in the bronze of the frames) and the shadow it throws, on a canvas of their own behind it.
const HALO = 34, HALO_BELOW = 46;   // room for them around the figure, in points: at the sides and above, and below
function halo(hc, img, cv, on) { const mul = +cv.dataset.mul || 1, W = img.naturalWidth * mul, H = img.naturalHeight * mul, s = Math.max(1, Math.min(4, on / mul)), key = `${img.src}|${W}|${H}|${s.toFixed(2)}`; if (hc._key === key) return; hc._key = key;
  const cw = Math.ceil((W + 2 * HALO) * s), ch = Math.ceil((H + HALO + HALO_BELOW) * s); hc.width = cw; hc.height = ch; hc.style.cssText = `left:${-HALO}px;top:${-HALO}px;width:${cw / s}px;height:${ch / s}px`;
  const t = doc.createElement('canvas'); t.width = cw; t.height = ch; const tg = t.getContext('2d'); tg.imageSmoothingEnabled = false; tg.drawImage(img, HALO * s, HALO * s, W * s, H * s);
  tg.globalCompositeOperation = 'source-in'; tg.fillStyle = (root.getComputedStyle(hc).getPropertyValue('--accd') || '').trim() || '#7a6238'; tg.fillRect(0, 0, cw, ch);
  const o = doc.createElement('canvas'); o.width = cw; o.height = ch; const og = o.getContext('2d'), d = 2 * s; for (const dx of [-d, 0, d]) for (const dy of [-d, 0, d]) og.drawImage(t, dx, dy);
  const g = hc.getContext('2d'); g.clearRect(0, 0, cw, ch); g.shadowColor = 'rgba(0, 0, 0, .7)'; g.shadowBlur = 18 * s; g.shadowOffsetY = 10 * s; g.drawImage(o, 0, 0); }
function draw(cv) { if (!cv.isConnected) return; const r = load(cv.dataset.src); if (r.ok === null) { r.wait.add(cv); return; }
  const hc = cv.previousElementSibling && cv.previousElementSibling.classList.contains('kit-halo') ? cv.previousElementSibling : null;
  if (!r.ok) { if (cv.parentNode) { cv.parentNode.classList.add('noart'); if (hc) hc.remove(); cv.remove(); } return; }
  const sw = r.img.naturalWidth, sh = r.img.naturalHeight, dpr = root.devicePixelRatio || 1, on = cv.getBoundingClientRect().width * dpr / sw, m = Math.max(on, (+cv.dataset.mul || 1) * ZOOM * dpr), b = Math.max(1, Math.min(10, Math.ceil(m - .02)));
  if (cv.width !== sw * b || cv.height !== sh * b || !cv._drawn) { let from = r.img; if (cv.dataset.fx === 'dusk') { const k = dusked(r); if (k) from = k; cv.classList.toggle('fx-live', !k); }
    cv.width = sw * b; cv.height = sh * b; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(from, 0, 0, sw * b, sh * b); cv._drawn = true; }
  cv.classList.toggle('whole', Math.abs(on - b) < .02); if (hc && on > 0) halo(hc, r.img, cv, on); }
function paint(el) { if (!el || el.nodeType !== 1) return; if (el.matches('canvas.kit-pix')) draw(el); else el.querySelectorAll('canvas.kit-pix').forEach(draw); }
if (doc && root.MutationObserver) {
  new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) paint(n); }).observe(doc.documentElement, { childList: true, subtree: true });
  doc.addEventListener('transitionend', e => { if (e.propertyName === 'transform' || e.propertyName === 'scale') paint(e.target); }, true);
}
// a picture w × h points large, shown at a multiple
const pix = (src, w, h, mul, cls, fx) => `<canvas class="kit-pix${cls ? ' ' + cls : ''}" data-src="${esc(src)}" data-mul="${mul}"${fx ? ` data-fx="${fx}"` : ''} width="${w}" height="${h}" style="width:${w * mul}px;height:${h * mul}px"></canvas>`;
// a standing figure, 96 × 128 points. Without a picture: an empty niche.
function figure(id, mul, o) { o = o || {}; mul = mul || 2; const w = o.w || 96, h = o.h || 128, src = o.src !== undefined ? o.src : id == null ? null : CFG.art('figure', id);
  return `<span class="kit-fig${src ? '' : ' noart'}${o.cls ? ' ' + o.cls : ''}" style="width:${w * mul}px;height:${h * mul}px">${src ? '<canvas class="kit-halo" width="1" height="1" aria-hidden="true"></canvas>' + pix(src, w, h, mul) : ''}</span>`; }

// ---------------------------------------------------------------------------------------------------------------- the card
const TYPE = { attack: ['Attack', 'fight'], guard: ['Guard', 'guard'], trick: ['Trick', 'trick'], curse: ['Curse', 'hex'], companion: ['Companion', 'companion'], burden: ['Burden', 'burden'] };
const RARITY = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'];
const TRAIT = { held: 'Held', once: 'Once in a fight', used: 'Used up', oath: 'Oath', foul: 'Foul', litany: 'Litany', opening: 'Begins in hand' };
// The gem sits in a notch of the border: the inner rule lifts into a point over it, and the stone hangs into the channel between the rules.
// The stone grows with the rarity. A legendary adds two studs on the rule; a mythic is set with three stones.
function setting(t) { const cx = 32, base = 20, r2 = n => +n.toFixed(2);
  const stone = (x, h, off, cls) => { const cy = base - h, pk = r2(cy - h - off), f = r2(18.5 - pk);
    return { f, mask: `<path class="s-mask" d="M${r2(x - f + .5)} 19.4V18L${x} ${r2(pk - .3)}L${r2(x + f - .5)} 18V19.4Z"/>`, bez: `<path class="s-bez" d="M${r2(x - f)} 18.5L${x} ${pk}L${r2(x + f)} 18.5"/>`,
      gem: `<g class="s-gem ${cls || ''}"><path class="g1" d="M${x} ${cy - h}L${x - h} ${cy}H${x}Z"/><path class="g2" d="M${x} ${cy - h}L${x + h} ${cy}H${x}Z"/><path class="g3" d="M${x - h} ${cy}L${x} ${cy + h}V${cy}Z"/><path class="g4" d="M${x + h} ${cy}L${x} ${cy + h}V${cy}Z"/></g>` }; };
  const stud = x => `<path class="s-stud" d="M${r2(x)} 16l2.5 2.5l-2.5 2.5l-2.5 -2.5Z"/>`;
  const m = stone(cx, [5.5, 5.5, 6.5, 7.5, 8][t], 4.24), parts = [m];
  if (t === 4) { const d = m.f + 11.5; parts.push(stone(r2(cx - d), 4, 3.54, 'side'), stone(r2(cx + d), 4, 3.54, 'side')); }
  return `<svg class="c-set" viewBox="0 -4 64 28" width="64" height="28">${parts.map(p => p.mask).join('')}${parts.map(p => p.bez).join('')}${t === 3 ? stud(cx - m.f - 7) + stud(cx + m.f + 7) : ''}${parts.map(p => p.gem).join('')}</svg>`; }

// an enemy's card reads from the enemy's side: its attacks carry what the enemy adds, less what Weakened takes
function foeText(K, S) { const F = X(), f = S && S.fight && S.fight.foe, D = f && F.FOES[f.id], t = S && S.fight && S.fight.terms || {};
  const weak = f && f.weak > 0 && !(f.natures || []).includes('mindless') ? f.weakBy : 0, add = f ? f.bonus - weak : 0, drift = f ? f.bonus - ((D && D.grow != null ? D.grow : 1) * (f.lvl || 0) + (t.extraHit || 0)) - weak : 0;
  return (K.text || '').replace(/\{([aghcf])(\d+)\}/g, (_, k, n) => k === 'a' ? `[${Math.max(0, +n + add)}${drift < 0 ? '+' : drift > 0 ? '!' : ''}]` : `[${n}]`); }
// everything a card shows, worked out once: used by the card and by the explanation that opens from its name
function info(ref, S, o) { o = o || {}; const F = X(), c = typeof ref === 'string' ? { id: ref } : ref, bare = !!(c.name && c.type), K = bare ? c : F.def(c), foe = o.side === 'foe', fight = S && S.fight && S.fight.turn ? S.fight : null;
  const T = TYPE[K.type] || TYPE.trick, burden = K.type === 'burden', tier = burden || K.tier == null ? null : Math.max(0, Math.min(4, K.tier));
  // A trait has its line above the words. Where the words name it again as a sentence of its own ("**Oath**. Deal 10."), that sentence is left out.
  const own = (K.traits || []).map(t => TRAIT[t]).filter(Boolean), short = { 'Once in a fight': 'Once' }, once = s => own.reduce((s, w) => [w, short[w]].filter(Boolean).reduce((s, w) => s.replace(new RegExp('(^|[.!?:]\\s+)\\*\\*' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\*\\*\\.(\\s+|$)', 'i'), '$1'), s), s).trim();
  let text = o.text != null ? o.text : once(bare ? (K.text || '').replace(/\{[aghcf](\d+)\}/g, '[$1]') : foe ? foeText(K, S) : F.text(c, S));
  if (K.upgraded && !bare && !foe && o.text == null) text = changed(once(F.text({ id: c.id }, S)), text);
  const cost = { n: null, cls: '', tip: null };
  if (foe) { const hits = !bare && F.hits(c), g = (K.fx || []).filter(e => e[0] === 'guard'), strike = e => { for (const x of e || []) { if (x[0] === 'hit') return x; if (x[0] === 'if' || x[0] === 'chance') { const r = strike(x[2]) || strike(x[3]); if (r) return r; } } return null; }, h = hits && strike(K.fx);
    if (hits && fight) { const n = F.foeHit(S, c), times = h && h[2] && h[2].times ? F.num(S, h[2].times, 'foe', c) : 1; cost.n = n + (times > 1 ? '×' + times : ''); if (times > 1) cost.cls = 'wide'; cost.tip = { h: 'Its blow', i: 'fight', t: `What this card would deal now${times > 1 ? `, ${times} times` : ''}, before your Guard.` }; }
    else if (hits) { cost.n = h && typeof h[1] === 'number' ? h[1] : '?'; cost.tip = { h: 'Its blow', i: 'fight', t: 'What this card deals, before your Guard.' }; }
    else if (g.length) { cost.n = g.reduce((s, e) => s + (fight ? F.num(S, e[1], 'foe', c) : typeof e[1] === 'number' ? e[1] : 0), 0); cost.cls = 'grd'; cost.tip = { h: 'Its Guard', i: 'guard', t: 'The Guard this card raises. It stands as soon as the card is shown.' }; }
    else cost.cls = 'none'; }
  else { const base = K.cost; cost.n = o.cost !== undefined ? o.cost : fight && !bare ? F.cost(S, c) : base; const first = !bare && K.upgraded ? F.CARDS[c.id].cost : base;
    if (cost.n == null) { cost.cls = 'none'; cost.tip = { h: 'No cost', t: 'It cannot be played.' }; }
    else { if (base != null && (cost.n < base || base < first)) cost.cls = 'less'; else if (base != null && cost.n > base) cost.cls = 'more';
      cost.tip = { h: 'Cost', i: 'effort', t: `Costs ${cost.n} Effort to play${base != null && cost.n !== base ? `, ${base} as written` : ''}.` }; } }
  // the trait line: the card's own traits, and what the caller adds (a string, or { label, tip })
  // a trait the words carry with its number ("**Litany** 2.") stays in the words and is not said twice
  const traits = own.filter(w => !new RegExp('\\*\\*' + w + '\\*\\*\\s*\\[', 'i').test(text)).concat(o.traits || []), words = own.concat((o.traits || []).filter(w => typeof w === 'string'));
  (text.match(/\*\*(.+?)\*\*/g) || []).forEach(w => words.push(w.slice(2, -2)));
  const seen = {}, list = words.map(w => side(norm(w), foe)).filter(w => gloss(w) && !seen[(gloss(w) || {}).name] && (seen[gloss(w).name] = 1));
  const kind = foe ? T[0] : burden ? 'Burden · cannot be played' : `${T[0]}${tier != null ? ' · ' + RARITY[tier] : ''}${K.upgraded ? ' · upgraded' : ''}`;
  return { c, K, T, tier, burden, text, cost, traits, words: list, kind, bare }; }
// How many lines the words need decides how far the panel rises over the picture.
function lenOf(I) { const plain = I.text.replace(/[*\[\]{}+^!\u0001\u0002]/g, ''), lines = Math.ceil(plain.length / 28) + (I.traits.length ? 1 : 0); return lines <= 4 ? '' : lines <= 5 ? 'len2' : lines <= 7 ? 'len3' : 'len4'; }

// The card. ref: a card id, { id, up } as it lies in a deck, or a bare definition. S: the game, so that numbers show what they are worth now.
// opts: cls ('playable', 'dim', 'costly', 'offered', 'struck'), side: 'foe', tag and foot (plates on the top and bottom edge), traits (more words for the
// trait line), cost and text (shown instead of the card's own), attrs (a string of attributes for the wrapper), style, tips: false, art (a picture address).
function card(ref, S, o) { o = o || {}; const I = info(ref, S, o), K = I.K, tips = o.tips !== false, t = s => tips ? tip(s) : '';
  const rc = I.tier == null ? 'rn' : 'r' + I.tier, src = o.art !== undefined ? o.art : K.art == null ? null : CFG.art('card', K.art), name = String(K.name), nl = name.length;
  const plate = (x, cls) => x ? [].concat(x).map((h, i) => `<span class="tag ${cls}${h.cls ? ' ' + h.cls : ''}"${i ? ` style="margin-top:${cls ? -i * 22 : i * 22}px"` : ''}>${h.html != null ? h.html : h}</span>`).join('') : '';
  return `<div class="cw${o.side === 'foe' ? ' foe' : ''}${o.cls ? ' ' + o.cls : ''}"${o.attrs ? ' ' + o.attrs : ''}${o.style ? ` style="${o.style}"` : ''}>${plate(o.tag, '')}${plate(o.foot, 'foot')}<div class="card fF t-${TYPE[K.type] ? K.type : 'trick'} ${rc} ${lenOf(I)}">
    <div class="c-art"><div class="c-win${src ? '' : ' noart'}">${src ? pix(src, 96, 96, 2) : ''}</div></div>
    <div class="c-panel"><div class="c-name${nl > 19 ? ' xlong' : nl > 13 ? ' long' : ''}"><span${t({ h: name, k: I.kind, words: I.words })}>${esc(name).replace(/\+$/, '<em>+</em>')}</span></div><div class="c-box">${I.traits.length ? `<div class="c-traits">${I.traits.map(w => typeof w === 'string' ? `<span${gloss(w) ? t(norm(w)) : ''}>${esc(w)}</span>` : `<span${w.tip ? t(w.tip) : ''}>${esc(w.label)}</span>`).join(' · ')}</div>` : ''}<div class="c-text">${rich(I.text, { tips, foe: o.side === 'foe' })}</div></div></div>
    <div class="c-cost ${I.cost.cls}"><b${I.cost.tip ? t(I.cost.tip) : ''}>${I.cost.n == null ? '–' : I.cost.n}</b></div><div class="c-tico">${icon(I.T[1])}</div>
    <div class="c-type"><span class="ty">${I.T[0]}</span></div>${I.tier != null ? `<i class="c-corn"></i>${setting(I.tier)}` : ''}
  </div></div>`; }
// a card face down, at any size; with n it is a pile: empty at 0, stacked from 2
function back(o) { o = o || {}; const s = o.scale || 1, one = `<span class="cback" style="transform:scale(${s})"><span><b>G</b></span></span>`, n = o.n;
  return `<span class="kit-back${n === 0 ? ' empty' : n > 1 ? ' stack' : ''}${o.cls ? ' ' + o.cls : ''}" style="width:${Math.round(216 * s)}px;height:${Math.round(304 * s)}px${o.style ? ';' + o.style : ''}"${o.attrs ? ' ' + o.attrs : ''}>${n > 1 ? one + one : ''}${one}</span>`; }
// a card as a name plate; the card itself opens from it
function mini(ref, S, o) { o = o || {}; if (ref == null) return `<span class="mini unknown">${icon('hidden')}Unseen</span>`; const c = typeof ref === 'string' ? { id: ref } : ref, K = X().def(c);
  return `<span class="mini t-${K.type}${o.cls ? ' ' + o.cls : ''}"${tip({ card: c.id, up: !!c.up, side: o.side })}>${icon((TYPE[K.type] || TYPE.trick)[1])}<span>${esc(K.name).replace(/\+$/, '<em>+</em>')}</span>${o.n > 1 ? `<span>×${o.n}</span>` : ''}</span>`; }

// ---------------------------------------------------------------------------------------------------------------- values and bars
const signed = n => (n < 0 ? '\u2212' : '+') + Math.abs(n);
// a value with its symbol: val('coin', 35) · val('body', '19 / 24', { tip: 'body' })
function val(ic, text, o) { o = o || {}; return `<span class="val${o.cls ? ' ' + o.cls : ''}"${tip(o.tip === undefined ? (gloss(ic) ? ic : null) : o.tip)}>${icon(ic)}<b>${text}</b>${o.label ? ` ${o.label}` : ''}</span>`; }
// a bar: cur of max. lose: a hatched stretch that is about to go. mark: a point on it, in the same units. me: green instead of red.
function bar(cur, max, o) { o = o || {}; const p = n => Math.max(0, Math.min(100, 100 * n / Math.max(1, max))), c = Math.max(0, cur), lose = Math.min(c, o.lose || 0);
  return `<div class="bar${o.me ? ' me' : ''}${o.cls ? ' ' + o.cls : ''}"><s style="width:${p(c)}%"></s><i style="width:${p(c)}%"></i><u style="left:${p(c - lose)}%;width:${p(lose)}%"></u>${o.mark != null && o.mark > 0 ? `<em style="left:${p(o.mark)}%"></em>` : ''}</div>`; }
const pips = (n, max, o) => o && o.icon ? `<span class="pips big">${Array.from({ length: Math.max(n, max) }, (_, i) => icon(o.icon, i < n ? '' : 'o')).join('')}</span>` : `<span class="pips">${Array.from({ length: Math.max(n, max) }, (_, i) => `<i class="${i < n ? '' : 'o'}"></i>`).join('')}</span>`;
const gems = (n, max, o) => `<span class="egems${o && o.small ? ' small' : ''}">${Array.from({ length: Math.max(n, max) }, (_, i) => `<i class="egem ${i < n ? '' : 'spent'}"></i>`).join('')}</span>`;
const shield = (n, o) => `<div class="shield${n > 0 ? '' : ' none'}${o && o.cls ? ' ' + o.cls : ''}"${o && o.style ? ` style="${o.style}"` : ''}><svg viewBox="0 0 24 27"><path d="M12 1.5 2.5 5.5v7.2c0 5.6 4 9.9 9.5 12.8 5.5-2.9 9.5-7.2 9.5-12.8V5.5z"/></svg><b${tip(o && o.tip !== undefined ? o.tip : 'guard')}>${n}</b></div>`;
const lozenge = (n, o) => `<div class="lozenge${n > 0 ? '' : ' none'}"${o && o.style ? ` style="${o.style}"` : ''}><b${tip(o && o.tip !== undefined ? o.tip : 'effort')}>${n}</b></div>`;
function chip(ic, html, o) { o = o || {}; return `<span class="chip${o.cls ? ' ' + o.cls : ''}"${tip(o.tip === undefined ? (ic && gloss(ic) ? ic : null) : o.tip)}>${ic ? icon(ic) : ''}${html}</span>`; }
function btn(label, o) { o = o || {}; return `<button type="button" class="btn${o.quiet ? ' quiet' : ''}${o.cls ? ' ' + o.cls : ''}"${o.attrs ? ' ' + o.attrs : ''}${o.off ? ' disabled' : ''}>${label}</button>`; }
// a sheet laid over the screen. Whatever carries data-close inside it is for the page to act on.
function sheet(o) { return `<div class="kit-veil${o.cls ? ' ' + o.cls : ''}"${o.close === false ? '' : ' data-close="veil"'}><div class="kit-sheet"${o.style ? ` style="${o.style}"` : ''}>${o.title ? `<header><h2>${o.title}</h2><span class="sub">${o.sub || ''}</span>${o.close === false ? '' : btn('Close', { quiet: true, attrs: 'data-close="1"' })}</header>` : ''}<div class="body">${o.body || ''}</div>${o.foot ? `<div class="foot">${o.foot}</div>` : ''}</div></div>`; }

// ---------------------------------------------------------------------------------------------------------------- fitting a screen
// A screen is designed for w × h points and for anything larger. In a larger box it is given the room, and from one and a half times the
// design it is drawn larger in half steps, so pictures stay at whole multiples. In a smaller box it is shrunk as a whole, down from minW × minH.
// Returns the size to lay out in, and the scale to draw it at: style the screen's root with width, height and transform: scale(z).
function fit(box, o) { o = Object.assign({ w: 1600, h: 900 }, o); const mw = o.minW || o.w, mh = o.minH || o.h, cw = box.clientWidth || o.w, ch = box.clientHeight || o.h;
  const z = cw >= o.w && ch >= o.h ? Math.max(1, Math.floor(Math.min(cw / o.w, ch / o.h) * 2) / 2) : Math.min(1, cw / mw, ch / mh);
  ZOOM = z; doc.documentElement.style.setProperty('--kz', z); return { w: Math.floor(cw / z), h: Math.floor(ch / z), z }; }

const api = { config, art: (kind, id) => id == null ? null : CFG.art(kind, id), esc, icon, icons: ICONS, glossary, gloss, learn, tip, term, rich, pix, figure, paint, card, cardInfo: info, back, mini, setting, signed, val, bar, pips, gems, shield, lozenge, chip, btn, sheet, fit,
  TYPE, RARITY, TRAIT, get zoom() { return ZOOM; } };
root.Kit = api;
})(typeof self !== 'undefined' ? self : this);
