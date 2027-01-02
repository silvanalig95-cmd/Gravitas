// Gravitas — the choice of a character in the Gauntlet (read by ui/gauntlet-view.js). The player chooses two schools, and the character who belongs to them appears: one of those with a story of their own
// (data.heroes) or one of those made for a pair of schools (data.pairs, design/characters). The painting stands large at the right, what one compares at the left, and the schools in a row along the foot,
// with schools that go well with the one chosen last. All characters together stand in a window of their own, to look through, to filter, and to search.
// The Journey keeps its own screen (run-view.js), because only the characters with a story can walk it.
(function (root) {
'use strict';
function lay(v) { const K = root.Kit, R = root.Run, { ui, D, esc, ic, plural, rv, doc } = v, heroes = () => Object.keys(D.heroes), pairs = () => Object.keys(D.pairs || {});
  const key = l => l.slice().sort().join('+'); let BY = null;
  const by = () => BY || (BY = Object.fromEntries(heroes().concat(pairs()).map(id => [key(R.heroOf(id).schools), id]))), everybody = () => { by(); return Object.values(BY); };
  const schools = () => Object.keys(D.schools).filter(s => everybody().some(id => R.heroOf(id).schools.includes(s)));
  const order = id => { const l = schools(), s = R.heroOf(id).schools.map(x => l.indexOf(x)).sort((a, b) => a - b); return s[0] * 100 + s[1]; };
  // ui.two: the schools that are lit, the one chosen longer ago first. Two of them always belong to the character that is shown; with one, a second is asked for
  function two() { const H = R.heroOf(ui.hero); if (!ui.two || (ui.two.length === 2 && by()[key(ui.two)] !== ui.hero)) ui.two = H.schools.slice(); return ui.two; }
  const sorted = () => everybody().slice().sort((a, b) => order(a) - order(b));
  ui.ids = () => ui.mode === 'gauntlet' ? sorted() : heroes();

  // ---- schools that go well together: by what their cards ask for and give (not by counted fights). Three for each school, and why ----
  const WELL = {
    oath: { counter: 'Many Vows ask for a round without lost Health. The Wall keeps you from losing any.', loft: 'Both play few cards, each at the right moment.', faith: 'Both stay away from Foul cards, and both get stronger the longer the fight lasts.' },
    counter: { rite: 'A Rite ripens as long as it is not broken. The Wall holds the blows off it.', company: 'The Wall guards you while your companions attack.', oath: 'Many Vows ask for a round without lost Health. The Wall keeps you from losing any.' },
    quick: { bleed: 'Cheap attacks leave Effort over for cards that put Bleed on the enemy.', loft: 'Many cheap cards, and then the one that counts because it was the last.', tempo: 'The Reader draws cards, and cheap cards want to be drawn.' },
    foul: { curse: 'Hex works on while you wait for the round in which the enemy shows no attack.', quick: 'Cheap cards fill the rounds in which a Foul card would be wasted.', tempo: 'The Reader shows you when the enemy will not attack.' },
    faith: { tempo: 'More cards drawn, more Litany cards played.', company: 'Companions deal the damage while the Litany grows.', counter: 'The Wall gives the Litany the rounds it needs.' },
    blood: { heavy: 'You pay with Health what the expensive attacks cost in Effort.', wolf: 'Both are strongest when you are hurt.', curse: 'You spend Health early, and Hex ends the fight before it runs out.' },
    bleed: { quick: 'Cheap attacks leave Effort over for cards that put Bleed on the enemy.', counter: 'Bleed takes Health when the enemy attacks, and The Wall bears the attack.', fear: 'Bleed brings the enemy down to where Fear breaks it.' },
    nerve: { heavy: 'You keep the great blow in your hand until the right round.', tempo: 'The Reader tells you what to keep for the next round.', counter: 'You guard with few cards and keep the others.' },
    heavy: { nerve: 'You keep the great blow in your hand until the right round.', blood: 'You pay with Health what the expensive attacks cost in Effort.', fear: 'One great blow, and the enemy is where Fear breaks it.' },
    fear: { heavy: 'One great blow, and the enemy is where Fear breaks it.', curse: 'Hex brings the enemy down, and Fear breaks it sooner.', bleed: 'Bleed brings the enemy down to where Fear breaks it.' },
    curse: { rite: 'Hex and a Rite both work on by themselves. You only have to hold out.', counter: 'Hex deals the damage, and your cards are free for Guard.', fear: 'Hex brings the enemy down, and Fear breaks it sooner.' },
    tempo: { foul: 'The Reader shows you when the enemy will not attack.', nerve: 'The Reader tells you what to keep for the next round.', faith: 'More cards drawn, more Litany cards played.' },
    company: { counter: 'The Wall guards you while your companions attack.', rite: 'Allies, companions, and a Rite: much happens without your own attacks.', faith: 'Companions deal the damage while the Litany grows.' },
    loft: { quick: 'Many cheap cards, and then the one that counts because it was the last.', oath: 'Both play few cards, each at the right moment.', counter: 'Guard first, and the stroke that closes the round.' },
    rite: { counter: 'A Rite ripens as long as it is not broken. The Wall holds the blows off it.', curse: 'Hex and a Rite both work on by themselves. You only have to hold out.', company: 'Allies, companions, and a Rite: much happens without your own attacks.' },
    wolf: { blood: 'Both are strongest when you are hurt.', bleed: 'The wolf opens wounds, and the human keeps them open.', quick: 'In wolf form many attacks come one after the other.' },
    still: { curse: 'What you pour works slowly, and so does Hex.', counter: 'The Wall gives the kettle the rounds it needs.', blood: 'The kettle gives back the Health you pay.' },
    bones: { nerve: 'You keep the cards that wait for the right throw.', quick: 'Many cards, many throws.', tempo: 'More cards drawn, more throws to choose from.' } };
  const well = s => Object.entries(WELL[s] || {}).filter(([x]) => by()[key([s, x])]);

  // ---- what the character begins with: one thing that always belongs to them, and one the player chooses ----
  const thing = id => D.traits[id] || D.gear[id] || D.followers[id], spec = id => D.traits[id] ? { rvTrait: id } : D.gear[id] ? { rvGear: id } : { rvFollower: id };
  const body = id => String(thing(id).text || '').split('\n').map(t => `<span>${K.rich(t.replace(/^> /, ''), { tips: false })}</span>`).join('');
  function things(H) { const on = v.itemOn(ui.hero), L = (H.items || []).filter(thing), tile = (id, cls, attrs) => `<${attrs ? 'button type="button"' : 'div'} class="pv-it${cls}"${attrs || ''}${K.tip(spec(id))}><b>${ic(v.itemIc(id))}${esc(thing(id).name)}</b><span class="pv-fx">${body(id)}</span></${attrs ? 'button' : 'div'}>`;
    return `<div class="pv-row pv-begin"><div class="pv-heads"><span class="t-label">Always begins with</span><span class="t-label cone">Choose one more</span></div>
      <div class="pv-things">${H.always && thing(H.always) ? tile(H.always, ' fix') : ''}<div class="pv-opts n${L.length}">${L.map(id => tile(id, id === on ? ' on' : '', ` aria-pressed="${id === on}" data-do="item:${id}"`)).join('')}</div></div></div>`; }

  // ---- the painting: one large picture that stays in the page from one drawing of the screen to the next, and changes softly when another is chosen ----
  const stage = doc.createElement('div'); stage.className = 'pv-stage'; let shown = null;
  // the picture fills the width it has, but never shows less than about two thirds of itself; the head stays in view (the figure's box, data/focus.js)
  function setPaint(img, box, w, h) { const a = img.naturalWidth / img.naturalHeight || 2 / 3, H1 = Math.min(w / a, h * 1.6), W1 = H1 * a, top = box ? box[1] / 1000 * H1 : H1 * .1, y = Math.max(h - H1, Math.min(0, h * .12 - top));
    img.style.cssText = `width:${W1.toFixed(1)}px;height:${H1.toFixed(1)}px;right:0;top:${y.toFixed(1)}px`; }
  function paint() { const box = rv.querySelector('.pv-paint'); if (!box) return; box.appendChild(stage); const w = box.clientWidth, h = box.clientHeight, f = K.picture('hero', ui.hero, 'choice'), now = `${f.src}|${w}x${h}`; stage.classList.toggle('dim', two().length < 2); if (shown === now) return; const first = !shown || !stage.firstChild; shown = now; if (!f.src) { stage.textContent = ''; return; }
    const i = new Image(); i.src = f.src; i.alt = ''; (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => { if (shown !== now) return; setPaint(i, f.box, w, h); const old = [...stage.children]; stage.appendChild(i); if (first || root.matchMedia('(prefers-reduced-motion: reduce)').matches) { i.className = 'in'; old.forEach(x => x.remove()); } else { void i.offsetWidth; i.className = 'in'; root.setTimeout(() => old.forEach(x => x.remove()), 420); } }); }

  // ---- the window with all characters. Its faces are cut out of the large paintings once, when they come into view, and kept small ----
  const FACE = new Map(), FW = 176, FH = 236, PLAYED = 'gravitas-gauntlet-played', all = { w: null, q: '', other: false, fresh: false, top: 0 }; let wait = [], busy = 0;
  const played = () => { try { const l = JSON.parse(root.localStorage.getItem(PLAYED) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  const begun = id => { try { root.localStorage.setItem(PLAYED, JSON.stringify([...new Set(played().concat(id))])); } catch (e) { /* no storage here: nobody counts as played */ } };
  const hold = (a, b, part, top) => { a /= 1000; b /= 1000; const s = top && b - a > part * .94 ? a - part * .05 : (a + b - part) / 2; return Math.max(0, Math.min(1 - part, s)); };   // as in kit.js: the figure stays in view
  function cutFace(id) { const f = K.picture('hero', id, 'roster'); if (!f.src) return Promise.resolve(null); const i = new Image(); i.src = f.src; return i.decode().then(() => { const px = Math.round(FW * Math.min(2, (root.devicePixelRatio || 1) * 1.1)), py = Math.round(px * FH / FW), iw = i.naturalWidth, ih = i.naturalHeight, sw = Math.min(iw / 1.1, ih / 1.1 * FW / FH), sh = sw * FH / FW, b = f.box, sx = b ? iw * hold(b[0], b[2], sw / iw) : (iw - sw) / 2, sy = b ? ih * hold(b[1], b[3], sh / ih, true) : .1 * (ih - sh);
      let src = i, x = sx, y = sy, w = sw, h = sh; for (let n = sw / 2; n > px * 1.1; n /= 2) { const c = doc.createElement('canvas'); c.width = Math.round(n); c.height = Math.round(n * FH / FW); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, w, h, 0, 0, c.width, c.height); src = c; x = y = 0; w = c.width; h = c.height; }
      const c = doc.createElement('canvas'); c.width = px; c.height = py; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, w, h, 0, 0, px, py); return c; }).catch(() => null); }
  const give = (box, c) => { if (box.isConnected && c && !box.contains(c)) { box.textContent = ''; box.appendChild(c); } };
  function next() { while (busy < 3 && wait.length) { const box = wait.shift(), id = box.dataset.face; if (!box.isConnected) continue; if (FACE.has(id)) { give(box, FACE.get(id)); continue; } busy++; cutFace(id).then(c => { busy--; if (c) FACE.set(id, c); give(doc.contains(box) ? box : rv.querySelector(`[data-face="${id}"]`) || box, c); next(); }); } }
  const human = id => !((D.pairs[id] || {}).people);
  // the filters act on the tiles that stand there, so that the list keeps its place and the search field its caret
  function sift() { const w = rv.querySelector('.pv-all'); if (!w) return; const q = all.q.trim().toLowerCase(), was = played(); let n = 0;
    for (const t of w.querySelectorAll('.pv-h')) { const id = t.dataset.id, H = R.heroOf(id), ok = (!all.w || H.schools.includes(all.w)) && (!all.other || !human(id)) && (!all.fresh || !was.includes(id)) && (!q || `${H.name} ${H.schools.map(s => D.schools[s].name).join(' ')}`.toLowerCase().includes(q)); t.classList.toggle('off', !ok); if (ok) n++; }
    for (const b of w.querySelectorAll('[data-do^="alls:"]')) { const on = b.dataset.do === 'alls:' + all.w; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } for (const k of ['other', 'fresh']) { const b = w.querySelector(`[data-do="allf:${k}"]`); b.classList.toggle('on', all[k]); b.setAttribute('aria-pressed', all[k]); }
    w.querySelector('.pv-count').textContent = `${n}${all.w ? ` with ${D.schools[all.w].name.replace(/^The /, 'the ')}` : ''}${n === everybody().length ? ', one for every two schools' : ''}`; w.querySelector('.pv-none').hidden = n > 0; }
  function everyone() { const one = id => { const h = R.heroOf(id); return `<button type="button" class="pv-h${id === ui.hero ? ' on' : ''}" aria-pressed="${id === ui.hero}" data-id="${id}" data-do="hero:${id}"><span class="pv-f" data-face="${id}"></span><span class="pv-hn"><span class="pv-b">${h.schools.map(s => sign(s)).join('')}</span><b>${esc(h.name)}</b></span></button>`; };
    const f = (k, word, t) => `<button type="button" class="pv-chip" data-do="allf:${k}"${K.tip({ h: word, t })}>${word}</button>`;
    return `<div class="pv-veil" data-do="allshut"></div><section class="pv-all" role="dialog" aria-label="All characters"><header><h2>All characters</h2><span class="pv-count"></span><input id="pv-q" type="text" maxlength="30" value="${esc(all.q)}" placeholder="Search a name or a school" autocomplete="off" spellcheck="false" aria-label="Search">${K.btn('Close', { quiet: true, attrs: 'data-do="allshut"' })}</header>
      <div class="pv-sift">${schools().map(s => `<button type="button" class="pv-fs" data-do="alls:${s}"${K.tip({ rvSchool: s })}>${sign(s)}</button>`).join('')}<span class="gap"></span>${f('other', 'Not human', 'Giants, Knocker-folk, the Fair, and others.')}${f('fresh', 'Not yet played', 'Characters with whom you have not entered the Gauntlet yet.')}</div>
      <div class="pv-tiles">${sorted().map(one).join('')}<p class="pv-none" hidden>Nobody here fits. Take one of the filters away.</p></div></section>`; }
  function faces() { const box = rv.querySelector('.pv-tiles'); if (!box) return; sift(); if (all.see) { all.see = false; const on = box.querySelector('.on:not(.off)'); all.top = on ? Math.max(0, on.offsetTop - box.offsetTop - 20) : 0; } box.scrollTop = all.top; box.addEventListener('scroll', () => { all.top = box.scrollTop; }, { passive: true }); wait = [];
    const see = new root.IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { see.unobserve(e.target); const id = e.target.dataset.face; if (FACE.has(id)) give(e.target, FACE.get(id)); else wait.push(e.target); } next(); }, { root: box, rootMargin: '200px' });
    box.querySelectorAll('[data-face]').forEach(b => { const c = FACE.get(b.dataset.face); if (c) give(b, c); else see.observe(b); });
    const q = rv.querySelector('#pv-q'); q.addEventListener('input', e => { e.stopPropagation(); all.q = q.value; box.scrollTop = 0; sift(); }); }
  doc.addEventListener('keydown', e => { if (e.key !== 'Escape' || !ui.pvAll || !rv.querySelector('.pv-all')) return; e.preventDefault(); e.stopImmediatePropagation(); ui.pvAll = false; K.tip.hide(); v.render(); }, true);

  // ---- the screen ----
  const sign = (s, cls) => `<span class="sbadge sc-${esc(s)}${cls ? ' ' + cls : ''}">${ic(v.schoolIc(s))}</span>`;
  const rival = s => { const t = two(); return t.length === 1 && s !== t[0] && !by()[key([s, t[0]])]; };
  function choice(tabs, kept) { const H = R.heroOf(ui.hero), t = two(), open = t.length < 2, name = s => D.schools[s].name, last = t[t.length - 1], W = well(last), low = s => esc(name(s).replace(/^The /, 'the ').replace(/^A /, 'a '));
    const sch = s => `<button type="button" class="pv-s${t.includes(s) ? ' on' : ''}${rival(s) ? ' no' : ''}${!t.includes(s) && W.some(([x]) => x === s) ? ' well' : ''}" aria-pressed="${t.includes(s)}"${rival(s) ? ' aria-disabled="true"' : ''} data-do="school:${s}"${K.tip(rival(s) ? { h: name(s), k: 'Not together with ' + name(s === 'foul' ? 'oath' : 'foul'), t: 'One Foul card turns every Oath card of the deck into a Broken Oath, a Burden that cannot be played.' } : { rvSchool: s })}>${sign(s)}<span>${esc(name(s))}</span></button>`;
    const about = s => `<div class="sch">${v.schoolBadge(s)}<div><b>${esc(name(s))}</b><span>${esc(D.schools[s].line || '')}</span></div></div>`;
    return `<div class="rv-title rv-choice pv${open ? ' open' : ''}"><div class="pv-paint"></div>
      <header><h1>GRAVITAS</h1>${tabs}<span class="pv-tools">${K.btn('Random', { quiet: true, cls: 'pv-any', attrs: 'data-do="anybody"' })}${K.btn(`All ${everybody().length} characters`, { quiet: true, cls: 'pv-every', attrs: 'data-do="allopen"' })}</span></header>
      <div class="cabout"><div class="chead"><h2 style="font-size:${v.headSize(ui.hero)}px"><label class="gname" data-v="${esc(v.givenOf(ui.hero) || 'Name')}"${K.tip({ h: 'Your character’s name', t: 'Write a name of your own, or take one of those suggested. With no name, your character is simply ' + H.name + '.' })}><input id="rv-given" type="text" size="1" maxlength="16" value="${esc(v.givenOf(ui.hero))}" placeholder="Name" autocomplete="off" spellcheck="false" aria-label="Your character’s name"></label><span class="gwhat">${esc(v.whatOf(ui.hero))}</span></h2><p class="hline">${esc(H.line || '')}</p>${(H.names || []).length > 1 ? K.btn('Another name', { quiet: true, cls: 'gnew', attrs: 'data-do="rename"' }) : '<span></span>'}<div class="vals">${K.val('body', H.body, { tip: v.gl('health'), label: 'Health' })}${K.val('coin', H.coin, { tip: v.gl('coin'), label: 'coin' })}</div></div>
        <div class="pv-sch">${H.schools.map(about).join('')}</div>
        <div class="pv-mid"><div class="pv-row"><span class="t-label">Attributes</span><div class="attrs">${Object.keys(R.ATTRS).map(a => `<span class="attr"${K.tip(v.attrTip(a))}>${ic(a)}<i>${esc(v.attrName(a).slice(0, 3))}</i><b>${H.attr[a] || 0}</b></span>`).join('')}</div></div>
          <div class="pv-row"><span class="t-label">The first cards</span><div class="minis">${v.deckMinis(H)}</div></div></div>
        ${things(H)}
        <div class="chard"><p class="hard"><b>What is hard</b> ${esc(H.hard || '')}</p></div></div>
      <div class="pv-go">${kept || ''}${open ? '<p class="pv-ask">Choose a second school below</p>' : K.btn(`Enter the Gauntlet <span class="as">as ${esc(R.givenName(v.givenOf(ui.hero)) || H.name)}</span>`, { quiet: !!kept, attrs: 'data-do="begin"' })}</div>
      <footer class="pv-foot"><div class="pv-say"><span class="t-label">${open ? 'Choose a second school' : 'Choose two schools'}</span>${W.length ? `<span class="pv-well">Goes well with ${low(last)}: ${W.map(([x, why]) => `<button type="button" data-do="couple:${last}+${x}"${K.tip({ h: `${name(last)} and ${low(x)}`, k: R.heroOf(by()[key([last, x])]).name, t: why })}>${esc(name(x))}</button>`).join('<i>·</i>')}</span>` : ''}</div><div class="pv-schools">${schools().map(sch).join('')}</div></footer>${ui.pvAll ? everyone() : ''}</div>`; }
  // after the page is drawn: the painting goes back to its place, and the window gets its faces
  function placed() { paint(); if (ui.pvAll) faces(); }

  // ---- what is clicked. Returns true where it was for this screen and the screen is to be drawn again, 'still' where it is not ----
  function act(k, a) { const t = two().slice(), show = l => { const id = by()[key(l)]; if (!id) return false; ui.two = l; ui.hero = id; return true; };
    if (k === 'school') { if (t.includes(a)) { if (t.length > 1) ui.two = t.filter(s => s !== a); return true; }
      if (!show((t.length < 2 ? t : [t[1]]).concat(a)) && t.length === 2) show([t[0], a]); return true; }   // the one chosen longer ago makes way, or the other where the new school cannot stand with it
    if (k === 'couple') { show(a.split('+')); return true; }
    if (k === 'anybody') { const l = everybody().filter(id => id !== ui.hero); ui.hero = l[Math.floor(Math.random() * l.length)]; ui.two = null; v.anyItem(ui.hero); return true; }
    if (k === 'hero') { ui.two = R.heroOf(a).schools.slice(); ui.hero = a; ui.pvAll = false; return true; }
    if (k === 'allopen') { ui.pvAll = all.see = true; return true; } if (k === 'allshut') { ui.pvAll = false; return true; }
    if (k === 'alls') { all.w = all.w === a ? null : a; rv.querySelector('.pv-tiles').scrollTop = 0; sift(); return 'still'; } if (k === 'allf') { all[a] = !all[a]; rv.querySelector('.pv-tiles').scrollTop = 0; sift(); return 'still'; }
    return false; }
  // between the two modes: the Journey knows only the characters with a story, and each mode keeps the one chosen there
  function mode(now) { ui.pvAll = false; ui.heroIn = ui.heroIn || {}; if (now === 'gauntlet') { ui.heroIn.journey = ui.hero; if (ui.heroIn.gauntlet) ui.hero = ui.heroIn.gauntlet; } else { ui.heroIn.gauntlet = ui.hero; if (!D.heroes[ui.hero]) ui.hero = ui.heroIn.journey && D.heroes[ui.heroIn.journey] ? ui.heroIn.journey : heroes()[0]; } ui.two = null; }
  return { choice, act, mode, everybody, by, placed, begun, ACTS: ['school', 'couple', 'anybody', 'hero', 'allopen', 'allshut', 'alls', 'allf'] }; }
root.PairsView = { lay };
})(typeof window !== 'undefined' ? window : globalThis);
