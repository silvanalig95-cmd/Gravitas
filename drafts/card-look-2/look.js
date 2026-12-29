'use strict';
const data = GameData.install(Fight, Run); Kit.learn(data.glossary);
const FIN = window.GRAVITAS_FINAL.pictures, ART = '../../art/final/';
// the eight cards of every sheet: [id, the picture it borrows where it has none yet, where the picture's subject stands (x, y in percent)]
const CARDS = [['strike'], ['deflect'], ['bell'], ['oath'], ['redledger'], ['t_hour', 'requiem'], ['irons'], ['s_weep2', 'dirge']];
const FOCUS = { 'card/strike.png': [40, 35], 'card/deflect.png': [24, 35], 'card/bell.png': [36, 35], 'card/redledger.png': [50, 35], 'card/requiem.png': [30, 35], 'card/irons.png': [42, 35] };
const DIRS = { A: ['Trimmed', 'Today’s card without the inner border: the picture is whole and meets the gilded line, the name plate is slim, the field is slate.'],
  B: ['Picture follows words', 'As A, but the field is only as tall as its words: one line leaves a tall picture, six lines a low one.'],
  C: ['Head bar', 'Cost, name and kind on one bar at the head. Nothing lies on the picture; it is shown whole, four to three.'],
  D: ['Fade', 'No seam: the picture runs out into the slate; cost, name and kind stand where it ends. The picture’s height follows the words.'],
  E: ['Full art', 'The picture fills the card. Cost, name, kind and words stand on a dark plate that rises from the foot, as tall as the words. Today’s pictures are cut to about half their width.'],
  F: ['Full art for the highest', 'Common to rare are drawn as G; legendary and mythic are full art (E).'],
  G: ['Seam bar', 'Cost, name and kind on one bar where picture and words meet. The picture is free and its height follows the words.'] };
const FRAME = '<i class="frame"><svg viewBox="0 0 216 304" width="216" height="304"><path class="f-cut" d="M11.5 5.5H204.5V11.5H210.5V292.5H204.5V298.5H11.5V292.5H5.5V11.5H11.5Z"/><path class="f-au" d="M11.5 5.5H204.5V11.5H210.5V292.5H204.5V298.5H11.5V292.5H5.5V11.5H11.5Z"/></svg></i>';
function parts(id) { const t = document.createElement('div'); t.innerHTML = Kit.card(id, null, { tips: false }); const q = s => t.querySelector(s), c = q('.card').className;
  return { type: (/t-\w+/.exec(c) || ['t-trick'])[0], rar: (/\br[0-4n]\b/.exec(c) || ['rn'])[0], name: q('.c-name span').innerHTML, box: q('.c-box').innerHTML, cost: q('.c-cost').className.replace('c-cost', '').trim(), n: q('.c-cost b').textContent,
    kind: q('.c-tico').innerHTML, typeH: q('.c-type').innerHTML, set: q('.c-set') ? q('.c-set').outerHTML : '' }; }
function draw(dir, spec, scale) { const [id, borrow] = spec, P = parts(id), tier = +P.rar[1], d = dir === 'F' ? (tier >= 3 ? 'E' : 'G') : dir, pic = FIN['card/' + id] || FIN['card/' + borrow], f = FOCUS[pic ? pic.file : ''] || [50, 35];
  const nl = P.name.replace(/<[^>]+>/g, '').length, wide = 'CDEG'.includes(d), cls = wide ? (nl > 13 ? ' xlong' : nl > 9 ? ' long' : '') : (nl > 19 ? ' xlong' : nl > 15 ? ' long' : '');
  return `<div class="kw-wrap"${scale ? ` style="zoom:${scale}"` : ''}><div class="card k d${d}${wide ? ' wide' : ''} ${P.type} ${P.rar}" data-d="${d}"><div class="in">
    <div class="art${pic ? '' : ' none'}" style="--fx:${f[0]}%;--fy:${f[1]}%">${pic ? `<img src="${ART + pic.file}">` : ''}</div>
    <div class="bar"><span class="cost ${P.cost}"><b>${P.n}</b></span><span class="name${cls}"><span>${P.name}</span></span><span class="kind">${P.kind}</span></div>
    <div class="field"><div class="c-box">${P.box}</div><div class="type">${P.typeH}</div></div></div>${P.set}${FRAME}</div></div>`; }
// words too long for the card are set smaller, until the picture keeps its least height
function fit() { for (const k of document.querySelectorAll('.card.k')) { const d = k.dataset.d, a = k.querySelector('.art'), f = k.querySelector('.field'), t = k.querySelector('.c-text'), least = d === 'E' ? 0 : d === 'D' ? 40 : 76; let s = 13.5;
  const bad = () => d === 'E' ? f.offsetHeight > 196 : a.offsetHeight < least || k.querySelector('.in').scrollHeight > 293;
  while (bad() && s > 10.5) { s -= .5; t.style.fontSize = s + 'px'; t.style.lineHeight = s < 12 ? 1.18 : 1.23; } } }
const Q = new URLSearchParams(location.search), app = document.getElementById('app'), cap = s => `<figcaption>${Kit.esc ? Kit.esc(s) : s}</figcaption>`;
const label = spec => { const K = Fight.CARDS[spec[0]]; return K.name + (spec[1] && !FIN['card/' + spec[0]] ? ' (borrowed picture)' : ''); };
function page() { const m = Q.get('m') || 'sheet', d = Q.get('d') || 'A';
  if (m === 'sheet') app.innerHTML = `<h1><b>${d}</b>${DIRS[d][0]}</h1><p class="say">${DIRS[d][1]}</p><div class="row">${CARDS.map(c => `<figure>${draw(d, c)}${cap(label(c))}</figure>`).join('')}</div>`;
  else if (m === 'overview') { const ds = Object.keys(DIRS), rows = [0, 1, 2, 3, 4].map(i => CARDS[i]);
    app.innerHTML = `<h1>Card look, drafts 2: the seven directions</h1><p class="say">Strike (one line), Deflect (three lines), Ring the Bell (long, uncommon), Shield-Oath (rare), The Red Ledger (legendary). Every card is drawn at the game’s own measure, 216 by 304.</p>
      <div class="grid" style="grid-template-columns:repeat(${ds.length}, 216px)">${ds.map(x => `<div class="head"><b>${x}</b>${DIRS[x][0]}</div>`).join('')}${rows.map(c => ds.map(x => draw(x, c)).join('')).join('')}</div>`; }
  else if (m === 'hand') { document.body.style.background = '#000'; app.style.padding = 0; const hand = (x, top) => { const cs = [0, 1, 3, 4, 2].map(i => CARDS[i]);
      return `<div class="lab" style="top:${top - 34}px"><b>${x}</b>${DIRS[x][0]}</div><div class="hand" style="top:${top}px">${cs.map((c, i) => draw(x, c, .95).replace('class="kw-wrap"', `class="kw-wrap" data-i="${i}"`)).join('')}</div>`; };
    app.innerHTML = `<div class="stage">${hand(Q.get('x') || 'G', 110)}${hand(Q.get('y') || 'F', 540)}</div>`;
    document.querySelectorAll('.hand .kw-wrap').forEach(w => { const i = +w.dataset.i - 2; w.style.transform = `translateY(${i * i * 5}px) rotate(${i * 3}deg)`; }); }
  else if (m === 'crops') { const all = Object.keys(FIN).filter(k => k.startsWith('card/') && FIN[k].w > FIN[k].h), from = +Q.get('from') || 0, tier = Q.get('tier'), some = tier ? all.filter(k => (Fight.CARDS[k.slice(5)] || {}).tier === +tier) : all.filter((k, i) => i % 3 === from).slice(0, 70);
    app.innerHTML = `<div class="crops">${some.map(k => `<div title="${k}" style="background-image:url(${ART + FIN[k].file})"><u>${tier ? k.slice(5) : ''}</u></div>`).join('')}</div><p></p><div class="crops whole">${CARDS.map(c => FIN['card/' + c[0]] || FIN['card/' + c[1]]).map(p => `<div style="background-image:url(${ART + p.file});height:${p.w > p.h ? 72 : 96}px"></div>`).join('')}</div>`; }
  fit(); document.body.dataset.ready = '1'; }
document.fonts.ready.then(() => Promise.all([...document.fonts].map(f => f.load().catch(() => 0)))).then(() => { page(); });
