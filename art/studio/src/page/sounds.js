'use strict';
// The page of the sounds: every recording and every piece of music the game has. It asks the program (GET /api/sounds) what there is and draws it; every change is a POST to /api/sound/... and is
// saved at once. What the game does with a sound (what it borrows, how loud it plays, how long a sound may last) is asked of the game's own file, play/game/ui/sound.js.

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const put = (el, html) => { if (el.__html !== html) { el.innerHTML = html; el.__html = html; } };
const num = n => n.toLocaleString('en-US'), many = (n, one, more) => `${num(n)} ${n === 1 ? one : more}`;
const GROUPS = [['fight', 'Fight'], ['table', 'Cards and interface'], ['road', 'On the road'], ['ambience', 'Ambience'], ['music', 'Music']];
const FILTERS = [['marked', 'Marked while playing'], ['none', 'No sound yet'], ['off', 'Switched off'], ['own', 'Put in by you']];
const MOODS = [['title', 'Title', 'On the title screen'], ['road', 'Road', 'On the road'], ['fight', 'Fights', 'In ordinary fights'], ['great', 'Great', 'In great fights'], ['gauntlet', 'Gauntlet', 'In the Gauntlet'], ['death', 'Death', 'When you die']];
const LICENCES = { 'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/' };
const PLAY = '<svg viewBox="0 0 16 16"><path d="M3.5 1.5v13l11-6.5z"/></svg>', STOP = '<svg viewBox="0 0 16 16"><path d="M2.5 2.5h11v11h-11z"/></svg>', PAUSE = '<svg viewBox="0 0 16 16"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z"/></svg>';

let S = null, G = null, at = 'all', find = '', ask = null, form = null, waiting = null, timer = 0;
try { at = localStorage.getItem('gravitas-sounds-at') || 'all'; } catch { }
if (![...GROUPS, ...FILTERS].some(g => g[0] === at)) at = 'all';
const sound = id => S.sounds.find(s => s.id === id), isLong = s => !s || s.group === 'ambience', kindOf = s => !s ? 'mus' : s.group === 'ambience' ? 'amb' : 'sfx';
// a recording or a piece by its key, and the sound it belongs to (none for a piece of music)
const item = key => key.startsWith('music/') ? S.pieces.find(p => p.key === key) : sound(key.slice(0, key.lastIndexOf('__')))?.files.find(f => f.key === key);
const soundOf = key => key.startsWith('music/') ? null : sound(key.slice(0, key.lastIndexOf('__')));
const urlOf = (key, x) => key.startsWith('music/') ? `/sound?piece=${x.id}&t=${x.t}` : `/sound?id=${key.slice(0, key.lastIndexOf('__'))}&n=${x.n}&t=${x.t}`;
const plays = s => !s.silent && s.files.some(f => !f.off), lacks = s => !s.silent && !plays(s);
const clock = s => s >= 60 || s >= 10 ? `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}` : `${s.toFixed(s < 9.95 ? 2 : 1)} s`, longClock = s => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
const when = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
const size = b => b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? Math.round(b / 1e6) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
const gainText = g => (g > 0 ? '+' : g < 0 ? '−' : '') + Math.abs(g) + ' dB', toSlider = g => g < 0 ? g * 2 : g * 4, fromSlider = v => Math.round((v < 0 ? v / 2 : v / 4) * 2) / 2;
// How long an effect may last: about 1.2 seconds, and what the game allows a few of them.
const mayLast = s => isLong(s) ? Infinity : Math.max(1.2, s.most || 0, (() => { try { return G?.most?.(s.id) || 0; } catch { return 0; } })()), tooLong = (s, seconds) => seconds > mayLast(s) + .05;

// ---------------------------------------------------------------- the game's own file, read and run apart from this page
async function game() {
  try {
    const r = await fetch('/repo/play/game/ui/sound.js'); if (!r.ok) return;
    const no = () => { }, away = { addEventListener: no, removeEventListener: no, querySelector: () => null, querySelectorAll: () => [], hidden: false, location: { pathname: '', protocol: 'http:', search: '', hash: '' }, localStorage: { getItem: () => null, setItem: no }, performance, console, setTimeout: no, clearTimeout: no, setInterval: no, fetch: () => Promise.reject(new Error('not here')) };
    const w = Object.assign({}, away, { document: Object.assign({ documentElement: {}, body: null, readyState: 'complete' }, away) });
    new Function('window', 'document', 'localStorage', 'fetch', 'location', await r.text())(w, w.document, w.localStorage, w.fetch, w.location); G = w.GameSound || null;
  } catch (e) { console.warn('The game’s sound file could not be read here:', e); }
}
// what the game plays instead when a sound has nothing: the first relative that has something
const instead = id => (G?.KIN?.[id] || []).map(sound).find(s => s && plays(s));

// ---------------------------------------------------------------- playing: one at a time, as loud as the game plays it
const KIND = { sfx: 1, amb: 3, mus: 1.6 };   // ambience and music lie far below everything else in the game; here they are heard alone
let ctx = null, desk = null, now = null, turns = null, asked = 0;
const heard = new Map(), longs = [];   // what was read already; of the long ones, which are large when they are unpacked, only the last two
function wake() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); desk = ctx.createDynamicsCompressor(); desk.threshold.value = -4; desk.knee.value = 3; desk.ratio.value = 12; desk.attack.value = .003; desk.release.value = .15; desk.connect(ctx.destination); }
  if (ctx.state === 'suspended') ctx.resume();
}
// where the sound begins and ends in the file, and how loud it is: the game's measure, or a plain one while the game's file cannot be read or says nothing of use.
// Music is not measured: the game plays a piece as its file is, 5 dB below (LOUD in play/game/ui/music.js), and .35 times KIND.mus is just that.
function measure(buf, kind) {
  if (kind !== 'mus') try { const m = G?.measure?.(buf, kind); if (m === null || m && [m.from, m.len, m.gain].every(Number.isFinite)) return m && { from: m.from, len: m.len, gain: m.gain, buf }; } catch { }
  let peak = 0; for (let c = 0; c < buf.numberOfChannels; c++) { const x = buf.getChannelData(c); for (let i = 0; i < x.length; i += 3) { const a = Math.abs(x[i]); if (a > peak) peak = a; } }
  return peak < 1e-4 ? null : { buf, from: 0, len: buf.duration, gain: kind === 'sfx' ? .3 / peak : kind === 'amb' ? .2 : .35 };
}
async function load(key, x) {
  const url = urlOf(key, x), kind = kindOf(soundOf(key)); if (heard.has(url)) { const f = heard.get(url); heard.delete(url); heard.set(url, f); return f; }
  const f = (async () => { const r = await fetch(url); if (!r.ok) throw new Error('it is not there'); const m = measure(await ctx.decodeAudioData(await r.arrayBuffer()), kind); if (!m) throw new Error('nothing is heard in it'); return m; })();
  heard.set(url, f); f.catch(() => heard.delete(url)); if (kind !== 'sfx') longs.push(url);
  while (longs.length > 2) heard.delete(longs.shift()); if (heard.size > 90) heard.delete(heard.keys().next().value); return f;
}
const loud = g => Math.pow(10, g / 20);
function begin(m, key, x, kind, from = 0, how = {}) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), len = Math.min(m.len - from, how.most || Infinity), rate = how.rate || 1; s.buffer = m.buf; s.playbackRate.value = rate; s.connect(g); g.connect(desk);
  const v = m.gain * KIND[kind] * loud(x?.gain || 0); g.gain.setValueAtTime(v, ctx.currentTime);
  if (how.most && m.len > how.most) { const end = ctx.currentTime + len / rate; g.gain.setValueAtTime(v, end - .25); g.gain.linearRampToValueAtTime(0, end); }
  s.start(0, m.from + from, len); const me = now = { key, s, g, m, kind, from, at: ctx.currentTime, rate, base: m.gain * KIND[kind], playing: true };
  s.onended = () => { if (now !== me) return; if (me.playing) { now = null; how.after?.(); } marks(); }; marks();
}
const place = () => !now ? 0 : now.playing ? Math.min(now.m.len, now.from + (ctx.currentTime - now.at) * now.rate) : now.from;
function halt(keep) { const n = now; asked++; turns = null; if (!n) return marks(); if (n.playing) { const p = place(); n.playing = false; try { n.s.stop(); } catch { } n.from = p; } if (!keep) now = null; marks(); }
async function play(key, from = 0, how = {}) {
  const x = item(key), s = soundOf(key); if (!x || !x.t) return; wake();
  if (!how.after) turns = null; if (now) { const n = now; now = null; n.playing = false; try { n.s.stop(); } catch { } }
  const me = ++asked; waiting = key; marks();
  try { const m = await load(key, x); if (asked !== me) return; waiting = null; begin(m, key, item(key) || x, kindOf(s), Math.min(from, m.len - .05), how); }
  catch (e) { if (asked === me) { waiting = null; marks(); toast('This recording cannot be played: ' + e.message + '.', true); how.after?.(); } }
}
function toggle(key) {
  if (now?.key === key && now.playing) return halt(isLong(soundOf(key))); if (now?.key === key) return play(key, now.from);
  if (waiting === key) return halt(); play(key);
}
// As in the game: one after another in a mixed order, each a little higher or lower, and ended where the game ends it.
function byTurns(id) {
  if (turns?.id === id) return halt(); const s = sound(id), l = s.files.filter(f => !f.off).map(f => f.key); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  halt(); const me = turns = { id }; let most = 0; try { most = G?.most?.(id) || 0; } catch { }
  const next = () => { if (turns !== me) return; const key = l.shift(); if (!key) { turns = null; return marks(); } play(key, 0, { most, rate: 1 + (Math.random() - .5) * .09, after: () => setTimeout(next, 420) }); }; next();
}
function marks() {
  for (const r of $$('.rec')) { const on = now?.key === r.dataset.key, b = r.querySelector('.play'), long = r.classList.contains('long'); if (!b) continue; const going = on && now.playing; r.classList.toggle('here', on); b.classList.toggle('wait', waiting === r.dataset.key);
    if (b.classList.contains('on') !== going) { b.classList.toggle('on', going); b.innerHTML = going ? long ? PAUSE : STOP : PLAY; b.title = b.ariaLabel = going ? long ? 'Pause' : 'Stop' : 'Play'; } if (long) line(r, on); }
  for (const b of $$('[data-act=turns]')) b.classList.toggle('on', turns?.id === b.dataset.id);
  const t = $('#tryit'); if (t) { const on = now?.key === 'form' && now.playing; t.classList.toggle('on', on); t.innerHTML = on ? STOP : PLAY; }
}
function line(r, on) { const i = r.querySelector('.pos i'), t = r.querySelector('.le'), p = on ? place() : 0, w = on ? 100 * p / now.m.len + '%' : '0'; if (i && i.style.width !== w) i.style.width = w; const say = on ? longClock(p) : t.dataset.len; if (t.textContent !== say) t.textContent = say; }
setInterval(() => { if (now?.playing && now.kind !== 'sfx') { const r = $(`.rec[data-key="${now.key}"]`); if (r) line(r, true); } }, 200);

// ---------------------------------------------------------------- above and left
const allFiles = () => S.sounds.flatMap(s => s.files), passes = { marked: x => !!x.mark, off: x => x.off, own: x => x.own, none: () => false };
const wants = q => q.trim().toLowerCase().split(/\s+/).filter(Boolean), says = (words, ...l) => { const t = l.join(' ').toLowerCase(); return words.every(w => t.includes(w)); };
function drawTop() {
  const files = allFiles(), off = [...files, ...S.pieces].filter(x => x.off).length, silent = S.sounds.filter(s => s.silent).length, none = S.sounds.filter(lacks), b = [];
  for (const t of [S.fault, ...S.notes].filter(Boolean)) b.push(`<div class="band bad">${esc(t)}</div>`);
  if (S.joined) b.push(`<div class="band">A sync brought two versions of ${esc(S.joined)}. They were joined; where both had changed the same recording, the version of this computer was taken.</div>`);
  if (S.old.count) b.push(`<div class="band warn" id="old"><div class="row"><span class="grow">${ask === 'old' ? `Erase ${many(S.old.count, 'generated sound', 'generated sounds')}? They cannot be brought back. The recordings and the voices stay.` : `On this computer there ${S.old.count === 1 ? 'is' : 'are'} still ${many(S.old.count, 'sound', 'sounds')} that earlier versions generated (${size(S.old.bytes)}). The game no longer uses them.`}</span>
    ${ask === 'old' ? '<button class="btn small danger" data-act="clearold">Yes, remove them for good</button><button class="btn small" data-act="no">Keep them</button>' : '<button class="btn small" data-act="askold">Remove them for good</button>'}</div></div>`);
  put($('#bands'), b.join(''));
  const some = none.slice(0, 12).map(s => `<button class="linkbtn" data-act="goto" data-id="${s.id}">${esc(s.name)}</button>`).join(', ') + (none.length > 12 ? `, and <button class="linkbtn" data-act="go" data-id="none">${none.length - 12} more</button>` : '');
  put($('#sum'), `<b>${num(files.length)}</b> recordings of ${num(S.sounds.length)} sounds, ${S.pieces.length ? `<b>${num(S.pieces.length)}</b> ${S.pieces.length === 1 ? 'piece' : 'pieces'} of music` : 'no music yet'}. ${off ? `<b>${num(off)}</b> switched off.` : 'None is switched off.'}${silent ? ` ${num(silent)} silent on purpose.` : ''} ${none.length ? `No sound yet: ${some}.` : 'Every sound has a recording.'}`);
}
const inFilter = id => id === 'none' ? S.sounds.filter(lacks).length : [...allFiles(), ...S.pieces].filter(passes[id]).length + (id === 'off' ? S.sounds.filter(s => s.silent).length : 0);
function drawGroups() {
  const row = (id, label, n, some) => `<button class="grp ${id === 'all' ? 'all' : ''} ${!find && at === id ? 'on' : ''}" data-act="go" data-id="${id}"><span class="gl">${label}</span><span class="gc ${some && n ? 'some' : ''}">${num(n)}</span></button>`;
  put($('#groups'), row('all', 'All', allFiles().length + S.pieces.length) + FILTERS.map(([id, t]) => row(id, t, inFilter(id), id === 'marked')).join('') + '<div class="gsep">Groups</div>'
    + GROUPS.map(([id, t]) => row(id, t, id === 'music' ? S.pieces.length : S.sounds.filter(s => s.group === id).reduce((a, s) => a + s.files.length, 0))).join(''));
}

// ---------------------------------------------------------------- the table
const licence = x => !x.licence ? '' : x.licenceLink ? `<a href="${esc(x.licenceLink)}" target="_blank" rel="noopener">${esc(x.licence)}</a>` : x.licence.split(/,\s*/).map(l => LICENCES[l] ? `<a href="${LICENCES[l]}" target="_blank" rel="noopener">${esc(l)}</a>` : esc(l)).join(', ');
const web = u => /^https?:\/\//i.test(u || '') ? u : '';
function row(x, s) {
  const long = isLong(s), k = esc(x.key), bare = !x.by && !x.licence, warn = !long && tooLong(s, x.seconds), who = web(x.link) ? `<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.by || 'its page')}</a>` : esc(x.by);
  const note = x.own ? `<button class="linkbtn" data-act="describe" data-key="${k}" title="Say what this is, by whom, and under which licence">${bare ? 'origin not noted' : 'Edit'}</button>` : 'origin not noted';
  return `<div class="rec ${long ? 'long' : ''} ${x.off || s?.silent ? 'mute' : ''}" data-key="${k}" tabindex="0">
    <button class="play" data-act="play" data-key="${k}" title="Play" aria-label="Play" ${x.t ? '' : 'disabled'}>${PLAY}</button>
    <span class="tt" title="${esc([x.name, x.of && x.of !== x.name ? x.of : ''].filter(Boolean).join('\n'))}">${esc(x.name || 'Without a name')}</span>
    ${bare ? `<span class="un" style="grid-column:span 2">${note}</span>` : `<span class="by" title="${esc(x.by)}">${who || '<i>author not noted</i>'}</span><span class="li" title="${esc(x.licence)}">${licence(x) || '<i>not noted</i>'}${x.own ? ` ${note}` : ''}</span>`}
    ${x.t ? `<span class="le ${warn ? 'warn' : ''}" data-len="${long ? longClock(x.seconds) : clock(x.seconds)}" ${warn ? `title="Long for this sound: it should end within ${mayLast(s)} seconds. The game fades it out."` : ''}>${long ? longClock(x.seconds) : clock(x.seconds)}</span>` : '<span class="le warn" data-len="no file" title="The file is not there. Sync the repository again.">no file</span>'}
    ${s ? '' : `<span class="places">${MOODS.map(([m, , t]) => `<label title="${t}"><input type="checkbox" data-act="mood" data-key="${k}" data-m="${m}" aria-label="${t}" ${x.moods.includes(m) ? 'checked' : ''}></label>`).join('')}</span>`}
    <input type="checkbox" class="sw" data-act="switch" data-key="${k}" title="${x.off ? 'Switched off: the game does not play it' : 'The game plays it'}" aria-label="In the game" ${x.off ? '' : 'checked'}>
    <span class="vol" data-key="${k}"><input type="range" min="-24" max="24" step="1" data-act="gain" data-key="${k}" aria-label="Loudness"><output></output></span>
    <span class="ac"><button class="linkbtn" data-act="replace" data-key="${k}">Replace</button><button class="linkbtn" data-act="remove" data-key="${k}">Remove</button></span>
    ${long ? `<div class="pos" data-act="seek" data-key="${k}"><i></i></div>` : ''}</div>`
    + (x.mark ? `<div class="under ${x.mark.mark === 'out' ? 'red' : ''}"><span class="grow"><b>${x.mark.mark === 'out' ? 'Flagged for removal' : 'To review'}</b>${x.mark.note ? `: ${esc(x.mark.note)}` : ''} <span class="quiet">${when(x.mark.at)}</span></span><button class="linkbtn" data-act="remove" data-key="${k}">Remove</button>${x.off ? '' : `<button class="linkbtn" data-act="markoff" data-key="${k}" title="The recording stays here, the game does not play it, and the mark is taken away">Switch off</button>`}<button class="linkbtn" data-act="unmark" data-key="${k}">Take the mark away</button></div>` : '')
    + (ask === x.key ? `<div class="under red"><span class="grow">Remove “${esc(x.name || 'this recording')}”? The file is not erased: it moves to sound/takes/removed on this computer.</span><button class="linkbtn red" data-act="yesremove" data-key="${k}">Yes, remove it</button><button class="linkbtn" data-act="no">Keep it</button></div>` : '');
}
function block(s, l) {
  const on = s.files.filter(f => !f.off), kin = lacks(s) && instead(s.id), rest = s.files.length - l.length, has = s.files.length ? 'All recordings are switched off. ' : 'No recording yet. ';
  const say = s.silent ? 'Silent on purpose: the game plays nothing here, and borrows nothing.' : lacks(s) ? has + (kin ? `The game plays <b>${esc(kin.name)}</b> instead.` : G ? 'Nothing is heard here.' : '') : '';
  return `<div class="snd" data-id="${s.id}"><div class="what"><div class="nm">${esc(s.name)}</div><div class="wh">${esc(s.where)}</div><div class="do">${!isLong(s) && on.length > 1 && !s.silent ? `<button class="linkbtn" data-act="turns" data-id="${s.id}" title="Play them as in the game: by turns, each a little higher or lower">${PLAY}As in the game</button>` : ''}
    <button class="linkbtn" data-act="put" data-id="${s.id}" title="Or drop the file here">Put in a file</button><button class="linkbtn" data-act="silent" data-id="${s.id}" data-on="${s.silent ? '' : 1}" title="${s.silent ? 'The game may play its recordings again, or borrow a related sound' : 'It stays silent on purpose: nothing is borrowed from a related sound'}">${s.silent ? 'Let it be heard' : 'No sound here'}</button></div></div>
    <div class="list">${say ? `<div class="nothing">${say}</div>` : ''}${l.map(f => row(f, s)).join('')}${rest > 0 ? `<div class="more"><button class="linkbtn" data-act="goto" data-id="${s.id}">${many(rest, 'more recording', 'more recordings')} of this sound</button></div>` : ''}</div></div>`;
}
const heads = '<span></span><span>Recording</span><span>By</span><span>Licence</span><span style="text-align:right">Length</span>', tail = '<span>On</span><span title="A double click on the slider sets it back to 0">Loudness</span><span></span>';
function columns(music) {
  if (!music) return `<div class="cols of"><span class="all">Sound</span>${heads}${tail}</div>`; const n = m => S.pieces.filter(p => !p.off && p.t && p.moods.includes(m)).length;
  return `<div class="cols mus">${heads.replace('Recording', 'Piece').replace('By<', 'Composer<')}<span class="places">${MOODS.map(([m, t, w]) => `<span title="${w}: ${many(n(m), 'piece', 'pieces')}" class="${n(m) ? '' : 'zero'}">${t}<b class="${n(m) ? '' : 'zero'}">${n(m)}</b></span>`).join('')}</span>${tail}</div>`;
}
function formHtml() {
  const s = form.to === 'music' ? null : sound(form.to), x = form.instead && item(form.instead), warn = !form.edit && s && tooLong(s, form.seconds), v = form.first, on = s ? s.name : 'Music';
  return `<div class="put"><h3>${form.edit ? `“${esc(x?.name)}”: where it comes from` : x ? `Instead of “${esc(x.name)}”` : `A file for “${esc(on)}”`}${form.queue?.length ? ` <span class="quiet small">(${many(form.queue.length, 'more file waits', 'more files wait')})</span>` : ''}</h3>
    ${form.edit ? '' : `<div class="got"><button class="play" id="tryit" data-act="tryit" title="Listen">${PLAY}</button><span class="n">${esc(form.file)}</span><span class="${warn ? 'lo' : 'quiet'}">${isLong(s) ? longClock(form.seconds) : clock(form.seconds)}</span>${warn ? `<span class="lo">Long for this sound: it should end within ${mayLast(s)} seconds, or it lies over what comes next. The game fades it out.</span>` : ''}</div>`}
    <div class="in"><label>${s ? 'Name' : 'Title'}<input id="pName" value="${esc(v.name)}" maxlength="120" autocomplete="off"></label><label>${s ? 'By whom' : 'Composer'}<input id="pBy" value="${esc(v.by)}" maxlength="200" autocomplete="off"></label><label>Licence<input id="pLicence" value="${esc(v.licence)}" maxlength="80" list="licences" autocomplete="off"></label><label>Where it was found (a link)<input id="pLink" value="${esc(v.link)}" maxlength="500" autocomplete="off" placeholder="https://"></label></div>
    <p>The repository is public: put in only what is free to share. What you do not know may stay empty; it is then shown as “origin not noted”.${form.edit ? '' : ' Silence at both ends is cut, and the file is made as loud as the others of its kind.'}</p>
    <div class="row"><button class="btn small main" data-act="${form.edit ? 'saveform' : 'send'}" ${form.busy ? 'disabled' : ''}>${form.busy ? s && !isLong(s) ? 'One moment …' : 'Writing it, a long one takes a little while …' : form.edit ? 'Save' : x ? 'Replace it' : 'Put it in'}</button><button class="btn small" data-act="closeform" ${form.busy ? 'disabled' : ''}>${form.queue?.length ? 'Leave this one out' : 'Cancel'}</button></div></div>`;
}
// what stands on the right now: [key, html] for each part of it
function parts() {
  const l = [], words = wants(find), q = words.length > 0, f = !q && passes[at], hit = x => says(words, x.name, x.by, x.licence, x.of);
  const shown = s => q ? says(words, s.name, s.where, s.id) ? s.files : s.files.filter(hit) : f ? s.files.filter(f) : s.files, keep = (s, files) => q ? files.length || says(words, s.name, s.where, s.id) : at === 'none' ? lacks(s) : f ? files.length || (at === 'off' && s.silent) : true;
  const formAt = form && (form.to === 'music' ? 'music' : form.to), one = !q && GROUPS.some(g => g[0] === at);
  for (const [id, name] of GROUPS) {
    if (one && id !== at) continue;
    if (id !== 'music') {
      const sounds = S.sounds.filter(s => s.group === id).map(s => [s, shown(s)]).filter(([s, files]) => keep(s, files) || formAt === s.id); if (!sounds.length) continue;
      if (!one) l.push(['h-' + id, `<h3 class="part">${name}</h3>`]); l.push(['c-' + id, columns(false)]);
      for (const [s, files] of sounds) { l.push([s.id, block(s, at === 'none' && !q ? s.files : files)]); if (formAt === s.id) l.push(['form', formHtml()]); }
    } else {
      const p = S.pieces.filter(p => q ? hit(p) : f ? f(p) : true); if (!p.length && !one && formAt !== 'music' && (q || f)) continue;
      if (!one) l.push(['h-music', `<h3 class="part">Music</h3>${q || f ? '' : '<button class="linkbtn" data-act="put" data-id="music">Put in a file</button>'}`]);
      if (!S.pieces.length) l.push(['none-music', '<div class="empty">There is no music yet. Drop a file here, or use “Put in a file”.</div>']); else l.push(['c-music', columns(true)]);
      if (formAt === 'music' && !form.instead) l.push(['form', formHtml()]);
      for (const x of p) { l.push([x.key, `<div class="music" data-id="music">${row(x, null)}</div>`]); if (formAt === 'music' && form.instead === x.key) l.push(['form', formHtml()]); }
    }
  }
  return l;
}
function draw() {
  if (!S) return; drawTop(); drawGroups(); const q = wants(find).length > 0, name = q ? 'Found' : at === 'all' ? 'All sounds' : [...GROUPS, ...FILTERS].find(g => g[0] === at)[1];
  const l = parts(); if (!l.length) l.push(['nothing', `<div class="empty">${q ? 'Nothing has these words.' : at === 'marked' ? 'Nothing is marked. In the game’s settings you can flag what is playing, or mark it for review.' : at === 'off' ? 'Everything is switched on.' : at === 'own' ? 'You have not put in anything yet. “Put in a file” stands beside every sound.' : 'Every sound has a recording.'}</div>`]);
  const box = $('#rows'), was = new Map([...box.children].map(e => [e.dataset.part, e])), a = document.activeElement, spot = box.contains(a) && a.dataset.key ? [a.dataset.act || '', a.dataset.key, a.dataset.m || ''] : null, listed = l.filter(p => !/^(?:[hc]-|form|none-|nothing)/.test(p[0])).length;
  const tell = q ? listed ? many(listed, 'sound or piece', 'sounds and pieces') : '' : at === 'marked' ? 'What you flagged in the game’s settings while you played. The game does not play what is flagged for removal.' : at === 'none' ? 'The game borrows a related sound for some of them. For others nothing is heard.' : at === 'off' ? 'These stay in the repository. The game does not play them.' : at === 'own' ? 'Your own files.'
    : at === 'music' ? `${S.pieces.length ? 'Tick where each piece may be played. ' : ''}${(n => n ? `${many(n, 'piece is', 'pieces are')} ticked nowhere.` : '')(S.pieces.filter(p => !p.moods.length).length)}` : 'Every change is saved at once. The game has it when its page is loaded again.';
  put($('#head'), `<div class="head"><div><h2>${name}</h2><div class="counts">${tell}</div></div>${at === 'music' && !q ? '<button class="btn small" data-act="put" data-id="music" title="Or drop the file on the list">Put in a file</button>' : ''}</div>`);
  let next = box.firstChild;
  for (const [key, html] of l) { let e = was.get(key); if (e) was.delete(key); else { e = document.createElement('div'); e.dataset.part = key; } const changed = e.__html !== html; put(e, html); if (e.className !== (key.startsWith('c-') ? 'colbox' : '')) e.className = key.startsWith('c-') ? 'colbox' : ''; if (e !== next) box.insertBefore(e, next); else next = e.nextSibling; if (changed && key === 'form') fillForm(); }
  for (const e of was.values()) e.remove();
  for (const v of $$('#rows .vol')) level(v);
  if (spot && !box.contains(document.activeElement)) $$('#rows [data-key]').find(e => (e.dataset.act || '') === spot[0] && e.dataset.key === spot[1] && (e.dataset.m || '') === spot[2])?.focus({ preventScroll: true });
  marks();
}
// the slider stands where the program says, unless a hand is on it
let holds = null;
function level(v) { const x = item(v.dataset.key); if (!x || holds === v.dataset.key) return; const i = v.firstElementChild, g = x.gain || 0; if (Number(i.value) !== toSlider(g)) i.value = toSlider(g); say(v, g); }
function say(v, g) { v.lastElementChild.textContent = gainText(g); v.classList.toggle('set', g !== 0); }

// ---------------------------------------------------------------- a file of one's own
const picker = $('#file'); let target = null;
function choose(to, instead) { target = { to, instead }; picker.value = ''; picker.click(); }
picker.addEventListener('change', () => { if (picker.files.length && target) take([...picker.files], target.to, target.instead); });
async function take(files, to, instead) {
  const [f, ...queue] = files; if (!f) return; ask = null;
  try {
    if (f.size > 300e6) throw new Error('it is too large'); toast(`Reading ${f.name} …`); const box = new OfflineAudioContext(2, 1, 48000); let b;
    try { b = await box.decodeAudioData(await f.arrayBuffer()); } catch { throw new Error('this browser cannot read it as a sound. Files of the kinds wav, flac, mp3, ogg, opus, and m4a usually work'); }
    if (b.duration > 12 * 60) throw new Error('it is longer than 12 minutes');
    if (b.numberOfChannels > 2) { const o = new OfflineAudioContext(2, b.length, 48000), s = o.createBufferSource(); s.buffer = b; s.connect(o.destination); s.start(); b = await o.startRendering(); }
    const s = to === 'music' ? null : sound(to), m = measure(b, kindOf(s)); if (!m) throw new Error('nothing is heard in it');
    halt(); const last = form?.v || {}; form = { to, instead, file: f.name, buf: b, m, seconds: m.len, queue, first: { name: f.name.replace(/\.[a-z0-9]+$/i, '').replace(/_+/g, ' ').trim(), by: queue.length || form?.many ? last.by || '' : '', licence: form?.many ? last.licence || '' : '', link: '' }, many: queue.length > 0 || form?.many }; form.v = { ...form.first };
    $('#toast').hidden = true; draw(); $('.put')?.scrollIntoView({ block: 'nearest' }); $('#pName')?.focus({ preventScroll: true }); $('#pName')?.select();
  } catch (e) { toast(`${f.name} cannot be taken: ${e.message}.`, true); if (queue.length) return take(queue, to); if (form && !form.to) { form = null; draw(); } }
}
function fillForm() { if (form) for (const [id, n] of [['pName', 'name'], ['pBy', 'by'], ['pLicence', 'licence'], ['pLink', 'link']]) { const i = $('#' + id); if (i && i.value !== form.v[n]) i.value = form.v[n]; } }
// the samples as they are, 16 bits, as loud as they fit: the program sets the loudness
function samples(b) {
  const n = b.numberOfChannels, ch = [...Array(n)].map((_, c) => b.getChannelData(c)), out = new Int16Array(b.length * n); let peak = 1e-6; for (const x of ch) for (let i = 0; i < x.length; i++) { const a = x[i] < 0 ? -x[i] : x[i]; if (a > peak) peak = a; }
  const k = 32000 / peak; for (let i = 0, o = 0; i < b.length; i++) for (let c = 0; c < n; c++) out[o++] = Math.round(ch[c][i] * k); return out;
}
async function sendForm() {
  const f = form; if (!f || f.busy) return; f.first = { ...f.v }; f.busy = true; halt(); draw();
  const before = new Set([...allFiles(), ...S.pieces].map(x => x.key)), q = new URLSearchParams({ to: f.to, instead: f.instead || '', channels: f.buf.numberOfChannels, ...f.v });
  try {
    const a = await fetch('/api/sound/put?' + q, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: samples(f.buf) }).then(r => r.json()); toast(a.message, !a.ok); f.busy = false;
    if (a.ok) { form = null; await read(); const fresh = [...allFiles(), ...S.pieces].find(x => !before.has(x.key)), r = fresh && $(`.rec[data-key="${fresh.key}"]`); if (r) { r.classList.add('new'); r.scrollIntoView({ block: 'nearest' }); } if (f.queue.length) { form = { v: f.v, many: true }; const l = f.queue; await take(l, f.to); } } else draw();
  } catch { f.busy = false; $('#offline').hidden = false; draw(); }
}
function describe(key) { const x = item(key), s = soundOf(key); form = { edit: key, instead: key, to: s ? s.id : 'music', first: { name: x.name, by: x.by, licence: x.licence, link: x.link || '' } }; form.v = { ...form.first }; ask = null; draw(); $('.put')?.scrollIntoView({ block: 'nearest' }); $('#pBy')?.focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the program
let sending = Promise.resolve(), waits = 0;
async function read() {
  clearTimeout(timer);
  try { const r = await fetch('/api/sounds', { cache: 'no-store' }), a = await r.json(); $('#offline').hidden = true; if (!waits) { S = a; draw(); } }
  catch (e) { if (e instanceof TypeError && /fetch|network|load/i.test(e.message)) $('#offline').hidden = false; else throw e; }
  finally { clearTimeout(timer); timer = setTimeout(read, 3000); }
}
// Changes are sent one after another, in the order in which they were made. The page shows a change before the program has answered; what the program says then stands.
function send(what, body, quiet) {
  waits++; return sending = sending.then(async () => {
    try { const a = await fetch('/api/sound/' + what, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(r => r.json()); if (!a.ok || !quiet) toast(a.message, !a.ok); waits--; if (!waits) await read(); return a.ok; }
    catch { waits--; $('#offline').hidden = false; return false; }
  });
}
let hide = 0;
function toast(text, bad) { const t = $('#toast'); t.textContent = text; t.classList.toggle('bad', !!bad); t.hidden = false; clearTimeout(hide); hide = setTimeout(() => { t.hidden = true; }, bad ? 8000 : 3500); }
function go(id) { at = id; find = $('#find').value = ''; ask = null; if (form && !form.busy) form = null; try { localStorage.setItem('gravitas-sounds-at', id); } catch { } draw(); scrollTo(0, 0); }
function goTo(id) { go(sound(id).group); $(`.snd[data-id="${id}"]`)?.scrollIntoView({ block: 'start' }); }
const setGain = (key, g) => { const x = item(key); if (!x) return; x.gain = g; if (now?.key === key) now.g.gain.setTargetAtTime(now.base * loud(g), ctx.currentTime, .02); };

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const { id, key, m } = b.dataset, x = key && item(key);
  // after a click the space key belongs to the row under the pointer again, not to the button
  if (e.detail > 0 && b.matches('button, input[type=checkbox]')) b.blur();
  switch (b.dataset.act) {
    case 'go': go(id); break;
    case 'goto': goTo(id); break;
    case 'play': toggle(key); break;
    case 'turns': byTurns(id); break;
    case 'seek': { const r = b.getBoundingClientRect(), p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); play(key, p * (now?.key === key ? now.m.len : x.seconds)); break; }
    case 'switch': x.off = !b.checked; send('switch', { key, on: b.checked }, true); draw(); break;
    case 'mood': { const s = new Set(x.moods); if (b.checked) s.add(m); else s.delete(m); x.moods = MOODS.map(q => q[0]).filter(q => s.has(q)); send('places', { key, moods: x.moods }, true); draw(); break; }
    case 'silent': sound(id).silent = !!b.dataset.on; send('silent', { id, on: !!b.dataset.on }, true); draw(); break;
    case 'put': choose(id); break;
    case 'replace': choose(soundOf(key)?.id || 'music', key); break;
    case 'remove': ask = ask === key ? null : key; draw(); break;
    case 'yesremove': ask = null; if (now?.key === key) halt(); send('remove', { key }); draw(); break;
    case 'markoff': x.off = true; x.mark = null; send('switch', { key, on: false }); send('mark', { key, mark: '' }, true); draw(); break;
    case 'unmark': x.mark = null; send('mark', { key, mark: '' }, true); draw(); break;
    case 'askold': ask = 'old'; draw(); break;
    case 'clearold': ask = null; send('clear-generated'); draw(); break;
    case 'no': ask = null; draw(); break;
    case 'describe': describe(key); break;
    case 'tryit': wake(); if (now?.key === 'form' && now.playing) halt(); else { halt(); begin(form.m, 'form', null, kindOf(form.to === 'music' ? null : sound(form.to))); } break;
    case 'send': sendForm(); break;
    case 'saveform': send('describe', { key: form.edit, ...form.v }).then(ok => { if (ok) { form = null; draw(); } }); break;
    case 'closeform': { const l = form.queue || [], f = form; halt(); form = l.length ? { v: f.v, many: true } : null; if (l.length) take(l, f.to); else draw(); break; }
  }
});
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'find') { find = t.value; ask = null; draw(); return; }
  const n = { pName: 'name', pBy: 'by', pLicence: 'licence', pLink: 'link' }[t.id]; if (n && form) form.v[n] = t.value;
  if (t.dataset.act === 'gain') { holds = t.dataset.key; const g = fromSlider(Number(t.value)); setGain(holds, g); say(t.parentElement, g); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.act !== 'gain') return; const g = fromSlider(Number(t.value)), key = t.dataset.key; holds = null; setGain(key, g); send('gain', { key, gain: g }, true); level(t.parentElement); });
document.addEventListener('dblclick', e => { const t = e.target; if (t.dataset?.act !== 'gain') return; holds = null; t.value = 0; setGain(t.dataset.key, 0); say(t.parentElement, 0); send('gain', { key: t.dataset.key, gain: 0 }, true); });
document.addEventListener('pointerup', () => setTimeout(() => { holds = null; const a = document.activeElement; if (a?.dataset.act === 'gain') a.blur(); }, 0));
// the row the space key plays: the one the pointer went to last, or the one the Tab key went to last
let over = null;
document.addEventListener('pointerover', e => { over = e.target.closest?.('.rec')?.dataset.key || null; });
document.addEventListener('focusin', e => { const r = e.target.closest?.('.rec'); if (r) over = r.dataset.key; });
document.documentElement.addEventListener('pointerleave', () => { over = null; });
document.addEventListener('keydown', e => {
  const t = e.target, typing = t.matches?.('input:not([type=checkbox]):not([type=range])'); if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { if (t.id === 'find') { find = t.value = ''; draw(); } else if (ask) { ask = null; draw(); } else if (form && !form.busy) { halt(); form = null; draw(); } else halt(); return; }
  if (e.key === 'Enter' && typing && form && t.closest('.put')) { e.preventDefault(); $('.put .btn.main')?.click(); return; }
  if (typing || t.closest?.('a, button, input[type=checkbox]')) return;
  const key = over || t.closest?.('.rec')?.dataset.key || now?.key;
  if (e.key === ' ') { if (key && key !== 'form') { e.preventDefault(); if (!e.repeat) toggle(key); } }
  else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !t.matches?.('input') && now && now.kind !== 'sfx' && now.key !== 'form') { e.preventDefault(); play(now.key, Math.max(0, place() + (e.key === 'ArrowRight' ? 10 : -10))); }
});

// a file dropped on a sound, or on the music
const dropAt = e => { const s = e.target.closest?.('.snd, .music'); return s || (at === 'music' && !find && e.target.closest?.('.work') ? $('#rows') : null); };
const files = e => [...(e.dataTransfer?.types || [])].includes('Files'), light = el => { for (const x of $$('.drop')) if (x !== el) x.classList.remove('drop'); document.body.classList.toggle('tomusic', !!el && !el.matches('.snd')); if (el?.matches('.snd')) el.classList.add('drop'); };
document.addEventListener('dragover', e => { if (!files(e)) return; e.preventDefault(); const t = dropAt(e); e.dataTransfer.dropEffect = t ? 'copy' : 'none'; light(t); });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) light(null); });
document.addEventListener('drop', e => { if (!files(e)) return; e.preventDefault(); const t = dropAt(e), l = [...e.dataTransfer.files]; light(null); if (!t) toast('Drop the file on the sound it is for.', true); else if (l.length && !form?.busy) take(l, t.dataset.id || 'music'); });
game().then(read);
