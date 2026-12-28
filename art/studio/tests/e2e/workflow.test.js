// The proof that the designer's working set-up is kept. The trial script art/pipeline/style-search/Run-StyleSearch.ps1
// has painted on the designer's computer many times. Here it paints one picture against the stand-in for ComfyUI, and
// the program paints one against the same stand-in. What the two send to ComfyUI must be the same job, apart from the
// four things that belong to the picture: the words of the prompt, the seed, the size, and the name of the file.
//
//   node --test art/studio/tests/e2e/workflow.test.js        (needs PowerShell 7, "pwsh", and the .NET SDK)
'use strict';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const lib = require('./lib.js');

after(lib.cleanUp);

// The four things that may differ, each with the box it stands in.
const MAY_DIFFER = [['CLIPTextEncode', 'text'], ['KSampler', 'seed'], ['EmptySD3LatentImage', 'width'], ['EmptySD3LatentImage', 'height'], ['SaveImage', 'filename_prefix']];

function differences(a, b) {
  const found = [];
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!a[id] || !b[id]) { found.push(`box ${id} is in only one of the two`); continue; }
    if (a[id].class_type !== b[id].class_type) found.push(`box ${id}: ${a[id].class_type} and ${b[id].class_type}`);
    for (const key of new Set([...Object.keys(a[id].inputs), ...Object.keys(b[id].inputs)])) {
      if (JSON.stringify(a[id].inputs[key]) === JSON.stringify(b[id].inputs[key])) continue;
      found.push({ box: id, kind: a[id].class_type, input: key, script: a[id].inputs[key], program: b[id].inputs[key] });
    }
    const others = k => Object.keys(k).filter(x => x !== 'inputs' && x !== '_meta').sort().join();
    if (others(a[id]) !== others(b[id])) found.push(`box ${id} has other fields: ${others(a[id])} and ${others(b[id])}`);
  }
  return found;
}

test('the program sends ComfyUI the same job as the trial script', async () => {
  const fake = await lib.startFake('ok', 50);

  // 1. The trial script, one picture.
  const out = path.join(lib.work, 'trial-out');
  const script = path.join(lib.repoRoot, 'art', 'pipeline', 'style-search', 'Run-StyleSearch.ps1');
  const before = lib.filesUnder(path.dirname(script));
  execFileSync('pwsh', ['-NoProfile', '-NonInteractive', '-File', script, '-Set', 'dark-fantasy-2', '-Style', 'scene', '-Model', 'flux1-dev',
    '-Subject', 'strike', '-Server', fake.address, '-Out', out, '-NoPng'], { stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 });
  assert.deepEqual(lib.filesUnder(path.dirname(script)), before, 'the trial script wrote into the repository');
  const fromScript = await fake.received();
  assert.equal(fromScript.length, 1, 'the trial script sent one job');

  // 2. The program, one picture, on a copy of the repository's data.
  const studio = await lib.startStudio(lib.makeRepo('repo'), path.join(lib.work, 'own'), fake.address);
  await lib.until(async () => (await studio.state()).comfy.state === 'ready', 'the program to find the stand-in ready');
  assert.equal((await studio.press('paint', { id: 'card/strike' })).ok, true);
  await lib.until(async () => (await studio.state()).assets['card/strike'].s === 'finished', 'the picture to arrive');
  const all = await fake.received();
  assert.equal(all.length, 2, 'the program sent one job');

  // 3. The two jobs.
  const a = fromScript[0].prompt, b = all[1].prompt;
  assert.deepEqual(Object.keys(b), Object.keys(a), 'the same boxes, in the same order');
  const found = differences(a, b);
  for (const d of found) {
    assert.equal(typeof d, 'object', String(d));
    assert.ok(MAY_DIFFER.some(([kind, input]) => kind === d.kind && input === d.input), `the two differ in ${d.kind}.${d.input}: ${JSON.stringify(d.script)} and ${JSON.stringify(d.program)}`);
  }
  // The same model files, LoRA, strength, steps, sampler and guidance: said out loud, since this is the point.
  const kind = (graph, name) => Object.values(graph).find(box => box.class_type === name).inputs;
  for (const [box, inputs] of [['UNETLoader', ['unet_name', 'weight_dtype']], ['DualCLIPLoader', ['clip_name1', 'clip_name2', 'type']], ['VAELoader', ['vae_name']],
    ['LoraLoaderModelOnly', ['lora_name', 'strength_model', 'model']], ['FluxGuidance', ['guidance']], ['KSampler', ['steps', 'cfg', 'sampler_name', 'scheduler', 'denoise', 'model']]])
    for (const input of inputs) assert.deepEqual(kind(b, box)[input], kind(a, box)[input], `${box}.${input}`);
  assert.equal(kind(b, 'LoraLoaderModelOnly').lora_name, fake.lora);
  assert.equal(typeof all[1].client_id, typeof fromScript[0].client_id);
  assert.deepEqual(Object.keys(all[1]).sort(), Object.keys(fromScript[0]).sort(), 'the same fields around the job');

  // What does differ is what belongs to the picture, and it is what the Studio's own data says.
  const style = JSON.parse(fs.readFileSync(path.join(lib.repoRoot, 'art', 'studio', 'data', 'style.json'), 'utf8'));
  assert.deepEqual([kind(b, 'EmptySD3LatentImage').width, kind(b, 'EmptySD3LatentImage').height], style.classes.card.paint);
  assert.equal(kind(b, 'CLIPTextEncode').text, (await studio.asset('card/strike')).full);
  assert.match(kind(b, 'SaveImage').filename_prefix, /^Gravitas\/studio\/card\/strike__\d+$/);
  console.log('  differing inputs: ' + found.map(d => `${d.kind}.${d.input}`).join(', '));
});
