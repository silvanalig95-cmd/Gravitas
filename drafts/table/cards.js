// Sample cards and the one card structure that all five frames dress. Drafts only: nothing here is game code.
const ART = '../../art/cards/', FIG = '../../art/figures/', IMG = '../../play/road/img/';
const ic = (n, cls) => `<svg class="ic k-${n} ${cls || ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const TYPE = { attack: ['Attack', 'fight'], guard: ['Guard', 'guard'], trick: ['Trick', 'trick'], curse: ['Curse', 'hex'], companion: ['Companion', 'companion'], burden: ['Burden', 'wound'] };
const RAR = ['Common', 'Uncommon', 'Rare', 'Burden'];
// **keyword**, [number], {number raised by something you carry}, <number lowered>
const rich = s => s.replace(/\*\*(.+?)\*\*/g, '<b class="kw">$1</b>').replace(/\[(\d+)\]/g, '<span class="n">$1</span>').replace(/\{(\d+)\}/g, '<span class="n up">$1</span>');
const CARDS = {
  strike: { name: 'Strike', type: 'attack', tier: 0, cost: 1, text: 'Deal [8].' },
  hew: { name: 'Hew', type: 'attack', tier: 1, cost: 2, text: 'Deal [15].' },
  lowblow: { name: 'Low Blow', type: 'attack', tier: 0, cost: 0, traits: ['Foul'], text: 'Deal [5].' },
  heldblow: { name: 'Held Blow', type: 'attack', tier: 2, cost: 2, art: 'maul', traits: ['Held'], text: 'Deal [18]. Each round it is held, it deals [5] more.' },
  reckoning: { name: 'Reckoning', type: 'attack', tier: 2, cost: 2, text: 'Deal [9], and [6] more for each **Wound** in your deck.' },
  guard: { name: 'Guard', type: 'guard', tier: 0, cost: 1, text: 'Gain [8] **Guard**.' },
  hold: { name: 'Hold Fast', type: 'guard', tier: 1, cost: 2, text: 'Gain [16] **Guard**.' },
  breath: { name: 'Catch Your Breath', type: 'guard', tier: 0, cost: 1, art: 'bide', text: 'Gain [5] **Guard**. **Unplayed:** [1] more Effort next round.' },
  oath: { name: 'Oath', type: 'guard', tier: 2, cost: 1, traits: ['Oath'], text: 'Gain [10] **Guard**. It stays for the next round.' },
  feint: { name: 'Feint', type: 'trick', tier: 1, cost: 0, text: 'The enemy’s attack loses [5] this round.' },
  grudge: { name: 'Grudge', type: 'trick', tier: 2, cost: 0, text: 'Your attacks deal [3] more this round.' },
  eye: { name: 'Evil Eye', type: 'curse', tier: 1, cost: 1, text: 'The enemy is **Weakened** this round and the next.' },
  hex: { name: 'Hex', type: 'curse', tier: 1, cost: 1, text: 'The enemy gains [3] **Hex**.' },
  hound: { name: 'The Hound', type: 'companion', tier: 1, cost: 1, text: 'Deal [6] and gain [6] **Guard**.' },
  wound: { name: 'Wound', type: 'burden', tier: 3, cost: null, text: 'Cannot be played. It takes a place in your hand until it is mended.' },
  stand: { name: 'Here I Stand', type: 'guard', tier: 2, cost: 2, art: 'last-stand', traits: ['Oath', 'Once in a fight'], text: 'Gain [12] **Guard**. For the rest of the fight your **Guard** is kept from round to round, and you cannot yield.' },
  yield: { name: 'False Yield', type: 'trick', tier: 2, cost: 0, art: 'smoke', traits: ['Foul', 'Once in a fight'], text: 'Only against an enemy that would take your yield. It has no **Guard** this round, your attacks deal [6] more this round, and you cannot yield in this fight.' },
  broken: { name: 'Broken Oath', type: 'burden', tier: 3, cost: null, art: 'vow', text: 'Cannot be played. You fought **Foul**, and it stays broken.' },
};
// The top edge of an arched card, by type: how far down the edge sits (px) at t = 0 (middle) … 1 (side).
const ARCH = {
  attack: t => 96 * (1 - Math.pow(1 - t, .6)),                                   // a pointed arch
  guard: t => 82 * (1 - Math.sqrt(1 - t * t)),                                   // a round arch
  trick: t => t > .78 ? 34 * (t - .78) / .22 : 0,                                // cut corners
  curse: t => 20 + 70 * (1 - Math.sqrt(1 - t * t)) - 20 * Math.pow(Math.max(0, 1 - t / .34), 1.5), // an ogee
  companion: t => t > .8 ? 58 : 44 * (1 - Math.sqrt(1 - (t / .8) * (t / .8))),   // a shouldered arch
  burden: t => 0,
};
const BROKEN = [[0, 20], [.15, 4], [.29, 24], [.45, 8], [.6, 28], [.77, 6], [.9, 22], [1, 10]];
function arch(type, w, h, k) { const f = ARCH[type], pts = []; k = k == null ? 1 : k;
  if (type === 'burden') for (const [x, y] of BROKEN) pts.push([x * w, y * k]);
  else for (let i = 0; i <= 44; i++) { const x = i / 44, t = Math.abs(2 * x - 1); pts.push([x * w, f(t) * k]); if (type === 'companion' && Math.abs(t - .8) < .012) pts.push([x * w, (x < .5 ? 44 : 58) * k]); }
  pts.push([w, h], [0, h]); return 'polygon(' + pts.map(p => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',') + ')'; }

// How many lines the words need decides how far the panel rises over the picture (frame F only).
function lenOf(c, text) { const plain = text.replace(/[*\[\]{}]|<[^>]+>/g, ''), lines = Math.ceil(plain.length / 28) + (c.traits ? 1 : 0); return lines <= 4 ? '' : lines <= 5 ? 'len2' : 'len3'; }
function card(id, frame, o) { o = o || {}; const c = Object.assign({}, CARDS[id], o.card || {}), T = TYPE[c.type], f = frame || 'A';
  const sh = f === 'E' ? [` style="clip-path:${arch(c.type, 216, 304)}"`, ` style="clip-path:${arch(c.type, 213, 301, .985)}"`, ` style="clip-path:${arch(c.type, 202, 180, .96)}"`] : ['', '', ''];
  return `<div class="cw ${o.cls || ''}"${o.style ? ` style="${o.style}"` : ''}>${o.tag ? `<span class="tag">${o.tag}</span>` : ''}<div class="card f${f} t-${c.type} r${c.tier} ${lenOf(c, o.text || c.text)}"${sh[0]}>
    <div class="c-edge"${sh[1]}></div><div class="c-art"${sh[2]}><div class="c-win"><img src="${ART}${c.art || id}.png" alt=""></div></div><div class="c-fade"></div>
    <div class="c-cost ${c.cost == null ? 'none' : ''}"><b>${c.cost == null ? '–' : c.cost}</b></div><div class="c-tico">${ic(T[1])}</div>
    <div class="c-name ${c.name.length > 13 ? 'long' : ''}">${c.name}</div>
    <div class="c-type"><span class="ty">${T[0]}</span>${c.tier < 3 ? `<i class="gem"></i><span class="ra">${RAR[c.tier]}</span>` : ''}</div>
    <div class="c-box">${c.traits ? `<div class="c-traits">${c.traits.join(' · ')}</div>` : ''}<div class="c-text">${rich(o.text || c.text)}</div></div>
  </div></div>`; }
