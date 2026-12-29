// Gravitas — drafts of the symbols: the sheets that show the symbols at work. sheet.html?n=3 (in the words of a card), 4 (on plates,
// chips, tooltips, a small card), 7 (effect lines, and the marking that one renderer would read). Needs sheets.js before it.
(function () { 'use strict';
const Y = window.SymbolSheets, { S, D, GL, K, F, cardH, cardText, isy, sy, header, esc, hexOf, KW, cardById, BONE } = Y;
KW['guard cards'] = KW['guard card'] || KW.guard; KW.coin = KW.coin; KW['hold the light'] = null;
const kwH = s => `<b class="kw">${esc(s)}</b>`;

// ==================================================================================================== 03 in the words of a card
const SIX = ['Guard', 'Gash', 'Through the Hole', 'Pick the Scab', 'Cut His Purse', 'Butcher’s Work'];
const FORMS = [
  ['a', 'Today', 'Words only. Keywords of conditions are bold; Guard, Health, Effort, coin are plain words; damage is a bare number.', 'Gain 7 Guard.'],
  ['b', 'A symbol before each bold keyword', 'Nothing else changes. The words that are bold today get their mark; the values that are not bold get none.', 'gains 3 ◆ Bleed'],
  ['c', 'A symbol after the number, the word kept', 'Every value and every keyword that has a symbol shows it: after its number, before its word. Damage, which has no word, gets the swords where nothing stood.', 'Gain 7 ◆ Guard.'],
  ['d', 'Number and symbol, the word dropped', 'For the five standard values (Guard, Health, Effort, Nerve, coin) and damage. The rarer mechanics keep their word, as in c.', 'Gain 7 ◆.'],
  ['e', 'Words as today, the marks as a row of tags', 'At the foot of the text panel (cards 1, 3, 5) or at its head (cards 2, 4, 6). The sentence is not touched.', '◆ ◆ ◆'],
];
function inText() {
  let h = header('03 · In the words of a card', 'The central question. Six real cards, from one line to six, each set five ways. The cards stand as in the fight (a quarter larger than their own size): the words are 17 pixels high, a symbol 16.');
  h += `<div class="tgrid">`;
  for (const [f, name, what, eg] of FORMS) { h += `<div class="yfl"><b>${f}</b><span><b style="display:inline;font:600 14px Spectral,serif;color:var(--text)">${name}.</b> ${what}</span></div>`;
    SIX.forEach((n, i) => { const c = cardById(n); h += `<div class="tcell" data-card="${i}" data-form="${f}"><div class="ybig"><div class="yin">${cardH(c, { form: f, tags: f === 'e' ? (i % 2 ? 'head' : 'foot') : null })}</div></div><div class="cellnote"></div></div>`; }); }
  h += `</div>`;
  const c = cardById('Butcher’s Work'), pair = (ok) => `<div style="width:238px;padding:12px 14px;background:#0b0d10;box-shadow:inset 0 0 0 1px #2e343f;font:17px/1.3 Spectral,serif;text-align:center" class="c-text">${ok ? cardText(c.text, 'c') : cardText(c.text, 'c').replace(/class="pr"/g, 'class="pr" style="white-space:normal"').replace('<span class="n">3</span>', '<span class="n">3</span><br>')}</div>`;
  h += `<h2>When a line wraps <i>the number, its symbol and its word are one piece</i></h2><div style="display:flex;gap:26px;align-items:flex-start">
    <div>${pair(true)}<div class="cellnote" style="color:var(--good)">Held together: a line breaks before the number or after the word</div></div>
    <div>${pair(false)}<div class="cellnote yover">Without the rule (made on purpose): the number ends a line, the symbol begins the next</div></div>
    <p class="ynote" style="margin:0;max-width:900px"><b>The rule that makes symbols safe in a sentence:</b> a number, the symbol after it and the word it belongs to never part at the end of a line. The symbol is 0.95 of the letter height’s box, sits on the baseline with the capitals, and has a fifth of a letter’s space on each side. It is never the first or the last thing in a line by itself.
    <br><br><b>What each form costs</b> stands under every card above: its lines, and how many more or fewer than today. A card’s text panel grows upward over the picture with every line, so a line more is a strip of picture less.</p></div>`;
  h += `<h2>What I recommend</h2><div id="rec3" class="ynote" style="max-width:1700px;font-size:15.5px"></div>`;
  return h; }
function measure3() { const base = {}, rows = { a: [], b: [], c: [], d: [], e: [] };
  for (const cell of document.querySelectorAll('.tcell')) { const t = cell.querySelector('.c-text'), box = cell.querySelector('.c-box'), lh = parseFloat(getComputedStyle(t).lineHeight), lines = Math.round(t.offsetHeight / lh), i = cell.dataset.card, f = cell.dataset.form, panel = cell.querySelector('.c-panel').offsetHeight;
    if (f === 'a') base[i] = { lines, panel }; const d = lines - base[i].lines, ty = cell.querySelector(".c-type"), over = !!ty && t.getBoundingClientRect().bottom > ty.getBoundingClientRect().top - 1, grow = panel - base[i].panel; rows[f].push(d);
    const n = cell.querySelector('.cellnote'); n.textContent = `${lines} ${lines === 1 ? 'line' : 'lines'}` + (f === 'a' ? '' : d > 0 ? ` · ${d} more than today` : d < 0 ? ` · ${-d} fewer than today` : ' · as today') + (f === 'e' ? ' · and the row of tags' : '') + (grow > 0 ? ` · panel ${grow} points higher` : '') + (over ? ' · does not fit' : '');
    if (d > 0 || over) n.classList.add('yover'); }
  const sum = f => rows[f].reduce((a, b) => a + Math.max(0, b), 0), cut = f => rows[f].reduce((a, b) => a + Math.max(0, -b), 0);
  // the same count over every card a player can hold, set in a column as wide as a card's text (182 points, 13.5 points high)
  const probe = document.createElement('div'); probe.className = 'c-text'; probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:182px;font:13.5px/1.28 Spectral,serif;text-align:center;text-wrap:balance'; Y.root.appendChild(probe);
  const own = Object.values(D.cards).filter(c => !c.enemy && c.text), more = { b: 0, c: 0, d: 0 }, fewer = { b: 0, c: 0, d: 0 };
  for (const c of own) { const L = {}; for (const f of 'abcd') { probe.innerHTML = cardText(c.text, f); L[f] = Math.round(probe.offsetHeight / (13.5 * 1.28)); } for (const f of 'bcd') { if (L[f] > L.a) more[f]++; if (L[f] < L.a) fewer[f]++; } }
  probe.remove(); window.__cost3 = { cards: own.length, more, fewer };
  document.getElementById('rec3').innerHTML = `<b>Form c, as the rule, with d allowed where there is no room for a word.</b> The designer asked for the symbol “within the card description or in the card text right next to it”, and later for every keyword to be bold and marked with its symbol: c is exactly that, and it is the only form in which a mechanic looks the same on a card, on a marker plate and in a forecast (number, symbol, word). <br><b>What it costs.</b> On these six cards c adds ${sum('c')} ${sum('c') === 1 ? 'line' : 'lines'} (one on each of the long cards), b adds ${sum('b')}, d adds ${sum('d')}. Set over all ${own.length} cards a player can hold, in a column as wide as a card’s text: <b>c adds a line to ${more.c} of them</b>, b to ${more.b}, d to ${more.d} (and d takes a line off ${fewer.d}). A line more is 17 points of picture less.
    <br><b>Why not the others.</b> <b>b</b> marks the rare words and leaves Guard, Health and damage, the three things on most cards, without a mark: the symbols a player sees all fight on the plates would be missing exactly where the cards speak of them. <b>d</b> is the shortest and reads well for Guard and coin, but a sentence like “lose <span class="n">2</span> ${isy(KW.health.sym, KW.health.c)}” asks a new player to know five symbols before the first card can be read, and a symbol alone cannot be searched for or read aloud; keep it for chips, plates, and the smallest cards. <b>e</b> leaves the sentence alone and is good for scanning a hand (“which of these gives Guard?”), but it costs a row on every card and is not “in the text”; it could be added to c later as a foot row on the enemy’s small cards only (sheet 04).
    <br><b>What c needs from the data:</b> nothing rewritten. The value words become keywords for the renderer (it already knows Guard, Health, Effort, Nerve, coin, Wound from the glossary), and a damage number <code>{a7}</code> already says what it is. The renderer places the symbol; no text carries one.`; }

// ==================================================================================================== 04 in use
const mk = (sym, c, label, num, cls, own) => `<span class="ymk ${cls || ''}"><span class="syw${own ? ' own' : ''}" style="--oc:${hexOf(c)}">${S.svg(sym, 14)}</span>${label}${num != null ? `<b class="${/^\+/.test(num) ? 'pos' : /^[−-]/.test(num) ? 'neg' : ''}">${num}</b>` : ''}</span>`;
const MKS = {
  you: [['attack', 'Your attacks:', '+2', 'good'], ['guard', 'Guard each round', '+3', 'good'], ['litany', 'Litany', '3', 'good'], ['hex', 'Hex', '2', 'bad'], ['bleed', 'Bleed', '3', 'bad'], ['wound', 'Wounds in your deck', '2', 'bad'], ['card', 'Cards next round', '−1', 'bad'], ['effort', 'Effort next round', '−1', 'bad']],
  foe: [['hex', 'Hex', '6', 'good'], ['bleed', 'Bleed', '4', 'good'], ['fear', 'Fear', '3', 'good'], ['weakened', 'Weakened, rounds', '1', 'good'], ['breaks', 'Breaks at', '14', 'good'], ['armour', 'Armour', '2', 'bad'], ['counter', 'Counter', '3', 'bad'], ['windup', 'Wind-up', null, 'bad'], ['spoil', 'Spoil', '10', ''], ['doom', 'Doom', '2', 'bad']],
};
const chip = (sym, c, html) => `<span class="chip"><span class="syw" style="color:${hexOf(c)}">${S.svg(sym, 16)}</span><span>${html}</span></span>`;
function inUse() { const m = id => KW[id], plates = (who, own) => MKS[who].map(x => mk(m(x[0]).sym, m(x[0]).c, x[1], x[2], x[3], own)).join('');
  let h = header('04 · In use', 'The recommended symbols where the game already has places for them: the marker plates under a fighter, the forecast beside the damage, the heading of a tooltip, the enemy’s card drawn small.');
  h += `<div class="use4"><div><h2>Marker plates under a fighter <i>24 pixels high, the symbol 14, as the fight screen draws them</i></h2><div class="ystage">
      <p class="who4">You · the symbol takes the plate’s colour, as today (gold, or red when it is against you)</p><div class="mks">${plates('you', false)}</div>
      <p class="who4">You · the symbol in its own colour; the edge of the plate says for or against you</p><div class="mks">${plates('you', true)}</div>
      <p class="who4">The enemy · as today</p><div class="mks">${plates('foe', false)}</div>
      <p class="who4">The enemy · the symbol in its own colour</p><div class="mks">${plates('foe', true)}</div></div>
      <p class="ynote"><b>Recommended: the symbol in its own colour.</b> The plate’s left edge already says good or bad, so the symbol is free to say what the thing is: red is the body, blue is what blocks, violet is what is laid on a fighter. The same mark then has the same colour on the plate, on the card, and in the forecast.</p></div>`;
  h += `<div><h2>The forecast beside the damage <i>chips at 14 pixels of text, the symbol 16</i></h2><div class="ystage"><div class="yfc"><div class="dmg">9<small>Health you lose</small></div>
      <div class="chips">${chip(m('bleed').sym, m('bleed').c, '<b class="n2">2</b> <b>Bleed</b>')}${chip(m('wound').sym, m('wound').c, '<b class="n2">1</b> <b>Wound</b> into your deck')}${chip(m('coin').sym, m('coin').c, '<b class="n2 dn">−6</b> coin')}${chip(m('guard').sym, m('guard').c, 'the enemy <b class="n2 dn">+12</b> <b>Guard</b>')}</div>
      <div class="chips">${chip(m('hex').sym, m('hex').c, '<b class="n2">3</b> <b>Hex</b> on the enemy')}${chip(m('fear').sym, m('fear').c, '<b class="n2">2</b> <b>Fear</b> on the enemy')}${chip(m('spoil').sym, m('spoil').c, '<b>Spoil</b> <b class="n2 up">8</b> of <b class="n2">10</b>')}${chip(m('card').sym, m('card').c, '<b class="n2 dn">−1</b> card next round')}</div></div>
      <div style="margin-top:18px"><div class="ywarn"><span class="syw" style="color:${m('wound').c}">${S.svg(m('wound').sym, 16)}</span><span>You lose 9 Health this round: a Wound goes into your deck.</span></div><div class="ywarn quiet"><span class="syw" style="color:${m('windup').c}">${S.svg(m('windup').sym, 16)}</span><span>Next round the enemy plays The Shot. Take 10 Health from the enemy this round to spoil it.</span></div><div class="ywarn fine"><span class="syw" style="color:${m('breaks').c}">${S.svg(m('breaks').sym, 16)}</span><span>The enemy breaks at 14 Health. This round takes it to 12.</span></div></div></div>
      <p class="ynote">A chip reads number, symbol’s word, then whom: the symbol stands first because a column of chips is read down its left edge. A number that changes something of yours is signed and coloured (<b style="color:var(--bad)">−6</b> coin, the enemy <b style="color:var(--bad)">+12</b> Guard); an amount applied (2 Bleed) is plain.</p></div>`;
  const g = k => GL[k] || {}, tipH = (sym, c, name, kind, text) => `<div class="kit-tip tipbox" style="width:21em"><h4><span class="syw" style="color:${c}">${S.svg(sym, 18)}</span>${esc(name)}</h4>${kind ? `<span class="k">${esc(kind)}</span>` : ''}<p>${esc(text)}</p></div>`;
  const sch = S.SCHOOLS.find(s => s.key === 'faith');
  h += `<div><h2>A tooltip’s heading <i>the symbol 18 pixels beside the name</i></h2><div class="ystage">${tipH(m('bleed').sym, m('bleed').c, 'Bleed', '', g('bleed').text)}${tipH(m('spoil').sym, m('spoil').c, 'Spoil', '', g('spoil').text)}${tipH(sch.pick, sch.colour, D.schools.faith.name, 'School · Will', D.schools.faith.line)}</div></div>`;
  const e1 = D.cards.e_handgonne, e2 = D.cards.s_gravecold, small = (c, o) => `<div class="foe6"><div class="yin">${cardH(c, Object.assign({ foe: true }, o))}</div></div>`;
  const under = arr => `<div class="chips" style="margin-top:8px;max-width:150px">${arr.join('')}</div>`;
  h += `<div><h2>The enemy’s card, small <i>at 0.6 of its size the words are 8 pixels high</i></h2><div class="ystage" style="display:flex;gap:26px;align-items:flex-start">
      <div>${small(e1, { form: 'c' })}<div class="cellnote" style="width:130px">Symbols in the words: too small to read</div></div>
      <div>${small(e1, { form: 'a' })}${under([chip(m('windup').sym, m('windup').c, '<b>The Shot</b> next round'), chip(m('spoil').sym, m('spoil').c, '<b>Spoil</b> <b class="n2">10</b>'), chip(m('guard').sym, m('guard').c, 'the enemy <b class="n2 dn">+3</b> <b>Guard</b>')])}<div class="cellnote" style="width:150px">What it does, as chips at full size</div></div>
      <div>${small(e2, { form: 'a' })}${under([chip(m('attack').sym, m('attack').c, '<b class="n2">8</b>'), chip(m('hex').sym, m('hex').c, '<b class="n2 dn">+2</b> <b>Hex</b> on you')])}<div class="cellnote" style="width:150px">Grave-Cold</div></div>
      <div><div class="foe10">${cardH(e1, { foe: true, form: 'c' })}</div><div class="cellnote">At its own size: form c</div></div></div>
      <p class="ynote"><b>A small card cannot carry symbols in its words.</b> At 0.6 a symbol is 8 pixels. What the enemy’s card does belongs beside it as chips at full size, each a symbol, a number and a word; the card at its own size (right) keeps form c.</p></div></div>`;
  return h; }

// ==================================================================================================== 07 effect lines
// The marking the lines are written in (the proposal; see the foot of the sheet):
//   **Keyword**  bold; the first one in a line gives the line its symbol, a later one carries its own symbol before it
//   [+2] [-4]    a change to something of yours, with its sign: green for plus, red for minus · [+4!] [-1!] the other way round · [9] a plain amount
//   \n           one effect a line · a line that begins "> " stands under the condition above it
//   _If ...:_    a condition, at the head of the line it governs
function fxLine(src) { let sub = false, lead = null; if (src.startsWith('> ')) { sub = true; src = src.slice(2); }
  const h = esc(src).replace(/_(.+?)_/g, (_, c) => `<span class="if">${c}</span>`)
    .replace(/\*\*(.+?)\*\*/g, (_, w) => { const k = KW[w.toLowerCase()] || (cardById(w.replace(/&amp;/g, '&')) ? KW.card : null); if (k && !lead) { lead = k; return kwH(w); } return k ? `<span class="pr">${isy(k.sym, k.c)} ${kwH(w)}</span>` : kwH(w); })
    .replace(/\[([+-]?)(\d+)(!?)\]/g, (_, s, n, f) => { const good = s === '+' ? !f : s === '-' ? !!f : null; return `<span class="n${good == null ? '' : good ? ' up' : ' dn'}">${s === '-' ? '−' : s}${n}</span>`; });
  return `<li${sub ? ' class="ysub"' : ''}><span class="ylead">${lead ? isy(lead.sym, lead.c) : '<i class="dot"></i>'}</span><span>${h}</span></li>`; }
const fx = (src, cls) => `<ul class="yfx${cls ? ' ' + cls : ''}">${src.split('\n').map(fxLine).join('')}</ul>`;
const TEN = [
  { name: 'The Night Mother’s Tooth', kind: 'Gear · charm', a: D.gear['night-mothers-tooth'].text,
    b: '**Hex** your cards apply [+2]\n**Weakened** you apply [+2] stronger\n**Maximum Health** [-4]', c: '**Hex** [+2] applied\n**Weakened** [+2] applied\n**Maximum Health** [-4]',
    safe: 'no', why: 'Two of the three lines are not safe. “Hex +2 applied” reads as an effect of its own: apply 2 Hex. It is every card of yours that applies Hex that applies 2 more. “Weakened +2” reads as 2 rounds more, because Weakened is counted in rounds; what grows is its strength. Only the Health line is safe. The exact short form is b.' },
  { name: 'Plate of Proof', kind: 'Gear · body · a condition', a: D.gear['plate-of-proof'].text,
    b: '**Guard** at the start of every round [+6]\n_First round of every fight:_ **Effort** [-1]', c: '**Guard** [+6] each round\n_Round 1:_ **Effort** [-1]',
    safe: 'yes', why: 'Safe. Guard left over is removed when a round begins, so “6 at the start” and “+6 each round” are one thing. “Round 1” is how the fight screen already counts.' },
  { name: 'Marked Ring', kind: 'Gear · charm · a condition', a: D.gear['marked-ring'].text,
    b: '_If you play cards of 3 different types in a round:_ **Effort** next round [+1]', c: '_3 types of card in a round:_ **Effort** [+1] next round',
    safe: 'yes', why: 'Safe. Nothing is lost; “next round” must stay, or the Effort would seem to come at once.' },
  { name: 'Herald’s Tabard', kind: 'Gear · body · no keyword covers it', a: D.gear['heralds-tabard'].text,
    b: '_Once in each place:_ you may skip the fight at the gate\n> You then fight that enemy straight after the fight at the way out, without healing in between', c: '_Once a place:_ skip the gate fight\n> Fought after the way out instead',
    safe: 'no', why: 'Not safe. The terse form drops “you may” (it is a choice) and “without healing in between”, which is the whole price. What no keyword covers stays a sentence, on a line of its own.' },
  { name: 'One Eye', kind: 'Trait', a: D.traits['one-eye'].text,
    b: '**Damage** of each of your attacks [+2]\n**Guard** from each of your cards that gives Guard [-1]', c: '**Attacks** [+2]\n**Guard cards** [-1]',
    safe: 'part', why: '“Attacks +2” is safe: the fight screen says “Your attacks: +2” already. “Guard cards −1” is wrong: a Guard card is a kind of card, and the trait lowers every card that gives Guard, also an attack that gives some.' },
  { name: 'Oathbound', kind: 'Trait', a: D.traits.oathbound.text,
    b: 'No **Foul** choice in an event or at a service\nMaximum **Nerve** [+1]', c: 'No **Foul** choices\nMax **Nerve** [+1]',
    safe: 'part', why: '“Max Nerve +1” is safe. “No Foul choices” loses where: the trait does not forbid a Foul card in a fight, and without “in an event or at a service” it reads as if it did.' },
  { name: 'The Torchbearer', kind: 'Follower · a condition · no keyword covers it', a: D.followers.torchbearer.text,
    b: 'A light that uses no gear slot\n_In the mine:_ the cards of the enemy at the way out are not hidden from you\nAdds **Hold the Light** to your deck', c: 'A light, no slot\n_Mine:_ the way-out enemy’s cards shown\n+ **Hold the Light**',
    safe: 'part', why: 'The card line is safe: the card’s mark and its name, which opens the card. The other two have no keyword. “Shown” is weaker than “not hidden from you”: the mine hides them from everybody else.' },
  { name: 'Carry the stone', kind: 'Service · the Station of the Stone · a condition', a: 'Costs no coin. Lose 8 Health, or only 4 Health if you have Might 3 or more. Your maximum Health rises by 4, and you heal 4 Health.',
    b: 'Costs no coin\n**Health** [-8]\n> _With Might 3 or more:_ **Health** [-4] instead\n**Maximum Health** [+4]\n**Health** [+4]', c: '**Health** [-8]\n> _Might 3 or more:_ [-4]\n**Maximum Health** [+4]\n**Health** [+4]',
    safe: 'part', why: 'Safe only with the word “instead”: without it the second line reads as a second loss. “Costs no coin” can go, because the price beside the offer says it.' },
  { name: 'Take the purse and let him be', kind: 'Event choice · Terms From the One Who Ran', a: '65 in 100: gain 14 coin. Otherwise: gain 4 coin and lose 3 Health.',
    b: '_65 in 100:_ **Coin** [+14]\n_Otherwise:_ **Coin** [+4] and **Health** [-3]', c: '_65 in 100:_ **Coin** [+14]\n_Otherwise:_ **Coin** [+4] **Health** [-3]',
    safe: 'yes', why: 'Safe. The outcome of a choice is a list of amounts already; b and c are the same list.' },
  { name: 'Deeper', kind: 'Law of the Mine · long', a: D.places.mine.law,
    b: '_After each fight you win at a site of this land:_ you may go down 1 level (up to 3 levels at each site)\n> Not after the fight against the lord of this land\n_Going down:_ 1 more fight at once, against an enemy 1 level stronger for each level you are down\n_Winning on a level:_ **Coin** [+8] on level 1, [+16] on level 2, [+32] on level 3, paid at once\n_If you yield on a level:_ that level pays nothing, and you stay at the site',
    c: '_After a won fight:_ go down 1 level (up to 3)\n> Enemy 1 level stronger per level\n**Coin** [+8] / [+16] / [+32] by level\n_Yield:_ the level pays nothing',
    safe: 'no', why: 'Not safe. Four things are gone that change what the player does: it is a choice, the lord’s fight is the exception, the next fight comes at once with no rest, and after yielding you stay at the site. A law is read once and at leisure: it has room for b.' },
];
const VERDICT = { yes: 'c is safe', no: 'c is not safe', part: 'c is safe in part' };
function effectLines() { const RARE = ['#a3a9b3', '#6fa8f2', '#f2c44e', '#f06a2a', '#9a62ea'], coin = KW.coin;
  let h = header('07 · Effect lines', 'What gear, a trait, a follower, a service, an outcome or a law does, as a short list: one effect a line, its symbol in a column of its own, the keyword bold, the number signed and coloured by whether it is good for you.');
  h += `<div class="fxt"><div class="h">Ten real texts</div><div class="h">a · as today</div><div class="h">b · one effect a line, in a short full phrase</div><div class="h">c · as terse as it can be</div><div class="h">Is c exact?</div>`;
  for (const t of TEN) h += `<div class="what"><b>${esc(t.name)}</b><span>${esc(t.kind)}</span></div><div class="today">${esc(t.a)}</div><div>${fx(t.b)}</div><div>${fx(t.c, 'terse')}</div><div class="safe ${t.safe}"><b>${VERDICT[t.safe]}</b>${esc(t.why)}</div>`;
  h += `</div><p class="ynote" style="max-width:1800px;font-size:15.5px;margin-top:14px"><b>Recommended: b.</b> Of the ten, c is exact for three, exact in part for four, and wrong or empty for three. It fails in the same three ways every time: it drops <b>who or which</b> (“Guard cards” for “cards that give Guard”), it drops <b>what the number counts</b> (“Weakened +2”: rounds or strength?), and it drops <b>the price or the choice</b> (“you may”, “without healing”, “instead”). b is a few words longer a line than c and loses nothing. The rule for a line: symbol, <b>keyword</b>, the fewest words that say whose and when, then the signed number last, where a column of them can be read down the right-hand side.</p>`;
  // ---- the lines in real places
  const tooth = D.gear['night-mothers-tooth'], plate = D.gear['plate-of-proof'], ev = Object.values(D.events).find(e => e.id === 'terms-from-the-one-who-ran');
  const offer = (g, tier, slot, lines) => `<div class="offer2"><span class="tile" style="--rc:${RARE[tier]}"></span><span><h4 style="color:${RARE[tier]}">${esc(g.name)}</h4><span class="sl">${slot}</span>${fx(lines)}</span><span class="buy">Buy<span class="syw" style="color:${coin.c}">${S.svg(coin.sym, 15)}</span><b class="n">${g.price}</b></span></div>`;
  h += `<h2>The lines where they would stand <i>drawn after the game’s own panels: a sketch of the place, not the screen itself</i></h2><div class="places">
    <div class="mock"><p class="cap">A row of gear on offer</p>${offer(tooth, 2, 'Charm · Rare', TEN[0].b)}${offer(plate, 2, 'Body · Rare', TEN[1].b)}
      <p class="cap" style="margin-top:20px">An event’s choices, each with its outcome</p>
      <div class="opt2"><b>${esc(ev.options[0].label)}</b>${fx(TEN[8].b)}</div>
      <div class="opt2"><b>${esc(ev.options[1].label)}</b>${fx('_Needs Presence 2_\n**Coin** [-10]\n**The Hired Blade** joins you')}</div>
      <div class="opt2"><b>${esc(ev.options[2].label)}</b>${fx('Fight an enemy 1 level stronger\n> _If you win:_ **Coin** [+12] more, and 1 of 3 cards')}</div></div>
    <div><div class="mock"><p class="cap">A tile’s hover on the character sheet</p><div class="kit-tip tipbox" style="width:22em;margin:0"><h4 style="color:${RARE[2]}">${esc(tooth.name)}</h4><span class="k">Charm · Rare</span>${fx(TEN[0].b)}<p class="foot">${esc(tooth.line)}</p></div>
      <div class="kit-tip tipbox" style="width:22em;margin:14px 0 0"><h4>One Eye</h4><span class="k">Trait</span>${fx(TEN[4].b)}<p class="foot">${esc(D.traits['one-eye'].line)}</p></div></div></div>
    <div class="mock"><p class="cap">A law’s tooltip</p><div class="kit-tip tipbox" style="width:auto;max-width:none;margin:0"><h4>Deeper</h4><span class="k">The law of the land · Mine</span><p class="lead" style="color:var(--text)">${esc(D.places.mine.lawShort)}</p>${fx(TEN[9].b)}</div>
      <p class="ynote">Today this law is one block of 100 words (the kit already breaks a long text into a list of sentences). As lines, each begins with <i>when</i> in the muted italic and then says what happens; the three payments are one line with their symbol.</p></div></div>`;
  // ---- cards: lines or sentences
  const three = ['Gash', 'Pick the Scab', 'Butcher’s Work'], oneLine = t => cardText(t, 'c').replace(/\. (?=[A-Z<])/g, '.<br>');
  const asLines = { 'Gash': '**Damage** [5]\n**Bleed** [3] on the enemy', 'Pick the Scab': '**Damage** [9]\n> _With a Wound in your hand:_ [17] instead, and **Health** [-2]', 'Butcher’s Work': '**Damage** [4]\n**Bleed** [3] on the enemy\n**Guard** [0], and [1] more for each **Bleed** on the enemy (up to [8] more)' };
  const cardWith = (n, inner, left) => { const c = cardById(n); return `<div class="ybig"><div class="yin">${cardH(c, { form: 'a' }).replace(/<div class="c-text">[\s\S]*?<\/div>/, `<div class="c-text"${left ? ' style="text-align:left"' : ''}>${inner}</div>`)}</div></div>`; };
  h += `<h2>And the cards? <i>the same three cards as sentences, as sentences one to a line, and as lines</i></h2><div style="display:grid;grid-template-columns:repeat(3,270px) 30px repeat(3,270px) 30px repeat(3,270px);gap:0 12px;zoom:.66">
    ${three.map(n => cardWith(n, cardText(cardById(n).text, 'c'))).join('')}<i></i>${three.map(n => cardWith(n, oneLine(cardById(n).text))).join('')}<i></i>${three.map(n => cardWith(n, fx(asLines[n]).replace('class="yfx"', 'class="yfx" style="font:inherit"'), true)).join('')}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 26px;margin-top:10px"><p class="ynote"><b>Sentences with symbols</b> (form c of sheet 03). Nothing in the data is rewritten.</p><p class="ynote"><b>The same sentences, one to a line.</b> WORDING.md already asks for “one effect, one sentence”, so a break after each sentence is a list without a rewrite. Costs a line or two on a long card.</p><p class="ynote"><b>Lines, as for gear.</b> Shorter, but “Bleed 3 on the enemy” has lost its verb, and on a card that both sides can play the line must still say who.</p></div>
    <p class="ynote" style="max-width:1800px;font-size:15.5px"><b>Cards should stay short sentences, set one sentence to a line where the card has room (three sentences or fewer), with the symbols of form c.</b> A piece of gear is a standing fact with no order and no actor, and a line says a fact well. A card is an act: it has an order (“deal 9; if you hold a Wound, 17 instead”), and it has two voices (“Deal 7” on yours, “Deals 7”, “You gain 2 Hex”, “The enemy gains 4 Guard” on the enemy’s), which WORDING.md fixes and which a bare line cannot carry. The list the designer asks for comes from the line break, not from cutting the verbs.</p>`;
  // ---- the marking
  const ex = [TEN[0].b, TEN[7].b, 'Deal {a9}.\n_If you have a **Wound** in your hand:_ deal {a17} instead and lose [-2] **Health**.'];
  const show = s => esc(s).replace(/\n/g, '<b>\\n</b>\n').replace(/(\*\*.+?\*\*|\[[+-]?\d+!?\]|_.+?_|^&gt; |\{a\d+\})/gm, '<b>$1</b>');
  h += `<h2>How the texts would be written <i>an extension of what Kit.rich() and WORDING.md have today, not a second system</i></h2><div class="legend">
    <p><code>**Guard**</code> A keyword, as today: bold, and it explains itself. New: the renderer sets the keyword’s symbol in its colour, at the head of the line or before the word. Symbol and colour come from the glossary entry (<code>icon</code>, and a new field <code>colour</code>), never from the text.</p>
    <p><code>[+2]</code> <code>[-4]</code> A change to something of yours: the sign is printed, plus is green and minus is red. <code>[+4!]</code> <code>[-1!]</code> the same the other way round: a plus that is bad for you, a minus that is good. <code>[9]</code> a plain amount, as today. The marks the rules set (<code>[9+]</code> <code>[5-]</code> <code>[9^]</code>) and the tokens <code>{a7}</code> <code>{g6}</code> keep their meaning.</p>
    <p><code>\\n</code> One effect, one line. Kit.rich() turns it into a break already; a new Kit.lines() makes each line a row with its symbol in the first column. A line that begins <code>&gt; </code> stands under the line above it.</p>
    <p><code>_If you have Might 3 or more:_</code> A condition, at the head of the line it governs: set muted and italic, and never parted from its line. WORDING.md rule 7 already puts the condition first.</p></div>
    <div class="mark">${ex.map((s, i) => `<pre>${show(s)}</pre><div class="out">${i < 2 ? fx(s) : `<div class="c-text" style="font:17px/1.36 Spectral,serif">${cardText('Deal {a9}.', 'c')}<br><span class="if" style="color:var(--muted);font-style:italic">If you have a ${isy(KW.wound.sym, KW.wound.c)} ${kwH('Wound')} in your hand:</span> deal ${cardText('{a17}', 'c')} instead and lose <span class="pr"><span class="n dn">−2</span> ${isy(KW.health.sym, KW.health.c)} ${kwH('Health')}</span>.</div>`}</div>`).join('')}</div>
    <p class="ynote" style="max-width:1800px"><b>What would be rewritten:</b> gear 59 texts (46 of them made only of 11 sentences that repeat, such as “Adds … to your deck”, so a table converts them), traits 13 (7 by table), followers 10 (7 by table), offers of services 90 (79 by table), outcomes of event choices 260 of 329 options (194 by table), laws of places 12 and their 12 short forms and 12 twists (all by hand: 49 sentences, none repeats), conditions on a fight 12 (by hand). Cards: none of the 621, if they stay sentences.</p>`;
  return h; }

Object.assign(Y.SHEETS, { 3: inText, 4: inUse, 7: effectLines });
Y.after.push(async () => { if (document.querySelector('.tcell')) measure3(); });
})();
