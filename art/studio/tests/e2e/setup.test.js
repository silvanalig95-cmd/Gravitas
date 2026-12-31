// The setting up of ComfyUI for the voices (setup/Set-Up-Voices.ps1), run with PowerShell against a make-believe ComfyUI: a folder, a Python that only writes down what it is told, a page to download from, and the
// stand-in for the running ComfyUI. Nothing real is installed or downloaded. What this cannot test: Windows itself, the real pip, the real add-on, and the real model.
//   node setup.test.js             needs pwsh (PowerShell 7); without it nothing is tested
'use strict';
const { spawnSync, spawn, execFileSync } = require('node:child_process'), crypto = require('node:crypto'), fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const T = require('./lib.js'), setup = path.join(T.studioRoot, 'setup');
let bad = 0;
const say = (ok, what, more = '') => { console.log((ok ? 'ok   ' : 'BAD  ') + what + (ok ? '' : ' ' + (typeof more === 'string' ? more : JSON.stringify(more)).slice(0, 1800))); if (!ok) bad++; };

(async () => {
  if (spawnSync('pwsh', ['-v']).status !== 0) { console.log('There is no pwsh here: the setting up is not tested.'); return; }
  const cmd = fs.readFileSync(path.join(setup, 'Set Up Voices.cmd'), 'latin1'); say(cmd.split('\n').slice(0, -1).every(l => l.endsWith('\r')) && ['Set Up Voices.cmd', 'Set-Up-Voices.ps1', 'look.py'].every(f => /^[\x00-\x7f]*$/.test(fs.readFileSync(path.join(setup, f), 'latin1'))), 'the files are such that Windows PowerShell reads them: plain letters, and the line ends of Windows in the .cmd');
  const real = JSON.parse(fs.readFileSync(path.join(setup, 'voices.json'), 'utf8')); say(/[0-9a-f]{40}/.test(real.addon.url) && /[0-9a-f]{40}/.test(real.model.url) && real.model.files.every(f => f.size > 0 && /^[0-9a-f]{64}$/.test(f.sha256)), 'the list names one version of the add-on, one of the model, and the sum of every file');
  { const r = spawnSync('python3', [path.join(setup, 'look.py'), 'packages', 'json,no_such_package'], { encoding: 'utf8' }), a = JSON.parse(r.stdout.split('FOUND ')[1]); say(a.missing.join() === 'no_such_package' && Array.isArray(a.frozen), 'what the Python has is asked without changing it', a); }

  const root = path.join(T.work, 'portable'), comfy = path.join(root, 'ComfyUI'), py = path.join(root, 'python_embeded', 'python.exe'), told = path.join(root, 'told.txt'), state = path.join(root, 'state.json');
  for (const d of [path.join(comfy, 'custom_nodes'), path.join(comfy, 'models'), path.dirname(py)]) fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(comfy, 'main.py'), '');
  const put = o => fs.writeFileSync(state, JSON.stringify(Object.assign({ missing: ['librosa', 'soundfile', 'torchaudio'], frozen: ['numpy==2.1.0', 'torch==2.9.1+cu128'], torch: '2.9.1+cu128', card: 'A CARD', memory: 16e9, ok: true }, o)));
  fs.writeFileSync(py, `#!/usr/bin/env node
const fs = require('fs'), a = process.argv.slice(2), f = ${JSON.stringify(state)}, s = JSON.parse(fs.readFileSync(f)); fs.appendFileSync(${JSON.stringify(told)}, a.join(' ') + '\\n');
if (a.includes('pip')) { if (s.refuse) { console.log('ERROR: no way'); process.exit(1); } s.missing = s.missing.filter(m => !a.some(x => x === m || x.startsWith(m + '=') || x.startsWith(m + '>'))); fs.writeFileSync(f, JSON.stringify(s)); }
else if (a[2] === 'torch') console.log('FOUND ' + JSON.stringify({ there: true, pip: s.pip !== false }));
else if (a[2] === 'packages') { console.log('a warning'); console.log('FOUND ' + JSON.stringify(s)); }
else console.log('FOUND ' + JSON.stringify(s.ok ? { ok: true } : { fault: 'ImportError: nothing named x' }));
`); fs.chmodSync(py, 0o755);

  // what is downloaded: the add-on as a .zip, and two files, of which the large one is cut off in the middle the first time
  const src = path.join(T.work, 'zip', 'ComfyUI-VoxCPM2-abc'); fs.mkdirSync(src, { recursive: true }); fs.writeFileSync(path.join(src, 'voxcpm2_nodes.py'), '# the boxes'); fs.writeFileSync(path.join(src, 'pyproject.toml'), 'name = "x"\nversion = "0.3.1"\n'); execFileSync('python3', ['-c', 'import shutil,sys; shutil.make_archive(sys.argv[1], "zip", sys.argv[2])', path.join(T.work, 'addon'), path.join(T.work, 'zip')]);
  const big = crypto.randomBytes(400000), small = Buffer.from('{"architecture":"voxcpm2"}'), asked = []; let cut = true;
  const server = http.createServer((q, r) => { asked.push([q.url, q.headers.range || '']); if (q.url === '/addon.zip') return r.end(fs.readFileSync(path.join(T.work, 'addon.zip')));
    const file = q.url === '/model/config.json' ? small : q.url === '/model/model.safetensors' ? big : null; if (!file) { r.writeHead(404); return r.end(); } const from = +((/bytes=(\d+)-/.exec(q.headers.range || '') || [])[1] || 0); r.writeHead(from ? 206 : 200, { 'Content-Length': file.length - from, ...(from ? { 'Content-Range': `bytes ${from}-${file.length - 1}/${file.length}` } : {}) });
    if (cut && file === big) { cut = false; r.write(file.subarray(0, 150000)); return setTimeout(() => r.destroy(), 200); } r.end(file.subarray(from)); });
  await new Promise(d => server.listen(0, '127.0.0.1', d)); const at = `http://127.0.0.1:${server.address().port}`, sha = b => crypto.createHash('sha256').update(b).digest('hex');
  const listOf = (over = {}) => { const f = path.join(T.work, 'list.json'); fs.writeFileSync(f, JSON.stringify(Object.assign({}, real, { addon: Object.assign({}, real.addon, { url: at + '/addon.zip' }), model: Object.assign({}, real.model, { url: at + '/model/', files: [{ name: 'config.json', size: small.length, sha256: sha(small) }, { name: 'model.safetensors', size: big.length, sha256: sha(big) }] }), spare_gb: 0 }, over))); return f; };
  const run = (choose, more = [], list = listOf(), folder = root) => new Promise(done => { const c = spawn('pwsh', ['-NoProfile', '-File', path.join(setup, 'Set-Up-Voices.ps1'), '-Comfy', folder, '-List', list, '-Choose', choose, ...more], { env: Object.assign({}, process.env, { NO_PROXY: '127.0.0.1', no_proxy: '127.0.0.1', NO_COLOR: '1' }) }); let out = ''; c.stdout.on('data', d => { out += d; }); c.stderr.on('data', d => { out += d; }); c.on('exit', code => done({ out, code })); });

  put({}); let r = await run('0'); say(/The add-on +is missing/.test(r.out) && /The model +is missing/.test(r.out) && /A CARD, 15 GB/.test(r.out) && /missing: librosa, soundfile, torchaudio/.test(r.out) && r.code === 0, 'the menu says what is there and what is missing', r.out); say(!fs.readFileSync(told, 'utf8').includes('pip') && !asked.length, 'and changes nothing by itself');
  r = await run('1,0', [], listOf({ spare_gb: 1e6 })); say(/Nothing was changed: .* of free space are needed/.test(r.out) && !asked.length, 'too little space: nothing is begun', r.out);
  put({ memory: 4e9 }); r = await run('1,2,0'); say(/wants 8 GB/.test(r.out) && /little memory/.test(r.out) && !asked.length, 'too little graphics memory: it says so and asks first', r.out);
  put({ refuse: true }); r = await run('1,0'); say(/could not be installed\. The lines above say why/.test(r.out) && !fs.existsSync(path.join(comfy, 'models', 'tts')), 'packages that cannot be installed end it with a plain word', r.out);
  put({}); fs.writeFileSync(told, ''); r = await run('1,0'); const pip = fs.readFileSync(told, 'utf8').split('\n').filter(l => l.includes('pip')), model = path.join(comfy, 'models', 'tts', 'VoxCPM', 'VoxCPM2');
  say(/Everything is in its place/.test(r.out) && /It is there: /.test(r.out), 'run again it goes on where it was, to the end', r.out);
  say(pip.length === 2 && /--no-deps torchaudio==2\.9\.1 --index-url https:\/\/download\.pytorch\.org\/whl\/cu128$/.test(pip[0]) && /--constraint \S+ librosa soundfile$/.test(pip[1]), 'only the missing packages are installed, torchaudio as it belongs to the torch that is there, and nothing that is there may change', pip);
  say(fs.readFileSync(path.join(model, 'model.safetensors')).equals(big) && asked.some(a => a[0].endsWith('safetensors') && a[1] === 'bytes=150000-') && !fs.readdirSync(model).some(f => f.endsWith('.part')), 'a download that was cut off goes on where it stopped, and the file is whole', asked);
  say(fs.existsSync(path.join(comfy, 'custom_nodes', 'ComfyUI-VoxCPM2', 'voxcpm2_nodes.py')), 'the add-on lies among the add-ons');
  const n = asked.length; fs.writeFileSync(told, ''); r = await run('1,0'); say(/Check everything again/.test(r.out) && /Everything is in its place/.test(r.out) && asked.length === n && !fs.readFileSync(told, 'utf8').includes('pip'), 'run once more it downloads and installs nothing', r.out);
  put({ missing: ['torchaudio'], torch: '2.12.0+cu130' }); fs.writeFileSync(told, ''); await run('1,0'); say(/--no-deps torchaudio>=2\.11$/m.test(fs.readFileSync(told, 'utf8')), 'for a newer torch the one torchaudio that fits all later ones is taken', fs.readFileSync(told, 'utf8'));
  put({ missing: [], ok: false }); r = await run('1,0'); say(/Not yet: ImportError/.test(r.out), 'an add-on that cannot be read is named with its fault', r.out); put({ missing: [] });

  // Comfy Desktop: the Python lies in a virtual environment beside ComfyUI, there is a bare one without torch as well, and no pip but uv
  { const inst = path.join(T.work, 'Comfy-Desktop', 'ComfyUI-Installs', 'ComfyUI'), code = path.join(inst, 'ComfyUI'), bare = path.join(inst, 'standalone-env', 'python.exe'), venv = path.join(inst, 'envs', 'default', 'Scripts', 'python.exe'), uv = path.join(inst, 'standalone-env', 'uv.exe');
    for (const d of [path.join(code, 'custom_nodes'), path.join(code, 'models'), path.dirname(bare), path.dirname(venv)]) fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(code, 'main.py'), '');
    fs.writeFileSync(bare, `#!/usr/bin/env node\nconsole.log('FOUND ' + JSON.stringify(process.argv[4] === 'torch' ? { there: false, pip: true } : { fault: "No module named 'torch'" }));\n`); fs.copyFileSync(py, venv);
    fs.writeFileSync(uv, `#!/usr/bin/env node\nconst { spawnSync } = require('child_process'), a = process.argv.slice(2), i = a.indexOf('--python'); process.exit(spawnSync(a[i + 1], ['uv', ...a.filter((x, j) => j !== i && j !== i + 1)]).status);\n`); for (const f of [bare, venv, uv]) fs.chmodSync(f, 0o755);
    put({ pip: false }); fs.writeFileSync(told, ''); r = await run('1,0', [], listOf(), code); const l = fs.readFileSync(told, 'utf8');
    say(r.out.includes(venv) && !/does not work/.test(r.out) && /Everything is in its place/.test(r.out), 'Comfy Desktop: the Python with torch is found beside the bare one', r.out); say(/^uv pip install --no-deps torchaudio==2\.9\.1 /m.test(l) && /^uv pip install --constraint \S+ librosa soundfile$/m.test(l), 'without pip its uv installs the packages', l);
    fs.rmSync(venv); r = await run('1,,0', [], listOf(), code); say(/No module named 'torch'/.test(r.out) && /paste the path of the python\.exe/.test(r.out) && /Nothing was changed/.test(r.out), 'with the bare one alone it asks for the right one, and changes nothing', r.out); put({ missing: [] }); }

  const fake = await T.startFake('ok', 40); await fake.set({ voices: [] }); r = await run('2,0', ['-Address', fake.address]); say(/does not know the add-on/.test(r.out), 'trying it before ComfyUI was started again says so', r.out);
  await fake.set({ voices: ['addon', 'model'] }); r = await run('2,0', ['-Address', fake.address]); say(/Everything works\. It took \d+ seconds/.test(r.out), 'one sentence is made by the running ComfyUI, and it says that everything works', r.out);
  await fake.set({ mode: 'execerror' }); r = await run('2,0', ['-Address', fake.address]); say(/It did not work: .*memory/i.test(r.out) && /Close other programs/.test(r.out), 'and what went wrong, if it did not', r.out); r = await run('2,0', ['-Address', 'http://127.0.0.1:9']); say(/ComfyUI does not answer/.test(r.out), 'or that ComfyUI does not run', r.out);
  server.close(); await T.stop(fake.child);
})().catch(e => { bad++; console.log('BAD  ' + (e.stack || e)); }).finally(async () => { await T.cleanUp(); console.log(bad ? `${bad} wrong.` : 'All in order.'); process.exit(bad ? 1 : 0); });
