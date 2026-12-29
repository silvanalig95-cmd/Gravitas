// node shoot.js [what …]: writes the PNG sheets beside this file. what: A…G, overview, hand, crops (default: all but crops)
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), want = process.argv.slice(2), all = want.length ? want : ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'overview', 'hand:x=G&y=E', 'hand-mixed:x=F&y=D'];
  for (const w of all) { const hand = w.startsWith('hand'), dsf = hand ? 1 : +process.env.DSF || 2, p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: dsf }); p.on('pageerror', e => console.log('ERR', w, e.message));
    const q = w.length === 1 ? 'm=sheet&d=' + w : hand ? 'm=hand&' + (w.split(':')[1] || '') : 'm=' + w.replace(':', '&from=');
    await p.goto('file://' + path.join(__dirname, 'index.html') + '?' + q); await p.waitForSelector('body[data-ready]'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(300);
    const out = path.join(process.env.OUT || __dirname, w.length === 1 ? `direction-${w}.png` : `${w.split(/[:&]/)[0]}.png`);
    await (hand ? p.locator('.stage') : p.locator('#app')).screenshot({ path: out }); console.log(out); await p.close(); }
  await b.close(); })();
