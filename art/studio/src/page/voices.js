'use strict';
// The page of the voices: who speaks in the game, in which voice, and the recording of each line. It asks the program (GET /api/voices) what there is and draws it; every button is a POST to /api/voice-...
// Three views: the trial, a group with its speakers, and one speaker with the voice and all lines. Whatever is made is in the game at once. "Listen through" plays it, one after another, the doubtful ones first: K leaves a line as it is, N has another made.

const $ = s => document.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const put = (el, html) => { if (el.__html !== html) { el.innerHTML = html; el.__html = html; } };
// what is typed finds a name without its accents, and any part of it
const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(), found = () => { const f = plain(who); return S.speakers.filter(s => plain(s.name).includes(f) || s.id.includes(f)).sort((a, b) => plain(b.name).startsWith(f) - plain(a.name).startsWith(f)); };
const num = n => n.toLocaleString('en-US'), many = (n, one, more) => `${num(n)} ${n === 1 ? one : more}`;
const GROUPS = [['characters', 'Characters'], ['enemies', 'Enemies'], ['followers', 'Followers'], ['people', 'People of the road']];
const FILTERS = [['all', 'All'], ['doubt', 'Doubtful'], ['lacks', 'Missing'], ['kept', 'In the game']];
const SPEAKERS = [['all', 'All'], ['voice', 'Voice not confirmed'], ['doubt', 'Doubtful lines'], ['lacks', 'Something missing']];
const PLAY = '<svg viewBox="0 0 16 16"><path d="M3.5 1.5v13l11-6.5z"/></svg>', PAUSE = '<svg viewBox="0 0 16 16"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z"/></svg>';

let S = null, V = null, at = 'trial', filter = 'all', who = '', editing = null, timer = 0;
try { at = localStorage.getItem('gravitas-voices-at') || 'trial'; } catch { }
const isGroup = a => GROUPS.some(g => g[0] === a), speaker = id => S.speakers.find(s => s.id === id), groupOf = a => isGroup(a) ? a : speaker(a)?.group;
const face = p => `<span class="face">${p ? `<img src="${esc(p)}" alt="" loading="lazy">` : ''}</span>`;
const spell = s => { const m = Math.round(s / 60); return s < 90 ? `${Math.max(1, Math.round(s))} seconds` : m < 90 ? many(m, 'minute', 'minutes') : m < 60 * 20 ? `${Math.floor(m / 60)} hours ${m % 60 >= 5 ? `${Math.round(m % 60 / 5) * 5} minutes` : ''}`.replace(' 60 minutes', ' 55 minutes').trim() : `${Math.round(m / 60)} hours`; };
const about = seconds => S.pace && seconds ? `, about ${spell(seconds * S.pace)}` : '';

// ---------------------------------------------------------------- playing: one at a time
const audio = new Audio(), kept = new Map();
let playing = null;
async function fetched(url) {
  if (!kept.has(url)) { const r = await fetch(url); if (!r.ok) throw new Error('not there'); kept.set(url, URL.createObjectURL(await r.blob())); if (kept.size > 60) { const [first] = kept.keys(); URL.revokeObjectURL(kept.get(first)); kept.delete(first); } }
  return kept.get(url);
}
async function play(url, again) {
  if (playing === url && !again) { if (audio.paused) audio.play(); else audio.pause(); return true; }
  playing = url;
  let from; try { from = await fetched(url); } catch { if (playing === url) playing = null; toast('That recording could not be read.', true); return false; }
  if (playing !== url) return false;
  audio.src = from;
  try { await audio.play(); return true; } catch (e) { if (e.name !== 'AbortError') toast('The browser cannot play this recording: ' + e.message, true); return false; }
}
function marks() { for (const b of document.querySelectorAll('.play')) { const on = b.dataset.url === playing && !audio.paused; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.innerHTML = on ? PAUSE : PLAY; b.title = on ? 'Pause' : 'Play'; } } }
for (const e of ['play', 'pause', 'ended', 'emptied']) audio.addEventListener(e, marks);
const playBtn = (url, title = 'Play') => `<button class="play" data-act="play" data-url="${esc(url)}" title="${title}" ${url ? '' : 'disabled'}>${PLAY}</button>`;
const clipUrl = (id, n, t) => `/voice?id=${id}&m=voice&n=${n}&t=${t}`, lineUrl = l => l.t ? `/voice?id=${l.who}&m=${l.m}&n=${l.n}&t=${l.t}` : '';

// ---------------------------------------------------------------- above: ComfyUI and the work
function drawComfy() {
  const c = S.comfy, again = '<button class="btn small" data-act="check">Look again</button>';
  let html;
  if (S.fault) html = `<div class="say"><span class="dot bad"></span><span>The list of lines is missing.</span></div><p>${esc(S.fault)}</p>`;
  else if (c.state === 'looking') html = '<div class="say"><span class="dot busy"></span><span>Looking for ComfyUI.</span></div>';
  else if (c.state === 'away') html = `<div class="say"><span class="dot bad"></span><span>ComfyUI does not answer.</span></div><p class="quiet">Start ComfyUI. You can listen and choose without it.</p><div class="row">${again}</div>`;
  else if (c.state === 'ready') html = `<div class="say"><span class="dot good"></span><span>ComfyUI is ready to make voices.</span></div><div class="quiet small">Version ${esc(c.version)}${c.device ? ', ' + esc(c.device) : ''}</div>`;
  else html = `<div class="say"><span class="dot bad"></span><span>ComfyUI is there, and something is missing.</span></div>${c.problems.map(p => `<p class="small">${esc(p)}</p>`).join('')}
    <div class="row">${c.setup ? '<button class="btn small main" data-act="setup">Set up the voices</button>' : ''}${again}</div>`;
  put($('#comfy'), '<h3>ComfyUI</h3>' + html);
}

// nobody has a voice yet, or the program made one and the description was changed since
const noVoice = s => (s.voice === 'none' || s.voice === 'old') && !s.clips;
const sum = (l, f) => l.reduce((a, s) => a + f(s), 0);
function drawMaking() {
  const l = S.line, all = S.speakers, voiceless = all.filter(noVoice), lacks = sum(all, s => s.lacks), seldom = sum(all, s => s.seldom), t = S.trial, trialLacks = t.lines - t.kept - t.hear;
  const say = l.now ? `ComfyUI is making ${esc(l.now)}` : !l.count ? 'Nothing is being made.' : S.comfy.state !== 'ready' ? 'The recordings wait until ComfyUI is ready.'
    : l.others === 'picture' ? 'The voices begin when ComfyUI has finished its picture.' : 'ComfyUI is about to begin.';
  const notes = [];
  if (l.count) {
    notes.push(`${num(l.done)} made, ${num(l.count)} to go${l.again ? `, ${num(l.again)} of them made again because the first was doubtful` : ''}. Each goes into the game as soon as it is made.`);
    notes.push(l.left != null ? `Time left: about ${spell(l.left)}, measured on the last ${num(Math.min(300, S.measured))} recordings.` : 'The time is shown after the first five recordings. The very first takes longest, because ComfyUI loads the model for it.');
  } else if (trialLacks > 0 && t.kept + t.hear > 0) notes.push(`${many(trialLacks, 'line of the trial is', 'lines of the trial are')} missing or turned down. Make the trial makes ${trialLacks === 1 ? 'it' : 'them'} again.`);
  else if (trialLacks > 0) notes.push(`Begin with the trial: ${t.lines} lines by ${t.speakers} speakers, loud and quiet, to hear whether the voices do what the directions say.`);
  else if (voiceless.length) notes.push('Next the voices, one for each speaker, and then the lines. A voice that comes out badly can be made again at any time.');
  else if (lacks) notes.push('Every speaker has a voice. The lines can be made over a night; whatever is done stays done.');
  const next = trialLacks > 0 ? 'trial' : voiceless.length ? 'voices' : 'lines', vsec = sum(voiceless, s => s.clipSeconds || 0), lsec = sum(all, s => s.seconds), busy = n => n ? '' : 'disabled';
  put($('#making'), `<h3>Making voices</h3><div class="say"><span class="dot ${l.now ? 'busy' : l.count ? 'warn' : ''}"></span><span>${say}</span></div>${l.count ? `<div class="prog"><div class="bar"><i class="f" style="width:${100 * l.done / (l.done + l.count)}%"></i></div></div>` : ''}<div class="quiet">${notes.join(' ')}</div>
    <div class="row"><button class="btn ${next === 'trial' ? 'main' : ''}" data-act="make" data-what="trial" ${busy(trialLacks > 0 && !t.waits)}>Make the trial</button>
    <button class="btn ${next === 'voices' ? 'main' : ''}" data-act="make" data-what="voices" title="${many(voiceless.length, 'speaker has', 'speakers have')} no voice yet${about(vsec)}" ${busy(voiceless.length)}>Make the missing voices${voiceless.length ? ` (${voiceless.length})` : ''}</button>
    ${lacks || !seldom ? `<button class="btn ${next === 'lines' && lacks ? 'main' : ''}" data-act="make" data-what="${voiceless.length ? 'all' : 'lines'}" title="${many(lacks, 'line is', 'lines are')} missing${about(lsec + vsec)}. This can run unattended over a night.${voiceless.length ? ' First the voices, then their lines.' : ''}" ${busy(lacks)}>${voiceless.length ? 'Make everything' : 'Make the missing lines'}${lacks ? ` (${num(lacks)})` : ''}</button>
    <button class="btn" data-act="make" data-what="all" data-mixed="1" title="${voiceless.length ? 'First the missing voices, then all lines, both in random order' : 'All missing lines in random order'}, so that every speaker fills up bit by bit. What waits already is mixed as well." ${busy(lacks || l.count > 1)}>${voiceless.length ? 'Make everything in random order' : 'In random order'}</button>`
      : `<button class="btn" data-act="make" data-what="seldom" title="Lines that are heard only after many fights with the same enemy, or when one that ran is met again">Make the seldom heard lines (${num(seldom)})</button>`}
    <button class="btn" data-act="stop" ${busy(l.count)}>Stop</button></div>`);
  const bands = [];
  if (l.notice) bands.push(`<div class="band bad"><div class="row"><span class="grow">${esc(l.notice)}</span>${l.resting ? '<button class="btn small" data-act="goon">Try again</button><button class="btn small" data-act="stop">Leave it</button>' : ''}</div></div>`);
  else if (l.resting) bands.push(`<div class="band warn"><div class="row"><span class="grow">${many(l.resting, 'recording was', 'recordings were')} still waiting when the program was closed.</span><button class="btn small main" data-act="goon">Go on</button><button class="btn small" data-act="stop">Not now</button></div></div>`);
  if (S.old) bands.push(`<div class="band"><div class="row"><span class="grow">${many(S.old, 'recording belongs to a line', 'recordings belong to lines')} the game no longer has.</span><button class="btn small" data-act="tidy">Remove ${S.old === 1 ? 'it' : 'them'}</button></div></div>`);
  put($('#bands'), bands.join(''));
}

// ---------------------------------------------------------------- left: the trial, the groups, the speakers
function drawGroups() {
  const bar = (k, h, n) => `<span class="bar"><i class="f" style="width:${100 * k / (n || 1)}%"></i><i class="w" style="width:${100 * h / (n || 1)}%"></i></span>`;
  const sp = s => `<button class="sp ${s.id === at ? 'on' : ''}" data-act="go" data-id="${s.id}" title="${s.kept} in the game${s.doubt ? `, ${s.doubt} of them doubtful` : ''}, ${s.lacks + s.seldom} missing"><span class="sn">${esc(s.name)}</span><span class="sc ${s.lacks + s.seldom === 0 ? 'done' : ''}">${s.kept} of ${s.lines}</span></button>`;
  if (who.trim()) { const l = found(); return put($('#groups'), l.length ? l.map(sp).join('') : '<div class="gsep">Nobody of that name</div>'); }
  const t = S.trial, here = groupOf(at);
  put($('#groups'), `<button class="grp ${at === 'trial' ? 'on' : ''}" data-act="go" data-id="trial"><span class="gl">The trial</span><span class="gc">${t.kept} of ${t.lines}</span>${bar(t.kept, t.hear, t.lines)}</button><div class="gsep">All speakers</div>`
    + GROUPS.map(([id, label]) => { const l = S.speakers.filter(s => s.group === id), k = sum(l, s => s.kept), h = sum(l, s => s.hear), n = sum(l, s => s.lines); return `<button class="grp ${at === id ? 'on' : ''}" data-act="go" data-id="${id}" title="${num(k)} in the game, ${num(n - k)} missing"><span class="gl">${label}</span><span class="gc">${num(k)} of ${num(n)}</span>${bar(k, h, n)}</button>${here === id ? l.map(sp).join('') : ''}`; }).join(''));
}

// ---------------------------------------------------------------- right: a group
const passesS = (s, f) => f === 'all' || (f === 'voice' && s.voice === 'measure') || (f === 'doubt' && s.doubt) || (f === 'lacks' && (noVoice(s) || s.lacks));
function drawGroup() {
  const l = S.speakers.filter(s => s.group === at), name = GROUPS.find(g => g[0] === at)[1], unheard = l.filter(s => s.voice === 'measure').length, doubt = sum(l, s => s.doubt), none = l.filter(noVoice), lacks = sum(l, s => s.lacks), f = SPEAKERS.some(x => x[0] === filter) ? filter : 'all';
  put($('#head'), `<div class="head"><div><h2>${name}</h2><div class="counts">${many(l.length, 'speaker', 'speakers')}, ${num(sum(l, s => s.kept))} of ${num(sum(l, s => s.lines))} lines in the game${doubt ? `, <span class="hear">${num(doubt)} of them doubtful</span>` : ''}</div></div>
    <div class="filters">${SPEAKERS.map(([id, t]) => `<button class="${f === id ? 'on' : ''}" data-act="filter" data-id="${id}">${t} (${l.filter(s => passesS(s, id)).length})</button>`).join('')}</div></div>
    <div class="tools"><button class="btn small" data-act="voices" ${unheard ? '' : 'disabled'} title="Plays the voices one after another: confirm it, or have another made. You need not: the lines are made in these voices as they are">Hear the new voices${unheard ? ` (${unheard})` : ''}</button>
    <button class="btn small" data-act="doubts" ${doubt ? '' : 'disabled'} title="Plays the lines in which the program measured something odd, speaker after speaker. They are in the game all the same">Hear the doubtful lines${doubt ? ` (${num(doubt)})` : ''}</button><span class="grow"></span>
    <button class="btn small" data-act="make" data-what="voices" data-group="${at}" ${none.length ? '' : 'disabled'}>Make the missing voices${none.length ? ` (${none.length})` : ''}</button><button class="btn small" data-act="make" data-what="all" data-group="${at}" ${lacks ? '' : 'disabled'} title="${many(lacks, 'line', 'lines')}${about(sum(l, s => s.seconds))}">Make the missing lines${lacks ? ` (${num(lacks)})` : ''}</button></div>`);
  put($('#voice'), '');
  const rows = l.filter(s => passesS(s, f)).map(s => {
    const v = s.clips ? ['', 'The voice waits to be made.'] : s.voice === 'you' ? ['', 'Default voice set by you.'] : s.voice === 'measure' ? ['', 'Default voice made by the program.'] : s.voice === 'old' ? ['warn', 'The description was changed: the voice is made again with what is missing.'] : s.voice === 'none' ? ['', 'No voice yet.'] : ['bad', 'No description of a voice yet.'];
    return `<div class="spk" data-act="go" data-id="${s.id}" tabindex="0" role="button">${face(s.pic)}<span class="nm">${esc(s.name)}</span><span class="vs ${v[0]}">${s.error ? esc(s.error) : v[1]}</span><span class="ln">${s.kept} of ${s.lines} lines${s.waits ? `, ${s.waits} in the line` : ''}<span class="bar"><i class="f" style="width:${100 * s.kept / s.lines}%"></i><i class="w" style="width:${100 * s.hear / s.lines}%"></i></span></span><span class="stt ${s.hear ? 'hear' : ''}">${s.hear ? `${s.hear} to hear${s.doubt ? `, ${s.doubt} doubtful` : ''}` : ''}</span></div>`; });
  put($('#rows'), rows.join('') || '<div class="empty">Nobody here with this filter.</div>');
}

// ---------------------------------------------------------------- right: a speaker, or the trial
const odd = l => l.doubts && l.state !== 'lacks', recorded = l => l.state !== 'lacks';
const passes = (l, f) => f === 'all' || (f === 'hear' && l.state === 'hear') || (f === 'doubt' && odd(l)) || (f === 'lacks' && l.state === 'lacks') || (f === 'kept' && l.state === 'kept');
const inOrder = l => [...l.filter(odd), ...l.filter(x => !odd(x))];
function drawSpeaker() {
  if (!V || V.id !== at) { put($('#head'), ''); put($('#voice'), ''); $('#rows').replaceChildren(); $('#rows').__html = ''; return; }
  const l = V.lines, n = f => l.filter(x => passes(x, f)).length, f = FILTERS.some(x => x[0] === filter) ? filter : 'all', hear = n('hear'), made = l.filter(recorded).length, lacks = l.filter(x => x.state === 'lacks' && !x.waits), usual = lacks.filter(x => !x.seldom).length, trial = at === 'trial', noWords = !trial && !V.voice;
  const what = trial ? 'trial' : usual || !lacks.length ? 'all' : 'seldom', count = trial ? lacks.length : usual || lacks.length, any = !trial && (V.ref || V.clips.length || made || l.some(x => x.kept || x.made)), inGame = n('kept'), label = !trial && !V.ref ? 'Make the voice and the lines' : what === 'seldom' ? 'Make the seldom heard lines' : 'Make the missing ones';
  put($('#head'), `<div class="head"><div><h2>${esc(V.name)}</h2><div class="counts">${num(n('kept'))} of ${num(l.length)} lines in the game${hear ? `, <span class="hear">${hear} not in the game yet</span>` : ''}${n('doubt') ? `, <span class="hear">${n('doubt')} of them doubtful</span>` : ''}</div></div>
    <div class="filters">${FILTERS.map(([id, t]) => `<button class="${f === id ? 'on' : ''}" data-act="filter" data-id="${id}">${t} (${n(id)})</button>`).join('')}</div></div>
    <div class="tools"><button class="btn small" data-act="listen" ${made ? '' : 'disabled'} title="Plays every line, one after another, the doubtful ones first. You need not: they are in the game already. K leaves a line as it is, N has another made, Space pauses, and the arrow keys go back and forward.">Listen through${made ? ` (${made})` : ''}</button>
    ${hear ? '<button class="btn small yes" data-act="keepall">Keep all</button><button class="btn small no" data-act="none">None</button>' : ''}<span class="grow"></span>
    ${trial ? '' : `<button class="btn small no" data-act="remove" ${any ? '' : 'disabled'} title="Takes this voice and every line in it out of the game at once. Both count as missing then, and are made anew with what is missing. You can bring them back.">Remove the voice and all lines${inGame ? ` (${inGame})` : ''}</button>`}
    <button class="btn small" data-act="make" data-what="${what}" data-id="${trial ? '' : at}" ${count && !noWords ? '' : 'disabled'}>${label}${count ? ` (${count})` : ''}</button></div>`);
  if (trial) put($('#voice'), `<div class="band" style="margin:0 0 14px">Listen for three things: does the voice do what its direction says, is it the same person in both lines, and does the voice fit the painting? If the directions do not come through, stop here and say so: the other lines are made in the same way.${V.voiceless ? ` ${many(V.voiceless, 'of these speakers has', 'of these speakers have')} no voice yet; it is made first.` : ''}</div>`);
  else drawVoice();
  drawRows(inOrder(l).filter(x => passes(x, f) || editing === x.who + '/' + x.m), trial);
}

function drawVoice() {
  if (editing === 'voice' && $('#vIn')) return;   // what is being typed stays
  const r = V.ref, inUse = V.clips.find(c => c.use), rest = V.clips.filter(c => !c.use).sort((a, b) => a.n - b.n), sub = c => `<small class="${c.doubts.length ? 'warn' : ''}" title="${esc(c.before || '')}">${c.doubts.length ? esc(c.doubts[0]) : c.before != null ? 'made with an earlier description' : `${c.seconds.toFixed(1)} seconds`}</small>`;
  const status = V.clipsWait ? ['', `${many(V.clipsWait, 'clip waits', 'clips wait')} to be made`] : !V.voice ? ['warn', 'There is no description yet'] : ['', ''];
  const words = editing === 'voice' ? `<div class="edit"><label>Who speaks, and how the voice sounds: sex, age, build, pitch, pace, accent, bearing. Never the name of a real person.<textarea id="vIn" maxlength="600" spellcheck="false">${esc(V.voice)}</textarea></label><label>What is said in the clips, about eight seconds<input id="pIn" maxlength="400" value="${esc(V.sample)}" spellcheck="false"></label>
      <div class="row">${V.voice0 != null ? '<button class="linkbtn small" data-act="wordsBack">Back to the first description</button>' : ''}<span class="grow"></span><button class="btn small" data-act="editNo">Cancel</button><button class="btn small" data-act="words">Save</button><button class="btn small main" data-act="wordsMake">Save and make four clips</button></div></div>`
    : `<p class="desc">${esc(V.voice || 'Write in words who speaks and how the voice sounds.')}</p><p class="smp">“${esc(V.sample)}”</p>`;
  // the default voice stands alone and large; whatever else was made lies below it, each clip to be set as the default or deleted
  const main = r ? `<div class="deft ${r.you ? 'set' : ''}">${playBtn(clipUrl(V.id, 0, r.t), 'Play the default voice')}<div><b>Default voice<i>${r.n ? `Clip ${r.n}` : ''}</i></b><span>${r.you ? 'Set by you. Every line of this speaker is made in this voice.' : 'Made by the program. Every line of this speaker is made in this voice until you change it.'}${r.differs ? r.you ? ' It was made with an earlier description.' : ' It was made with an earlier description: “Make another” makes it with the new one.' : ''}${!r.you && inUse?.doubts.length ? ` ${esc(inUse.doubts[0])}` : ''}</span></div>${r.you ? '<span class="stt good">Set</span>' : `<div class="ac"><button class="btn small main" data-act="choose" data-n="${r.n}">Confirm</button><button class="btn small" data-act="another" title="One new clip, which is the voice from then on. This one stays below, to go back to it." ${V.clipsWait ? 'disabled' : ''}>Make another</button></div>`}</div>`
    : `<div class="deft none"><span></span><div><b>No default voice yet</b><span>${V.clipsWait ? V.clipsWait > 1 ? 'Several clips are being made. Then you choose one of them.' : 'It is being made.' : V.voice ? `It is made with the lines${rest.length ? ', or set one of the clips below' : ', or make four clips and choose one of them'}.` : 'Describe the voice first.'}</span></div></div>`;
  const clips = rest.map(c => `<div class="clip">${playBtn(clipUrl(V.id, c.n, c.t))}<span class="cn">Clip ${c.n}${sub(c)}</span><button class="btn small" data-act="choose" data-n="${c.n}">Set as default</button><button class="btn small no" data-act="drop" data-n="${c.n}">Delete</button></div>`).join('');
  put($('#voice'), `<div class="voice">${face(V.pic)}<div><h3>The voice <span class="stt ${status[0]}">${status[1]}</span></h3>${words}${V.error ? `<p class="note">${esc(V.error)}</p>` : ''}${main}
    ${clips ? `<h4>${many(rest.length, 'other clip', 'other clips')}</h4><div class="clips">${clips}</div>` : ''}<div class="now"><span class="links">${editing === 'voice' ? '' : '<button class="linkbtn small" data-act="editVoice">Change the description</button>'}${V.voice ? `<button class="linkbtn small" data-act="clips" ${V.clipsWait ? 'disabled' : ''}>Make four new clips</button>` : ''}${V.aside != null ? `<button class="linkbtn small" data-act="bringBack" title="${r ? 'What there is now is put aside in its place' : 'As it was before it was removed'}">Bring back the removed voice${V.aside ? ` and its ${many(V.aside, 'line', 'lines')}` : ''}</button>` : ''}</span>${r?.you && rest.length > 1 ? `<button class="linkbtn small del" data-act="dropRest">Delete all ${rest.length} other clips</button>` : ''}</div></div></div>`);
}

function lineHtml(l, named) {
  const id = `data-id="${l.who}" data-m="${l.m}"`, busy = l.waits === 'now' ? '<span class="stt run">being made</span>' : l.waits ? '<span class="stt wait">waits</span>' : '', edit = editing === l.who + '/' + l.m;
  const again = busy ? '' : `<button class="linkbtn" data-act="again" ${id}>${l.made ? 'Make again' : 'Make it'}</button>`, one = l.state === 'hear' ? `${busy}<button class="btn small yes" data-act="keep" data-n="${l.n}" ${id}>Keep</button><button class="btn small no" data-act="no" data-n="${l.n}" ${id}>No</button>` : l.state === 'kept' ? busy || '<span class="stt">In the game</span>' : busy || `<span class="stt">${l.why === 'no' ? 'Not this one' : l.why === 'voice' ? 'Made with another voice' : l.seldom ? 'Missing, seldom heard' : 'Missing'}</span>`;
  return `${playBtn(lineUrl(l))}<div><div class="tx">${esc(l.text)}</div>${edit ? '' : `<div class="dr">${esc(l.dir)}</div>`}${l.before ? `<div class="bf">Made with the direction: ${esc(l.before)}</div>` : ''}${odd(l) ? `<div class="dt">${l.doubts.map(esc).join(' ')}</div>` : ''}${l.error ? `<div class="er">${esc(l.error)}</div>` : ''}</div>
    <div class="oc">${named ? `<button class="linkbtn nm" data-act="go" data-id="${l.who}" title="Open the speaker: the voice and all lines">${esc(l.name)}</button>` : ''}${esc(l.occ)}</div>
    ${edit ? `<div class="edit"><label>How the line is spoken: the mood, then loudness or pace, then what lies beneath it<input id="dIn" maxlength="200" value="${esc(l.dir)}" spellcheck="false"></label><div class="row">${l.dir0 != null ? `<button class="linkbtn small" data-act="dirBack" ${id}>Back to: ${esc(l.dir0)}</button>` : ''}<span class="grow"></span><button class="btn small" data-act="editNo">Cancel</button><button class="btn small" data-act="dir" ${id}>Save</button><button class="btn small main" data-act="dirMake" ${id}>Save and make again</button></div></div>`
      : `<div class="ac"><div class="l1">${one}</div><div class="l2">${l.state === 'kept' ? `<button class="linkbtn" data-act="no" data-n="0" ${id}>Take out</button>` : ''}${again}<button class="linkbtn" data-act="edit" ${id}>Change the direction</button></div></div>`}`;
}
function drawRows(list, named) {
  const box = $('#rows'); if (!list.length) { put(box, '<div class="empty">Nothing here with this filter.</div>'); return; }
  if (box.__html) { box.__html = ''; box.replaceChildren(); }
  const have = new Map([...box.children].map(e => [e.dataset.key, e])); let before = null;
  for (const l of list) {
    const key = l.who + '/' + l.m; let el = have.get(key); if (!el) { el = document.createElement('div'); el.dataset.key = key; } have.delete(key);
    if (!(editing === key && el.querySelector('#dIn'))) { el.className = `lin ${l.state}${odd(l) ? ' doubt' : ''}${editing === key ? ' open' : ''}`; put(el, lineHtml(l, named)); }
    const next = before ? before.nextSibling : box.firstChild; if (el !== next) box.insertBefore(el, next); before = el;
  }
  for (const el of have.values()) el.remove();
}

function draw() {
  if (!S) return;
  if (at !== 'trial' && !isGroup(at) && !speaker(at)) at = 'trial'; if (at === 'trial' && !S.trial.lines) at = 'characters';
  drawComfy(); drawMaking(); drawGroups(); if (isGroup(at)) drawGroup(); else drawSpeaker(); marks();
}

// ---------------------------------------------------------------- listening through
// R: { items, i, name, answers, then } — an item is a line { l } or a voice { v: the speaker, clips, n }
let R = null, step = 0;
const itemUrl = x => x.l ? lineUrl(x.l) : x.clips?.length ? clipUrl(x.v.id, x.clips[x.n].n, x.clips[x.n].t) : '';
function begin(items, name, then) { if (!items.length) return toast('Nothing waits to be heard here.'); R = { items, i: 0, name, answers: new Map(), then }; $('#listen').hidden = false; hear(); }
async function detail(id) { const r = await fetch('/api/voices?speaker=' + encodeURIComponent(id), { cache: 'no-store' }); return r.ok ? r.json() : null; }
async function hear() {
  clearTimeout(step); const mine = R, x = R.items[R.i]; if (!x) return finish();
  if (x.v && !x.clips) { const d = await detail(x.v.id); if (R !== mine || R.items[R.i] !== x) return; x.clips = (d?.clips || []).filter(c => c.before == null).slice(0, 4).reverse(); x.d = d; const u = x.clips.findIndex(c => c.use); if (u > 0) x.clips.unshift(...x.clips.splice(u, 1)); x.n = 0; if (!x.clips.length) { R.items.splice(R.i, 1); return hear(); } }
  drawListen(); const url = itemUrl(x); if (!url) return go(1);
  play(url, true); const y = R.items[R.i + 1]; if (y?.l) fetched(lineUrl(y.l)).catch(() => { });
}
function go(by) { if (!R) return; clearTimeout(step); audio.pause(); R.i = Math.max(0, Math.min(R.items.length, R.i + by)); hear(); }
audio.addEventListener('ended', () => { if (R && R.items[R.i] && playing === itemUrl(R.items[R.i])) step = setTimeout(() => go(1), 1200); });
audio.addEventListener('pause', () => { if (R) paint(); }); audio.addEventListener('play', () => { clearTimeout(step); if (R) paint(); });
setInterval(() => { if (R && !audio.paused && audio.duration) { const b = $('#lbar'); if (b) b.style.width = Math.min(100, 100 * audio.currentTime / audio.duration) + '%'; } }, 60);
const keyOf = x => x.l ? x.l.who + '/' + x.l.m : x.v.id;
async function answer(yes) {
  const x = R?.items[R.i]; if (!x) return;
  if (x.l) { R.answers.set(keyOf(x), yes); const line = { id: x.l.who, m: x.l.m }; if (!yes) { quiet('no', { ...line, n: x.l.n }); quiet('again', line); } else if (x.l.state === 'hear') quiet('keep', { ...line, n: x.l.n }); return go(1); }
  if (yes) { R.answers.set(keyOf(x), true); quiet('choose', { id: x.v.id, n: x.clips[x.n].n }); return go(1); }
  // another clip of the same voice; after the last one, a new one is made, which is the voice then
  if (x.n + 1 < x.clips.length) { x.n++; audio.pause(); return hear(); }
  R.answers.set(keyOf(x), false); quiet('another', { id: x.v.id }); toast(`Another voice of “${x.v.name}” will be made.`); go(1);
}
// the clip that is heard is deleted, and the next one of the same voice is played; after the last, a new one is made
function dropThis() {
  const x = R?.items[R.i]; if (!x?.v || !x.clips) return; const [c] = x.clips.splice(x.n, 1); audio.pause();
  quiet('drop', { id: x.v.id, n: c.n }); if (x.clips.length) { if (x.n >= x.clips.length) x.n = 0; return hear(); }
  R.answers.set(keyOf(x), false); quiet('another', { id: x.v.id }); toast(`Another voice of “${x.v.name}” will be made.`); go(1);
}
function paint() { const b = $('#lpause'); if (b) b.firstChild.textContent = audio.paused ? 'Play' : 'Pause'; }
function drawListen() {
  const x = R.items[R.i], l = x.l, had = R.answers.get(keyOf(x)), key = (act, label, k, cls = '') => `<button class="btn ${cls}" data-act="${act}">${label}<kbd>${k}</kbd></button>`;
  const text = l ? l.text : V?.id === x.v.id ? V.sample : x.d?.sample || '', name = l ? l.name || R.name : x.v.name, pic = l ? l.pic || speaker(l.who)?.pic : x.v.pic;
  put($('#listen'), `<div class="lbox" role="dialog" aria-label="Listen through">${face(pic)}<div class="lb"><div class="top1"><h2>${esc(name)}</h2><span class="of">${R.i + 1} of ${R.items.length}</span><button class="linkbtn" data-act="endlisten">Close</button></div><div class="occ">${esc(l ? l.occ : x.clips.length > 1 ? `Clip ${x.n + 1} of ${x.clips.length} for this voice` : 'The voice')}</div>
    <div class="say2"><div class="big2 ${text.length > 90 ? 'long' : ''}">${esc(text)}</div><div class="dir2">${esc(l ? l.dir : x.d?.voice || '')}</div>${(l ? l.doubts : x.clips[x.n].doubts)?.length ? `<div class="dt">${(l ? l.doubts : x.clips[x.n].doubts).map(esc).join(' ')}</div>` : ''}</div>
    <div class="bar"><i class="f" id="lbar" style="width:0"></i></div><div class="keys">${key('yes', l ? 'Good' : 'Set as default voice', 'K', 'yes' + (had === true ? ' chosen' : ''))}${key('nay', l ? 'Make another' : x.n + 1 < x.clips.length ? 'Next clip' : 'Make another', 'N', 'no' + (had === false ? ' chosen' : ''))}</div>
    <div class="keys2">${key('back', 'Back', '←')}<button class="btn" data-act="pause" id="lpause"><span>Pause</span><kbd>Space</kbd></button>${l ? '' : key('dropThis', 'Delete this clip', 'D', 'no')}${key('on', 'Forward', '→')}</div></div></div>`);
  paint();
}
async function finish() {
  const yes = [...R.answers.values()].filter(Boolean).length, no = R.answers.size - yes, left = R.items.filter(x => !R.answers.has(keyOf(x))), voices = !!R.items[0].v, next = R.then?.(); R.open = left; R.next = next;
  put($('#listen'), `<div class="lbox" style="grid-template-columns:minmax(0,1fr);width:min(720px,94vw)"><div class="lb" style="min-height:0"><h2>${esc(R.name)}: heard</h2><div class="sum" style="margin-top:16px"><div><b>${yes}</b><span>${voices ? 'voices confirmed' : 'good'}</span></div><div><b>${no}</b><span>will be made again</span></div><div><b>${left.length}</b><span>${voices ? 'still open' : 'without an answer: they stay in the game'}</span></div></div>
    <div class="row" style="margin-top:16px">${left.length ? '<button class="btn" data-act="openones">Hear the open ones</button>' : ''}<span class="grow"></span>${next ? `<button class="btn main" data-act="nextone">Go on with ${esc(next.name)} (${next.doubt})</button>` : ''}<button class="btn ${next ? '' : 'main'}" data-act="endlisten">Close</button></div></div></div>`);
}
async function close() { clearTimeout(step); audio.pause(); R = null; $('#listen').hidden = true; put($('#listen'), ''); await sending; read(); }
// lines of a speaker; of the doubtful ones afterwards those of the next speaker of the same group
async function listen(id, doubts) {
  await sending; const d = await detail(id); if (!d) return; const g = groupOf(id), l = inOrder(d.lines).filter(doubts ? odd : recorded);
  begin(l.map(l => ({ l })), d.name, !doubts ? null : () => { const all = S.speakers.filter(s => s.group === g), i = all.findIndex(s => s.id === id); return [...all.slice(i + 1), ...all.slice(0, i)].find(s => s.doubt); });
}
const hearVoices = () => begin(S.speakers.filter(s => s.group === at && s.voice === 'measure').map(v => ({ v })), 'The voices');

// ---------------------------------------------------------------- the program
async function read() {
  clearTimeout(timer);
  try {
    const want = at, [a, b] = await Promise.all([fetch('/api/voices', { cache: 'no-store' }).then(r => r.json()), isGroup(want) ? null : detail(want)]);
    S = a; if (b && want === at) V = b; $('#offline').hidden = true; draw();
  } catch (e) { if (e instanceof TypeError && /fetch|network|load/i.test(e.message)) $('#offline').hidden = false; else throw e; }
  finally { clearTimeout(timer); timer = setTimeout(read, S && (S.line.count || S.comfy.state === 'looking') ? 1000 : 2500); }
}
async function post(button, body) { const r = await fetch('/api/voice-' + button, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return r.json(); }
async function send(button, body = {}) { try { const a = await post(button, body); toast(a.message, !a.ok); await read(); return a.ok; } catch { $('#offline').hidden = false; return false; } }
// while listening nothing is said about an answer, unless it could not be taken; they are sent one after another
let sending = Promise.resolve();
function quiet(button, body) { sending = sending.then(() => post(button, body)).then(a => { if (!a.ok) toast(a.message, true); }).catch(() => { $('#offline').hidden = false; }); }
let hide = 0;
function toast(text, bad) { const t = $('#toast'); t.textContent = text; t.classList.toggle('bad', !!bad); t.hidden = false; clearTimeout(hide); hide = setTimeout(() => { t.hidden = true; }, bad ? 7000 : 3500); }
function show(id) { at = id; filter = 'all'; editing = null; who = ''; $('#who').value = ''; try { localStorage.setItem('gravitas-voices-at', id); } catch { } draw(); scrollTo(0, 0); read(); }
const done = ok => { if (ok) { editing = null; $('#voice').__html = ''; for (const e of $('#rows').children) if (e.querySelector('#dIn')) e.__html = ''; draw(); } };

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const { id, m, what, group } = b.dataset, n = Number(b.dataset.n);
  switch (b.dataset.act) {
    case 'go': show(id); break;
    case 'filter': filter = id; draw(); break;
    case 'play': play(b.dataset.url); break;
    case 'check': send('check'); break;
    case 'setup': send('setup'); break;
    case 'make': if (what === 'trial' && at !== 'trial') show('trial'); send('make', { what, group, id, mixed: !!b.dataset.mixed }); break;
    case 'stop': send('stop'); break;
    case 'goon': send('go-on'); break;
    case 'tidy': send('tidy'); break;
    case 'keep': send('keep', { id, m, n }); break;
    case 'no': send('no', { id, m, n }); break;
    case 'again': send('again', { id, m }); break;
    case 'keepall': send('keep-all', { id: at }); break;
    case 'none': send('none', { id: at }); break;
    case 'choose': send('choose', { id: at, n }); break;
    case 'clips': send('clips', { id: at }); break;
    case 'another': send('another', { id: at }); break;
    case 'drop': send('drop', { id: at, n }); break;
    case 'remove': send('remove', { id: at }); break;
    case 'bringBack': send('bring-back', { id: at }); break;
    case 'dropRest': send('drop', { id: at, others: true }); break;
    case 'editVoice': editing = 'voice'; draw(); $('#vIn')?.focus(); break;
    case 'edit': editing = id + '/' + m; draw(); $('#dIn')?.focus(); break;
    case 'editNo': done(true); break;
    case 'words': case 'wordsMake': send('words', { id: at, voice: $('#vIn').value, sample: $('#pIn').value, make: b.dataset.act === 'wordsMake' }).then(done); break;
    case 'wordsBack': send('words', { id: at, voice: '' }).then(done); break;
    case 'dir': case 'dirMake': send('direct', { id, m, direction: $('#dIn').value, make: b.dataset.act === 'dirMake' }).then(done); break;
    case 'dirBack': send('direct', { id, m, direction: '' }).then(done); break;
    case 'listen': listen(at); break;
    case 'doubts': { const s = S.speakers.find(s => s.group === at && s.doubt); if (s) listen(s.id, true); break; }
    case 'voices': hearVoices(); break;
    case 'yes': answer(true); break;
    case 'nay': answer(false); break;
    case 'back': go(-1); break;
    case 'on': go(1); break;
    case 'pause': pause(); break;
    case 'dropThis': dropThis(); break;
    case 'openones': { const l = R.open, name = R.name, then = R.then; begin(l, name, then); break; }
    case 'nextone': listen(R.next.id, true); break;
    case 'endlisten': close(); break;
  }
});
function pause() { if (!audio.paused) { audio.pause(); clearTimeout(step); } else { clearTimeout(step); if (audio.ended) play(itemUrl(R.items[R.i]), true); else audio.play(); } }
$('#who').addEventListener('input', e => { who = e.target.value; if (S) drawGroups(); });
document.addEventListener('keydown', e => {
  const typing = e.target.closest('textarea, input');
  if (R) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, on = !!R.items[R.i];
    const act = on ? { k: () => answer(true), n: () => answer(false), d: dropThis, ' ': pause, ArrowLeft: () => go(-1), ArrowRight: () => go(1) }[k] : k === 'ArrowLeft' ? () => go(-1) : null;
    if (k === 'Escape') close(); else if (act) { e.preventDefault(); if (!e.repeat) act(); }
    return;
  }
  if (e.key === 'Escape' && editing) done(true);
  if (e.key === 'Escape' && typing?.id === 'who') { typing.value = who = ''; drawGroups(); }
  if (e.key === 'Enter' && typing?.id === 'who' && who.trim() && S) { const [s] = found(); if (s) show(s.id); }
  if (e.key === 'Enter' && typing?.id === 'dIn') $('[data-act=dirMake]')?.click();
  if (e.key === 'Enter' && e.target.classList.contains('spk')) show(e.target.dataset.id);
  if (e.key === ' ' && playing && !typing && !e.target.closest('button')) { e.preventDefault(); if (audio.paused) audio.play(); else audio.pause(); }
});
document.addEventListener('keyup', e => { if (R && e.key === ' ') e.preventDefault(); });
read();
