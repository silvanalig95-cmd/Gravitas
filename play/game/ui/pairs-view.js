// Gravitas — the choice of a character in the Gauntlet (read by ui/gauntlet-view.js). The player chooses two schools, and the character who belongs to them appears: one of those with a story of their own
// (data.heroes) or one of those made for a pair of schools (data.pairs, design/characters). Under the schools stands the roster: all of them, or all with one of the two schools.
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
  const list = () => { const t = two(), w = t.length < 2 ? t[0] : ui.with && t.includes(ui.with) ? ui.with : null; return { w, ids: everybody().filter(id => !w || R.heroOf(id).schools.includes(w)).sort((a, b) => order(a) - order(b)) }; };
  ui.ids = () => ui.mode === 'gauntlet' ? list().ids : heroes();

  // ---- the faces of the roster: cut out of the large paintings once, when they come into view, and kept small ----
  const FACE = new Map(), SIDE = 78; let wait = [], busy = 0;
  const hold = (a, b, part, top) => { a /= 1000; b /= 1000; const s = top && b - a > part * .94 ? a - part * .05 : (a + b - part) / 2; return Math.max(0, Math.min(1 - part, s)); };   // as in kit.js: the figure stays in view
  function cutFace(id) { const f = K.final('hero/' + id, 'roster'); if (!f) return Promise.resolve(null); const i = new Image(); i.src = f.src; return i.decode().then(() => { const px = Math.round(SIDE * Math.min(2, (root.devicePixelRatio || 1) * 1.15)), iw = i.naturalWidth, ih = i.naturalHeight, s = iw / 1.45, b = f.box, sx = b ? iw * hold(b[0], b[2], s / iw) : (iw - s) / 2, sy = b ? ih * hold(b[1], b[3], s / ih, true) : .2 * (ih - s);
      let src = i, x = sx, y = sy, w = s; for (let n = s / 2; n > px * 1.1; n /= 2) { const c = doc.createElement('canvas'); c.width = c.height = Math.round(n); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, w, w, 0, 0, c.width, c.height); src = c; x = y = 0; w = c.width; }
      const c = doc.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, w, w, 0, 0, px, px);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#e6d9ba'; g.fillRect(0, 0, px, px); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .06; g.fillStyle = '#1b150d'; g.fillRect(0, 0, px, px); return c; }).catch(() => null); }
  const give = (box, c) => { if (box.isConnected && c && !box.contains(c)) { box.textContent = ''; box.appendChild(c); } };
  function next() { while (busy < 3 && wait.length) { const box = wait.shift(), id = box.dataset.face; if (!box.isConnected) continue; if (FACE.has(id)) { give(box, FACE.get(id)); continue; } busy++; cutFace(id).then(c => { busy--; if (c) FACE.set(id, c); give(doc.contains(box) ? box : rv.querySelector(`[data-face="${id}"]`) || box, c); next(); }); } }
  function after() { const box = rv.querySelector('.pv-roster'); if (!box) return; box.scrollTop = ui.rosterTop || 0; const on = box.querySelector('.on'); if (on && ui.rosterSee !== false) { const a = on.offsetTop - box.offsetTop, h = on.offsetHeight; if (a < box.scrollTop) box.scrollTop = Math.max(0, a - 8); else if (a + h > box.scrollTop + box.clientHeight) box.scrollTop = a + h - box.clientHeight + 8; }
    box.addEventListener('scroll', () => { ui.rosterTop = box.scrollTop; }, { passive: true }); wait = [];
    const see = new root.IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { see.unobserve(e.target); const id = e.target.dataset.face; if (FACE.has(id)) give(e.target, FACE.get(id)); else wait.push(e.target); } next(); }, { root: box, rootMargin: '160px' });
    box.querySelectorAll('[data-face]').forEach(b => { const c = FACE.get(b.dataset.face); if (c) give(b, c); else see.observe(b); }); }

  // ---- the screen ----
  const sign = (s, cls) => `<span class="sbadge sc-${esc(s)}${cls ? ' ' + cls : ''}">${ic(v.schoolIc(s))}</span>`;
  const rival = s => { const t = two(); return t.length === 1 && s !== t[0] && !by()[key([s, t[0]])]; };
  function choice(tabs, kept) { const H = R.heroOf(ui.hero), t = two(), HH = parseFloat(rv.style.height) || 900, WW = parseFloat(rv.style.width) || 1600, ph = Math.round(Math.max(480, Math.min(WW < 1760 ? 540 : 660, HH * .7))), pw = Math.round(ph * 2 / 3), L = list(), open = t.length < 2, name = s => D.schools[s].name;
    const sch = s => `<button type="button" class="pv-s${t.includes(s) ? ' on' : ''}${rival(s) ? ' no' : ''}" aria-pressed="${t.includes(s)}"${rival(s) ? ' aria-disabled="true"' : ''} data-do="school:${s}"${K.tip(rival(s) ? { h: name(s), k: 'Not together with ' + name(s === 'foul' ? 'oath' : 'foul'), t: 'One Foul card turns every Oath card of the deck into a Broken Oath, a Burden that cannot be played.' } : { rvSchool: s })}>${sign(s)}<span>${esc(name(s))}</span></button>`;
    const tab = (k, word) => `<button type="button" class="pv-t${(L.w || 'all') === k ? ' on' : ''}" aria-pressed="${(L.w || 'all') === k}" data-do="with:${k}">${word}</button>`;
    const one = id => { const h = R.heroOf(id); return `<button type="button" class="pv-h${id === ui.hero && !open ? ' on' : ''}" aria-pressed="${id === ui.hero && !open}" data-do="hero:${id}"><span class="pv-f" data-face="${id}"></span><b>${esc(h.name)}</b><span class="pv-b">${h.schools.map(s => sign(s)).join('')}</span></button>`; };
    const about = s => `<div class="sch">${v.schoolBadge(s)}<div><b>${esc(name(s))}</b><span>${esc(D.schools[s].line || '')}</span></div></div>`;
    root.requestAnimationFrame(after);
    return `<div class="rv-title rv-choice pv"><header><h1>GRAVITAS</h1><span class="sub">${plural(everybody().length, 'character')}, one for every two schools</span>${tabs}</header>
      <div class="cbody"><div class="pv-left"><div class="pv-top"><span class="t-label">${open ? 'Choose a second school' : 'Choose two schools'}</span>${K.btn('Random', { quiet: true, cls: 'pv-any', attrs: 'data-do="anybody"' })}</div>
          <div class="pv-schools">${schools().map(sch).join('')}</div>
          <div class="pv-tabs">${open ? '' : tab('all', 'Everybody')}${t.map(s => tab(s, `With ${esc(name(s).replace(/^The /, 'the '))}`)).join('')}</div>
          <div class="pv-roster">${L.ids.map(one).join('')}</div></div>
        <div class="cpic${open ? ' dim' : ''}">${K.plate('hero', ui.hero, pw, ph)}</div>
        <div class="cabout" style="min-height:${ph}px"><div class="chead"><h2 style="font-size:${v.headSize(ui.hero)}px"><label class="gname" data-v="${esc(v.givenOf(ui.hero) || 'Name')}"${K.tip({ h: 'Your character’s name', t: 'Write a name of your own, or take one of those suggested. With no name, your character is simply ' + H.name + '.' })}><input id="rv-given" type="text" size="1" maxlength="16" value="${esc(v.givenOf(ui.hero))}" placeholder="Name" autocomplete="off" spellcheck="false" aria-label="Your character’s name"></label><span class="gwhat">${esc(v.whatOf(ui.hero))}</span></h2><p class="hline">${esc(H.line || '')}</p>${(H.names || []).length > 1 ? K.btn('Another name', { quiet: true, cls: 'gnew', attrs: 'data-do="rename"' }) : ''}</div>
          <div class="pv-sch">${H.schools.map(about).join('')}</div>
          <div class="pv-row"><div class="pv-vals"><span class="t-label">Attributes</span><span class="vals">${K.val('body', H.body, { tip: v.gl('health'), label: 'Health' })}${K.val('coin', H.coin, { tip: v.gl('coin'), label: 'coin' })}</span></div><div class="attrs">${Object.keys(R.ATTRS).map(a => `<span class="attr"${K.tip(v.attrTip(a))}>${ic(a)}<i>${esc(v.attrName(a).slice(0, 3))}</i><b>${H.attr[a] || 0}</b></span>`).join('')}</div></div>
          <div class="pv-row"><div class="t-label">${v.BEGINS}</div><div class="minis">${v.itemChips(H)}</div></div>
          <div class="pv-row"><div class="t-label">The first cards</div><div class="minis">${v.deckMinis(H)}</div></div>
          <div class="chard"><div class="t-label">What is hard</div><p class="hard">${esc(H.hard || '')}</p></div>
          <div class="cfoot"><div class="go">${kept || ''}${open ? '<p class="small pv-ask">Choose a second school, or somebody from the list.</p>' : K.btn(`Enter the Gauntlet as <span class="as">${esc(R.givenName(v.givenOf(ui.hero)) || H.name)}</span>`, { quiet: !!kept, attrs: 'data-do="begin"' })}</div></div></div></div></div>`; }

  // ---- what is clicked. Returns true where it was for this screen ----
  function act(k, a) { const t = two().slice();
    if (k === 'school') { if (t.includes(a)) { if (t.length < 2) return true; ui.two = t.filter(s => s !== a); ui.with = null; ui.rosterTop = 0; return true; }
      const l = t.length < 2 ? t : [t[1]]; let now = l.concat(a), id = by()[key(now)]; if (!id && t.length === 2) { now = [t[0], a]; id = by()[key(now)]; }   // the one chosen longer ago makes way, or the other where the new school cannot stand with it
      if (!id) return true; ui.two = now; ui.hero = id; ui.with = null; ui.rosterSee = true; return true; }
    if (k === 'with') { ui.with = a === 'all' ? null : a; ui.rosterTop = 0; ui.rosterSee = true; return true; }
    if (k === 'anybody') { const l = everybody().filter(id => id !== ui.hero); ui.hero = l[Math.floor(Math.random() * l.length)]; ui.two = null; ui.rosterSee = true; return true; }
    if (k === 'hero') { ui.two = R.heroOf(a).schools.slice(); ui.hero = a; ui.rosterSee = true; return true; }
    return false; }
  // between the two modes: the Journey knows only the characters with a story, and each mode keeps the one chosen there
  function mode(now) { ui.heroIn = ui.heroIn || {}; if (now === 'gauntlet') { ui.heroIn.journey = ui.hero; if (ui.heroIn.gauntlet) ui.hero = ui.heroIn.gauntlet; } else { ui.heroIn.gauntlet = ui.hero; if (!D.heroes[ui.hero]) ui.hero = ui.heroIn.journey && D.heroes[ui.heroIn.journey] ? ui.heroIn.journey : heroes()[0]; } ui.two = null; }
  return { choice, act, mode, everybody, by }; }
root.PairsView = { lay };
})(typeof window !== 'undefined' ? window : globalThis);
