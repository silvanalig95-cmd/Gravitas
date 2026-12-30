'use strict';
// The page of the sounds: their takes, listening, choosing, and other words. It asks the program (GET /api/sounds) what
// there is and draws it; every button is a POST to /api/sound-... Only what changed is drawn anew, so that a sound goes
// on playing and a text goes on being typed while takes arrive.

const $ = s => document.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const put = (el, html) => { if (el.__html !== html) { el.innerHTML = html; el.__html = html; } };
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const GROUPS = [['fight', 'The fight'], ['table', 'Cards and sheets'], ['road', 'The road'], ['ambience', 'Ambience'], ['music', 'Music']];
const FILTERS = [['all', 'All'], ['choose', 'To choose'], ['none', 'Nothing made yet'], ['picked', 'In the game']];
const PLAY = '<svg viewBox="0 0 16 16"><path d="M3.5 1.5v13l11-6.5z"/></svg>', PAUSE = '<svg viewBox="0 0 16 16"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z"/></svg>';

let S = null, group = 'trial', filter = 'all', editing = null, timer = 0;
try { group = localStorage.getItem('gravitas-sounds-group') || 'trial'; } catch { }

// ---------------------------------------------------------------- playing: one sound at a time
const audio = new Audio(), kept = new Map();
let playing = null, repeat = false;
async function play(key, url) {
  if (playing === key) { if (audio.paused) audio.play(); else audio.pause(); return; }
  playing = key;
  let at = kept.get(url);
  if (!at) {
    // fetched whole, so that one can jump to any place in it
    const r = await fetch(url);
    if (!r.ok) { playing = null; return toast('That take could not be read.', true); }
    at = URL.createObjectURL(await r.blob());
    kept.set(url, at);
    if (kept.size > 40) { const [first] = kept.keys(); URL.revokeObjectURL(kept.get(first)); kept.delete(first); }
  }
  if (playing !== key) return;
  audio.src = at; audio.loop = repeat;
  audio.play().catch(e => { if (e.name !== 'AbortError') toast('The browser cannot play this take: ' + e.message, true); });
}
function marks() {
  for (const b of document.querySelectorAll('.play')) {
    const on = b.dataset.key === playing && !audio.paused;
    if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.innerHTML = on ? PAUSE : PLAY; b.title = on ? 'Pause' : 'Play'; }
  }
  for (const s of document.querySelectorAll('.seek')) s.querySelector('i').style.width = s.dataset.key === playing && audio.duration ? (100 * audio.currentTime / audio.duration) + '%' : '0';
}
for (const e of ['play', 'pause', 'ended', 'emptied', 'seeked']) audio.addEventListener(e, marks);
audio.addEventListener('ended', () => { audio.currentTime = 0; });
setInterval(() => { if (!audio.paused) marks(); }, 80);

// ---------------------------------------------------------------- what is shown
const inGroup = (s, g) => g === 'trial' ? s.trial : s.group === g;
const passes = s => filter === 'all' || (filter === 'choose' && s.made.length && s.pick == null) || (filter === 'none' && !s.made.length && s.pick == null) || (filter === 'picked' && s.pick != null);
const length = n => n >= 60 && n % 30 === 0 ? `${n / 60} min` : `${n} s`;
const spell = n => n < 60 ? `${n} seconds` : many(Math.round(n / 60), 'minute', 'minutes');

function drawComfy() {
  const c = S.comfy, big = c.missing.some(m => m.file.includes('medium')), rows = c.missing.map(m =>
    `<li><a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.file)}</a><span class="to">into ${esc(m.folder)}</span></li>`).join('');
  const again = '<div class="row"><button class="btn small" data-act="check">Look again</button></div>';
  let html;
  if (S.fault) html = `<div class="say"><span class="dot bad"></span><span>The list of sounds is missing.</span></div><p>${esc(S.fault)}</p>`;
  else if (c.state === 'looking') html = '<div class="say"><span class="dot busy"></span><span>Looking for ComfyUI.</span></div>';
  else if (c.state === 'away') html = `<div class="say"><span class="dot bad"></span><span>ComfyUI does not answer.</span></div><p class="quiet">Start ComfyUI. You can listen and choose without it.</p>${again}`;
  else {
    html = `<div class="say"><span class="dot ${c.state === 'ready' ? rows ? 'warn' : 'good' : 'bad'}"></span><span>${c.state === 'ready' ? 'ComfyUI is ready to make sounds.' : 'ComfyUI is there, and something is missing.'}</span></div>
      <div class="quiet small">Version ${esc(c.version)}${c.device ? ', ' + esc(c.device) : ''}</div>`;
    if (c.old) html += '<p class="small">This ComfyUI is older than 0.22, the first version that knows Stable Audio 3. Update it if the takes fail.</p>';
    if (c.problems.length) html += `<ul>${c.problems.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
    if (rows) html += `<p class="small" style="margin-top:8px">${c.state === 'ready' ? (big ? 'Ambience and music need one more file.' : 'The effects need one more file.') : 'Download these files:'} Then restart ComfyUI.</p><ul class="files">${rows}</ul>`;
    if (rows || c.problems.length) html += again;
  }
  put($('#comfy'), '<h3>ComfyUI</h3>' + html);
}

function drawMaking() {
  const l = S.line, trial = S.sounds.filter(s => s.trial), lacks = s => s.pick == null && s.made.length + s.waiting < s.takes;
  const say = l.now ? `ComfyUI is making: ${esc(l.now)}, take ${l.take}.` : !l.count ? 'Nothing is being made.'
    : S.comfy.state !== 'ready' ? 'The takes wait until ComfyUI is ready.' : l.painting ? 'The takes begin when ComfyUI has finished its picture.' : 'ComfyUI is about to begin.';
  const notes = [], behind = l.count - (l.now ? 1 : 0);
  if (behind > 0) notes.push(`${many(behind, 'take waits', 'takes wait')}${l.now ? ' behind it' : ''}.`);
  if (l.left && l.count > 1) notes.push(`Time left: about ${spell(Math.max(1, l.left))}.`);
  if (l.now && l.since > 15 && !l.left) notes.push('The first take takes longest, because ComfyUI loads the model for it.');
  if (l.count) notes.push('Pictures wait until the sounds are made.');
  put($('#making'), `<h3>Making sounds</h3><div class="say"><span class="dot ${l.now ? 'busy' : l.count ? 'warn' : ''}"></span><span>${say}</span></div><div class="quiet">${notes.join(' ') || (trial.some(lacks) ? 'Begin with the trial: a few sounds of every kind.' : 'Listen to the takes, and choose with “Use this”.')}</div>
    <div class="row"><button class="btn ${trial.some(lacks) ? 'main' : ''}" data-act="trial" ${trial.some(lacks) ? '' : 'disabled'}>Make the trial (${trial.length} sounds)</button>
    <button class="btn" data-act="all" ${S.sounds.some(lacks) ? '' : 'disabled'}>Make everything that is missing</button><button class="btn" data-act="stop" ${l.count ? '' : 'disabled'}>Stop</button></div>`);
  put($('#bands'), l.notice ? `<div class="band bad">${esc(l.notice)}</div>` : '');
}

function drawGroups() {
  const row = ([id, label]) => {
    const l = S.sounds.filter(s => inGroup(s, id)), done = l.filter(s => s.pick != null).length, choose = l.filter(s => s.pick == null && s.made.length).length;
    return `<button class="grp ${id === group ? 'on' : ''}" data-act="group" data-id="${id}" title="${done} in the game, ${choose} to choose, ${l.length - done - choose} without a take">
      <span class="gl">${label}</span><span class="gc">${done} of ${l.length}</span><span class="bar"><i class="f" style="width:${100 * done / (l.length || 1)}%"></i><i class="w" style="width:${100 * choose / (l.length || 1)}%"></i></span></button>`;
  };
  put($('#groups'), row(['trial', 'The trial']) + '<div class="gsep">All sounds</div>' + GROUPS.map(row).join(''));
}

function drawHead() {
  const l = S.sounds.filter(s => inGroup(s, group)), name = group === 'trial' ? 'The trial' : (GROUPS.find(g => g[0] === group) || GROUPS[0])[1];
  const n = f => { const was = filter; filter = f; const c = l.filter(passes).length; filter = was; return c; };
  put($('#head'), `<div class="head"><div><h2>${name}</h2><div class="counts">${n('picked')} of ${l.length} in the game, ${n('choose')} to choose</div></div>
    <div class="row"><button class="btn small" data-act="repeat" title="A sound begins again when it ends: so one hears whether ambience and music can run on">${repeat ? 'Repeat: on' : 'Repeat: off'}</button>
    <div class="filters">${FILTERS.map(([id, t]) => `<button class="${filter === id ? 'on' : ''}" data-act="filter" data-id="${id}">${t} (${n(id)})</button>`).join('')}</div></div></div>
    ${group === 'trial' ? '' : `<div class="tools"><button class="btn small" data-act="make" ${l.some(s => s.pick == null && s.made.length + s.waiting < s.takes) ? '' : 'disabled'}>Make the missing ones of this group</button></div>`}`);
}

function takeHtml(s, key, url, name, isPick, buttons) {
  return `<div class="take ${isPick ? 'pick' : ''}"><button class="play" data-act="play" data-key="${key}" data-url="${esc(url)}" title="Play">${PLAY}</button>
    <span class="tn">${name}</span><span class="tb">${buttons}</span><div class="seek" data-act="seek" data-key="${key}"><span><i></i></span></div></div>`;
}
function rowHtml(s) {
  const takes = s.made.map(m => takeHtml(s, `${s.id} ${m.n}`, `/sound?id=${s.id}&n=${m.n}&t=${m.t}`, `Take ${m.n}${s.pick === m.n ? ', in use' : ''}${m.before ? ` <span class="old" title="${esc(m.before)}">earlier words</span>` : ''}`, s.pick === m.n,
    s.pick === m.n ? `<button class="linkbtn" data-act="unpick" data-id="${s.id}">Take out</button>`
      : `<button class="linkbtn" data-act="pick" data-id="${s.id}" data-n="${m.n}">Use this</button><button class="linkbtn rm" data-act="remove" data-id="${s.id}" data-n="${m.n}">Delete</button>`));
  // the game's sound whose take is no longer there
  if (s.pick != null && !s.made.some(m => m.n === s.pick)) takes.unshift(takeHtml(s, `${s.id} 0`, `/sound?id=${s.id}&n=0&t=${s.pickT}`, 'In the game', true, `<button class="linkbtn" data-act="unpick" data-id="${s.id}">Take out</button>`));
  const state = s.now ? 'being made' : s.waiting ? many(s.waiting, 'take waits', 'takes wait') : '';
  const words = editing === s.id
    ? `<div class="edit"><textarea id="wIn" maxlength="1000" spellcheck="false" aria-label="The words for this sound">${esc(s.prompt)}</textarea>
        <div class="row"><label>Length <input id="sIn" type="number" min="1" max="${s.model === 'sfx' ? 120 : 360}" step="1" value="${s.seconds}"> seconds</label><span class="grow"></span>
        ${s.changed ? `<button class="linkbtn small" data-act="wordsBack" data-id="${s.id}">Back to the first words</button>` : ''}<button class="btn small" data-act="wordsNo">Cancel</button>
        <button class="btn small" data-act="words" data-id="${s.id}">Save</button><button class="btn small main" data-act="wordsMake" data-id="${s.id}">Save and make ${s.takes} takes</button></div></div>`
    : `<p class="ws">${esc(s.prompt)}</p>`;
  return `<div class="sh"><span class="nm">${esc(s.name)}</span><span class="len">${length(s.seconds)}</span>${state ? `<span class="wt">${state}</span>` : ''}
    <span class="acts"><button class="linkbtn small" data-act="more" data-id="${s.id}">${s.made.length ? 'Two more takes' : 'Make it'}</button>${editing === s.id ? '' : `<button class="linkbtn small" data-act="edit" data-id="${s.id}">Change the words</button>`}</span></div>
    ${words}${s.error ? `<div class="er">${esc(s.error)}</div>` : ''}${takes.length ? `<div class="takes">${takes.join('')}</div>` : ''}`;
}
function drawRows() {
  const box = $('#rows'), l = S.sounds.filter(s => inGroup(s, group) && (passes(s) || editing === s.id)), have = new Map([...box.children].map(e => [e.dataset.id, e]));
  if (!l.length) { box.replaceChildren(); box.innerHTML = '<div class="empty">Nothing here with this filter.</div>'; return; }
  let before = null;
  for (const s of l) {
    let el = have.get(s.id);
    if (!el) { el = document.createElement('div'); el.dataset.id = s.id; }
    have.delete(s.id);
    el.className = 'snd' + (s.pick != null ? ' has' : '');
    const typed = editing === s.id && el.querySelector('#wIn') && { w: el.querySelector('#wIn').value, s: el.querySelector('#sIn').value, a: document.activeElement?.id, at: el.querySelector('#wIn').selectionStart };
    const html = rowHtml(s);
    if (el.__html !== html) {
      put(el, html);
      if (typed) { const w = el.querySelector('#wIn'); w.value = typed.w; el.querySelector('#sIn').value = typed.s; if (typed.a === 'wIn') { w.focus(); w.setSelectionRange(typed.at, typed.at); } else if (typed.a === 'sIn') el.querySelector('#sIn').focus(); }
    }
    const next = before ? before.nextSibling : box.firstChild;
    if (el !== next) box.insertBefore(el, next);
    before = el;
  }
  for (const el of have.values()) el.remove();
  for (const el of [...box.children]) if (!el.dataset.id) el.remove();
}
function draw() { if (!S) return; drawComfy(); drawMaking(); drawGroups(); drawHead(); drawRows(); marks(); }

// ---------------------------------------------------------------- the program
async function read() {
  clearTimeout(timer);
  try {
    const r = await fetch('/api/sounds', { cache: 'no-store' });
    S = await r.json(); $('#offline').hidden = true; draw();
  } catch { $('#offline').hidden = false; }
  timer = setTimeout(read, S && (S.line.count || S.comfy.state === 'looking') ? 900 : 2500);
}
async function send(button, body = {}) {
  try {
    const r = await fetch('/api/sound-' + button, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), a = await r.json();
    toast(a.message, !a.ok); await read(); return a.ok;
  } catch { $('#offline').hidden = false; return false; }
}
let hide = 0;
function toast(text, bad) { const t = $('#toast'); t.textContent = text; t.classList.toggle('bad', !!bad); t.hidden = false; clearTimeout(hide); hide = setTimeout(() => { t.hidden = true; }, bad ? 7000 : 3500); }

async function saveWords(id, make) {
  if (await send('words', { id, prompt: $('#wIn').value, seconds: Number($('#sIn').value) || undefined, make })) { editing = null; draw(); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const id = b.dataset.id, n = Number(b.dataset.n);
  switch (b.dataset.act) {
    case 'group': group = id; try { localStorage.setItem('gravitas-sounds-group', id); } catch { } draw(); scrollTo(0, 0); break;
    case 'filter': filter = id; draw(); break;
    case 'repeat': repeat = !repeat; audio.loop = repeat; draw(); break;
    case 'check': send('check'); break;
    case 'trial': group = 'trial'; send('make', { trial: true }); break;
    case 'all': send('make'); break;
    case 'make': send('make', { group }); break;
    case 'stop': send('stop'); break;
    case 'more': send('more', { id, count: S.sounds.find(s => s.id === id).made.length ? 2 : S.sounds.find(s => s.id === id).takes }); break;
    case 'pick': send('pick', { id, n }); break;
    case 'unpick': send('unpick', { id }); break;
    case 'remove': if (playing === `${id} ${n}`) audio.pause(); send('remove', { id, n }); break;
    case 'edit': editing = id; draw(); $('#wIn')?.focus(); break;
    case 'wordsNo': editing = null; draw(); break;
    case 'words': saveWords(id, false); break;
    case 'wordsMake': saveWords(id, true); break;
    case 'wordsBack': send('words', { id, prompt: '' }).then(ok => { if (ok) { editing = null; draw(); } }); break;
    case 'play': play(b.dataset.key, b.dataset.url); break;
    case 'seek': if (b.dataset.key === playing && audio.duration) { const r = b.getBoundingClientRect(); audio.currentTime = audio.duration * Math.min(.999, Math.max(0, (e.clientX - r.left) / r.width)); } break;
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && editing) { editing = null; draw(); }
  if (e.key === ' ' && playing && !e.target.closest('textarea, input, button')) { e.preventDefault(); if (audio.paused) audio.play(); else audio.pause(); }
});
read();
