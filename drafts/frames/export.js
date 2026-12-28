// Gravitas — exports the frame drafts as pictures.   node drafts/frames/export.js [out-dir] [name ...]
// Each sheet is opened from its file, 1920 points wide at twice the density, and written as <name>.png;
// beside it a copy 1600 points wide, <name>-small.png. Give names (01-tone, 04-niche, r2-cards-1, ...) to export only those.
// The sheets read the painted pictures from where they lie (see frames.js); nothing is copied.
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const SHEETS = [
  ['01-tone', '01-tone.html'], ['02-families', '02-families.html'],
  ['03-plate', 'family.html?f=plate'], ['04-niche', 'family.html?f=niche'], ['05-print', 'family.html?f=print'], ['06-inlay', 'family.html?f=inlay'],
  ['10-fight', '10-fight.html'], ['11-choose', '11-choose.html'],
  // round 2: the card's border (one frame a sheet), the six as hands, the tiles ruled in the colour of their rarity, the composed fight screen
  ['r2-cards-1', 'r2-cards.html?f=iron'], ['r2-cards-2', 'r2-cards.html?f=wood'], ['r2-cards-3', 'r2-cards.html?f=stone'],
  ['r2-cards-4', 'r2-cards.html?f=book'], ['r2-cards-5', 'r2-cards.html?f=enamel'], ['r2-cards-6', 'r2-cards.html?f=shrine'],
  ['r2-cards-hand', 'r2-cards-hand.html'], ['r2-tiles', 'r2-tiles.html'],
  ['r2-fight-tablet', 'r2-fight.html?f=stone'], ['r2-fight-ironbound', 'r2-fight.html?f=iron'], ['r2-fight-bound', 'r2-fight.html?f=book'],
];
const args = process.argv.slice(2), out = path.resolve(args[0] && !/^(\d\d|r2)-/.test(args[0]) ? args.shift() : '/tmp/claude-0/s/798157045424/scratchpad/shots-frames'), only = args;

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  const shrink = await (await browser.newContext()).newPage();   // a second page that only makes the small copies
  for (const [name, file] of SHEETS) { if (only.length && !only.includes(name)) continue;
    const [f, q] = file.split('?'); if (!fs.existsSync(path.join(__dirname, f))) { console.log('missing', f); continue; }
    const page = await ctx.newPage(); page.on('console', m => { if (m.type() === 'error') console.log('  [page]', m.text()); }); page.on('pageerror', e => console.log('  [page error]', e.message));
    await page.goto(pathToFileURL(path.join(__dirname, f)).href + (q ? '?' + q : ''));
    await page.waitForSelector('html[data-ready="1"]', { timeout: 60000 }); await page.waitForTimeout(150);
    const el = await page.$('#sheet'), png = await el.screenshot({ type: 'png' }), big = path.join(out, name + '.png'); fs.writeFileSync(big, png);
    const small = await shrink.evaluate(async b64 => { const blob = await (await fetch('data:image/png;base64,' + b64)).blob(), src = await createImageBitmap(blob), w = Math.min(1600, src.width), h = Math.round(src.height * w / src.width);
      const bmp = await createImageBitmap(blob, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(bmp, 0, 0); return c.toDataURL('image/png').split(',')[1]; }, png.toString('base64'));
    fs.writeFileSync(path.join(out, name + '-small.png'), Buffer.from(small, 'base64'));
    const box = await el.boundingBox(); console.log(name, Math.round(box.width) + ' × ' + Math.round(box.height), '→', big); await page.close(); }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
