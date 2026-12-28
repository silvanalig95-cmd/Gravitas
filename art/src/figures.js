// Gravitas placeholder art: people, as lists of shapes. Each entry is rendered by build.html at 96 x 128.
const PEOPLE = [];
const person = (id, group, name, note, f, opt) => PEOPLE.push({ id, group, name, note, def: f(), opt: opt || {} });
const pouch = (b, x, y, m, r) => { r = r || 3.6; return b.sl('leather', [[x, y - r - 3], [x, y - r]], .8).p(m || 'gold', [[x - r * .6, y - r], [x + r * .6, y - r], [x + r, y], [x + r * .7, y + r], [x - r * .7, y + r], [x - r, y]], { r: 1.2, b: .3 }); };
const quilt = (b, y0, y1) => { for (let x = 42; x <= 58; x += 4) b.l([[x, y0], [x, y1]], .6); return b; };

// ---------- trouble on the road
person('cutpurse', 'road', 'Cutpurse', 'Hooded, a short knife low in one hand and somebody else’s purse in the other.', () => { const b = B('rune', 'ash');
  cloak(b, 'cloth', { w: 20, y: 98, x: { b: -.3 } }); legs(b, 'cloth', 'leather', 86); torso(b, 'wool', { hem: 88 }); b.lm([[44, 40], [43.4, 87]]); belt(b);
  limb(b, 'wool', 'L', 'down'); { const h = handOf('L', 'down'); dagger(b, h[0], h[1] + 1.6, 14); }
  limb(b, 'wool', 'R', [[30.5, 53], [30.5, 62]]); { const h = handOf('R', [[30.5, 53], [30.5, 62]]); pouch(b, h[0], h[1] + 9.6, 'gold', 4.2); }
  mantle(b, 'cloth', { y: 43 }); return hood(b, 'cloth').done(); });
person('deserter', 'road', 'Deserter', 'Bandaged head, an arm in a sling, a spear shaft for a crutch.', () => { const b = B('ash', 'ash');
  staff(b, 27, 28, 134); legs(b, 'wool', 'leather', 88); torso(b, 'wool', { hem: 90 });
  b.p('src', [[40, 36], [60, 36], [60.6, 60], [61, 80], [57, 76], [53, 84], [49, 77], [45, 85], [41, 78], [39.4, 60]], { r: .4, b: -.2 }); belt(b);
  limb(b, 'wool', 'L', 'out');
  b.p('linen', [[62, 37], [66, 40], [61, 68], [45, 66], [46, 58]], { r: 1.4, b: -.2 }); limb(b, 'wool', 'R', [[33, 56], [44, 62]], { hand: 'skin' });
  headBare(b, { beard: 'wool' }); return b.p('linen', [[44.2, 16.6], [55.8, 15], [56, 19.6], [44.2, 21.4]], { r: .6, b: .3 }).done(); });
person('toll-breaker', 'road', 'Toll-breaker', 'A big man with a hand on a maul. He collects where there is no toll.', () => { const b = B('ember', 'ash');
  { const x = 25.6; shaft(b, x, 60, 122, 'wool', 2.8); b.p('steel', [[x - 10, 116], [x + 10, 116], [x + 11, 133], [x - 11, 133]], { r: 1.2, b: .7 }).l([[x - 5, 117], [x - 5, 132]], .8).l([[x + 5, 117], [x + 5, 132]], .8); }
  legs(b, 'wool', 'leather', 92); b.p('wool', [[34, 35], [66, 35], [63.5, 60], [65, 94], [35, 94], [36.5, 60]], { r: 1.6 });
  b.p('leather', [[40.5, 42], [59.5, 42], [61, 100], [39, 100]], { r: 1, b: -.2 }).l([[50, 48], [50, 99]]); belt(b, 'leather', 'steel', 60);
  limb(b, 'skin', 'L', [[28.5, 53], [26.4, 61]], { S: [34, 38.5], a: 5.2, b: 4.6, c: 3.8, x: { b: -.3 } }); limb(b, 'skin', 'R', [[27.5, 53], [37, 61.6]], { S: [34, 38.5], a: 5.2, b: 4.6, c: 3.8, x: { b: -.5 } });
  return headBare(b, { beard: 'wool', beardY: 41 }).done(); });
person('flagellant', 'road', 'Mad Flagellant', 'Pointed hood, bare back, the scourge raised. He has started on himself.', () => { const b = B('blood', 'ash');
  b.pm('skin', [[43.4, 128], [48.5, 128], [48.6, 134], [40.8, 134]], { r: .8, b: -.4 });
  b.p('linen', [[38.6, 60], [61.4, 60], [63, 100], [65, 122], [61, 129], [57, 123], [53, 130], [49, 124], [45, 130], [41, 123], [37.4, 129], [35, 122], [37, 100]], { r: .5, b: -.6 }).l([[50, 66], [50, 123]]).lm([[44, 68], [42, 121]]);
  b.p('skin', [[37.5, 35], [62.5, 35], [61, 61], [39, 61]], { r: 1.4, b: -.5 }).l([[42, 44], [48, 52]], .7).l([[58, 42], [52, 54]], .7).l([[44, 53], [55, 47]], .7);
  b.s('bone', 'M38.6 61.6L61.4 61.6', 1.6).s('bone', 'M45 62L44 80', 1.3);
  limb(b, 'skin', 'L', 'down', { x: { b: -.4 } });
  { const h = handOf('R', 'up'); b.sl('wool', [[h[0], h[1] + 4], [h[0], h[1] - 9]], 1.8); for (const d of [-5, 0, 5]) b.s('bone', `M${h[0]} ${h[1] - 9}Q${h[0] + d * 1.6} ${h[1] - 20} ${h[0] + d} ${h[1] + 14 - Math.abs(d)}`, 1.1, { b: .6 }); }
  limb(b, 'skin', 'R', 'up', { x: { b: -.4 } });
  return capirote(b, 'linen', { b: -.3 }).done(); });

// ---------- soldiery
person('levy-spearman', 'soldiery', 'Levy Spearman', 'Padded jack, a cap, a long spear, a round shield. Called up, not asked.', () => { const b = B('rune', 'ash');
  spear(b, 27, 6, 134); legs(b, 'wool', 'leather', 90); torso(b, 'wool', { hem: 92 }); quilt(b, 37, 91); belt(b);
  limb(b, 'wool', 'L', 'out');
  limb(b, 'wool', 'R', [[32, 55], [33, 62]], { hand: null }); roundShield(b, 68, 66, 13);
  headBare(b); return skullcap(b, 'leather').done(); });
person('man-at-arms', 'soldiery', 'Man-at-arms', 'Barbute, plate at the shoulders, a heater shield, a sword held up.', () => { const b = B('blood', 'ash');
  legs(b, 'steel', 'leather', 88); torso(b, 'steel', { hem: 64, x: { b: -.4 } }); tabard(b, 'src', { hem: 92 }); belt(b);
  { const h = handOf('L', [[30.5, 54], [29, 60]]); swordUp(b, h[0], h[1], 50); } limb(b, 'steel', 'L', [[30.5, 54], [29, 60]], { hand: 'leather', x: { b: -.4 } });
  limb(b, 'steel', 'R', [[32, 55], [33, 62]], { hand: null, x: { b: -.4 } }); heater(b, 68, 62, 12, 30, { sign: 'bar' });
  pauldrons(b); return barbute(b).done(); });
person('crossbowman', 'soldiery', 'Crossbowman', 'Kettle hat, a crossbow carried low in both hands, bolts at the hip.', () => { const b = B('wild', 'ash');
  legs(b, 'wool', 'leather', 90); torso(b, 'wool', { hem: 92 }); quilt(b, 37, 91); belt(b);
  b.p('leather', [[28.6, 66], [35.6, 66], [34.6, 84], [29.6, 84]], { r: 1 }).s('bone', 'M30.4 66L29.6 58M32.2 66L32.2 57M34 66L34.8 58', 1.1, { b: .6 });
  shaft(b, 50, 56, 104, 'wool', 3.2); b.s('steel', 'M27 92Q50 112 73 92', 2.8, { b: .7 }).s('bone', 'M27 92L73 92', .8, { b: .4 }).s('steel', E(50, 108, 3.2, 3.2), 1.4, { b: .5 });
  limb(b, 'wool', 'L', [[33, 57], [46.4, 64]]); limb(b, 'wool', 'R', [[33, 57], [46.4, 70]]);
  headBare(b); return kettle(b).done(); });
person('sergeant', 'soldiery', 'Sergeant', 'A halberd, a sash, a hand on the hip. The one who shouts.', () => { const b = B('blood', 'ash');
  halberd(b, 27, 4, 134, -1); legs(b, 'wool', 'leather', 88); torso(b, 'steel', { hem: 62, x: { b: -.4 } }); mailSkirt(b, 'steel', 60, 84);
  b.s('src', 'M39.6 37.5L61 60', 3.4, { b: .3 }); belt(b, 'leather', 'gold');
  limb(b, 'wool', 'L', 'out', { hand: 'leather' }); limb(b, 'wool', 'R', 'hip', { hand: 'leather' });
  coif(b); face(b, 25.8); return kettle(b).done(); });
person('hedge-knight', 'soldiery', 'Hedge Knight', 'A great helm with no crest, a split shield, a patched cloak. Knighted by nobody living.', () => { const b = B('bog', 'ash');
  cloakRag(b, 'wool', { w: 24, y: 118, x: { b: -.4 } }); legs(b, 'steel', 'leather', 90); torso(b, 'steel', { hem: 64, x: { b: -.4 } }); tabard(b, 'src', { hem: 94 });
  b.p('wool', [[52, 70], [59, 69], [60, 80], [53, 81]], { r: .4, b: .5 }); belt(b);
  limb(b, 'steel', 'L', 'down', { hand: 'leather', x: { b: -.4 } }); { const h = handOf('L', 'down'); swordDown(b, h[0], h[1] + 2, 50, { guard: 'steel' }); }
  limb(b, 'steel', 'R', [[32, 55], [33, 62]], { hand: null, x: { b: -.4 } }); heater(b, 68, 62, 12, 30, { split: 1, sign: 'pale', sm: 'bone' });
  pauldrons(b); return greatHelm(b, { trim: 'steel', cross: false }).done(); });
person('fallen-paladin', 'soldiery', 'Fallen Paladin', 'Gilt helm, a broken ring of light behind it, a mace hanging from one hand.', () => { const b = B('pact', 'ash');
  b.s('gold', 'M36 27A14 14 0 0 1 57 10.4', 2.2, { b: .6 }).s('gold', 'M61.6 14.6A14 14 0 0 1 64 26', 2.2, { b: .4 });
  cloakRag(b, 'cloth', { w: 25, y: 120, x: { b: -.4 } }); legs(b, 'steel', 'leather', 90); torso(b, 'steel', { hem: 64, x: { b: -.4 } }); tabard(b, 'src', { hem: 96 });
  b.s('gold', E(50, 48, 4.4, 4.4), 1.3); belt(b, 'leather', 'gold');
  limb(b, 'steel', 'L', 'hip', { hand: 'leather', x: { b: -.4 } });
  { const h = handOf('R', 'down'); mace(b, h[0], h[1] - 2, false); } limb(b, 'steel', 'R', 'down', { hand: 'leather', x: { b: -.4 } });
  pauldrons(b); return greatHelm(b, { slit: 'glow' }).done(); });
person('executioner', 'soldiery', 'Executioner', 'A black hood and the sword of justice, point down, both hands on it.', () => { const b = B('ember', 'ash');
  legs(b, 'wool', 'leather', 96); b.p('wool', [[37, 35], [63, 35], [61.5, 62], [38.5, 62]], { r: 1.4 }); b.p('leather', [[40, 44], [60, 44], [61.6, 102], [38.4, 102]], { r: 1, b: -.2 });
  b.p('steel', [[45.4, 72], [54.6, 72], [54.6, 130], [45.4, 130]], { r: .8, b: .9 }).l([[50, 74], [50, 128]], 1.2);
  b.p('gold', [[38, 68.6], [62, 68.6], [62, 72], [38, 72]], { r: .3 }).p('leather', [[48.6, 56], [51.4, 56], [51.4, 69], [48.6, 69]]).p('gold', oct(50, 54.6, 2.6));
  limb(b, 'skin', 'L', [[32.5, 56], [45.8, 62]], { hand: 'leather', x: { b: -.3 } }); limb(b, 'skin', 'R', [[32.5, 56], [45.8, 65.6]], { hand: 'leather', x: { b: -.5 } });
  return sackHood(b, 'cloth', { b: .2 }).done(); });

// ---------- the faiths
person('inquisitor', 'faiths', 'Inquisitor', 'A tall hat, a long coat, a book in one hand and a hot iron in the other.', () => { const b = B('pact', 'ash');
  shoes(b, 'leather'); robe(b, 'cloth', { hw: 15 }); b.p('src', [[46.6, 36], [53.4, 36], [54.6, 130], [45.4, 130]], { r: .4, b: -.2 }); belt(b, 'leather', 'gold');
  { const h = handOf('L', 'out'); b.sl('steel', [[h[0], h[1] + 6], [h[0], h[1] - 34]], 1.3).p('glow', [[h[0] - 3, h[1] - 40], [h[0] + 3, h[1] - 40], [h[0] + 3, h[1] - 34], [h[0] - 3, h[1] - 34]], { r: .6 }); }
  limb(b, 'cloth', 'L', 'out', { hand: 'leather' });
  limb(b, 'cloth', 'R', 'chest', { hand: 'skin' }); book(b, 57.5, 52, { m: 'leather' });
  mantle(b, 'cloth', { y: 42 }); headBare(b, { beard: 'ash' }); return capotain(b, 'cloth').done(); });
person('cult-acolyte', 'faiths', 'Cult Acolyte', 'A pointed hood and a candle held in both hands.', () => { const b = B('pact', 'ash');
  robe(b, 'cloth', { hw: 17 }); b.s('bone', 'M38.6 72L61.4 72', 1.4).s('bone', 'M56 72L57 90', 1.2);
  capirote(b, 'cloth', { top: 0, eyes: 'void', b: .5 });
  limb(b, 'cloth', 'L', [[33.5, 58], [45.6, 65]], { a: 4.6, b: 4.6, c: 4.4, hand: 'skin' }); limb(b, 'cloth', 'R', [[33.5, 58], [45.6, 65]], { a: 4.6, b: 4.6, c: 4.4, hand: 'skin' });
  return b.p('bone', [[48, 54], [52, 54], [52, 68], [48, 68]], { r: .3, b: 1.4 }).p('glow', [[50, 40], [53.4, 48], [51.6, 54], [48.4, 54], [46.6, 48]], { r: .8 }).done(); });
person('cult-hierophant', 'faiths', 'Cult Hierophant', 'A bone mask under a tall crown, wide sleeves, a staff with a pale light.', () => { const b = B('pact', 'ash');
  { const x = 25; staff(b, x, 16, 134, 'wool'); b.s('gold', E(x, 11, 5, 5), 1.4).p('glow', oct(x, 11, 2.6)); }
  cloak(b, 'cloth', { w: 26, y: 131 }); robe(b, 'src', { hw: 14 }); b.p('gold', [[48.6, 36], [51.4, 36], [51.8, 130], [48.2, 130]], { r: 0, b: .2 });
  b.p('cloth', [[36, 38], [31, 52], [21, 64], [22, 78], [30, 74], [36, 62]], { r: 1.6, b: .2 }); fist(b, 25, 66, 'bone');
  b.p('cloth', [[64, 38], [69, 52], [77, 66], [74, 82], [67, 76], [64, 62]], { r: 1.6, b: 0 }); fist(b, 73, 68, 'bone');
  mantle(b, 'bone', { y: 43, x: { b: -.4 } }); hood(b, 'cloth', { face: 'bone', fb: 1.6 });
  return b.p('bone', [[43, 15], [41.6, 3], [45.6, 8.6], [50, -1], [54.4, 8.6], [58.4, 3], [57, 15]], { r: .4, b: .3 }).done(); });
person('relic-thief', 'faiths', 'Relic-thief', 'Hooded, a sack on the shoulder, something gilt held close.', () => { const b = B('divine', 'ash');
  sack(b, 67, 34, 12, 'wool'); legs(b, 'wool', 'leather', 90); torso(b, 'wool', { hem: 92 }); belt(b);
  limb(b, 'wool', 'R', [[30, 50], [33, 36]], { hand: 'skin' });
  limb(b, 'wool', 'L', 'chest', { hand: 'skin' }); b.p('gold', [[45, 44], [53, 44], [54, 58], [44, 58]], { r: .8, b: .5 }).p('gold', [[46.6, 40], [51.4, 40], [52.4, 44.4], [45.6, 44.4]], { r: .6, b: .7 }).p('glow', [[48.2, 48], [49.8, 48], [49.8, 54], [48.2, 54]], { r: 0 });
  mantle(b, 'wool', { y: 42 }); return hood(b, 'wool').done(); });
person('heretic-preacher', 'faiths', 'Heretic Preacher', 'Bare-headed, an open book in one hand, the other raised at the sky.', () => { const b = B('ember', 'ash');
  b.pm('skin', [[43.4, 128], [48.5, 128], [48.6, 134], [40.8, 134]], { r: .8, b: -.4 }); rags(b, 'wool', { hy: 124 }); b.s('bone', 'M38.6 62L61.4 62', 1.5).s('bone', 'M45 62L44.4 82', 1.2);
  limb(b, 'wool', 'L', 'high', { hand: 'skin' });
  limb(b, 'wool', 'R', [[31, 54], [33, 60]], { hand: 'skin' }); b.p('bone', [[59, 55], [67, 57], [75, 55], [75, 65], [67, 67], [59, 65]], { r: .4, b: .4 }).l([[67, 57.6], [67, 66.4]], .7);
  return headBare(b, { beard: 'bone', beardY: 44 }).done(); });

// ---------- the dead and the old
person('barrow-wight', 'dead', 'Barrow-wight', 'A crowned skull, rotten mail, a sword it was buried with. The eyes are lit.', () => { const b = B('frost', 'ash');
  cloakRag(b, 'cloth', { w: 25, y: 118, x: { b: -.5 } }); boneLegs(b, 96); rags(b, 'steel', { hy: 98, hw: 14, x: { b: -.6 } }); belt(b, 'leather', 'gold');
  { const h = handOf('L', 'out'); swordUp(b, h[0], h[1], 52, { guard: 'gold' }); } limb(b, 'bone', 'L', 'out', { a: 3.4, b: 2.8, c: 2.4, hand: 'bone', x: { b: -.2 } });
  limb(b, 'bone', 'R', 'down', { a: 3.4, b: 2.8, c: 2.4, hand: 'bone', x: { b: -.4 } });
  mantle(b, 'cloth', { y: 42, x: { b: -.2 } }); skull(b, { eyes: 'glow', b: .5 }); return crownOn(b, 16.6).done(); });
person('drowned-man', 'dead', 'Drowned Man', 'Sodden rags, weed hanging from the arms, the chain and the stone that took him down.', () => { const b = B('frost', 'ash');
  b.pm('bone', [[43.4, 128], [48.5, 128], [48.6, 134], [40.8, 134]], { r: .8, b: -.6 }); rags(b, 'wool', { hy: 122, hw: 15, x: { b: -.4 } });
  chain(b, [[38, 38], [50, 52], [62, 62], [66, 84]]); b.p('stone', oct(66, 92, 8.6), { r: 1.6, b: .1 });
  limb(b, 'wool', 'L', [[31.5, 56], [29, 73]], { hand: 'bone', x: { b: -.3 } }); limb(b, 'wool', 'R', [[32, 56], [30.5, 73]], { hand: 'bone', x: { b: -.5 } });
  for (const [x, y, l] of [[27, 60, 26], [30.4, 64, 34], [33.4, 60, 20], [67, 62, 18], [70, 66, 30], [73, 60, 22], [44, 124, 9], [56, 124, 9]]) b.s('moss', `M${x} ${y}q${(x % 2 ? 1.6 : -1.6)} ${l / 2} 0 ${l}`, 1, { b: .4 });
  headBare(b, { m: 'bone', blind: 1 }); b.pm('glow', [[46.4, 23], [48.4, 23], [48.4, 24.6], [46.4, 24.6]], { r: 0 });
  return b.pm('wool', [[43, 17], [46, 15], [45.6, 30], [43.6, 42], [40.6, 40], [42, 28]], { r: 1.2, b: .1 }).p('wool', [[44, 20], [45, 15.6], [50, 13], [55, 15.6], [56, 20], [50, 17.4]], { r: 1.6, b: .3 }).done(); });
person('bone-saint', 'dead', 'Bone-saint', 'A skeleton in a saint’s vestments, hands still joined, the ring still behind its head.', () => { const b = B('divine', 'ash');
  halo(b, { y: 23, r: 14, w: 2 }); robe(b, 'cloth', { hw: 16 }); ribs(b, 40, 62); b.p('gold', [[42, 62], [58, 62], [58.4, 66], [41.6, 66]], { r: .3, b: .3 });
  limb(b, 'cloth', 'L', 'pray', { a: 4.6, b: 4.4, c: 4, hand: 'bone' }); limb(b, 'cloth', 'R', 'pray', { a: 4.6, b: 4.4, c: 4, hand: 'bone' });
  b.p('bone', [[48, 40], [52, 40], [52.6, 50], [47.4, 50]], { r: 1, b: .8 });
  mantle(b, 'cloth', { y: 40 }); return skull(b, { b: .6 }).done(); });
person('grave-bride', 'dead', 'Grave-bride', 'A long veil, a long gown, and dead flowers held where a living woman would hold them.', () => { const b = B('ash', 'ash');
  gown(b, 'linen', { t: 34, sw: 12.5, ww: 10, hy: 132, hw: 21, x: { r: 1.2, b: -1 } }); b.l([[50, 66], [50, 131]]).lm([[43, 70], [36, 130]]).lm([[46.6, 70], [43.6, 131]]);
  limb(b, 'linen', 'L', [[34.5, 55], [45.6, 63]], { a: 3.8, b: 3.4, c: 2.8, hand: 'bone', x: { b: -.9 } }); limb(b, 'linen', 'R', [[34.5, 55], [45.6, 63]], { a: 3.8, b: 3.4, c: 2.8, hand: 'bone', x: { b: -.9 } });
  for (const [x, y] of [[46, 54], [50, 51], [54, 54.6], [48, 57.6], [52.4, 58]]) b.sl('wool', [[50, 68], [x, y]], .8).p('src', oct(x, y, 2), { b: 1.2 });
  b.p('linen', [[50, 10], [42, 13], [38.6, 22], [36, 40], [30, 62], [27, 84], [33, 80], [37, 62], [41.5, 44], [50, 46], [58.5, 44], [63, 62], [67, 80], [73, 84], [70, 62], [64, 40], [61.4, 22], [58, 13]], { r: 2, b: -.3 });
  b.p('void', [[50, 15.6], [45, 17.6], [43.4, 23], [43.8, 31], [50, 36], [56.2, 31], [56.6, 23], [55, 17.6]], { r: 1.6 });
  return b.p('bone', [[50, 19.6], [46.4, 21], [45.6, 25.6], [46.8, 30.6], [50, 33.6], [53.2, 30.6], [54.4, 25.6], [53.6, 21]], { r: 1.4, b: -.2 }).pm('void', [[46.8, 24.6], [48.9, 24.9], [48.7, 26.4], [47, 26.2]], { r: .2 }).done(); });
person('hollow-king', 'dead', 'Hollow King', 'A crown over an empty hood, both hands on a great sword. Nobody is in there.', () => { const b = B('pact', 'ash');
  cloakRag(b, 'cloth', { w: 27, y: 122, x: { b: -.3 } }); legs(b, 'steel', 'leather', 96); torso(b, 'steel', { hem: 64, x: { b: -.4 } }); tabard(b, 'src', { hem: 104 }); belt(b, 'leather', 'gold');
  b.p('steel', [[47.4, 74], [52.6, 74], [52, 127], [50, 134], [48, 127]], { b: .5, r: .2 }).p('gold', [[40.5, 71.4], [59.5, 71.4], [59.5, 74.2], [40.5, 74.2]], { r: .3 }).p('leather', [[48.9, 60], [51.1, 60], [51.1, 72], [48.9, 72]]).p('gold', oct(50, 58.6, 2.4));
  limb(b, 'steel', 'L', [[33, 57], [45.8, 63.6]], { hand: 'leather', x: { b: -.4 } }); limb(b, 'steel', 'R', [[33, 57], [45.8, 67.2]], { hand: 'leather', x: { b: -.6 } });
  b.p('bone', [[33, 32], [41, 28.5], [59, 28.5], [67, 32], [69, 43], [50, 47.5], [31, 43]], { r: 2, b: -.2 }).l([[40, 36], [40.6, 42]], .7).l([[50, 38], [50, 45]], .7).l([[60, 36], [59.4, 42]], .7);
  hood(b, 'cloth', { b: .2 }); return crownOn(b, 15.6).done(); });
person('revenant-knight', 'dead', 'Revenant Knight', 'Full of arrows and still walking. The slit of the helm is lit from inside.', () => { const b = B('blood', 'ash');
  cloakRag(b, 'cloth', { w: 23, y: 116, x: { b: -.5 } }); legs(b, 'steel', 'leather', 90); torso(b, 'steel', { hem: 64, x: { b: -.4 } }); tabard(b, 'src', { hem: 96, x: { b: -.4 } }); belt(b);
  limb(b, 'steel', 'L', 'down', { hand: 'leather', x: { b: -.4 } }); limb(b, 'steel', 'R', 'down', { hand: 'leather', x: { b: -.4 } }); { const h = handOf('R', 'down'); swordDown(b, h[0], h[1] + 2, 52, { guard: 'steel' }); }
  pauldrons(b); greatHelm(b, { slit: 'glow', cross: false });
  for (const [x0, y0, x1, y1] of [[45, 48, 32, 30], [55, 54, 70, 38], [47, 70, 31, 60], [56, 80, 71, 70]]) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; b.s('bone', `M${x0} ${y0}L${x1} ${y1}`, 1.1, { b: .6 });
    b.s('bone', `M${x1 - ux * 4 - uy * 2.4} ${y1 - uy * 4 + ux * 2.4}L${x1} ${y1}L${x1 - ux * 4 + uy * 2.4} ${y1 - uy * 4 - ux * 2.4}`, .9, { b: .6 }); }
  return b.done(); });
person('lantern-ghost', 'dead', 'Lantern Ghost', 'A shroud with no feet under it, holding a light out to the side. Do not follow it.', () => { const b = B('rune', 'ash');
  b.p('src', [[37, 34], [26, 46], [21, 70], [18, 100], [15, 122], [22, 115], [27, 131], [34, 118], [41, 134], [50, 120], [59, 134], [66, 118], [73, 131], [78, 115], [85, 122], [82, 100], [79, 70], [74, 46], [63, 34]], { r: .8, b: -.8 });
  b.p('void', [[46, 44], [54, 44], [56, 100], [50, 112], [44, 100]], { r: 1 });
  { const h = handOf('R', [[28, 52], [20, 58]]); lantern(b, h[0], h[1] + 1); } limb(b, 'src', 'R', [[28, 52], [20, 58]], { a: 4.6, b: 4, c: 3, hand: 'bone', x: { b: -.3 } });
  return hood(b, 'src', { eyes: true, b: -.2 }).done(); });

// ---------- fen and wood
person('charcoal-burner', 'wild', 'Charcoal-burner', 'A basket on the back, a long rake, soot to the eyes.', () => { const b = B('ember', 'ash');
  b.p('wool', [[33, 18], [67, 18], [64, 62], [36, 62]], { r: 1.4, b: .2 }).l([[40, 20], [41, 60]], .7).l([[50, 20], [50, 60]], .7).l([[60, 20], [59, 60]], .7).l([[34, 30], [66, 30]], .7);
  { const x = 26; staff(b, x, 12, 134); b.p('wool', [[x - 9, 9], [x + 9, 9], [x + 9, 12.4], [x - 9, 12.4]], { r: .4, b: .5 }); for (const d of [-8, -4, 0, 4, 8]) b.sl('steel', [[x + d, 12], [x + d, 18]], 1, { b: .5 }); }
  legs(b, 'wool', 'leather', 92); torso(b, 'wool', { hem: 94 }); b.p('leather', [[41, 46], [59, 46], [60.6, 100], [39.4, 100]], { r: 1, b: -.3 }); belt(b);
  limb(b, 'wool', 'L', [[30.5, 54], [27, 62]], { hand: 'leather' }); limb(b, 'wool', 'R', 'down', { hand: 'leather' });
  headBare(b, { beard: 'ash' }); return capFlat(b, 'wool').done(); });
person('bog-witch', 'wild', 'Bog Witch', 'A shawl, a staff hung with small skulls, a jar with something alight in it.', () => { const b = B('bog', 'ash');
  for (const [x, t] of [[62, 6], [65, 10], [68, 4], [71, 12]]) b.sl('moss', [[x, 44], [x + (x - 64) * .4, t]], .9, { b: .3 });
  { const x = 26.6; b.s('wool', `M${x} 134L${x} 30C${x} 22 ${x + 6} 20 ${x + 7.6} 13`, 2.2, { b: .7 }); b.s('bone', `M${x + 4} 24L${x + 4} 33M${x + 7} 17L${x + 10} 26`, .9, { b: .8 }).p('bone', oct(x + 4, 35.4, 2.2), { b: 1 }).p('bone', oct(x + 10.4, 28.4, 2), { b: 1 }); }
  b.p('cloth', [[37, 70], [63, 70], [67, 131], [33, 131]], { r: 1.2 }).p('src', [[43.6, 76], [56.4, 76], [57.6, 124], [42.4, 124]], { r: 1, b: .2 });
  b.p('wool', [[50, 30], [41.5, 32], [35, 39], [31.5, 56], [30.5, 80], [35, 88], [39, 81], [43, 89], [47, 82], [50, 88], [53, 82], [57, 89], [61, 81], [65, 88], [69.5, 80], [68.5, 56], [65, 39], [58.5, 32]], { r: .8, b: .4 });
  limb(b, 'wool', 'L', [[30, 58], [27.4, 66]], { S: [36, 48], a: 4, b: 3.4, c: 2.8, hand: 'bone', x: { b: .5 } });
  b.p('glass', [[53, 60], [61, 60], [62, 72], [52, 72]], { r: 1.4, b: .4 }).p('glow', [[55, 63.6], [59, 63.6], [59.6, 70], [54.4, 70]], { r: .8 }).p('wool', [[54, 57.6], [60, 57.6], [60, 60.4], [54, 60.4]], { r: .3, b: .6 }); fist(b, 51.6, 66.6, 'bone', { b: .7 });
  return hood(b, 'wool', { face: 'bone', fb: 0, b: .7 }).done(); });
person('wildman', 'wild', 'Wildman', 'Hair to the waist, a hide, a club. He was somebody once.', () => { const b = B('wild', 'ash');
  { const x = 73; b.p('wool', [[x - 2, 60], [x + 2, 60], [x + 6.4, 118], [x + 5, 132], [x - 5, 132], [x - 6.4, 118]], { r: 2, b: .9 }); for (const [dx, y] of [[-6.4, 112], [6.4, 116], [-6, 124], [6, 126]]) b.p('bone', oct(x + dx, y, 1.5), { b: 1 }); }
  b.pm('skin', [[41, 94], [47.6, 94], [47.4, 128], [48.4, 134], [39, 134], [41.4, 128]], { r: 1, b: -.7 });
  b.p('fur', [[35.5, 35], [64.5, 35], [63, 60], [65.6, 92], [61, 99], [56.6, 92], [52, 100], [47.4, 93], [43, 100], [38.6, 93], [34.4, 97], [37, 60]], { r: .6, b: .2 }).l([[44, 46], [43, 90]], .7).l([[56, 44], [57, 90]], .7);
  limb(b, 'skin', 'L', 'down', { a: 4.8, b: 4.2, c: 3.4, x: { b: -.4 } }); limb(b, 'skin', 'R', [[29.5, 55], [28, 68]], { a: 4.8, b: 4.2, c: 3.4, x: { b: -.6 } });
  headBare(b);
  b.p('fur', [[50, 10], [42.4, 13], [39, 21], [38, 34], [35, 46], [39.5, 50], [43, 44], [45.6, 30], [45, 20], [50, 17], [55, 20], [54.4, 30], [57, 44], [60.5, 50], [65, 46], [62, 34], [61, 21], [57.6, 13]], { r: 1.4, b: .5 });
  return b.p('fur', [[45.2, 27.6], [54.8, 27.6], [55.4, 37], [50, 49], [44.6, 37]], { r: 1, b: .1 }).done(); });
person('outlaw-chief', 'wild', 'Outlaw Chief', 'Hooded, hands on the belt, a long axe across the back. The wood answers to him.', () => { const b = B('wild', 'ash');
  b.sl('wool', [[72, 4], [30, 96]], 2.4); b.p('steel', [[73, 2], [80, -3], [88, 6], [88.6, 17], [82, 26], [73.6, 19], [69, 12]], { r: .6, b: .7 });
  cloak(b, 'moss', { w: 22, y: 110, x: { b: -.4 } }); legs(b, 'wool', 'leather', 88); torso(b, 'wool', { hem: 90 }); b.lm([[44.6, 64], [43, 89]]); belt(b, 'leather', 'gold');
  b.s('leather', 'M61 37L40 60', 1.8, { b: -.2 });
  limb(b, 'wool', 'L', 'hip', { hand: 'leather' }); limb(b, 'wool', 'R', 'hip', { hand: 'leather' });
  b.p('moss', [[34, 31.5], [40.5, 27], [59.5, 27], [66, 31.5], [68, 44], [63.5, 41.5], [59.5, 47.5], [54.5, 44], [50, 49.5], [45.5, 44], [40.5, 47.5], [36.5, 41.5], [32, 44]], { r: .5, b: .2 });
  return hood(b, 'moss', { face: 'skin', fb: -.6, b: .5 }).done(); });

// ---------- court and town
person('magistrate', 'town', 'Magistrate', 'A long robe with a pale collar, a chain of office, a staff, a sealed writ.', () => { const b = B('rune', 'ash');
  { const x = 27; staff(b, x, 24, 134, 'wool'); b.p('gold', oct(x, 20.6, 3.4), { b: .5 }); }
  shoes(b, 'leather'); robe(b, 'cloth', { hw: 17 }); b.p('src', [[46, 44], [54, 44], [55.6, 130], [44.4, 130]], { r: .4, b: -.2 });
  limb(b, 'cloth', 'L', 'out', { a: 4.8, b: 4.4, c: 4, hand: 'skin' });
  limb(b, 'cloth', 'R', [[32.5, 56], [36, 64]], { a: 4.8, b: 4.4, c: 4, hand: 'skin' }); b.p('bone', [[60.6, 62], [65.4, 62], [65.4, 78], [60.6, 78]], { r: .8, b: 1.2 }).p('src', oct(63, 73, 1.8), { b: 1.4 });
  b.p('bone', [[33, 32], [41, 28.5], [59, 28.5], [67, 32], [68, 42], [50, 47], [32, 42]], { r: 2, b: 0 }); b.s('gold', 'M41 34Q50 52 59 34', 1.5, { b: .5 }).p('gold', oct(50, 44.6, 2.2), { b: .6 });
  headBare(b, { beard: 'ash' }); return b.p('cloth', [[42.6, 21], [42, 12], [50, 9.6], [58, 12], [57.4, 21]], { r: 1.6, b: .3 }).done(); });
person('bruiser', 'town', 'Moneylender’s Bruiser', 'No neck, arms folded, a cudgel at the belt. He is here about the money.', () => { const b = B('ash', 'ash');
  legs(b, 'wool', 'leather', 92); b.p('leather', [[33.5, 35], [66.5, 35], [64, 60], [65.6, 94], [34.4, 94], [36, 60]], { r: 1.8 }); b.lm([[44, 64], [43, 93]]); belt(b, 'leather', 'gold', 61);
  for (const [x, y] of [[40, 40], [60, 40], [39.6, 52], [60.4, 52]]) b.p('steel', oct(x, y, 1.2), { b: .8 });
  b.p('wool', [[66.6, 62], [70.6, 62], [72.6, 92], [71, 97], [66.2, 97], [64.6, 92]], { r: 1.4, b: .6 });
  limb(b, 'skin', 'R', [[36.5, 56], [57, 49]], { S: [34, 38.5], a: 5.2, b: 4.8, c: 4, hand: 'skin', x: { b: -.5 } }); limb(b, 'skin', 'L', [[36.5, 56], [57, 49]], { S: [34, 38.5], a: 5.2, b: 4.8, c: 4, hand: 'skin', x: { b: -.3 } });
  b.p('skin', [[45.4, 29], [54.6, 29], [56, 36], [44, 36]], { b: -.8 }); b.p('skin', [[44.6, 25], [45.2, 17.4], [50, 14.6], [54.8, 17.4], [55.4, 25]], { r: 2.2 }); return face(b, 25.4).done(); });
person('assassin', 'town', 'Assassin', 'Slight, masked to the eyes, a knife in each hand held low.', () => { const b = B('ash', 'ash');
  b.p('cloth', [[36, 33], [48, 32], [46, 60], [42, 96], [28, 100], [27, 60]], { r: 1.6, b: -.3 });
  legs(b, 'cloth', 'leather', 84); b.p('cloth', [[38.5, 35], [61.5, 35], [60, 60], [61.6, 86], [38.4, 86], [40, 60]], { r: 1.2 }); b.s('leather', 'M40 37L60 59M60 37L40 59', 1.6, { b: -.1 }); belt(b, 'leather', 'steel');
  limb(b, 'cloth', 'L', [[32.5, 55], [30, 70]], { a: 4, b: 3.4, c: 2.8, hand: 'leather' }); { const h = handOf('L', [[32.5, 55], [30, 70]]); dagger(b, h[0], h[1] + 1.4, 18); }
  limb(b, 'cloth', 'R', [[32.5, 55], [30, 70]], { a: 4, b: 3.4, c: 2.8, hand: 'leather' }); { const h = handOf('R', [[32.5, 55], [30, 70]]); dagger(b, h[0], h[1] + 1.4, 18); }
  hood(b, 'cloth', { b: .3 }); return b.p('skin', [[45.4, 24.4], [54.6, 24.4], [54.6, 27.6], [45.4, 27.6]], { r: .6, b: 1.2 }).pm('void', [[46.4, 25.2], [48.6, 25.2], [48.6, 26.8], [46.4, 26.8]], { r: 0 }).done(); });
person('duelist', 'town', 'Duelist', 'A half-cape, a feathered cap, a long thin blade and a hand on the hip.', () => { const b = B('blood', 'ash');
  b.p('src', [[52, 32], [66, 34], [72, 60], [74, 92], [60, 96], [56, 60]], { r: 1.6, b: 0 });
  legs(b, 'cloth', 'leather', 84); b.p('wool', [[38.5, 35], [61.5, 35], [60, 60], [62, 86], [38, 86], [40, 60]], { r: 1.2 }); for (let y = 40; y < 58; y += 5) b.p('gold', oct(50, y, .9), { b: .6 }); belt(b, 'leather', 'gold');
  { const h = handOf('L', [[31, 55], [28.5, 66]]), x = h[0], y = h[1]; b.p('steel', [[x - .9, y + 4], [x + .9, y + 4], [x + .5, y + 62], [x, y + 66], [x - .5, y + 62]], { r: 0, b: .9 }).s('gold', E(x, y + 1.4, 4.4, 3.4), 1.3, { b: .5 }).p('gold', oct(x, y - 5.6, 1.6)); }
  limb(b, 'wool', 'L', [[31, 55], [28.5, 66]], { a: 4, b: 3.4, c: 2.8, hand: 'leather' }); limb(b, 'wool', 'R', 'hip', { a: 4, b: 3.4, c: 2.8, hand: 'leather' });
  headBare(b, { beard: 'cloth', beardY: 36 }); capFlat(b, 'cloth'); return b.s('bone', 'M57 15Q64 8 67 0', 1.5, { b: .8 }).done(); });
person('slaver', 'town', 'Slaver', 'A coiled whip in one hand, irons hanging from the other.', () => { const b = B('ember', 'ash');
  legs(b, 'wool', 'leather', 90); torso(b, 'leather', { hem: 92 }); b.p('skin', [[45, 36], [55, 36], [53, 58], [47, 58]], { r: 1, b: -.8 }); belt(b, 'leather', 'gold');
  limb(b, 'skin', 'L', [[31, 55], [28.6, 68]], { x: { b: -.4 } }); { const h = handOf('L', [[31, 55], [28.6, 68]]); b.s('leather', E(h[0], h[1] + 8, 6.6, 7.6), 1.6, { b: .7 }).s('leather', E(h[0], h[1] + 8, 3.6, 4.6), 1.3, { b: .3 }).s('leather', `M${h[0] + 5} ${h[1] + 13}q5 8 1 20`, 1.2, { b: .5 }); }
  limb(b, 'skin', 'R', [[31, 55], [29.4, 68]], { x: { b: -.6 } }); { const h = handOf('R', [[31, 55], [29.4, 68]]); chain(b, [[h[0], h[1] + 3], [h[0], h[1] + 20]]); b.s('steel', E(h[0] - 4.4, h[1] + 25, 3.8, 4.4), 1.6, { b: .7 }).s('steel', E(h[0] + 4.4, h[1] + 25, 3.8, 4.4), 1.6, { b: .5 }); }
  headBare(b, { beard: 'wool', beardY: 40 }); return b.p('linen', [[43.6, 20], [44.6, 13], [50, 10.6], [55.4, 13], [56.4, 20], [50, 18]], { r: 1.6, b: .2 }).done(); });
person('castellan', 'town', 'Castellan', 'A long coat with a fur collar, a circlet, one hand on a sword that is mostly for show.', () => { const b = B('rune', 'ash');
  shoes(b, 'leather'); robe(b, 'cloth', { hw: 16, hy: 128 }); b.p('src', [[46, 44], [54, 44], [56.6, 127], [43.4, 127]], { r: .4, b: -.3 }); belt(b, 'leather', 'gold');
  { const x = 36.6; swordDown(b, x, 66, 56, { guard: 'gold' }); }
  limb(b, 'cloth', 'L', [[31, 54], [35.4, 60]], { a: 4.8, b: 4.4, c: 3.8, hand: 'skin' }); limb(b, 'cloth', 'R', 'hip', { a: 4.8, b: 4.4, c: 3.8, hand: 'skin' });
  b.p('fur', [[33, 32], [41, 28.5], [59, 28.5], [67, 32], [66, 46], [56, 50], [50, 44], [44, 50], [34, 46]], { r: 2, b: .5 }); b.s('gold', 'M42 36Q50 50 58 36', 1.4, { b: .5 });
  headBare(b, { beard: 'ash', hair: 'ash' }); return b.p('gold', [[44, 17.6], [56, 17.6], [56, 19.8], [44, 19.8]], { r: .2, b: .7 }).p('gold', oct(50, 16.6, 1.5), { b: .8 }).done(); });

// ---------- those who might follow you
person('hound-keeper', 'followers', 'Hound-keeper', 'Thick gloves, a horn at the belt, a leash and an empty collar.', () => { const b = B('wild', 'ash');
  legs(b, 'wool', 'leather', 90); torso(b, 'wool', { hem: 92 }); b.lm([[44.6, 64], [43, 91]]); belt(b);
  b.p('bone', [[55, 64], [63, 62.6], [66.6, 67], [63, 75], [57.6, 78.6], [57.6, 73], [59.6, 69]], { r: 1.2, b: .6 });
  limb(b, 'wool', 'L', [[31, 55], [28, 67]], { hand: 'leather', hx: { b: .5 } }); { const h = handOf('L', [[31, 55], [28, 67]]); chain(b, [[h[0], h[1] + 3], [h[0], h[1] + 30]]); b.s('leather', E(h[0], h[1] + 38, 5.6, 6.6), 2.4, { b: .6 }).p('gold', oct(h[0], h[1] + 44.6, 1.5), { b: .8 }); }
  limb(b, 'wool', 'R', 'hip', { hand: 'leather', hx: { b: .5 } });
  mantle(b, 'moss', { y: 42 }); headBare(b, { beard: 'wool' }); return capFlat(b, 'moss').done(); });
person('squire', 'followers', 'Squire', 'A boy carrying a shield nearly his own size and a sword that is not his.', () => { const b = B('rune', 'ash');
  { const x = 30; b.p('steel', [[x - 2, 26], [x + 2, 26], [x + 2, 96], [x, 102], [x - 2, 96]], { r: .2, b: .5 }).p('gold', [[x - 7, 22.6], [x + 7, 22.6], [x + 7, 25.6], [x - 7, 25.6]], { r: .3 }).p('leather', [[x - 1.1, 13], [x + 1.1, 13], [x + 1.1, 23], [x - 1.1, 23]]).p('gold', oct(x, 11.6, 2)); }
  legs(b, 'wool', 'leather', 90); torso(b, 'wool', { hem: 92 }); belt(b);
  limb(b, 'wool', 'L', [[31.5, 54], [30.4, 60]], { hand: 'skin' });
  limb(b, 'wool', 'R', [[32, 55], [33, 62]], { hand: null }); heater(b, 66, 70, 15, 40, { sign: 'cross' });
  return headBare(b, { hair: 'wool' }).done(); }, { max: .9 });
person('hired-blade', 'followers', 'Hired Blade', 'Riveted coat, a heavy chopping sword resting on its point, a buckler at the belt.', () => { const b = B('ash', 'ash');
  legs(b, 'wool', 'leather', 90); torso(b, 'leather', { hem: 92 }); for (let y = 40; y < 90; y += 7) for (let x = 42; x <= 58; x += 5.4) if (y < 58 || y > 65) b.p('steel', oct(x, y, .8), { b: .9 }); belt(b, 'leather', 'steel');
  roundShield(b, 61, 70, 6.4, { m: 'steel' });
  { const h = handOf('L', [[31, 55], [28.6, 66]]), x = h[0], y = h[1]; b.p('steel', [[x - 2.2, y + 4], [x + 2.6, y + 4], [x + 4.6, y + 44], [x + 2, y + 58], [x - 2.2, y + 52]], { r: .5, b: .8 }).p('steel', [[x - 5.6, y + 1.8], [x + 5.6, y + 1.8], [x + 5.6, y + 4.2], [x - 5.6, y + 4.2]], { r: .3, b: .4 }).p('steel', oct(x, y - 6, 1.8)); }
  limb(b, 'wool', 'L', [[31, 55], [28.6, 66]], { hand: 'leather' }); limb(b, 'wool', 'R', 'hip', { hand: 'leather' });
  coif(b); face(b, 25.8); return nasal(b).done(); });
person('pilgrim', 'followers', 'Pilgrim', 'A wide hat with a shell on it, a staff with a gourd, a long road behind.', () => { const b = B('divine', 'ash');
  { const x = 27; staff(b, x, 14, 134); b.p('wool', oct(x, 12.6, 2.4), { b: .5 }).p('bone', [[x + 1.6, 26], [x + 6, 26], [x + 7.6, 31], [x + 6, 37], [x + 1.6, 37], [x + .6, 31]], { r: 1.6, b: 1 }).p('bone', [[x + 2.6, 22.6], [x + 5, 22.6], [x + 5, 26.4], [x + 2.6, 26.4]], { r: .4, b: 1 }); }
  cloak(b, 'wool', { w: 22, y: 116, x: { b: -.3 } }); shoes(b, 'leather'); robe(b, 'wool', { hw: 15, hy: 128 }); b.s('leather', 'M40 36L61 62', 1.8, { b: -.1 }); b.p('leather', [[57, 62], [67, 62], [67.6, 74], [56.4, 74]], { r: 1.6, b: .4 });
  limb(b, 'wool', 'L', 'out'); limb(b, 'wool', 'R', 'down');
  mantle(b, 'wool', { y: 42 }); headBare(b, { beard: 'bone', beardY: 41 }); hatBrim(b, 'wool', { w: 19, top: 10 }); return b.p('bone', [[48.6, 13.4], [51.4, 13.4], [52.6, 17], [50, 19], [47.4, 17]], { r: .4, b: 1.4 }).done(); });
person('hedge-priest', 'followers', 'Hedge-priest', 'A tonsure, a patched habit, a bell, and a hand raised over you whether you asked or not.', () => { const b = B('bog', 'ash');
  b.pm('skin', [[43.4, 128], [48.5, 128], [48.6, 134], [40.8, 134]], { r: .8, b: -.4 }); rags(b, 'wool', { hy: 124 }); b.s('bone', 'M38.6 62L61.4 62', 1.5).s('bone', 'M55 62L55.6 84', 1.2);
  b.s('wool', 'M44 37Q50 50 56 37', 1, { b: .2 }).s('gold', E(50, 48.6, 2.6, 2.6), 1.3, { b: .6 });
  limb(b, 'wool', 'L', 'up', { hand: 'skin' }); { const h = handOf('L', 'up'); b.p('skin', [[h[0] - 2.2, h[1] - 7], [h[0] - .6, h[1] - 7.6], [h[0] - .2, h[1] - 1], [h[0] - 2.4, h[1] - 1]], { r: .5 }).p('skin', [[h[0] + .2, h[1] - 7.6], [h[0] + 1.8, h[1] - 7], [h[0] + 2, h[1] - 1], [h[0] + .2, h[1] - 1]], { r: .5 }); }
  limb(b, 'wool', 'R', [[31.5, 56], [29, 68]], { hand: 'skin' }); { const h = handOf('R', [[31.5, 56], [29, 68]]); b.p('wool', [[h[0] - 1, h[1] + 2], [h[0] + 1, h[1] + 2], [h[0] + 1, h[1] + 6], [h[0] - 1, h[1] + 6]]).p('gold', [[h[0] - 2.6, h[1] + 6], [h[0] + 2.6, h[1] + 6], [h[0] + 5.6, h[1] + 16], [h[0] - 5.6, h[1] + 16]], { r: .8, b: .8 }).p('gold', oct(h[0], h[1] + 17.6, 1.4)); }
  headBare(b, { beard: 'wool' }); return b.p('wool', [[43.8, 22], [44.2, 18.6], [46.6, 20], [53.4, 20], [55.8, 18.6], [56.2, 22]], { r: .6, b: .3 }).done(); });
person('torchbearer', 'followers', 'Torchbearer', 'A torch held up, spare brands on the back. Paid to go first.', () => { const b = B('ember', 'ash');
  for (const [x, t] of [[61, 14], [65, 10], [69, 15]]) b.sl('wool', [[x - 2, 50], [x, t]], 2, { b: .2 }).p('leather', oct(x, t, 2.2), { b: .3 });
  legs(b, 'wool', 'leather', 90); torso(b, 'wool', { hem: 92 }); b.lm([[44.6, 64], [43, 91]]); belt(b); b.s('leather', 'M60 36L40 60', 1.8, { b: -.1 });
  { const h = handOf('L', 'up'); torch(b, h[0], h[1], 14); } limb(b, 'wool', 'L', 'up', { hand: 'leather' });
  limb(b, 'wool', 'R', 'hip', { hand: 'leather' });
  headBare(b); return skullcap(b, 'leather').done(); });
person('camp-follower', 'followers', 'Camp Follower', 'A head-cloth, a pack higher than her head, a pot on a cord. She has outlived three armies.', () => { const b = B('bog', 'ash');
  b.p('wool', [[35, 4], [65, 4], [68, 20], [67, 58], [33, 58], [32, 20]], { r: 3, b: .3 }).l([[34, 16], [66, 16]], .8).l([[33.6, 40], [66.4, 40]], .8); b.p('linen', [[36, 0], [64, 0], [65, 6], [35, 6]], { r: 2, b: .2 });
  { const x = 27; staff(b, x, 30, 134); }
  shoes(b, 'leather'); gown(b, 'wool', { t: 34, sw: 13, ww: 11, hy: 131, hw: 19 }); b.l([[50, 64], [50, 130]]).lm([[43.6, 66], [39, 129]]); b.p('linen', [[41, 62], [59, 62], [61, 112], [39, 112]], { r: 1, b: -.6 }); belt(b, 'leather', null);
  b.s('leather', 'M39 37L43 60', 1.6, { b: -.1 }).s('leather', 'M61 37L57 60', 1.6, { b: -.1 });
  limb(b, 'wool', 'L', 'out', { a: 4, b: 3.6, c: 3, hand: 'skin' });
  limb(b, 'wool', 'R', [[32, 56], [30.6, 68]], { a: 4, b: 3.6, c: 3, hand: 'skin' }); { const h = handOf('R', [[32, 56], [30.6, 68]]); b.sl('bone', [[h[0], h[1] + 2], [h[0], h[1] + 9]], .8).p('steel', [[h[0] - 6, h[1] + 9], [h[0] + 6, h[1] + 9], [h[0] + 4.6, h[1] + 19], [h[0] - 4.6, h[1] + 19]], { r: 1.6, b: .7 }).s('steel', `M${h[0] - 6} ${h[1] + 10}Q${h[0]} ${h[1] + 2} ${h[0] + 6} ${h[1] + 10}`, .9, { b: .5 }); }
  wimple(b, 'linen'); return face(b, 25.6).done(); });

// ---------- others the road will need
person('witchfinder', 'faiths', 'Witchfinder', 'A tall hat, a long coat, a torch in one hand and a coil of rope in the other.', () => { const b = B('blood', 'ash');
  shoes(b, 'leather'); robe(b, 'cloth', { hw: 16 }); b.lm([[46, 38], [44.6, 130]]); belt(b, 'leather', 'steel');
  { const h = handOf('L', 'up'); torch(b, h[0], h[1], 14); } limb(b, 'cloth', 'L', 'up', { hand: 'leather' });
  limb(b, 'cloth', 'R', [[31.5, 56], [29.6, 67]], { hand: 'leather' }); { const h = handOf('R', [[31.5, 56], [29.6, 67]]); b.s('bone', E(h[0], h[1] + 8, 6.4, 7.4), 1.5, { b: .5 }).s('bone', E(h[0] + .6, h[1] + 8.6, 4, 5), 1.3, { b: .2 }).s('bone', `M${h[0] - 3} ${h[1] + 14}l-1 12`, 1.3, { b: .3 }); }
  mantle(b, 'cloth', { y: 44 }); headBare(b, { beard: 'cloth', beardY: 37 }); return capotain(b, 'cloth', { band: 'steel' }).done(); });
person('gaoler', 'town', 'Gaoler', 'A ring of keys, a lantern, a heavy coat. He has heard it all before.', () => { const b = B('divine', 'ash');
  legs(b, 'wool', 'leather', 98); b.p('leather', [[35, 35], [65, 35], [63, 60], [66, 104], [34, 104], [37, 60]], { r: 1.6 }); b.l([[50, 40], [50, 103]]); belt(b, 'leather', 'steel', 61);
  limb(b, 'leather', 'L', [[31, 55], [28.6, 66]], { hand: 'skin' }); { const h = handOf('L', [[31, 55], [28.6, 66]]); lantern(b, h[0], h[1] + 1); }
  limb(b, 'leather', 'R', [[31, 55], [29.6, 66]], { hand: 'skin' }); { const h = handOf('R', [[31, 55], [29.6, 66]]); b.s('steel', E(h[0], h[1] + 8, 5, 5), 1.4, { b: .6 }); for (const d of [-3.4, 0, 3.4]) b.sl('gold', [[h[0] + d, h[1] + 13], [h[0] + d * 1.5, h[1] + 25]], 1.3, { b: .6 }).p('gold', [[h[0] + d * 1.5, h[1] + 22], [h[0] + d * 1.5 + 2.6, h[1] + 22], [h[0] + d * 1.5 + 2.6, h[1] + 25.6], [h[0] + d * 1.5, h[1] + 25.6]], { r: 0, b: .6 }); }
  headBare(b, { beard: 'wool', beardY: 40 }); return skullcap(b, 'leather').done(); });
person('ferryman', 'wild', 'Ferryman', 'A hood, a long pole, a lantern. He does not make change.', () => { const b = B('frost', 'ash');
  b.sl('wool', [[26.6, 0], [26.6, 134]], 2.4);
  rags(b, 'cloth', { hy: 124, hw: 17 }); b.s('bone', 'M38.6 62L61.4 62', 1.4);
  limb(b, 'cloth', 'L', 'out', { a: 4.8, b: 4.2, c: 3.6, hand: 'bone' });
  limb(b, 'cloth', 'R', [[31.5, 56], [29.6, 67]], { a: 4.8, b: 4.2, c: 3.6, hand: 'bone' }); { const h = handOf('R', [[31.5, 56], [29.6, 67]]); lantern(b, h[0], h[1] + 1); }
  mantle(b, 'cloth', { y: 44 }); return hood(b, 'cloth', { b: .3 }).done(); });
person('abbess', 'faiths', 'Abbess', 'A white head-cloth, a crook, the keys of the house at her belt.', () => { const b = B('pact', 'ash');
  { const x = 27; staff(b, x, 20, 134, 'wool'); b.s('gold', `M${x} 21C${x} 6 ${x + 13} 6 ${x + 12} 18C${x + 11.6} 23 ${x + 6} 23 ${x + 6.4} 18`, 2, { b: .6 }); }
  shoes(b, 'leather'); robe(b, 'cloth', { hw: 17 }); b.s('bone', 'M38.6 62L61.4 62', 1.4); for (const d of [0, 3]) b.sl('gold', [[57 + d, 63], [57.6 + d * 1.3, 76]], 1.2, { b: .6 });
  limb(b, 'cloth', 'L', 'out', { a: 4.8, b: 4.4, c: 4, hand: 'skin' }); limb(b, 'cloth', 'R', [[33.5, 57], [44, 62]], { a: 4.8, b: 4.4, c: 4, hand: 'skin' });
  b.p('cloth', [[50, 9], [41, 12.6], [37.6, 22], [36, 40], [33, 58], [38, 56], [42, 44], [50, 46], [58, 44], [62, 56], [67, 58], [64, 40], [62.4, 22], [59, 12.6]], { r: 2, b: .2 });
  wimple(b, 'linen'); return face(b, 25.6).done(); });
person('herbwife', 'wild', 'Herbwife', 'A basket on one arm, a sickle in the other hand. Half of what she sells will help.', () => { const b = B('wild', 'ash');
  shoes(b, 'leather'); gown(b, 'wool', { t: 34, sw: 13, ww: 11, hy: 131, hw: 18 }); b.l([[50, 64], [50, 130]]).lm([[43.6, 66], [39.6, 129]]); b.p('linen', [[42, 62], [58, 62], [59.6, 108], [40.4, 108]], { r: 1, b: -.6 }); belt(b, 'leather', null);
  limb(b, 'wool', 'L', [[31.5, 55], [29, 66]], { a: 4, b: 3.6, c: 3, hand: 'skin' }); { const h = handOf('L', [[31.5, 55], [29, 66]]); b.sl('wool', [[h[0], h[1] - 2], [h[0], h[1] + 7]], 1.8).s('steel', `M${h[0]} ${h[1] + 7}C${h[0] - 12} ${h[1] + 9} ${h[0] - 13} ${h[1] + 24} ${h[0] - 3} ${h[1] + 27}`, 1.7, { b: .8 }); }
  limb(b, 'wool', 'R', [[32.5, 56], [36, 64]], { a: 4, b: 3.6, c: 3, hand: 'skin' }); b.s('wool', 'M57 66Q65 52 73 66', 1.4, { b: .4 }).p('wool', [[55.6, 66], [74.4, 66], [72, 80], [58, 80]], { r: 1.6, b: .6 }).l([[57, 71], [73, 71]], .7).l([[58, 76], [72, 76]], .7); for (const [x, y] of [[60, 63.6], [65, 62], [70, 63.6]]) b.p('moss', oct(x, y, 2.2), { b: .8 });
  b.p('wool', [[50, 28], [41, 31], [35.6, 38], [34, 50], [50, 54], [66, 50], [64.4, 38], [59, 31]], { r: 2, b: .2 });
  wimple(b, 'linen'); return face(b, 25.6).done(); });
person('smith', 'town', 'Smith', 'A leather apron, bare arms, a hammer. The only honest prices on the road.', () => { const b = B('ember', 'ash');
  legs(b, 'wool', 'leather', 94); torso(b, 'wool', { hem: 92 }); b.p('leather', [[41, 40], [59, 40], [62, 104], [38, 104]], { r: 1, b: -.1 }).s('leather', 'M42 40L46 34M58 40L54 34', 1.4); belt(b, 'leather', null);
  limb(b, 'skin', 'L', [[31, 55], [28.6, 67]], { a: 4.8, b: 4.2, c: 3.4, x: { b: -.4 } }); { const h = handOf('L', [[31, 55], [28.6, 67]]); b.sl('wool', [[h[0], h[1] - 3], [h[0], h[1] + 22]], 2).p('steel', [[h[0] - 6.6, h[1] + 20], [h[0] + 6.6, h[1] + 20], [h[0] + 6.6, h[1] + 29], [h[0] - 6.6, h[1] + 29]], { r: .8, b: .8 }); }
  limb(b, 'skin', 'R', 'hip', { a: 4.8, b: 4.2, c: 3.4, x: { b: -.6 } });
  return headBare(b, { beard: 'wool', beardY: 40, hair: 'wool' }).done(); });
person('reaver-chief', 'road', 'Reaver Chief', 'A nasal helm, a fur over the shoulders, a round shield and a bearded axe.', () => { const b = B('blood', 'ash');
  legs(b, 'wool', 'leather', 90); torso(b, 'steel', { hem: 64, x: { b: -.4 } }); mailSkirt(b, 'steel', 60, 88); belt(b, 'leather', 'gold');
  { const h = handOf('L', 'up'), x = h[0]; shaft(b, x, h[1] - 22, h[1] + 30, 'wool', 2.2); axe(b, x, h[1] - 22, -1, { s: .8 }); } limb(b, 'wool', 'L', 'up', { hand: 'leather' });
  limb(b, 'wool', 'R', [[32, 55], [33, 62]], { hand: null }); roundShield(b, 68, 66, 14, { m: 'src' });
  b.p('fur', [[32, 32], [41, 27.5], [59, 27.5], [68, 32], [69, 44], [61, 49], [50, 45], [39, 49], [31, 44]], { r: 2, b: .5 });
  coif(b); face(b, 25.8); b.p('fur', [[45.2, 28], [54.8, 28], [54.4, 36], [50, 42], [45.6, 36]], { r: 1, b: -.2 }); return nasal(b).done(); });
person('plague-doctor', 'faiths', 'Plague Doctor', 'A waxed coat, a wide hat, a beaked mask with glass eyes, and a rod to keep you at arm’s length.', () => { const b = B('bog', 'ash');
  { const x = 27; staff(b, x, 36, 134, 'wool'); }
  shoes(b, 'leather'); robe(b, 'leather', { hw: 16 }); b.lm([[46, 46], [44.6, 130]]); belt(b, 'leather', 'steel');
  limb(b, 'leather', 'L', 'out', { hand: 'leather' }); limb(b, 'leather', 'R', 'belly', { hand: 'leather' });
  mantle(b, 'leather', { y: 45 }); hood(b, 'leather', { b: .3 });
  b.p('bone', [[44.8, 21.6], [55.2, 21.6], [54, 31], [50, 46], [46, 31]], { r: 1.2, b: .7 }).l([[50, 30], [50, 44]], .7).pm('void', oct(47, 24.6, 2.1));
  return hatBrim(b, 'leather', { w: 19, top: 9 }).done(); });
