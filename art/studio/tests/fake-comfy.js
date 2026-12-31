// A stand-in for ComfyUI, for the tests of Gravitas Art Studio. It answers the calls the program and the trial script
// (art/pipeline/style-search/Run-StyleSearch.ps1) make, and "paints" a picture of the size asked for: a dark ground,
// one large coloured shape and some grain, different for every file name prefix. It writes no file anywhere.
//
//   node fake-comfy.js <port> [ok|refuse|execerror|drop|slow|stall]
//   env LORAS=name1|name2   the LoRA files it says it has (besides testlora.safetensors)
//   env HAVE=flux,zimage    the model families it says it has (default flux)
//   env SOUND=sfx,medium,text,voice,sings  the files for sounds it says it has, and with "sings" the boxes for singing (default: all; empty: none)
//   env VOICES=addon,model  what it has of the voices: the boxes of the add-on ComfyUI-VoxCPM, and its model (default: both; empty: neither)
//   env MS=150              how long a picture takes, in milliseconds
//
// For the tests only (ComfyUI has none of these):
//   GET  /test/received     every body posted to /prompt
//   GET  /test/calls        every call that changes something: [{ method, path, body }]
//   POST /test/set          { mode, ms, frame: 'pale'|'bars'|'', frameFor: 'part of a prefix', frameShare: 0.04,
//                             failFor: 'part of a prefix', loras: [...], voices: ['addon', 'model'],
//                             spoil: { 'part of a prefix': 'cut'|'twice'|'silent'|'short'|'long'|'loud'|'high' }: what comes out wrong in a voice,
//                             lateMs: every answer comes this much later while a job runs (ComfyUI is busy painting),
//                             firstMs: the first job takes this long (ComfyUI loads the model for it),
//                             silent: true: no question is answered and none is refused, until it is set to false }
//   env LATE_MS, FIRST_MS   the same two from the start
//   POST /test/foreign      puts a job into the queue that the program did not send: { ms }
'use strict';
const http = require('http'), zlib = require('zlib'), voice = require('./fake-voice.js');

const port = +process.argv[2] || 8188;
const set = { mode: process.argv[3] || 'ok', tone: '', ms: +process.env.MS || 150, frame: '', frameFor: '', frameShare: 0.04, failFor: '', voices: (process.env.VOICES ?? 'addon,model').split(',').filter(Boolean), spoil: {}, lateMs: +process.env.LATE_MS || 0, firstMs: +process.env.FIRST_MS || 0, silent: false };
const soundHas = (process.env.SOUND ?? 'sfx,medium,text,voice,sings').split(',').filter(Boolean);
// A sound is the first bytes of a FLAC or an Opus file and the words it was made with: nothing here is ever heard.
const soundOf = (j, small) => Buffer.concat([Buffer.from(small ? 'OggS' : 'fLaC'), Buffer.from(JSON.stringify([j.prefix, j.graph && j.graph['3'] ? j.graph['3'].inputs.text || j.graph['3'].inputs.caption : ''])), Buffer.alloc(600)]);
const saves = j => j.graph && Object.values(j.graph).map(b => b.class_type).find(t => /^SaveAudio/.test(t)) || null;
const soundInfo = () => ({
  CheckpointLoaderSimple: { required: { ckpt_name: [['old-model.safetensors', ...(soundHas.includes('sfx') ? ['audio\\stable_audio_3_small_sfx.safetensors'] : []), ...(soundHas.includes('medium') ? ['stable_audio_3_medium.safetensors'] : []), ...(soundHas.includes('voice') ? ['ace_music_v1_flash_int8_convrot.safetensors'] : [])], {}] } },
  EmptyLatentAudio: { required: {} }, VAEDecodeAudio: { required: {} }, SaveAudio: { required: {} }, SaveAudioOpus: { required: {} },
  ...(soundHas.includes('sings') ? { TextEncodeAceMusicFlash: { required: {} }, EmptyAceMusicFlashLatentAudio: { required: {} }, ConditioningZeroOut: { required: {} } } : {}),
});
// the sounds that were put into its input folder (POST /upload/image)
const uploads = new Map();
const have = (process.env.HAVE || 'flux').split(',');

// ---------------------------------------------------------------- a PNG
const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let r = 0xffffffff; for (let i = 0; i < b.length; i++) r = crcTable[(r ^ b[i]) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function hsl(h, s, l) { const f = n => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; }

function paint(w, h, key, frame, share) {
  let seed = hash(key) || 1;
  const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
  const hue = rnd() * 360, top = hsl(hue, 0.22, 0.2), low = hsl((hue + 40) % 360, 0.25, 0.06), shape = hsl((hue + 150 + rnd() * 80) % 360, 0.42, 0.52);
  const cx = w * (0.38 + rnd() * 0.24), cy = h * (0.36 + rnd() * 0.24), rx = w * (0.16 + rnd() * 0.12), ry = h * (0.2 + rnd() * 0.14);
  const margin = frame ? Math.round(w * share) : 0, flat = frame === 'pale' ? [236, 230, 216] : [7, 7, 8];
  const raw = Buffer.alloc((w * 3 + 1) * h);
  let at = 0;
  for (let y = 0; y < h; y++) {
    raw[at++] = 0;
    const t = y / h, r0 = top[0] + (low[0] - top[0]) * t, g0 = top[1] + (low[1] - top[1]) * t, b0 = top[2] + (low[2] - top[2]) * t;
    for (let x = 0; x < w; x++) {
      if (x < margin || x >= w - margin) { raw[at++] = flat[0]; raw[at++] = flat[1]; raw[at++] = flat[2]; continue; }
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy, k = d < 1 ? (1 - d) * 0.95 : 0;
      const grain = (rnd() - 0.5) * 26;
      const v = c => { const n = c + grain; return n < 0 ? 0 : n > 255 ? 255 : n; };
      raw[at++] = v(r0 + (shape[0] - r0) * k); raw[at++] = v(g0 + (shape[1] - g0) * k); raw[at++] = v(b0 + (shape[2] - b0) * k);
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 1 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---------------------------------------------------------------- what this ComfyUI says it has
const unets = [], clips = [], vaes = [];
let loras = ['testlora.safetensors'].concat((process.env.LORAS || '').split('|').filter(Boolean));
if (have.includes('flux')) { unets.push('flux1-dev-fp8.safetensors'); clips.push('t5xxl_fp8_e4m3fn.safetensors', 'clip_l.safetensors'); vaes.push('ae.safetensors'); }
if (have.includes('zimage')) { unets.push('z_image_bf16.safetensors', 'z_image_turbo_bf16.safetensors'); clips.push('qwen_3_4b.safetensors'); if (!vaes.includes('ae.safetensors')) vaes.push('ae.safetensors'); }
const samplers = ['euler', 'res_multistep', 'dpmpp_2m'], schedulers = ['simple', 'normal'];
const info = () => ({
  UNETLoader: { required: { unet_name: [unets, {}], weight_dtype: [['default', 'fp8_e4m3fn'], {}] } },
  DualCLIPLoader: { required: { clip_name1: [clips, {}], clip_name2: [clips, {}], type: ['COMBO', { options: ['sdxl', 'sd3', 'flux'] }] } },
  CLIPLoader: { required: { clip_name: [soundHas.includes('text') ? [...clips, 't5gemma_b_b_ul2.safetensors'] : clips, {}], type: [['stable_diffusion', 'stable_audio', 'lumina2', 'flux2'], {}] }, optional: { device: [['default', 'cpu'], {}] } },
  VAELoader: { required: { vae_name: [vaes, {}] } },
  CLIPTextEncode: { required: { text: ['STRING', { multiline: true }], clip: ['CLIP'] } },
  FluxGuidance: { required: { conditioning: ['CONDITIONING'], guidance: ['FLOAT', { default: 3.5 }] } },
  ConditioningZeroOut: { required: { conditioning: ['CONDITIONING'] } },
  ModelSamplingAuraFlow: { required: { model: ['MODEL'], shift: ['FLOAT', {}] } },
  EmptySD3LatentImage: { required: { width: ['INT', {}], height: ['INT', {}], batch_size: ['INT', {}] } },
  KSampler: { required: { model: ['MODEL'], seed: ['INT', {}], steps: ['INT', {}], cfg: ['FLOAT', {}], sampler_name: [samplers, {}], scheduler: [schedulers, {}], positive: ['CONDITIONING'], negative: ['CONDITIONING'], latent_image: ['LATENT'], denoise: ['FLOAT', {}] } },
  VAEDecode: { required: { samples: ['LATENT'], vae: ['VAE'] } },
  SaveImage: { required: { images: ['IMAGE'], filename_prefix: ['STRING', {}] } },
  LoraLoaderModelOnly: { required: { model: ['MODEL'], lora_name: [loras, {}], strength_model: ['FLOAT', {}] } },
});

// ---------------------------------------------------------------- the queue
let n = 0;
const jobs = [], received = [], calls = [];
const send = (res, code, obj) => { const b = Buffer.isBuffer(obj) ? obj : Buffer.from(JSON.stringify(obj)); res.writeHead(code, { 'Content-Type': Buffer.isBuffer(obj) ? 'image/png' : 'application/json' }); res.end(b); };
function tick() {
  const now = Date.now(), running = jobs.find(j => j.state === 'running');
  if (running) { if (!running.stalls && now - running.started >= running.ms) running.state = 'done'; return; }
  const next = jobs.find(j => j.state === 'pending');
  if (next) {
    // The first picture after the start takes longer where firstMs says so: the model is loaded for it.
    const usual = set.mode === 'slow' ? Math.max(1500, set.ms) : set.ms, first = set.firstMs && !jobs.some(j => j.state === 'done' && !j.foreign);
    next.state = 'running'; next.started = now; next.stalls = set.mode === 'stall'; next.ms = next.ms || (first ? set.firstMs : usual);
  }
}
setInterval(tick, 20);

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x'), parts = []; let body = '';
  req.on('data', d => parts.push(d));
  req.on('end', () => {
    const whole = Buffer.concat(parts);
    // a file that is sent, as a form of several parts: its place, and its bytes
    if (url.pathname === '/upload/image') { const f = voice.form(whole, req.headers['content-type'] || ''); body = JSON.stringify({ name: f.image?.name, type: f.type?.text, subfolder: f.subfolder?.text, overwrite: f.overwrite?.text, size: f.image?.bytes.length }); if (f.image) uploads.set((f.subfolder?.text ? f.subfolder.text + '/' : '') + f.image.name, f.image.bytes); }
    else body = whole.toString('utf8');
    const p = url.pathname;
    // A ComfyUI that is busy painting answers late, and one that hangs does not answer at all. The questions of the
    // tests themselves (/test/...) are always answered at once.
    if (!p.startsWith('/test/')) {
      if (set.silent) return;
      const late = jobs.some(j => j.state === 'running') ? set.lateMs : 0;
      if (late > 0) { setTimeout(() => answer(req, res, url, body), late); return; }
    }
    answer(req, res, url, body);
  });
}).listen(port, '127.0.0.1', () => console.log('fake comfy on ' + port + ' mode ' + set.mode + ' have ' + have));

function answer(req, res, url, body) {
  {
    const p = url.pathname;
    if (req.method !== 'GET' && !p.startsWith('/test/')) calls.push({ method: req.method, path: p, body: body ? JSON.parse(body) : null });

    if (p === '/test/received') return send(res, 200, received);
    if (p === '/test/calls') return send(res, 200, calls);
    if (p === '/test/jobs') return send(res, 200, jobs.map(j => ({ id: j.id, state: j.state, prefix: j.prefix, foreign: !!j.foreign })));
    if (p === '/test/set' && req.method === 'POST') {
      const o = JSON.parse(body || '{}');
      if (o.loras) loras = o.loras;
      for (const k of Object.keys(set)) if (k in o) set[k] = o[k];
      if (set.mode !== 'stall') for (const j of jobs) if (j.state === 'running' && j.stalls) { j.stalls = false; j.started = Date.now(); }
      return send(res, 200, set);
    }
    if (p === '/test/foreign' && req.method === 'POST') {
      const o = JSON.parse(body || '{}'), id = 'foreign-' + (++n);
      jobs.push({ id, state: 'pending', prefix: 'someone/else', w: 64, h: 64, foreign: true, ms: o.ms || 1500 });
      return send(res, 200, { prompt_id: id });
    }

    if (p === '/system_stats') return send(res, 200, { system: { comfyui_version: '0.50.0-fake' }, devices: [{ name: 'cuda:0 FAKE CARD', vram_total: 16 * 1024 ** 3, vram_free: 14 * 1024 ** 3 }] });
    if (p.startsWith('/object_info/')) { const c = decodeURIComponent(p.slice(13)), all = { ...soundInfo(), ...info(), ...(set.voices.includes('addon') ? voice.boxes : {}), LoadAudio: { required: { audio: ['COMBO', { audio_upload: true, options: [...uploads.keys()].filter(k => !k.includes('/')) }] } } }; return send(res, 200, all[c] ? { [c]: { input: all[c], name: c } } : {}); }
    if (p === '/upload/image') { const o = JSON.parse(body); if (!o.name || /[<>:"/\\|?*]/.test(o.name)) { res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('500 Internal Server Error\n\nServer got itself in trouble'); }   // as on Windows, which allows none of these in the name of a file
    return send(res, 200, { name: o.name, subfolder: o.subfolder, type: o.type }); }
    if (p === '/models/tts') return set.voices.includes('addon') ? send(res, 200, set.voices.includes('model') ? ['VoxCPM\\VoxCPM2\\audiovae.pth', 'VoxCPM\\VoxCPM2\\model.safetensors'] : []) : send(res, 404, {});
    if (p === '/prompt' && req.method === 'POST') {
      const j = JSON.parse(body); received.push(j);
      if (set.mode === 'refuse') return send(res, 400, { error: { type: 'prompt_outputs_failed_validation', message: 'Prompt outputs failed validation', details: '' }, node_errors: { 1: { class_type: 'UNETLoader', errors: [{ message: 'Value not in list', details: "unet_name: 'x.safetensors' not in []" }] } } });
      const wrong = voice.faults(j.prompt, uploads); if (wrong) return send(res, 400, wrong);
      const id = 'id-' + (++n); let prefix = '', w = 128, h = 128;
      for (const k of Object.keys(j.prompt)) {
        if (j.prompt[k].inputs.filename_prefix) prefix = j.prompt[k].inputs.filename_prefix;
        if (/Latent/.test(j.prompt[k].class_type)) { w = j.prompt[k].inputs.width; h = j.prompt[k].inputs.height; }
      }
      const fails = (set.mode === 'execerror' && (!set.failFor || prefix.includes(set.failFor))) || (set.mode !== 'execerror' && set.failFor && prefix.includes(set.failFor));
      jobs.push({ id, state: set.mode === 'drop' ? 'dropped' : 'pending', prefix, w, h, graph: j.prompt, bad: fails, frame: set.frame && (!set.frameFor || prefix.includes(set.frameFor)) ? set.frame : '', share: set.frameShare });
      return send(res, 200, { prompt_id: id, number: n, node_errors: {} });
    }
    if (p === '/queue' && req.method === 'POST') { const d = JSON.parse(body).delete || []; for (const j of jobs) if (d.includes(j.id) && j.state === 'pending') j.state = 'deleted'; return send(res, 200, {}); }
    // As ComfyUI lists a job: its number, its id, and the workflow it was sent with.
    if (p === '/queue') return send(res, 200, { queue_running: jobs.filter(j => j.state === 'running').map(j => [0, j.id, j.graph || {}]), queue_pending: jobs.filter(j => j.state === 'pending').map(j => [0, j.id, j.graph || {}]) });
    if (p.startsWith('/history/')) {
      const id = p.slice(9), j = jobs.find(x => x.id === id);
      if (!j || j.state !== 'done') return send(res, 200, {});
      if (j.bad) return send(res, 200, { [id]: { status: { status_str: 'error', completed: false, messages: [['execution_start', {}], ['execution_error', { node_type: 'KSampler', exception_message: 'CUDA out of memory (fake)\n' }]] }, outputs: {} } });
      const parts = j.prefix.split('/'), sound = saves(j), file = parts.pop() + (sound === 'SaveAudioOpus' ? '_00001_.opus' : sound ? '_00001_.flac' : '_00001_.png');
      if (sound) return send(res, 200, { [id]: { status: { status_str: 'success', completed: true, messages: [] }, outputs: { 8: { audio: [{ filename: file, subfolder: parts.join('/'), type: 'output' }] } } } });
      return send(res, 200, { [id]: { status: { status_str: 'success', completed: true, messages: [] }, outputs: { 10: { images: [{ filename: file, subfolder: parts.join('/'), type: 'output' }] } } } });
    }
    if (p === '/view') {
      const f = url.searchParams.get('filename') || '', sub = url.searchParams.get('subfolder') || '';
      if (/\.(flac|opus)$/.test(f)) { const s = jobs.find(x => x.state === 'done' && sub + '/' + f.replace(/\.\w+$/, '') === x.prefix + '_00001_'), small = f.endsWith('.opus'); if (s && voice.speaks(s.graph)) return send(res, 200, voice.flac(s.graph, (Object.entries(set.spoil).find(([part]) => s.prefix.includes(part)) || [])[1]));
        return s ? send(res, 200, set.tone && !small ? require('fs').readFileSync(set.tone) : soundOf(s, small)) : send(res, 404, {}); }
      const j = jobs.find(x => x.state === 'done' && (sub ? sub + '/' : '') + f === x.prefix + '_00001_.png') || jobs.find(x => x.state === 'done' && f.startsWith(x.prefix.split('/').pop()));
      return j ? send(res, 200, paint(j.w, j.h, j.prefix, j.frame, j.share)) : send(res, 404, {});
    }
    send(res, 404, {});
  }
}
