// Draft sheets, one per ?s= value. Round one: frames, anatomy, stage, duel, ledger, road (?f=A…E picks the card frame).
// Round two, after the Fate frame and the Stage layout were chosen: fate, words, fight, street, pmap.
// Each is drawn at a fixed size and exported as a picture into out/.
const Q = new URLSearchParams(location.search), SHEET = Q.get('s') || 'frames', FR = Q.get('f') || 'B';
const FRAMES = [
  ['A', 'Plate', 'The familiar grammar of the genre: a name plate, a picture window, a box of words.', 'bronze lozenge, top left', 'the shape of the picture window, and its colour', 'the line under the name'],
  ['B', 'Fate', 'The picture is the card. It fades into the dark where the words begin.', 'a coin, top left', 'the sign top right, and the picture’s colour', 'the inner rule of the border'],
  ['C', 'Seal', 'A writ with a seal on it. The picture is a medallion.', 'a stamp in the type’s colour, top left', 'the stamp’s colour and the word beside it', 'the ring around the seal'],
  ['D', 'Ledger', 'Words first. Larger text, a strip of picture, nothing ornamental.', 'a large numeral in the corner', 'the coloured spine down the left edge', 'the bar along the bottom'],
  ['E', 'Arch', 'The outline of the card is its type: pointed for attacks, round for guards, an ogee for curses.', 'bronze lozenge on the name band', 'the silhouette of the whole card', 'the line under the name'],
];
const SAMPLE = ['strike', 'hold', 'feint', 'eye', 'hound', 'heldblow', 'wound'];
const SH = {
  frames: () => `<section class="sheet" style="width:1676px"><header><h1>GRAVITAS</h1><span class="sub">Card frames · five directions · the same seven cards in each</span></header>
    ${FRAMES.map(([f, name, line, cost, type, rar]) => `<div class="frow"><div class="fhead"><span class="let">${f}</span><h2>${name}</h2><p>${line}</p>
      <div class="enc"><span><b>Cost</b>${cost}</span><span><b>Type</b>${type}</span><span><b>Rarity</b>${rar}</span></div></div>
      <div class="cards">${SAMPLE.map(id => card(id, f)).join('')}</div></div>`).join('')}</section>`,
};

// ---- shared pieces ----
const KW = { Guard: 'Stops that much of the enemy’s blow this round. Gone when the round ends.', Unplayed: 'Happens if the card is still in your hand when the round ends.',
  Held: 'If it is in your hand when the round ends, it stays there, and you draw one card fewer.', Foul: 'A dishonourable card. Playing one breaks every Oath in your deck for good.',
  Wound: 'A dead card. One joins your deck when you lose 7 Body or more in a round.', Hex: 'At the end of every round the enemy loses Body equal to its Hex. Guard does not stop it.' };
const note = k => `<div class="note"><b>${k}</b>${KW[k]}</div>`;
const bar = (cur, max, o) => `<div class="bar ${o && o.me ? 'me' : ''}"><i style="width:${100 * cur / max}%"></i>${o && o.lose ? `<u style="left:${100 * (cur - o.lose) / max}%;width:${100 * o.lose / max}%"></u>` : ''}</div>`;
const gems = (n, max) => `<div class="egems">${Array.from({ length: max }, (_, i) => `<i class="egem ${i < n ? '' : 'spent'}"></i>`).join('')}</div>`;
const pips = (n, max) => `<span class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? '' : 'o'}"></i>`).join('')}</span>`;
const shield = (n, st) => `<div class="shield" style="${st || ''}"><svg viewBox="0 0 24 27"><path d="M12 1.500 2.500 5.500v7.200c0 5.600 4 9.900 9.500 12.800 5.500-2.900 9.500-7.200 9.500-12.800V5.500z"/></svg><b>${n}</b></div>`;
const skulls = n => `<span class="skulls">${[0, 1, 2].map(i => ic('skull', i < n ? '' : 'o')).join('')}</span>`;
const back = st => `<div class="cback" style="${st || ''}"><span><b>G</b></span></div>`;
function fan(ids, o) { const n = ids.length; return ids.map((id, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, st = (o.states || {})[i] || '', x = o.x + u * (n - 1) / 2 * o.step - 108 + (o.part && o.raise != null ? Math.sign(i - o.raise) * o.part : 0);
  if (i === o.raise) return card(id, o.f, { cls: st, style: `left:${x}px;top:${o.y - o.up}px;transform:scale(${o.scale || 1.25});z-index:${o.flat ? i + 1 : 20}` });
  return card(id, o.f, { cls: st, style: `left:${x}px;top:${o.y + u * u * (o.lift || 0)}px;transform:scale(${o.s || 1}) rotate(${u * (o.rot || 0)}deg);z-index:${i + 1}` }); }).join(''); }
const HAND = ['strike', 'guard', 'breath', 'hold', 'heldblow', 'lowblow'], HSTATE = { 0: 'playable', 1: 'playable', 2: 'playable', 3: 'costly', 4: 'costly', 5: 'playable' };
const axe = (f, st) => card('hew', f, { cls: 'foe', style: st, card: { name: 'The Axe Falls', tier: null, cost: 20, text: 'Attack [20].<br><i>All of it, on you.</i>' } });

// ---- sheet 2: reading a card ----
const ANCH = { A: { cost: [27, 28], type: [198, 170], art: [50, 120], name: [150, 27], traits: [80, 238], text: [150, 264], rar: [196, 42] }, B: { cost: [29, 29], type: [190, 27], art: [50, 110], name: [150, 190], traits: [86, 226], text: [150, 254], rar: [210, 150] },
  C: { cost: [31, 33], type: [85, 43], art: [70, 132], name: [140, 22], traits: [86, 232], text: [150, 258], rar: [176, 132] }, D: { cost: [28, 22], type: [3, 220], art: [60, 98], name: [130, 17], traits: [40, 168], text: [150, 200], rar: [160, 302] },
  E: { cost: [25, 196], type: [176, 44], art: [50, 120], name: [140, 196], traits: [86, 238], text: [150, 266], rar: [196, 212] } };
const TYPEHOW = { A: 'The shape of the picture window and its colour.', B: 'A sign in the corner, in the type’s colour.', C: 'The stamp’s colour, and the word beside the name.', D: 'The spine down the left edge.', E: 'The outline of the whole card.' };
const PARTS = { cost: ['Cost', 'Effort to play it. Top left on every card, so it still shows when the hand overlaps.'], type: ['Type', ''], art: ['Picture', 'One piece of art for each card, in a window of fixed proportions.'], name: ['Name', 'Short. The longest names drop one size.'],
  traits: ['Traits', 'Keywords about the card itself get a line of their own.'], text: ['Rules text', 'Keywords in bold. A number turns green when something you carry has raised it.'], rar: ['Rarity', 'Grey, green, blue. Carried by one part of the frame and nothing else.'] };
const STATES = [['guard', { cls: 'playable' }, 'Can be played', 'A bronze glow. No glow: not now.'], ['hew', { cls: 'costly' }, 'Not enough Effort', 'Dimmed, and its cost turns red.'], ['strike', { text: 'Deal {10}.' }, 'A number raised', 'Green: Might and a good sword add 2.'],
  ['heldblow', { cls: 'playable', tag: 'Held · 2 rounds', text: 'Deal {28}. Each round it is held, it deals [5] more.' }, 'Held from last round', 'Tagged, and grown to what it now deals.'], ['wound', {}, 'A burden', 'No cost and an ash frame. It only takes up room.'], ['broken', {}, 'An Oath, broken', 'What an Oath becomes after a Foul card.']];
SH.anatomy = () => { const A = ANCH[FR], sides = { l: [], r: [] }; for (const k in A) sides[A[k][0] < 108 ? 'l' : 'r'].push(k);
  let labs = '', lines = ''; for (const sd of ['l', 'r']) { const ks = sides[sd].sort((a, b) => A[a][1] - A[b][1]); ks.forEach((k, i) => { const y = 24 + i * (510 / ks.length), ax = 226 + A[k][0] * 1.75, ay = 14 + A[k][1] * 1.75, lx = sd === 'l' ? 206 : 624;
    labs += `<div class="lab ${sd}" style="top:${y}px"><b>${PARTS[k][0]}</b><span>${k === 'type' ? TYPEHOW[FR] : PARTS[k][1]}</span></div>`;
    lines += `<path d="M${lx} ${y + 8}L${ax} ${ay}" stroke="#c9a467" stroke-width="1" fill="none" opacity=".75"/><circle cx="${ax}" cy="${ay}" r="3.5" fill="#14171c" stroke="#e6c887" stroke-width="1.5"/>`; }); }
  return `<section class="sheet" style="width:1676px"><header><h1>GRAVITAS</h1><span class="sub">Reading a card · frame ${FR}</span></header>
  <div class="an-top"><div class="anat"><div class="big">${card('heldblow', FR, { text: 'Deal {20}. Each round it is held, it deals [5] more.' })}</div><svg>${lines}</svg>${labs}</div>
  <div class="closer"><h2>Looking closer</h2><p>Hold the pointer on a card and it rises and straightens. Its keywords are explained beside it, in the same place every time, and nowhere else on the screen.</p>
    <div class="ex">${card('breath', FR, { cls: 'playable' })}<div class="notes">${note('Guard')}${note('Unplayed')}</div></div></div></div>
  <h2>What a card can look like in your hand</h2><div class="states">${STATES.map(([id, o, t, d]) => `<div class="state">${card(id, FR, o)}<div class="cap"><b>${t}</b><span>${d}</span></div></div>`).join('')}</div></section>`; };

// ---- table 1: the stage ----
SH.stage = () => `<section class="sheet bare"><div class="table stage">
  <img class="pix" src="${IMG}cairn.png" style="left:72px;top:-20px;width:1456px;height:600px" alt=""><div class="veil"></div>
  <div class="topbar"><span class="t-label">Round 3</span><span class="t-name">Cairn Hollow</span><span class="t-label">${ic('pile')} Deck 15</span></div>
  <img class="pix port" src="${IMG}sworn.png" style="left:150px;top:196px;width:192px;height:256px" alt="">
  <div style="left:126px;top:468px;width:240px"><div class="t-name">The Sworn</div>${bar(19, 24, { me: 1, lose: 12 })}<div class="barnum">${ic('body')} 19 / 24 <small>12 to lose</small></div></div>
  ${shield(8, 'left:356px;top:286px')}<div class="t-label" style="left:364px;top:364px">Guard</div>
  <div style="left:470px;top:250px"><div class="t-label" style="margin-bottom:8px">Played this round</div><div class="played"><span class="mini" style="--k:#7a9fd2">Guard</span><span class="mini" style="--k:#cf6257">Strike</span></div></div>
  <div class="intent" style="left:846px;top:92px;width:310px"><div class="t-label">The Headsman will</div><div class="iname">The Axe Falls</div><div class="ibig">${ic('fight')}<b>20</b><span>Attack</span></div><div class="itext">All of it, on you.</div>
    <div class="fore"><div><span class="t-label">Its blow</span><b class="bad">20</b></div><span class="op">−</span><div><span class="t-label">Your Guard</span><b class="steel">8</b></div><span class="op">=</span><div><span class="t-label">You take</span><b class="bad">12</b></div></div>
    <div class="warn">${ic('wound')}<span>7 or more: a <b class="kw">Wound</b> joins your deck</span></div></div>
  <img class="pix port" src="${IMG}headsman.png" style="left:1180px;top:44px;width:288px;height:384px" alt="">
  <div style="left:1180px;top:442px;width:288px"><div class="t-name">The Headsman</div>${bar(51, 77)}<div class="barnum">${ic('body')} 51 / 77</div><div class="chips"><span class="chip">${ic('hex')}<b>3</b> Hex</span></div></div>
  <div class="under"></div>
  <div style="left:62px;top:604px;width:150px;text-align:center"><div class="t-label">Effort</div><div class="lozenge" style="position:relative;margin:14px auto 8px"><b>1</b></div><div class="t-label">of 3</div></div>
  <div class="t-label" style="left:62px;top:842px;width:150px;text-align:center">${ic('pile')} Draw 7</div>
  ${fan(HAND, { f: FR, x: 800, y: 594, step: 150, rot: 9, lift: 26, states: HSTATE, raise: 2, up: 122 })}
  <div class="notes" style="left:872px;top:404px;display:grid;gap:8px">${note('Guard')}${note('Unplayed')}</div>
  <div style="left:1392px;top:626px;width:160px"><div class="btn">End the round</div><div class="btn quiet" style="margin-top:12px">New hand ${pips(2, 3)}</div><div class="t-label" style="margin-top:8px;text-align:center">1 Nerve</div></div>
  <div class="t-label" style="left:1392px;top:842px;width:160px;text-align:center">${ic('pile')} Discard 4</div>
</div></section>`;

// ---- table 2: the duel ----
SH.duel = () => `<section class="sheet bare"><div class="table duel">
  <img class="pix port" src="${IMG}headsman.png" style="left:70px;top:40px;width:192px;height:256px" alt="">
  <div style="left:292px;top:64px;width:320px"><div class="t-label">Round 3 · Cairn Hollow</div><div class="t-name" style="font-size:20px;margin-top:6px">The Headsman</div>${bar(51, 77)}<div class="barnum">${ic('body')} 51 / 77</div><div class="chips"><span class="chip">${ic('hex')}<b>3</b> Hex</span></div>
    <p style="font-style:italic;color:var(--muted);margin:14px 0 0">Heft, fall, wrench free, shove. Every fall is heavier.</p></div>
  <div class="t-label" style="left:692px;top:12px;width:216px;text-align:center">It plays this round</div>${axe(FR, 'left:692px;top:36px')}
  ${back('left:936px;top:88px;transform:scale(.72);transform-origin:0 0;opacity:.8')}<div class="t-label" style="left:936px;top:316px;width:156px;text-align:center">Next: not yet shown</div>
  <div class="line"><div class="sum"><div><b class="big-n bad">20</b><span class="t-label">Its blow</span></div><span class="op">−</span><div><b class="big-n steel">8</b><span class="t-label">Your Guard</span></div><span class="op">=</span><div class="res bad"><b class="big-n">12</b><span class="t-label" style="color:inherit">You take · a Wound</span></div></div>
    <div><div class="t-label" style="text-align:center;margin-bottom:8px">Played this round</div><div class="played"><span class="mini" style="--k:#7a9fd2">Guard</span><span class="mini" style="--k:#cf6257">Strike</span></div></div>
    <div class="sum"><div><b class="big-n gold">8</b><span class="t-label">Your blows</span></div><span class="op">+</span><div><b class="big-n violet">3</b><span class="t-label">Hex</span></div><span class="op">=</span><div class="res gold"><b class="big-n">11</b><span class="t-label" style="color:inherit">It takes</span></div></div></div>
  <img class="pix port" src="${IMG}sworn.png" style="left:70px;top:508px;width:192px;height:256px" alt="">
  <div style="left:60px;top:778px;width:212px"><div class="t-name">The Sworn</div>${bar(19, 24, { me: 1, lose: 12 })}<div class="barnum">${ic('body')} 19 / 24 <small>12 to lose</small></div></div>
  ${shield(8, 'left:280px;top:516px')}
  <div style="left:372px;top:496px;display:flex;align-items:center;gap:14px"><span class="t-label">Effort</span>${gems(1, 3)}<span class="t-label" style="color:var(--acc2)">1 of 3</span></div>
  ${fan(HAND.slice(0, 5), { f: FR, x: 904, y: 566, step: 212, states: HSTATE })}
  <div style="left:1456px;top:566px;width:124px"><div class="btn">End the round</div><div class="btn quiet" style="margin-top:12px">New hand<br>${pips(2, 3)}</div><div class="t-label" style="margin-top:26px">${ic('pile')} Draw 7</div><div class="t-label" style="margin-top:10px">${ic('pile')} Discard 4</div></div>
</div></section>`;

// ---- table 3: the ledger ----
SH.ledger = () => `<section class="sheet bare"><div class="table ledger">
  <div class="col" style="left:20px;width:300px"><h3>You</h3><img class="pix port" src="${IMG}sworn.png" style="width:192px;height:256px;margin:14px auto 12px" alt=""><div class="t-name" style="text-align:center">The Sworn</div>${bar(19, 24, { me: 1, lose: 12 })}<div class="barnum">${ic('body')} 19 / 24 <small>12 to lose</small></div>
    <h3>This round</h3><div class="row"><span>${ic('effort', 'k-effort')} Effort</span>${gems(1, 3)}</div><div class="row"><span>${ic('guard', 'k-guard')} Guard</span><b style="font:600 22px Cinzel,serif">8</b></div><div class="row"><span>${ic('nerve', 'k-nerve')} Nerve</span>${pips(2, 3)}</div>
    <h3>What you carry adds</h3><div class="row"><span>Attacks</span><b>+2</b></div><div class="row"><span>Guards</span><b>+1</b></div>
    <h3>Deck</h3><div class="row"><span>${ic('pile')} To draw</span><b>7</b></div><div class="row"><span>${ic('pile')} Discarded</span><b>4</b></div></div>
  <div style="left:340px;top:20px;width:920px;height:296px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);padding:20px;display:flex;gap:24px">
    <img class="pix port" src="${IMG}headsman.png" style="width:192px;height:256px" alt="">
    <div style="flex:1"><div class="t-label">Round 3 · Cairn Hollow</div><div class="t-name" style="font-size:20px;margin-top:6px">The Headsman</div>${bar(51, 77)}<div class="barnum">${ic('body')} 51 / 77</div><div class="chips"><span class="chip">${ic('hex')}<b>3</b> Hex</span></div>
      <p style="font-style:italic;color:var(--muted);margin:16px 0 0;font-size:15px">Heft, fall, wrench free, shove. Every fall is heavier.</p></div>
    <div class="intent" style="width:330px;align-self:flex-start"><div class="t-label">This round it will</div><div class="iname">The Axe Falls</div><div class="ibig">${ic('fight')}<b>20</b><span>Attack</span></div><div class="itext">All of it, on you.</div><div class="warn" style="color:var(--muted)">Then: Wrench It Free. No attack.</div></div></div>
  <div style="left:340px;top:330px;width:920px;height:70px;background:#14171c;box-shadow:inset 0 0 0 1px var(--line);display:flex;align-items:center;justify-content:space-around;padding:0 16px">
    <span class="t-label">If the round ends now</span><span class="chip">${ic('body', 'bad')} You take <b class="bad">12</b></span><span class="chip">${ic('wound')} A <b>Wound</b> joins your deck</span><span class="chip">${ic('fight')} It takes <b>8</b></span><span class="chip">${ic('hex')} Hex takes <b>3</b></span></div>
  ${fan(HAND.slice(0, 5), { f: FR, x: 800, y: 436, step: 181, s: .9, states: HSTATE, raise: 2, up: 20, scale: .9, flat: 1 })}
  <div style="left:340px;top:786px;width:920px;display:flex;gap:14px;justify-content:center;align-items:center"><div class="btn" style="width:240px">End the round</div><div class="btn quiet">New hand · 1 Nerve</div></div>
  <div class="col" style="left:1280px;width:300px"><h3>Looking at</h3><div class="t-name" style="margin-bottom:10px">Catch Your Breath</div><div style="display:grid;gap:8px">${note('Guard').replace('class="note"', 'class="note" style="width:auto"')}${note('Unplayed').replace('class="note"', 'class="note" style="width:auto"')}</div>
    <h3>This round</h3><div class="loglist"><span>You played <b>Guard</b>: 8 Guard.</span><span>You played <b>Strike</b>: 8 to the Headsman.</span></div>
    <h3>Last round</h3><div class="loglist"><span>Heft the Axe: you took 2.</span><span>Hex took 4 from the Headsman.</span></div></div>
</div></section>`;

// ---- the road: three ways on ----
const WAYS = [
  { ban: 'saltmere', kind: 'Market town', name: 'Coldbury', fl: 'Everything is for sale, and some of it is real.', foe: [FIG + 'toll-breaker.png', 'The Toll-Men', 'They take what the bridge is worth to you.', 2], may: [['shop', 'Trade'], ['card', 'A card'], ['rest', 'Rest']] },
  { ban: 'cairn', kind: 'Barrow', name: 'Cairn Hollow', fl: 'Somebody was buried with more than they needed.', foe: [null, 'Something waits', 'You cannot see what.', 3], may: [['armor', 'Gear'], ['coin', 'Coin'], ['skull', 'Something worse']], pick: 1 },
  { ban: 'thornford', kind: 'Crossing', name: 'Thornford', fl: 'Everyone passes through. Nobody stays who can help it.', foe: [FIG + 'deserter.png', 'A Starved Deserter', 'Hungrier than he is dangerous.', 1], may: [['companion', 'A follower'], ['rumor', 'Rumours']] },
];
SH.road = () => `<section class="sheet bare"><div class="table roadt">
  <div style="left:40px;top:38px"><div class="t-label">Turn 14 · four roads from where you began</div><div style="font:400 30px Cinzel,serif;letter-spacing:.12em;color:var(--acc2);margin-top:8px">THREE ROADS LEAD ON</div>
    <div style="color:var(--muted);margin-top:4px;font-size:17px">Each takes you to its place. What bars a road, you fight.</div></div>
  ${WAYS.map((w, i) => `<div class="way ${w.pick ? 'pick' : ''}" style="left:${40 + i * 408}px"><img class="pix ban" src="${IMG}${w.ban}.png" alt=""><div class="t-label kind">${w.kind}</div><h3>${w.name}</h3><div class="fl">${w.fl}</div>
    <div class="sec"><div class="t-label">On the road</div><div class="bars">${w.foe[0] ? `<img class="pix" src="${w.foe[0]}" style="width:96px;height:128px" alt="">` : '<div class="unk">?</div>'}<div><div class="t-name" style="font-size:14px">${w.foe[1]}</div><p>${w.foe[2]}</p><div class="t-label" style="margin-top:10px">Danger${skulls(w.foe[3])}</div></div></div></div>
    <div class="sec"><div class="t-label">It may hold</div><div class="chips" style="margin-top:10px">${w.may.map(([k, t]) => `<span class="chip">${ic(k, 'k-' + k)} ${t}</span>`).join('')}</div></div>
    <div class="btn ${w.pick ? '' : 'quiet'}" ${w.pick ? '' : 'style="font-size:13px;padding:15px 18px"'}>Take this road</div></div>`).join('')}
  <div class="side"><img class="pix port" src="${IMG}sworn.png" style="width:144px;height:192px;margin:4px auto 12px" alt=""><div class="t-name" style="text-align:center">The Sworn</div>${bar(19, 24, { me: 1 })}<div class="barnum">${ic('body')} 19 / 24</div>
    <h3>You carry</h3><div class="row"><span>${ic('coin', 'k-coin')} Coin</span><b>35</b></div><div class="row"><span>${ic('nerve', 'k-nerve')} Nerve</span>${pips(2, 3)}</div><div class="row"><span>${ic('card')} Fight deck</span><b>15 cards</b></div><div class="row"><span>${ic('wound', 'k-wound')} Wounds</span><b>1</b></div>
    <h3>With you</h3><div class="row"><span>The Hound</span></div><div class="row"><span>The Foundling</span></div>
    <h3>You want</h3><div class="row"><span>The Barrow-King’s Crown</span></div></div>
  <div class="trail"><span class="t-label">The road so far</span>${['Harrow', 'Orran', 'Saltmere'].map(n => `<span class="ln"></span><span class="st"><i></i>${n}</span>`).join('')}<span class="ln"></span><span class="st here"><i></i>Hangman’s Cross</span><span class="ln dash"></span><span class="st"><i></i>?</span></div>
</div></section>`;

// ================= round two: the chosen direction =================
const head = t => `<header><h1>GRAVITAS</h1><span class="sub">${t}</span></header>`;
const cap = (t, d) => `<div class="cap"><b>${t}</b><span>${d}</span></div>`;

// ---- the Fate frame: a neutral border, rarity as a gem and in the name ----
const SAMPLE2 = ['strike', 'hold', 'eye', 'hound', 'heldblow', 'kingsfall', 'wound'];
const MYTH = [['', 'Amethyst', 'Royal purple.'], ['my-wine', 'Bordeaux', 'Deep wine red.'], ['my-ember', 'Ember', 'Burnt orange.'], ['my-verd', 'Verdigris', 'Witch-fire green.'], ['my-pale', 'Bone', 'Pale, almost white.'], ['my-opal', 'Black opal', 'The only stone of several colours.']];
SH.fate = () => `<section class="sheet" style="width:1676px">${head('The Fate frame · the gem set into the border')}
  <div class="sec"><h2>The frame</h2><p>One bronze double rule on every card. The inner rule lifts into a point at the foot, and the gem sits in that notch. The name takes the rarity’s colour: grey for common, blue for uncommon, gold for rare. A burden has no gem.</p>
    <div class="cards">${SAMPLE2.map(id => card(id, 'F')).join('')}</div></div>
  <div class="sec"><h2>The setting, close</h2><p>The stone is cut in four facets and hangs into the channel between the two rules. A mythic has a larger stone, two studs, a third rule, and worked corners.</p>
    <div class="wrow"><div class="zoomed state" style="width:auto;margin-left:0;padding-left:0;border:0"><div style="height:441px">${card('hold', 'F')}</div>${cap('Uncommon', '')}</div>
      <div class="zoomed state" style="width:auto;border:0;padding-left:0"><div style="height:441px">${card('heldblow', 'F')}</div>${cap('Rare', '')}</div>
      <div class="zoomed state" style="width:auto;border:0;padding-left:0"><div style="height:441px">${card('lastoath', 'F')}</div>${cap('Mythic', 'At rest.')}</div>
      <div class="zoomed state" style="width:auto;border:0;padding-left:0"><div style="height:441px">${card('kingsfall', 'F', { cls: 'mythic-glow' })}</div>${cap('Mythic', 'Offered or drawn: it glows.')}</div></div></div>
  <div class="sec"><h2>Mythic, six colours</h2><p>The same two cards in each colour: an attack at rest (red picture) above, a guard with the glow (blue picture) below. The colour is one setting, so any of these can be swapped in later.</p>
    <div class="vgrid">${MYTH.map(([c, t, d]) => `<div class="vcap">${t}<span>${d}</span></div>`).join('')}${MYTH.map(([c]) => card('kingsfall', 'F', { cls: c })).join('')}${MYTH.map(([c]) => card('lastoath', 'F', { cls: c + ' mythic-glow' })).join('')}</div></div>
  <div class="sec"><h2>Upgraded cards (a proposal)</h2><p>An upgraded card keeps its frame and rarity. Its name gains a plus, and what changed is shown in green.</p>
    <div class="wrow" style="align-items:center;gap:16px">${card('strike', 'F')}<span class="arrow">→</span>${card('strike', 'F', { card: { name: 'Strike+', text: 'Deal {11}.' } })}
      <span style="width:26px"></span>${card('hold', 'F')}<span class="arrow">→</span>${card('hold', 'F', { card: { name: 'Hold Fast+', cost: 1, text: 'Gain [16] **Guard**.' }, cls: 'upcost' })}
      <span style="width:26px"></span>${card('eye', 'F')}<span class="arrow">→</span>${card('eye', 'F', { card: { name: 'Evil Eye+', text: 'The enemy is **Weakened** this round and the next. <span class="n up">Draw 1 card.</span>' } })}</div></div></section>`;

// ---- when the words run long ----
SH.words = () => `<section class="sheet" style="width:1676px">${head('When the words run long')}
  <div class="sec"><h2>The name sits on the words</h2><p>Up to four lines the name stays at one height, so a hand looks even. Each further line moves the name up by exactly one line and the picture gives way. The text never changes size, and nothing is cut off or scrolled. The ceiling is eight lines.</p>
    <div class="wrow">
      <div class="state">${card('reckoning', 'F')}${cap('Standard', 'Up to four lines. Most cards.')}</div>
      <div class="state">${card('stand', 'F')}${cap('Five lines', 'The name has moved up one line.')}</div>
      <div class="state">${card('yield', 'F')}${cap('Seven lines', 'The longest card drafted so far.')}</div>
      <div class="zoomed state" style="width:auto"><div style="height:441px">${card('yield', 'F', { cls: 'playable' })}</div>${cap('Pointed at', 'The same card at the size you read it.')}</div>
      <div class="notes" style="display:grid;gap:8px;padding-top:40px">${note('Foul')}<div class="note"><b>Once in a fight</b>After it is played, it is out of the deck until the fight ends.</div>${note('Guard')}</div>
    </div></div>
  <div class="sec"><h2>Longer than the ceiling: the effect becomes a keyword</h2><p>A rule that several cards share gets a name, in bold, and its explanation moves beside the card.</p>
    <div class="wrow"><div class="before"><div class="t-label" style="margin-bottom:8px">Written out</div>Deal 18. <s>If this card is still in your hand when the round ends, it stays there, and you draw one card fewer next round.</s> Each round it is held, it deals 5 more.</div>
      <span class="arrow">→</span>${card('heldblow', 'F')}<div class="notes" style="padding-top:60px">${note('Held')}</div></div>
    <div class="fact">Of the 218 cards drafted so far, about 210 fit the standard panel. Eight are longer, and the longest needs seven lines.</div></div></section>`;

// ---- the fight, second version: the Stage, a flat hand, the enemy's move as a card ----
SH.fight = () => `<section class="sheet bare"><div class="table stage">
  <img class="pix" src="${IMG}cairn.png" style="left:72px;top:-20px;width:1456px;height:600px" alt=""><div class="veil"></div>
  <div class="topbar"><span class="t-label">Round 3</span><span class="t-name">Cairn Hollow</span><span class="t-label">${ic('pile')} Deck 15</span></div>
  <img class="pix port" src="${IMG}sworn.png" style="left:120px;top:150px;width:192px;height:256px" alt="">
  <div style="left:96px;top:422px;width:240px"><div class="t-name">The Sworn</div>${bar(19, 24, { me: 1, lose: 12 })}<div class="barnum">${ic('body')} 19 / 24 <small>12 to lose</small></div></div>
  ${shield(8, 'left:330px;top:236px')}<div class="t-label" style="left:338px;top:314px">Guard</div>
  <div style="left:452px;top:262px"><div class="t-label" style="margin-bottom:8px">Played this round</div><div class="played"><span class="mini" style="--k:#7a9fd2">Guard</span><span class="mini" style="--k:#cf6257">Strike</span></div></div>
  <div class="t-label" style="left:1030px;top:42px;width:216px;text-align:center">It plays this round</div>${axe('F', 'left:1030px;top:62px')}
  ${back('left:878px;top:132px;transform:scale(.6);transform-origin:0 0;opacity:.85')}<div class="t-label" style="left:878px;top:324px;width:130px;text-align:center">Its next · hidden</div>
  <div class="clash" style="left:1002px;top:378px;width:272px"><div class="sumrow"><span class="bad">${ic('fight')}20</span><i>−</i><span class="steel">${ic('guard')}8</span><i>=</i><span class="res bad">${ic('body')}12</span></div>
    <div class="warn">${ic('wound')}<span>You take 12. A <b class="kw">Wound</b> joins your deck.</span></div></div>
  <img class="pix port" src="${IMG}headsman.png" style="left:1290px;top:36px;width:288px;height:384px" alt="">
  <div style="left:1290px;top:434px;width:288px"><div class="t-name">The Headsman</div>${bar(51, 77, { lose: 11 })}<div class="barnum">${ic('body')} 51 / 77 <small>11 to lose</small></div><div class="chips"><span class="chip">${ic('hex')}<b>3</b> Hex</span></div></div>
  <div class="under"></div>
  <div style="left:62px;top:604px;width:150px;text-align:center"><div class="t-label">Effort</div><div class="lozenge" style="position:relative;margin:14px auto 8px"><b>1</b></div><div class="t-label">of 3</div></div>
  <div class="t-label" style="left:62px;top:842px;width:150px;text-align:center">${ic('pile')} Draw 7</div>
  ${fan(HAND.slice(0, 5), { f: 'F', x: 800, y: 580, step: 220, part: 29, states: HSTATE, raise: 2, up: 24 })}
  <div class="notes" style="left:412px;top:404px;display:grid;gap:8px">${note('Guard')}${note('Unplayed')}</div>
  <div style="left:1392px;top:626px;width:160px"><div class="btn">End the round</div><div class="btn quiet" style="margin-top:12px">New hand ${pips(2, 3)}</div><div class="t-label" style="margin-top:8px;text-align:center">1 Nerve</div></div>
  <div class="t-label" style="left:1392px;top:842px;width:160px;text-align:center">${ic('pile')} Discard 4</div>
</div></section>`;

// ---- inside a place: two ways to lay out a stay ----
const sidebar = () => `<div class="side" style="top:40px;height:820px"><img class="pix port" src="${IMG}sworn.png" style="width:144px;height:192px;margin:4px auto 12px" alt=""><div class="t-name" style="text-align:center">The Sworn</div>${bar(19, 24, { me: 1 })}<div class="barnum">${ic('body')} 19 / 24</div>
  <h3>You carry</h3><div class="row"><span>${ic('coin', 'k-coin')} Coin</span><b>47</b></div><div class="row"><span>${ic('nerve', 'k-nerve')} Nerve</span>${pips(2, 3)}</div><div class="row"><span>${ic('card')} Fight deck</span><b>16 cards</b></div><div class="row"><span>${ic('wound', 'k-wound')} Wounds</span><b>1</b></div>
  <h3>With you</h3><div class="row"><span>The Hound</span></div><div class="row"><span>The Foundling</span></div>
  <h3>You want</h3><div class="row"><span>The Barrow-King’s Crown</span></div>
  <h3>Behind you</h3><div class="row"><span>Harrow · Orran · Saltmere</span></div></div>`;
const phead = len => `<img class="pix" src="${IMG}saltmere.png" style="left:40px;top:40px;width:728px;height:300px;outline:1px solid #000" alt="">
  <div class="phead" style="left:800px;top:44px;width:436px"><div class="t-label">Market town · a stay of ${len} steps</div><h3>Coldbury</h3><p class="fl">Everything is for sale, and some of it is real.</p>
    <div class="law"><div class="t-label" style="color:var(--acc)">The law of the place</div><p>Steel stays sheathed inside the walls. Once during your stay, a fight can be bought off for ${ic('coin', 'k-coin')} <b class="n">40</b>.</p></div></div>`;
const STEPS = [['done fightstep', 'The Gate', ic('tick'), 'The Toll-Men, beaten'], ['here', 'The Market', ic('doors'), 'Choose one of three'], ['fightstep', 'The Back Lanes', ic('fight', 'k-fight'), `A fight${skulls(2)}`],
  ['', 'The Guildhall', ic('doors'), 'Choose one of three'], ['fightstep', 'The Way Out', ic('skull', 'k-skull'), `The Reeve’s Champion${skulls(3)}`]];
const DOORS = [{ img: IMG + 'pedlar.png', kind: 'Trade', name: 'The Stalls', fl: 'Bring coin. Leave with less of it and more of something.', may: [['shop', 'Wares'], ['armor', 'Gear'], ['card', 'A card']], pick: 1 },
  { img: IMG + 'leech.png', kind: 'Mending', name: 'The Leech’s Door', fl: 'He mends what he can and bills for the rest.', may: [['wound', 'A Wound mended'], ['coin', 'At a price']] },
  { img: null, kind: 'Unknown', name: 'A Stranger’s Offer', fl: 'He knows your name. You do not know his.', may: [['companion', 'A follower'], ['skull', 'Something worse']] }];
SH.street = () => `<section class="sheet bare"><div class="table placet">${phead('five')}
  <div class="track" style="left:40px;top:372px;width:1196px">${STEPS.map(([cls, nm, icn, what], i) => `<div class="stp ${cls}"><div class="num">${i + 1}</div><div class="nm">${nm}</div><div class="what">${icn}<span>${what}</span></div></div>`).join('')}</div>
  <div class="t-label" style="left:40px;top:488px">Step 2 · The Market · one of three, and the others close</div>
  ${DOORS.map((d, i) => `<div class="door ${d.pick ? 'pick' : ''}" style="left:${40 + i * 406}px"><div class="top">${d.img ? `<img class="pix" src="${d.img}" style="width:96px;height:128px" alt="">` : '<div class="unk">?</div>'}<div><div class="t-label">${d.kind}</div><h4>${d.name}</h4><p class="fl">${d.fl}</p></div></div>
    <div class="hold"><div class="t-label">It may hold</div><div class="chips" style="margin-top:9px">${d.may.map(([k, t]) => `<span class="chip">${ic(k, 'k-' + k)} ${t}</span>`).join('')}</div></div>
    <div class="btn ${d.pick ? '' : 'quiet'}" ${d.pick ? '' : 'style="font-size:13px;padding:15px 18px"'}>Go in</div></div>`).join('')}
  ${sidebar()}</div></section>`;

const ND = { g: [90, 190, 'tick', 'The Gate', 'done'], s: [350, 100, 'shop', 'The Stalls', 'can sel'], w: [350, 280, '?', 'The Well', 'can'], b: [610, 76, 'fight', 'The Back Lanes', 'fightn'], l: [610, 190, 'rest', 'The Leech', ''], h: [610, 304, '?', 'The Shrine', ''],
  v: [870, 100, 'venture', 'The Guildhall Vault', ''], p: [870, 280, 'skull', 'The Fighting Pit', 'fightn'], o: [1104, 190, 'fight', 'The Way Out', 'fightn out'] };
const ED = ['gs', 'gw', 'sb', 'sl', 'wl', 'wh', 'bv', 'lv', 'lp', 'hp', 'vo', 'po'];
SH.pmap = () => `<section class="sheet bare"><div class="table placet">${phead('five')}
  <div class="pmap" style="left:40px;top:372px;width:1196px;height:372px"><svg>${ED.map(e => { const a = ND[e[0]], b = ND[e[1]], on = e[0] === 'g'; return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${on ? '#c9a467' : '#4b5462'}" stroke-width="${on ? 1.6 : 1.2}" ${on ? '' : 'stroke-dasharray="5 6"'} fill="none"/>`; }).join('')}</svg>
    ${Object.values(ND).map(([x, y, icn, nm, cls]) => `<div class="nd ${cls}" style="left:${x}px;top:${y}px">${icn === '?' ? '?' : ic(icn)}</div><div class="ndl ${/can|done/.test(cls) ? 'on' : ''}" style="left:${x}px;top:${y + (/out/.test(cls) ? 46 : 38)}px">${nm}</div>`).join('')}</div>
  <div class="detail" style="left:40px;top:760px;width:1196px;height:100px"><img class="pix" src="${IMG}pedlar.png" style="width:48px;height:64px" alt=""><div style="flex:1"><div class="t-label">Trade · you can go here next</div><h4>The Stalls</h4><p class="fl">Bring coin. Leave with less of it and more of something.</p></div>
    <div><div class="t-label">It may hold</div><div class="chips">${DOORS[0].may.map(([k, t]) => `<span class="chip">${ic(k, 'k-' + k)} ${t}</span>`).join('')}</div></div><div class="btn" style="width:150px">Go there</div></div>
  ${sidebar()}</div></section>`;

// ================= round three: the place as one flow =================
// The road picks the place. The map of the place picks the way through it: columns alternate between places to go and fights,
// so the player chooses which fight, never whether. A place to go is three doors, one service, or unknown.
const COLX = [92, 346, 600, 854, 1104], ROWY = [112, 196, 280], COLS = ['Arrive', 'A place to go', 'A fight', 'A place to go', 'The way out'];
const PL = { g: [0, 1, 'tick', 'The Gate', 'fight', 0], m: [1, 0, 'doors', 'The Market', 'doors', 0], s: [1, 2, '?', 'The Shrine', 'unk', 0], b: [2, 0, 'fight', 'The Back Lanes', 'fight', 2], p: [2, 2, 'skull', 'The Fighting Pit', 'fight', 3],
  h: [3, 0, 'doors', 'The Guildhall', 'doors', 0], y: [3, 2, 'armor', 'The Smithy', 'one', 0], o: [4, 1, 'fight', 'The Way Out', 'fight', 3] };
const PE = ['gm', 'gs', 'mb', 'mp', 'sb', 'sp', 'bh', 'by', 'ph', 'py', 'ho', 'yo'];
const pmapHtml = st => `<svg>${PE.map(e => { const a = PL[e[0]], b = PL[e[1]], on = st.from === e[0] || (st.path || '').includes(e); return `<path d="M${COLX[a[0]]} ${ROWY[a[1]]}L${COLX[b[0]]} ${ROWY[b[1]]}" stroke="${on ? '#c9a467' : '#4b5462'}" stroke-width="${on ? 1.6 : 1.2}" ${on ? '' : 'stroke-dasharray="5 6"'} fill="none"/>`; }).join('')}</svg>
  ${COLS.map((c, i) => `<div class="ndl" style="left:${COLX[i]}px;top:18px;color:var(--acc)">${i + 1} · ${c}</div>`).join('')}
  ${Object.entries(PL).map(([k, [cx, ry, icn, nm, kind, dng]]) => { const x = COLX[cx], y = ROWY[ry], cls = [kind === 'fight' ? 'fightn' : '', (st.done || '').includes(k) ? 'done' : '', (st.can || '').includes(k) ? 'can' : '', st.sel === k ? 'sel' : '', k === 'o' ? 'out' : ''].join(' ');
    return `<div class="nd ${cls}" style="left:${x}px;top:${y}px">${(st.done || '').includes(k) ? ic('tick') : icn === '?' ? '?' : ic(icn)}</div><div class="ndl ${/can|done|sel/.test(cls) ? 'on' : ''}" style="left:${x}px;top:${y + (k === 'o' ? 46 : 38)}px">${nm}${dng ? `<br>${skulls(dng)}` : ''}</div>`; }).join('')}`;
SH.pmap2 = () => `<section class="sheet bare"><div class="table placet">${phead('five')}
  <div class="pmap" style="left:40px;top:372px;width:1196px;height:372px">${pmapHtml({ done: 'g', from: 'g', can: 'ms', sel: 'm' })}</div>
  <div class="detail" style="left:40px;top:760px;width:1196px;height:100px"><div class="nd sel" style="position:static;margin:0;flex:none">${ic('doors')}</div><div style="flex:1"><div class="t-label">A place with three doors · you take one inside</div><h4>The Market</h4><p class="fl">Stalls, a leech, and strangers with offers.</p></div>
    <div><div class="t-label">It may hold</div><div class="chips">${[['shop', 'Wares'], ['wound', 'Mending'], ['companion', 'A follower']].map(([k, t]) => `<span class="chip">${ic(k, 'k-' + k)} ${t}</span>`).join('')}</div></div><div class="btn" style="width:150px">Go there</div></div>
  ${sidebar()}</div></section>`;
const mini = st => { const X = i => 16 + i * 62, Y = r => 12 + r * 20; return `<svg width="290" height="64" style="flex:none">${PE.map(e => { const a = PL[e[0]], b = PL[e[1]], on = (st.path || '').includes(e); return `<path d="M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}" stroke="${on ? '#c9a467' : '#4b5462'}" stroke-width="1.2" fill="none"/>`; }).join('')}
  ${Object.entries(PL).map(([k, [cx, ry, , , kind]]) => `<rect x="${X(cx) - 7}" y="${Y(ry) - 7}" width="14" height="14" fill="${st.here === k ? '#e6c887' : (st.done || '').includes(k) ? '#4f8a58' : '#262c36'}" stroke="${st.here === k ? '#e6c887' : kind === 'fight' ? '#e58378' : '#7f8690'}" stroke-width="1.2"/>`).join('')}</svg>`; };
SH.doors = () => `<section class="sheet bare"><div class="table placet">${phead('five')}
  <div class="detail" style="left:40px;top:372px;width:1196px;height:96px;box-shadow:inset 0 0 0 1px var(--line)"><div class="nd sel" style="position:static;margin:0;flex:none">${ic('doors')}</div>
    <div style="flex:1"><div class="t-label">Step 2 of 5 · a place to go</div><h4>The Market</h4><p class="fl">Three doors. You take one, and the others close.</p></div>
    <div style="text-align:right"><div class="t-label">Then a fight</div><div style="color:var(--muted);font-size:14.5px;margin-top:5px">The Back Lanes${skulls(2)}<br>or the Fighting Pit${skulls(3)}</div></div>${mini({ done: 'g', here: 'm', path: 'gm' })}</div>
  ${DOORS.map((d, i) => `<div class="door ${d.pick ? 'pick' : ''}" style="left:${40 + i * 406}px;top:506px;height:354px"><div class="top">${d.img ? `<img class="pix" src="${d.img}" style="width:96px;height:128px" alt="">` : '<div class="unk">?</div>'}<div><div class="t-label">${d.kind}</div><h4>${d.name}</h4><p class="fl">${d.fl}</p></div></div>
    <div class="hold"><div class="t-label">It may hold</div><div class="chips" style="margin-top:9px">${d.may.map(([k, t]) => `<span class="chip">${ic(k, 'k-' + k)} ${t}</span>`).join('')}</div></div>
    <div class="btn ${d.pick ? '' : 'quiet'}" ${d.pick ? '' : 'style="font-size:13px;padding:15px 18px"'}>Go in</div></div>`).join('')}
  ${sidebar()}</div></section>`;

// ---- how the screens follow each other ----
const fstep = (n, img, t, d) => `<div class="fstep"><img src="out/${img}" alt=""><div class="fcap"><i>${n}</i><div><b>${t}</b><span>${d}</span></div></div></div>`;
SH.flow = () => `<section class="sheet" style="width:1676px">${head('How the screens follow each other')}
  <div class="flow">${fstep(1, '6-road.png', 'The roads', 'Three places. Each shows its kind, what bars the road, and what it may hold.')}<span class="farrow">→</span>
    ${fstep(2, '15-place-map.png', 'The place', 'Its law, and a short map. You choose a way through: a place to go, then a fight, in turn.')}<span class="farrow">→</span>
    <div class="fcol">${fstep('3', '16-place-doors.png', 'A place to go', 'Three doors, one service, or something unknown.')}<div class="t-label" style="text-align:center">or</div>${fstep('3', '10-fight.png', 'A fight', 'Which fight is your choice. Whether is not.')}</div></div>
  <div class="fact" style="max-width:none">After each step you are back on the map of the place. The fight at the way out ends the stay, and three roads lead on.</div></section>`;
document.getElementById('app').innerHTML = (SH[SHEET] || SH.frames)();
