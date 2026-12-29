// Renders the sketch pages of this folder as stills of 1920 by 1080:  node drafts/living/shoot.js <folder> [name ...]
// Needs playwright (NODE_PATH=/opt/node-tools/node_modules in this workspace).
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const out = path.resolve(process.argv[2] || '.'), only = process.argv.slice(3);
const PAGES = [['01-ledger-realms', 'ledger-realms.html'], ['02a-ledger-person', 'ledger-person.html'], ['02b-ledger-chronicle', 'ledger-chronicle.html'], ['03a-chart-blank', 'ledger-chart.html?t=a'], ['03b-chart-faint', 'ledger-chart.html?t=b'],
  ['04-town-tidings', 'town-tidings.html'], ['05a-map-ink', 'map-marks.html?t=a'], ['05b-map-seals', 'map-marks.html?t=b']];
(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('page error:', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  for (const [name, file] of PAGES) { if (only.length && !only.some(o => name.includes(o))) continue; if (!fs.existsSync(path.join(__dirname, file.split('?')[0]))) { console.log('no page yet:', file); continue; }
    await p.goto('file://' + path.join(__dirname, file)); await p.evaluate(() => document.fonts.ready); if (file.startsWith('ledger-chart')) await p.waitForFunction(() => document.body.dataset.ready === '1'); await p.waitForTimeout(700); await p.screenshot({ path: path.join(out, name + '.png') }); console.log(path.join(out, name + '.png')); }
  await b.close(); })();
