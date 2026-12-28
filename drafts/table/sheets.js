// Draft sheets, one per ?s= value: frames, anatomy, stage, duel, ledger, road. ?f=A…E picks the card frame the sheet is drawn with.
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
function fan(ids, o) { const n = ids.length; return ids.map((id, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, x = o.x + u * (n - 1) / 2 * o.step - 108, st = (o.states || {})[i] || '';
  if (i === o.raise) return card(id, o.f, { cls: st, style: `left:${x}px;top:${o.y - o.up}px;transform:scale(${o.scale || 1.25});z-index:${o.flat ? i + 1 : 20}` });
  return card(id, o.f, { cls: st, style: `left:${x}px;top:${o.y + u * u * (o.lift || 0)}px;transform:scale(${o.s || 1}) rotate(${u * (o.rot || 0)}deg);z-index:${i + 1}` }); }).join(''); }
const HAND = ['strike', 'guard', 'breath', 'hold', 'heldblow', 'lowblow'], HSTATE = { 0: 'playable', 1: 'playable', 2: 'playable', 3: 'costly', 4: 'costly', 5: 'playable' };
const axe = (f, st) => card('hew', f, { cls: 'foe', style: st, card: { name: 'The Axe Falls', tier: 3, cost: 20, text: 'Attack [20].<br><i>All of it, on you.</i>' } });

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
document.getElementById('app').innerHTML = (SH[SHEET] || SH.frames)();
