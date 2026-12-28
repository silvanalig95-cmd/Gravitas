// Gravitas placeholder art: a kit of parts for people, on top of pix.js (B, arm, fist, face, oct, pg) and dark-cast.js (gown, legs, shoes).
// A figure is 100 x 140 units, front-facing, feet at y 134, head centred on x 50 near y 25. Parts drawn later cover parts drawn earlier.
Object.assign(SRC, {
  ember: { ramp: ['#1f0d06', '#47200c', '#7a3a14', '#b0602a', '#e09a5a'], glow: '#ffd9a0' },
  frost: { ramp: ['#0a1618', '#16302f', '#2a5152', '#4a7d7c', '#8dbcb6'], glow: '#d8fff6' },
  bog:   { ramp: ['#14150a', '#2c2e12', '#4a4c20', '#727436', '#a8a868'], glow: '#f0f0b0' },
  // the three ranks of a thing, ending in the colours the game uses for them
  common:   { ramp: ['#141416', '#2b2b30', '#4b4c53', '#74767e', '#a9adb5'], glow: '#eeeef2' },
  uncommon: { ramp: ['#0b1811', '#17301f', '#295037', '#4a7c5c', '#8fc79a'], glow: '#d6ffd8' },
  rare:     { ramp: ['#0a111f', '#16253c', '#294268', '#4a6c9c', '#8db4e6'], glow: '#d8ecff' },
  // the six kinds of fight card
  attack:    { ramp: ['#1f0b0a', '#431816', '#742b27', '#a84f48', '#d98078'], glow: '#ffd2c8' },
  guard:     { ramp: ['#0c121c', '#1a2738', '#30455f', '#5a7393', '#9db4d6'], glow: '#e4f0ff' },
  trick:     { ramp: ['#141310', '#2b2923', '#4b483e', '#7d7868', '#c9c2b0'], glow: '#fffbe8' },
  curse:     { ramp: ['#130b1d', '#27173b', '#43296a', '#72499f', '#b384e0'], glow: '#ecd6ff' },
  companion: { ramp: ['#1e1608', '#453310', '#75591d', '#ab8a3c', '#e6c887'], glow: '#fff4cc' },
  burden:    { ramp: ['#1c0b0a', '#3c1614', '#672822', '#99443c', '#c56a62'], glow: '#ffc8bc' },
});
const mxp = (side, p) => side === 'R' ? [100 - p[0], p[1]] : p;
// where the elbow and the wrist go, given for the arm on the left of the picture
const POSE = { down: [[33, 56], [32, 72]], out: [[31, 55], [27.5, 66]], hip: [[29.5, 52], [38.5, 61]], chest: [[33.5, 55.5], [45, 50]], belly: [[33.5, 57], [46.6, 65]],
  up: [[28.5, 49], [26.5, 34]], high: [[30, 44], [28.5, 25]], fore: [[32, 54], [35, 68]], cross: [[35.5, 55], [55.5, 47]], pray: [[35, 56], [47.6, 48]] };
const handOf = (side, pose, S) => { const P = typeof pose === 'string' ? POSE[pose] : pose, E = mxp(side, P[0]), W = mxp(side, P[1]), dx = W[0] - E[0], dy = W[1] - E[1], l = Math.hypot(dx, dy) || 1; return [+(W[0] + dx / l * 1.6).toFixed(2), +(W[1] + dy / l * 1.6).toFixed(2)]; };
function limb(b, m, side, pose, o = {}) { const P = typeof pose === 'string' ? POSE[pose] : pose, S = mxp(side, o.S || [36.5, 38.5]), E = mxp(side, P[0]), W = mxp(side, P[1]);
  b.p(m, arm(S, E, W, o.a || 4.4, o.b || 3.8, o.c || 3.2), Object.assign({}, o.x));
  if (o.hand !== null) { const h = handOf(side, P); fist(b, h[0], h[1], o.hand || 'skin', o.hx); }
  return b; }

// ---- bodies
function robe(b, m, o = {}) { gown(b, m, { t: o.t || 34, sw: o.sw || 13.5, ww: o.ww || 12, hy: o.hy || 131, hw: o.hw || 17, x: o.x }); if (o.folds !== false) b.l([[50, 48], [50, (o.hy || 131) - 1]]).lm([[43.5, 66], [40.5, (o.hy || 131) - 2]]); return b; }
// a robe whose hem has gone to rags
function rags(b, m, o = {}) { const hw = o.hw || 16, t = o.t || 34, y = o.hy || 126;
  b.p(m, [[37, t], [63, t], [61.5, 60], [50 + hw - 2, 100], [50 + hw, y], [50 + hw - 4, y + 6], [50 + hw - 8, y], [54, y + 6.4], [50, y + 1], [46, y + 6.4], [50 - hw + 8, y], [50 - hw + 4, y + 6], [50 - hw, y], [50 - hw + 2, 100], [38.5, 60]], Object.assign({ r: .5 }, o.x));
  return b.l([[50, 62], [50, y]]).lm([[44, 68], [42, y - 2]]); }
function torso(b, m, o = {}) { const hem = o.hem || 90; return b.p(m, [[37, 35], [63, 35], [61.5, 60], [63.6, hem], [36.4, hem], [38.5, 60]], Object.assign({ r: 1.2 }, o.x)); }
function belt(b, m, buckle, y) { y = y || 59.6; b.p(m || 'leather', [[38, y], [62, y], [62.3, y + 3.8], [37.7, y + 3.8]], { b: .5 }); if (buckle !== null) b.p(buckle || 'steel', [[48.6, y - .6], [51.4, y - .6], [51.4, y + 4.4], [48.6, y + 4.4]], { b: .5 }); return b; }
// a cloak hanging behind everything, wider than the body
function cloak(b, m, o = {}) { const w = o.w || 25, y = o.y || 128; return b.p(m, [[44, 31], [56, 31], [67, 35], [50 + w - 4, 60], [50 + w - 1, 100], [50 + w, y], [50 - w, y], [50 - w + 1, 100], [50 - w + 4, 60], [33, 35]], Object.assign({ r: 2 }, o.x)); }
function cloakRag(b, m, o = {}) { const w = o.w || 25, y = o.y || 124; return b.p(m, [[44, 31], [56, 31], [67, 35], [50 + w - 4, 60], [50 + w - 1, 100], [50 + w, y], [50 + w - 5, y + 7], [50 + w - 10, y + 1], [50 + w - 15, y + 8], [50 - w + 15, y + 8], [50 - w + 10, y + 1], [50 - w + 5, y + 7], [50 - w, y], [50 - w + 1, 100], [50 - w + 4, 60], [33, 35]], Object.assign({ r: .6 }, o.x)); }
// a cape over the shoulders
function mantle(b, m, o = {}) { const y = o.y || 45; return b.p(m, [[34, 32], [41, 28.5], [59, 28.5], [66, 32], [68, y], [50, y + 4.5], [32, y]], Object.assign({ r: 2, b: .3 }, o.x)); }
function pauldrons(b, m) { return b.p(m || 'steel', [[41, 29.5], [59, 29.5], [66.5, 36.5], [61.5, 41], [50, 43.5], [38.5, 41], [33.5, 36.5]], { r: 1.2 }); }
function mailSkirt(b, m, top, hem) { return b.p(m || 'steel', [[38.5, top || 60], [61.5, top || 60], [63.4, hem || 84], [59, hem + 3], [54.5, hem], [50, hem + 3], [45.5, hem], [41, hem + 3], [36.6, hem]], { r: .5, b: -.4 }); }
function tabard(b, m, o = {}) { const hem = o.hem || 96; b.p(m || 'src', [[40.6, 36], [59.4, 36], [60.4, 60], [61.6, hem], [38.4, hem], [39.6, 60]], Object.assign({ r: .8, b: -.2 }, o.x)); return b.l([[50, 64], [50, hem - 1]]); }

// ---- heads
function neck(b, m) { return b.p(m || 'skin', [[47, 30], [53, 30], [53.6, 36], [46.4, 36]], { b: -.8 }); }
function headBare(b, o = {}) { neck(b, o.m); b.p(o.m || 'skin', [[44.6, 25], [45.2, 17.4], [50, 14.6], [54.8, 17.4], [55.4, 25]], { r: 2.2 }); face(b, 25.4, o);
  if (o.hair) b.p(o.hair, [[44, 24], [44.4, 16.6], [50, 13.4], [55.6, 16.6], [56, 24], [54.4, 19.4], [45.6, 19.4]], { r: 1.6, b: .2 });
  if (o.long) b.pm(o.long, [[43.4, 18], [45.6, 17], [45.2, 30], [44, 37], [41.6, 36]], { r: 1.2 });
  if (o.beard) b.p(o.beard, [[45.4, 27.6], [54.6, 27.6], [54, 34], [50, o.beardY || 39], [46, 34]], { r: 1, b: -.6 });
  return b; }
// a deep hood: nothing inside it but dark, or eyes, or a pale face
function hood(b, m, o = {}) { b.p(m, [[50, 12], [42, 14.6], [38, 22], [37.6, 34], [34, 39.5], [42, 43], [50, 44.5], [58, 43], [66, 39.5], [62.4, 34], [62, 22], [58, 14.6]], { r: 2.4, b: o.b === undefined ? .5 : o.b });
  b.p('void', [[50, 16.6], [44.6, 18.6], [42.8, 24], [43.2, 33], [50, 37.5], [56.8, 33], [57.2, 24], [55.4, 18.6]], { r: 1.6 });
  if (o.face) b.p(o.face, [[50, 21], [46, 22.4], [45, 27], [46.4, 33], [50, 36.6], [53.6, 33], [55, 27], [54, 22.4]], { r: 1.4, b: o.fb === undefined ? .1 : o.fb }).pm('void', [[46.6, 26.4], [48.8, 26.8], [48.6, 28.2], [46.8, 28]], { r: .2 });
  if (o.eyes) b.pm(o.eyes === true ? 'glow' : o.eyes, [[46.2, 25.4], [48.3, 25.4], [48.3, 27], [46.2, 27]], { r: 0 });
  return b; }
// a tall pointed hood with two eye holes
function capirote(b, m, o = {}) { b.p(m, [[50, o.top || -2], [44.6, 16], [41.6, 31], [35, 37], [40, 42.5], [50, 45], [60, 42.5], [65, 37], [58.4, 31], [55.4, 16]], { r: 1.2, b: o.b === undefined ? .3 : o.b });
  return b.pm(o.eyes || 'void', [[45.6, 24.6], [48.6, 25], [48.5, 27], [45.9, 26.7]], { r: .3 }); }
function kettle(b, m) { return b.p(m || 'steel', [[43, 20.6], [44, 12.6], [50, 9.6], [56, 12.6], [57, 20.6]], { r: 2, b: .3 }).p(m || 'steel', [[34, 23], [39, 18.8], [61, 18.8], [66, 23], [61, 25], [39, 25]], { r: 1.4, b: .5 }); }
function skullcap(b, m) { return b.p(m || 'steel', [[43.4, 21.4], [44.4, 13.4], [50, 11], [55.6, 13.4], [56.6, 21.4]], { r: 1.6, b: .4 }); }
function nasal(b, m) { return skullcap(b, m).p(m || 'steel', [[49.1, 20.6], [50.9, 20.6], [51, 28], [49, 28]], { r: .3, b: .6 }); }
function coif(b, m) { return b.p(m || 'steel', [[43, 19], [57, 19], [59.6, 32], [63, 37.5], [50, 42], [37, 37.5], [40.4, 32]], { r: 1.6, b: -.4 }); }
// a great helm: flat top, a slit, nothing of the man
function greatHelm(b, o = {}) { b.p('steel', [[43.4, 15], [56.6, 15], [57.2, 30], [54.4, 34], [45.6, 34], [42.8, 30]], { b: .4, r: .7 });
  b.p(o.slit || 'void', [[44.8, 21.4], [55.2, 21.4], [55.2, 23.2], [44.8, 23.2]], { r: .3 });
  if (o.cross !== false) b.p(o.trim || 'gold', [[49.25, 17.6], [50.75, 17.6], [50.75, 33], [49.25, 33]]).p(o.trim || 'gold', [[44, 19.8], [56, 19.8], [56, 21.2], [44, 21.2]]);
  return b; }
function barbute(b, o = {}) { b.p('steel', [[43, 30], [43.4, 17], [50, 11.6], [56.6, 17], [57, 30], [54.4, 35], [45.6, 35]], { r: 2, b: .4 });
  return b.p(o.slit || 'void', [[45.4, 21.6], [54.6, 21.6], [54.6, 23.4], [51, 23.4], [51, 33], [49, 33], [49, 23.4], [45.4, 23.4]], { r: .3 }); }
function hatBrim(b, m, o = {}) { const t = o.top || 8, w = o.w || 17; return b.p(m || 'leather', [[42.6, 20.5], [43.6, t + 2.4], [50, t], [56.4, t + 2.4], [57.4, 20.5]], { r: 2, b: .2 }).p(m || 'leather', [[50 - w, 22.8], [50 - w + 5.5, 18.8], [50 + w - 5.5, 18.8], [50 + w, 22.8], [50 + w - 5.5, 24.6], [50 - w + 5.5, 24.6]], { r: 1.4, b: .5 }); }
// a tall hat with a flat crown and a hard brim
function capotain(b, m, o = {}) { return b.p(m || 'cloth', [[43.2, 20.6], [44, 9], [56, 9], [56.8, 20.6]], { r: .8, b: .2 }).p(m || 'cloth', [[33.5, 20.4], [66.5, 20.4], [67.5, 23.4], [32.5, 23.4]], { r: 1, b: .5 }).p(o.band || 'gold', [[43.6, 16.6], [56.4, 16.6], [56.5, 18.8], [43.5, 18.8]], { r: .2 }); }
function capFlat(b, m) { return b.p(m || 'cloth', [[42, 20.6], [43, 15], [50, 12.6], [58, 13.6], [61.4, 17.6], [58, 20.8]], { r: 1.6, b: .4 }); }
function wimple(b, m) { return b.p(m || 'linen', [[50, 12.6], [43.4, 14.6], [40.6, 21], [40.4, 33], [37.5, 40], [50, 44], [62.5, 40], [59.6, 33], [59.4, 21], [56.6, 14.6]], { r: 2.2, b: -.2 }); }
function crownOn(b, y, m) { y = y || 15.4; return b.p(m || 'gold', [[43.6, y], [43.6, y - 8], [46.6, y - 4.6], [50, y - 9.6], [53.4, y - 4.6], [56.4, y - 8], [56.4, y]], { r: .3, b: .6 }); }
function mitre(b, m, o = {}) { return b.p(m || 'bone', [[43.6, 19], [44.6, 8], [50, 1], [55.4, 8], [56.4, 19]], { r: .8, b: .2 }).p(o.trim || 'gold', [[49.2, 3], [50.8, 3], [50.8, 18.6], [49.2, 18.6]], { r: 0 }).p(o.trim || 'gold', [[43.8, 16.6], [56.2, 16.6], [56.3, 18.8], [43.7, 18.8]], { r: 0 }); }
// a skull for a face
function skull(b, o = {}) { b.p('bone', [[44.4, 24], [45, 16.6], [50, 13.6], [55, 16.6], [55.6, 24], [54, 29], [53, 33.6], [47, 33.6], [46, 29]], { r: 1.8, b: o.b === undefined ? 1.4 : o.b });
  b.pm(o.eyes || 'void', [[45.4, 20.8], [48.9, 21], [48.7, 25.2], [45.9, 25]], { r: .6 }).p('void', [[49.4, 26], [50.6, 26], [51, 28.6], [49, 28.6]], { r: .3 });
  return b.l([[47.6, 30.4], [47.6, 33.4]], .6).l([[50, 30.4], [50, 33.4]], .6).l([[52.4, 30.4], [52.4, 33.4]], .6); }

// ---- things held. x is where the shaft or blade runs; the hand is drawn afterwards, over it.
const shaft = (b, x, y0, y1, m, w) => b.sl(m || 'wool', [[x, y0], [x, y1]], w || 1.8);
function spear(b, x, top, bot, o = {}) { top = top === undefined ? 8 : top; shaft(b, x, top + 9, bot || 134, o.m); return b.p(o.head || 'steel', [[x, top - 3], [x + 2.8, top + 6], [x + 1.1, top + 11], [x - 1.1, top + 11], [x - 2.8, top + 6]], { r: .3, b: .6 }); }
function halberd(b, x, top, bot, dir) { top = top === undefined ? 6 : top; dir = dir || 1; shaft(b, x, top + 8, bot || 134);
  b.p('steel', [[x, top - 4], [x + 1.6, top + 6], [x - 1.6, top + 6]], { r: .2, b: .6 });
  return b.p('steel', [[x, top + 8], [x + dir * 9, top + 4], [x + dir * 11.5, top + 13], [x + dir * 9, top + 22], [x, top + 18]], { r: .5, b: .5 }).p('steel', [[x, top + 10.6], [x - dir * 6, top + 13], [x, top + 15.4]], { r: .2, b: .3 }); }
function staff(b, x, top, bot, m) { return b.sl(m || 'wool', [[x, top], [x, bot || 134]], 2); }
// a sword with the hilt at y and the blade running down
function swordDown(b, x, y, len, o = {}) { len = len || 54; const w = o.w || 2;
  b.p('steel', [[x - w, y + 4], [x + w, y + 4], [x + w * .8, y + len - 6], [x, y + len], [x - w * .8, y + len - 6]], { b: .4, r: .2 });
  return b.p(o.guard || 'gold', [[x - 7, y + 1.8], [x + 7, y + 1.8], [x + 7, y + 4.2], [x - 7, y + 4.2]], { r: .3 }).p('leather', [[x - 1.1, y - 6], [x + 1.1, y - 6], [x + 1.1, y + 2], [x - 1.1, y + 2]]).p(o.guard || 'gold', oct(x, y - 7.6, 2)); }
// a sword with the hilt at y and the blade running up
function swordUp(b, x, y, len, o = {}) { len = len || 46; const w = o.w || 2;
  b.p('steel', [[x - w, y - 4], [x + w, y - 4], [x + w * .8, y - len + 6], [x, y - len], [x - w * .8, y - len + 6]], { b: .5, r: .2 });
  return b.p(o.guard || 'gold', [[x - 6.4, y - 4.2], [x + 6.4, y - 4.2], [x + 6.4, y - 1.8], [x - 6.4, y - 1.8]], { r: .3 }).p('leather', [[x - 1.1, y - 2], [x + 1.1, y - 2], [x + 1.1, y + 6], [x - 1.1, y + 6]]).p(o.guard || 'gold', oct(x, y + 7.4, 1.8)); }
function dagger(b, x, y, len, up) { len = len || 14; const s = up ? -1 : 1; return b.p('steel', [[x - 1.5, y + s * 3], [x + 1.5, y + s * 3], [x, y + s * len]], { r: .2, b: .6 }).p('gold', [[x - 3.4, y + s * 1.6], [x + 3.4, y + s * 1.6], [x + 3.4, y + s * 3.4], [x - 3.4, y + s * 3.4]], { r: .2 }); }
// an axe on a long haft, the head low (as carried) or high
function axe(b, x, y, dir, o = {}) { dir = dir || -1; const s = o.s || 1; return b.p('steel', [[x + dir, y], [x + dir * 7 * s, y - 1], [x + dir * 15 * s, y - 9.5 * s], [x + dir * 18.4 * s, y - 1.5], [x + dir * 19.4 * s, y + 6.5 * s], [x + dir * 18 * s, y + 14.5 * s], [x + dir * 14 * s, y + 22 * s], [x + dir * 7 * s, y + 13.6 * s], [x + dir, y + 12.6 * s]], { r: .5, b: .6 })
  .p('steel', [[x - dir, y + 1], [x - dir * 5, y + 3], [x - dir * 5, y + 10], [x - dir, y + 12]], { r: .4, b: -.3 }); }
function mace(b, x, y, up) { const s = up ? -1 : 1; return b.sl('wool', [[x, y], [x, y + s * 24]], 2).p('steel', oct(x, y + s * 30, 6.4), { b: .6 }).p('steel', [[x - 9, y + s * 28.8], [x + 9, y + s * 28.8], [x + 9, y + s * 31.2], [x - 9, y + s * 31.2]], { r: .2, b: .8 }).p('steel', [[x - 1.2, y + s * 21], [x + 1.2, y + s * 21], [x + 1.2, y + s * 39], [x - 1.2, y + s * 39]], { r: .2, b: .8 }); }
function club(b, x, y0, y1) { return b.p('wool', [[x - 1.6, y0], [x + 1.6, y0], [x + 4.6, y1 - 5], [x + 3.4, y1], [x - 3.4, y1], [x - 4.6, y1 - 5]], { r: 1.6, b: .3 }); }
// a lantern hanging from the hand at x, y
function lantern(b, x, y) { return b.sl('steel', [[x, y], [x, y + 7]], .9).p('steel', [[x - 3.4, y + 6.6], [x + 3.4, y + 6.6], [x + 4.4, y + 9.4], [x - 4.4, y + 9.4]], { r: .4 })
  .p('glow', [[x - 3.4, y + 9.4], [x + 3.4, y + 9.4], [x + 3.4, y + 18.6], [x - 3.4, y + 18.6]], { r: .4 }).p('steel', [[x - 4.4, y + 18.4], [x + 4.4, y + 18.4], [x + 4.4, y + 20.6], [x - 4.4, y + 20.6]], { r: .3 }).sl('steel', [[x, y + 9.4], [x, y + 18.6]], .7); }
// a torch held at x, y: a brand above the fist and a flame on it
function torch(b, x, y, len) { len = len || 16; b.sl('wool', [[x, y + 6], [x, y - len]], 2).p('leather', [[x - 2.2, y - len - 3], [x + 2.2, y - len - 3], [x + 1.8, y - len + 2], [x - 1.8, y - len + 2]], { r: .4 });
  return b.p('glow', [[x, y - len - 15], [x + 2.2, y - len - 9], [x + 3.6, y - len - 6], [x + 2.6, y - len - 3], [x - 2.6, y - len - 3], [x - 3.6, y - len - 7], [x - 1.4, y - len - 9.6]], { r: .8 }); }
function heater(b, cx, cy, w, h, o = {}) { w = w || 12; h = h || 26; b.p('steel', [[cx - w, cy - h / 2], [cx + w, cy - h / 2], [cx + w, cy], [cx + w * .6, cy + h * .34], [cx, cy + h / 2], [cx - w * .6, cy + h * .34], [cx - w, cy]], { r: .6, b: .3 });
  b.p(o.m || 'src', [[cx - w + 1.6, cy - h / 2 + 1.6], [cx + w - 1.6, cy - h / 2 + 1.6], [cx + w - 1.6, cy], [cx + w * .52, cy + h * .3], [cx, cy + h / 2 - 2.6], [cx - w * .52, cy + h * .3], [cx - w + 1.6, cy]], { r: .5, b: .3 });
  if (o.sign === 'bar') b.p(o.sm || 'gold', [[cx - w + 1.6, cy - 4], [cx + w - 1.6, cy - 4], [cx + w - 1.6, cy - 1], [cx - w + 1.6, cy - 1]], { r: 0, b: .5 });
  if (o.sign === 'pale') b.p(o.sm || 'gold', [[cx - 1.4, cy - h / 2 + 2], [cx + 1.4, cy - h / 2 + 2], [cx + 1.4, cy + h / 2 - 4], [cx - 1.4, cy + h / 2 - 4]], { r: 0, b: .5 });
  if (o.sign === 'cross') b.p(o.sm || 'gold', [[cx - 1, cy - h / 2 + 3], [cx + 1, cy - h / 2 + 3], [cx + 1, cy + h / 2 - 5], [cx - 1, cy + h / 2 - 5]], { r: 0, b: .5 }).p(o.sm || 'gold', [[cx - w + 3, cy - 4.6], [cx + w - 3, cy - 4.6], [cx + w - 3, cy - 2.6], [cx - w + 3, cy - 2.6]], { r: 0, b: .5 });
  if (o.split) b.p('void', [[cx + 2, cy - h / 2 + 1], [cx + 4.6, cy - h / 2 + 1], [cx + 1.6, cy - 2], [cx + 3.6, cy + 3], [cx + 1, cy - 1]], { r: .2 });
  return b; }
function roundShield(b, cx, cy, r, o = {}) { r = r || 11; b.f(o.m || 'wool', E(cx, cy, r, r)).s('steel', E(cx, cy, r, r), 2, { b: .4 }).f('steel', E(cx, cy, r * .3, r * .3), { b: .8 }); return b; }
function book(b, cx, cy, o = {}) { const w = o.w || 6, h = o.h || 8; return b.p('bone', [[cx - w + 1, cy - h + .6], [cx + w + 1, cy - h + .6], [cx + w + 1, cy + h - .6], [cx - w + 1, cy + h - .6]], { r: .3 }).p(o.m || 'leather', [[cx - w, cy - h], [cx + w - .6, cy - h], [cx + w - .6, cy + h], [cx - w, cy + h]], { r: .8, b: .5 }).p('gold', oct(cx - .3, cy, 1.6)); }
function sack(b, cx, cy, r, m) { r = r || 9; return b.p(m || 'wool', [[cx - r * .5, cy - r], [cx + r * .5, cy - r], [cx + r, cy - r * .2], [cx + r * .9, cy + r * .8], [cx, cy + r * 1.1], [cx - r * .9, cy + r * .8], [cx - r, cy - r * .2]], { r: 2.4, b: .3 }).s(m || 'wool', `M${cx - r * .4} ${cy - r * .9}L${cx + r * .4} ${cy - r * .9}`, 1.2, { b: -1.8 }); }
function chain(b, pts, m) { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]) / 3.2)); for (let k = 0; k <= n; k++) { const x = a[0] + (c[0] - a[0]) * k / n, y = a[1] + (c[1] - a[1]) * k / n; b.p(m || 'steel', oct(x, y, k % 2 ? 1 : 1.35), { r: 0, b: k % 2 ? -.2 : .5 }); } } return b; }
function halo(b, o = {}) { return b.s(o.m || 'gold', E(50, o.y || 22, o.r || 13, o.r || 13), o.w || 1.5, { b: .5 }); }
// a hood that covers the whole head, with two holes cut for the eyes
function sackHood(b, m, o = {}) { b.p(m, [[50, 12], [42.6, 14.6], [39.4, 22], [39.4, 32], [34, 38.5], [41, 43], [50, 45], [59, 43], [66, 38.5], [60.6, 32], [60.6, 22], [57.4, 14.6]], { r: 2.2, b: o.b === undefined ? -.5 : o.b });
  return b.pm(o.eyes || 'void', [[45.2, 23.6], [48.4, 24], [48.3, 26], [45.5, 25.7]], { r: .3 }); }
function bow(b, x, y0, y1) { const m = (y0 + y1) / 2, d = (y1 - y0) * .21; return b.s('wool', `M${x} ${y0}C${x + d} ${m - d * 1.2} ${x + d} ${m + d * 1.2} ${x} ${y1}`, 1.7).s('bone', `M${x} ${y0}L${x} ${y1}`, .6, { b: -.8 }); }
// bare ribs in an open chest
function ribs(b, y0, y1) { b.p('void', [[43.6, y0], [56.4, y0], [55.6, y1], [44.4, y1]], { r: 1 }); for (let y = y0 + 2.6; y < y1 - 1; y += 4) b.s('bone', `M45 ${y}Q50 ${y + 2.2} 55 ${y}`, 1.1, { b: .4 }); return b.sl('bone', [[50, y0 + 1], [50, y1 - 1]], 1, { b: .2 }); }
// thin limbs of bone
const boneLegs = (b, top) => b.sl('bone', [[45.2, top], [44.6, 131]], 2.2, { b: -.2 }).sl('bone', [[54.8, top], [55.4, 131]], 2.2, { b: -.5 }).pm('bone', [[42, 130], [47.4, 130], [47.4, 134], [40.4, 134]], { r: .6, b: -.4 });
