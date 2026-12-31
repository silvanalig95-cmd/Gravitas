// The voices of the stand-in for ComfyUI (fake-comfy.js): the boxes of the add-on ComfyUI-VoxCPM with the inputs its own file voxcpm2_nodes.py (version 0.3.1) names, and something that sounds a little like
// speech, as a FLAC file: one hum for each word, with the pauses of the punctuation. Nobody is imitated; it only has a length, a pitch, and an end that can be measured.
'use strict';

const number = (kind, value, min, max) => [kind, { default: value, min, max }], text = value => ['STRING', { multiline: true, default: value }], yes = value => ['BOOLEAN', { default: value }], choice = (...of) => ['COMBO', { default: of[0], options: of }];
const usual = {
  model_name: choice('VoxCPM2'), lora_name: choice('None'), voice_description: text(''), text: text('Hello.'), cfg_value: number('FLOAT', 2, 1, 10), inference_timesteps: number('INT', 10, 1, 100), max_tokens: number('INT', 4096, 64, 8192),
  normalize_text: yes(true), seed: number('INT', 42, -1, 18446744073709551615), force_offload: yes(false), dtype: choice('auto', 'bf16', 'fp16'), device: choice('cuda', 'cpu'), torch_compile: yes(false),
};
const boxes = {
  VoxCPM2_TTS: { required: usual },
  VoxCPM2_Clone: { required: { ...usual, reference_audio: ['AUDIO', {}], prompt_text: ['STRING', { multiline: true }], enable_denoiser: yes(false), enable_asr: yes(false), retry_max_attempts: number('INT', 3, 0, 10), retry_threshold: number('FLOAT', 6, 2, 20) } },
};

// ComfyUI looks at every input before it takes a job: is it there, is it one of the choices, is it within its bounds, and is the file there. So does this.
function faults(graph, uploads) {
  const wrong = {}, say = (id, box, message, details) => { (wrong[id] = wrong[id] || { class_type: box.class_type, errors: [] }).errors.push({ message, details }); };
  for (const [id, box] of Object.entries(graph)) {
    if (box.class_type === 'LoadAudio' && !uploads.has(box.inputs.audio)) say(id, box, 'Custom validation failed for node', `audio - Invalid audio file: ${box.inputs.audio}`);
    for (const [name, [kind, o = {}]] of Object.entries((boxes[box.class_type] || {}).required || {})) {
      const v = box.inputs[name];
      if (v === undefined) say(id, box, 'Required input is missing', name);
      else if (kind === 'COMBO' && !o.options.includes(v)) say(id, box, 'Value not in list', `${name}: '${v}' not in ${JSON.stringify(o.options)}`);
      else if ((kind === 'INT' || kind === 'FLOAT') && (typeof v !== 'number' || v < o.min || v > o.max)) say(id, box, 'Value out of bounds', `${name}: ${v}`);
      else if (kind === 'BOOLEAN' && typeof v !== 'boolean') say(id, box, 'Failed to convert an input value to a BOOLEAN value', name);
      else if (kind === 'AUDIO' && !(Array.isArray(v) && graph[v[0]])) say(id, box, 'Bad linked input', name);
    }
  }
  return Object.keys(wrong).length ? { error: { type: 'prompt_outputs_failed_validation', message: 'Prompt outputs failed validation', details: '' }, node_errors: wrong } : null;
}

const boxOf = graph => Object.values(graph || {}).find(b => b.class_type in boxes), speaks = graph => !!boxOf(graph);
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const RATE = 48000;

// A hum for each word: the tones of a pitch, louder round two places that the word decides, as a mouth does it.
function speech(graph, spoil) {
  const { inputs } = boxOf(graph), said = inputs.text, clip = Object.values(graph).find(b => b.class_type === 'LoadAudio'), pitch = spoil === 'high' ? 290 : clip ? 95 + hash(clip.inputs.audio.split('-').slice(0, 3).join()) % 15 : 85 + hash(inputs.voice_description) % 60;
  let words = said.split(/\s+/).filter(Boolean); if (spoil === 'short') words = words.slice(0, 1); if (spoil === 'long') words = Array(3).fill(words).flat(); if (spoil === 'twice') words = [...words.map((w, i) => i === words.length - 1 ? w.replace(/[.,?!]*$/, '.') : w), ...words];
  const parts = [], gap = s => parts.push(new Float64Array(Math.round(s * RATE)));
  gap(.12);
  for (const w of words) {
    const letters = w.replace(/[^\p{L}]/gu, ''), n = Math.round(RATE * (.09 + .05 * letters.length)), x = new Float64Array(n), a = 300 + hash(letters) % 500, b = 1000 + hash(letters + '2') % 1400, wave = 1 + ((hash(letters + inputs.seed) % 100) - 50) / 900;
    for (let k = 1; k * pitch < 3600; k++) { const f = k * pitch * wave, g = Math.exp(-(((f - a) / 160) ** 2)) + .5 * Math.exp(-(((f - b) / 220) ** 2)) + .02, step = 2 * Math.PI * f / RATE; for (let i = 0; i < n; i++) x[i] += g * Math.sin(step * i); }
    for (let i = 0; i < n; i++) x[i] *= Math.min(1, i / 900, (n - i) / 1500);
    parts.push(x); gap(/[.?!]$/.test(w) ? .3 : /[,;:]$/.test(w) ? .16 : .04);
  }
  gap(.2);
  let all = new Float64Array(parts.reduce((n, p) => n + p.length, 0)), at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
  if (spoil === 'cut') all = all.subarray(0, Math.round(all.length - .2 * RATE - .34 * RATE - .12 * RATE)); if (spoil === 'silent') all.fill(0);
  let top = 1e-9; for (const v of all) top = Math.max(top, Math.abs(v)); const out = new Int16Array(all.length), gain = (spoil === 'loud' ? 3 : .6) / top;
  for (let i = 0; i < all.length; i++) out[i] = Math.round(32767 * Math.max(-1, Math.min(1, all[i] * gain)));
  return out;
}

// The plainest FLAC there is: every sample as it stands. With a block beside it, as ComfyUI writes its workflow into every file.
function flac(graph, spoil) {
  const x = speech(graph, spoil), SIZE = 4096, out = [Buffer.from('fLaC')], info = Buffer.alloc(34), note = Buffer.from('a workflow'.repeat(40));
  info.writeUInt16BE(SIZE, 0); info.writeUInt16BE(SIZE, 2); info.writeBigUInt64BE((BigInt(RATE) << 44n) | (0n << 41n) | (15n << 36n) | BigInt(x.length), 10);
  out.push(Buffer.from([0, 0, 0, 34]), info, Buffer.from([0x80 | 4, 0, note.length >> 8, note.length & 255]), note);
  for (let f = 0, at = 0; at < x.length; f++, at += SIZE) {
    const n = Math.min(SIZE, x.length - at), head = [0xff, 0xf8, (n === SIZE ? 12 : 7) << 4 | 0, 0 << 4 | 4 << 1, ...Buffer.from(String.fromCodePoint(f), 'utf8'), ...(n === SIZE ? [] : [n - 1 >> 8, n - 1 & 255])], body = Buffer.alloc(1 + 2 * n);
    head.push(crc(head, 0x07, 8)); body[0] = 1 << 1; for (let i = 0; i < n; i++) body.writeInt16BE(x[at + i], 1 + 2 * i);
    const frame = Buffer.concat([Buffer.from(head), body]), sum = crc(frame, 0x8005, 16); out.push(frame, Buffer.from([sum >> 8, sum & 255]));
  }
  return Buffer.concat(out);
}
function crc(bytes, poly, bits) { let c = 0; const top = 1 << bits - 1, all = (1 << bits) - 1; for (const b of bytes) { c ^= b << bits - 8; for (let k = 0; k < 8; k++) c = (c & top ? c << 1 ^ poly : c << 1) & all; } return c; }

// a form of several parts, read as ComfyUI's server (aiohttp) reads it: a name given as filename* goes before the one given as filename
function form(whole, type) {
  const edge = Buffer.from('--' + (/boundary="?([^";]+)/.exec(type) || [])[1]), out = {};
  for (let at = whole.indexOf(edge); at >= 0;) {
    const next = whole.indexOf(edge, at + edge.length); if (next < 0) break;
    const part = whole.subarray(at + edge.length + 2, next - 2), split = part.indexOf('\r\n\r\n'), head = part.subarray(0, split).toString('utf8'), bytes = part.subarray(split + 4), name = (/ name="?([^";\r\n]+)/.exec(head) || [])[1];
    const star = /filename\*=utf-8''([^;\r\n]+)/i.exec(head); out[name] = { name: star ? decodeURIComponent(star[1]) : (/filename="?([^";\r\n]+)/.exec(head) || [])[1], bytes, text: bytes.length < 300 ? bytes.toString('utf8') : '' }; at = next;
  }
  return out;
}

module.exports = { boxes, faults, speaks, flac, speech, form };
