// Gravitas — drafts of the symbols: draws the sheets. sheet.html?n=1 … 7. Nothing here is part of the game.
// It reads DATA (data/game.js), the glossary, the kit's present symbols (Kit.icon) and the draft card (Frames.card); it changes none of them.
(function () { 'use strict';
const S = window.Symbols, D = window.GameData.DATA, GL = (window.GravitasGlossary || {}).GLOSSARY || D.glossary || {}, K = window.Kit, F = window.Frames;
if (K && K.learn) K.learn(GL);
const N = +(new URLSearchParams(location.search).get('n') || 1), root = document.getElementById('sheet');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const hexOf = c => (S.PALETTE[c] || {}).hex || c || '';
const BONE = '#d9d3c2';
// a symbol at a size in pixels and a colour; isy: a symbol inside a line of text, as high as the text asks
const sy = (id, px, c, cls) => `<span class="syw${cls ? ' ' + cls : ''}"${c ? ` style="color:${hexOf(c)}"` : ''}>${S.svg(id, px)}</span>`;
const isy = (id, c) => `<span class="syw"${c ? ` style="color:${hexOf(c)}"` : ''}>${S.svg(id)}</span>`;
const today = (path, px, c) => `<svg class="tod" viewBox="0 0 24 24" width="${px}" height="${px}"${c ? ` style="color:${c}"` : ''}>${path}</svg>`;
const header = (t, sub) => `<header><h1>${t}</h1><p>${sub}</p></header>`;
const M = id => S.MECHANICS.find(m => m.id === id), schoolName = s => s.key === 'common' ? 'No school' : D.schools[s.key].name;
const schoolLine = s => s.key === 'common' ? 'The 32 common cards: what every fighter can learn, whatever the school. The data treats them as a pool, not as a school.' : D.schools[s.key].line;
const sizes = (id, c) => `<div class="sz">${sy(id, 16, BONE)}${sy(id, 16, c)}${sy(id, 24, c)}${sy(id, 48, c)}</div>`;
const cand = (id, c, pick, tag) => `<div class="cand${pick ? ' pick' : ''}">${sizes(id, c)}<span class="nm2">${esc(S.SYMBOLS[id].name)}</span><span class="tag2">${tag || (pick ? 'Recommended' : 'Candidate')}</span></div>`;
const cardById = n => Object.values(D.cards).find(c => c.name === n);
const count = m => m.count ? `On ${m.count.reduce((a, b) => a + b, 0)} cards · yours ${m.count[0]} · trophies ${m.count[1]} · enemies’ ${m.count[2]}${m.count[3] ? ' · burdens ' + m.count[3] : ''}` : m.kind ? `A kind of card · ${m.kind} cards` : 'A marker, not a word on cards';

// ---------------------------------------------------------------------------------------------------- the words of a card, with symbols
// word → the recommended symbol and its colour
const KW = {};
for (const m of S.MECHANICS) { const v = { sym: m.pick, c: hexOf(m.colour), id: m.id }; if (m.id === 'maxhealth') { KW['maximum health'] = KW['max health'] = v; continue; }
  if (!KW[m.word]) KW[m.word] = v; KW[m.id] = v; for (const a of m.also || []) KW[a.toLowerCase()] = v; }
for (const s of S.SCHOOLS) if (s.keyword) KW[s.keyword.toLowerCase()] = { sym: s.pick, c: s.colour, id: 's-' + s.key };
KW.wounds = KW.wound; KW.damage = KW.attack; KW.attacks = KW.attack;
const VALUE = /^(guard|health|effort|nerve|coin)$/i;   // the five standard values: in form d their word may go
const TOK = /\*\*(.+?)\*\*|\{([aghfc])(\d+)\}|\[(-?\d+)([+\-!]?)\^?\]|\b(Guard|Health|Effort|Nerve|coin|Wounds?)\b/g;
function toks(text) { const out = []; let last = 0, m; TOK.lastIndex = 0;
  while ((m = TOK.exec(text))) { if (m.index > last) out.push({ t: 'txt', s: text.slice(last, m.index) });
    if (m[1] != null) out.push({ t: 'kw', s: m[1] }); else if (m[2]) out.push({ t: 'num', s: m[3], of: m[2] }); else if (m[4] != null) out.push({ t: 'num', s: m[4], mark: m[5] }); else out.push({ t: 'val', s: m[6] });
    last = TOK.lastIndex; }
  if (last < text.length) out.push({ t: 'txt', s: text.slice(last) }); return out; }
const numH = t => `<span class="n${t.mark === '-' || t.mark === '!' ? ' dn' : t.mark === '+' ? ' up' : ''}">${t.s}</span>`, kwH = s => `<b class="kw">${esc(s)}</b>`;
// form: a today · b the symbol before each bold keyword · c also after each number of a value, the word kept · d the word of a standard value dropped · e as a (the tags are drawn by the caller from `used`)
function cardText(text, form, used) { const T = toks(text); let h = ''; used = used || []; const seen = k => { if (k && !used.some(u => u.sym === k.sym)) used.push(k); return k; };
  for (let i = 0; i < T.length; i++) { const t = T[i], nx = T[i + 1], nn = T[i + 2];
    if (t.t === 'txt') h += esc(t.s);
    else if (t.t === 'kw') { const k = seen(KW[t.s.toLowerCase()]); h += k && 'bcd'.includes(form) ? `<span class="pr">${isy(k.sym, k.c)}${kwH(t.s)}</span>` : kwH(t.s); }
    else if (t.t === 'val') { const k = seen(KW[t.s.toLowerCase()]); h += 'cd'.includes(form) ? `<span class="pr">${isy(k.sym, k.c)}${kwH(t.s)}</span>` : esc(t.s); }
    else if (t.of === 'a') { const k = seen(KW.attack); h += 'cd'.includes(form) ? `<span class="pr">${numH(t)}${isy(k.sym, k.c)}</span>` : numH(t); }
    else if (nx && nx.t === 'txt' && nx.s === ' ' && nn && nn.t === 'val') { const k = seen(KW[nn.s.toLowerCase()]);
      h += form === 'c' || (form === 'd' && !VALUE.test(nn.s)) ? `<span class="pr">${numH(t)}${isy(k.sym, k.c)}${kwH(nn.s)}</span>` : form === 'd' ? `<span class="pr">${numH(t)}${isy(k.sym, k.c)}</span>` : numH(t) + ' ' + esc(nn.s); i += 2; }
    else h += numH(t); }
  return h; }
const TRAIT = { held: 'Held', once: 'Once in a fight', used: 'Used up', oath: 'Oath', foul: 'Foul', litany: 'Litany', opening: 'Begins in hand' };
const lenOf = (text, traits) => { const plain = text.replace(/[*\[\]{}+^!]/g, ''), lines = Math.ceil(plain.length / 28) + (traits ? 1 : 0); return lines <= 4 ? '' : lines <= 5 ? 'len2' : lines <= 7 ? 'len3' : lines <= 10 ? 'len4' : lines <= 12 ? 'len4 len5' : 'len4 len6'; };
// a card of the data in the draft frame, its words set in one of the forms. o: { form, tags: 'foot' | 'head', foe, extra (markup laid over the card) }
function cardH(c, o) { o = o || {}; const used = [], text = (o.foe && c.foeText) || c.text || '', traits = (c.traits || []).map(t => TRAIT[t]).filter(Boolean).join(' · ');
  const body = cardText(text, o.form || 'a', used), tags = o.tags ? `<div class="tags ${o.tags}">${used.map(u => `<span class="tg" style="color:${u.c}">${S.svg(u.sym, 13)}</span>`).join('')}</div>` : '';
  let h = F.card({ name: esc(c.name), type: c.type, cost: c.cost == null ? '' : c.cost, tier: c.tier == null ? (o.foe ? null : 0) : c.tier, text: '', traits, foe: o.foe ? 'atk' : undefined });
  h = h.replace('<div class="c-text"></div>', `${o.tags === 'head' ? tags : ''}<div class="c-text">${body}</div>${o.tags === 'foot' ? tags : ''}`);
  const len = lenOf(text, traits); if (len) h = h.replace('class="card fF ', `class="card fF ${len} `);
  return o.extra ? h.replace(/<\/div><\/div>$/, o.extra + '</div></div>') : h; }

// ==================================================================================================== 01 the schools
function schools() {
  const CARD = { oath: 'Sworn Stroke', counter: 'Riposte', quick: 'Twin Cut', foul: 'Low Blow', faith: 'Psalm', blood: 'Bleed for It', common: 'Strike' };
  let h = header('01 · The schools', 'Seven marks: the six schools and the common cards. Three ideas for each, every one an object of the world. Each candidate stands at 16 pixels in bone and in the school’s colour, then at 24 and 48.');
  for (const s of S.SCHOOLS) { const c = cardById(CARD[s.key]), name = schoolName(s);
    const mini = id => `<div><div class="ymini" style="width:216px;height:304px;--sc:${s.colour}"><div class="yin">${cardH(c, { extra: `<i class="smark foot" style="color:${s.colour}">${S.svg(id, 15)}</i><i class="smark head" style="color:${s.colour}">${S.svg(id, 16)}</i>` })}</div></div><div class="lab2">${esc(S.SYMBOLS[id].name)}</div></div>`;
    h += `<div class="srow" style="grid-template-columns:250px 170px 170px 170px 250px 1fr">
      <div class="ywho"><b>${esc(name)}</b><span>${esc(schoolLine(s))}</span><span style="display:flex;gap:9px;align-items:center;margin-top:10px">${today(S.TODAY_SCHOOL[s.today], 24, s.colour)}${today(S.TODAY_SCHOOL[s.today], 16, s.colour)}<i style="font:400 8.5px Cinzel,serif;letter-spacing:.18em;text-transform:uppercase;color:var(--dim);font-style:normal">Today’s mark</i></span><em>${esc(s.why)}</em></div>
      ${s.candidates.map(id => cand(id, s.colour, id === s.pick)).join('')}
      <div class="badges" style="width:auto">${s.candidates.map(id => `<div class="bdg" style="--sc:${s.colour}"><span class="sbadge2">${S.svg(id, 24)}</span><span><b>${esc(name)}</b><span class="l">${esc(S.SYMBOLS[id].name)}${id === s.pick ? ' · recommended' : ''}</span></span></div>`).join('')}
        <div class="strip" style="--sc:${s.colour}">${s.candidates.map(id => `<span class="sbadge2 sm">${S.svg(id, 16)}</span>`).join('')}<i>as on the strip, 16 pixels</i></div>
        <div class="strip" style="--sc:${s.colour};gap:14px;margin-top:6px">${s.candidates.map(id => `<span style="display:inline-flex;gap:7px;align-items:center;color:${s.colour}">${S.svg(id, 32)}</span>`).join('')}<i>32 pixels, no plate</i></div></div>
      <div class="use">${s.candidates.map(mini).join('')}</div></div>`; }
  h += `<p class="ynote"><b>On the card</b> the mark is tried in two places at once: at the foot beside the gem (15 pixels on a card at its own size, 19 in the fight, where cards are drawn a quarter larger), and at the head of the text panel on a small dark plate (16 pixels, 20 in the fight). <b>The foot is the better place:</b> it is where the eye already goes for rarity, it never meets the name, and a card of no school simply has nothing there. The plate at the head crowds a long name and sits on the picture’s lower edge.</p>`;
  return h; }

// ==================================================================================================== 02 the mechanics
function mechanics() {
  const P = S.PALETTE, members = k => S.MECHANICS.filter(m => m.colour === k).map(m => `<span title="${esc(m.name)}">${S.svg(m.pick, 18)}</span>`).join('');
  let h = header('02 · The mechanics', 'Which keywords earn a symbol, the candidates for each, and the colour each takes. Beside every row stands what the game draws now, and what the choice was.');
  h += `<h2>The colours <i>a meaning for each, learned once · the symbol always differs, so no colour carries a meaning alone</i></h2><div class="pal">${Object.keys(P).map(k => `<div class="sw" style="--c:${P[k].hex}"><b>${P[k].name}</b><code>${P[k].hex}</code><p>${esc(P[k].means)}</p><div class="mem">${members(k)}</div><small>${esc(P[k].from)}</small></div>`).join('')}</div>
    <div class="nums"><span>A number that changes something of yours stands with its sign: <b class="n up">+2</b> when it is better for you, <b class="n dn">−4</b> when it is worse, whatever the sign (the enemy’s attacks <b class="n dn">+4</b>, a card’s cost <b class="n up">−1</b>).</span><span>A plain amount keeps the colour of the text, bold: Deal <b class="n">9</b>.</span><span style="color:var(--dim)">${esc(S.NUMBERS.from)}</span></div>`;
  h += `<h2>The symbols <i>16 pixels in bone · then 16, 24, 48 in its colour · the gold rule marks the recommended one</i></h2><div class="mgrid">`;
  for (const m of S.MECHANICS) { const g = GL[m.word] || {}, c = hexOf(m.colour);
    h += `<div class="mrow"><div class="ywho"><b>${sy(m.pick, 20, c)}${esc(m.name)}</b><span class="ycnt">${count(m)}</span><span class="gl">${esc(m.id === 'maxhealth' ? 'The most Health you can have. Gear, traits and services raise or lower it.' : m.id === 'doom' ? 'What kills: an enemy slain, a round that would kill you, Doom on a marker.' : m.id === 'card' ? 'A count of cards: drawn, discarded, fewer next round.' : g.text || '')}</span><span class="vd">${esc(m.verdict)}. ${esc(m.why)}</span></div>
      <div class="cand today"><div class="sz">${m.kit ? `<span style="font-size:16px;line-height:0">${K.icon(m.kit)}</span><span style="font-size:24px;line-height:0">${K.icon(m.kit)}</span>` : ''}</div><span class="tag2">In the game</span></div>
      ${m.candidates.map(id => cand(id, c, id === m.pick, id === m.pick ? (m.candidates.length === 1 ? 'The one' : 'Recommended') : m.id === 'effort' ? 'Its spent state' : 'Candidate')).join('')}</div>`; }
  h += `</div><p class="ynote"><b>A school’s own keyword takes the school’s mark</b> in the school’s colour: Oath the sword, Foul the dagger, Litany the beads, Blood the bowl, Unmarked the battlement, Follow-up the three cuts. Six keywords are marked without one more drawing to learn.</p>`;
  h += `<h2>What stays words only</h2><div class="wonly">${S.WORDS_ONLY.map(w => `<p><b>${esc(w.words)}.</b> ${esc(w.why)}</p>`).join('')}</div>`;
  h += `<h2>How every symbol is built</h2><div class="rules">${S.RULES.map(r => `<p><b>${r[0]}</b>${esc(r[1])}</p>`).join('')}</div>`;
  return h; }

// the recommended set: the schools, then the mechanics (a symbol two things share stands once)
function theSet() { const out = [], seen = {};
  for (const s of S.SCHOOLS) { seen[s.pick] = 1; out.push({ id: s.pick, name: schoolName(s), c: s.colour, what: 'School', verdict: 'Replaces today’s mark' }); }
  for (const m of S.MECHANICS) { if (seen[m.pick]) continue; seen[m.pick] = 1; out.push({ id: m.pick, name: m.name, c: hexOf(m.colour), what: m.kind ? 'Kind of card' : 'Mechanic', verdict: m.verdict }); }
  return out; }

// ==================================================================================================== 05 the proof of distinctness
const PAIRS = [   // pairs looked at: [a, b, verdict, what was done]
  ['wound-gash', 'counter-briar', 'Too close', 'Both a slanted line with marks across it. Fixed: Counter takes the caltrop and Wound the bandaged hand; both stay candidates only.'],
  ['u-pennon', 'banner', 'Holds', 'The promise hangs down and has its fork below; the breaking point flies to the side. The two never stand on one screen.'],
  ['u-lis', 'presence-crown', 'Holds', 'The lily is tall and pinched at its band, the crown is wide with a flat foot.'],
  ['counter-caltrop', 'attack-swords', 'Holds', 'Both red, both of points. The caltrop is one solid star with a long point up and no hilts; the swords are two thin strokes that cross.'],
  ['counter-caltrop', 'wound-gash', 'Holds', 'A star with four points against one slanted line with stitches.'],
  ['weak-sword', 's-foul-dagger', 'Holds', 'Both violet blades. The dagger is one slanted piece; the broken sword is a hilt with a stump and a shard apart from it.'],
  ['weak-sword', 's-oath-sword', 'Holds', 'The oath sword stands upright and whole; violet against gold.'],
  ['wound-hand', 'companion-cowls', 'Holds', 'Two rounded masses. The hand has a thumb and slanted cuts; the cowls are two pointed hoods.'],
  ['might-ox', 'wits-fox', 'Holds', 'Two beasts’ heads from the front. Wide horns over a narrow face against pointed ears on a triangle.'],
  ['slot-pack', 'u-shop', 'Holds', 'A pack with its roll on top against the sign of a service.'],
  ['s-quick-cuts', 's-blood-tally', 'Too close', 'Both a bundle of strokes, and both schools are red. Fixed: the Red Ledger takes the bowl; the tally stays a candidate.'],
  ['s-oath-sword', 's-faith-beads', 'Fixed', 'Today’s marks are a sword and a bare cross, one shape at 16 pixels. The Penitent takes the beads; the sword got a pommel and a full guard.'],
  ['coin-penny', 'hex-foil', 'Too close', 'Two discs with a figure cut in. Fixed: Hex keeps the eye; the witch-mark stays a candidate. A round shield for Guard was dropped for the same reason.'],
  ['bleed-drop', 's-blood-bowl', 'Holds', 'Both carry a drop, but the bowl is the mass. They also stand in different places: Bleed after a number, the bowl before the word Blood.'],
  ['windup-hourglass', 'spoil-glass', 'Close on purpose', 'One object whole and broken: the two always stand side by side on a card. Apart they differ by the slanted top.'],
  ['s-oath-sword', 's-foul-dagger', 'Holds', 'Upright with a wide guard against slanted with none. The pair is meant: the two schools forbid each other.'],
  ['health-heart', 'guard-shield', 'Holds', 'The notch at the top of the heart against the flat top of the shield; red against blue.'],
  ['nerve-flame', 'bleed-drop', 'Holds', 'The flame has a second tongue and a cut heart; the drop is whole.'],
  ['effort-lozenge', 'card', 'Holds', 'The card carries a lozenge, but as a hole in an upright block.'],
  ['fear-crow', 'companion-hound', 'Holds', 'Two beasts in profile. Fixed by recommending the two cowled figures for Companion; the hound stays a candidate.'],
  ['trick-key', 'burden-shackle', 'Too close', 'A ring with a bar. Fixed: Burden keeps the weight.'],
  ['wound-hand', 'attack-swords', 'Holds', 'The stitched gash stood too close to the swords. Fixed: Wound is a bandaged hand, one mass with a thumb.'],
  ['s-foul-dagger', 'trick-key', 'Holds', 'Both slant the same way. The key has its ring and its bit; the dagger is one solid blade. Violet against bronze.'],
];
// the rest of the family: attributes, gear slots, and what the kit draws for the table and the road
const REST = [['The attributes', S.ATTRIBUTES, '#e6c887'], ['The gear slots', S.SLOTS, '#a3a8b0'], ['For the table and the road', S.UTILITY, '#d9d3c2']];
function px16(id, c) { return `<canvas class="px" width="16" height="16" data-id="${id}" data-c="${c || BONE}" style="width:64px;height:64px;image-rendering:pixelated;background:#0f1115"></canvas>`; }
function proof() { const set = theSet();
  let h = header('05 · The proof', 'The whole recommended set at 16 pixels in one colour. If two could be taken for each other here, one of them was redrawn or replaced.');
  h += `<h2>16 pixels, bone, with names <i>${set.length} symbols</i></h2><div class="proof">${set.map(x => `<div class="p">${S.svg(x.id, 16)}<span>${esc(x.name)}</span></div>`).join('')}</div>`;
  h += REST.map(([t, l]) => `<h2>${t} <i>16 pixels, then point for point</i></h2><div class="proof" style="grid-template-columns:repeat(12,1fr)">${l.map(x => `<div class="p">${S.svg(x[1], 16)}${px16(x[1])}<span>${esc(x[2])}</span></div>`).join('')}</div>`).join('');
  h += `<h2>Shoulder to shoulder <i>16 pixels · 14 pixels · 16 pixels in their colours</i></h2><div class="proof ytight">${set.map(x => `<div class="p">${S.svg(x.id, 16)}</div>`).join('')}</div><div class="proof ytight">${set.map(x => `<div class="p">${S.svg(x.id, 14)}</div>`).join('')}</div><div class="proof ytight">${set.map(x => `<div class="p" style="color:${x.c}">${S.svg(x.id, 16)}</div>`).join('')}</div>`;
  h += `<h2>Each one, point for point <i>the 16 pixels as the screen draws them, shown four times as large</i></h2><div class="proof" style="grid-template-columns:repeat(15,1fr)">${set.map(x => `<div class="p">${px16(x.id)}<span>${esc(x.name)}</span></div>`).join('')}</div>`;
  h += `<h2>The pairs that were looked at</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 40px">${PAIRS.map(p => `<div style="display:grid;grid-template-columns:44px 136px 1fr;gap:14px;align-items:center;padding:8px 0;border-bottom:1px solid #262b34"><span style="display:flex;gap:10px;color:${BONE}">${S.svg(p[0], 16)}${S.svg(p[1], 16)}</span><span style="display:flex;gap:6px">${px16(p[0])}${px16(p[1])}</span><p class="ynote" style="margin:0"><b style="color:${p[2] === 'Too close' ? 'var(--bad)' : p[2] === 'Holds' ? 'var(--good)' : 'var(--acc2)'}">${p[2]}.</b> ${esc(S.SYMBOLS[p[0]].name)} and ${esc(S.SYMBOLS[p[1]].name).replace(/^The/, 'the')}. ${esc(p[3])}</p></div>`).join('')}</div>`;
  return h; }
function paintPx() { return Promise.all([...document.querySelectorAll('canvas.px')].map(cv => new Promise(res => { const img = new Image(); img.onload = () => { cv.getContext('2d').drawImage(img, 0, 0, 16, 16); res(); }; img.onerror = res;
  img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(S.svg(cv.dataset.id, 16).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/currentColor/g, cv.dataset.c)); }))); }

// ==================================================================================================== 06 the recommended set
function recommended() { const set = theSet(), it = x => `<div class="it">${sy(x.id, 24, x.c)}${sy(x.id, 48, x.c)}<span><b>${esc(x.name)}</b><span class="yo">${esc(S.SYMBOLS[x.id].name)}</span><span class="v">${esc(x.verdict)}</span></span></div>`;
  let h = header('06 · The recommended set', 'One symbol for each school and each mechanic that earns one, at 24 and 48 pixels in its colour. This is what the game draws.');
  h += `<h2>The schools</h2><div class="yset" style="grid-template-columns:repeat(7,1fr)">${set.filter(x => x.what === 'School').map(it).join('')}</div>`;
  h += `<h2>The mechanics</h2><div class="yset">${set.filter(x => x.what !== 'School').map(it).join('')}</div>`;
  h += REST.map(([t, l, c]) => `<h2>${t}</h2><div class="yset"${l.length < 7 ? ` style="grid-template-columns:repeat(${l.length},1fr)"` : ''}>${l.map(x => `<div class="it">${sy(x[1], 24, c)}${sy(x[1], 48, c)}<span><b>${esc(x[2])}</b><span class="yo">${esc(S.SYMBOLS[x[1]].name)}</span></span></div>`).join('')}</div>`).join('');
  h += `<h2>The colours</h2><div class="pal">${Object.keys(S.PALETTE).map(k => `<div class="sw" style="--c:${S.PALETTE[k].hex}"><b>${S.PALETTE[k].name}</b><code>${S.PALETTE[k].hex}</code><p>${esc(S.PALETTE[k].means)}</p><div class="mem">${S.MECHANICS.filter(m => m.colour === k).map(m => S.svg(m.pick, 18)).join('')}</div></div>`).join('')}</div>`;
  h += `<p class="ynote">The schools keep the colours they have in the game today. <b>Two of them are red</b> (A Thousand Cuts and the Red Ledger), and the Red Ledger’s is the palette’s Blood; the shapes carry the difference. <b>Litany</b> has no drawing of its own: it takes the Penitent’s beads, and each of the other five school keywords takes its school’s mark in the same way. The numbers’ green and red are kept for numbers alone.</p>`;
  return h; }

const SHEETS = { 1: schools, 2: mechanics, 5: proof, 6: recommended };
window.SymbolSheets = { SHEETS, cardH, cardText, isy, sy, header, esc, hexOf, KW, M, theSet, cardById, px16, BONE, root, S, D, GL, K, F, after: [] };
window.addEventListener('load', async () => { const more = window.SymbolSheets.SHEETS[N]; root.innerHTML = more ? more() : `<p>No sheet ${N}.</p>`;
  if (document.fonts && document.fonts.ready) await document.fonts.ready; await paintPx(); for (const f of window.SymbolSheets.after) await f();
  document.documentElement.dataset.ready = '1'; });
})();
