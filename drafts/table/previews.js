// Preview sheets: what the work in progress will look like when it is done, in the approved look, with the project's own data.
// Six sheets, ?s=p-school, p-enemy, p-doors, p-service, p-roads, p-pipeline. Drafts only: nothing here is game code.
// The content is the snapshot in previews-data.js (PV), written by make-previews-data.js. Layout, states and anything
// marked "Mock-up" on a sheet are proposals. Loaded before sheets.js, which adds PREVIEWS to its sheets; the helpers
// used here (head, cap, bar, skulls, back, card, ic) are sheets.js' and cards.js' own, and are only called at render time.
const PVI = '../../art/items/common/';
const pvCoin = (n, cls) => n === 0 ? '<span class="pv-price free">No coin</span>' : `<span class="pv-price ${cls || ''}">${ic('coin')}${n}</span>`;
const pvTruth = (real, mock) => `<div class="fact pv-truth"><p><b>Real data</b>${real}</p><p><b>Mock-up</b>${mock}</p></div>`;
const pvSheet = (title, body) => `<section class="sheet" style="width:1676px">${head('Preview · ' + title)}${body}</section>`;
const pvGone = (title, file) => pvSheet(title, `<div class="fact">This sheet needs ${file}, which was missing or did not load when previews-data.js was written. Run make-previews-data.js again.</div>`);
// A card of the snapshot in the Fate frame. The longest names drop one more size.
const pvCard = (c, o) => card('pv-' + c.id, 'F', Object.assign({}, o, { card: { name: c.name, type: c.type, tier: c.tier == null ? null : c.tier, cost: c.cost == null ? null : c.cost, text: c.text, art: c.art, traits: c.traits } }))
  .replace(/class="c-name long"(?=><span>[^<]{19,})/, 'class="c-name long pv-xl"');
// An enemy's card: no rarity, and the red square carries its blow, as on the approved fight screen.
const pvFoe = (c, o) => pvCard(Object.assign({}, c, { tier: null, cost: c.blow }), Object.assign({ cls: 'foe' }, o || {}));
const pvFig = (f, k) => `<img class="pix" src="${FIG}${f}.png" style="width:${96 * (k || 1)}px;height:${128 * (k || 1)}px" alt="">`;

const PREVIEWS = {};

// ================================================================= 1 · a school of cards
PREVIEWS['p-school'] = () => { const S = PV.school; if (!S) return pvGone('a school of cards', 'design/cards/cards.js');
  const tier = t => S.cards.filter(c => c.tier === t), n = t => tier(t).length;
  const grp = t => `<div class="pv-grp pv-r${t}"><div class="pv-rowlab"><i class="gem"></i><b>${RAR[t]}</b><span>${n(t)} cards</span></div><div class="pv-cards">${tier(t).map(c => pvCard(c)).join('')}</div></div>`;
  const what = u => u.up.cheaper ? 'The cost lowered' : /class="n up">\D/.test(u.up.text) ? 'The words changed' : 'Numbers raised';
  return pvSheet('a school of cards', `
  <div class="sec"><h2>${S.name}</h2><p><span class="pv-lead">${S.line}</span> One of ${S.schools.length} schools in the card file, beside a common pool. Every card of the school is shown, by rarity.</p>
    <div class="pv-notes">${S.keywords.map(k => `<div class="note"><b>${k.name}</b>${k.rule}</div>`).join('')}<div class="note wide"><b>What beats it</b>${S.beats}</div></div>
    <div class="pv-rows"><div class="pv-row">${grp(0)}</div>
      <div class="pv-row">${grp(1)}<div class="pv-grp"><div class="pv-rowlab"><b>The school</b></div><div class="pv-tally"><div class="t-label" style="color:var(--acc)">How it plays</div><p>${S.plays}</p>
        <div class="pv-count">${[0, 1, 2, 3].filter(n).map(t => `<div class="pv-r${t}"><b>${n(t)}</b><span>${RAR[t]}</span></div>`).join('')}</div></div></div></div>
      <div class="pv-row">${grp(2)}${grp(3)}</div></div></div>
  <div class="sec"><h2>Three cards and their upgraded forms</h2><p>An upgraded card keeps its frame and rarity. Its name gains a plus, and what changed is green.</p>
    <div class="pv-pairs">${S.ups.map(u => `<div class="pv-pair"><span class="t-label">${what(u)}</span><div class="pv-two">${pvCard(u.base)}<span class="arrow">→</span>${pvCard(u.up, u.up.cheaper ? { cls: 'upcost' } : {})}</div></div>`).join('')}</div></div>
  <div class="sec"><h2>A reward</h2><p>How an offer of cards looks after a fight. The two highest rarities glow when they are offered.</p>
    <div class="pv-reward"><div class="pv-say"><div class="t-label">The fight is won</div><h3>Choose one of three</h3><p>Take one into your deck, or none.</p><div class="btn quiet">Take none</div></div>
      ${S.offer.map(c => `<div class="pv-pick">${pvCard(c, c.tier >= 3 ? { cls: 'offered' } : {})}<span class="t-label">${c.school}</span><div class="btn quiet">Take</div></div>`).join('')}</div></div>
  ${pvTruth(`All ${S.cards.length} cards of ${S.name}: names, costs, types, rarities and texts, the upgraded forms, the keyword rules and the notes on the school. Read from <i>${S.source}</i> as it stood on ${PV.made}; that file is still being written.`,
    `The pictures are placeholder emblems; a card without one of its own borrows a plain one of its type. The reward strip shows the look only: its three cards are real, but how a reward chooses them is not settled here.`)}`); };

// ================================================================= 2 · an enemy and its deck
PREVIEWS['p-enemy'] = () => { const E = PV.enemy; if (!E) return pvGone('an enemy and its deck', 'design/cards/foes.js');
  const K = (id, i) => E.kinds.find(k => k.id === id) || E.kinds[i], wind = E.kinds.find(k => k.kind === 'signature') || E.kinds[E.kinds.length - 1];
  const now = [wind, K('e_cudgel', 1)], before = [K('e_allatonce', 0), K('parry', 2)], unseen = E.size - 4, R = E.rules, NUM = ['No', 'One', 'Two', 'Three'];
  const thumb = (c, when) => `<div class="pv-thumb">${pvFoe(c)}<span class="t-label">${when}</span></div>`;
  return pvSheet('an enemy and its deck', `
  <div class="sec"><h2>${E.name}</h2><p class="pv-lead">${E.line}</p>
    <div class="pv-foe">
      <div class="pv-foe-fig">${E.fig ? `<img class="pix port" src="${FIG}${E.fig}.png" alt="">` : ''}<div class="t-name">${E.name}</div>${bar(E.body, E.body)}<div class="barnum">${ic('body')} ${E.body} / ${E.body}</div>
        <div class="chips">${E.natures.map(x => `<span class="chip">${ic('trait')}${x}</span>`).join('')}${E.band ? `<span class="chip">${ic('companion')}A band of <b>${E.band}</b></span>` : ''}</div></div>
      <div class="pv-facts"><h3>What you know of it</h3>
        <div class="row"><span>${ic('body')} Body</span><b>${E.body}</b></div><div class="row"><span>${ic('limit')} Breaks at</span><b>${E.breakAt} Body</b></div>
        <div class="row"><span>${ic('card')} Plays</span><b>${E.pace} cards a round</b></div><div class="row"><span>${ic('pile')} Its deck</span><b>${E.size} cards</b></div>
        <h3>Its habit</h3><p>${E.habit}</p><p style="color:var(--muted)">${E.plays}</p>
        ${E.band && R.band ? `<h3>A band</h3><p style="color:var(--muted)">${R.band}</p>` : ''}
        <h3>If you yield</h3><p style="color:var(--muted)">${E.yields}</p></div>
      <div class="pv-shows"><div class="pv-line"><div class="pv-col"><span class="t-label">It shows this round · round 2</span><div class="cards">${now.map(c => pvFoe(c)).join('')}</div></div>
        <span class="arrow">→</span><div class="pv-col"><span class="t-label">Next round, unless you spoil it</span>${pvFoe(E.signature)}</div>
          <div class="pv-sidenotes">${R.pace ? `<div class="note"><b>${NUM[E.pace] || E.pace} cards a round</b>${R.pace}</div>` : ''}${R.irons ? `<div class="note"><b>Irons</b>A burden. ${R.irons}</div>` : ''}</div></div>
        <div class="pv-under">${R.spoil ? `<div class="note"><b>Spoil</b>${R.spoil}</div>` : ''}${R.held ? `<div class="note"><b>Held</b>${R.held}</div>` : ''}</div></div>
    </div></div>
  <div class="sec"><h2>Its deck</h2><p>A card is shown once this enemy has played it. The rest lie face down, and only their number is known.</p>
    <div class="pv-deck"><div class="pv-thumbs">${before.map(c => thumb(c, 'Seen in round 1')).join('')}${now.map(c => thumb(c, 'Showing now')).join('')}</div>
      <div class="pv-unseen"><div class="pv-backs">${Array.from({ length: unseen }, () => `<div class="pv-thumb unseen">${back()}</div>`).join('')}</div><span class="t-label">${unseen} not yet seen</span></div>
      <div class="note"><b>What is known</b>${R.known}</div></div></div>
  <div class="sec"><h2>Its signature, and the trophy</h2><p>The card an enemy is known by, and the card you can take from it for your own deck.</p>
    <div class="pv-trophy"><div class="state">${pvFoe(E.signature)}${cap('Its signature', 'The blow the warrant brings.')}</div><span class="arrow" style="margin-bottom:60px">→</span>
      <div class="state">${pvCard(E.trophy)}${cap('The trophy', 'Yours, if it is offered.')}</div>${E.trophy.up ? `<span class="arrow" style="margin-bottom:60px">→</span>
      <div class="state">${pvCard(Object.assign({}, E.trophy, { name: E.trophy.name + '+', text: E.trophy.up }))}${cap('Upgraded', 'Like any other card.')}</div>` : ''}
      <div class="pv-words">${E.offer && E.offer.risk ? `<div class="note"><b>What it asks of you</b>${E.offer.risk}</div>` : ''}<div class="note"><b>The rule</b>${R.trophy}</div></div></div></div>
  ${pvTruth(`${E.name}: Body, natures, pace, habit, deck, every card and every rule text, from <i>${E.source}</i> as it stood on ${PV.made} (Parry is the player’s own card, from design/cards/cards.js). It is one of the ${E.foes} enemies in that file, which is still being written.`,
    `Which cards have been seen by round 2 is an example. The figure is the placeholder this enemy names. The arrangement of this sheet is a proposal, not an approved screen.`)}`); };

// ================================================================= 3 · three doors, and one opened
PREVIEWS['p-doors'] = () => { const D = PV.doors; if (!D || !D.open) return pvGone('three doors, and one opened', 'play/game/data/events.js or design/world/events.js');
  const P = D.place, O = D.open, H = D.hero, ORD = ['first', 'second', 'third'], NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const pic = d => d.fig ? pvFig(d.fig) : d.item ? `<div style="width:96px;height:128px;display:grid;place-items:center;flex:none"><img class="pix" src="${PVI}${d.item}.png" style="width:96px;height:96px" alt=""></div>` : `<div class="unk">${ic('doors')}</div>`;
  const opt = o => `<div class="pv-opt ${o.why ? 'shut' : ''} ${o.own && !o.why ? 'own' : ''}"><b>${o.label}</b>${o.hint ? `<span>${money(o.hint)}${/[.!?]$/.test(o.hint) ? '' : '.'}</span>` : ''}
    ${o.own && !o.why ? `<div class="pv-mark">${ic('trait')}Open to the ${o.own} alone</div>` : ''}${o.why ? `<div class="pv-why">${ic('limit')}<span>${o.why}</span></div>` : ''}</div>`;
  const top = 40, dy = 356, dh = 346, bottom = dy + dh, money = t => t.replace(/(\d+) coin\b/g, (m, n) => `${ic('coin')}${n} coin`);
  return pvSheet('three doors, and one opened', `
  <div class="table placet pv-table" style="height:${bottom + 40}px">
    ${P && P.banner ? `<img class="pix" src="${IMG}${P.banner}.png" style="left:40px;top:${top}px;width:364px;height:150px;outline:1px solid #000" alt="">` : ''}
    ${P ? `<div class="phead" style="left:432px;top:${top - 2}px;width:690px"><div class="t-label">${P.kind} · a stay of ${NUM[P.steps] || P.steps} steps</div><h3>${P.name}</h3><p class="fl">${P.line}</p>
      <div class="law"><div class="t-label" style="color:var(--acc)">The law of the place · ${P.lawName}</div><p>${P.law}</p></div></div>
    <div class="detail" style="left:40px;top:236px;width:1082px;height:96px;box-shadow:inset 0 0 0 1px var(--line)"><div class="nd sel" style="position:static;margin:0;flex:none">${ic('doors')}</div>
      <div style="flex:1"><div class="t-label">Step 2 of ${P.steps} · a place to go</div><h4>${P.at ? P.at.name : 'Three doors'}</h4><p class="fl">${P.at ? P.at.holds + '.' : ''}</p></div>
      <div style="text-align:right"><div class="t-label">Three doors</div><div style="color:var(--muted);font-size:14.5px;margin-top:5px">You take one,<br>and the others close.</div></div></div>` : ''}
    ${D.doors.map((d, i) => `<div class="door pv-door ${i ? '' : 'pick'}" style="left:${40 + i * 366}px;top:${dy}px;width:350px;height:${dh}px"><div class="top">${pic(d)}<div><div class="t-label">The ${ORD[i]} door</div><h4>${d.name}</h4><p class="fl">${d.line}</p></div></div>
      <div class="hold"><div class="t-label">It may hold</div><p>${d.hint}</p></div>
      <div class="btn ${i ? 'quiet' : ''}" ${i ? 'style="font-size:13px;padding:15px 18px"' : ''}>Go in</div></div>`).join('')}
    <div class="pv-open" style="left:1150px;top:${top}px;width:406px;height:${bottom - top}px">
      <div class="pv-top">${pic(O)}<div><div class="t-label" style="color:var(--acc)">The first door, opened</div><h4>${O.name}</h4></div></div>
      <p class="pv-scene">${O.text || `<i>${O.line}</i>`}</p>
      ${O.options.map(opt).join('')}
      <div class="pv-you"><div class="t-label">You are ${H.name}</div><div class="chips"><span class="chip">${ic('trait')}${H.traitName}</span><span class="chip">${ic('coin')}<b>${H.coin}</b> coin</span></div></div></div>
  </div>
  ${D.playable ? pvTruth(`The three doors with their lines and hints, the scene, and the four options with their visible prices, from <i>${D.source}</i> (${D.count} doors written so far). The town, its law and the place to go are from play/game/data/places.js. The reasons on closed options are the game’s own wording, from play/game/run.js.`,
      `Which three doors are dealt, and who is looking: ${H.name} as play/road/world.js starts him, ${H.traitName} and with ${H.coin} coin. The left side follows the approved doors screen; the opened door on the right is a proposed layout. Pictures are placeholders.`)
    : pvTruth(`The three doors with their lines and hints, and the options of the opened one, from <i>${D.source}</i>. The place and its law are from play/game/data/places.js.`,
      `The playable events were not written yet when this was drawn, so the opened door has no scene text of its own (its line stands in) and each option shows the catalogue’s note on its outcome, where the game will show a hint. Who is looking is an example.`)}`); };

// ================================================================= 4 · gear and a service
PREVIEWS['p-service'] = () => { const G = PV.gear; if (!G) return pvGone('gear and a service', 'play/game/data/sheet.js or design/world/rewards.js');
  const SLOT = { hand: ['Hand', 'hand'], off: ['Off hand', 'guard'], body: ['Body', 'armor'], feet: ['Feet', 'feet'], charm: ['Charm', 'charm'], pack: ['Pack', 'pack'] };
  const SYM = { heal: 'salve', mend: 'wound', upgrade: 'card', remove: 'none', follower: 'companion', learn: 'pile', nerve: 'nerve', max: 'max', coin: 'coin', body: 'body', other: 'free' };
  const purse = 47, stall = G.services.find(s => s.wares && s.wares.length) || null, others = G.services.filter(s => s !== stall);
  const item = g => `<div class="pv-item pv-r${g.tier}"><div class="pv-pic">${g.art ? `<img class="pix" src="${PVI}${g.art}.png" style="width:192px;height:192px" alt="">` : ''}</div>
    <div class="pv-name">${g.name}</div><div class="pv-kind">${ic(SLOT[g.slot][1])}<span>${SLOT[g.slot][0]}</span><i class="gem"></i><span class="ra">${RAR[g.tier]}</span></div>
    <div class="pv-text">${g.text}</div><div class="pv-flav">${g.line}</div>
    <div class="pv-foot"><div class="pv-buy"><span class="t-label">${G.worn[g.slot] ? 'In place of your<br>' + G.worn[g.slot].name : 'That slot<br>is free'}</span>${pvCoin(g.price, g.price > purse ? 'dear' : '')}</div></div></div>`;
  const slot = id => { const g = G.worn[id], [nm, sym] = SLOT[id]; return g ? `<div class="pv-slot"><span class="t-label">${ic(sym)}${nm}</span>${g.art ? `<img class="pix" src="${PVI}${g.art}.png" alt="">` : `<div class="pv-well">${ic(sym)}</div>`}<div class="pv-name">${g.name}</div><div class="pv-text">${g.text}</div></div>`
    : `<div class="pv-slot empty"><span class="t-label">${ic(sym)}${nm}</span><div class="pv-well">${ic(sym)}</div><div class="pv-name">Empty</div></div>`; };
  const svc = s => `<div class="pv-panel pv-svc"><div class="pv-who">${s.who ? pvFig(s.who) : ''}<div><span class="t-label">${s.at || 'A service'}</span><div class="pv-h">${s.name}</div><p class="pv-fl">${s.line}</p></div></div>
    ${s.offers.map(o => `<div class="pv-offer"><span class="pv-sym">${ic(SYM[o.kind] || 'free')}</span><div class="pv-what"><b>${o.label}</b><span>${o.text}</span></div>${typeof o.price === 'number' ? pvCoin(o.price, o.price > purse ? 'dear' : '') : ''}</div>`).join('')}</div>`;
  const cardsOn = stall ? stall.wares.filter(w => w.ware === 'card').length : 0, gearOn = stall ? stall.wares.filter(w => w.ware === 'gear').length : 0;
  return pvSheet('gear and a service', `
  <div class="sec"><h2>${G.place ? G.place.name + ', a ' + G.place.kind.toLowerCase() : 'A stall and a service'}</h2><p>${G.place ? `Its ${['no', 'one', 'two', 'three', 'four', 'five'][G.services.length] || G.services.length} services: ${G.services.map(s => s.at).join(', ')}.` : ''} Gear is worn or carried in six slots, one thing to each, so every piece is weighed against the piece it replaces.</p>
    <div class="pv-town"><div class="pv-stack">
      <div class="pv-panel"><div class="pv-phead"><div><span class="t-label">${stall ? stall.at + ' · gear' : 'Gear'}</span><div class="pv-h">${stall ? stall.name : 'Gear for sale'}</div><p class="pv-fl">${stall ? stall.line : ''}</p></div>
          <div class="pv-purse"><span class="t-label">Your purse</span><br>${pvCoin(purse)}</div></div>
        <div class="pv-items">${G.stall.map(item).join('')}</div>
        ${stall ? `<div class="pv-also"><span class="t-label">Also on the stalls</span>${cardsOn ? `<span class="chip">${ic('card')}${cardsOn === 2 ? 'Two cards' : cardsOn + ' cards'}</span>` : ''}${stall.offers.map(o => `<span class="chip">${ic(SYM[o.kind] || 'free')}${o.label} · ${o.text.replace(/\.$/, '')} ${ic('coin')}<b>${o.price}</b></span>`).join('')}</div>` : ''}</div>
      <div class="pv-panel"><span class="t-label" style="margin-bottom:12px">What you carry · six slots, three of them filled</span><div class="pv-slots">${G.slots.map(slot).join('')}</div></div>
    </div><div class="pv-stack">${others.map(svc).join('')}</div></div></div>
  ${pvTruth(`Every piece of gear with its slot, rarity, price, text and line, and every service with its offers and prices, from <i>${G.source}</i> (${G.count.gear} pieces of gear and ${G.count.services} services written so far).${G.place ? ` The services shown are the ones that file gives a ${G.place.kind.toLowerCase()}.` : ''}`,
    `The purse of ${purse} coin, the three pieces already carried, and the choice of five pieces: ${stall && gearOn ? `on a visit the Stalls deal ${gearOn === 2 ? 'two' : gearOn} pieces of gear${cardsOn ? ' and ' + (cardsOn === 2 ? 'two' : cardsOn) + ' cards' : ''}, and five are laid out here to show the range` : 'five are laid out to show the range'}. A price in red is more than the purse holds. Pictures are placeholders, and this screen is a proposed layout.`)}`); };

// ================================================================= 5 · twelve places, each with its own law
PREVIEWS['p-roads'] = () => { const P = PV.places; if (!P) return pvGone('twelve places, each with its own law', 'play/game/data/places.js');
  const FAM = f => f.charAt(0).toUpperCase() + f.slice(1), DEPTH = { any: 'any depth', early: 'early', mid: 'the middle', late: 'late' };
  const roads = P.roads.map(id => P.list.find(p => p.id === id)).filter(Boolean), wt = 158, wh = 676, others = P.list.filter(p => !roads.includes(p)), trail = others.filter(p => p.depth === 'early').concat(others.filter(p => p.depth === 'any')).slice(0, 4);
  return pvSheet('twelve places, each with its own law', `
  <div class="table roadt pv-table" style="height:${wt + wh + 92}px">
    <div style="left:40px;top:34px"><div class="t-label">The middle of a run · ${['no', 'one', 'two', 'three', 'four', 'five'][trail.length]} places behind you</div><div style="font:400 30px Cinzel,serif;letter-spacing:.12em;color:var(--acc2);margin-top:8px">THREE ROADS LEAD ON</div>
      <div style="color:var(--muted);margin-top:4px;font-size:17px">Each takes you to its place, and each place has a law of its own.</div></div>
    ${roads.map((p, i) => `<div class="way pv-way ${i === 1 ? 'pick' : ''}" style="left:${40 + i * 408}px;top:${wt}px;height:${wh}px">${p.banner ? `<img class="pix ban" src="${IMG}${p.banner}.png" alt="">` : '<div class="ban" style="background:#14171c"></div>'}<div class="t-label kind">${p.kind}</div><h3>${p.name}</h3><div class="fl">${p.line}</div>
      <div class="sec"><div class="t-label">At the gate</div><div class="bars">${p.gate && p.gate.fig ? pvFig(p.gate.fig) : '<div class="unk">?</div>'}<div><div class="t-name" style="font-size:14px">${p.gate ? p.gate.name : 'Something waits'}</div><p>${p.gate ? p.gate.line : p.gateLine}</p><div class="t-label" style="margin-top:10px">Danger${skulls(p.danger)}</div></div></div></div>
      <div class="sec"><div class="t-label">The law of the place</div><div class="pv-lawname">${p.lawName}</div><p class="pv-lawtext">${p.law}</p></div>
      <div class="btn ${i === 1 ? '' : 'quiet'}" ${i === 1 ? '' : 'style="font-size:13px;padding:15px 18px"'}>Take this road</div></div>`).join('')}
    <div class="side" style="top:${wt}px;height:${wh}px"><img class="pix port" src="${IMG}sworn.png" style="width:144px;height:192px;margin:4px auto 12px" alt=""><div class="t-name" style="text-align:center">The Sworn</div>${bar(19, 24, { me: 1 })}<div class="barnum">${ic('body')} 19 / 24</div>
      <h3>You carry</h3><div class="row"><span>${ic('coin', 'k-coin')} Coin</span><b>47</b></div><div class="row"><span>${ic('nerve', 'k-nerve')} Nerve</span>${pips(2, 3)}</div><div class="row"><span>${ic('card')} Fight deck</span><b>16 cards</b></div><div class="row"><span>${ic('wound', 'k-wound')} Wounds</span><b>1</b></div>
      <h3>The twelve</h3><div class="row"><span>Kinds of place</span><b>${P.list.length}</b></div><div class="row"><span>Offered now</span><b>${roads.length}</b></div>
      <p style="color:var(--muted);font-size:14.5px;line-height:1.38;margin:12px 0 0">Which three are offered depends on how far the run has come. A kind just visited seldom returns at once.</p></div>
    <div class="trail" style="top:${wt + wh + 34}px"><span class="t-label">The road so far</span>${trail.map(p => `<span class="ln"></span><span class="st"><i></i>${p.name}</span>`).join('')}<span class="ln dash"></span><span class="st here"><i></i>?</span></div>
  </div>
  <div class="sec" style="margin-top:36px"><h2>The twelve places of the first build</h2><p>Each kind of place, how deep into a run it belongs, its danger, and its law in full. The three offered above are outlined.</p>
    <div class="pv-laws">${P.list.map(p => `<div class="pv-lawrow ${roads.includes(p) ? 'shown' : ''}"><div class="pv-place"><b>${p.kind}</b><span class="t-label">${FAM(p.family)} · ${DEPTH[p.depth] || p.depth}</span><span class="t-label">Danger${skulls(p.danger)}</span></div><div class="pv-law"><b>${p.lawName}</b><p>${p.law}</p></div></div>`).join('')}</div></div>
  ${pvTruth(`All twelve places from <i>${P.source}</i>: kind, family, depth, danger, flavour line, law by name and in full, and a proper name from each kind’s own list. The enemies at the gates are from design/cards/foes.js, each one a gate enemy of that place.`,
    `Which three roads are dealt, the road so far, and the state of the Sworn in the side panel. The road cards follow the approved road screen, with the law in place of “It may hold”. The banners are placeholders borrowed from the earlier road drafts; most kinds of place have none yet.`)}`); };

// ================================================================= 6 · from the game's lists to finished pictures (planned)
PREVIEWS['p-pipeline'] = () => { const A = PV.pipeline || {}, size = c => { const k = (A.classes || []).find(x => x.id === c); return k ? k.paint[0] + ' × ' + k.paint[1] : ''; };
  const step = (n, t, d, body, state, cls) => `<div class="pv-step ${cls || ''}"><div class="fcap"><i>${n}</i><div><b>${t}</b><span>${d}</span></div></div>${body}<div class="pv-state ${state[0]}"><i></i>${state[1]}</div></div>`;
  const arrow = '<span class="farrow">→</span>', PLAN = ['', 'Planned'], foe = PV.enemy ? PV.enemy.name : 'An enemy';
  const rows = [[PV.school && PV.school.cards[2] ? PV.school.cards[2].name : 'A card', 'card'], [foe, 'figure'], [PV.gear && PV.gear.stall[0] ? PV.gear.stall[0].name : 'A piece of gear', 'item'],
    [PV.places ? PV.places.list[0].kind : 'A place', 'place'], ['The Hired Blade', 'follower'], [PV.doors && PV.doors.open ? PV.doors.open.name : 'An event', 'event']];
  const frame = A.frame ? A.frame.split('{subject}')[0] + '<b style="display:inline;font:inherit;font-weight:600;letter-spacing:0;text-transform:none;color:var(--acc2)">{subject}</b>. …' : 'How a picture of this class is set: what stands where, and what is left out.';
  const gates = PV.places ? PV.places.list.map(p => p.gate && p.gate.name).filter(Boolean) : [], meter = (t, n) => `<div class="pv-meter"><div class="pv-mrow"><b>${t}</b><span>${n}</span></div>${bar(0, 1)}</div>`;
  return pvSheet('from the game’s lists to finished pictures', `
  <div class="sec"><h2>The art pipeline <span class="pv-planned" style="margin-left:14px;vertical-align:3px">Planned · not yet built</span></h2>
    <p>How every placeholder becomes a finished picture. The game’s own lists say what is needed; one fixed style and one line per picture say how it should look; the designer’s computer paints; nothing enters the game unseen. No picture has been made yet.</p>
    <div class="pv-flow">
      ${step(1, 'The game’s data', 'Whatever the game shows is named in its lists.', `<div class="pv-files"><div><i>design/cards/cards.js</i><span>cards</span></div><div><i>design/cards/foes.js</i><span>enemies</span></div><div><i>play/game/data/sheet.js</i><span>gear, followers</span></div><div><i>play/game/data/places.js</i><span>places</span></div><div><i>play/game/data/events.js</i><span>events</span></div></div><p class="pv-more">When a list changes, the list of pictures is built again from it. Nothing is kept by hand in two places.</p>`, ['is', 'Being written now'])}${arrow}
      ${step(2, 'The list of pictures', 'One line for every picture the game needs, with its class and its size.', `<table class="pv-list"><tr><th>Picture</th><th>Class</th><th>Painted at</th><th>State</th></tr>${rows.map(([nm, c]) => `<tr><td>${nm}</td><td>${c}</td><td>${size(c)}</td><td>to do</td></tr>`).join('')}</table><p class="pv-more">Six classes: cards, enemies, items, places, followers, events. A line that has no subject yet is marked, so that one can be written for it.</p>`, ['part', 'A first list builder is written'])}${arrow}
      ${step(3, 'A prompt for each picture', 'Fixed words, and one line that changes.', `<div class="pv-prompt"><div><b>Style · the same for every picture</b>The chosen style block. No style is chosen yet: several are to be tried first.</div><div><b>Frame · one for each class</b>${frame}</div>
        <div class="subj"><b>Subject · one line for each picture</b>${A.example ? A.example.subject : 'What this picture shows.'}</div>${A.world ? `<div><b>World · for figures, places and scenes</b>${A.world}</div>` : ''}</div>`, ['part', 'Frames written · no style chosen'])}${arrow}
      ${step(4, 'The queue in ComfyUI', 'On the designer’s own computer. A run that is stopped goes on where it stopped.', `<div class="pv-queue"><div class="now"><span>${foe}</span><em>Painting</em></div>${gates.slice(0, 3).map(g => `<div><span>${g}</span><em>Waiting</em></div>`).join('')}</div><p class="pv-more">Jobs wait their turn and are painted one after another. A picture that is already there is not painted again.</p>`, PLAN, 'todo')}
    </div>
    <div class="pv-turn"><svg viewBox="0 0 1000 44" preserveAspectRatio="none"><path d="M883 0V22H129V44" fill="none" stroke="#7a6238" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg></div>
    <div class="pv-flow three">
      ${step(5, 'Import and naming', 'Each finished picture is taken in under the name of its line in the list, at the size the game keeps.', `<div class="pv-name-map">${[[foe, 'figure-' + (PV.enemy ? PV.enemy.id : 'name')], [rows[0][0], 'card-' + (PV.school && PV.school.cards[2] ? PV.school.cards[2].id : 'name')], [rows[2][0], 'item-' + (PV.gear && PV.gear.stall[0] ? PV.gear.stall[0].id : 'name')]].map(([a, b]) => `<div><span>${a}</span><u>→</u><i>${b}</i></div>`).join('')}</div><p class="pv-more">The name ties the picture to its line, so the game finds it without anything else being changed.</p>`, PLAN, 'todo')}${arrow}
      ${step(6, 'Review', 'Every picture is looked at in the frame the game gives it.', `<div class="pv-review"><div class="pv-frame">${PV.enemy && PV.enemy.fig ? pvFig(PV.enemy.fig, 2) : ''}<span class="t-label">Today’s placeholder</span></div><div class="pv-btns"><p>Accepted, the new picture takes the place of the placeholder. Sent back, it returns to the queue with a note.</p><div class="btn">Accept</div><div class="btn quiet">Redo</div></div></div>`, PLAN, 'todo')}${arrow}
      ${step(7, 'What is still left', 'One bar for each class of picture. The first build needs about this many.', `<div class="pv-left">${meter('Cards', 'about 150')}${meter('Enemies', 'about 25')}${meter('Gear', 'about 45')}${meter('Places', '12')}${meter('Followers', 'not counted yet')}${meter('Events', 'not counted yet')}</div>
        <div class="pv-key"><span class="t-label">How a bar will read</span><div class="bar"><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i></div><div class="pv-legend"><span>Accepted</span><span>To review</span><span>To redo</span><span>Still to do</span></div></div>`, ['', 'Planned · every bar is empty today'], 'todo')}
    </div></div>
  ${pvTruth(`The five data files exist. The classes, the sizes a picture is painted at, the frame text and the subject line of ${foe} are from <i>art/pipeline</i> as written so far, where a list builder and a kit for choosing the style are being prepared. The sizes of the first build are its planned ones.`,
    `Everything from the queue onward is a plan: no picture has been painted, no style is chosen, and the screens for import and review do not exist. The names in the queue are real enemies, used as examples. The bars are empty because nothing is accepted yet; the key shows how they will read, not a measure.`)}`); };
