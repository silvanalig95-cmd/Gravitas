// Writes ../index.html, the contact sheet, from the list of pictures. Called by build.js.
const fs = require('fs'), path = require('path');
module.exports = function (root, meta) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const cell = m => `<figure title="${esc(m.shows)}"><img src="${esc(m.file)}" width="${m.w}" height="${m.h}" alt="${esc(m.name)}" data-w="${m.w}" data-h="${m.h}"${m.group === 'items' ? ` data-item="${esc(m.id)}"` : ''}><figcaption>${esc(m.name)}<small>${esc(m.id)}${m.suggested ? ' · ' + m.suggested : ''}</small></figcaption></figure>`;
  const block = (title, note, list) => { const sets = []; for (const m of list) { let s = sets.find(q => q.set === m.set); if (!s) sets.push(s = { set: m.set, list: [] }); s.list.push(m); }
    return `<section><h2>${title} <span>${list.length}</span></h2><p>${note}</p>${sets.map(s => `<h3>${esc(s.set)}</h3><div class="row">${s.list.map(cell).join('')}</div>`).join('')}</section>`; };
  const figs = meta.filter(m => m.group === 'figures'), items = meta.filter(m => m.group === 'items' && m.rank === m.suggested), cards = meta.filter(m => m.group === 'cards'), misc = meta.filter(m => m.group === 'misc');
  const ranks = ['arming-sword', 'kettle-helm', 'amulet', 'purse'].flatMap(id => meta.filter(m => m.group === 'items' && m.id === id).map(m => Object.assign({}, m, { set: 'the same thing in each rank', name: m.name + ', ' + m.rank, suggested: null, group: 'rank' })));
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Gravitas placeholder art</title><style>
:root { color-scheme: dark; } * { box-sizing: border-box; }
body { margin: 0; padding: 28px 40px 80px; background: #111419; color: #b9bcc2; font: 14px/1.5 Georgia, 'Times New Roman', serif; }
h1 { font-size: 30px; font-weight: 400; letter-spacing: .06em; color: #e6c887; margin: 0 0 4px; } h2 { font-size: 21px; font-weight: 400; color: #e6c887; margin: 44px 0 2px; border-bottom: 1px solid #2a2f38; padding-bottom: 6px; } h2 span { color: #6d727c; font-size: 14px; }
h3 { font: 12px/1 ui-sans-serif, system-ui, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #8b909a; margin: 22px 0 8px; } p { max-width: 76ch; margin: 6px 0; }
.bar { background: #111419ee; padding: 10px 0; margin: 10px 0 0; display: flex; gap: 22px; align-items: center; flex-wrap: wrap; font: 13px ui-sans-serif, system-ui, sans-serif; }
.bar button { font: inherit; color: #b9bcc2; background: #1b2028; border: 1px solid #2f3540; padding: 4px 12px; cursor: pointer; } .bar button[aria-pressed=true] { color: #111419; background: #e6c887; border-color: #e6c887; }
.row { display: flex; flex-wrap: wrap; gap: 14px 12px; } figure { margin: 0; text-align: center; } img { display: block; image-rendering: pixelated; margin: 0 auto 5px; outline: 1px solid #232831; }
figcaption { font-size: 13px; color: #d3d5da; max-width: 200px; } figcaption small { display: block; font: 11px ui-monospace, monospace; color: #6d727c; }
</style></head><body>
<h1>GRAVITAS · placeholder art</h1>
<p>${meta.length} pictures drawn by code in the shadow-play style: ${figs.length} people, ${items.length} things in three ranks each, ${cards.length} card emblems, ${misc.length} hazard signs. They are stand-ins until real art exists. Hover a picture for what it is meant to show. See README.md for how to rebuild them and which are weakest.</p>
<div class="bar"><span>Size <button data-s="1">1×</button> <button data-s="2" aria-pressed="true">2×</button> <button data-s="3">3×</button></span><span>Rank of the things <button data-r="">as suggested</button> <button data-r="common">Common</button> <button data-r="uncommon">Uncommon</button> <button data-r="rare">Rare</button></span></div>
${block('People', 'Enemies, strangers and followers. 96 × 128. Full figure, facing front, lit from behind, lost in the dark at the feet.', figs)}
${block('Things', 'Straight and centred on a tile. 96 × 96. Every thing exists in all three ranks (items/common, items/uncommon, items/rare); each is shown here in the rank it seems to suit.', items)}
${block('Ranks', 'Common, Uncommon, Rare: the tile carries the rank, the thing stays the same.', ranks)}
${block('Card emblems', 'One sign for each kind of combat card, on a rayed disc in the colour of its type. 96 × 96. Named after the card ids in the fight where one exists.', cards)}
${block('Hazards and ventures', 'Signs for what the road and the dark put in the way. 96 × 96.', misc)}
<script>
const imgs = [...document.images]; let scale = 2;
function size() { for (const i of imgs) { i.width = i.dataset.w * scale; i.height = i.dataset.h * scale; } }
for (const b of document.querySelectorAll('[data-s]')) b.onclick = () => { scale = +b.dataset.s; for (const o of document.querySelectorAll('[data-s]')) o.setAttribute('aria-pressed', o === b); size(); };
for (const b of document.querySelectorAll('[data-r]')) { if (!b.dataset.r) b.setAttribute('aria-pressed', true); b.onclick = () => { for (const o of document.querySelectorAll('[data-r]')) o.setAttribute('aria-pressed', o === b);
  for (const i of imgs) if (i.dataset.item) { if (!i.dataset.own) i.dataset.own = i.getAttribute('src'); i.src = b.dataset.r ? 'items/' + b.dataset.r + '/' + i.dataset.item + '.png' : i.dataset.own; } }; }
size();
</script></body></html>`;
  fs.writeFileSync(path.join(root, 'index.html'), html);
};
