// opens the real game at a big town and hands the page on:  require('./base.js')(async (p) => {...}, w, h)
const { chromium } = require('playwright'); const G = '/tmp/claude-0/s/798157045424/scratchpad/fvart/play/game/index.html';
module.exports = async (fn, w = 1917, h = 1078, scale = 1) => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + G); await p.waitForTimeout(700); await fn(p); await b.close(); };
