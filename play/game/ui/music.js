// The music. Pieces by people who composed and produced them (sound/music, sound/CREDITS.md); the Art Studio writes the list the game reads
// (window.GRAVITAS_MUSIC, sound/music/manifest.js), and each piece says where it may be heard: title, road, fight, great, gauntlet, death.
//
// Two rules. The music never changes from place to place (the designer's rule, 31 December): a piece plays to its end. An event, a town, a camp, or a
// fight on the road changes nothing. Only a great fight (a lord, a rival, a pursuer) and your death break a piece off; after a great fight the piece it
// broke off goes on where it stopped. And the music neither pauses nor stops short (1 January): in its last seconds a piece goes softly down while the
// next one, chosen for where you are then, comes softly up. Whatever else ends a piece (skip, a great fight, the window out of sight) lets it go softly too.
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
  const FIRST = { title: .6, road: 2.5, fight: 1.5, great: .4, gauntlet: 2.5, death: 1.2 };                         // seconds before the first piece, and before the one that breaks another off
  const IN = { title: 4, road: 5, fight: 3.5, great: 1.4, gauntlet: 4, death: 3.5 }, OUT = { great: 2.6, death: 3, after: 6, skip: 1.8 }, HOLD = 25;   // how fast a piece comes in and goes out; a piece with less than HOLD seconds left is not taken up again
  const LAP = 8, GLIDE = .9;                                                   // in its last LAP seconds a piece goes down and the next one comes up; how long it takes to go silent, or to come back, when the music is turned off or the window is out of sight
  // Where the music of a piece really begins and ends, in seconds, where its file has silence before or after it (measured by data/music-ends.py; a piece that is not named here is taken whole)
  const ENDS = { 'virtutes-vocis': [0, 256.1], 'skaga': [0, 332.9], 'moorland': [0, 335.7], 'in-winter-s-grasp': [0, 206.1], 'the-pyre': [0, 228.8], 'wayfarer': [0.3, 277.7], 'rite-of-passage': [0, 183.2], 'angevin': [0, 277.3], 'village-ambiance': [0, 281.6], 'lord-of-the-land': [0, 184], 'blacksmith': [0, 159.9], 'horsemen-approach-ft-kevin-macleod': [0, 198.8], 'light-the-bonfire': [0, 199.6], 'heart-of-nowhere': [0, 168.2], 'anguish': [0, 235.3], 'clash-defiant': [0, 290.5], 'daudir': [3.4, 217], 'hour-of-the-witch': [0, 211.5], 'suspensify': [0, 155.2], 'satiate-only-percussion': [0, 186.6], 'hidden-truth': [0, 94.5], 'oppressive-gloom': [0, 197.3], 'juggernaut': [0.3, 220.1], 'the-cold-battle': [1.1, 119.8], 'the-paladin-s-underworld': [0.3, 152.3], 'interloper': [0, 257.3], 'dragonsong': [0.5, 220.2], 'wretched-destroyer': [0, 194.7], 'crusade-heavy-industry': [0, 272.5], 'vetur-frosti': [0.6, 199.7], 'stormfront': [0, 327.9], 'song-of-the-forge': [0.4, 203.2], 'drums-of-the-deep': [0, 170.1], 'burnt-spirit': [0, 112.3], 'lost-time': [0, 212.5], 'string-interlude-c': [0, 167.1], 'invocation': [1, 209.1], 'misery': [0, 205.8], 'death-of-kings': [0, 143.1] };
  const BREAKS = new Set(['great', 'death']), FALLBACK = { great: ['fight'], gauntlet: ['road'], death: ['title', 'road'], title: ['road'], fight: ['road'], road: [] };

  let mood = null, loud = 0, lv = 0 /* how loud it is at this moment, on its way to `loud` */, full = 1, awake = false, cur = null, held = null, due = 0, timer = null, fails = 0, first = true; const gone = new Set(), dying = new Set();
  let heard = []; try { const k = JSON.parse(root.localStorage.getItem(KEY) || '[]'); if (Array.isArray(k)) heard = k.filter(x => typeof x === 'string'); } catch (e) { /* no store here */ }
  const clock = () => root.performance.now() / 1000, hidden = () => !!(doc && doc.hidden), may = () => awake && loud > 0 && !hidden();

  // Which piece comes next: one for this place that has not been heard for the longest time, so that no piece returns before most others have had their turn.
  const fit = m => all().filter(p => p.moods.includes(m) && !gone.has(p.id));
  const own = m => [m, ...FALLBACK[m] || []].some(k => fit(k).length);          // is there anything to play here at all? A great fight without music of its own leaves the road's piece alone
  function choose(m) { let l = fit(m); for (const k of FALLBACK[m] || []) { if (l.length) break; l = fit(k); } if (!l.length) return null;
    const last = p => heard.lastIndexOf(p.id), old = l.slice().sort((a, b) => last(a) - last(b)), fresh = old.filter(p => last(p) < 0), from = fresh.length ? fresh : old.slice(0, Math.max(1, Math.ceil(l.length * .4))); return from[Math.floor(Math.random() * from.length)]; }
  const note = id => { heard = heard.filter(x => x !== id); heard.push(id); heard = heard.slice(-80); try { root.localStorage.setItem(KEY, JSON.stringify(heard)); } catch (e) { /* remembered as long as the page */ } };

  // One piece: an audio element and how far its fade has come (0 to 1). What is heard is the fade times the level times the piece's own gain.
  const top = v => Math.max(0, Math.min(1, v)), put = P => { P.el.volume = top(Math.pow(P.at, 1.5) * lv * Math.pow(10, (LOUD + (P.piece.gain || 0)) / 20)); };
  function fade(P, to, secs, then) { P.to = to; P.step = secs > 0 ? 1 / secs : 1e9; P.then = then || null; move(); }
  let mover = null, stamp = 0;
  const aim = () => may() ? loud : 0;
  function move() { if (mover) return; stamp = clock(); mover = root.setInterval(() => { const t = clock(), dt = Math.min(.25, t - stamp); stamp = t; let busy = false;
      const to = aim(); if (lv !== to) { const d = dt * full / GLIDE; lv = lv < to ? Math.min(to, lv + d) : Math.max(to, lv - d); for (const P of [cur, ...dying]) if (P) put(P); if (lv !== to) busy = true; else if (!lv) still(); }
      if (!lv && !to) { root.clearInterval(mover); mover = null; return; }        // nothing is heard: every fade waits where it is
      for (const P of [cur, ...dying]) { if (!P || P.at === P.to) continue; const d = P.step * dt; P.at = P.at < P.to ? Math.min(P.to, P.at + d) : Math.max(P.to, P.at - d); put(P); if (P.at === P.to) { const f = P.then; P.then = null; if (f) f(); } else busy = true; }
      if (!busy) { root.clearInterval(mover); mover = null; } }, 40); }
  function still() { if (cur) cur.el.pause(); for (const P of dying) P.el.pause(); }
  function sound(P) { const r = P.el.play(); if (r && r.catch) r.catch(e => { if (e && e.name === 'NotAllowedError') awake = false; }); }   // a browser that wants a click first: tried anew at the next one (wake)
  function start(piece, m) { const el = new root.Audio(), P = { piece, mood: m, el, at: 0, to: 0, step: 1, then: null, dead: false }; el.preload = 'auto'; el.src = BASE + encodeURIComponent(piece.file); cur = P; due = 0; note(piece.id); put(P);
    el.addEventListener('ended', () => { if (cur !== P || P.dead) return; cur = null; fails = 0; next(); });                 // (its length was not known beforehand)
    el.addEventListener('playing', () => { fails = 0; });
    el.addEventListener('error', () => { if (P.dead || cur !== P) return; cur = null; gone.add(piece.id); if (++fails < 4) rest(.5); });   // a file that cannot be read: another piece, and after four of them silence until the next place
    const at = (ENDS[piece.id] || [0])[0]; if (at) el.currentTime = at; if (may()) sound(P); fade(P, 1, IN[m] || 4); watch(); }
  function end(P, secs, keep) { P.dead = !keep; dying.add(P); fade(P, 0, secs, () => { dying.delete(P); P.el.pause(); if (!keep) { P.el.removeAttribute('src'); P.el.load(); } }); }

  // The last seconds of a piece: it goes down, and the next one comes up over it.
  const close = P => { const d = P.el.duration, l = d > 0 && d < 1e5 ? d : P.piece.seconds || 0, e = ENDS[P.piece.id]; return e && l ? Math.min(l, e[1]) : l; };
  let watcher = null;
  function watch() { root.clearTimeout(watcher); watcher = root.setTimeout(() => { watcher = null; if (!cur) return; if (may()) { const P = cur, z = close(P), left = z - P.el.currentTime, k = Math.min(1, z / 40);   // (a piece of less than forty seconds: shorter in proportion)
        if (z && left <= LAP * k) { cur = null; fails = 0; end(P, Math.max(.3, left)); return next(); } } watch(); }, 200); }

  // The moment before a piece begins. Time out of sight, or with the music turned off, does not count.
  function rest(secs) { due = secs; root.clearTimeout(timer); tick(); }
  function tick() { root.clearTimeout(timer); timer = null; if (cur || !mood || !(due > 0)) return; if (!may()) return; const t0 = clock(), step = Math.min(.5, due); timer = root.setTimeout(() => { timer = null; if (!may()) return; due -= clock() - t0; if (due > .01) return tick(); due = 0; next(); }, step * 1000); }
  function next() { if (cur || !mood) return; first = false; if (held && !BREAKS.has(mood)) { const H = held; held = null; if (!gone.has(H.piece.id) && Date.now() - H.since < 36e5) { cur = H.P; cur.dead = false; dying.delete(cur); if (may()) sound(cur); fade(cur, 1, IN.road); watch(); return; } } const p = choose(mood); if (p) start(p, mood); }

  function scene(m) { if (!all().length || m === mood) return; const was = mood; mood = m; fails = 0;
    if (!m) return;
    if (BREAKS.has(m) && own(m)) { if (cur && cur.mood === m) return; if (cur) { const left = (cur.el.duration || cur.piece.seconds || 0) - cur.el.currentTime, keep = m === 'great' && !BREAKS.has(cur.mood) && left > HOLD, P = cur; cur = null; if (keep) held = { P, piece: P.piece, since: Date.now() }; end(P, OUT[m], keep); } if (m === 'death') held = null; return rest(FIRST[m]); }
    if (was === 'great' && !(cur && cur.mood !== 'great')) { if (cur) { const P = cur; cur = null; end(P, OUT.after); } return rest(1.5); }   // the great fight is over: its music goes down, and the piece from before it comes up again
    if (cur) return;                                                         // whatever plays goes on to its end
    if (first || !due) return rest(FIRST[m] || 5);
    if (due > (FIRST[m] || 5)) rest(FIRST[m]); }

  function level(v) { const was = may(); loud = v; if (v > 0) full = v; stand(was); move(); }
  function wake() { const was = may(); awake = true; stand(was); if (cur && may() && cur.el.paused) sound(cur); }
  // Turned off, or out of sight, the music goes softly down and stands still, and later goes on from there.
  function stand(was) { const on = may(); if (on === was) return; move(); if (on) { for (const P of dying) if (!P.el.ended) sound(P); if (cur) { sound(cur); watch(); } else if (mood && !due) rest(first ? FIRST[mood] : .5); else tick(); } else { root.clearTimeout(timer); timer = null; } }
  if (doc && doc.addEventListener) { let was = false; doc.addEventListener('visibilitychange', () => { if (doc.hidden) { was = awake && loud > 0; stand(was); } else if (was) { was = false; stand(false); } }); }

  function skip() { if (cur) { const P = cur; cur = null; end(P, OUT.skip); if (held && held.P === P) held = null; } else if (!mood) return; held = BREAKS.has(mood) ? held : null; rest(.6); }
  function drop(id, yes) { if (yes === false) { gone.delete(id); return; } gone.add(id); if (held && held.piece.id === id) held = null; if (cur && cur.piece.id === id) skip(); }
  const now = () => ({ mood, piece: cur && cur.piece, at: cur ? cur.el.currentTime || 0 : 0, long: cur ? cur.el.duration || cur.piece.seconds || 0 : 0, on: !!cur && !cur.el.paused, rest: cur ? 0 : due, held: held && held.piece });

  root.GameMusic = { scene, level, wake, skip, now, drop, choose, any: () => all().length > 0, get pieces() { return all(); }, get volume() { return cur ? cur.el.volume : 0; } };
})(typeof window !== 'undefined' ? window : globalThis);
