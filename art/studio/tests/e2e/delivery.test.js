// What can be checked of the delivery without Windows: the start file, and the published program in art/studio/app.
// The program for Windows itself cannot be run here; the browser test runs the same source published for Linux.
//
//   node --test art/studio/tests/e2e/delivery.test.js        (needs python3 for the last check)
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const repo = path.resolve(__dirname, '..', '..', '..', '..');
const startFile = path.join(repo, 'Start Gravitas Art Studio.cmd');
const app = path.join(repo, 'art', 'studio', 'app');

test('the start file is plain ASCII with Windows line ends, and every jump has its mark', () => {
  const bytes = fs.readFileSync(startFile);
  assert.ok(bytes.every(b => b < 128), 'only ASCII');
  const text = bytes.toString('latin1');
  assert.equal(text.replaceAll('\r\n', '').includes('\n'), false, 'no line ends without a carriage return');
  assert.equal(text.replaceAll('\r\n', '').includes('\r'), false);
  assert.ok(text.endsWith('\r\n'));
  const lines = text.split('\r\n');
  const marks = lines.filter(l => /^:[A-Za-z]/.test(l)).map(l => l.slice(1).trim());
  for (const jump of text.matchAll(/\bgoto\s+(\w+)/g)) assert.ok(marks.includes(jump[1]), 'goto ' + jump[1]);
  assert.equal(new Set(marks).size, marks.length, 'no mark twice');
  assert.ok(lines.every(l => l.length <= 120), 'no line over 120 characters');
});

test('the start file names the files that are there, and tells the program where the repository is', () => {
  const text = fs.readFileSync(startFile, 'latin1');
  const source = text.match(/set "SOURCE=%~dp0([^"]+)"/)[1];
  assert.equal(source, 'art\\studio\\app');
  const folder = path.join(repo, ...source.split('\\'));
  const named = [...text.matchAll(/if not exist "%SOURCE%\\([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(named, ['GravitasArtStudio.exe', 'build.txt']);
  for (const name of named) assert.ok(fs.existsSync(path.join(folder, name)), source + '\\' + name);
  assert.match(text, /set \/p BUILD=<"%SOURCE%\\build\.txt"/);
  assert.match(text, /set "TARGET=%LOCALAPPDATA%\\GravitasArtStudio\\program\\%BUILD%"/);
  assert.match(text, /robocopy "%SOURCE%" "%TARGET%" \/MIR /);
  // The repository is the folder the start file is in. The dot keeps the folder's last backslash from the quote.
  assert.match(text, /^start "Gravitas Art Studio" "%TARGET%\\GravitasArtStudio\.exe" --repo "%~dp0\." %\*\r$/m);
  // The program keeps its notes where the start file copies it to: the same folder name in both.
  const own = fs.readFileSync(path.join(repo, 'art', 'studio', 'src', 'Core', 'OwnFolder.cs'), 'utf8');
  assert.match(own, /SpecialFolder\.LocalApplicationData\), "GravitasArtStudio"\)/);
  assert.match(own, /ProgramFolder => Path\.Combine\(Folder, "program"\)/);
});

test('the app folder holds one program for Windows, its build and its version, and is small', () => {
  const files = fs.readdirSync(app).sort();
  assert.deepEqual(files, ['GravitasArtStudio.exe', 'build.txt', 'version.txt']);
  const exe = fs.readFileSync(path.join(app, 'GravitasArtStudio.exe'));
  assert.equal(exe.subarray(0, 2).toString('latin1'), 'MZ');
  const pe = exe.readUInt32LE(0x3c);
  assert.equal(exe.subarray(pe, pe + 4).toString('latin1'), 'PE\0\0');
  assert.equal(exe.readUInt16LE(pe + 4), 0x8664, 'for 64-bit Windows on Intel and AMD processors');
  const size = files.reduce((sum, f) => sum + fs.statSync(path.join(app, f)).size, 0);
  assert.ok(size < 60 * 1024 * 1024, `${(size / 1048576).toFixed(1)} MB`);
  const build = fs.readFileSync(path.join(app, 'build.txt'), 'latin1'), version = fs.readFileSync(path.join(app, 'version.txt'), 'latin1');
  assert.match(build, /^\d+\.\d+\.\d+-[0-9a-f]{8}\r\n$/);                                     // a folder name, read by "set /p"
  assert.equal(version.trim(), fs.readFileSync(path.join(repo, 'art', 'studio', 'src', 'version.txt'), 'utf8').trim());
  assert.ok(build.startsWith(version.trim() + '-'));
});

test('the app folder was built from the source as it is now', () => {
  const said = execFileSync('python3', [path.join(repo, 'art', 'studio', 'tools', 'publish.py'), '--check'], { encoding: 'utf8' });
  assert.match(said, /built from the source as it is now/);
});

test('git keeps the originals on this computer and takes the finished and the spare pictures', () => {
  const ignore = fs.readFileSync(path.join(repo, '.gitignore'), 'utf8').split(/\r?\n/);
  assert.ok(ignore.includes('art/originals/'));
  assert.equal(ignore.some(l => /^\/?art\/(final|spare)/.test(l) || /^art\/studio\/app/.test(l) || /^art\/studio\/data/.test(l) || ['*.exe', '*.jpg', '*.png', '*.json'].includes(l)), false,
    'the finished pictures (PNG, and the JPEGs of the first version), the spare ones, their lists, and what the designer chose on the page are synced');
  // Git itself is asked too, where the repository is one. "check-ignore" ends with 1 when nothing of what it is asked about is ignored.
  const ignored = file => { try { execFileSync('git', ['check-ignore', '--no-index', file], { cwd: repo, stdio: ['ignore', 'pipe', 'ignore'] }); return true; } catch (e) { return e.status === 1 ? false : null; } };
  if (ignored('art/originals/card/strike.png') === null) return;           // no git here
  for (const file of ['art/spare/card/card/strike__1.png', 'art/spare/card/card/strike__1.jpg', 'art/spare/spares.json', 'art/final/card/strike.png']) assert.equal(ignored(file), false, file);
  for (const file of ['art/originals/card/strike.png', 'art/originals/spare/card/card/strike__1.png', 'art/originals/moves.json', 'art/originals/moving/move.json']) assert.equal(ignored(file), true, file);
});
