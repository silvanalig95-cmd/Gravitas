// The voice lines (design/cards/voices.js, voices-heroes.js, voices-books.js): numbers and credits. Build the data first.
//   node play/game/data/voices-count.js              how many lines each character, enemy, and follower has for each occasion, as "ours + out of books", and which occasions stay silent
//   node play/game/data/voices-count.js --credits    the list of the works for a page of credits
//   node play/game/data/voices-count.js --json | python3 -I play/game/data/voices-originals.py <folder>      every original really stands in its book
'use strict';
const V = require('../../../design/cards/voices-heroes.js');
if (require.main === module) { const mode = process.argv[2];
  if (mode === '--json') process.stdout.write(JSON.stringify(V.LINES));
  else { const D = require('./index.js').data, M = D.voices.more, OLD = V.LINES.map(l => l.text), book = new Set(OLD), pair = l => { const b = (l || []).filter(t => book.has(t)).length, o = (l || []).length - b; return o + b ? `${o} + ${b}` : '-'; };
    if (mode === '--credits') for (const s of D.voices.credits) console.log(`${s.work}${s.by ? ', ' + s.by : ''} (${s.year}). ${s.lines} lines. ${s.link}`);
    else { const tab = (rows, occ) => { console.log('| | ' + rows.map(r => r[0]).join(' | ') + ' |'); console.log('|' + '---|'.repeat(rows.length + 1)); for (const o of occ) console.log(`| ${o} | ${rows.map(r => r[1](o)).join(' | ')} |`); console.log(''); };
      const ids = Object.keys(M.heroes), H = M.heroes, five = D.voices.heroes, FOE = V.FOE, foes = Object.keys(D.foes).filter(id => D.foes[id].voice && !D.foes[id].voice.silent), P = D.voices.pools, all = new Set(), take = o => { for (const v of Object.values(o || {})) Array.isArray(v) ? v.forEach(t => all.add(t)) : v && typeof v === 'object' && take(v); };
      take(five); take(H); take(M.followers); take(P); for (const id of foes) take(D.foes[id].voice); const old = [...all].filter(t => book.has(t)).length; console.log(`${all.size} lines: ${all.size - old} ours, ${old} out of ${D.voices.credits.length} old works.\nEach field: ours + out of books.\n\nYOUR CHARACTERS, IN A FIGHT`);
      tab(ids.map(id => [id, o => o === 'to one enemy' ? pair(Object.values(H[id].to || {}).flat()) : o === 'choosing' ? pair(H[id].pick) : pair(((five[id] || {})[o] || []).concat((H[id].fight || {})[o] || []))]), [...V.FIGHT, 'to one enemy', 'choosing']);
      console.log('YOUR CHARACTERS, OUTSIDE OF FIGHTS'); tab(ids.map(id => [id, o => o === 'a new land' ? pair(Object.values(H[id].road.lands || {}).flat()) : pair(H[id].road[o])]), [...V.ROAD, 'a new land']);
      console.log('THE ENEMIES (their own; an ordinary enemy borrows from the pool of its nature when it has none)'); tab(FOE.map(o => [o, id => id.startsWith('* ') ? pair(P[id.slice(2)][o]) : pair(D.foes[id].voice[o])]), Object.keys(P).map(n => '* ' + n).concat(foes));
      console.log('THE FOLLOWERS'); tab(V.COMPANY.map(o => [o, id => pair((M.followers[id] || {})[o])]), Object.keys(M.followers));
      const quiet = []; for (const id of ids) for (const [o, l] of [...V.FIGHT.map(o => [o, ((five[id] || {})[o] || []).concat((H[id].fight || {})[o] || [])]), ...V.ROAD.map(o => ['outside: ' + o, H[id].road[o] || []])]) if (!l.length) quiet.push(`${id}: ${o}`); for (const id of Object.keys(D.followers)) if (!M.followers[id]) quiet.push(`${id} (follower): everything`);
      console.log('SILENT: ' + (quiet.join('; ') || 'nothing')); } } }
