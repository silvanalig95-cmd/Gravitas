// What the game lets you hear. It plays the takes the designer picked in the Art Studio (page "Sounds"): window.GRAVITAS_SOUNDS, written
// by the Studio to sound/picked/manifest.js, names them. A sound may have several takes: they are heard by turns (turn). Nothing here is
// needed to play: a sound nobody picked yet is silence, or the sound of its next of kin (KIN), and a file that cannot be read is silence.
//
//   GameSound.play(id, { after, gain, vary })     one sound, `after` milliseconds from now
//   GameSound.fight(e, { style, card, foe })      one event of a fight (ui/fight-view.js: step)
//   GameSound.road(sub)                           a road is walked, to a site of this kind
//   GameSound.fall(how)                           how a fight ends
//   GameSound.look(S, { site, land, fight, .. })  what is on the screen now (ui/run-view.js: render, openFight). From the difference to the last look
//                                                 it knows what happened (coin, gear, a card upgraded, a road walked), and what is heard around you.
//
// Rules this file keeps:
// - Playing a card makes no sound. What the card does is heard: the blow, the Guard, the hex. The harder a blow, the louder and the deeper.
// - A sound means one thing. The same thing never sounds twice at once (GAP), and nothing waits for a sound.
// - Every file is made as loud as its kind should be (LEVEL), and the silence before it is cut off, so a take needs no work by hand.
// - Ambience is always there and quiet: noticed a little, never in front. A single sound that stands out of it (a bell, a dog, the crack of a log) is held down (HOLD). It changes to another take of its own when one has ended, if there is one.
// - The music is a thing of its own (ui/music.js): it is told where the player is (look) and how loud it may be (level), and changes seldom.
// - What the designer has switched off in the Art Studio is not in the list; a sound that is meant to be silent stands there without a take, and has no kin.
// - Several effects at once are never a blast (the designer's rule, 31 December): the desk below lets at most three sound together, lets the later ones of
//   a burst come softer or not at all, and lets a new sound push the end of the older ones down. What matters most is heard first (RANK).
// - An effect is as short as its moment on the screen: the recordings are cut to it, and the player ends whatever is longer (MOST).
// - The effects and the ambience are recordings by people, the music is composed and produced by people (sound/CREDITS.md).
(function (root) {
  'use strict';
  const doc = root.document, LIST = () => (root.GRAVITAS_SOUNDS && root.GRAVITAS_SOUNDS.sounds) || {}, BASE = root.GRAVITAS_SOUND_BASE || '../../sound/picked/', any = () => Object.keys(LIST()).length > 0, tune = () => root.GameMusic && root.GameMusic.any() ? root.GameMusic : null;

  // ---- which sound stands for what -------------------------------------------------------------------------------------------------------
  // Next of kin: while a sound has no take yet, the nearest that has one is heard. Only true relatives are named; the rest is silence.
  const KIN = { axe: ['sword'], spear: ['dagger', 'sword'], dagger: ['sword'], 'shield-bash': ['hammer'], bolt: ['arrow'], 'thrown-knife': ['arrow'], stone: ['hammer'], struck: ['fist'], ward: ['guard-up'], armour: ['guard-up'], bark: ['guard-up'], 'guard-up': ['armour'], stronger: ['rally'], blood: ['struck'], remove: ['quill'],
    parry: ['guard-up'], swarm: ['bite'], sharpen: ['armour'], drink: ['heal'], horn: ['rally'], quill: ['sheet'], snatch: ['coin-in'],
    'coin-out': ['coin-in'], 'foe-breaks': [], 'foe-dies': ['foe-breaks'], won: [], gate: ['bell'], 'amb-forest': ['amb-heath'], 'amb-mountain': ['amb-heath'], 'amb-battlefield': ['amb-heath'], 'amb-ice': ['amb-mountain', 'amb-heath'],
    'amb-camp': ['amb-heath'], 'amb-village': ['amb-town'], 'amb-tavern': ['amb-town'], 'amb-siege': ['amb-battlefield'], 'amb-hall': ['amb-catacomb'], 'amb-mine': ['amb-catacomb'], 'amb-sea': ['amb-heath'], 'amb-rain': ['amb-heath'], 'amb-shrine': ['amb-hall'], 'amb-plague': ['amb-village'] };
  const aside = new Set(), quiet = id => !!(LIST()[id] && LIST()[id].silent), takes = id => { const e = LIST()[id]; return !e || e.silent ? [] : !e.files ? [e] : !aside.size ? e.files : e.files.filter(f => !aside.has(f.file)); }, has = id => takes(id).length > 0, find = id => has(id) ? id : quiet(id) ? null : (KIN[id] || []).find(has) || null;   // aside: flagged while playing, not heard any more in this sitting
  // Whose turn it is among the takes of a sound: all of them once in a mixed order, then again, and never the same twice in a row.
  const bag = {}, last = {};
  function turn(id) { const all = takes(id); if (all.length < 2) return all[0]; let b = bag[id]; if (!b || !b.length || b.of !== all.length) { b = bag[id] = all.slice(); b.of = all.length; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } if (b[b.length - 1].file === last[id]) b.unshift(b.pop()); } const f = b.pop(); last[id] = f.file; return f; }
  // the strokes of ui/fight-fx.js. A stroke that has the name of a sound needs no line here.
  const STROKE = { cut: 'sword', cuts: 'sword', heavy: 'sword', reap: 'axe', club: 'hammer', lunge: 'spear', pikes: 'spear', lance: 'hooves', charge: 'hooves', bash: 'shield-bash', knife: 'thrown-knife', sling: 'stone', mob: 'fist', rope: 'whip', irons: 'armour', dust: 'dodge', shout: 'rally',
    guard: 'guard-up', shields: 'guard-up', hedge: 'guard-up', wall: 'guard-up', stand: 'guard-up',
    ready: 'sharpen', aim: 'sharpen', feint: 'dodge', measure: 'sheet', mend: 'heal', breath: 'dodge', net: 'whip', strew: 'armour', read: 'quill', oath: 'rally', gauntlet: 'armour', candles: 'light', cards: 'card-draw', dice: 'coin-out', pay: 'coin-out', sands: 'dread',
    shatter: 'guard-breaks', curse: 'hex', fear: 'dread', doom: 'dread' };
  const LOSS = { hex: 'hex', bleed: 'bleed', counter: 'parry', doom: 'dread' };
  // the lands of the map and the places of the Gauntlet, by their kind; then by the ground
  const LAND = { 'market-town': 'amb-heath', 'pilgrim-road': 'amb-forest', 'old-road': 'amb-forest', 'standing-stones': 'amb-heath', heath: 'amb-heath', ferry: 'amb-marsh', garrison: 'amb-battlefield', 'fallen-hall': 'amb-hall', battlefield: 'amb-battlefield', mine: 'amb-mine', 'ice-road': 'amb-ice', catacomb: 'amb-catacomb' };
  const GROUND = { forest: 'amb-forest', marsh: 'amb-marsh', snow: 'amb-ice', ice: 'amb-ice', highland: 'amb-mountain' };
  const WET = new Set(['amb-heath', 'amb-forest', 'amb-marsh', 'amb-battlefield', 'amb-sea']);   // where a day of rain is heard
  const INSIDE = { city: 'amb-town', town: 'amb-town', village: 'amb-village', rest: 'amb-tavern', shrine: 'amb-shrine', ferry: 'amb-marsh', pass: 'amb-mountain' };

  // ---- loudness, in decibels below the loudest a computer can play: the loudest moment of an effect, the mean of ambience
  const LEVEL = { sfx: -15, amb: -39 }, HOLD = 5 /* a single moment of ambience is at most so many times as loud as its mean: 14 decibels */, GAP = 90, SOFT = new Set(['card-draw', 'button', 'guard-up', 'weaken', 'stronger', 'hex', 'bleed', 'rally', 'coin-in', 'coin-out', 'heal', 'dread', 'sheet']);
  const PLAIN = { button: .35, 'card-draw': .4, sheet: .5, steps: .6, shuffle: .55, 'coin-out': .7, door: .7, gear: .7, quill: .7, campfire: .6, 'guard-up': .7, bell: .75, horn: .75, ferry: .6, raven: .75 }, STEADY = new Set(['bell', 'heal', 'horn', 'you-die', 'foe-dies', 'won', 'fight-begins', 'upgrade', 'low-health']);
  const kindOf = id => id.startsWith('amb-') ? 'amb' : 'sfx', db = v => Math.pow(10, v / 20);

  // ---- the player's own levels ------------------------------------------------------------------------------------------------------------
  const KEY = 'gravitas.sound', set = { all: 1, sfx: .8, amb: .6, mus: .6, off: false };
  try { const k = JSON.parse(root.localStorage.getItem(KEY) || 'null'); if (k) for (const n of ['all', 'sfx', 'amb', 'mus']) if (typeof k[n] === 'number' && k[n] >= 0 && k[n] <= 1) set[n] = k[n]; if (k) set.off = !!k.off; } catch (e) { /* no store here */ }
  const keep = () => { try { root.localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) { /* they last as long as the page */ } };

  // ---- the player ---------------------------------------------------------------------------------------------------------------------------
  // A browser lets a page be heard only after the first click or key. Until then the scene is only remembered.
  let ctx = null, master = null; const bus = {}, files = new Map(), lastAt = {};
  function wake() { if (tune()) { level(); tune().wake(); } if (!any()) return; if (!ctx) { const A = root.AudioContext || root.webkitAudioContext; if (!A) return; try { ctx = new A(); } catch (e) { return; }
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .18; lim.connect(ctx.destination);
      master = ctx.createGain(); master.connect(lim); for (const n of ['sfx', 'amb']) { bus[n] = ctx.createGain(); bus[n].connect(master); } level(0); }
    if (ctx.state === 'suspended' && !doc.hidden) ctx.resume().then(() => stage()).catch(() => {}); else stage(); }
  // Nothing steps back while a line is spoken: music and ambience keep their level (the user, 1 January).
  function level(t) { if (tune()) tune().level(set.off ? 0 : set.all * set.all * set.mus * set.mus); if (!ctx) return; const go = (g, v) => g.gain.setTargetAtTime(v, ctx.currentTime, t == null ? .05 : t || .001); go(master, set.off ? 0 : set.all * set.all); for (const n of ['sfx', 'amb']) go(bus[n], set[n] * set[n]); }

  // A file is read once: where its sound begins and ends, and how loud it is. Of the long ones only the last few are kept.
  const LONG = 5;
  function load(e, kind) { const id = e.file; if (files.has(id)) { const f = files.get(id); if (kind !== 'sfx') { files.delete(id); files.set(id, f); } return f.sound; }
    const sound = root.fetch(BASE + encodeURIComponent(id) + '?s=' + (e.size || 0) + '-' + (e.take || 0)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).then(b => { const m = measure(b, kind); if (m && e.gain) m.gain *= db(e.gain); return m; }).catch(() => null);   // e.gain: louder or quieter by hand in the Studio, in decibels
    files.set(id, { sound, kind }); const long = [...files.keys()].filter(k => files.get(k).kind !== 'sfx'); if (long.length > LONG) files.delete(long[0]); return sound; }
  // How loud an effect is to the ear: deep sound counts less than its strength says (ITU-R BS.1770, the first two filters), or a heavy blow would come out weak.
  function heard(c, rate) { const f = (x, b0, b1, b2, a1, a2) => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; } return y; };
    let K = Math.tan(Math.PI * 1681.97 / rate), Q = .7072, V = 1.5849, B = 1.2587, a = 1 + K / Q + K * K; const y = f(c, (V + B * K / Q + K * K) / a, 2 * (K * K - V) / a, (V - B * K / Q + K * K) / a, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a);
    K = Math.tan(Math.PI * 38.1355 / rate); Q = .5003; a = 1 + K / Q + K * K; return f(y, 1, -2, 1, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a); }
  function measure(buf, kind) { const raw = [...Array(buf.numberOfChannels)].map((_, i) => buf.getChannelData(i)), ch = kind === 'sfx' ? raw.map(c => heard(c, buf.sampleRate)) : raw, n = buf.length, rate = buf.sampleRate, win = Math.max(1, Math.round(rate * .02)), hop = kind === 'sfx' ? 1 : 3, W = Math.ceil(n / win), rms = new Float32Array(W), tops = new Float32Array(W); let peak = 0, sum = 0, most = 0;
    for (let w = 0; w < W; w++) { let s = 0, m = 0; const end = Math.min(n, (w + 1) * win); for (const c of ch) for (let i = w * win; i < end; i += hop) { const v = c[i]; s += v * v; m++; const r = raw[ch.indexOf(c)][i], a = r < 0 ? -r : r; if (a > peak) peak = a; if (a > tops[w]) tops[w] = a; } const q = m ? s / m : 0; sum += q; rms[w] = Math.sqrt(q); if (rms[w] > most) most = rms[w]; }
    if (peak < 1e-4) return null;   // an empty take
    const all = Math.sqrt(sum / W), ref = kind === 'sfx' ? most : Math.min(most, HOLD * all);   // (one loud sound in an ambience does not make the rest of it silence)
    let a = 0, z = W - 1; while (a < z && rms[a] < ref * .03) a++; while (z > a && rms[z] < ref * .006) z--;
    if (most < 1e-5) return null;
    const from = Math.max(0, (a * win) / rate - .008), to = Math.min(n / rate, ((z + 1) * win) / rate + .04), mean = all; let loud = most, hold = null;
    // ambience: where a single sound stands out, how far it is turned down, 20 milliseconds at a time; it is down a little before, and comes up again slowly
    if (kind !== 'sfx') { const g = tops.map(x => x > HOLD * mean ? HOLD * mean / x : 1); hold = g.map((x, w) => Math.min(x, w ? g[w - 1] : 1, w + 1 < W ? g[w + 1] : 1, w + 2 < W ? g[w + 2] : 1)); for (let w = 1; w < W; w++) hold[w] = Math.min(hold[w], hold[w - 1] * 1.04); let q = 0; for (let w = 0; w < W; w++) q += (rms[w] * hold[w]) ** 2; loud = Math.sqrt(q / W); peak = Math.min(peak, HOLD * mean); hold = hold.every(x => x === 1) ? null : hold.slice(a, z + 1); }
    return { hold, buf, from, len: Math.max(.03, to - from), gain: Math.min(db(LEVEL[kind]) / loud, .95 / peak * (kind === 'sfx' ? 1.3 : 1)) }; }

  // ---- the desk: what is heard when several things happen at once ----------------------------------------------------------------------------
  // How much a sound matters: an end 3, a blow or a spell 2, what comes of it 1, the table 0. Of what is due together the one that matters more is heard.
  const RANK = { 'you-die': 3, 'foe-dies': 3, won: 3, 'foe-breaks': 3, 'low-health': 3, 'guard-holds': 1, 'guard-breaks': 1, struck: 1, blood: 1, bleed: 1, weaken: 1, stronger: 1, 'guard-up': 1, armour: 1, bark: 1, ward: 1, dodge: 1, rally: 1, heal: 1, sharpen: 1, drink: 1,
    button: 0, sheet: 0, 'card-draw': 0, shuffle: 0, 'coin-in': 0, 'coin-out': 0, gear: 0, quill: 0, remove: 0, upgrade: 1, steps: 0, door: 0, bell: 0 }, rank = id => RANK[id] == null ? 2 : RANK[id];
  // The longest a sound may last, in seconds. The recordings are cut shorter than this; it is for takes that are not.
  const MOST = { 'you-die': 3.2, won: 2, bell: 2.6, campfire: 2.2, horn: 2.2, ferry: 2, gate: 1.7, steps: 1.6, 'low-health': 1.6, 'foe-dies': 2, 'foe-breaks': 1.4, dread: 1.3, spirits: 1.3, light: 1.2, cold: 1.1 }, most = id => MOST[id] || 1;
  const TOGETHER = 3, NEAR = 130, BURST = 900, FALL = [1, .85, .7, .6, .5];   // so many at once; so close they count as one moment (ms); a burst (ms), and how loud its first, second, third ... sound is
  // Asked for each sound before it is heard, with the sounds already let through ({ at, end, rank } in ms). Returns how loud it may be (0: not at all), and which of the others it ends.
  function desk(log, at, id) { const r = rank(id), near = log.filter(x => Math.abs(x.at - at) < NEAR), burst = log.filter(x => x.at > at - BURST && x.at <= at + NEAR), out = { gain: 1, end: [] };
    if (near.length >= 2 && !near.some(x => x.rank < r)) return { gain: 0, end: [] };                       // three things in one moment: the two that matter are enough
    if (burst.length >= 4 && r < 2) return { gain: 0, end: [] };                                            // a long burst: only blows, spells, and ends go on
    if (r < 3) out.gain = FALL[Math.min(FALL.length - 1, burst.length)]; if (r <= 1 && near.some(x => x.rank > r)) out.gain = Math.min(out.gain, .7);
    const on = log.filter(x => x.at <= at + NEAR && x.end > at).sort((a, b) => a.rank - b.rank || a.at - b.at); if (on.length >= TOGETHER) { if (on[0].rank > r) return { gain: 0, end: [] }; out.end = on.slice(0, on.length - TOGETHER + 1); }
    return out; }
  let heardNow = [];
  function play(id, q) { q = q || {}; const asked = id; id = find(id); if (!id || !ctx || set.off || !set.sfx || ctx.state !== 'running') return false; const t = root.performance.now(), now = t + (q.after || 0), gap = SOFT.has(id) || SOFT.has(asked) ? 320 : GAP;
    if (lastAt[id] != null && Math.abs(now - lastAt[id]) < gap) return false; heardNow = heardNow.filter(x => x.end > t - BURST); const d = desk(heardNow, now, id); if (!d.gain) return false; lastAt[id] = now;
    const due = ctx.currentTime + (q.after || 0) / 1000, me = { id, at: now, end: now + most(id) * 1000, rank: rank(id), amp: null, ended: false }; for (const x of d.end) { x.ended = true; x.end = now; if (x.amp) fade(x.amp, 0, due, .05); } heardNow.push(me);
    load(turn(id), 'sfx').then(f => { if (!f || me.ended || ctx.currentTime > due + .25) { me.end = Math.min(me.end, now); return; }   // a sound that comes too late is worse than none
      const s = ctx.createBufferSource(), g = ctx.createGain(), duck = ctx.createGain(), at = Math.max(ctx.currentTime, due), v = f.gain * (PLAIN[id] || 1) * (id === asked ? 1 : .75) * (q.gain || 1) * d.gain; s.buffer = f.buf; s.playbackRate.value = (STEADY.has(id) ? 1 : 1 + (Math.random() - .5) * .09) * (q.rate || 1); const long = Math.min(f.len / s.playbackRate.value, most(id)), end = at + long, soft = f.len / s.playbackRate.value > most(id) ? .25 : .04;
      g.gain.setValueAtTime(v, at); g.gain.setValueAtTime(v, Math.max(at, end - soft)); g.gain.linearRampToValueAtTime(0, end); s.connect(g); g.connect(duck); duck.connect(bus.sfx); s.start(at, f.from, f.len + .1); try { s.stop(end + .02); } catch (e) { /* an old browser ends it by itself */ }
      me.amp = duck; me.end = now + long * 1000;
      for (const x of heardNow) if (x !== me && x.amp && !x.ended && x.rank < 3 && x.end > now && x.at < now - NEAR) fade(x.amp, .4, at, .06); });   // the end of an older sound makes room for the new one
    return true; }
  function fade(p, to, at, secs) { try { p.gain.cancelScheduledValues(at); p.gain.setTargetAtTime(to, at, secs / 2); } catch (e) { /* it has ended */ } }

  // ---- what goes on: ambience. Two never play at once, but for the few seconds in which one gives way to the other
  const line = { id: null, voice: null, next: null }, want = { amb: null, asked: null, mus: null }, FADE = 4;
  function hush(secs) { const v = line.voice; line.voice = null; line.id = null; clearTimeout(line.next); if (!v || !ctx) return; v.dead = true; const t = ctx.currentTime; for (const p of v.parts) { p.g.gain.cancelScheduledValues(t); p.g.gain.setTargetAtTime(0, t, secs / 3); try { p.s.stop(t + secs * 1.6); } catch (e) { /* it has ended */ } } }
  function run(id, anew) { if (line.id === id && !anew) return; hush(anew ? 1.2 : FADE); if (!id) return; line.id = id; const v = line.voice = { parts: [], dead: false }; let n = 0;
    // The end of one round lies over the beginning of the next, so a take need not be made to go round. The next round is the next take.
    const round = (f, at) => { if (v.dead) return; const over = Math.min(4, f.len / 4), s = ctx.createBufferSource(), g = ctx.createGain(), end = at + f.len, next = turn(id); s.buffer = f.buf; let to = s; if (f.hold && f.hold.length > 1) { const h = ctx.createGain(); try { h.gain.setValueCurveAtTime(f.hold, at, f.len); s.connect(h); to = h; } catch (e) { to = s; } } to.connect(g); g.connect(bus.amb); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(f.gain, at + (n ? over : Math.min(FADE, f.len / 3))); g.gain.setValueAtTime(f.gain, Math.max(at + over, end - over)); g.gain.linearRampToValueAtTime(0, end); s.start(at, f.from, f.len);
      n++; const part = { s, g }; v.parts.push(part); v.file = f.file; s.onended = () => { v.parts = v.parts.filter(p => p !== part); };
      // timers stand still with the page out of sight: the time of the sound itself says when the next round is due. The next take is read some seconds before.
      const again = () => { if (v.dead) return; const left = end - over - ctx.currentTime; if (left > 13) { line.next = setTimeout(again, (left - 12) * 1000); return; }
        read(next, h => { const go = () => { if (v.dead) return; const left = end - over - ctx.currentTime; if (left > 1.5) { line.next = setTimeout(go, (left - 1) * 1000); return; } round(h, Math.max(ctx.currentTime + .02, end - over)); }; go(); }, f); };
      clearTimeout(line.next); line.next = setTimeout(again, Math.max(0, (end - over - ctx.currentTime - 12) * 1000)); };
    // a take that cannot be read gives way to the one before it
    const read = (e, then, else_) => { if (!e) return void (else_ && then(else_)); load(e, 'amb').then(f => { if (v.dead) return; if (f) { f.file = e.file; then(f); } else if (else_) then(else_); }); };
    read(turn(id), f => round(f, ctx.currentTime + .05)); }
  function stage() { if (!ctx || ctx.state !== 'running') return; run(set.amb ? want.amb : null); }

  // Skip: another take for the same place. Drop: a take flagged for removal (ui/playing.js) is not heard any more in this sitting; false takes that back.
  function skip() { if (line.id && takes(line.id).length > 1) run(line.id, true); }
  function drop(key, yes) { const file = Object.values(LIST()).flatMap(e => e.files || []).map(f => f.file).find(f => f.replace(/\.\w+$/, '') === key); if (!file) return; if (yes === false) aside.delete(file); else aside.add(file); const on = line.voice && line.voice.file === file; if (want.asked) want.amb = find(want.asked); if (on) { if (want.amb && want.amb === line.id) run(line.id, true); else stage(); } else if (!line.id) stage(); }

  // ---- a fight ------------------------------------------------------------------------------------------------------------------------------
  const blow = s => STROKE[s] || (LIST()[s] || KIN[s] ? s : 'sword');
  function fight(e, q) { if (!ctx) return; q = q || {}; const mine = e.who === 'me', rare = q.tier >= 3 ? 1.2 : 1, hard = Math.min(1, Math.max(0, ((e.guard || 0) + (e.body || 0) + (e.t === 'lose' ? e.n || 0 : 0) - 4) / 20)), how = { gain: (.85 + .45 * hard) * rare, rate: 1.03 - .13 * hard };
    switch (e.t) {
      case 'hit': { const land = q.ms || 110; play(blow(q.style), how); if (e.guard && e.body) play('guard-breaks', { after: land, gain: how.gain, rate: how.rate }); else if (e.guard) play('guard-holds', { after: land, gain: how.gain, rate: how.rate }); else if (e.body && e.who === 'foe') play('struck', { after: land, gain: how.gain, rate: how.rate }); break; }
      case 'lose': play(LOSS[e.why] || (mine ? 'struck' : 'blood')); break;
      case 'guard': play(q.style && has(q.style) && !STROKE[q.style] ? q.style : 'guard-up'); break;
      case 'broken': play('guard-breaks'); break; case 'heal': if (e.n) play('heal'); break; case 'hex': play('hex'); break; case 'bleed': play('bleed'); break; case 'fear': case 'doom': play('dread'); break;
      case 'weak': case 'cut': play('weaken'); break; case 'stronger': play('stronger'); break; case 'effort': case 'nerve': if (e.n > 0) play('rally'); break; case 'coin': play(e.n < 0 ? 'snatch' : 'coin-in'); break;
      case 'prepared': play('sharpen'); break; case 'windspoiled': case 'pledgebroken': play('guard-breaks'); break; case 'pledge': case 'pledgekept': play('rally'); break; case 'blessed': play('light', { gain: .6 }); break;
      case 'forbid': play('hex'); break; case 'trap': play('snatch'); break; case 'return': play('card-draw'); break;
      case 'breaks': play('foe-breaks'); break; case 'block': case 'held': play('guard-up'); break; case 'draw': case 'discarded': play('card-draw'); break; case 'shuffle': play('shuffle'); break;
      case 'wheel': case 'tally': case 'ajar': play('card-draw', { gain: .6 }); break; case 'swapped': play('guard-up'); break; case 'sold': play('quill'); break;   // EXPANSION 3C (added line)
      case 'change': play(e.wolf ? 'steps' : 'card-draw', { gain: .5 }); break; case 'turnover': play('card-draw', { gain: .5 }); break;   // WOLFSKIN (added line)
      case 'bones': if (e.how !== 'foe') play('coin-out', { gain: .45 }); break; case 'boneturn': case 'boneoff': play('card-draw', { gain: .45 }); break; case 'stake': play(e.won ? 'coin-in' : 'coin-out', { gain: .6 }); break;   // EXPANSION 5c (added line)
      case 'brew': case 'flask': play('drink', { gain: e.over ? .4 : .6 }); break; case 'pour': case 'spill': play('water', { gain: .7 }); break; case 'steep': play('fire', { gain: .4 }); break;   // EXPANSION 5b (added line)
      case 'low': play('low-health'); break; default: break; } }
  // gone: a broken enemy gets away, or you let it go. That it broke was heard when it broke.
  const fall = (how, gone) => { play(how === 'slain' ? 'foe-dies' : how === 'dead' ? 'you-die' : gone ? 'steps' : 'foe-breaks'); };

  // ---- the run: what changed since the last look, and what is heard around you ---------------------------------------------------------------
  // (S.seed is no name for a run: it is the dice, and changes with each roll.)
  let was = null, walked = false; const ups = d => d.reduce((n, c) => n + (c.up ? 1 : 0), 0);
  function snap(S, v) { const M = S.map || {}, me = S.me; return { run: S.g ? S.g.seed : M.run, coin: me.coin, body: me.body, gear: Object.values(me.gear || {}).map(g => g && (g.id || g)).join(), folk: (me.followers || []).length, deck: me.deck.length, ups: ups(me.deck), at: S.g ? 'g' + S.g.n + '.' + S.g.at : M.at, camps: M.camps || 0, pledges: (M.errands || []).length, heard: M.heard ? Object.keys(M.heard).length : 0, sheet: S.modal ? S.modal.kind + (S.modal.title || S.modal.id || '') : '', fight: !!v.fight, over: !!S.over }; }
  function changes(a, b, v) { const out = [], say = (id, gain) => out.push([id, gain]);
    if (b.fight && !a.fight) say('fight-begins'); if (a.fight && !b.fight && !b.over) say('won');
    if (b.camps > a.camps) say('campfire'); else if (b.at !== a.at && !b.fight) { const late = walked ? 60 : 900; if (!walked) say(v.sub === 'ferry' ? 'ferry' : 'steps'); if (v.sub === 'town' || v.sub === 'city') out.push(['bell', .8, late]); else if (['rest', 'healer', 'trader', 'smith'].includes(v.sub)) out.push(['door', 1, late]); } walked = false;
    if (b.gear !== a.gear) say('gear'); if (b.ups > a.ups) say('upgrade'); if (b.deck < a.deck && !b.fight) say('remove'); if (b.pledges > a.pledges) say('quill'); if (b.heard > a.heard) say('horn', .7);
    if (b.coin > a.coin) say('coin-in'); else if (b.coin < a.coin) say('coin-out'); if (b.body > a.body && !a.fight) say('heal'); if (!out.length && b.sheet && b.sheet !== a.sheet) say('sheet');
    let at = 0; for (const [id, gain, later] of out.slice(0, 4)) if (play(id, { gain, after: later || at })) at += 170; }
  // setting out: the road is heard while the marker walks it, and the place when it gets there
  function road(sub) { walked = play(sub === 'ferry' ? 'ferry' : 'steps'); }
  function look(S, v) { if (!any() && !tune()) return; v = v || {}; const b = S ? snap(S, v) : null; if (was && b && was.run === b.run) changes(was, b, v); was = b;
    if (!S) { want.amb = null; want.mus = 'title'; }
    else if (S.over) { want.amb = null; want.mus = 'death'; }
    else { const inside = INSIDE[v.sub] || null, home = LAND[v.land] || 'amb-heath', out = (LAND[v.land] && !['market-town', 'pilgrim-road', 'old-road', 'heath'].includes(v.land) ? home : GROUND[v.ground] || (v.coast ? 'amb-sea' : home)), wet = v.rain && WET.has(out) && has('amb-rain') ? 'amb-rain' : out, town = v.kind === 'town';
      want.amb = v.trouble === 'siege' ? 'amb-siege' : v.trouble === 'fever' ? 'amb-plague' : v.fight ? wet : v.camp ? 'amb-camp' : S.modal && inside || (town ? inside : null) || wet;
      want.mus = v.fight ? (v.great ? 'great' : S.g ? 'gauntlet' : 'fight') : S.g ? 'gauntlet' : 'road'; }
    want.asked = want.amb; want.amb = want.amb && find(want.amb); if (tune()) tune().scene(want.mus); stage(); }

  // ---- the button, and the level of each kind of sound --------------------------------------------------------------------------------------
  // One level for everything, and one for each kind, always in this order. A kind without a recording keeps its place, greyed, and says so. The panel opens with the button in the corner, with the key S, and from the
  // menu (GameSound.open), on every screen and in a fight. While it is open the screen below hears no keys. A level that is moved lets its kind be heard: an effect, a line of a voice; ambience and music are heard anyway.
  // The recorded voices (ui/voices.js) keep their level and their switch themselves.
  const LEVELS = [['all', 'All'], ['sfx', 'Effects'], ['amb', 'Ambience'], ['mus', 'Music'], ['talk', 'Voices']]; let open = () => false;
  function panel() { const talk = root.GameVoice && root.GameVoice.any() ? root.GameVoice : null; if (!doc || !(any() || talk || tune()) || doc.getElementById('snd')) return;
    const st = doc.createElement('style'); st.textContent = `#snd { position: fixed; top: 9px; right: 41px; z-index: 450; width: 26px; height: 26px; padding: 4px; display: grid; background: #12151ab8; border: 1px solid var(--accd); color: var(--acc); opacity: .62; cursor: pointer; }
#snd:hover, #snd:focus-visible, #snd.open { opacity: 1; color: var(--acc2); border-color: var(--acc); outline: none; } #snd svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 2; } #snd .no, #snd.off .yes { display: none; } #snd.off .no { display: inline; }
#sndp { position: fixed; top: 42px; right: 9px; z-index: 450; width: 372px; max-height: calc(100vh - 52px); overflow: auto; scrollbar-width: thin; padding: 14px 18px 16px; background: #171b22; border: 1px solid var(--accd); box-shadow: 0 12px 34px #000a; display: grid; gap: 11px; font: 17px Spectral, Georgia, serif; color: #d8d2c4; } #sndp[hidden] { display: none; }
#sndp label { display: grid; grid-template-columns: 84px 1fr; align-items: center; gap: 12px; min-height: 22px; } #sndp label:first-child { padding-bottom: 11px; border-bottom: 1px solid var(--accd); } #sndp input { width: 100%; height: 18px; margin: 0; accent-color: #c8a05a; cursor: pointer; } #sndp input:focus-visible { outline: 1px solid var(--acc); outline-offset: 3px; }
#sndp label.nil { color: #7d7a72; grid-template-columns: 84px 1fr auto; } #sndp label.nil input { opacity: .35; cursor: default; } #sndp label i { font-size: 14px; }
#sndp .on { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 3px; } #sndp button { padding: 5px 12px; background: none; border: 1px solid var(--accd); color: var(--acc2); font: 600 13px Cinzel, Georgia, serif; letter-spacing: .03em; cursor: pointer; } #sndp button:hover, #sndp button:focus-visible { border-color: var(--acc); outline: none; }`; doc.head.appendChild(st);
    const b = doc.createElement('button'), p = doc.createElement('div'); b.id = 'snd'; b.type = 'button'; b.title = 'Sound levels (S)'; b.setAttribute('aria-label', 'Sound levels'); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="yes" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/><path class="no" d="M16.500 9.500l5 5M21.500 9.500l-5 5"/></svg>';
    const kinds = new Set(['all', talk && 'talk', tune() && 'mus', ...Object.keys(LIST()).map(kindOf)]), at = k => Math.round((k === 'talk' ? talk ? talk.volume : 0 : set[k]) * 100);
    p.id = 'sndp'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Sound levels');
    p.innerHTML = LEVELS.map(([k, n]) => `<label${kinds.has(k) ? '' : ' class="nil"'}>${n}<input type="range" min="0" max="100" step="5" data-lv="${k}" value="${at(k)}"${kinds.has(k) ? '' : ' disabled'}>${kinds.has(k) ? '' : '<i>none yet</i>'}</label>`).join('') + `<div class="on"><button type="button" data-of="all"></button>${talk ? '<button type="button" data-of="talk"></button>' : ''}</div>`; const now = root.GamePlaying && (any() || tune()) ? root.GamePlaying.mount(p) : null;
    const show = () => { b.classList.toggle('off', set.off); p.querySelector('[data-of="all"]').textContent = set.off ? 'Turn the sound on' : 'Turn the sound off'; if (talk) p.querySelector('[data-of="talk"]').textContent = talk.on ? 'Turn the voices off' : 'Turn the voices on'; };
    let from = null; open = v => { v = v == null ? p.hidden : !!v; if (v === !p.hidden) return v; const has = doc.activeElement; p.hidden = !v; b.classList.toggle('open', v); if (now) now[v ? 'open' : 'close'](); if (v) { from = has && has !== b && has !== doc.body ? has : null; p.querySelector('input').focus({ preventScroll: true }); } else { if (has && p.contains(has)) has.blur(); if (from && from.isConnected) from.focus({ preventScroll: true }); from = null; } return v; };
    const example = k => { if (k === 'talk') return talk.example(); if (k === 'sfx' || k === 'all') return play(['guard-holds', 'sword', 'coin-in', ...Object.keys(LIST())].find(id => has(id) && kindOf(id) === 'sfx')) || (k === 'all' && !kinds.has('sfx') && talk && talk.example()); };
    b.addEventListener('click', e => { e.stopPropagation(); b.blur(); open(); });
    p.addEventListener('click', e => { e.stopPropagation(); const of = e.target.dataset && e.target.dataset.of; if (!of) return; if (of === 'talk') talk.turn(!talk.on); else { set.off = !set.off; keep(); level(); if (set.off && talk) talk.stop(); } show(); });
    p.addEventListener('input', e => { const k = e.target.dataset.lv, v = +e.target.value / 100; if (!k) return; if (k === 'talk') return talk.level(v); set[k] = v; keep(); level(); if (k === 'all' && talk) talk.level(talk.volume); stage(); }); p.addEventListener('change', e => { const k = e.target.dataset.lv; if (k) example(k); });
    doc.addEventListener('pointerdown', e => { if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) open(false); }, true);
    root.addEventListener('keydown', e => { const typing = /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '') && !p.contains(e.target), s = (e.key === 's' || e.key === 'S') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey;
      if (p.hidden) { if (!s || e.repeat) return; e.preventDefault(); e.stopImmediatePropagation(); wake(); return void open(true); }
      if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape' || s) { e.preventDefault(); if (!e.repeat) open(false); } else if (!p.contains(e.target) && e.key !== 'Tab') e.preventDefault(); e.stopImmediatePropagation(); }, true);
    doc.body.append(b, p); show(); }

  if (doc && doc.addEventListener) { for (const ev of ['pointerdown', 'keydown']) doc.addEventListener(ev, wake, true);
    doc.addEventListener('visibilitychange', () => { if (!ctx) return; if (doc.hidden) ctx.suspend(); else ctx.resume().then(stage).catch(() => {}); });   // out of sight, out of hearing
    doc.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('button, [role="button"]'); if (b && !b.disabled) play('button'); }, true);
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', panel); else panel(); }

  root.GameSound = { level, open: v => open(v), desk, rank, most, play, fight, fall, look, road, measure, wake, set, find, blow, turn, KIN, STROKE, skip, drop, get ambience() { return any() && set.amb ? { id: line.id, file: line.voice && line.voice.file, of: line.id ? takes(line.id).length : 0 } : null; }, get state() { return { on: !!ctx && ctx.state, amb: line.id, mus: tune() ? tune().now() : null, files: { amb: line.voice && line.voice.file }, want: Object.assign({}, want), played: Object.assign({}, lastAt) }; } };
})(typeof window !== 'undefined' ? window : globalThis);
