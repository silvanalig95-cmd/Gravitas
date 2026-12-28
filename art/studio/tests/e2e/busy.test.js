// Being slow is not being away. With a real model ComfyUI answers late while it paints, and the first picture after
// it starts takes far longer than the rest. This test drives the page against a stand-in that behaves so, and sees
// that the ComfyUI box stays amber with the right words, the line keeps its pace, no failure is counted, the time
// estimate leaves the slow first picture out, and the box turns red only after a clear span without any answer, and
// then says since when.
//
// The two boxes of the page must never contradict each other. Every look this test takes at the page reads both
// boxes in one step, and the test fails if the ComfyUI box says that ComfyUI does not answer while the painting box
// says that ComfyUI is painting.
//
//   node --test art/studio/tests/e2e/busy.test.js
//
// With SHOTS=<folder> it saves a screenshot of the amber state at 1920 by 1080 there. Everything it writes lies in
// the system's temporary folder; the real repository is only read.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const lib = require('./lib.js');

let fake, studio, repo, browser, page, assets;
const FIRST = 5, USUAL = 2.5, PICTURES = 6, AWAY = 12;       // seconds for the first picture and for the others; how many are painted; the span of silence
const own = path.join(lib.work, 'own');
const errors = [], looks = [];

const group = id => assets.filter(a => a.group === id).map(a => a.id);
const idle = () => lib.until(async () => { const l = (await studio.state()).line; return l.waiting === 0 && l.handed.length === 0; }, 'the waiting line to be empty', 90);

// One look at the page: what the two boxes say, read in the same step so that they belong together.
async function look() {
  const seen = await page.evaluate(() => {
    const dot = box => { const d = document.querySelector(box + ' .say .dot'); return d ? d.className.replace('dot', '').trim() : ''; };
    const text = sel => { const el = document.querySelector(sel); return el ? el.innerText.replace(/\s+/g, ' ').trim() : ''; };
    return { comfy: text('#comfy .say'), comfyDot: dot('#comfy'), comfyMore: text('#comfy .quiet'), paint: text('#paint .say'), paintDot: dot('#paint'), notes: text('#paint .quiet'),
      tilesPainting: document.querySelectorAll('#grid .tile.s-painting').length, failures: !!document.querySelector('#failures') };
  });
  looks.push(seen);
  const away = /does not answer|has not answered/.test(seen.comfy) || seen.comfyDot === 'bad';
  const painting = /ComfyUI is painting|ComfyUI is about to paint/.test(seen.paint) || seen.tilesPainting > 0;
  assert.ok(!(away && painting), `The two boxes contradict each other. ComfyUI box: "${seen.comfy}". Painting box: "${seen.paint}". Tiles being painted: ${seen.tilesPainting}.`);
  return seen;
}

// Looks at the page again and again until something holds; every look is checked for the contradiction.
async function watch(met, what, seconds = 30) {
  const end = Date.now() + seconds * 1000, from = looks.length;
  for (;;) {
    const seen = await look();
    if (await met(seen)) return looks.slice(from);
    if (Date.now() > end) throw new Error(`Waited ${seconds} seconds for: ${what}. The page says: ${JSON.stringify(seen)}`);
    await new Promise(r => setTimeout(r, 60));
  }
}

before(async () => {
  // Every answer comes 400 ms late while a picture is painted. The first picture takes 5 seconds, the others 2.5.
  fake = await lib.startFake('ok', USUAL * 1000);
  await fake.set({ lateMs: 400, firstMs: FIRST * 1000 });
  repo = lib.makeRepo('repo');
  assets = JSON.parse(fs.readFileSync(path.join(repo, 'art', 'studio', 'data', 'assets.json'), 'utf8')).assets;
  // An answer later than 150 ms counts as late; with no answer at all for 12 seconds while painting, ComfyUI counts as away.
  studio = await lib.startStudio(repo, own, fake.address, ['--late-ms', '150', '--answer-seconds', '3', '--away-seconds', String(AWAY), '--status-seconds', '1', '--stall-seconds', '60']);
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_CONNECTION_REFUSED/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.goto(studio.address + '/#g=followers');
  await page.locator('#grid .tile').first().waitFor();
});

after(async () => {
  if (browser) await browser.close();
  await lib.cleanUp();
});

test('while ComfyUI paints and answers late, its box is amber and says that this is normal; the line keeps its pace', async () => {
  await watch(s => s.comfy === 'ComfyUI is ready to paint.' && s.comfyDot === 'good', 'ComfyUI to be ready');
  const followers = group('followers').slice(0, PICTURES), needs = FIRST + (PICTURES - 1) * USUAL;
  const started = Date.now();
  for (const id of followers) assert.equal((await studio.press('paint', { id })).ok, true);

  // the first picture: the model is loaded for it, and the page says that it can take long
  const first = await watch(s => /ComfyUI is busy painting and answers slowly\. That is normal\./.test(s.comfy) && /ComfyUI is painting: /.test(s.paint), 'the amber state while the first picture is painted');
  const amber = first.at(-1);
  assert.equal(amber.comfyDot, 'warn', 'an amber dot, not a red one');
  assert.match(amber.comfyMore, /^It answers at http:\/\/127\.0\.0\.1:\d+ \(version [^)]+\)\. The model FLUX\.1 dev and the LoRA .+ are there\./, 'what ComfyUI last said about itself stays on show');
  await watch(s => /The first picture after ComfyUI starts can take a few minutes, because ComfyUI loads the model first\./.test(s.notes), 'the note about the first picture');
  if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await page.waitForTimeout(300); await look(); await page.screenshot({ path: path.join(process.env.SHOTS, 'v2-busy.png') }); }

  // after the first and before the second there is no usual time yet: the page says how long the first took, and why
  await watch(s => /The first picture took \d+ seconds\. It is slower than the rest, because ComfyUI loads the model for it\. The time left is shown from the second picture on\./.test(s.notes), 'the note after the first picture', 20);
  assert.doesNotMatch(looks.at(-1).notes, /Time left/);
  // from the second picture on the time left is said, at the pace of the others
  const withTime = await watch(s => /Time left: about a minute, at [23] seconds a picture\./.test(s.notes), 'the time left from the second picture on', 20);
  assert.ok(withTime.length > 0);

  const all = await watch(async () => (await studio.state()).line.waiting === 0 && (await studio.state()).line.handed.length === 0, 'the pictures', 60);
  const took = (Date.now() - started) / 1000;
  await idle();
  const state = await studio.state();

  // the line kept its pace: one slow picture and the usual ones, without a wait for a quiet moment between them
  for (const id of followers) assert.equal(state.assets[id].s, 'finished', id);
  assert.ok(took < needs + 8, `${PICTURES} pictures took ${took.toFixed(1)} seconds; the stand-in needs ${needs.toFixed(1)}`);
  console.log(`${PICTURES} pictures from a ComfyUI that answers 0.4 seconds late took ${took.toFixed(1)} seconds; the stand-in itself needs ${needs.toFixed(1)}.`);
  assert.equal((await fake.received()).length, PICTURES, 'no picture was sent twice');
  // no failure was counted, and nothing was said to be away
  assert.deepEqual(state.line.failures, []);
  assert.equal(state.line.notice, null);
  assert.equal(all.some(s => s.failures), false);
  const during = looks.filter(s => /ComfyUI is painting/.test(s.paint));
  assert.ok(during.length > 20);
  assert.equal(looks.some(s => s.comfyDot === 'bad' || /does not answer|has not answered/.test(s.comfy)), false, 'the ComfyUI box never said away');
  assert.ok(during.filter(s => s.comfyDot === 'warn').length > during.length / 2, 'while it painted, the box was amber most of the time');
  // the usual time of a picture is that of the others: the slow first one is left out
  assert.ok(state.line.average >= USUAL - 0.7 && state.line.average <= USUAL + 1, 'the average is ' + state.line.average + ': the slow first picture is not in it');
  await watch(s => /A picture took [23] seconds on average\./.test(s.notes), 'the page to say how long a picture took', 10);
  await watch(s => s.comfy === 'ComfyUI is ready to paint.' && s.comfyDot === 'good', 'the box to be green again when nothing is painted', 15);
});

test('only when nothing at all has answered for a clear span does the box turn red, and then it says since when', async () => {
  const places = group('places');
  await fake.set({ ms: (AWAY + 6) * 1000, firstMs: 0 });                                      // the picture is in the works for longer than the span of silence
  const name = (await studio.asset(places[0])).name;
  await studio.press('paint', { id: places[0] });
  await watch(s => s.paint === `ComfyUI is painting: ${name}.`, 'the picture of the place to be painted');
  const from = looks.length, silentAt = Date.now();
  await fake.set({ silent: true });                                                           // no question is answered any more

  const until = await watch(s => /^ComfyUI has not answered since \d\d:\d\d\.$/.test(s.comfy), 'the box to say since when ComfyUI has not answered', AWAY + 20);
  const took = (Date.now() - silentAt) / 1000;
  assert.ok(took >= AWAY - 0.5, `ComfyUI counted as away after ${took.toFixed(1)} seconds of silence; the span is ${AWAY} seconds`);
  console.log(`After ${took.toFixed(1)} seconds without any answer the ComfyUI box turned red; the span is ${AWAY} seconds.`);
  // amber all the while before, with the painting box still saying what is painted
  const before = until.slice(0, -1).filter(s => s.comfyDot !== 'bad');
  assert.ok(before.length > 10);
  assert.ok(before.every(s => /ComfyUI is painting: /.test(s.paint)), 'until then the picture counts as being painted: ' + JSON.stringify([...new Set(before.map(s => s.comfy + ' | ' + s.paint))]));
  assert.ok(before.some(s => /ComfyUI is busy painting and answers slowly\. That is normal\./.test(s.comfy) && s.comfyDot === 'warn'));
  assert.ok(before.some(s => /Its last answer came 10 seconds ago\./.test(s.comfyMore)), 'while it waits, the box says how long ago the last answer came');
  // red: both boxes say the same thing
  const red = until.at(-1);
  assert.equal(red.comfyDot, 'bad');
  assert.match(red.comfyMore, /^It answered before at http:\/\/127\.0\.0\.1:\d+\. If ComfyUI was closed, start it and wait until its own window is ready\. This page finds it by itself within a few seconds, and the pictures that wait are painted then\./);
  assert.equal(red.paint, 'The pictures wait until ComfyUI answers again.');
  assert.equal(red.tilesPainting, 0);
  const clock = new Date(silentAt), hhmm = t => `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
  assert.ok([hhmm(clock), hhmm(new Date(silentAt - 60000))].includes(red.comfy.match(/since (\d\d:\d\d)/)[1]), 'the time is that of the last answer');
  for (let i = 0; i < 15; i++) { await look(); await new Promise(r => setTimeout(r, 100)); }   // and it stays so
  // silence is no failure of the picture
  assert.deepEqual((await studio.state()).line.failures, []);
  assert.equal((await studio.state()).line.handed.length, 1, 'the picture is not given up');

  // ComfyUI answers again: the page finds it by itself, and the picture arrives without being sent again
  const sent = (await fake.received()).length;
  await fake.set({ silent: false });
  await watch(s => s.comfyDot !== 'bad', 'ComfyUI to be found again', 30);
  await watch(async () => (await studio.state()).assets[places[0]].s === 'finished', 'the picture ComfyUI went on painting to arrive', 40);
  assert.equal((await fake.received()).length, sent, 'the picture was not sent a second time');
  assert.deepEqual((await studio.state()).line.failures, []);
  assert.ok(looks.length > from);
  await fake.set({ ms: 300 });
});

test('nothing went wrong in the browser, and the boxes never contradicted each other', () => {
  assert.deepEqual(errors, []);
  assert.ok(looks.length > 100, 'the page was looked at ' + looks.length + ' times');
});
