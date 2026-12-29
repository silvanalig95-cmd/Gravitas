// What a card does to a fighter, drawn over that fighter's picture: a cut, a thrust, a bolt, claws, fire, a plate of steel, a sign of Hex.
//
//   FightFx.styleOf(card)                       the kind of stroke of an attack, from its name, its school, and its data
//   const f = FightFx.make({ doc, layer, box }) box(who) -> { x, y, w, h } of the picture of 'me' or 'foe', in the layer's own pixels
//   f.play(style, who, { tier, blocked })       draws it, and returns at once: nothing waits for a stroke
//
// Rules this file keeps: a stroke runs on its own and never holds up the game (a second card can be played into it); only transform and
// opacity move, over still shapes, with no filter and no blur; it lasts under half a second for a common card and under eight tenths for the
// rarest; at most eight are on the table at once. Every shape is drawn as if the blow came from the left; for a blow at the player the stage
// is mirrored. Signs (icons) stand in a layer that is not mirrored.
(function (root) {
  'use strict';
  const RED = '#e2776b', STEEL = '#a9c4ea', GOLD = '#e6c887', VIOLET = '#b48cf0', GREEN = '#8fd49a', EMBER = '#ff9a4d', PALE = '#cfe6ea', BLOOD = '#c23b34', ASH = '#9a958c', DARK = 'rgba(8, 8, 11, .85)';
  // by rarity: common and uncommon have the bare stroke; rare adds a frame of light; legendary adds rays; mythic adds an echo in violet
  const RARE = { 2: GOLD, 3: '#ff8a4a', 4: '#b98cff' };

  // ---- which stroke an attack has. The first line that fits holds; what fits none goes by its school, and else is a cut.
  const BY_ID = { headbutt: 'crush', sorespot: 'thrust', unstained: 'light', reckoning: 'heavy', torches: 'fire', brimstone: 'fire' };
  const BY_NAME = [
    ['shot', /\b(shot|bolt|loose|nock|arrow|arbalest|javelin|quarrel|crossbow|aim)\b/i], ['fire', /\b(fire|torch|torches|ember|embers|flare|brand|brimstone|quicklime|burn|iron, hot|oslac’s iron)\b/i],
    ['storm', /\b(thunder|storm|lightning|sky)\b/i], ['stone', /\b(stone|stones|hill|roof|cart tips|portcullis|crownfall|heave)\b/i], ['bite', /\b(bite|gnaw|worry|teeth|throat|swarm|snap|maw)\b/i],
    ['claw', /\b(claw|claws|peck|rake|talon|gouge|scratch|hands)\b/i], ['charge', /\b(lance|charge|trample|ride|rush|ram|tusk|horn|hoof|bull through|feet|shoulder|step forward|drag)\b/i],
    ['crush', /\b(maul|mallet|cudgel|hammer|pommel|shove|shield|knee|boot|punch|bell|headbutt|breaker|bone|stagger|flail|staff|spade|shovel|kick|fist|flat|stomp|weight|swing)\b/i],
    ['heavy', /\b(hew|cleave|fell|axe|great|overhand|overhead|fall|falls|full|chop|butcher|sunder|everything|judgement)\b/i],
    ['thrust', /\b(lunge|thrust|point|pike|pikes|needle|needlework|jab|shank|shiv|stab|kidney|spear|line|gap|dagger|knife|quiet|pole|stop-hit)\b/i],
    ['flurry', /\b(flurry|twin|whirl|litany|paper cuts|left|right|second|third|again|knives)\b/i], ['cold', /\b(cold|chill|grave|frozen|frost|winter|under)\b/i],
    ['light', /\b(sermon|rebuke|requiem|hymn|smite|blessing|saint|holy|penance|scourge)\b/i], ['coin', /\b(purse|snatch|lift|rifle|tribute|toll|lien|interest|collected|foreclose|alms|bowl|coin|deliver)\b/i]];
  const BY_SCHOOL = { heavy: 'heavy', quick: 'flurry', curse: 'hex', faith: 'light', blood: 'gore', bleed: 'gore', loft: 'thrust', fear: 'dread', company: 'charge', foul: 'thrust', rite: 'claw' };
  function styleOf(D) { if (!D) return 'cut'; const id = String(D.id || '').replace(/^s_|_/g, ''); if (BY_ID[id]) return BY_ID[id]; if (D.ranged) return 'shot'; const n = String(D.name || ''); for (const [s, re] of BY_NAME) if (re.test(n)) return s;
    if ((D.fx || []).some(f => f[0] === 'hex')) return 'hex'; if ((D.fx || []).some(f => f[0] === 'bleed')) return 'gore'; return BY_SCHOOL[D.school] || 'cut'; }

  function make(o) { const doc = o.doc, layer = o.layer, live = new Set(); let turn = 0;
    // ---- the shapes. x, y: 0 to 1 across the picture. Lengths in hundredths of its width.
    function stage(who) { const b = o.box(who); if (!b || !b.w) return null; const d = doc.createElement('div'), m = doc.createElement('div'), n = doc.createElement('div'); d.className = 'stk'; d.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`; m.className = 'stk-m'; if (who === 'me') m.style.transform = 'scaleX(-1)'; n.className = 'stk-m'; d.append(m, n); layer.insertBefore(d, layer.firstChild);
      const A = { d, m, n, W: b.w, H: b.h, u: b.w / 100, left: 0, k: turn++ };
      // one shape: its still look (css), what moves (frames), when (ms from the start) and for how long
      A.put = (css, frames, at, ms, into, html) => { const e = doc.createElement('i'); e.style.cssText = css; if (html) e.innerHTML = html; (into || m).appendChild(e); if (!e.animate) { e.remove(); return e; } A.left++;
        if (frames[0] && !frames[0].easing) frames[0] = Object.assign({ easing: 'cubic-bezier(.15, .75, .3, 1)' }, frames[0]);
        const a = e.animate(frames, { duration: ms, delay: at || 0, fill: 'both' }); a.onfinish = a.oncancel = () => { e.remove(); if (!--A.left) { d.remove(); live.delete(A); } }; return e; };
      // a blade's path: from x, y at an angle, drawn quickly and then thinning out; a dark edge under it keeps it readable on a bright picture
      A.cut = (x, y, ang, len, th, col, at, ms) => { const w = len * A.u, line = (t, bg, op) => A.put(`left:${x * A.W}px;top:${y * A.H - t / 2}px;width:${w}px;height:${t}px;transform-origin:0 50%;background:${bg};clip-path:polygon(0 50%, 64% 0, 100% 50%, 64% 100%)`,
        [{ transform: `rotate(${ang}deg) scaleX(.04)`, opacity: op }, { transform: `rotate(${ang}deg) scaleX(1)`, opacity: op, offset: .32 }, { transform: `rotate(${ang}deg) scaleX(1) scaleY(.75)`, opacity: op, offset: .55 }, { transform: `rotate(${ang}deg) scaleX(1.02) scaleY(.05)`, opacity: 0 }], at, ms || 330);
        line(th * A.u * 2.3, DARK, .85); line(th * A.u * 1.25, `linear-gradient(90deg, ${col} 0%, ${col} 40%, #fff6ea 80%, #fff6ea)`, 1); };
      // chips that fly from a point: count, colour, how far, the angle they go around and how wide they spread
      A.chips = (x, y, n, col, far, ang, wide, at, ms, size) => { for (let i = 0; i < n; i++) { const t = (ang + ((i + .5) / n - .5) * wide + ((i * 37 + A.k * 13) % 17 - 8)) * Math.PI / 180, r = far * A.u * (.55 + ((i * 53 + A.k * 7) % 45) / 100), s = (size || 4) * A.u * (.6 + ((i * 29) % 7) / 10);
        A.put(`left:${x * A.W - s / 2}px;top:${y * A.H - s / 2}px;width:${s}px;height:${s}px;background:${col};clip-path:polygon(50% 0, 100% 62%, 34% 100%, 0 38%)`, [{ transform: 'translate(0, 0) scale(.4)', opacity: 1 }, { opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(t) * r}px, ${Math.sin(t) * r}px) rotate(${140 + i * 60}deg) scale(1)`, opacity: 0 }], at, ms || 380); } };
      // where something heavy lands: splinters of light around the point, long and thin and of uneven length
      A.star = (x, y, r, col, at, ms, pts) => { const n = (pts || 9) + 4; for (let i = 0; i < n; i++) { const deg = i / n * 360 + (i * 41 + A.k * 23) % 19, len = r * A.u * (.62 + ((i * 59 + A.k * 31) % 68) / 100), th = Math.max(3, r * A.u * (.05 + ((i * 17 + A.k) % 5) / 90)), css = (t, bg) => `left:${x * A.W}px;top:${y * A.H - t / 2}px;width:${len}px;height:${t}px;transform-origin:0 50%;background:${bg};clip-path:polygon(0 50%, 22% 0, 100% 50%, 22% 100%)`;
          const f = op => [{ transform: `rotate(${deg}deg) translateX(0) scaleX(.1)`, opacity: op }, { transform: `rotate(${deg}deg) translateX(${len * .1}px) scaleX(1)`, opacity: op, offset: .35 }, { transform: `rotate(${deg}deg) translateX(${len * .5}px) scale(.7, .1)`, opacity: 0 }];
          if (i % 2) A.put(css(th * 2, DARK), f(.7), at, ms || 320); A.put(css(th, `linear-gradient(90deg, #fff6ea, ${col} 55%, ${col})`), f(1), at, ms || 320); }
        const g = r * A.u * 1.3; A.put(`left:${x * A.W - g / 2}px;top:${y * A.H - g / 2}px;width:${g}px;height:${g}px;background:radial-gradient(circle, #fff6ea 0 8%, ${col} 24%, transparent 68%)`, [{ transform: 'scale(.3)', opacity: .95 }, { transform: 'scale(1)', opacity: .8, offset: .3 }, { transform: 'scale(1.15)', opacity: 0 }], at, ms || 320); };
      A.ring = (x, y, r, col, at, ms, w) => { const s = r * A.u * 2; A.put(`left:${x * A.W - s / 2}px;top:${y * A.H - s / 2}px;width:${s}px;height:${s}px;border-radius:50%;box-sizing:border-box;border:${w || 3}px solid ${col};box-shadow:0 0 0 2px ${DARK}, inset 0 0 0 2px ${DARK}`, [{ transform: 'scale(.3)', opacity: .95 }, { transform: 'scale(1)', opacity: 0 }], at, ms || 380); };
      // a colour laid over the whole picture, gone again; `css` is its background
      A.veil = (bg, op, at, ms) => A.put(`inset:0;background:${bg}`, [{ opacity: 0 }, { opacity: op, offset: .25 }, { opacity: 0 }], at, ms || 400);
      // a line of light just inside the frame
      A.frame = (col, at, ms) => A.put(`inset:3%;box-shadow:inset 0 0 0 2px ${col}, inset 0 0 ${Math.round(A.u * 9)}px ${col}`, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], at, ms || 520);
      A.rays = (x, y, col, at, ms) => { const s = A.W * 1.5; A.put(`left:${x * A.W - s / 2}px;top:${y * A.H - s / 2}px;width:${s}px;height:${s}px;border-radius:50%;background:repeating-conic-gradient(${col} 0 5deg, transparent 5deg 24deg);-webkit-mask-image:radial-gradient(circle, transparent 12%, #000 20%, transparent 68%);mask-image:radial-gradient(circle, transparent 12%, #000 20%, transparent 68%)`, [{ transform: 'rotate(0) scale(.4)', opacity: 0 }, { transform: 'rotate(8deg) scale(.9)', opacity: .7, offset: .3 }, { transform: 'rotate(18deg) scale(1.08)', opacity: 0 }], at, ms || 640); };
      // small signs that rise (or fall) through the picture
      A.motes = (n, col, up, at, ms, shape) => { for (let i = 0; i < n; i++) { const s = (3 + (i * 7 + A.k) % 4) * A.u, x = .12 + ((i * 61 + A.k * 17) % 78) / 100, y = up ? .72 + ((i * 29) % 22) / 100 : .1 + ((i * 29) % 30) / 100, g = (up ? -1 : 1) * (26 + (i * 13) % 26) * A.u; A.put(`left:${x * A.W}px;top:${y * A.H}px;width:${s}px;height:${s}px;background:${col};clip-path:${shape || 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)'}`, [{ transform: 'translateY(0) scale(.3)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `translateY(${g}px) scale(1)`, opacity: 0 }], (at || 0) + i * 24, ms || 460); } };
      // a sign of the game (an icon), upright on both sides
      A.sign = (name, col, r, x, y, at, ms) => { if (!o.icon) return; const s = r * A.u * 2; A.put(`left:${x * A.W - s / 2}px;top:${y * A.H - s / 2}px;width:${s}px;height:${s}px;display:grid;place-items:center;font-size:${s}px;line-height:1;color:${col}`, [{ transform: 'scale(1.5)', opacity: 0 }, { transform: 'scale(1)', opacity: .95, offset: .3 }, { transform: 'scale(1)', opacity: .9, offset: .6 }, { transform: 'scale(.94)', opacity: 0 }], at, ms || 520, n, o.icon(name)); };
      return A; }

    // ---- the strokes
    const alt = A => (A.k % 2 ? 1 : -1);   // blows in a row do not all come from the same side
    const STYLES = {
      cut: A => { if (alt(A) > 0) A.cut(.02, .2, 32, 116, 5, RED); else A.cut(.02, .66, -30, 114, 5, RED); A.chips(.62, .46, 5, RED, 34, 20, 120, 110); },
      flurry: A => { const s = alt(A); A.cut(.08, .3, 14 * s, 96, 3, RED); A.cut(.1, .52, -22 * s, 98, 3, RED, 70); A.chips(.66, .44, 4, RED, 28, 0, 130, 120, 320, 3); },
      heavy: A => { A.cut(.2, .02, 62, 150, 9, RED, 0, 400); A.star(.56, .5, 17, EMBER, 100, 300); A.chips(.56, .52, 8, RED, 46, 40, 220, 110, 420, 5); },
      crush: A => { A.star(.5, .42, 34, GOLD, 0, 340, 8); A.ring(.5, .42, 46, '#fff0d2', 40, 380, 4); A.chips(.5, .44, 7, ASH, 50, 60, 260, 50, 420, 5); },
      thrust: A => { A.cut(-.16, .47, -4, 88, 5, PALE, 0, 300); A.star(.66, .43, 13, RED, 90, 260, 7); A.chips(.68, .43, 4, RED, 34, 0, 60, 100, 340); },
      shot: A => { const y = .4 + (A.k % 3) * .05; A.cut(-.5, y - .03, 2, 112, 3, PALE, 0, 230); shaft(A, .6, y); A.ring(.62, y, 18, RED, 70, 300); A.chips(.62, y, 4, RED, 28, 180, 110, 80, 320, 3); },
      charge: A => { [.26, .42, .58, .72].forEach((y, i) => A.cut(-.3 + (i % 2) * .08, y, 0, 118, 4, ASH, i * 18, 320)); A.star(.6, .5, 30, GOLD, 80, 320, 9); A.chips(.6, .54, 7, ASH, 54, 0, 150, 90, 420, 5); },
      claw: A => { [0, 1, 2].forEach(i => A.cut(.16 + i * .19, .16 + i * .02, 66, 92, 5, BLOOD, i * 26, 380)); A.chips(.58, .56, 5, BLOOD, 34, 80, 120, 130, 380, 3); },
      bite: A => { jaw(A, true); jaw(A, false); A.chips(.5, .48, 6, BLOOD, 40, 90, 300, 130, 380); },
      gore: A => { if (alt(A) > 0) A.cut(.04, .24, 26, 112, 5, BLOOD); else A.cut(.04, .62, -26, 112, 5, BLOOD); A.motes(8, BLOOD, false, 90, 420, 'polygon(50% 0, 82% 62%, 62% 100%, 38% 100%, 18% 62%)'); },
      fire: A => { A.veil('linear-gradient(0deg, rgba(255, 120, 40, .8), rgba(255, 120, 40, 0) 70%)', .8, 0, 460); for (let i = 0; i < 7; i++) flame(A, .06 + i * .14, 38 + (i * 23 + A.k * 9) % 34, i * 22, i % 2 ? EMBER : '#ffcf6a'); A.motes(6, '#ffcf6a', true, 80, 440); },
      storm: A => { A.veil('rgba(214, 226, 255, .9)', .55, 0, 260); bolt(A, .5, 0); A.star(.52, .74, 20, STEEL, 60, 300, 9); },
      stone: A => { A.put(`left:${A.W * .28}px;top:${A.H * .2}px;width:${A.W * .46}px;height:${A.W * .42}px;background:linear-gradient(160deg, #8d8a84, #46443f);clip-path:polygon(18% 6%, 62% 0, 96% 30%, 100% 74%, 66% 100%, 20% 94%, 0 52%)`, [{ transform: `translateY(${-A.H * .5}px) rotate(-14deg)`, opacity: 0 }, { transform: 'translateY(0) rotate(6deg)', opacity: 1, offset: .32 }, { transform: 'translateY(0) rotate(6deg)', opacity: 1, offset: .5 }, { transform: `translateY(${A.H * .05}px) rotate(9deg)`, opacity: 0 }], 0, 420); A.ring(.5, .5, 44, ASH, 130, 340, 4); A.chips(.5, .5, 9, ASH, 58, 60, 300, 130, 420, 5); },
      cold: A => { A.veil('linear-gradient(0deg, rgba(150, 206, 220, .75), rgba(150, 206, 220, 0) 80%)', .75, 0, 480); A.cut(.08, .56, -20, 104, 3, PALE); A.chips(.5, .5, 9, PALE, 48, 0, 340, 60, 460, 4); },
      light: A => { A.put(`left:${A.W * .32}px;top:0;width:${A.W * .36}px;height:100%;transform-origin:50% 0;background:linear-gradient(90deg, rgba(255, 236, 190, 0), rgba(255, 236, 190, .85) 50%, rgba(255, 236, 190, 0))`, [{ transform: 'scale(.2, .1)', opacity: 1 }, { transform: 'scale(1, 1)', opacity: 1, offset: .3 }, { transform: 'scale(1.3, 1)', opacity: 0 }], 0, 420); A.ring(.5, .52, 36, GOLD, 90, 380); A.motes(5, GOLD, true, 80, 420); },
      hex: A => { A.ring(.5, .44, 44, VIOLET, 0, 420, 3); A.sign('hex', VIOLET, 24, .5, .44, 0, 460); A.chips(.5, .44, 6, VIOLET, 40, 0, 340, 60, 440, 3); },
      dread: A => { A.veil('radial-gradient(ellipse at 50% 42%, rgba(6, 5, 10, 0) 18%, rgba(6, 5, 10, .96) 78%)', 1, 0, 520); A.cut(.06, .28, 24, 108, 4, RED, 60); },
      coin: A => { A.cut(.04, .6, -24, 104, 3, RED); A.motes(6, GOLD, false, 60, 420, 'circle(46%)'); },
      // what is not a blow
      guard: A => { plate(A, -1); plate(A, 1); A.frame(STEEL, 90, 380); },
      shatter: A => { A.star(.5, .5, 26, STEEL, 0, 280, 8); A.chips(.5, .5, 10, STEEL, 62, 0, 350, 30, 460, 7); },
      parried: A => { A.star(.42, .46, 15, STEEL, 40, 260, 7); A.chips(.42, .46, 8, STEEL, 44, 180, 170, 50, 380, 4); },
      heal: A => { A.veil('linear-gradient(0deg, rgba(110, 190, 124, .6), rgba(110, 190, 124, 0) 75%)', .8, 0, 520); A.motes(9, GREEN, true, 0, 480); },
      bleed: A => { A.motes(9, BLOOD, false, 0, 460, 'polygon(50% 0, 82% 62%, 62% 100%, 38% 100%, 18% 62%)'); A.veil('linear-gradient(180deg, rgba(150, 26, 22, .55), rgba(150, 26, 22, 0) 60%)', .8, 0, 460); },
      curse: A => { A.ring(.5, .42, 40, VIOLET, 0, 460, 3); A.ring(.5, .42, 28, VIOLET, 70, 420, 2); A.sign('hex', VIOLET, 20, .5, .42, 0, 520); },
      fear: A => { A.veil('radial-gradient(ellipse at 50% 42%, rgba(6, 5, 10, 0) 18%, rgba(6, 5, 10, .95) 76%)', 1, 0, 560); A.sign('fear', GOLD, 17, .5, .42, 30, 520); },
      weaken: A => { [.3, .46, .62].forEach((y, i) => chevron(A, y, false, ASH, i * 40)); },
      stronger: A => { [.66, .5, .34].forEach((y, i) => chevron(A, y, true, EMBER, i * 40)); },
      doom: A => { A.veil('radial-gradient(ellipse at 50% 42%, rgba(6, 5, 10, 0) 18%, rgba(6, 5, 10, .95) 76%)', 1, 0, 600); A.sign('skull', RED, 20, .5, .42, 0, 580); } };
    function shaft(A, x, y) { const w = A.W * .46; A.put(`left:${x * A.W - w}px;top:${y * A.H - 3}px;width:${w}px;height:6px;background:linear-gradient(90deg, #d9cfb8 0 14%, #6b5a3e 14% 90%, #dfe6ee 90%);box-shadow:0 0 0 1.5px ${DARK};transform-origin:100% 50%`, [{ transform: `translateX(${-A.W * .7}px)`, opacity: 1 }, { transform: 'translateX(0) rotate(0)', opacity: 1, offset: .2 }, { transform: 'rotate(2.4deg)', opacity: 1, offset: .32 }, { transform: 'rotate(-1.4deg)', opacity: 1, offset: .44 }, { transform: 'rotate(0)', opacity: 1, offset: .75 }, { transform: 'rotate(0)', opacity: 0 }], 0, 480); }
    function jaw(A, top) { const n = 6, P = [top ? '0 0' : '0 100%']; for (let i = 0; i < n; i++) { const a = i / n * 100, b = (i + .5) / n * 100; P.push(top ? `${a}% 52%` : `${a}% 48%`, top ? `${b}% 100%` : `${b}% 0`); } P.push(top ? '100% 52%' : '100% 48%', top ? '100% 0' : '100% 100%');
      A.put(`left:${A.W * .1}px;width:${A.W * .8}px;top:${A.H * (top ? .24 : .48)}px;height:${A.H * .24}px;background:${top ? 'linear-gradient(0deg, #f3e7d2, #7c2b26 60%, transparent)' : 'linear-gradient(180deg, #f3e7d2, #7c2b26 60%, transparent)'};clip-path:polygon(${P.join(',')})`, [{ transform: `translateY(${(top ? -1 : 1) * A.H * .2}px)`, opacity: 0 }, { transform: `translateY(${(top ? 1 : -1) * A.H * .03}px)`, opacity: 1, offset: .3 }, { transform: 'none', opacity: 1, offset: .5 }, { transform: `translateY(${(top ? -1 : 1) * A.H * .05}px)`, opacity: 0 }], 0, 380); }
    function flame(A, x, tall, at, col) { const w = 15 * A.u, h = tall * A.u; A.put(`left:${x * A.W - w / 2}px;bottom:0;width:${w}px;height:${h}px;transform-origin:50% 100%;background:linear-gradient(0deg, ${col}, #ff6a2a 60%, rgba(200, 40, 20, .8));clip-path:polygon(${at % 44 ? '58% 0, 62% 26%, 88% 48%, 96% 74%, 80% 100%, 20% 100%, 4% 72%, 22% 46%, 44% 32%' : '40% 0, 58% 30%, 78% 42%, 97% 70%, 82% 100%, 18% 100%, 3% 76%, 12% 50%, 36% 28%'})`, [{ transform: 'scale(.7, .1)', opacity: .9 }, { transform: 'scale(1, 1.1)', opacity: .95, offset: .4 }, { transform: `translateY(${-A.u * 12}px) scale(.5, .9)`, opacity: 0 }], at, 440); }
    function bolt(A, x, at) { const w = 40 * A.u, clip = 'polygon(52% 0, 74% 0, 56% 30%, 78% 30%, 44% 62%, 62% 62%, 40% 100%, 46% 68%, 26% 68%, 50% 36%, 30% 36%)'; [[1.25, DARK], [1, '#eef4ff']].forEach(([k, c]) => A.put(`left:${x * A.W - w * k / 2}px;top:0;width:${w * k}px;height:78%;transform-origin:50% 0;background:${c};clip-path:${clip}`, [{ transform: 'scaleY(.1)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 1, offset: .18 }, { opacity: .3, offset: .34 }, { opacity: 1, offset: .46 }, { transform: 'scaleY(1)', opacity: 0 }], at, 380)); }
    // two halves of steel that close before the fighter
    function plate(A, s) { A.put(`left:${s < 0 ? 0 : 50}%;top:18%;width:50%;height:64%;background:linear-gradient(${s < 0 ? 100 : 260}deg, rgba(70, 92, 128, .25), rgba(150, 182, 226, .72));box-shadow:inset 0 0 0 2px ${STEEL};clip-path:${s < 0 ? 'polygon(100% 0, 24% 10%, 24% 58%, 100% 100%)' : 'polygon(0 0, 76% 10%, 76% 58%, 0 100%)'}`, [{ transform: `translateX(${s * A.u * 34}px)`, opacity: 0 }, { transform: 'none', opacity: .9, offset: .35 }, { transform: 'none', opacity: .8, offset: .55 }, { transform: 'none', opacity: 0 }], 0, 440); }
    function chevron(A, y, up, col, at) { const w = 54 * A.u, h = 18 * A.u; A.put(`left:${A.W / 2 - w / 2}px;top:${y * A.H}px;width:${w}px;height:${h}px;background:${col};clip-path:${up ? 'polygon(50% 0, 100% 62%, 100% 100%, 50% 40%, 0 100%, 0 62%)' : 'polygon(0 0, 50% 60%, 100% 0, 100% 38%, 50% 100%, 0 38%)'}`, [{ transform: `translateY(${(up ? 1 : -1) * A.u * 12}px)`, opacity: 0 }, { transform: 'none', opacity: .85, offset: .4 }, { transform: `translateY(${(up ? -1 : 1) * A.u * 9}px)`, opacity: 0 }], at, 420); }

    const BLOWS = new Set(['cut', 'flurry', 'heavy', 'crush', 'thrust', 'shot', 'charge', 'claw', 'bite', 'gore', 'fire', 'storm', 'stone', 'cold', 'light', 'hex', 'dread', 'coin']);
    function play(style, who, q) { q = q || {}; const f = STYLES[style]; if (!f) return false; while (live.size >= 8) { const old = live.values().next().value; live.delete(old); old.d.remove(); }
      const A = stage(who); if (!A) return false; live.add(A); const c = RARE[Math.min(4, q.tier || 0)];
      if (c) { A.frame(c, 40, 560); if (q.tier >= 3) A.rays(.5, .45, c, 0, 680); if (BLOWS.has(style)) A.chips(.55, .46, q.tier >= 3 ? 9 : 5, c, 58, 0, 340, 90, 520, 4); }
      f(A); if (q.blocked && BLOWS.has(style)) STYLES.parried(A);
      if (q.tier >= 4 && BLOWS.has(style)) { A.cut(.02, .2, 32, 118, 4, c, 130, 420); A.cut(.02, .74, -32, 118, 4, c, 190, 420); A.ring(.5, .46, 58, c, 160, 520, 3); }
      if (!A.left) { A.d.remove(); live.delete(A); } return true; }
    return { play, live, styles: Object.keys(STYLES), clear: () => { live.forEach(A => A.d.remove()); live.clear(); } }; }

  root.FightFx = { make, styleOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.FightFx;
})(typeof window !== 'undefined' ? window : globalThis);
