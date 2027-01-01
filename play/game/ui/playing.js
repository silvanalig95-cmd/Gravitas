// What is playing now, in the window of the sound levels (ui/sound.js): the piece of music and the ambience, by name, with Skip, "Mark for review",
// and "Flag for removal". A flagged one is not heard any more. The marks are kept by the Art Studio, which also serves the game when it is
// started with "Play Gravitas.cmd" (POST /api/sound/mark, sound/marks.json); there they are worked through on the page "Sounds". A game opened
// in another way can skip, and says why it cannot mark.
//
//   GamePlaying.mount(host)     puts the part into the window; returns { open, close }
//   GamePlaying.marks           what is marked: { "amb-heath__101": "out", "music/moorland": "review" }
(function (root) {
  'use strict';
  const doc = root.document, NEED = [0, 8, 0], served = () => /^https?:$/.test((root.location || {}).protocol || '') && root.location.pathname.startsWith('/repo/');
  const PLACE = { heath: 'Heath', forest: 'Old forest', marsh: 'Marsh and ferry', mountain: 'Mountain pass', sea: 'Coast', ice: 'Ice road', catacomb: 'Catacomb', mine: 'Mine', battlefield: 'Old battlefield', hall: 'Fallen hall', rain: 'Rain', town: 'Town by day', village: 'Village', tavern: 'Tavern', camp: 'Camp at night', siege: 'Siege', plague: 'Fever in the land', shrine: 'Shrine' };
  const marks = {}, Q = () => root.GameSound, M = () => root.GameMusic && root.GameMusic.any() ? root.GameMusic : null, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  // the Studio: asked once whether it is there and new enough, and which marks it holds
  let studio = null;
  const ask = () => studio || (studio = !served() ? Promise.resolve(false) : root.fetch('/api/ping').then(r => r.json()).then(a => { const v = String(a.version || '').split('.').map(Number); for (let i = 0; i < 3; i++) if ((v[i] || 0) !== NEED[i]) return (v[i] || 0) > NEED[i]; return true; }).catch(() => false));
  const put = (key, out) => { if (key.startsWith('music/')) { if (M()) M().drop(key.slice(6), out); } else if (Q()) Q().drop(key, out); };
  function read() { if (!served()) return; ask().then(ok => ok && root.fetch('/repo/sound/marks.json').then(r => r.ok ? r.json() : {}).then(l => { for (const k in l) if (l[k] && l[k].mark) { marks[k] = l[k].mark; if (l[k].mark === 'out') put(k, true); } })).catch(() => { /* none are known */ }); }
  const send = (key, mark) => root.fetch('/api/sound/mark', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, mark }) }).then(r => r.json()).catch(() => ({ ok: false, message: 'The Art Studio does not answer. Nothing was marked.' }));

  function playing() { const out = []; const m = M() && M().now(), a = Q() && Q().ambience;
    if (m) out.push(m.piece ? { kind: 'music', name: 'Music', key: 'music/' + m.piece.id, title: m.piece.title, by: m.piece.by, at: m.at, long: m.long, skip: true } : { kind: 'music', name: 'Music', rest: true, skip: !!m.mood });
    if (a) { const key = a.file ? a.file.replace(/\.\w+$/, '') : null, id = a.id ? a.id.replace(/^amb-/, '') : ''; out.push(key ? { kind: 'amb', name: 'Ambience', key, title: PLACE[id] || id, by: `Recording ${key.split('__')[1]}${a.of > 1 ? `, one of ${a.of} for this place` : ''}`, skip: a.of > 1 } : { kind: 'amb', name: 'Ambience', none: true }); }
    return out; }

  function mount(host) { const st = doc.createElement('style'); st.textContent = `.nowp { display: grid; gap: 12px; padding-top: 12px; margin-top: 2px; border-top: 1px solid var(--accd); } .nowp[hidden] { display: none; } .nowp h5 { margin: 0; font: 600 12px Cinzel, Georgia, serif; letter-spacing: .14em; text-transform: uppercase; color: var(--acc); }
.nowp .one { display: grid; gap: 2px; } .nowp .what { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; } .nowp .what b { font-weight: 500; font-size: 18px; color: #f0e9d8; line-height: 1.2; } .nowp .what span, .nowp .by { font-size: 14px; color: #9a968b; } .nowp .what span { white-space: nowrap; font-variant-numeric: tabular-nums; }
.nowp .bar { height: 2px; background: #2c323c; margin: 4px 0 1px; } .nowp .bar i { display: block; height: 100%; background: var(--acc); } .nowp .do { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; } #sndp .nowp button { padding: 4px 9px; font-size: 12px; } #sndp .nowp button[disabled] { opacity: .38; cursor: default; border-color: var(--accd); }
#sndp .nowp button.on { color: #171b22; background: var(--acc); border-color: var(--acc); } .nowp .said { font-size: 14px; line-height: 1.35; color: #cfc8b6; } .nowp .said button { margin-left: 8px; }`; doc.head.appendChild(st);
    const box = doc.createElement('div'); box.className = 'nowp'; host.append(box); let able = null, said = null, clock = null, sig = '';
    function draw() { const l = playing(); box.hidden = !l.length; if (!l.length) return;
      const html = '<h5>Playing now</h5>' + l.map(x => { const mk = x.key && marks[x.key], no = !x.key || !able ? ' disabled' : '';
        return `<div class="one"><div class="what"><b>${x.none ? 'No ambience here' : x.rest ? 'The next piece is about to begin' : esc(x.title)}</b>${x.long ? `<span>${time(x.at)} / ${time(x.long)}</span>` : ''}</div><div class="by">${x.name}${x.by ? ' · ' + esc(x.by) : ''}</div>${x.long ? `<div class="bar"><i style="width:${Math.min(100, x.at / x.long * 100).toFixed(1)}%"></i></div>` : ''}${x.none ? '' : `<div class="do"><button type="button" data-np="skip:${x.kind}"${x.skip ? '' : ' disabled'}>${x.rest ? 'Play one now' : 'Skip'}</button>${x.rest ? '' : `<button type="button" data-np="review:${x.key}"${no}${mk === 'review' ? ' class="on" aria-pressed="true"' : ''}>${mk === 'review' ? 'Marked for review' : 'Mark for review'}</button><button type="button" data-np="out:${x.key}"${no}>Flag for removal</button>`}</div>`}</div>`; }).join('')
        + (said ? `<div class="said">${esc(said.text)}${said.key ? `<button type="button" data-np="undo:${said.key}">Undo</button>` : ''}</div>` : '') + (able === false ? '<div class="said">To mark a recording, start the game with “Play Gravitas.cmd”.</div>' : '');
      const has = doc.activeElement && box.contains(doc.activeElement) ? doc.activeElement.dataset.np : null; if (html === sig) return; sig = html; box.innerHTML = html; if (has) { const b = [...box.querySelectorAll('button')].find(b => b.dataset.np === has); if (b) b.focus({ preventScroll: true }); } }
    box.addEventListener('click', async e => { const b = e.target.closest('button[data-np]'); if (!b || b.disabled) return; const i = b.dataset.np.indexOf(':'), what = b.dataset.np.slice(0, i), of = b.dataset.np.slice(i + 1);
      if (what === 'skip') { said = null; if (of === 'music') M().skip(); else Q().skip(); draw(); return void root.setTimeout(draw, 1300); }
      const name = (playing().find(x => x.key === of) || (said && said.key === of && said) || {}).title || of, mark = what === 'undo' ? '' : what === 'review' && marks[of] === 'review' ? '' : what, was = marks[of], a = await send(of, mark);
      if (!a.ok) said = { text: a.message || 'Nothing was marked.' }; else { if (mark) marks[of] = mark; else delete marks[of]; if (mark === 'out') put(of, true); else if (was === 'out') put(of, false); said = mark === 'out' ? { text: `“${name}” is flagged for removal and is not played any more.`, key: of, title: name } : what === 'undo' ? { text: `“${name}” is played again.` } : null; } draw(); root.setTimeout(draw, 1300); });
    return { open() { said = null; draw(); if (able == null) ask().then(v => { able = v; draw(); }); root.clearInterval(clock); clock = root.setInterval(draw, 1000); }, close() { root.clearInterval(clock); clock = null; } }; }

  root.GamePlaying = { mount, marks, playing };
  if (doc) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', read); else read(); }
})(typeof window !== 'undefined' ? window : globalThis);
