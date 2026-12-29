// Sketches for design/world/living/LIVING.md: the few things the pages share. Nothing here is part of the game.
(function () {
  'use strict';
  // One sign for each kind of thing, a solid shape as the game's own signs are (24 by 24).
  const G = {
    war: 'M6 2.5h2v1.6h10.5l-2.6 4 2.6 4H8V22H6zM8 6v4.2h6.9l-1.4-2.1 1.4-2.1z',                                               // a banner on its staff
    fever: 'M12 2.2a1.5 1.5 0 0 1 1.5 1.5v.5c3 .8 4.6 3.4 4.6 6.7 0 2.6.6 4.3 2 5.6v1.4H3.9v-1.4c1.4-1.3 2-3 2-5.6 0-3.3 1.6-5.9 4.6-6.7v-.5A1.5 1.5 0 0 1 12 2.2zM9.6 19.4h4.8a2.4 2.4 0 0 1-4.8 0z',   // a bell
    dearth: 'M4.2 20.6L8 16.8a8.6 8.6 0 0 1-1-12.5l1.5 1.4a6.6 6.6 0 0 0 9.4 9.2l1.4 1.5a8.6 8.6 0 0 1-9.9 1.6l-3.8 3.9z',              // a sickle
    good: 'M12 2l1.1 2.8h6.4l-3 3.1L20.5 20h-17L7.5 7.9l-3-3.1h6.4zM10.6 20v-5.2a1.4 1.4 0 0 1 2.8 0V20',                              // a pavilion
    word: 'M3 9.5c0-1 .6-1.6 1.6-1.4 6 1.2 10.6.3 14.6-3.3.8-.7 1.8-.2 1.8.9v10.6c0 1.1-1 1.6-1.8.9-2.6-2.3-5.4-3.5-8.7-3.8l1.2 5.1H8.6l-1.5-5.2-2.5.3c-1 .2-1.6-.4-1.6-1.4z',   // a crier's horn
    gate: 'M4 21V9.5C4 5.4 7.6 2.5 12 2.5s8 2.9 8 7V21h-2.4v-9.5h-2.3V21h-2.1v-9.5h-2.4V21H8.7v-9.5H6.4V21z',                            // a shut gate
    realm: 'M4 3h16v9.5c0 4.4-3.4 7.4-8 9-4.6-1.6-8-4.6-8-9z',                                                                        // a shield
    person: 'M12 2.6a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8zM4 21c0-4.6 3.4-7.6 8-7.6s8 3 8 7.6z',
    place: 'M3.5 12L12 5l8.5 7h-2.3v7.5h-4.4V15h-3.6v4.5H5.8V12z',
    chart: 'M3 5.2l5.8-2 6.4 2.2L21 3.4v15.4l-5.8 2-6.4-2.2L3 20.6zM8.8 5.4v11.4l6.4 2.2V7.6z',
    book: 'M4 3.5h13.5A2.5 2.5 0 0 1 20 6v14.5H6.5A2.5 2.5 0 0 1 4 18zM7 6.5v2h10v-2zM7 10.5v1.6h7v-1.6z',
    cross: 'M10.4 2.5h3.2v5.2h5.2v3.2h-5.2v10.6h-3.2V10.9H5.2V7.7h5.2z',
    deed: 'M12 2.5l2.7 6.1 6.6.6-5 4.4 1.5 6.5-5.8-3.5-5.8 3.5 1.5-6.5-5-4.4 6.6-.6z',
    fight: 'M19.3 3.7l-.2 2.7-8.1 9.7 2.1 1.8-1.4 1.7-2.5-2.1-1.9 2.3.4.4-1.3 1.6-2.7-2.2 1.4-1.6.5.4 1.9-2.3-2.5-2.1 1.5-1.7 2.1 1.8 8.1-9.7z',
    coin: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 3.4a5.6 5.6 0 1 0 0 11.2 5.6 5.6 0 0 0 0-11.2z',
    promise: 'M6 3h12v18l-6-4.2L6 21z'
  };
  const g = (k, cls) => `<svg class="g ${cls || ''}" viewBox="0 0 24 24"><path fill-rule="evenodd" d="${G[k]}"/></svg>`;
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  // the ledger: its frame and its six leaves
  const LEAVES = [['tidings', 'word', 'Tidings', 3], ['realms', 'realm', 'Realms', 8], ['people', 'person', 'People', 11], ['places', 'place', 'Places', 14], ['chart', 'chart', 'The chart', ''], ['chronicle', 'book', 'Chronicle', '']];
  function ledger(on, body) {
    return `<div class="base" style="filter:blur(1px)"></div><div class="veil"></div><section class="ledger"><header><h1>The Ledger</h1><span class="sub">The Sergeant · day 40 · only what you have learned is written here</span><button class="btn quiet">Close</button></header>
      <nav class="leaves">${LEAVES.map(([k, ic, n, c]) => `<span class="leaf ${k === on ? 'on' : ''}">${g(ic)}${n}${c !== '' ? `<em>${c}</em>` : ''}</span>`).join('')}</nav><div class="page">${body}</div></section>
      <div class="lv-note">Sketch for design/world/living/LIVING.md. Nothing on this screen is built.</div>`;
  }
  // the land of each cell of the world, from the baked map
  let grid = null; const land = (x, y) => { if (!grid) { const b = atob(LIVING.grid); grid = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) grid[i] = b.charCodeAt(i); } x |= 0; y |= 0; return x < 0 || y < 0 || x >= LIVING.w || y >= LIVING.h ? 255 : grid[y * LIVING.w + x]; };
  const path = (pts, f) => pts.map((p, i) => (i ? 'L' : 'M') + f(p).map(v => v.toFixed(1)).join(' ')).join('');
  // a smooth line through points (the roads of the map are drawn so)
  const smooth = (pts, f) => { const P = pts.map(f); if (P.length < 3) return path(pts, f); let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`; for (let i = 1; i < P.length - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; d += `Q${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`; } const L = P[P.length - 1]; return d + `L${L[0].toFixed(1)} ${L[1].toFixed(1)}`; };
  window.LV = { g, el, ledger, land, path, smooth, G };
})();
