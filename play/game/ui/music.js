// The music. Pieces by people who composed and produced them (sound/music, sound/CREDITS.md); the Art Studio writes the list the game reads
// (window.GRAVITAS_MUSIC, sound/music/manifest.js), and each piece says where it may be heard: title, road, fight, great, gauntlet, death.
//
// The one rule, so that the music never changes from place to place (the designer's rule, 31 December): a piece plays to its end. An event, a town,
// a camp, or a fight on the road changes nothing. Only a great fight (a lord, a rival, a pursuer) and your death break a piece off. When a piece
// has ended there is a rest, and the next one is chosen for where you are then. After a great fight the piece it broke off goes on where it stopped.
//
//   GameMusic.scene(mood)      where the player is now (ui/sound.js: look)
//   GameMusic.level(v)         how loud, 0 to 1; at 0 it stands still (ui/sound.js: level)
//   GameMusic.wake()           the page may be heard from now on
//   GameMusic.skip()           on to the next piece
//   GameMusic.now()            what is playing, or how long the rest still lasts
//   GameMusic.drop(id)         this piece is not played any more in this sitting; false takes that back: drop(id, false)
//
// It needs no part of the sound module: a piece is an <audio> element that streams its file, so a long piece costs no memory.
(function (root) {
  'use strict';
  const doc = root.document, BASE = root.GRAVITAS_MUSIC_BASE || '../../sound/music/', all = () => (root.GRAVITAS_MUSIC && root.GRAVITAS_MUSIC.pieces) || [];
  const KEY = 'gravitas.music', LOUD = -5;                                     // the pieces are all equally loud (-20 LUFS); so much quieter they lie under the rest, in decibels
  const REST = { title: [5, 9], road: [25, 60], fight: [5, 9], great: [1, 2], gauntlet: [15, 35], death: [6, 10] }, FIRST = { title: .6, road: 9, fight: 1.5, great: .9, gauntlet: 6, death: 1.4 };   // seconds: between two pieces; before the first one
  const IN = { title: 2, road: 3, fight: 1.2, great: .8, gauntlet: 2, death: 2.5 }, OUT = { great: 1.8, death: 1.6, after: 4.5, skip: .7, off: .4 }, HOLD = 25;   // how fast a piece comes in and goes out; a piece with less than HOLD seconds left is not taken up again
  const BREAKS = new Set(['great', 'death']), FALLBACK = { great: ['fight'], gauntlet: ['road'], death: ['title', 'road'], title: ['road'], fight: ['road'], road: [] };

  let mood = null, loud = 0, awake = false, cur = null, held = null, due = 0, timer = null, fails = 0, first = true; const gone = new Set(), dying = new Set();
  let heard = []; try { const k = JSON.parse(root.localStorage.getItem(KEY) || '[]'); if (Array.isArray(k)) heard = k.filter(x => typeof x === 'string'); } catch (e) { /* no store here */ }
  const clock = () => root.performance.now() / 1000, between = ([a, b]) => a + Math.random() * (b - a), hidden = () => !!(doc && doc.hidden), may = () => awake && loud > 0 && !hidden();

  // Which piece comes next: one for this place that has not been heard for the longest time, so that no piece returns before most others have had their turn.
  const fit = m => all().filter(p => p.moods.includes(m) && !gone.has(p.id));
  const own = m => [m, ...FALLBACK[m] || []].some(k => fit(k).length);          // is there anything to play here at all? A great fight without music of its own leaves the road's piece alone
  function choose(m) { let l = fit(m); for (const k of FALLBACK[m] || []) { if (l.length) break; l = fit(k); } if (!l.length) return null;
    const last = p => heard.lastIndexOf(p.id), old = l.slice().sort((a, b) => last(a) - last(b)), fresh = old.filter(p => last(p) < 0), from = fresh.length ? fresh : old.slice(0, Math.max(1, Math.ceil(l.length * .4))); return from[Math.floor(Math.random() * from.length)]; }
  const note = id => { heard = heard.filter(x => x !== id); heard.push(id); heard = heard.slice(-80); try { root.localStorage.setItem(KEY, JSON.stringify(heard)); } catch (e) { /* remembered as long as the page */ } };

  // One piece: an audio element and how far its fade has come (0 to 1). What is heard is the fade times the level times the piece's own gain.
  const top = v => Math.max(0, Math.min(1, v)), put = P => { P.el.volume = top(P.at * P.at * loud * Math.pow(10, (LOUD + (P.piece.gain || 0)) / 20)); };
  function fade(P, to, secs, then) { P.to = to; P.step = secs > 0 ? 1 / secs : 1e9; P.then = then || null; move(); }
  let mover = null, stamp = 0;
  function move() { if (mover) return; stamp = clock(); mover = root.setInterval(() => { const t = clock(), dt = Math.min(.25, t - stamp); stamp = t; let busy = false;
      for (const P of [cur, ...dying]) { if (!P || P.at === P.to) continue; const d = P.step * dt; P.at = P.at < P.to ? Math.min(P.to, P.at + d) : Math.max(P.to, P.at - d); put(P); if (P.at === P.to) { const f = P.then; P.then = null; if (f) f(); } else busy = true; }
      if (!busy) { root.clearInterval(mover); mover = null; } }, 40); }
  function sound(P) { const r = P.el.play(); if (r && r.catch) r.catch(e => { if (e && e.name === 'NotAllowedError') awake = false; }); }   // a browser that wants a click first: tried anew at the next one (wake)
  function start(piece, m, from) { const el = new root.Audio(), P = { piece, mood: m, el, at: 0, to: 0, step: 1, then: null, dead: false }; el.preload = 'auto'; el.src = BASE + encodeURIComponent(piece.file); cur = P; due = 0; note(piece.id); put(P);
    el.addEventListener('ended', () => { if (cur !== P || P.dead) return; cur = null; fails = 0; rest(between(REST[mood] || REST.road)); });
    el.addEventListener('playing', () => { fails = 0; });
    el.addEventListener('error', () => { if (P.dead || cur !== P) return; cur = null; gone.add(piece.id); if (++fails < 4) rest(.5); });   // a file that cannot be read: another piece, and after four of them silence until the next place
    if (from) el.currentTime = from; if (may()) sound(P); fade(P, 1, IN[m] || 2); }
  function end(P, secs, keep) { P.dead = !keep; dying.add(P); fade(P, 0, secs, () => { dying.delete(P); P.el.pause(); if (!keep) { P.el.removeAttribute('src'); P.el.load(); } }); }

  // The rest between two pieces. Time out of sight, or with the music turned off, does not count.
  function rest(secs) { due = secs; root.clearTimeout(timer); tick(); }
  function tick() { root.clearTimeout(timer); timer = null; if (cur || !mood || !(due > 0)) return; if (!may()) return; const t0 = clock(), step = Math.min(.5, due); timer = root.setTimeout(() => { timer = null; if (!may()) return; due -= clock() - t0; if (due > .01) return tick(); due = 0; next(); }, step * 1000); }
  function next() { if (cur || !mood) return; first = false; if (held && !BREAKS.has(mood)) { const H = held; held = null; if (!gone.has(H.piece.id) && Date.now() - H.since < 36e5) { cur = H.P; cur.dead = false; if (may()) sound(cur); fade(cur, 1, 3); return; } } const p = choose(mood); if (p) start(p, mood); }

  function scene(m) { if (!all().length || m === mood) return; const was = mood; mood = m; fails = 0;
    if (!m) return;
    if (BREAKS.has(m) && own(m)) { if (cur && cur.mood === m) return; if (cur) { const left = (cur.el.duration || cur.piece.seconds || 0) - cur.el.currentTime, keep = m === 'great' && !BREAKS.has(cur.mood) && left > HOLD, P = cur; cur = null; if (keep) held = { P, piece: P.piece, since: Date.now() }; end(P, OUT[m], keep); } if (m === 'death') held = null; return rest(FIRST[m]); }
    if (was === 'great' && !(cur && cur.mood !== 'great')) { if (cur) { const P = cur; cur = null; end(P, OUT.after); } return rest(held ? OUT.after + 5 : between(REST[m])); }   // the great fight is over: its music goes, and after a breath the piece from before it goes on
    if (cur) return;                                                         // whatever plays goes on to its end
    if (first || !due) return rest(FIRST[m] || 5);
    if (due > (FIRST[m] || 5) && (m === 'fight' || m === 'title')) rest(FIRST[m]); }   // a fight that begins in a rest does not begin in silence

  function level(v) { const was = may(); loud = v; for (const P of [cur, ...dying]) if (P) put(P); stand(was); }
  function wake() { const was = may(); awake = true; stand(was); if (cur && may() && cur.el.paused) sound(cur); }
  // Turned off, or out of sight, the piece stands still and later goes on from there.
  function stand(was) { const on = may(); if (on === was) return; if (on) { if (cur) sound(cur); else if (mood && !due) rest(first ? FIRST[mood] : 1.5); else tick(); } else { if (cur) cur.el.pause(); for (const P of dying) P.el.pause(); root.clearTimeout(timer); timer = null; } }
  if (doc && doc.addEventListener) { let was = false; doc.addEventListener('visibilitychange', () => { if (doc.hidden) { was = awake && loud > 0; stand(was); } else if (was) { was = false; stand(false); } }); }

  function skip() { if (cur) { const P = cur; cur = null; end(P, OUT.skip); if (held && held.P === P) held = null; } else if (!mood) return; held = BREAKS.has(mood) ? held : null; rest(.9); }
  function drop(id, yes) { if (yes === false) { gone.delete(id); return; } gone.add(id); if (held && held.piece.id === id) held = null; if (cur && cur.piece.id === id) skip(); }
  const now = () => ({ mood, piece: cur && cur.piece, at: cur ? cur.el.currentTime || 0 : 0, long: cur ? cur.el.duration || cur.piece.seconds || 0 : 0, on: !!cur && !cur.el.paused, rest: cur ? 0 : due, held: held && held.piece });

  root.GameMusic = { scene, level, wake, skip, now, drop, choose, any: () => all().length > 0, get pieces() { return all(); }, get volume() { return cur ? cur.el.volume : 0; } };
})(typeof window !== 'undefined' ? window : globalThis);
