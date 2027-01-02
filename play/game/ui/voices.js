// SWITCHED OFF (the designer, 1 January): lines are only read, and no new voices are made. The recordings stay in sound/voices/ until the designer says that they may go. window.GRAVITAS_SPOKEN = true,
// set before this file is read, switches the voices on again, with their level in the sound settings and their note in the menu. voice.test.js does that.
//
// The recorded voices: a line that appears on the screen is heard, if the designer has kept a recording of it in the Art Studio (page "Voices").
// window.GRAVITAS_VOICES, written by the Studio to sound/voices/manifest.js, lists them: { speakers: { 'hero/crone': { mark: seconds } } }. The mark
// of a line is made from its text (Fight.voiceKey, to the base 36), so a line whose words were changed has no recording until a new one is made.
// Nothing here is needed to play: a line without a recording, and a file that cannot be read, is a line that is only read.
//
//   GameVoice.say(who, text, how)   a line has appeared. who: 'hero/<id>', 'foe/<id>', 'follower/<id>', or 'stranger/<id>'.
//                                   how: 'weighty' (it opens or ends a fight, or somebody is near death), 'at once' (the player asked for it), or nothing
//   GameVoice.state(who, text)      'spoken', 'waits', or '': the box on the screen stays while its line is spoken (ui/fight-view.js, ui/run-view.js)
//   GameVoice.stop()                silence, at once
//
// One voice at a time. A newer line waits until the older one has been said, if that takes no longer than PATIENCE. If it takes longer, a weighty line
// takes the word: the older one is faded out within a quarter of a second. Any other line stays unspoken and is only read, because a remark that comes
// late no longer belongs to what is on the screen. One line can wait; a still newer one takes its place.
// A line that has left the screen may finish. Turned off, or with the whole sound turned off, the voice stops in the middle of the word.
// The files are played by the browser's own player and not through ui/sound.js, because a page opened from a folder may play a file but not read it.
(function (root) {
  'use strict';
  const doc = root.document, KEY = 'gravitas.spoken', PATIENCE = 2500, FADE = 220, BASE = root.GRAVITAS_VOICE_BASE || '../../sound/voices/';
  const LIST = () => (root.GRAVITAS_SPOKEN && root.GRAVITAS_VOICES && root.GRAVITAS_VOICES.speakers) || {}, any = () => Object.keys(LIST()).length > 0;
  const set = { vol: .9, off: false };
  try { const k = JSON.parse(root.localStorage.getItem(KEY) || 'null'); if (k) { if (typeof k.vol === 'number' && k.vol >= 0 && k.vol <= 1) set.vol = k.vol; set.off = !!k.off; } } catch (e) { /* no store here */ }
  const keep = () => { try { root.localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) { /* it lasts as long as the page */ } };
  const markOf = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (Math.imul(h, 31) + t.charCodeAt(i)) >>> 0; return h.toString(36); };   // Fight.voiceKey
  // the level for all sound and the switch for all sound are kept by ui/sound.js. Music and ambience keep their level while a voice is heard
  const main = () => (root.GameSound && root.GameSound.set) || {}, all = () => main().all == null ? 1 : main().all, loud = () => (set.vol * all()) ** 2, silent = () => set.off || !loud() || !!main().off;

  let now = null, next = null, last = '';   // { who, text, file, seconds, player, from, end }: the line that is spoken, and the one that waits
  const left = () => !now ? 0 : now.player && now.from ? Math.max(0, now.seconds - now.player.currentTime) * 1000 : now.seconds * 1000;
  function hush(p) { try { p.pause(); p.removeAttribute('src'); p.load(); } catch (e) { /* it was silent */ } }
  function ended(l) { if (now !== l) return; clearTimeout(l.end); clearInterval(l.fade); now = null; hush(l.player); const n = next; next = null; if (n) start(n); }
  function start(l) { if (silent()) return; now = l; const p = l.player = new root.Audio(); p.preload = 'auto'; p.volume = loud();
    p.addEventListener('playing', () => { l.from = true; }); p.addEventListener('ended', () => ended(l)); p.addEventListener('error', () => ended(l));
    l.end = setTimeout(() => ended(l), l.seconds * 1000 + 3000);   // a player that hangs holds nobody up
    p.src = l.file; const q = p.play(); if (q && q.catch) q.catch(() => ended(l)); }   // before the first click or key a page may not be heard
  function fade() { const l = now; if (!l || l.fade) return; const at = Date.now(), v = l.player.volume; l.fade = setInterval(() => { const k = 1 - (Date.now() - at) / FADE; if (k <= 0) ended(l); else l.player.volume = v * k; }, 20); }

  const fileOf = (who, mark, seconds) => BASE + who.split('/').map(encodeURIComponent).join('/') + '/' + mark + '.opus?s=' + seconds;
  function say(who, text, how) { const mark = markOf(String(text)), seconds = (LIST()[who] || {})[mark], key = who + '|' + text; if (key === last) return false; last = key; if (!seconds || silent()) return false;
    const l = { who, text, seconds, file: fileOf(who, mark, seconds) };
    if (!now) { start(l); return true; }
    if (how === 'at once' || (now.fade ? true : how === 'weighty' && left() > PATIENCE)) { next = l; fade(); return true; }
    if (left() > PATIENCE) return false;
    next = l; return true; }
  const is = (l, who, text) => !!l && l.who === who && l.text === text, state = (who, text) => is(now, who, text) && !now.fade ? 'spoken' : is(next, who, text) ? 'waits' : '';
  // a short line, for the one who moves the level: always the same one, and not while somebody is speaking
  let short = null; function example() { if (now || silent()) return false; if (!short) for (const [who, l] of Object.entries(LIST())) for (const [mark, s] of Object.entries(l)) if (!short || Math.abs(s - 2) < Math.abs(short.seconds - 2)) short = { who, mark, seconds: s }; start({ who: short.who, text: '', seconds: short.seconds, file: fileOf(short.who, short.mark, short.seconds) }); return true; }
  function stop() { next = null; const l = now; if (l) ended(l); }

  if (doc && doc.addEventListener) doc.addEventListener('visibilitychange', () => { const l = now; if (!l || !l.player) return;   // out of sight, out of hearing
    if (doc.hidden) { clearTimeout(l.end); l.player.pause(); } else { l.end = setTimeout(() => ended(l), left() + 3000); const q = l.player.play(); if (q && q.catch) q.catch(() => ended(l)); } });

  root.GameVoice = { say, state, stop, example, any, markOf, PATIENCE, get on() { return !set.off; }, get volume() { return set.vol; }, get now() { return now && { who: now.who, text: now.text, file: now.file }; },
    turn(on) { set.off = !on; keep(); if (set.off) stop(); }, level(v) { set.vol = Math.max(0, Math.min(1, v)); keep(); if (now && !now.fade) now.player.volume = loud(); if (!loud()) stop(); } };
})(typeof window !== 'undefined' ? window : globalThis);
