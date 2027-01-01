// Gravitas — what the page shows of EXPANSION 6b in the Gauntlet: the Ordeals (x6b.js), the leads, the states of a land, and the work of followers (x6b-land.js). Read by ui/gauntlet-view.js, which asks for:
//   strip(T, S)   the Ordeal in the strip: its picture, its name, and what it counts; all else that is known of it by hovering. Beside it what lasts: a lead, a follower who is away, what is said about you, who comes after you
//   sign(s)       the sign of a step of ours in the strip · mark(s) its class
//   modal(M, S, api) the windows of this part: the Ordeal (the window of ui/ordeal-view.js, in the same styles), a lead, a deed
//   told(h, M)    what a rule of the Ordeal did, what somebody tells you, and what a market or a camp has to say, set into the sheet that is open anyway
//   opts(o), kept(S)  the stories of the last runs, so that a new run begins with others · wake(S, D) a trait whose words speak of the map says here what it does here
(function (root) {
'use strict';
const K = root.Kit; if (!K) return; const esc = K.esc, rich = t => K.rich(String(t || '')), R = () => root.Run, D = () => root.Run.D, X = () => root.X6B || {};
const add = (id, d, tone) => { if (!K.kinds[id]) K.kinds[id] = [d, tone]; };
add('ordeal', 'M6 2.500h1.900V4h11.600l-3 4.200 3 4.300H7.900v9H6z', 'gain'); add('hunter', { d: 'M12 20.500c-3.800 0-6.500-2.300-6.500-5.800C5.500 10 9 9 9.500 4c3 1.500 4 4 3.700 6.300 1-.5 1.600-1.400 1.800-2.500 2.200 1.800 3.500 4.300 3.500 6.900 0 3.500-2.700 5.800-6.500 5.800z', line: 1.9 }, 'foe');
add('lead', { d: 'M5 4.500h10.500l3.500 3.700v11.300H5zM8 9.500h6M8 13h8M8 16.500h5', line: 1.8 }, 'calm'); add('away', { d: 'M9.500 9.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM3 20.500c.4-4.600 2.600-7.300 6.500-7.300 1.500 0 2.800.4 3.800 1.200M14 18h7M18 15l3 3-3 3', line: 1.9 }, 'aid');
add('fame', { d: 'M4 10v4h3.500L14 19V5L7.500 10zM17 9c1.600 1.600 1.600 4.400 0 6M19.500 6.500c3 3 3 8 0 11', line: 1.8 }, 'gain');
const sign = n => K.icons[n] ? K.icon(n) : K.kind(n), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, plain = t => String(t || '').replace(/\*\*/g, ''), rows = t => String(t || '').split('\n').filter(Boolean);

// ---- a picture: the first of those named that has been painted ----
const pic = (id, w) => { for (const x of String(id || '').split('|')) if (x && K.final('event/' + x)) return `<div class="evart">${K.pix('', w, Math.round(w * 832 / 1216), 1, '', '', 'event/' + x)}</div>`; return ''; };
const painted = (M, S) => { const a = String(M.art || '').replace(/^event\//, ''); return (a && K.scene('event/' + a)) || (M.g === 'deed' ? K.scene('place/' + S.g.kind) : '') || ''; };

// ---- what the Ordeal counts, in a few words ----
function measure(m) { if (!m) return ''; const n = x => `<b class="num">${x}</b>`;
  if (m.form === 'scales') return `<span class="od-m">${K.icon('law')}<span>${esc(m.sides[0])} ${n(m.l[0].length)}<i></i>${esc(m.sides[1])} ${n(m.l[1].length)}</span></span>`;
  if (m.form === 'collection') return `<span class="od-m">${K.icon('card')}<span>${esc(m.name)} ${n(m.n)} ${m.n === 1 ? m.unit : m.unit + 's'}</span></span>`;
  return `<span class="od-m">${K.icon(m.form === 'person' ? 'body' : 'pile', m.form === 'person' ? 'k-body' : '')}<span>${esc(m.name)} ${n(m.n)}${m.max ? ` of ${n(m.max)}` : ''}</span></span>`; }
const count = m => !m ? '' : m.form === 'scales' ? `${m.l[0].length}:${m.l[1].length}` : m.max ? `${m.n}/${m.max}` : String(m.n);
const where = l => l.map(g => `<span class="od-w">${K.kind('ordeal')}<span><b>${esc(g.name)}</b>, ${esc(g.far)}</span></span>`).join('');

// ---- the strip ----
const cell = (kind, tip, n) => `<span class="gr4"${K.tip(tip)}>${sign(kind)}${n ? `<i>${n}</i>` : ''}</span>`;
function strip(T, S) { const Q = T.run; if (!Q) return ''; const l = [], o = Q.ordeal;
  if (Q.lead) l.push(cell('lead', { h: Q.lead.name, k: 'A lead', t: [Q.lead.line, `${Q.lead.text} You meet it ${Q.lead.far}.`] }));
  if (Q.away) l.push(cell('away', { h: Q.away.name, k: 'A follower who is away', t: Q.away.text }));
  if (Q.boons || Q.favour) l.push(cell('fame', { h: 'What lasts', t: (Q.boons || []).map(b => `${b.from}: ${b.text} For ${plural(b.left, 'more fight')}.`).concat(Q.favour ? plain(Q.favour).replace(/\[([^\]]+)\]/g, '$1') + '.' : []) }, (Q.boons || []).length ? Math.max(...Q.boons.map(b => b.left)) : ''));
  if (Q.hunters) l.push(cell('hunter', { h: Q.hunters.length > 1 ? 'Some are after you' : Q.hunters[0].name, k: 'After you', t: Q.hunters.map(h => `${Q.hunters.length > 1 ? h.name + ': ' : ''}${h.did ? `You did this: ${h.did}. ` : ''}This enemy comes in the next stretch, ${h.up > 1 ? h.up + ' levels' : '1 level'} higher than the others.`) }));
  if (Q.arms || Q.banner) l.push(cell('t-war', { h: 'War', t: (Q.arms ? [`You carry arms of the dead: in this stretch each of your attacks deals ${Q.arms} more damage.`] : []).concat(Q.banner ? [`You serve for their coin: in this stretch each win pays ${Q.banner} coin more, and no enemy before the lord breaks.`] : []) }, Q.arms || ''));
  const tip = o && { h: o.title, k: 'Your Ordeal', t: [o.goal].concat(o.where.map(g => `${g.name}: ${g.far}.`), (o.rules || []).length ? ['**While it lasts**'].concat(o.rules) : [], (o.facts || []).length ? ['**What you know**'].concat(o.facts) : [], o.truth ? [`**${o.truth.known ? 'You know the answer' : o.truth.ask}**`, o.truth.left.map(t => K.esc ? t : t).join(' · ')] : []).filter(Boolean) };
  return (o ? `<div class="gord"${K.tip(tip)}><span class="gopic">${pic(o.art, 84) || K.kind('ordeal')}${count(o.measure) ? `<i>${count(o.measure)}</i>` : ''}</span><div><span class="t-label">Your Ordeal</span><b>${esc(o.title)}</b></div></div>` : '') + (l.length ? `<div class="o6s${l.length > 2 ? ' many' : ''}">${l.join('')}</div>` : ''); }
const SIGNS = { place: 'ordeal', beat: 'ordeal', after: 'ordeal', hunter: 'hunter', lead: 'lead' };
const signOf = s => s.state !== 'done' && s.o6 ? s.sign6 || SIGNS[s.o6] || null : null, mark = s => s.o6 && s.state !== 'done' ? ` o6 o6-${s.o6}` : '';

// ---- the window of the Ordeal: the one of the map, and its choices are those of every sheet of this mode ----
const list = (label, l) => l && l.length ? `<div class="od-l"><div class="t-label">${label}</div>${l.map(t => `<p>${rich(t)}</p>`).join('')}</div>` : '';
const passage = p => p ? `<div class="od-pass">${String(p.text).split(/\n+/).map((t, i, l) => `<p>${esc(t)}${i === l.length - 1 && p.source && root.Sources ? root.Sources.behind(p.source, p.original) : ''}</p>`).join('')}</div>` : '';
const choices = (M, S) => { const l = M.options.map((o, i) => [o, i]).filter(([o]) => !o.quiet); return `<div class="opts side" data-n="${l.length}">${l.map(([o, i]) => { const no = o.off || R().lack(S, o); return `<button type="button" class="opt${no ? ' off' : ''}"${no ? ' aria-disabled="true"' : ` data-do="choose:${i}"`}><span class="otext"><b>${esc(o.label)}</b>${o.hint ? `<span class="hint">${K.lines(o.hint, { tips: false })}</span>` : ''}${no ? `<em>${esc(no === true ? 'You cannot choose this.' : no)}</em>` : ''}</span></button>`; }).join('')}</div>`; };
const foot = M => { const i = M.options.findIndex(o => o.quiet), one = M.options.length === 1 && !M.options[0].hint && M.options[0].fx && M.options[0].fx[0] && M.options[0].fx[0][0] === 'o6go'; return one ? `<div class="foot">${K.btn(`${esc(M.options[0].label)} <span class="key">Enter</span>`, { attrs: 'data-do="choose:0"' })}</div>` : i >= 0 ? `<div class="foot">${K.btn(esc(M.options[i].label), { quiet: true, attrs: `data-do="choose:${i}"` })}<span class="o6why">${esc(M.options[i].hint || '')}</span></div>` : ''; };
function ordeal(M, S, api) { const asks = M.options.some(o => o.fx && o.fx[0] && o.fx[0][0] === 'o6do'), cards = asks && M.options.every(o => o.card || o.quiet), veil = (cls, h) => `<div class="rv-veil od-veil${cls.includes('mid') ? ' mid' : ''}"><div class="rv-sheet ordeal od-new${cls}${h.includes('<div class="foot">') ? '' : ' nofoot'}">${h}</div></div>`, head = `<div class="t-label">${M.form === 'end' ? 'Your Ordeal is over' : esc(M.from)}${M.here ? ` · ${esc(M.here)}` : ''}</div><h2>${esc(M.title)}</h2>`, news = M.news && M.news.length ? `<div class="o6news">${api.outTiles(M.news)}</div>` : '';
  if (M.form === 'two') return veil(' two', `<div class="odn-head"><h2>${esc(M.title)}</h2><p>${rich(M.text)}</p></div><div class="odn-two">${M.options.map((o, i) => o.quiet ? '' : `<button type="button" class="odn-one" data-do="choose:${i}"><span class="odn-pic">${pic(o.art, 640) || `<span class="o6none">${K.kind("ordeal")}</span>`}</span><b>${esc(o.label)}</b><span class="odn-asks">${rows(o.hint).map(rich).join(' ')}</span></button>`).join('')}</div>${foot(M)}`);
  if (M.form === 'new') { const art = pic(M.art, 1216); return veil(art ? '' : ' bare', `<div class="odn-art">${art}</div><div class="odn-face">${head}<div class="odn-cols"><div>${passage(M.passage)}</div><div>${M.line ? `<p class="od-line">${esc(M.line)}</p>` : ''}<div class="t-label">What to do</div><p class="od-do">${rich(M.goal)}</p>${where(M.where)}${M.rules.length ? `<div class="t-label odn-while">While it lasts</div>${M.rules.map(t => `<p class="odn-rule">${rich(t)}</p>`).join('')}` : ''}</div></div>${asks ? `${M.text && M.text !== M.goal ? `<p class="odn-ask">${rich(M.text)}</p>` : ''}${choices(M, S)}` : ''}</div>${foot(M)}`); }
  const art = pic(M.art, 1000), pick = () => `<div class="pick">${M.options.map((o, j) => o.card ? `<button type="button" class="cardpick" data-do="choose:${j}">${K.card(o.card, S)}</button>` : '').join('')}</div>`;
  const says = M.form === 'end' ? list('From now on', M.facts) : asks ? `<p class="odn-ask">${rich(M.text)}</p>${M.measure ? `<p class="o6m">${measure(M.measure)}</p>` : ''}${cards ? pick() : choices(M, S)}` : `<div class="t-label odn-next">What to do</div><p class="od-do">${rich(M.goal)}</p>${where(M.where)}${M.rules.length ? `<div class="t-label odn-while">From now on</div>${M.rules.map(t => `<p class="odn-rule">${rich(t)}</p>`).join('')}` : ''}`;
  return veil(` mid${art ? '' : ' bare'}`, `<div class="odn-art">${art}</div><i class="odn-gap"></i><div class="odn-face">${head}${passage(M.passage)}${M.line ? `<p class="od-line">${esc(M.line)}</p>` : ''}${news}${says}</div>${foot(M)}`); }
// a lead and a deed are sheets of an event, with a picture
function modal(M, S, api) { if (M.g === 'ordeal') return ordeal(M, S, api); if (M.g !== 'lead' && M.g !== 'deed') return null; let h = api.was(); const p = painted(M, S); if (p && !/class="k-scene/.test(h)) h = h.replace('<div class="ehead">', () => p + '<div class="ehead">'); return h.replace('rv-sheet event', `rv-sheet event o6e o6w-${M.g}`).replace(/<div class="t-label">([^<]*)<\/div>/, (m, t) => `<div class="t-label">${M.sign ? sign(M.sign) + ' ' : ''}${t}</div>`); }

// ---- set into the sheet that is open anyway ----
const AT = { fight: ['<div class="gpays">'], ways: ['<div class="gtwo">'], start: ['<section class="gfar">', '<div class="gtwo">'], market: ['<div class="gstands">', '<div class="shopbody">'], stall: ['<div class="shopbody">'] };
function told(h, M, api) { const box = (label, body, cls) => `<div class="gterm o6t${cls ? ' ' + cls : ''}"><span class="t-label">${label}</span>${body}</div>`, l = [], p = t => `<p>${rich(t)}</p>`; if (!h || !M) return h;
  if (M.o6) { const say = M.o6.out.filter(x => x.say && !x.k), rest = M.o6.out.filter(x => !(x.say && !x.k)); l.push(box(`${K.kind('ordeal')}${esc(M.o6.title)}`, say.map(x => p(x.say)).join('') + (rest.length ? api.outTiles(rest) : ''), 'ord')); }
  if (M.lead6) l.push(box(`${K.kind('lead')}You hear of a place: ${esc(M.lead6.name)}`, p(M.lead6.say))); if (M.o6said) l.push(box(M.g === 'camp' ? 'In the night' : 'What they say about you', p(M.o6said))); if (!l.length) return h;
  const at = (AT[M.g] || ['<div class="opts']).concat('<div class="opts', '<div class="foot').find(a => h.includes(a)), i = at ? M.g === 'fight' || M.g === 'ways' ? h.indexOf(at) : h.indexOf(at) : -1; return i < 0 ? h : h.slice(0, i) + `<div class="o6ts n${l.length}">${l.join('')}</div>` + h.slice(i); }

const opts = o => Object.assign({}, o, { ordeal: { recent: root.OrdealView ? root.OrdealView.recent() : [] } });
function kept(S) { if (S && S.g && S.g.ordeal && root.OrdealView && R().ordealIds) root.OrdealView.keep(S.g.seed, R().ordealIds(S)); }
function wake(S, data) { const T = X().TRAITS || {}, t = (data || {}).traits || {}; for (const id in T) { const Q = t[id]; if (!Q) continue; if (Q.text6 == null) Object.defineProperty(Q, 'text6', { value: Q.text, enumerable: false }); const want = S && S.g ? T[id].text : Q.text6; if (Q.text !== want) Q.text = want; } }
root.X6BView = { strip, sign: signOf, mark, modal, told, opts, kept, wake, measure };
})(typeof self !== 'undefined' ? self : this);
