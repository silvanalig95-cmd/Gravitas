// Rebuilds the pictures: node build.js [--look] [g=figures,items,cards,misc] [only=a,b] [s=3] [shot=/path/to.png]
// Writes the PNGs under ../ (figures/, items/, cards/, misc/). A full run (no g= or only=) also writes ../manifest.json and ../index.html.
// With --look it writes no pictures. Either way it saves a screenshot of the working sheet (look.png here, or the path given as shot=).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), look = args.includes('--look'), q = args.filter(a => /^(g|only|s)=/.test(a)).join('&'), partial = args.some(a => /^(g|only)=/.test(a)), root = path.join(__dirname, '..');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1900, height: 1000 } }); let bad = 0;
  p.on('pageerror', e => { bad++; console.log('pageerror:', e.message); }); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  await p.goto('file://' + path.join(__dirname, 'build.html') + (q ? '?' + q : '')); await p.waitForFunction(() => document.title === 'done', null, { timeout: 120000 }).catch(() => console.log('did not finish'));
  const shot = args.find(a => a.startsWith('shot=')); await p.screenshot({ path: shot ? shot.slice(5) : path.join(__dirname, 'look.png'), fullPage: true });
  if (!look && !bad) { const out = await p.evaluate(() => window.OUT), meta = await p.evaluate(() => window.META);
    for (const k in out) { const f = path.join(root, k + '.png'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(out[k].split(',')[1], 'base64')); }
    if (!partial) { fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify({ note: 'Placeholder pictures drawn by code. See README.md.', pictures: meta }, null, 1)); require('./sheet.js')(root, meta); }
    console.log(Object.keys(out).length, 'pictures written'); }
  await b.close(); })();
