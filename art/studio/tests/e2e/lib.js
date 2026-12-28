// What the two end-to-end tests share: a temporary copy of the repository folders the program needs, the stand-in for
// ComfyUI, and the program itself. Everything they write lies under the system's temporary folder; the real
// repository is only read. Every process started here is stopped by its own process id.
'use strict';
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..', '..', '..', '..');
const studioRoot = path.resolve(__dirname, '..', '..');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'gravitas-art-studio-e2e-'));
const started = [];

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => resolve(port)); });
  });
}

// The program to test: the file STUDIO_EXE names (a published program, or a .dll), or else a build made now into
// the temporary folder, so that no build output lands in the repository.
let built;
function program() {
  if (process.env.STUDIO_EXE) return process.env.STUDIO_EXE;
  if (!built) {
    const artifacts = path.join(os.tmpdir(), 'gravitas-art-studio-build');
    execFileSync('dotnet', ['build', path.join(studioRoot, 'src', 'GravitasArtStudio.csproj'), '-c', 'Debug', '--artifacts-path', artifacts, '-v', 'q', '--nologo'], { stdio: ['ignore', 'ignore', 'inherit'] });
    built = path.join(artifacts, 'bin', 'GravitasArtStudio', 'debug', 'GravitasArtStudio.dll');
  }
  return built;
}

// A repository of its own for a test: the data of the Studio and the game, copied; no pictures yet.
function makeRepo(name) {
  const repo = path.join(work, name);
  fs.cpSync(path.join(repoRoot, 'art', 'studio', 'data'), path.join(repo, 'art', 'studio', 'data'), { recursive: true });
  fs.cpSync(path.join(repoRoot, 'play', 'game'), path.join(repo, 'play', 'game'), { recursive: true });
  return repo;
}

function run(command, args, options) {
  const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'], ...options });
  child.output = '';
  child.stdout.on('data', d => { child.output += d; });
  child.stderr.on('data', d => { child.output += d; });
  started.push(child);
  return child;
}

async function until(met, what, seconds = 30) {
  const end = Date.now() + seconds * 1000;
  for (;;) {
    const value = await met();
    if (value) return value;
    if (Date.now() > end) throw new Error(`Waited ${seconds} seconds for: ${what}`);
    await new Promise(r => setTimeout(r, 100));
  }
}

async function getJson(url) {
  const r = await fetch(url);
  return r.json();
}

async function postJson(url, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  return r.json();
}

// The stand-in for ComfyUI, on a port of its own. It says it has the LoRA that the real style.json names.
async function startFake(mode = 'ok', ms = 150) {
  const port = await freePort();
  const lora = JSON.parse(fs.readFileSync(path.join(repoRoot, 'art', 'studio', 'data', 'style.json'), 'utf8')).lora.name;
  const child = run('node', [path.join(__dirname, '..', 'fake-comfy.js'), String(port), mode], { env: { ...process.env, LORAS: lora, MS: String(ms) } });
  const address = `http://127.0.0.1:${port}`;
  await until(() => fetch(address + '/system_stats').then(r => r.ok, () => false), 'the stand-in for ComfyUI to answer');
  return { address, port, child, lora, set: o => postJson(address + '/test/set', o), received: () => getJson(address + '/test/received'), calls: () => getJson(address + '/test/calls'), jobs: () => getJson(address + '/test/jobs') };
}

// The program, on a port of its own, with its own folder for its notes.
async function startStudio(repo, own, comfy, more = [], onPort = 0) {
  const port = onPort || await freePort(), file = program();
  const args = ['--repo', repo, '--data', own, '--port', String(port), '--no-browser', '--comfy', comfy, '--pace-ms', '100', ...more];
  const child = file.endsWith('.dll') ? run('dotnet', [file, ...args]) : run(file, args);
  const address = `http://127.0.0.1:${port}`;
  await until(() => fetch(address + '/api/ping').then(r => r.ok, () => false), 'the program to answer (' + child.output + ')');
  return {
    address, port, child,
    state: () => getJson(address + '/api/state'),
    asset: id => getJson(address + '/api/asset?id=' + encodeURIComponent(id)),
    press: (name, body) => postJson(address + '/api/' + name, body),
  };
}

function stop(child) {
  return new Promise(resolve => {
    if (!child || child.exitCode !== null || child.signalCode !== null) return resolve();
    child.once('exit', resolve);
    child.kill();
    setTimeout(() => { if (child.exitCode === null) child.kill('SIGKILL'); }, 5000).unref();
  });
}

// Stops everything this test started and removes what it wrote.
async function cleanUp() {
  await Promise.all(started.map(stop));
  fs.rmSync(work, { recursive: true, force: true });
}

// Every file under a folder, as relative paths with forward slashes.
function filesUnder(folder) {
  if (!fs.existsSync(folder)) return [];
  return fs.readdirSync(folder, { recursive: true, withFileTypes: true }).filter(e => e.isFile())
    .map(e => path.relative(folder, path.join(e.parentPath, e.name)).split(path.sep).join('/')).sort();
}

module.exports = { repoRoot, studioRoot, work, freePort, program, makeRepo, run, until, getJson, postJson, startFake, startStudio, stop, cleanUp, filesUnder };
