// Gravitas — the interface kit: the card, symbols, hover explanations, values and bars. Every function returns HTML as a string
// unless it says otherwise. Nothing here knows about any one screen. Load fight.js first, so that cards can be read from it, and teach
// the kit the words of the game once: Kit.learn(DATA.glossary).
(function (root) {
'use strict';
const doc = root.document, X = () => root.Fight;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CFG = { art: () => null, state: () => null, frame: 'tablet', tone: 2 };
// art(kind, id, tier): where a placeholder picture is; state(): the game as it stands; frame: the name of the card's frame (a card has the
// class fr-<frame>, and an empty layer .c-frame above everything in it, so that another frame is a set of rules and one name); tone: the
// level at which painted pictures are toned (2; 0 shows them as painted)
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
  man: '<circle cx="12" cy="7.6" r="3.5"/><path d="M5 20.5c0-4.3 3-7 7-7s7 2.7 7 7z"/>',
  litany: '<path d="M12 6.5c-2-1.4-4.6-2-7.5-2v13c2.9 0 5.5.6 7.5 2 2-1.4 4.6-2 7.5-2v-13c-2.9 0-5.5.6-7.5 2zM12 6.5v13"/>',
  up: '<path d="M12 19.5v-15M6 10.5l6-6 6 6"/>', down: '<path d="M12 4.5v15M6 13.5l6 6 6-6"/>',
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
// Every rule word is explained in one place: data/glossary.js. A page teaches the kit those words once, Kit.learn(DATA.glossary), and the
// kit shows them. The kit holds no explanation of its own: only the symbol for a word whose entry names none, and other spellings of a word.
//   glossary[key] = { name, text, foe?, kind?, icon? }      foe: what the word means when it stands on an enemy's card
const glossary = {};
const SYMBOL = { might: 'might', finesse: 'finesse', wits: 'wits', will: 'will', presence: 'presence', band: 'man', litany: 'litany', trophy: 'name', signature: 'name', ransom: 'coin', slain: 'skull' };
const ALIAS = { body: 'health', weak: 'weakened', armor: 'armour', once: 'once in a fight', used: 'used up', opening: 'begins in hand', 'the dead': 'dead', stall: 'stalled', followup: 'follow-up', windup: 'wind-up', 'wind up': 'wind-up',
  broken: 'breaks', 'break': 'breaks', breaking: 'breaks', wounds: 'wound', oaths: 'oath', burdens: 'burden', loosed: 'ranged', 'guard-card': 'guard card', trophies: 'trophy', companions: 'companion' };
const norm = s => String(s).toLowerCase().replace(/[:.,;]+$/, '').trim();
// a word on an enemy's card may be another word of the glossary than on yours
const FOEWORD = { held: 'wind-up' }, side = (w, foe) => foe && FOEWORD[w] ? FOEWORD[w] : w;
// A page teaches the kit the words of its game: { key: { name, text, foe, kind, icon } }, or key: 'the text'. A word taught twice takes the
// later text. Returns the kit.
function learn(words) { for (const k of Object.keys(words || {})) { const w = typeof words[k] === 'string' ? { text: words[k] } : words[k] || {}, key = norm(k), old = glossary[key] && typeof glossary[key] === 'object' ? glossary[key] : {};
    const g = glossary[key] = Object.assign({}, old, w, { name: w.name || old.name || k, text: w.text || w.rule || old.text || '' }), n = norm(g.name); if (n !== key && !glossary[n] && !ALIAS[n]) ALIAS[n] = key; }
  // "Body" is the old name of Health: whatever still asks for it is given Health
  if (glossary.health && !Object.getOwnPropertyDescriptor(glossary, 'body')) Object.defineProperty(glossary, 'body', { get: () => glossary.health, configurable: true, enumerable: false });
  return api; }
// the entry for a word, by its key, its name or another spelling. foe: as it reads on an enemy's card.
function gloss(key, foe) { if (key == null) return null; let k = norm(key); if (!glossary[k] && ALIAS[k]) k = ALIAS[k]; let g = glossary[k]; if (!g) return null; if (typeof g === 'string') g = { name: String(key).replace(/[:.,;]+$/, ''), text: g };
  const ic = g.icon || SYMBOL[k], text = foe && g.foe ? g.foe : g.text; return ic === g.icon && text === g.text ? g : Object.assign({}, g, { icon: ic, text }); }

// ---------------------------------------------------------------------------------------------------------------- hover explanations
// Two things explain themselves when the pointer rests on them.
//   An element that carries data-tip: a glossary word ('litany'; 'foe:litany' for the word as it reads on an enemy's card), 'card:id', or a
//   description made with Kit.tip({ h, k, i, t, rows, sum, words, foot, card }). Give it only to names, values, bold or underlined words and
//   markers, so that nothing opens from a large area.
//   A card drawn by Kit.card (data-help): beside the card stand the explanation of every bold word on it, and every card it makes or prepares.
// A tip that opens from something on a card stands above the card (or below it), so the two never cover each other or the card's words.
const TIP = { wait: 280, helpWait: 240, off: false, el: null, anchor: null, timer: 0, resolvers: [], help: null, helpFor: null, helpTimer: 0 };
function tip(spec) { return spec == null ? '' : ` data-tip="${esc(typeof spec === 'string' ? spec : JSON.stringify(spec))}"`; }
// lines of a reckoning: [what, how much, class?], and the sum under a rule. class 'head': the line of one card; 'sub': a line that belongs to the head above it
const rowsHtml = spec => `<div class="rows">${(spec.rows || []).map(r => `<div${r[2] ? ` class="r-${esc(r[2])}"` : ''}><span>${rich(r[0], { tips: false })}</span><b>${esc(r[1])}</b></div>`).join('')}${spec.sum ? `<div class="sum"><span>${esc(spec.sum[0])}</span><b>${esc(spec.sum[1])}</b></div>` : ''}</div>`;
const wordHtml = (w, foe) => { const g = gloss(w, foe); return g ? `<div class="w"><b>${g.icon ? icon(g.icon) : ''}${esc(g.name)}${g.kind ? `<i>${esc(g.kind)}</i>` : ''}</b>${rich(g.text, { tips: false })}</div>` : ''; };
// A long explanation (more than about 35 words: a law, mostly) is not set as one block. Each sentence is a line of a list, with its
// numbers and the game's own words marked as they are elsewhere. A run of amounts said in the same words ("on level 1 pays 8 coin, on
// level 2 pays 16 coin, and on level 3 pays 32 coin") is set as a small table, in the text's own words; anything else stays a line.
const LONG = 35, wordsIn = t => String(t).trim().split(/\s+/).length;
function marked(t) { return String(t).replace(/\b[A-Z][a-z]+\b/g, (w, i, all) => { const g = glossary[w.toLowerCase()]; return g && typeof g === 'object' && g.name === w && all.slice(Math.max(0, i - 2), i) !== '**' ? `**${w}**` : w; }).replace(/(^|[^\w\[*])(\d+)(?![\w\]])/g, '$1[$2]'); }
function amounts(sent) { const segs = sent.replace(/[.!?]+\s*$/, '').split(/,\s+(?:and\s+)?/); if (segs.length < 3) return null; const shape = x => x.replace(/\d+/g, '#'), sh = shape(segs[1]); if ((sh.match(/#/g) || []).length !== 2) return null;
  for (let i = 2; i < segs.length; i++) if (shape(segs[i]) !== sh) return null; const s0 = shape(segs[0]); if (!s0.endsWith(sh)) return null; const head = segs[0].slice(0, segs[0].length - (s0.length - s0.lastIndexOf(sh) === sh.length ? segs[0].length - s0.lastIndexOf(sh) : 0)).trim();
  const cut = x => { const m = /^(\D*\d+)(\D*\d+\D*)$/.exec(x); return m ? [m[1].trim(), m[2].trim()] : null; }, rows = [segs[0].slice(s0.lastIndexOf(sh))].concat(segs.slice(1)).map(cut); return rows.every(Boolean) ? { head, rows } : null; }
function longHtml(t) { const ss = String(t).match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)\s*/g) || [String(t)], line = x => rich(marked(x.trim()), { tips: false });
  return `<ul class="long">${ss.filter(x => x.trim()).map(x => { const a = amounts(x.trim()); return a ? `<li>${a.head ? line(a.head + ':') : ''}<span class="amts">${a.rows.map(r => `<span>${line(r[0])}</span><span>${line(r[1])}</span>`).join('')}</span></li>` : `<li>${line(x)}</li>`; }).join('')}</ul>`; }
function tipHtml(spec, a) {
  for (const f of TIP.resolvers) { const h = f(spec, a); if (h) return h; }
  if (typeof spec === 'string') { if (spec.startsWith('card:')) return cardTip({ card: spec.slice(5) }); const foe = spec.startsWith('foe:'), g = gloss(foe ? spec.slice(4) : spec, foe); return g ? tipHtml({ h: g.name, i: g.icon, k: g.kind, t: g.text }) : null; }
  if (spec.card) return cardTip(spec);
  let h = spec.h ? `<h4>${spec.i ? icon(spec.i) : ''}${esc(spec.h)}</h4>` : '';
  if (spec.k) h += `<span class="k">${esc(spec.k)}</span>`;
  if (spec.rows) h += rowsHtml(spec);
  if (spec.lead) h += `<p class="lead">${rich(spec.lead, { tips: false })}</p>`;   // the short of it, before the long of it
  if (spec.t) h += [].concat(spec.t).filter(Boolean).map(t => wordsIn(t) > LONG ? longHtml(t) : `<p>${rich(t, { tips: false })}</p>`).join('');
  if (spec.no) h += `<p class="no">${esc(spec.no)}</p>`;
  if (spec.words) h += spec.words.map(w => wordHtml(w, spec.foe)).join('');
  if (spec.foot) h += `<p class="foot">${esc(spec.foot)}</p>`;
  return h || null;
}
// A card's name, wherever it is written, finds the card.
let NAMES = null, NAMES_OF = null;
const unesc = s => String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function byName(w, foe) { const F = X(); if (!F) return null; if (NAMES_OF !== F.CARDS) { NAMES_OF = F.CARDS; NAMES = {}; for (const id of Object.keys(F.CARDS)) { const n = norm(F.CARDS[id].name || ''); if (n) (NAMES[n] = NAMES[n] || []).push(id); } }
  const l = NAMES[norm(unesc(w))]; return !l ? null : l.find(id => !!F.CARDS[id].enemy === !!foe) || l[0]; }
// The cards a card makes or prepares, each with what becomes of it: [{ id, side, label }]. Read from what the card does, not from its words;
// a card its words name in bold is added, so that a card named is always a card shown.
function makes(K, id, foe) { const F = X(), out = [], seen = {}, add = (cid, side, label) => { if (!cid || cid === id || seen[cid] || !F.CARDS[cid]) return; seen[cid] = 1; out.push({ id: cid, side, label }); };
  if (K.wind) add(K.wind, 'foe', 'Prepared. The enemy plays this card next round.');
  (function go(l) { for (const e of l || []) { if (!Array.isArray(e)) continue;
      if (e[0] === 'burden') add(e[1], null, e[2] ? 'Added to your deck for the rest of the run.' : 'Added to your discard pile for this fight.'); else if (e[0] === 'addCard') add(e[1], 'foe', 'Added to the enemy’s deck.');
      else if (e[0] === 'if' || e[0] === 'chance') { go(e[2]); go(e[3]); } } })([].concat(K.fx || [], K.unplayed || [], K.thrown || [], K.onDraw || []));
  ((foe && K.foeText) || K.text || '').replace(/\*\*(.+?)\*\*/g, (_, w) => { if (!gloss(w)) { const cid = byName(w, foe); if (cid) add(cid, F.CARDS[cid].enemy ? 'foe' : null, 'Named on this card.'); } return ''; });
  return out; }
// what stands beside a card: its bold words explained, the cards it makes shown. spec: { id, up, side } or, for a card that is no card of the game, { words, side }.
function helpParts(spec) { const F = X(), foe = spec.side === 'foe', S = CFG.state(); let words = spec.words || [], cards = [];
  if (spec.id && F && F.CARDS[spec.id]) { const I = info({ id: spec.id, up: !!spec.up }, S, { side: spec.side }); words = I.words.slice(); for (const w of spec.more || []) { const k = side(norm(w), foe); if (gloss(k) && !words.includes(k)) words.push(k); } cards = makes(I.K, spec.id, foe);
    for (const k of cards) for (const w of info({ id: k.id }, S, { side: k.side || undefined }).words) if (!words.includes(w)) words.push(w); }   // and the words of the cards it makes
  return { words, cards, foe, S }; }
function helpHtml(spec) { const P = helpParts(spec); if (!P.words.length && !P.cards.length) return null;
  const W = P.words.map(w => wordHtml(w, P.foe)).join(''), C = P.cards.map(k => `<figure><figcaption>${esc(k.label)}</figcaption>${card({ id: k.id }, P.S, { side: k.side || undefined, tips: false })}</figure>`).join('');
  return `${W ? `<div class="words">${W}</div>` : ''}${C ? `<div class="cards${P.cards.length > 1 ? ' many' : ''}">${C}</div>` : ''}`; }
// a card shown whole, with its words explained beside it: what opens from a card's name plate (Kit.mini)
function cardTip(spec) { const F = X(); if (!F) return null; let id = spec.card, up = !!spec.up; if (/\+$/.test(id)) { id = id.slice(0, -1); up = true; }
  if (!F.CARDS[id]) return null; const ref = { id, up }, S = CFG.state(), I = info(ref, S, { side: spec.side }), more = helpHtml({ id, up, side: spec.side });
  return `<div>${card(ref, S, { side: spec.side, tips: false })}</div><div class="side"><h4>${esc(I.K.name)}</h4><span class="k">${esc(I.kind)}</span>${[].concat(spec.t || []).filter(Boolean).map(t => `<p>${rich(t, { tips: false })}</p>`).join('')}${spec.foot ? `<p class="foot">${esc(spec.foot)}</p>` : ''}</div>${more ? `<div class="kit-help in">${more}</div>` : ''}`; }
function showTip(a) { if (TIP.off || !a.isConnected) return; let spec = a.getAttribute('data-tip'); if (!spec) return; if (spec[0] === '{') { try { spec = JSON.parse(spec); } catch (e) { return; } }
  const html = tipHtml(spec, a); if (!html) return; const el = TIP.el = doc.createElement('div'); el.className = 'kit-tip' + (typeof spec === 'object' && spec.card || (typeof spec === 'string' && spec.startsWith('card:')) ? ' withcard' : ''); el.setAttribute('role', 'tooltip'); el.innerHTML = html; doc.body.appendChild(el);
  const r = a.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, vw = root.innerWidth, vh = root.innerHeight, gap = 9;
  let x = r.left + Math.min(0, (r.width - Math.min(w, 60)) / 2), y = r.bottom + gap; if (y + h > vh - 6) y = r.top - gap - h >= 6 ? r.top - gap - h : Math.max(6, vh - h - 6);
  if (y < r.bottom && y + h > r.top) x = r.right + gap + w <= vw - 6 ? r.right + gap : r.left - gap - w;   // no room above or below: stand beside it
  const host = a.closest('.cw');
  if (host) { const c = host.getBoundingClientRect(), note = host.querySelector('.tag.why'), nr = note && note.offsetParent ? note.getBoundingClientRect() : null, top = nr ? Math.min(c.top, nr.top) : c.top;   // opened from a card: above the card, or below it
    x = Math.max(Math.min(c.left, c.right - w), Math.min(r.left + r.width / 2 - w / 2, Math.max(c.left, c.right - w))); y = top - gap - h >= 6 ? top - gap - h : c.bottom + gap + h <= vh - 6 ? c.bottom + gap : Math.max(6, vh - h - 6); }
  el.style.left = Math.round(Math.max(6, Math.min(x, vw - w - 6))) + 'px'; el.style.top = Math.round(y) + 'px'; }
function showHelp(cw) { if (TIP.off || !cw.isConnected) return; let spec; try { spec = JSON.parse(cw.getAttribute('data-help')); } catch (e) { return; }
  const html = helpHtml(spec); if (!html) return; const el = TIP.help = doc.createElement('div'); el.className = 'kit-help'; el.innerHTML = html; doc.body.appendChild(el);
  const c = cw.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, vw = root.innerWidth, vh = root.innerHeight, gap = 12, side = cw.closest('[data-help-side]'), left = !!side && side.getAttribute('data-help-side') === 'left' && c.left - gap - w >= 6, right = !left && (c.right + gap + w <= vw - 6 || c.left - gap - w < 6);   // data-help-side="left" on the card or around it: the explanation opens to the left where it has room
  el.style.left = Math.round(right ? Math.min(c.right + gap, Math.max(6, vw - w - 6)) : c.left - gap - w) + 'px'; el.style.top = Math.round(Math.max(6, Math.min(c.top, vh - h - 6))) + 'px'; }
function hideHelp() { clearTimeout(TIP.helpTimer); TIP.helpFor = null; if (TIP.help) { TIP.help.remove(); TIP.help = null; } }
function hideOne() { clearTimeout(TIP.timer); TIP.anchor = null; if (TIP.el) { TIP.el.remove(); TIP.el = null; } }
function hideTip() { hideOne(); hideHelp(); }
if (doc) {
  doc.addEventListener('mouseover', e => { const t = e.target; if (!t || !t.closest) return; const a = t.closest('[data-tip]'), c = t.closest('[data-help]');
    if (a !== TIP.anchor) { hideOne(); if (a && !TIP.off) { TIP.anchor = a; TIP.timer = setTimeout(() => showTip(a), TIP.wait); } }
    if (c !== TIP.helpFor) { hideHelp(); if (c && !TIP.off) { TIP.helpFor = c; TIP.helpTimer = setTimeout(() => showHelp(c), TIP.helpWait); } } });
  doc.addEventListener('mousedown', hideTip, true); doc.addEventListener('scroll', hideTip, true); doc.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  doc.documentElement.addEventListener('mouseleave', hideTip);
}
tip.hide = hideTip; tip.use = f => { TIP.resolvers.push(f); }; tip.html = tipHtml; tip.help = helpHtml;
Object.defineProperty(tip, 'wait', { get: () => TIP.wait, set: n => { TIP.wait = n; TIP.helpWait = Math.min(TIP.helpWait, n); } });
Object.defineProperty(tip, 'off', { get: () => TIP.off, set: b => { TIP.off = !!b; if (b) hideTip(); } });
const term = (key, label) => `<span class="term"${tip(key)}>${label == null ? esc((gloss(key) || { name: key }).name) : label}</span>`;

// ---------------------------------------------------------------------------------------------------------------- words on a card
// **keyword** is bold and explains itself; a bold word that is the name of a card shows that card. [7] is a number, [9+] one that stands
// higher than usual and [5-] one that stands lower, as the rules mark them (Fight.text); [9^] is a number an upgrade changed.
// o.nums: one entry for each number in the words, in order: what opens from that number (a tip), or null.
function rich(s, o) { o = o || {}; const tips = o.tips !== false; let i = 0;
  return esc(s).replace(/\*\*(.+?)\*\*/g, (_, w) => { const k = side(norm(unesc(w)), o.foe), g = gloss(k), cid = !g && tips ? byName(w, o.foe) : null; return `<b class="kw"${!tips ? '' : g ? tip(o.foe ? 'foe:' + k : k) : cid ? tip('card:' + cid) : ''}>${w}</b>`; })
    .replace(/\[(-?\d+)([+\-!]?)(\^?)\]/g, (_, n, m, u) => { const spec = o.nums ? o.nums[i] : null; i++; return `<span class="n${m === '-' || m === '!' ? ' dn' : m || u ? ' up' : ''}"${tips && spec ? tip(spec) : ''}>${n}</span>`; })
    .replace(/\u0001/g, '<span class="n up txt">').replace(/\u0002/g, '</span>').replace(/\n/g, '<br>'); }
// what an upgrade changed, marked for rich(): changed numbers, and sentences that are new
const SENT = /[^.!?]+[.!?]*\s*/g, NUM = /\[(-?\d+)([+\-!]?)\]/g;
function changed(base, up) { const B = base.match(SENT) || [], shape = s => s.replace(NUM, '#').trim();
  return (up.match(SENT) || []).map(s => { if (B.some(b => b.trim() === s.trim())) return s; const b = B.find(b => shape(b) === shape(s));
    if (!b) return '\u0001' + s.replace(/\s+$/, '') + '\u0002' + (/\s$/.test(s) ? ' ' : ''); const old = b.match(NUM) || []; let i = 0; return s.replace(NUM, (m, n, k) => old[i++] === m ? m : `[${n}${k}^]`); }).join(''); }

// ---- a number on a card, reckoned: what the rules say it is made of (Fight.parts), in plain words ----
const NUMBER_OF = { me: { a: 'Damage of this attack', g: 'Guard this card gives', h: 'Hex this card applies', f: 'Fear this card applies', c: 'What this Companion does' },
  foe: { a: 'Damage of the enemy’s attack', g: 'Guard the enemy gains', h: 'Hex the enemy applies', f: 'Fear', c: 'What this card does' } };
const NUMBER_IC = { a: 'fight', g: 'guard', h: 'hex', f: 'fear', c: 'companion' };
const some = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
// what a growing number counts, with the count
const COUNTED = { litany: (n, who) => who === 'foe' ? `Litany count ${n}` : some(n, 'Litany card', 'Litany cards') + ' played', wounds: n => some(n, 'Wound') + ' in your deck', woundsHand: n => some(n, 'Wound') + ' in your hand', burdensHand: n => some(n, 'Burden') + ' in your hand',
  dreadHand: n => `${n} Dread in your hand`, burdens: n => some(n, 'Burden') + ' in your deck', oaths: n => some(n, 'Oath card') + ' in your deck', companionsHand: n => some(n, 'Companion card') + ' in your hand', attacks: n => some(n, 'attack') + ' you made this round',
  played: n => some(n, 'card') + ' you played this round', nerve: n => `${n} Nerve`, missing: n => `${n} Health you are missing`, round: n => `Round ${n}`, gone: n => some(n, 'round') + ' gone by', guard: (n, who) => `${who === 'foe' ? 'The enemy’s' : 'Your'} Guard ${n}`,
  theirGuard: (n, who) => `${who === 'foe' ? 'Your' : 'The enemy’s'} Guard ${n}`, theirHex: (n, who) => `${n} Hex on ${who === 'foe' ? 'you' : 'the enemy'}`, theirBleed: (n, who) => `${n} Bleed on ${who === 'foe' ? 'you' : 'the enemy'}`, theirFear: n => `${n} Fear on the enemy`,
  reached: n => `${n} Health your attacks took this round`, held: n => `Held for ${some(n, 'round')}`, rage: n => `The enemy’s Rage ${n}`, men: n => `${n} of the band standing`, coin: n => `Your coin ${n}` };
// x: one entry of Fight.parts or Fight.now. whole: with what it has grown by (the number after "Now"); otherwise the number as the words state it.
// plain: without the notes on what happens to an attack after its number is made up (for a caller that lists those lines itself).
function numberTip(x, S, who, c, whole, plain) { const F = X(), fight = S && S.fight && S.fight.turn ? S.fight : null, K = F.def(c), rows = [['Printed on the card', String(x.base)]], notes = [];
  const add = (label, n) => rows.push([label, signed(n)]);
  for (const p of x.parts || []) switch (p.from) {
    case 'might': case 'finesse': case 'wits': case 'presence': add(`${p.from[0].toUpperCase() + p.from.slice(1)} ${p.of}`, p.n); break;
    case 'gear': add('Your gear', p.n); break;
    case 'level': add('The enemy’s strength in this place', p.n); break;
    case 'weak': add(who === 'foe' ? 'The enemy is Weakened' : 'You are Weakened', p.n); break;
    case 'chain': add(`${some(fight ? fight.turn.attacks : 0, 'attack')} you made this round`, p.n); break;
    case 'edge': if (who === 'foe') add(p.n > 0 ? 'The enemy grew stronger in this fight' : 'Lowered for the rest of this fight', p.n);
      else { const t = fight ? fight.turn.edge : 0, f = fight ? fight.pw.edge : 0; if (t && f && t + f === p.n) { add('Raised for this round', t); add('Raised for this fight', f); } else add(f && !t ? 'Raised for this fight' : t && !f ? 'Raised for this round' : 'Raised for this round or this fight', p.n); } break;
    case 'grow': if (whole) { let n = null; try { n = F.COUNT[p.key](S, who, c); } catch (e) { n = null; } add(n != null && COUNTED[p.key] ? COUNTED[p.key](n, who) : 'What it has grown by', p.n); } break;
    default: add('Something else', p.n); }
  const v = whole ? x.value : Math.max(0, x.value - (x.grown || 0)), raw = rows.reduce((t, r, i) => t + (i ? +String(r[1]).replace('\u2212', '-') : +r[1]), 0); if (raw < 0) rows.push(['It is never less than 0', '']);
  if (x.grows && !whole) notes.push('This number grows. “Now” at the foot of the card shows what it comes to.');
  // what happens to an attack after its number is made up: said, never counted in
  if (x.k === 'a' && fight && !plain) { const f = fight.foe, T = fight.turn, fx = JSON.stringify(K.fx || []);
    if (who !== 'foe') { if (T.once) notes.push(`Your next attack deals ${T.once} more. That is not counted here.`); if (f.armour && !T.pierce && !/"pierce":true/.test(fx)) notes.push(`The enemy’s Armour takes ${f.armour} off when the attack lands.`); if (f.natures.includes('bodiless') && !T.blessed && !/"holy":true/.test(fx)) notes.push('The enemy is Bodiless: the attack deals half.'); }
    else { if (T.untouched) notes.push('The enemy’s attacks deal no damage to you this round.'); else if (T.cut && !f.natures.includes('mindless')) notes.push(`${T.cut} more is taken off the enemy’s attacks this round, in all.`); } }
  return { h: (NUMBER_OF[who === 'foe' ? 'foe' : 'me'][x.k] || 'This number') + (whole ? ', now' : ''), i: NUMBER_IC[x.k], rows, sum: [whole ? 'Now' : x.grows ? 'Before it grows' : 'This card, now', String(v)], t: notes }; }

// ---------------------------------------------------------------------------------------------------------------- pictures
// Small pixel pictures are drawn on a canvas at a whole multiple of their size, without smoothing. Where the size on screen is not a
// whole multiple (a card that has risen, a window smaller than the design), the next whole multiple is drawn and fitted, so pixels stay even.
const IMGS = new Map(); let ZOOM = 1;

// ---- finished pictures
// The game shows a finished picture where there is one and the placeholder everywhere else. The finished pictures are listed by
// art/final/manifest.js (the Art Studio writes it). The page tells the kit once: Kit.finals(window.GRAVITAS_FINAL, 'path/to/art/final/').
// A picture is named '<kind>/<the game's own id>': card/strike, hero/sworn, enemy/tollmen, follower/hound, gear/arming-sword,
// place/heath (the place picture), ground/heath (the ground behind a fight there). final(name) is the one place that says whether a
// thing has a finished picture. Every picture the kit draws passes through whose() below, which finds the thing a picture is of:
//   1. The caller says so: Kit.card (always), Kit.figure(fig, mul, { of: 'hero/sworn' }), Kit.pic(kind, id, w, h, mul), Kit.pix(..., of).
//   2. The caller gave only a placeholder (Kit.figure('hedge-knight'), Kit.pix(address of a placeholder)). If one thing of the game
//      uses that placeholder, the picture is of that thing.
//   3. Several things share that placeholder (a hero and three enemies wear the same pixel figure). Then the page around the picture
//      decides: an element around it with data-of="hero/sworn"; a hover explanation around it that names the thing (the run screens'
//      tiles do) or is headed by its name; a button that chooses a hero or opens your character; or, last, the name of exactly
//      one of those things written beside the picture.
//      Where nothing says which, the placeholder stays: a wrong finished picture is worse than a placeholder.
//   A caller that shows a placeholder for something else (a person of an event, who has no finished picture) says of: false.
// A thing may have several finished pictures (the list names the others under "more"); a card always has exactly one. The rule is
// one look per thing for a whole run: the page hands the kit the run's seed when a run starts or is loaded, Kit.look(seed), and final()
// picks among the main picture and the others by a hash of that seed and the thing's name. So an enemy, a follower or a piece of gear
// looks the same from the start of a run to its end, and may look different in the next run. With no seed (the title screen, the
// development pages) the main picture is shown. A caller may give its own key in place of the run's seed, for two of the same thing
// that should differ (a site of the map): Kit.figure(fig, mul, { of, look: key }), Kit.pic(..., key), Kit.final(name, key).
// A finished picture is painted, not pixel art. It is toned once (see "toning" below) and drawn into the canvas element whole, as large
// as the screen needs it; the style sheet lets it cover its field (kit.css: .kit-pix.final, object-fit). No halo, no whole-multiple scaling.
const FIN = { base: '', pics: {}, n: 0 }; let THINGS = null, LOOK = null;
function finals(list, base) { FIN.pics = (list && list.pictures) || {}; if (base != null) FIN.base = base; FIN.n = Object.keys(FIN.pics).length; THINGS = null;
  if (doc) doc.querySelectorAll('canvas.kit-pix').forEach(draw); return api; }
function look(seed) { const v = seed == null || seed === '' ? null : String(seed); if (v === LOOK) return api; LOOK = v; if (doc && FIN.n) doc.querySelectorAll('canvas.kit-pix').forEach(draw); return api; }
const mixed = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const OTHER_NAME = { enemy: 'foe', foe: 'enemy' };
// name: 'enemy/tollmen' ('foe/tollmen' is the same thing). key: a caller's own key in place of the run's seed (see above).
function final(name, key) { if (!FIN.n || !name) return null; const i = name.indexOf('/'), k0 = name.slice(0, i), kind = k0 === 'foe' ? 'enemy' : k0, own = kind + name.slice(i); let p = FIN.pics[name]; if (!p && OTHER_NAME[k0]) p = FIN.pics[OTHER_NAME[k0] + name.slice(i)];
  if (!p || !p.file) return null; let nth = 0; const by = key != null && key !== '' ? String(key) : LOOK;
  if (kind !== 'card' && by != null && Array.isArray(p.more) && p.more.length) { const all = [p].concat(p.more.filter(m => m && m.file)); nth = mixed(by + '|' + own) % all.length; p = all[nth]; }
  return { name: own, kind, nth, src: FIN.base + p.file + (p.t != null ? '?t=' + p.t : ''), w: p.w, h: p.h }; }
// every thing of the game that has a placeholder picture, by the address of that placeholder
function things() { if (THINGS && THINGS.art === CFG.art) return THINGS; const by = new Map(), names = {}, F = X(), D = (root.Run && root.Run.D) || {};
  const add = (src, name, called) => { if (!src) return; names[name] = called; const l = by.get(src); if (l) l.push(name); else by.set(src, [name]); };
  try { for (const id in D.heroes || {}) add(CFG.art('figure', D.heroes[id].fig), 'hero/' + id, D.heroes[id].name);
    for (const id in (F && F.FOES) || {}) add(CFG.art('figure', F.FOES[id].fig), 'enemy/' + id, F.FOES[id].name);
    for (const id in D.followers || {}) add(CFG.art('figure', D.followers[id].who), 'follower/' + id, D.followers[id].name);
    for (const id in D.gear || {}) add(CFG.art('item', D.gear[id].art, D.gear[id].tier), 'gear/' + id, D.gear[id].name);
    for (const id in D.places || {}) add(CFG.art('place', id), 'place/' + id, D.places[id].name); } catch (e) { /* a page without the data: only what is named outright is found */ }
  return THINGS = { art: CFG.art, by, names }; }
// the one thing a placeholder is the picture of ('place/heath'), or null where it is the picture of none or of several
const thing = src => { const l = things().by.get(src); return l && l.length === 1 ? l[0] : null; };
// what a thing is called: called('hero/sworn')
function called(of) { const i = String(of || '').indexOf('/'), k = of.slice(0, i), id = of.slice(i + 1), D = (root.Run && root.Run.D) || {}, F = X(), l = k === 'gear' ? D.gear : k === 'follower' ? D.followers : k === 'hero' ? D.heroes : k === 'enemy' || k === 'foe' ? F && F.FOES : k === 'place' || k === 'ground' ? D.places : k === 'card' ? F && F.CARDS : null; return (l && l[id] && l[id].name) || ''; }
// The address of the placeholder of a thing named by kind and id (for a caller that knows the thing and not its placeholder).
function placeholder(kind, id, tier) { const F = X(), D = (root.Run && root.Run.D) || {}, of = (o, k) => o && o[id] ? o[id][k] : null;
  switch (kind) { case 'card': { const c = F && F.CARDS[id]; return c && c.art != null ? CFG.art('card', c.art) : null; } case 'hero': return CFG.art('figure', of(D.heroes, 'fig'));
    case 'enemy': case 'foe': return CFG.art('figure', of(F && F.FOES, 'fig')); case 'follower': return CFG.art('figure', of(D.followers, 'who'));
    case 'gear': { const g = (D.gear || {})[id]; return g ? CFG.art('item', g.art, g.tier) : null; } case 'place': case 'ground': return CFG.art('place', id); default: return CFG.art(kind, id, tier); } }
// The picture of a thing: { final: true, name, src, w, h } where art/final holds it, else { final: false, name, src: its placeholder }.
function picture(kind, id, key) { const name = (kind === 'foe' ? 'enemy' : kind) + '/' + id, f = final(name, key); return f ? Object.assign({ final: true }, f) : { final: false, name, src: placeholder(kind, id) || null }; }
// which of several things that share a placeholder is meant here: what the page around the picture says
function hinted(cv, list) { const has = k => k && list.includes(k) ? k : null, N = things().names, named = t => { const m = list.filter(x => N[x] && N[x] === t); return m.length === 1 ? m[0] : null; }; let k = null;
  const a = cv.closest('[data-of]:not(canvas)'); if (a && (k = has(a.getAttribute('data-of')))) return k;
  for (let t = cv.closest('[data-tip]'), n = 0; t && n < 3; t = t.parentElement && t.parentElement.closest('[data-tip]'), n++) { const v = t.getAttribute('data-tip') || ''; if (v[0] !== '{') continue;
    try { const o = JSON.parse(v); if ((k = has(o.of) || has(o.rvGear && 'gear/' + o.rvGear) || has(o.rvFollower && 'follower/' + o.rvFollower) || has(o.rvFoe && 'enemy/' + o.rvFoe) || (typeof o.h === 'string' && named(o.h)))) return k; } catch (e) { /* not a specification */ } }
  const d = cv.closest('[data-do^="hero:"]'); if (d && (k = has('hero/' + d.getAttribute('data-do').slice(5)))) return k;
  if (cv.closest('[data-do="character"]')) { const S = CFG.state && CFG.state(); if (S && S.me && (k = has('hero/' + S.me.hero))) return k; }   // the button that opens your character shows your character
  const box = (cv.closest('.kit-fig') || cv).parentElement, sheet = cv.closest('.kit-sheet'), said = [];
  if (box) box.querySelectorAll('.t-name, h2, h3, h4').forEach(n => said.push(n.textContent.trim())); if (sheet) { const h = sheet.querySelector('header h2'); if (h) said.push(h.textContent.trim()); }
  const m = list.filter(x => N[x] && said.includes(N[x])); return m.length === 1 ? m[0] : null; }
function whose(cv) { if (!FIN.n) return null; const of = cv.dataset.of, key = cv.dataset.look; if (of) return of === '-' ? null : final(of, key); const list = things().by.get(cv.dataset.src); if (!list) return null;
  if (list.length === 1) return final(list[0], key); if (!list.some(n => final(n))) return null; const k = hinted(cv, list); return k ? final(k, key) : null; }
// ---- toning
// A painted picture is drawn towards the interface's own colours once, when it is first shown, into a canvas of its own, and every
// place that shows it is drawn from that copy: wide bright areas are turned down, white becomes aged paper, black becomes the ink of
// the cards, and a thin warm wash lies over all. Only drawing and blending: no point of a picture is read back, so it works for a page
// opened from a file, and nothing is filtered while the game runs. (The recipes are the frame drafts': drafts/frames/frames.js, level 2,
// and frames2.js, the stronger ground.)
const INK = '#0c0e12', PAPER = '#e6d9ba', WASH = '#1b150d';
const blank = (w, h) => { const c = doc.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const lay = (g, op, colour, a) => { g.globalCompositeOperation = op; g.globalAlpha = a == null ? 1 : a; g.fillStyle = colour; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
const grey = v => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})`; };
// Where a picture is bright over a wide area (a sky, snow, bare paper) it is turned down; where it is dark it is left alone. The picture
// is drawn very small (its brightness on a coarse grid), turned to grey, cut off below t, inverted and spread out again: a sheet of
// gain between 1 (dark places) and 1 - k * (1 - t) (white places), by which the picture is multiplied.
function gainSheet(src, k, t, grid) { let w = src.width, h = src.height, cur = src; const small = Math.max(4, grid || 10);
  while (Math.max(w, h) > small) { w = Math.max(1, Math.ceil(w / 2)); h = Math.max(1, Math.ceil(h / 2)); const n = blank(w, h), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, w, h); cur = n; }
  const g = cur.getContext('2d'); lay(g, 'saturation', '#808080'); lay(g, 'lighten', grey(t)); lay(g, 'difference', '#ffffff'); lay(g, 'lighter', grey(t)); lay(g, 'source-over', '#ffffff', 1 - k);
  while (Math.max(w, h) < 160) { w *= 2; h *= 2; const n = blank(w, h), q = n.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cur, 0, 0, w, h); cur = n; }
  return cur; }
function turnDown(g, k, t, grid) { const m = gainSheet(g.canvas, k, t, grid); g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, g.canvas.width, g.canvas.height); g.globalCompositeOperation = 'source-over'; }
const TONES = {
  // every painted picture: wide bright areas down, whites to paper, a thin warm wash, blacks to the ink of the interface
  2: g => { turnDown(g, .42, .36); lay(g, 'saturation', '#808080', .08); lay(g, 'multiply', PAPER); lay(g, 'source-over', WASH, .06); lay(g, 'lighten', INK); },
  // the ground behind a fight: turned down hard where it is bright, greyed, flattened with the stage's own dark, and darkened, so that it recedes. One rule for every place.
  g: g => { turnDown(g, .74, .18, 14); lay(g, 'saturation', '#808080', .3); lay(g, 'multiply', '#c2bcae'); lay(g, 'source-over', '#0f1115', .15); lay(g, 'lighten', INK); lay(g, 'saturation', '#808080', .42); lay(g, 'source-over', '#0f1115', .3); lay(g, 'multiply', '#c4c1ba'); },
  // a fighter who is down: the same picture without its colour, dark
  x: g => { lay(g, 'saturation', '#808080', .9); lay(g, 'multiply', '#a4a7af'); lay(g, 'lighten', INK); },
  // a bright pixel ground where its points cannot be read (a page opened from a file): turned down where it is bright, as dusked() does
  d: g => { turnDown(g, .76, .1, 12); },
};
// Toning takes a few thousandths of a second for a picture. So that a screen with many new pictures (a whole deck) does not stall, no
// more than BUDGET of it is done between two frames: the pictures left over stay dark for a frame or two and are drawn then.
const BAKE = { spent: 0, raf: 0, wait: new Set(), n: 0, ms: 0, most: 0, BUDGET: 6 };
function pump() { BAKE.raf = 0; BAKE.spent = 0; const l = [...BAKE.wait]; BAKE.wait.clear(); for (const c of l) if (c.isConnected) draw(c); }
function toned(r, level) { const key = String(level), f = TONES[key]; if (!f) return r.img; r.tones = r.tones || {}; if (r.tones[key]) return r.tones[key];
  const t0 = root.performance.now(), w = r.img.naturalWidth, h = r.img.naturalHeight, s = Math.min(1, 1280 / Math.max(w, h)), c = blank(w * s, h * s), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(r.img, 0, 0, c.width, c.height); f(g); r.tones[key] = c;
  const ms = root.performance.now() - t0; BAKE.spent += ms; BAKE.n++; BAKE.ms += ms; BAKE.most = Math.max(BAKE.most, ms); if (!BAKE.raf) BAKE.raf = root.requestAnimationFrame(pump); return c; }
const toneOf = cv => cv.dataset.tone != null && cv.dataset.tone !== '' ? cv.dataset.tone : cv.dataset.fx === 'dusk' ? 'g' : CFG.tone;
// A finished picture takes its field. The figure it stands in becomes a panel (kit.css). The canvas holds the picture whole (or, in a
// frame that showed the head of a pixel figure, its head and shoulders), no larger than the screen needs; data-flip="1" mirrors it.
function finish(cv, f) { const r = load(f.src), box = cv.parentNode;
  if (cv._final !== f.src) { cv._final = f.src; cv._key = null; cv._drawn = false; cv.classList.remove('whole', 'fx-live'); cv.classList.add('final', 'final-' + f.kind);
    if (box && box.classList) { box.classList.remove('noart'); if (box.classList.contains('kit-fig')) { box.classList.add('final'); const bw0 = box.offsetWidth; box.classList.toggle('slight', bw0 > 0 && bw0 < 110); box.classList.toggle('mid', bw0 >= 110 && bw0 < 190); const hc = cv.previousElementSibling; if (hc && hc.classList.contains('kit-halo')) hc.remove(); } }
    cut(cv); }
  const level = toneOf(cv), iw = r.img.naturalWidth, ih = r.img.naturalHeight, cw = cv.offsetWidth, ch = cv.offsetHeight, person = f.kind === 'hero' || f.kind === 'enemy', head = cw > 0 && ((cv.classList.contains('cut') && person) || (cv.dataset.cut === 'head' && (person || f.kind === 'follower')));
  let sx = 0, sy = 0, sw = iw, sh = ih; if (head) { sw = iw / 1.45; sh = Math.min(ih, sw * ch / cw); sx = (iw - sw) / 2; sy = .2 * (ih - sh); }
  // as large as it is seen: the field covered, at the density of the screen and the size of the window (a card may rise to 1.25)
  const dpr = root.devicePixelRatio || 1, grow = cv.closest('.c-win') ? 1.25 : 1, need = cw && ch ? Math.max(cw / sw, ch / sh) * dpr * ZOOM * grow : 1, k = Math.min(1, Math.max(need, 64 / Math.max(sw, sh))), bw = Math.max(1, Math.round(sw * k)), bh = Math.max(1, Math.round(sh * k));
  const key = [f.src, level, cv.dataset.flip || '', bw, bh, Math.round(sx), Math.round(sy)].join('|'); if (cv._key === key) return;
  if (TONES[String(level)] && !(r.tones && r.tones[String(level)]) && BAKE.spent > BAKE.BUDGET) { BAKE.wait.add(cv); cv.width = cv.height = 2; return; }
  const src = toned(r, level), q = (src.width || iw) / iw; cv.width = bw; cv.height = bh; const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (cv.dataset.flip === '1') { g.translate(bw, 0); g.scale(-1, 1); } g.drawImage(src, sx * q, sy * q, sw * q, sh * q, 0, 0, bw, bh); cv._key = key; }
// A frame around a picture may show only a part of its field (a tile that showed the head of a pixel figure). A finished picture
// covers what is seen: where less than three quarters of the field is inside the frame, the picture fills the frame instead.
function cut(cv) { let p = cv.parentElement, frame = null; for (let n = 0; p && n < 3 && !frame; n++, p = p.parentElement) { if (p.classList.contains('kit-fig') || p.classList.contains('c-win')) return; const o = root.getComputedStyle(p); if (o.overflowX === 'hidden' || o.overflowY === 'hidden') frame = p; }
  if (!frame || !cv.offsetWidth) return; const r = cv.getBoundingClientRect(), c = frame.getBoundingClientRect(); if (!r.width || !c.width) return;
  const seen = Math.max(0, Math.min(r.right, c.right) - Math.max(r.left, c.left)) * Math.max(0, Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top)); if (seen >= .75 * r.width * r.height) return;
  const k = r.width / cv.offsetWidth; cv._was = [cv.style.width, cv.style.height, cv.style.margin]; cv.style.width = c.width / k + 'px'; cv.style.height = c.height / k + 'px'; cv.style.margin = `${(c.top - r.top) / k}px 0 0 ${(c.left - r.left) / k}px`; cv.classList.add('cut'); }
function unfinish(cv) { cv._final = null; cv._key = null; BAKE.wait.delete(cv); cv.className = cv.className.replace(/\b(final(-\w+)?|cut)\b/g, '').replace(/\s+/g, ' ').trim(); cv.style.backgroundImage = ''; if (cv._was) { cv.style.width = cv._was[0]; cv.style.height = cv._was[1]; cv.style.margin = cv._was[2]; cv._was = null; }
  const box = cv.parentNode; if (box && box.classList) { box.classList.remove('final', 'slight', 'mid');   // a figure that stood as a panel stands free again, with its outline
    if (box.classList.contains('kit-fig') && doc && !(cv.previousElementSibling && cv.previousElementSibling.classList.contains('kit-halo'))) { const hc = doc.createElement('canvas'); hc.className = 'kit-halo'; hc.width = hc.height = 1; hc.setAttribute('aria-hidden', 'true'); box.insertBefore(hc, cv); } } }
function load(src) { let r = IMGS.get(src); if (!r) { r = { img: new Image(), ok: null, wait: new Set() }; IMGS.set(src, r);
  // (decoded before it is drawn, so that the first drawing of a painted picture does not wait for it)
  const ready = () => { r.ok = true; r.wait.forEach(draw); r.wait.clear(); }; r.img.onload = () => { if (r.img.decode) r.img.decode().then(ready, ready); else ready(); }; r.img.onerror = () => { r.ok = false; r.wait.forEach(draw); r.wait.clear(); }; r.img.src = src; } return r; }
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
    g.putImageData(d, 0, 0); r.dusk = c; } catch (e) { try { r.dusk = toned(r, 'd'); } catch (e2) { r.dusk = null; } }
  return r.dusk; }
// A figure's outline (2 points wide, in the bronze of the frames) and the shadow it throws, on a canvas of their own behind it.
const HALO = 34, HALO_BELOW = 46;   // room for them around the figure, in points: at the sides and above, and below
function halo(hc, img, cv, on) { const mul = +cv.dataset.mul || 1, W = img.naturalWidth * mul, H = img.naturalHeight * mul, s = Math.max(1, Math.min(4, on / mul)), key = `${img.src}|${W}|${H}|${s.toFixed(2)}`; if (hc._key === key) return; hc._key = key;
  const cw = Math.ceil((W + 2 * HALO) * s), ch = Math.ceil((H + HALO + HALO_BELOW) * s); hc.width = cw; hc.height = ch; hc.style.cssText = `left:${-HALO}px;top:${-HALO}px;width:${cw / s}px;height:${ch / s}px`;
  const t = doc.createElement('canvas'); t.width = cw; t.height = ch; const tg = t.getContext('2d'); tg.imageSmoothingEnabled = false; tg.drawImage(img, HALO * s, HALO * s, W * s, H * s);
  tg.globalCompositeOperation = 'source-in'; tg.fillStyle = (root.getComputedStyle(hc).getPropertyValue('--accd') || '').trim() || '#7a6238'; tg.fillRect(0, 0, cw, ch);
  const o = doc.createElement('canvas'); o.width = cw; o.height = ch; const og = o.getContext('2d'), d = 2 * s; for (const dx of [-d, 0, d]) for (const dy of [-d, 0, d]) og.drawImage(t, dx, dy);
  const g = hc.getContext('2d'); g.clearRect(0, 0, cw, ch); g.shadowColor = 'rgba(0, 0, 0, .7)'; g.shadowBlur = 18 * s; g.shadowOffsetY = 10 * s; g.drawImage(o, 0, 0); }
function draw(cv) { if (!cv.isConnected) return; const f = whose(cv);
  if (f) { const q = load(f.src); if (q.ok === null) { q.wait.add(cv); return; } if (q.ok) return finish(cv, f); }   // a finished picture that does not load: the placeholder
  if (cv._final || cv.classList.contains('final') || (cv.parentNode && cv.parentNode.classList && cv.parentNode.classList.contains('kit-fig') && cv.parentNode.classList.contains('final'))) unfinish(cv);
  const src = cv.dataset.src, r = src ? load(src) : { ok: false }; if (r.ok === null) { r.wait.add(cv); return; }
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
// A picture w × h points large, shown at a multiple. src: the address of the placeholder. of: the thing it is a picture of
// ('gear/arming-sword'), where the caller knows; its finished picture is shown in the same field when there is one.
const pix = (src, w, h, mul, cls, fx, of, key) => `<canvas class="kit-pix${cls ? ' ' + cls : ''}" data-src="${esc(src || '')}" data-mul="${mul}"${fx ? ` data-fx="${fx}"` : ''}${of ? ` data-of="${esc(of)}"` : of === false ? ' data-of="-"' : ''}${key != null && key !== '' ? ` data-look="${esc(key)}"` : ''} width="${w}" height="${h}" style="width:${w * mul}px;height:${h * mul}px"></canvas>`;
// the same for a thing named by kind and id: Kit.pic('gear', 'arming-sword', 96, 96, .5)
const pic = (kind, id, w, h, mul, cls, fx, key) => pix(placeholder(kind, id), w, h, mul, cls, fx, (kind === 'foe' ? 'enemy' : kind) + '/' + id, key);
// A standing figure, 96 × 128 points. id: the placeholder figure. o.of: whose figure it is ('hero/sworn', 'enemy/tollmen'): a painted
// figure then stands in the same field as a panel. o.of: false: a placeholder and nothing else. o.look: a key of the caller's own to choose among several pictures. Without a picture: an empty niche.
// o.flip: a painted figure is shown mirrored (every figure is painted turned a little to the left; the player's stands on the left of the stage and faces the enemy).
// o.name: true (the thing's own name) or a name; o.base: markup of the caller's own instead. A painted figure then stands on a base that carries it, flush
// with the frame, 36 points high under a large figure and 26 under a medium one (the caller leaves that room under the figure). A pixel figure has no base.
function figure(id, mul, o) { o = o || {}; mul = mul || 2; const w = o.w || 96, h = o.h || 128, src = o.src !== undefined ? o.src : id == null ? null : CFG.art('figure', id), fin = o.of ? final(o.of, o.look) : null;
  // box: [width, height] of the field a painted figure fills, at any size (a pixel figure keeps to its whole multiple)
  const bw = fin && o.box ? o.box[0] : w * mul, bh = fin && o.box ? o.box[1] : h * mul;
  const base = o.base != null ? o.base : o.name === true ? esc(called(o.of)) : o.name ? esc(o.name) : '';
  return `<span class="kit-fig${src || fin ? '' : ' noart'}${fin ? ' final' : ''}${base ? ' named' : ''}${o.cls ? ' ' + o.cls : ''}" style="width:${bw}px;height:${bh}px">${base ? `<span class="kf-base">${base}</span>` : ''}${src || fin ? (fin ? '' : '<canvas class="kit-halo" width="1" height="1" aria-hidden="true"></canvas>') + pix(src, w, h, mul, '', '', o.of, o.look).replace('<canvas ', fin && o.flip ? '<canvas data-flip="1" ' : '<canvas ') : ''}</span>`; }

// ---- tiles and plates
// The stones of a rarity, as the card's foot has them: a stone between two studs (legendary), a black opal between two purple stones (mythic).
const RARE = ['#a3a9b3', '#6fa8f2', '#f2c44e', '#f06a2a', '#9a62ea'], n2 = v => +(+v).toFixed(2);
function facet(t, cx, cy, h, flank) { const mix = (a, b, p) => `color-mix(in srgb, ${a} ${Math.round(p * 100)}%, ${b})`, g = flank ? ['#c9a6fb', '#9a62ea', '#6a3fc0', '#41247e'] : t === 4 ? ['#86ead6', '#a678f6', '#3a2a96', '#f0884a'] : [mix(RARE[t], '#fff', .55), RARE[t], mix(RARE[t], '#000', .76), mix(RARE[t], '#000', .5)], o = h + 1.3;
  return `<path d="M${cx} ${n2(cy - o)}L${n2(cx + o)} ${cy}L${cx} ${n2(cy + o)}L${n2(cx - o)} ${cy}Z" fill="#06070a"/><path d="M${cx} ${n2(cy - h)}L${n2(cx - h)} ${cy}H${cx}Z" fill="${g[0]}"/><path d="M${cx} ${n2(cy - h)}L${n2(cx + h)} ${cy}H${cx}Z" fill="${g[1]}"/><path d="M${n2(cx - h)} ${cy}L${cx} ${n2(cy + h)}V${cy}Z" fill="${g[2]}"/><path d="M${n2(cx + h)} ${cy}L${cx} ${n2(cy + h)}V${cy}Z" fill="${g[3]}"/>`; }
function stones(t) { const h = t === 4 ? 7 : 6.5; let x = '';
  if (t === 3) x += [-1, 1].map(d => `<path class="stud" d="M${n2(d * (h + 8))} -2.7l2.7 2.7l-2.7 2.7l-2.7-2.7Z"/>`).join('');
  if (t === 4) x += `<path d="M${n2(-h - 16)} 0L0 ${n2(-h - 3.4)}L${n2(h + 16)} 0L0 ${n2(h + 3.4)}Z" fill="#2b1658" stroke="#9a62ea" stroke-width=".7"/>` + facet(4, n2(-h - 8.6), 0, 3.2, true) + facet(4, n2(h + 8.6), 0, 3.2, true);
  return x + facet(t, 0, 0, h); }
// A thing as a square tile, and always an element: its finished picture where there is one (a person cut to head and shoulders), else
// its placeholder, else a plain tile with the first letter of its name. The tile is ruled in the colour of its rarity: one struck rule,
// a black line outside, a dark line against the picture; a legendary has a boss at each corner and its stone between two studs in the
// lower rule, a mythic a royal-purple rule, a second line of opal, corner stones and the black opal.
// kind: 'gear' | 'follower' | 'hero' | 'enemy' | 'place'. o.size: the side in points (96; under 70 the small cut). o.tier: the rarity (read from
// the data for gear and followers). o.name: the name, where the data does not hold the thing. o.look: see Kit.final. o.cls, o.attrs: for the element.
function tile(kind, id, o) { o = o || {}; const D = (root.Run && root.Run.D) || {}, F = X(), k = kind === 'foe' ? 'enemy' : kind, rec = (k === 'gear' ? D.gear : k === 'follower' ? D.followers : k === 'hero' ? D.heroes : k === 'enemy' ? F && F.FOES : k === 'place' ? D.places : null) || {}, R = rec[id] || {};
  const s = o.size || 96, sm = s < 70, t = Math.max(0, Math.min(4, o.tier != null ? o.tier : R.tier || 0)), name = o.name || R.name || '', of = k + '/' + id, fin = id != null && final(of, o.look), src = fin || id == null ? null : placeholder(k, id, t), inn = sm ? 2 : 3, w = s - 2 * inn, person = k === 'follower' || k === 'hero' || k === 'enemy';
  const pic = fin ? pix('', w, w, 1, '', '', of, o.look).replace('<canvas ', person ? '<canvas data-cut="head" ' : '<canvas ')
    : src && person ? `<span class="tp" style="left:${n2(-21 * w / 54)}px;top:${n2(-8 * w / 54)}px">${pix(src, 96, 128, n2(w / 54), '', '', false)}</span>`
    : src ? pix(src, k === 'place' ? 364 : 96, k === 'place' ? 150 : 96, n2(k === 'place' ? w / 150 : w / 96), k === 'place' ? 'tpl' : '', '', false) : `<b class="tl-letter">${esc((String(name).replace(/^(the|a|an)\s+/i, '')[0] || '?').toUpperCase())}</b>`;
  const C = ['a', 'b', 'c', 'd'], more = t === 3 ? C.map(c => `<i class="cb ${c}"></i>`).join('') + `<svg class="st" width="44" height="16" viewBox="-22 -8 44 16"><path class="bed" d="M-20 0L-13.5-6.5H13.5L20 0L13.5 6.5H-13.5Z"/>${stones(3)}</svg>`
    : t === 4 ? '<i class="opal"></i>' + C.map(c => `<svg class="cs ${c}" width="10" height="10" viewBox="0 0 10 10">${facet(4, 5, 5, 3.3, true)}</svg>`).join('') + `<svg class="st" width="56" height="22" viewBox="-28 -11 56 22">${stones(4)}</svg>` : '';
  return `<span class="kit-tile r${t} k-${k}${sm ? ' z-s' : ''}${fin || src ? '' : ' none'}${o.cls ? ' ' + o.cls : ''}" style="--s:${s}px"${o.attrs ? ' ' + o.attrs : ''}><span class="win">${pic}<i class="ov"></i></span>${more}</span>`; }
// A place in the Plate frame: its picture (finished, else the placeholder) w × h points large, in a bronze bar with a dark line against
// the picture. o.name: true (the place's own name) or a name: the frame then stands on a base that carries it. o.cls, o.attrs.
function plate(kind, id, w, h, o) { o = o || {}; const k = kind === 'foe' ? 'enemy' : kind, of = k + '/' + id, fin = final(of, o.look), src = fin ? null : placeholder(k, id), m = Math.min(w, h) < 110 ? 3 : Math.min(w, h) < 190 ? 6 : 9, iw = w - 2 * m, ih = h - 2 * m, name = o.name === true ? called(of) : o.name || '';
  const pw = k === 'place' ? 364 : 96, ph = k === 'place' ? 150 : k === 'gear' ? 96 : 128, mul = n2(Math.max(iw / pw, ih / ph));
  return `<span class="kit-plate${m === 3 ? ' slight' : m === 6 ? ' mid' : ''}${name ? ' named' : ''}${fin || src ? '' : ' none'}${o.cls ? ' ' + o.cls : ''}" style="width:${w}px;height:${h}px"${o.attrs ? ' ' + o.attrs : ''}><span class="win">${fin ? pix('', iw, ih, 1, '', '', of, o.look) : src ? `<span class="tp" style="left:${n2((iw - pw * mul) / 2)}px;top:${n2((ih - ph * mul) / 2)}px">${pix(src, pw, ph, mul, '', '', false)}</span>` : ''}<i class="ov"></i></span>${name ? `<span class="kf-base">${esc(name)}</span>` : ''}</span>`; }

// ---------------------------------------------------------------------------------------------------------------- the card
const TYPE = { attack: ['Attack', 'fight'], guard: ['Guard', 'guard'], trick: ['Trick', 'trick'], curse: ['Curse', 'hex'], companion: ['Companion', 'companion'], burden: ['Burden', 'burden'] };
const RARITY = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'];
const TRAIT = { held: 'Held', once: 'Once in a fight', used: 'Used up', oath: 'Oath', foul: 'Foul', litany: 'Litany', opening: 'Begins in hand' };
// A card's frame is one layer: rules for .fF.fr-<name> in kit.css and, where the frame has lines of its own, one drawing here, in the card's
// measure (216 by 304), which stands in .c-frame above the picture and the panel. 'tablet' is the game's frame: a slab of dark stone with one
// gilded line cut into it, which steps in at each corner. 'plain' (the bronze double rule) draws nothing here.
const FRAMES = { tablet: (d => `<svg viewBox="0 0 216 304" width="216" height="304"><path class="f-hi" transform="translate(.9 .9)" d="${d}"/><path class="f-cut" d="${d}"/><path class="f-au" d="${d}"/></svg>`)('M11.5 5.5H204.5V11.5H210.5V292.5H204.5V298.5H11.5V292.5H5.5V11.5H11.5Z') };
// The stone of the slab: a small tile of specks, drawn once into a canvas and used as a background image (--tx-stone). Nothing is filtered.
let stoned = false;
function stone() { if (stoned) return; stoned = true; if (typeof document === 'undefined') return;
  try { const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); let a = 11;
    const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, z = .6 + r() * 1.7; g.fillStyle = r() > .5 ? `rgba(255,255,255,${(.03 + r() * .07).toFixed(3)})` : `rgba(0,0,0,${(.1 + r() * .22).toFixed(3)})`;
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) g.fillRect(x + dx, y + dy, z, z); }
    document.documentElement.style.setProperty('--tx-stone', `url(${c.toDataURL('image/png')})`); } catch (e) {} }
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

// everything a card shows, worked out once: used by the card and by what stands beside it
// The words are the rules' own (Fight.text): numbers as they stand now, marked where they stand higher or lower than usual. Nothing is reckoned here.
const NOW = /\s*Now: ((?:\[-?\d+[+\-]?\])(?: and \[-?\d+[+\-]?\])*)\.\s*$/, TOKEN = /\{[aghcf]\d+\}|\[-?\d+[+\-!^]*\]/g, BRACKET = /\[-?\d+[+\-!^]*\]/g;
function info(ref, S, o) { o = o || {}; const F = X(), c = typeof ref === 'string' ? { id: ref } : ref, bare = !!(c.name && c.type), K = bare ? c : F.def(c), foe = o.side === 'foe', who = foe ? 'foe' : 'me', fight = S && S.fight && S.fight.turn ? S.fight : null, own = o.text == null && !bare;
  const T = TYPE[K.type] || TYPE.trick, burden = K.type === 'burden', tier = burden || K.tier == null ? null : Math.max(0, Math.min(4, K.tier));
  // A trait has its line above the words. Where the words name it again as a sentence of its own ("**Oath**. Deal 10."), that sentence is left out.
  const traitsOwn = (K.traits || []).map(t => TRAIT[t]).filter(Boolean), short = { 'Once in a fight': 'Once' }, once = s => traitsOwn.reduce((s, w) => [w, short[w]].filter(Boolean).reduce((s, w) => s.replace(new RegExp('(^|[.!?:]\\s+)\\*\\*' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\*\\*\\.(\\s+|$)', 'i'), '$1'), s), s).trim();
  let text = o.text != null ? o.text : bare ? (K.text || '').replace(/\{[aghcf](\d+)\}/g, '[$1]') : F.text(c, S, who), now = [], nums = [];
  // what a growing number comes to ("Now: [12+].") is taken off the end of the words: the card gives it a line of its own
  if (own) { const m = NOW.exec(text); if (m) { text = text.slice(0, m.index); const N = F.now(c, S, who); now = (m[1].match(BRACKET) || []).map((t, j) => { const q = /\[(-?\d+)([+\-]?)/.exec(t), x = N[j] || null; return { n: q[1], mark: q[2], k: x ? x.k : null, tip: x ? numberTip(x, S, who, c, true) : null }; }); } }
  text = once(text);
  // each number in the words, in order, with its reckoning where the rules give one and something changes it
  if (own) { const P = F.parts(c, S, who); let i = 0; ((foe && K.foeText) || K.text || '').replace(TOKEN, t => { const x = t[0] === '{' ? P[i++] : null, s = x ? numberTip(x, S, who, c, false) : null; nums.push(s && (s.rows.length > 1 || s.t.length) ? s : null); return t; });
    if ((text.match(BRACKET) || []).length !== nums.length) nums = []; }
  if (K.upgraded && own && !foe) { const b = F.text({ id: c.id }, S), m = NOW.exec(b); text = changed(once(m ? b.slice(0, m.index) : b), text); }
  // An enemy's card on the table (o.blows: { n: [what each of its blows will deal, by the rules' forecast], why: [[what took something off, how much]] }).
  // Its corner, its words and the forecast of the round then show one and the same number, and that number opens the whole sum.
  let blow = null;
  if (foe && own && fight && o.blows && o.blows.n && o.blows.n.length) { const P = F.parts(c, S, 'foe'), hitN = F.foeHit(S, c), all = o.blows.n, same = all.every(n => n === all[0]), why = o.blows.why || []; let i = 0, j = -1, at = -1, x = null;
    (K.text || '').replace(TOKEN, t => { j++; if (t[0] === '{') { const q = P[i++]; if (at < 0 && q && q.k === 'a' && q.value === hitN) { at = j; x = q; } } return t; });
    const s = x ? numberTip(x, S, 'foe', c, true, true) : { rows: [], t: [] }, rows = s.rows.concat(why);
    blow = { all, same, rows, t: s.t, sum: [same ? (all.length > 1 ? `Each of the ${all.length} blows, now` : 'This blow, now') : 'The blows, now', same ? String(all[0]) : all.join(' + ')] };
    if (x && at >= 0 && nums.length) { const spec = { h: 'Damage of the enemy’s attack', i: 'fight', rows, sum: blow.sum, t: s.t };
      const mark = n => n < (x.grows ? x.value : x.usual) ? '-' : n > x.usual ? '+' : '';
      if (x.grows) { const j = F.now(c, S, 'foe').findIndex(q => q.k === 'a' && q.value === hitN); if (j >= 0 && now[j]) { now[j].tip = spec; if (same && all[0] !== x.value) { now[j].n = String(all[0]); now[j].mark = mark(all[0]); } } }   // a number that grows: its line "Now" is the blow
      else if (same && all[0] !== x.value) { let k = -1; text = text.replace(BRACKET, t => ++k === at ? `[${all[0]}${mark(all[0])}]` : t); nums[at] = spec; } else if (why.length) nums[at] = spec; } }
  const cost = { n: null, cls: '', tip: null };
  if (foe) { const hits = !bare && F.hits(c), g = (K.fx || []).filter(e => e[0] === 'guard'), strike = e => { for (const x of e || []) { if (x[0] === 'hit') return x; if (x[0] === 'if' || x[0] === 'chance') { const r = strike(x[2]) || strike(x[3]); if (r) return r; } } return null; }, h = hits && strike(K.fx);
    if (blow) { cost.n = blow.same ? blow.all[0] + (blow.all.length > 1 ? '×' + blow.all.length : '') : blow.all.join('+'); if (blow.all.length > 1) cost.cls = 'wide';
      cost.tip = Object.assign({ h: 'The enemy’s attack', i: 'fight', t: [`The damage this card will deal as the round stands${blow.all.length > 1 ? `, in ${blow.all.length} blows` : ''}, before your Guard.`].concat(blow.t) }, blow.rows.length > 1 ? { rows: blow.rows, sum: blow.sum } : null); }
    else if (hits && fight) { const n = F.foeHit(S, c), times = h && h[2] && h[2].times ? F.num(S, h[2].times, 'foe', c) : 1, P = F.parts(c, S, 'foe').find(x => x.k === 'a' && x.value === n), s = P ? numberTip(P, S, 'foe', c, false) : null; cost.n = n + (times > 1 ? '×' + times : ''); if (times > 1) cost.cls = 'wide';
      cost.tip = Object.assign({ h: 'The enemy’s attack', i: 'fight', t: [`The damage this card would deal now${times > 1 ? `, ${times} times` : ''}, before your Guard.`].concat(s ? s.t : []) }, s && s.rows.length > 1 ? { rows: s.rows, sum: s.sum } : null); }
    else if (hits) { cost.n = h && typeof h[1] === 'number' ? h[1] : '?'; cost.tip = { h: 'The enemy’s attack', i: 'fight', t: 'The damage this card deals, before your Guard.' }; }
    else if (g.length) { cost.n = g.reduce((s, e) => s + (fight ? F.num(S, e[1], 'foe', c) : typeof e[1] === 'number' ? e[1] : 0), 0); cost.cls = 'grd'; cost.tip = { h: 'The enemy’s Guard', i: 'guard', t: 'The Guard this card gives the enemy. It is in place as soon as the card is shown.' }; }
    else cost.cls = 'none'; }
  else { const base = K.cost; cost.n = o.cost !== undefined ? o.cost : fight && !bare ? F.cost(S, c) : base; const first = !bare && K.upgraded ? F.CARDS[c.id].cost : base;
    if (cost.n == null) { cost.cls = 'none'; cost.tip = { h: 'No cost', t: 'This card cannot be played.' }; }
    else { if (base != null && (cost.n < base || base < first)) cost.cls = 'less'; else if (base != null && cost.n > base) cost.cls = 'more';
      cost.tip = { h: 'Cost', i: 'effort', t: `This card costs ${cost.n} Effort to play${base != null && cost.n !== base ? `. ${base} is printed on it` : ''}.` }; } }
  // the trait line: the card's own traits, and what the caller adds (a string, or { label, tip, word })
  // a trait the words carry with its number ("**Litany** 2.") stays in the words and is not said twice
  const traits = traitsOwn.filter(w => !new RegExp('\\*\\*' + w + '\\*\\*\\s*\\[', 'i').test(text)).concat(o.traits || []), words = traitsOwn.concat((o.traits || []).map(w => typeof w === 'string' ? w : w.word).filter(Boolean));
  (text.match(/\*\*(.+?)\*\*/g) || []).forEach(w => words.push(w.slice(2, -2)));
  const seen = {}, list = words.map(w => side(norm(w), foe)).filter(w => gloss(w) && !seen[(gloss(w) || {}).name] && (seen[gloss(w).name] = 1));
  const kind = foe ? `${T[0]} · the enemy’s card` : burden ? 'Burden · cannot be played' : `${T[0]}${tier != null ? ' · ' + RARITY[tier] : ''}${K.upgraded ? ' · upgraded' : ''}`;
  return { c, K, T, tier, burden, text, now, nums, cost, traits, words: list, kind, bare, foe }; }
// How many lines the words need decides how far the panel rises over the picture.
function lenOf(I) { const plain = I.text.replace(/[*\[\]{}+^!\u0001\u0002]/g, ''), lines = Math.ceil(plain.length / 28) + (I.traits.length ? 1 : 0) + (I.now.length ? 1 : 0); return lines <= 4 ? '' : lines <= 5 ? 'len2' : lines <= 7 ? 'len3' : lines <= 10 ? 'len4' : lines <= 12 ? 'len4 len5' : 'len4 len6'; }

// The card. ref: a card id, { id, up } as it lies in a deck, or a bare definition. S: the game, so that numbers show what they are worth now.
// opts: cls ('playable', 'lit' (its condition holds now), 'dim', 'costly', 'offered', 'struck'), side: 'foe', tag and foot (plates on the top and bottom edge), traits (more words for the
// trait line), cost and text (shown instead of the card's own), attrs (a string of attributes for the wrapper), style, tips: false, art (a picture address),
// blows (an enemy's card on the table: { n: [what each blow will deal], why: [[what took something off, how much]] }, so that it shows what the forecast shows).
// A number that something changes opens its reckoning. A number that grows has a line of its own at the foot of the words: "Now 12".
// With tips, the card as a whole explains itself too: its bold words and the cards it makes stand beside it while the pointer is on it.
const KIND_WORD = { attack: 'attack', guard: 'guard card', trick: 'trick', curse: 'curse', companion: 'companion', burden: 'burden' };
function card(ref, S, o) { o = o || {}; if (CFG.frame === 'tablet') stone(); const I = info(ref, S, o), K = I.K, tips = o.tips !== false, t = s => tips ? tip(s) : '', foe = o.side === 'foe';
  const rc = I.tier == null ? 'rn' : 'r' + I.tier, src = o.art !== undefined ? o.art : K.art == null ? null : CFG.art('card', K.art), name = String(K.name), nl = name.length, of = o.art === undefined && I.c.id ? 'card/' + I.c.id : null, fin = of ? final(of) : null;
  const plate = (x, cls) => x ? [].concat(x).map((h, i) => `<span class="tag ${cls}${h.cls ? ' ' + h.cls : ''}"${i ? ` style="margin-top:${cls ? -i * 22 : i * 22}px"` : ''}>${h.html != null ? h.html : h}</span>`).join('') : '';
  const more = (o.traits || []).map(w => typeof w === 'string' ? w : w.word).filter(Boolean), spec = I.bare ? (I.words.length ? { words: I.words, side: o.side } : null) : Object.assign({ id: I.c.id }, I.c.up ? { up: true } : null, foe ? { side: 'foe' } : null, more.length ? { more } : null);
  const nowLine = I.now.length ? `<div class="c-now"><span class="lab"${t('now')}>Now</span>${I.now.map(n => `<b class="n${n.mark === '+' ? ' up' : n.mark === '-' ? ' dn' : ''}"${n.tip ? t(n.tip) : ''}>${I.now.length > 1 && n.k ? icon(NUMBER_IC[n.k]) : ''}${n.n}</b>`).join('<i>and</i>')}</div>` : '';
  return `<div class="cw fw-${CFG.frame || 'plain'}${foe ? ' foe' : ''}${o.cls ? ' ' + o.cls : ''}"${tips && spec ? ` data-help="${esc(JSON.stringify(spec))}"` : ''}${o.attrs ? ' ' + o.attrs : ''}${o.style ? ` style="${o.style}"` : ''}>${plate(o.tag, '')}${plate(o.foot, 'foot')}<div class="card fF fr-${CFG.frame || 'plain'} t-${TYPE[K.type] ? K.type : 'trick'} ${rc} ${lenOf(I)}">
    <div class="c-art"><div class="c-win${src || fin ? '' : ' noart'}">${src || fin ? pix(src, 96, 96, 2.125, '', '', of) : ''}</div></div>
    <div class="c-panel"><div class="c-name${nl > 19 ? ' xlong' : nl > 13 ? ' long' : ''}"><span>${esc(name).replace(/\+$/, '<em>+</em>')}</span></div><div class="c-box">${I.traits.length ? `<div class="c-traits">${I.traits.map(w => typeof w === 'string' ? `<span${gloss(w) ? t(foe ? 'foe:' + norm(w) : norm(w)) : ''}>${esc(w)}</span>` : `<span${w.tip ? t(w.tip) : ''}>${esc(w.label)}</span>`).join(' · ')}</div>` : ''}<div class="c-text">${rich(I.text, { tips, foe, nums: I.nums })}</div>${nowLine}</div></div>
    <div class="c-cost ${I.cost.cls}"><b${I.cost.tip ? t(I.cost.tip) : ''}>${I.cost.n == null ? '–' : I.cost.n}</b></div><div class="c-tico">${icon(I.T[1])}</div>
    <div class="c-type"><span class="ty"${gloss(KIND_WORD[K.type]) ? t(KIND_WORD[K.type]) : ''}>${I.T[0]}</span></div>${I.tier != null ? `<i class="c-corn"></i>${setting(I.tier)}` : ''}<i class="c-frame">${FRAMES[CFG.frame] || ''}</i>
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
// a bar: cur of max. lose: a hatched stretch that is about to go. me: green instead of red. mark: a point on it, in the same units, with
// label (what the point is, written under the bar) and labelTip (what opens from the label). ticks: further points, drawn as fine lines.
function bar(cur, max, o) { o = o || {}; const p = n => Math.max(0, Math.min(100, 100 * n / Math.max(1, max))), c = Math.max(0, cur), lose = Math.min(c, o.lose || 0);
  const ticks = (o.ticks || []).filter(t => t > 0 && t < max).map(t => `<span class="tk" style="left:${p(t)}%"></span>`).join('');
  return `<div class="bar${o.me ? ' me' : ''}${o.cls ? ' ' + o.cls : ''}"><s style="width:${p(c)}%"></s><i style="width:${p(c)}%"></i><u style="left:${p(c - lose)}%;width:${p(lose)}%"></u>${ticks}${o.mark != null && o.mark > 0 ? `<em style="left:${p(o.mark)}%">${o.label ? `<span class="lab${p(o.mark) > 34 ? ' left' : ''}"${tip(o.labelTip)}>${o.label}</span>` : ''}</em>` : ''}</div>`; }
const pips = (n, max, o) => o && o.icon ? `<span class="pips big">${Array.from({ length: Math.max(n, max) }, (_, i) => icon(o.icon, i < n ? '' : 'o')).join('')}</span>` : `<span class="pips">${Array.from({ length: Math.max(n, max) }, (_, i) => `<i class="${i < n ? '' : 'o'}"></i>`).join('')}</span>`;
const gems = (n, max, o) => `<span class="egems${o && o.small ? ' small' : ''}${o && o.cls ? ' ' + o.cls : ''}">${Array.from({ length: Math.max(n, max) }, (_, i) => `<i class="egem ${i < n ? '' : 'spent'}"></i>`).join('')}</span>`;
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

const api = { config, art: (kind, id, tier) => id == null ? null : CFG.art(kind, id, tier), finals, look, final, picture, pic, thing, esc, icon, icons: ICONS, glossary, gloss, learn, tip, term, rich, pix, figure, tile, plate, paint, card, cardInfo: info, cardHelp: helpHtml, cardMakes: makes, numberTip, back, mini, setting, signed, val, bar, pips, gems, shield, lozenge, chip, btn, sheet, fit,
  TYPE, RARITY, TRAIT, get zoom() { return ZOOM; }, get toning() { return { pictures: BAKE.n, ms: +BAKE.ms.toFixed(1), most: +BAKE.most.toFixed(1), waiting: BAKE.wait.size }; } };
root.Kit = api;
})(typeof self !== 'undefined' ? self : this);
