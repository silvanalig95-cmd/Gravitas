// Gravitas — exports the symbol drafts as pictures.   node drafts/symbols/export.js [out-dir] [name ...]
// Each sheet is opened from its file (no server), 1920 points wide at twice the density, and written as <name>.png (3840 wide);
// beside it a copy 1600 wide, <name>-small.png. The sheets where the small sizes matter are also written at the true size of a
// screen point, <name>-1x.png (1920 wide, density 1): that is how most players will see a 16-pixel symbol.
// Give names (01-schools, 05-confusion, ...) to export only those.
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const SHEETS = [['01-schools', 1], ['02-mechanics', 2], ['03-in-text', 3, true], ['04-in-use', 4, true], ['05-confusion', 5, true], ['06-recommended', 6, true], ['07-effect-lines', 7, true]];
const args = process.argv.slice(2), out = path.resolve(args[0] && !/^\d\d-/.test(args[0]) ? args.shift() : '/tmp/claude-0/s/798157045424/scratchpad/shots-symbols'), only = args;

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), two = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }), one = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const shrink = await (await browser.newContext()).newPage();   // a second page that only makes the small copies
  const shot = async (ctx, n) => { const page = await ctx.newPage(); page.on('console', m => { if (m.type() === 'error') console.log('  [page]', m.text()); }); page.on('pageerror', e => console.log('  [page error]', e.message));
    await page.goto(pathToFileURL(path.join(__dirname, 'sheet.html')).href + '?n=' + n); await page.waitForSelector('html[data-ready="1"]', { timeout: 60000 }); await page.waitForTimeout(150);
    const el = await page.$('#sheet'), png = await el.screenshot({ type: 'png' }), box = await el.boundingBox(); await page.close(); return { png, box }; };
  for (const [name, n, also1x] of SHEETS) { if (only.length && !only.includes(name)) continue;
    const { png, box } = await shot(two, n), big = path.join(out, name + '.png'); fs.writeFileSync(big, png);
    const small = await shrink.evaluate(async b64 => { const blob = await (await fetch('data:image/png;base64,' + b64)).blob(), src = await createImageBitmap(blob), w = Math.min(1600, src.width), h = Math.round(src.height * w / src.width);
      const bmp = await createImageBitmap(blob, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(bmp, 0, 0); return c.toDataURL('image/png').split(',')[1]; }, png.toString('base64'));
    fs.writeFileSync(path.join(out, name + '-small.png'), Buffer.from(small, 'base64'));
    if (also1x) fs.writeFileSync(path.join(out, name + '-1x.png'), (await shot(one, n)).png);
    console.log(name, Math.round(box.width) + ' × ' + Math.round(box.height), '→', big); }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
