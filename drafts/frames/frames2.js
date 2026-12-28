/* Gravitas — frame drafts, round 2: the card's border, the tiles ruled in the colour of their rarity, and the composed fight screen.
   Still pictures for choosing a look; nothing here is part of the game. Loaded after frames.js, from which it takes the list of
   pictures, their loading and their toning (baked once into a canvas); the round-1 files are left as they were.

   A card here is not the game's markup: it is drawn anew (frames2.css, .k2) so that the drafts do not move when the game's
   own style sheet is changed. Its size is the game's (216 by 304); the picture window is 192 by 144, four by three. */
(function () {
'use strict';
const F = window.Frames, W = 216, H = 304, n = v => +(+v).toFixed(2);

// ---------------------------------------------------------------------------------------------------------------- a second strength for the ground
// 'g' is round 1's ground. 'h' is clearly stronger: 'g', then less colour, less contrast (a flat wash of the stage's own dark) and darker.
const fill = (g, op, colour, a) => { g.globalCompositeOperation = op; g.globalAlpha = a == null ? 1 : a; g.fillStyle = colour; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
F.TONES.h = g => { F.TONES.g(g); fill(g, 'saturation', '#808080', .42); fill(g, 'source-over', '#0f1115', .3); fill(g, 'multiply', '#c4c1ba'); };

// ---------------------------------------------------------------------------------------------------------------- textures, made once
// Stone and leather are a small tile of specks drawn once into a canvas and used as a background image: nothing is filtered.
function rnd(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function tile(seed, count, draw) { const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rnd(seed);
  for (let i = 0; i < count; i++) { const x = r() * S, y = r() * S; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) draw(g, x + dx, y + dy, r, i === 0 && !dx && !dy); } return `url(${c.toDataURL('image/png')})`; }
function textures() { const st = document.documentElement.style;
  const spec = [], r0 = rnd(7); for (let i = 0; i < 1500; i++) spec.push([r0(), r0(), r0()]);
  st.setProperty('--tx-stone', tile(11, 1500, (g, x, y, r) => { const v = r(), s = .6 + r() * 1.7; g.fillStyle = v > .5 ? `rgba(255,255,255,${.03 + r() * .07})` : `rgba(0,0,0,${.1 + r() * .22})`; g.fillRect(x, y, s, s); }));
  st.setProperty('--tx-leather', tile(23, 2400, (g, x, y, r) => { const s = 1 + r() * 2.2; g.fillStyle = r() > .3 ? `rgba(0,0,0,${.1 + r() * .2})` : `rgba(255,220,190,${.02 + r() * .04})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); })); }

// ---------------------------------------------------------------------------------------------------------------- painting a field
// <canvas class="p2" data-pic="..." data-tone="2" data-at=".5 .5">. The canvas is drawn at the size it has on the screen (a scaled
// card included) times the density of the screen, from the picture's toned copy.
async function paint(root) { const list = [...(root || document).querySelectorAll('canvas.p2[data-pic]')];
  await Promise.all([...new Set(list.map(c => c.dataset.pic))].map(id => F.load(id).ready));
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  for (const cv of list) { const id = cv.dataset.pic, r = F.load(id), p = F.PICS[id]; if (!r.img.naturalWidth) continue;
    const b = cv.getBoundingClientRect(); if (!b.width || !b.height) continue; const src = F.toned(id, cv.dataset.tone == null ? 2 : cv.dataset.tone);
    let at = cv.dataset.at ? cv.dataset.at.trim().split(/\s+/).map(Number) : p.at || [.5, .5], zoom = +cv.dataset.zoom || 1;
    if (cv.dataset.cut === 'head' && p.head) { at = [p.head[0], p.head[1] + .09]; zoom *= p.hz || 2; }
    cv.width = Math.round(b.width * dpr); cv.height = Math.round(b.height * dpr);
    const k = Math.max(cv.width / src.width, cv.height / src.height) * zoom, vw = cv.width / k, vh = cv.height / k;
    const x = Math.max(0, Math.min(src.width - vw, at[0] * src.width - vw / 2)), y = Math.max(0, Math.min(src.height - vh, at[1] * src.height - vh / 2));
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, vw, vh, 0, 0, cv.width, cv.height); }
  if (document.fonts && document.fonts.ready) await document.fonts.ready; document.documentElement.dataset.ready = '1'; }
const pic = (id, o) => { o = o || {}; return `<canvas class="p2${o.cls ? ' ' + o.cls : ''}" data-pic="${id}" data-tone="${o.tone == null ? 2 : o.tone}"${o.at ? ` data-at="${o.at.join(' ')}"` : ''}${o.zoom ? ` data-zoom="${o.zoom}"` : ''}${o.cut ? ` data-cut="${o.cut}"` : ''}></canvas>`; };

// ---------------------------------------------------------------------------------------------------------------- stones
const RARE = F.RARE, mix = (a, b, p) => `color-mix(in srgb, ${a} ${Math.round(p * 100)}%, ${b})`;
// One cut stone at (cx, cy), half as high as h: four facets on a dark bed. flank: the small purple stones beside a mythic's opal.
function facet(t, cx, cy, h, flank) { const g = flank ? ['#c9a6fb', '#9a62ea', '#6a3fc0', '#41247e'] : t === 4 ? ['#86ead6', '#a678f6', '#3a2a96', '#f0884a'] : [mix(RARE[t], '#fff', .55), RARE[t], mix(RARE[t], '#000', .76), mix(RARE[t], '#000', .5)], o = h + 1.3;
  return `<path d="M${cx} ${n(cy - o)}L${n(cx + o)} ${cy}L${cx} ${n(cy + o)}L${n(cx - o)} ${cy}Z" fill="#06070a"/><path d="M${cx} ${n(cy - h)}L${n(cx - h)} ${cy}H${cx}Z" fill="${g[0]}"/><path d="M${cx} ${n(cy - h)}L${n(cx + h)} ${cy}H${cx}Z" fill="${g[1]}"/><path d="M${n(cx - h)} ${cy}L${cx} ${n(cy + h)}V${cy}Z" fill="${g[2]}"/><path d="M${n(cx + h)} ${cy}L${cx} ${n(cy + h)}V${cy}Z" fill="${g[3]}"/>`; }
// The stones of a rarity: one that grows (common, uncommon, rare), a stone between two gold studs (legendary),
// a black opal between two purple stones on a bed of royal purple (mythic).
const GH = [5, 5, 6, 6.5, 7], HW = [15, 15, 16.5, 25, 31], TW = [0, 0, 0, 17, 24];
function stones(t, cx, cy) { const h = GH[t]; let s = '';
  if (t === 3) s += [-1, 1].map(d => `<path class="stud" d="M${n(cx + d * (h + 8))} ${n(cy - 2.7)}l2.7 2.7l-2.7 2.7l-2.7-2.7Z"/>`).join('');
  if (t === 4) s += `<path d="M${n(cx - h - 16)} ${cy}L${cx} ${n(cy - h - 3.4)}L${n(cx + h + 16)} ${cy}L${cx} ${n(cy + h + 3.4)}Z" fill="#2b1658" stroke="#9a62ea" stroke-width=".7"/>` + facet(4, n(cx - h - 8.6), cy, 3.2, true) + facet(4, n(cx + h + 8.6), cy, 3.2, true);
  return s + facet(t, cx, cy, h); }
const mount = (hw, y) => `M${108 - hw} 304V${y + 8}L${108 - hw + 8} ${y}H${108 + hw - 8}L${108 + hw} ${y + 8}V304Z`;

// ---------------------------------------------------------------------------------------------------------------- the six frames
const KIND = { attack: ['Attack', 'fight', '#e2776b', '#8e2f28'], guard: ['Guard', 'guard', '#7ea8e2', '#2f4d78'], trick: ['Trick', 'trick', '#c6ae7c', '#6b5632'], curse: ['Curse', 'hex', '#b38bea', '#4f3484'],
  companion: ['Companion', 'companion', '#6fc088', '#2c6a45'], burden: ['Burden', 'burden', '#a3a6ad', '#4a4d55'] };
// Each frame: its lines as paths in the card's own measure (216 by 304), what lies under the picture, what stands over the lines.
const FR = {
  iron: { no: 1, title: 'Ironbound',
    idea: 'Dark iron. One gold fillet is let into the middle of the band and runs round the whole card; iron straps are riveted over it at the corners.',
    trans: 'A crossbar. The band and its fillet are carried across under the picture, strapped to the sides: picture above the bar, words below it.',
    kind: 'The middle of the crossbar’s fillet, between two gold studs, is the colour of the kind; so are the type square and the word at the foot.',
    marks: 'The cost and the type are plates with an iron rim, lapped over the corner straps. The gem sits in an iron boss at the foot that interrupts the fillet; it widens for a legendary’s studs and a mythic’s three stones.',
    small: 'At 0.6: the grain of the iron and the lights on the rivets go; the fillet is drawn wider. At 96: the side straps of the crossbar and the thin lines go; cost, type, name, gem and the fillet stay.',
    lines(c, t) { const hw = HW[t], rv = (x, y, cl) => `<circle class="rv${cl || ''}" cx="${x}" cy="${y}" r="2.1"/><circle class="rvh fine" cx="${n(x - .6)}" cy="${n(y - .7)}" r=".7"/>`;
      const strap = (x, y, sx, sy) => { const a = 30, w = 12, p = [[0, 0], [a, 0], [a, w], [w, w], [w, a], [0, a]].map(q => `${x + sx * q[0]} ${y + sy * q[1]}`).join('L');
        return `<path class="plt" d="M${p}Z"/><path class="plth fine" d="M${x + sx * 1} ${y + sy * 1}H${x + sx * (a - 1)}"/>${rv(x + sx * 6, y + sy * 6)}${rv(x + sx * (a - 6), y + sy * 6)}${rv(x + sx * 6, y + sy * (a - 6))}`; };
      return `<path class="gv" d="M6 6H210V298H6Z"/><path class="au" d="M6 6H210V298H6Z"/>
        <path class="gv" d="M6 162H210"/><path class="au" d="M6 162H84M132 162H210"/><path class="kseg" d="M87 162H129"/><circle class="stud" cx="86" cy="162" r="2.3"/><circle class="stud" cx="130" cy="162" r="2.3"/>
        ${strap(0, 0, 1, 1)}${strap(216, 0, -1, 1)}${strap(0, 304, 1, -1)}${strap(216, 304, -1, -1)}
        <path class="plt fine2" d="M0 155H15V169H0Z"/>${rv(6, 162, ' fine2')}<path class="plt fine2" d="M201 155H216V169H201Z"/>${rv(210, 162, ' fine2')}
        <path class="plt" d="${mount(hw, 283)}"/>${stones(t, 108, 293)}`; } },

  wood: { no: 2, title: 'Black Oak',
    idea: 'Blackened wood, mitred at the corners, with a chased gold bead on its inner edge. The bead runs round the picture and the words together, as one field.',
    trans: 'A fade. The picture has no lower edge: its foot sinks into the dark of the words, and the name stands on the fade.',
    kind: 'A small lozenge in the colour of the kind on a short rule under the name; the type square and the word at the foot as everywhere.',
    marks: 'The cost and the type are brass plates with a brass rim, laid on the mitre. The gem sits on a brass lozenge that breaks the bead at the foot.',
    small: 'At 0.6: the grain, the mitre lines and the chasing of the bead go; the bead stays as a plain gold line. At 96: the lozenge and its rule go with the words.',
    under: () => '<i class="sd t"></i><i class="sd b"></i><i class="sd l"></i><i class="sd r"></i>',
    lines(c, t) { const hw = HW[t] + 1, b = 'M10.5 10.5H205.5V293.5H10.5Z';
      return `<path class="blind" d="M3.5 3.5H212.5V300.5H3.5Z"/><path class="blindh fine" d="M4.6 4.6H211.4V299.4H4.6Z"/><path class="blind fine" d="M0 0L12 12M216 0L204 12M0 304L12 292M216 304L204 292"/>
        <path class="bed" d="${b}"/><path class="au bead" d="${b}"/><path class="chase fine" d="${b}"/><path class="beadh fine" d="M9.6 9.6H206.4V294.4H9.6Z"/>
        <path class="aud fine2" d="M70 181.5H99M117 181.5H146"/><path class="kfill fine2" d="M108 176.6l4.9 4.9l-4.9 4.9l-4.9-4.9Z"/>
        <path class="brass" d="M108 282L${108 + hw} 293L108 304L${108 - hw} 293Z"/>${stones(t, 108, 293)}`; } },

  stone: { no: 3, title: 'Tablet',
    idea: 'A slab of dark stone with a chamfered edge. One line is cut into it and gilded; at each corner the line steps in.',
    trans: 'A sill block. The foot of the window is a raised block of the same stone with stepped shoulders; it overlaps the picture’s foot and carries the name, cut in.',
    kind: 'The groove under the name is filled with the colour of the kind instead of gold.',
    marks: 'The cost and the type sit in sockets cut into the slab (a dark recess, a light lower edge). The gem sits in a cut socket at the foot with a gilded rim.',
    small: 'At 0.6: the specks of the stone and the light edge of the cut go. At 96: the sill grows into a slab that carries the name large, and the groove goes; the stepped corners of the line still read.',
    under: () => '<i class="tb"></i>',
    lines(c, t) { const i = 5.5, j = 6, a = i + j, R = W - i, B = H - i, d = `M${a} ${i}H${W - a}V${a}H${R}V${H - a}H${W - a}V${B}H${a}V${H - a}H${i}V${a}H${a}Z`, hw = HW[t] - 1;
      const x0 = 12, x1 = 204, y0 = 143, y1 = 173, sx = 10, sy = 8, tb = `M${x0 + sx} ${y0}H${x1 - sx}V${y0 + sy}H${x1}V${y1}H${x0}V${y0 + sy}H${x0 + sx}Z`;
      return `<path class="gvh fine" transform="translate(.9 .9)" d="${d}"/><path class="gv" d="${d}" style="stroke-width:3"/><path class="au" d="${d}" style="stroke-width:1.4"/>
        <path class="tbe fine2" d="${tb}"/><path class="tbh fine" d="M${x0 + sx + .6} ${y0 + 1.1}H${x1 - sx - .6}M${x0 + .6} ${y0 + sy + 1.1}H${x0 + sx}M${x1 - sx} ${y0 + sy + 1.1}H${x1 - .6}"/>
        <path class="gv fine2" d="M38 168.6H178" style="stroke-width:2.6"/><path class="kseg fine2" d="M38 168.6H178" style="stroke-width:1.3"/>
        <path class="socket" d="${mount(hw, 282)}"/><path class="au2" d="M${108 - hw + 2.6} 304V${291.2}L${108 - hw + 9.2} 284.6H${108 + hw - 9.2}L${108 + hw - 2.6} 291.2V304"/>${stones(t, 108, 294)}`; } },

  book: { no: 4, title: 'Bound',
    idea: 'The cover of a book: dark leather with a blind line at its edge, a tooled gold line with a row of points inside it, tooled corners at the foot, and metal fittings.',
    trans: 'A title label. A band of blacker leather between double gold rules lies across the picture’s foot and carries the name, as on the spine of a book.',
    kind: 'A short ribbon in the colour of the kind hangs from under the label at the left, like a book’s marker.',
    marks: 'The cost and the type are the book’s metal corner-pieces, engraved with a line. The gem is set in the clasp at the foot.',
    small: 'At 0.6: the grain of the leather, the blind line’s light, the row of points and the thin second rules go. At 96: the tooled corners and the label go; one rule closes the picture, the ribbon hangs from it, and the clasp stays.',
    lines(c, t) { const hw = HW[t], top = 280;
      const fl = (x, s) => `<path class="au2 fine2" d="M${x} 274Q${x + s * 3} 287.5 ${x + s * 16} 290M${x} 280.5Q${x + s * 2} 288.4 ${x + s * 9.5} 290"/><circle class="auf fine2" cx="${x + s * 5}" cy="285" r=".95"/>`;
      return `<path class="blind" d="M3 3H213V301H3Z"/><path class="blindh fine" d="M4.3 4.3H211.7V299.7H4.3Z"/>
        <path class="au" d="M8.5 8.5H207.5V295.5H8.5Z" style="stroke-width:1.25"/><path class="pts fine" d="M10.9 10.9H205.1V293.1H10.9Z"/>
        <path class="lbl fine2" d="M12 145.5H204V171.5H12Z"/><path class="au fine2" d="M12 146.6H204M12 170.4H204" style="stroke-width:1.25"/><path class="au only4" d="M12 156H204"/><path class="au2 fine" d="M12 149.2H204M12 167.8H204" style="stroke-width:.6"/>
        <path class="rib" d="M16 171.2H24V185.5L20 182L16 185.5Z"/>${fl(14.5, 1)}${fl(201.5, -1)}
        <path class="brass" d="M${108 - hw} 304V288L${108 - hw + 9} ${top}H${108 + hw - 9}L${108 + hw} 288V304Z"/><circle class="rv fine" cx="${108 - hw + 3.6}" cy="299.4" r="1.1"/><circle class="rv fine" cx="${108 + hw - 3.6}" cy="299.4" r="1.1"/>${stones(t, 108, 292)}`; } },

  enamel: { no: 5, title: 'Niello',
    idea: 'Black enamel with two gold lines, a strong one and a fine one. The lines never run under anything: they break round the cost, round the type, and part round the gem.',
    trans: 'A plaque in the line. Under the picture the line runs across and opens into an eight-sided plaque that holds the name, half on the picture and half on the words.',
    kind: 'The two small cells where the line meets the plaque are enamelled in the colour of the kind.',
    marks: 'Each square has its own wire: the gold line stops short of it and a wire runs round its two inner sides. At the foot the two lines part into a notch that holds the gem; the notch is flat-topped and wider for legendary and mythic.',
    small: 'At 0.6: the fine second line is drawn a little wider so that it stays. At 96: the fine line and the plaque go; the strong line stays with its breaks, runs straight under the picture, and the name stands large below it.',
    lines(c, t) { const nl = c.name.length, pw = Math.max(86, Math.min(172, nl * (nl > 19 ? 6.9 : nl > 13 ? 8.3 : 10.6) + 26)), p0 = n(108 - pw / 2), p1 = n(108 + pw / 2), ch = 5, tw = TW[t];
      const plq = `M${p0 + ch} 145H${p1 - ch}L${p1} ${145 + ch}V${168 - ch}L${p1 - ch} 168H${p0 + ch}L${p0} ${168 - ch}V${145 + ch}Z`;
      const cell = x => `<path class="kfill" d="M${x} 151.6l4.9 4.9l-4.9 4.9l-4.9-4.9Z" style="stroke:var(--gold);stroke-width:.9"/>`;
      return `<path class="au" d="M45 4.5H180M211.5 36V299.5H${108 + tw + 17}L${108 + tw} 282.5H${108 - tw}L${108 - tw - 17} 299.5H4.5V45"/>
        <path class="au2" d="M49 8.5H176M207.5 40V295.5H${n(108 + tw + 18.7)}L${n(108 + tw + 1.7)} 278.5H${n(108 - tw - 1.7)}L${n(108 - tw - 18.7)} 295.5H8.5V49"/>
        <path class="au" d="M42.5 4V42.5H4M181.5 4V34.5H212" style="stroke-width:1.2"/>
        <path class="au fine2" d="M8.5 156.5H${n(p0 - 12)}M${n(p1 + 12)} 156.5H207.5" style="stroke-width:1.2"/><g class="fine2">${cell(n(p0 - 6.5))}${cell(n(p1 + 6.5))}</g>
        <path class="plq fine2" d="${plq}"/><path class="au only4" d="M4.5 156.5H211.5"/>${stones(t, 108, 292)}`; } },

  shrine: { no: 6, title: 'Shrine',
    idea: 'The front of a small shrine in blackened bronze: a cornice with dentils over the picture, fluted posts at its sides, a stepped base with a gable over the gem.',
    trans: 'A shaped sill. The gold sill under the picture rises in the middle into a square tab that cuts a notch into the picture’s foot; a second, fine line runs straight under it.',
    kind: 'The tab holds the sign of the kind, in the kind’s colour.',
    marks: 'The cost and the type are the two ends of the cornice, like the blocks over the posts. The gem sits under a small gable in the base; for legendary and mythic the gable becomes a flat-topped pediment.',
    small: 'At 0.6: the dentils and the fluting go; cornice, sill, tab and gable stay. At 96: the blocks of the posts go too.',
    lines(c, t) { const tw = TW[t];
      const dent = Array.from({ length: 27 }, (_, i) => `<rect class="audf fine" x="${45 + i * 5}" y="5.3" width="2.5" height="2.7"/>`).join('');
      const post = x => `<path class="aud fine" d="M${x + 3.5} 47V278M${x + 6} 47V278M${x + 8.5} 47V278"/><rect class="blk fine2" x="${x + 1.5}" y="41" width="9" height="4.5"/><rect class="blk fine2" x="${x + 1.5}" y="279.5" width="9" height="4.5"/>`;
      return `<path class="au" d="M2 2.6H214" style="stroke-width:1.5"/>${dent}<path class="au2" d="M11.6 156V11.6H204.4V156" style="stroke-width:.8"/>${post(0)}${post(204)}
        <path class="tab" d="M82 162V146H134V162Z"/><path class="au" d="M12 157.2H82V146H134V157.2H204" style="stroke-width:1.4"/><path class="aud" d="M12 161H204"/>
        <path class="au" d="M2 301.4H214" style="stroke-width:1.5"/><path class="tab" d="M${108 - tw - 15} 292L${108 - tw} 278.5H${108 + tw}L${108 + tw + 15} 292Z"/>
        <path class="au2" d="M2 291.6H${108 - tw - 15}L${108 - tw} 278.5H${108 + tw}L${108 + tw + 15} 291.6H214"/>${stones(t, 108, 293)}`; },
    extra: (c, K) => `<span class="kic" style="left:100px;top:146.5px;width:16px;height:11px;font-size:11.5px;z-index:4;display:grid;place-items:center">${F.icon(K[1])}</span>` },
};
const ORDER = ['iron', 'wood', 'stone', 'book', 'enamel', 'shrine'];

// ---------------------------------------------------------------------------------------------------------------- the card
const rich = (s, sym) => String(s).replace(/\*\*(.+?)\*\*/g, (m, k) => `<span style="white-space:nowrap">${sym ? '<i class="sym"></i>' : ''}<b class="kw">${k}</b></span>`).replace(/\[(\d+)(\+?)\]/g, (m, v, up) => `<b class="n${up ? ' up' : ''}">${v}</b>`);
// c: { name, type, tier, cost, text, traits, pic (a painted picture, cut to four by three about its middle), old (the address of a pixel placeholder), tone, foe: 'hit' | 'grd' }
// o: { s (scale: 1 is the game's size), lit, lift, sym (show the stand-ins for a school's and a mechanic's symbol), cls, style }
function card(fr, c, o) { o = o || {}; const s = o.s || 1, z = s <= .5 ? 'z4' : s <= .7 ? 'z6' : '', K = KIND[c.type] || KIND.trick, t = c.tier == null ? 0 : c.tier, nl = c.name.length, D = FR[fr];
  const art = c.pic ? pic(c.pic, { tone: c.tone == null ? 2 : c.tone, at: [.5, .5] }) : c.old ? `<img class="pix" src="${c.old}" alt="">` : '';
  const tl = (c.text || '').replace(/[*\[\]+]/g, '').length + (c.traits ? 14 : 0);
  return `<span class="k2w${o.lit ? ' lit' : ''}${o.lift ? ' lift' : ''}${o.cls ? ' ' + o.cls : ''}" style="--s:${s}${o.style ? ';' + o.style : ''}"><span class="k2 f-${fr} t-${c.type} r${t}${z ? ' ' + z : ''}${c.foe ? ' foe' : ''}" style="--k:${K[2]};--kd:${K[3]}">
    ${D.under ? D.under(c) : ''}<span class="win">${art}<i class="ov"></i></span><span class="pan"></span>
    <svg class="ln" viewBox="0 0 216 304">${D.lines(c, t)}</svg>${D.extra ? D.extra(c, K) : ''}
    <b class="nm${nl > 19 ? ' xlong' : nl > 13 ? ' long' : ''}"><span>${c.name}</span></b>
    <span class="tx${tl > 125 ? ' xlong' : tl > 78 ? ' long' : ''}">${c.traits ? `<span class="tr">${c.traits}</span>` : ''}<span>${rich(c.text || '', o.sym)}</span></span>
    <span class="kd">${K[0]}</span>${o.sym ? '<i class="sch"></i>' : ''}
    <span class="cost${c.foe === 'grd' ? ' grd' : ''}"><b>${c.cost == null ? '–' : c.cost}</b></span><span class="type">${F.icon(K[1])}</span>
  </span></span>`; }

// The cards the sheets show: real cards of the game with the pictures that exist (the finished ones; a trial painting where none is finished).
const CARDS = {
  lunge: { name: 'Lunge', type: 'attack', tier: 0, cost: 1, text: 'Deal [9].', pic: 'final/card/lunge' },
  breath: { name: 'Catch Your Breath', type: 'guard', tier: 0, cost: 1, text: 'Gain [6] Guard. **Unplayed**: next round you have [1] more Effort.', pic: 'final/card/breath' },
  stock: { name: 'Take Stock', type: 'trick', tier: 1, cost: 1, text: 'Draw [2] cards. Gain [4] Guard.', pic: 'final/card/takestock' },
  wall: { name: 'The Wall Remembers', type: 'guard', tier: 3, cost: 2, traits: 'Once in a fight', text: 'Gain [16] Guard. For the rest of the fight, your Guard is not removed when a new round begins.', pic: 'final/card/bulwark' },
  candle: { name: 'The Last Candle', type: 'trick', tier: 4, cost: null, traits: 'Held · cannot be played', text: '**Unplayed**: heal [2] Health. This card can do this [15] times in the whole run. After that it becomes a **Dread** for the rest of the run.', pic: 'card/vigil' },
  inandout: { name: 'In and Out', type: 'attack', tier: 0, cost: 1, text: 'Deal [5] and gain [5] Guard.', pic: 'final/card/inandout' },
  stroke: { name: 'Clean Stroke', type: 'attack', tier: 2, cost: 2, text: 'Deal [12]. This attack ignores Guard and **Armour**.', pic: 'final/card/cleanstroke' },
  murmur: { name: 'Murmur', type: 'curse', tier: 0, cost: 1, text: 'The enemy gains [3] **Hex**.', pic: 'card/curse' },
  guard: { name: 'Guard', type: 'guard', tier: 0, cost: 1, text: 'Gain [7] Guard.', pic: 'final/card/guard' },
  parry: { name: 'Parry', type: 'guard', tier: 0, cost: 1, text: 'Gain [9] Guard.', pic: 'final/card/parry' },
  strike: { name: 'Strike', type: 'attack', tier: 0, cost: 1, text: 'Deal [7].', pic: 'final/card/strike' },
  riposte: { name: 'Riposte', type: 'attack', tier: 1, cost: 1, text: 'Deal [6]. If you gained Guard this round, deal [10] instead.', old: F.REPO + 'art/cards/riposte.png' },
};

window.Frames2 = { FR, ORDER, KIND, CARDS, card, pic, paint, textures, stones, facet, rich, RARE };
})();
