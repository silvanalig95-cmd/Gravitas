// The choice of a character in the Gauntlet (ui/pairs-view.js) and the book of the land (ui/book.js), in a real browser.
// Every pair of schools that may stand together begins with its own character, the others say why not, chance gives a pair that exists, and nothing leaves the window.
//   node pairs.test.js [folder] [sizes]     sizes: 1534x862,1366x768
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const G = path.resolve(process.argv[2] || __dirname), root = path.resolve(G, '..', '..'), sizes = (process.argv[3] || '1534x862,1366x768').split(',').map(s => s.split('x').map(Number));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
let bad = 0, n = 0; const say = (ok, what, more = '') => { n++; if (ok) return; bad++; console.log('BAD  ' + what + ' ' + JSON.stringify(more).slice(0, 600)); };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split(/[?#]/)[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
(async () => { await new Promise(d => server.listen(0, '127.0.0.1', d)); const b = await chromium.launch(), at = `http://127.0.0.1:${server.address().port}/play/game/index.html?fast=1`;
  await Promise.all(sizes.map(async ([width, height]) => { const where = `${width}x${height}: `, p = await b.newPage({ viewport: { width, height } }), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); await p.goto(at); await p.waitForFunction(() => window.GAME); await p.waitForTimeout(300);
    const click = s => p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, s);
    say(await click('[data-do="gauntlet"]'), where + 'the title leads to the choice'); await p.waitForTimeout(300);
    // each school, and with it each other school: the page is asked, the rules answer
    const out = await p.evaluate(() => { const D = GameData.DATA, ids = Object.keys(D.schools).filter(s => document.querySelector(`[data-do="school:${s}"]`)), seen = new Set(), faults = [], over = []; const el = s => document.querySelector(`[data-do="school:${s}"]`), name = () => ((document.querySelector('.pv .chead') || {}).textContent || '').replace(/\s+/g, ' ');
      const all = Object.assign({}, D.heroes, D.pairs), of = (a, c) => Object.keys(all).find(k => { const s = all[k].schools; return s.includes(a) && s.includes(c); });
      for (const a of ids) for (const c of ids) if (a < c) { GAME.act('hero:' + Object.keys(all).find(k => all[k].schools.includes(a))); for (const x of ids) if (x !== a && el(x).getAttribute('aria-pressed') === 'true') { el(x).click(); break; } const off = el(c).getAttribute('aria-disabled') === 'true', want = of(a, c); if (off) { if (want) faults.push(['shut, but there is a character', a, c]); if (!/Not together/.test(el(c).outerHTML)) faults.push(['shut without a word', a, c]); continue; }
        el(c).click(); if (!want) { faults.push(['open, and nobody there', a, c]); continue; } seen.add(want); if (!name().includes(all[want].name.replace(/^The /, ''))) faults.push(['another one is shown', a, c, all[want].name, name()]);
        for (const x of document.querySelectorAll('.pv, .pv button, .pv p')) { const r = x.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) { over.push([want, x.className, Math.round(r.right)]); break; } } }
      return { ids: ids.length, seen: seen.size, all: Object.keys(all).length, faults: faults.slice(0, 5), over: over.slice(0, 5) }; });
    say(out.ids > 15 && out.seen === out.all && !out.faults.length, where + 'every allowed pair of schools shows its own character, every other pair says why not', out); say(!out.over.length, where + 'nothing reaches past the window', out.over);
    // what each character begins with: one thing always, one of several to choose, and the choice is what the run gives
    const things = await p.evaluate(() => { const D = GameData.DATA, all = Object.assign({}, D.heroes, D.pairs), faults = []; let n = 0;
      for (const [id, H] of Object.entries(all)) { GAME.act('hero:' + id); const fix = document.querySelectorAll('.pv-things .fix').length, opts = [...document.querySelectorAll('.pv-opts [data-do^="item:"]')]; if (fix !== 1 || opts.length < 3) { faults.push([id, fix, opts.length]); continue; }
        const last = opts[opts.length - 1].dataset.do; GAME.act(last); const on = document.querySelectorAll('.pv-opts [aria-pressed="true"]'); if (on.length !== 1 || on[0].dataset.do !== last) faults.push([id, 'not marked', last]); if (H.schools.includes('oath') && H.always !== 'oathbound') faults.push([id, 'without Oathbound']); n++; }
      return { n, faults: faults.slice(0, 6) }; });
    say(things.n > 100 && !things.faults.length, where + 'every character begins with one thing of its own and one of three to five to choose', things);
    const many = await p.evaluate(() => { const l = new Set(); if (!document.querySelector('[data-do="anybody"]')) return -1; for (let i = 0; i < 12; i++) { document.querySelector('[data-do="anybody"]').click(); l.add(document.querySelector('.pv .chead').textContent); } return l.size; });
    say(many > 4, where + 'chance brings one character and then another', many);
    const shown = await p.evaluate(() => { GAME.act('allopen'); const h = [...document.querySelectorAll('.pv-all .pv-h')], n = h.length, low = Math.min(...h.map(x => x.offsetHeight)), all = Object.keys(GameData.DATA.heroes).length + Object.keys(GameData.DATA.pairs).length; GAME.act('allshut'); return [n, all, !!document.querySelector('.pv-all'), low]; });
    say(shown[0] === shown[1] && !shown[2], where + 'the window of all characters holds everyone, and shuts', shown);
      say(shown[3] >= 200, where + 'every tile in it is a picture, not a strip', shown[3]);
    // the book
    await p.goto(at); await p.waitForFunction(() => window.GAME); await p.waitForTimeout(300); say(await click('[data-do="book"]'), where + 'the title leads to the book'); let f = null; for (let i = 0; i < 60 && !f; i++) { await p.waitForTimeout(100); f = p.frames().find(x => /\/book\//.test(x.url())) || null; }
    if (f) { await f.waitForFunction(() => document.querySelectorAll('a[href^="#"]').length > 10, null, { timeout: 15000 }).catch(() => {}); const links = await f.evaluate(() => document.querySelectorAll('a[href^="#"]').length), wide = await f.evaluate(() => document.documentElement.scrollWidth - innerWidth); say(links > 10 && wide < 2, where + 'it opens with its articles', [links, wide]); } else say(false, where + 'it opens');
    await p.evaluate(() => GameBook.close()); await p.waitForTimeout(200); say(await p.evaluate(() => !GameBook.isOpen && !!document.querySelector('[data-do="gauntlet"]')), where + 'closed, the title stands there again'); say(!errs.length, where + 'no fault in the page', errs); await p.close(); }));
  await b.close(); server.close(); console.log(bad ? `${bad} of ${n} are wrong` : `all ${n} good`); process.exit(bad ? 1 : 0); })();
