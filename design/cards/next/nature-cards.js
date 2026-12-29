// Gravitas — the nature school the designer asked for, as data. A design document: nothing here is wired in.
// Same shape as cards-next.js and foes-next.js: KEYWORDS, SCHOOLS, CARDS, ORIGINS, and the enemies with their cards and trophies.
//   rite   The Stone Rite   Rite, Ripe, Loose   a card that stays beside you, ripens over 2 or 3 rounds, and is loosed by you for one large effect or broken by the enemy
// The beasts of the school are Ally cards, the general kind that cards-next.js brought in with the dead of The Grave Levy.
// One new card type comes with it: 'rite'. Why this mechanic and not two others that were tried: NATURE.md.
// A card the engine can play today has `fx`. A card that needs something new has `wants`, which says what, and `proto`: the same effect in the
// words of engine-nature.js, a trial engine that check-nature.js plays the duels with. `up.proto` stands beside `up.text` in the same way.
(function (root) {
'use strict';

// ---- the words ----
const KEYWORDS = {
  rite:  { name: 'Rite', home: 'rite', re: '\\bRites?\\b', rule: 'A Rite card stays on the field beside you. When you end the round, before the enemy plays its cards, the Rite does what its card says after “Each round”. You can have [1] Rite at a time. If an attack of the enemy takes Health from you, your Rite is broken when the round ends: it leaves the field and nothing else happens.' },
  ripe:  { name: 'Ripe', home: 'rite', re: '\\bRipe\\b', rule: 'A Rite counts the rounds it has stood, and the count is shown on it. The Rite is Ripe when the count reaches the number its card names. A Ripe Rite does what its card says after “Ripe”.' },
  loose: { name: 'Loose', home: 'rite', re: '\\b[Ll]oosed?\\b', rule: 'You can loose your Rite at any time in your turn, and it costs nothing. The Rite leaves the field and does what its card says after “Loosed”. A Ripe Rite does its Ripe line instead. If you play a Rite while another Rite stands, the old one is loosed first.' },
  // not new: the general kind of cards-next.js. The beasts of this school are Allies.
  ally:  { name: 'Ally', home: 'graves', re: '\\b(Ally|Allies)\\b', rule: 'An Ally stands on the field beside you and has Health of its own. An Ally can be one of the dead, a beast, or a hired man. Damage that your Guard does not stop hits the Ally before it hits you. When you end the round, before the enemy plays its cards, the Ally does what the card says after “Each round”. You can have [1] Ally at a time, and a new one replaces the old one. An Ally with no Health left falls, and its card goes to your discard pile.' },
  // on the enemy: two words of the last proposal that the new enemies use. A Rite of the enemy is a card that Stays and is Ripe after the rounds it names: no new word
  foerite: { name: 'Rite of the enemy', home: 'enemy', re: 'Rite of the enemy', rule: 'A Rite of the enemy Stays, and counts the rounds it has stayed. When it is Ripe it does its Ripe line once and is gone. It is broken, and does nothing, if you do what the card names after “Stays until”.' },
  stays: { name: 'Stays', home: 'enemy', re: '\\bStays\\b', rule: 'A card that Stays is played again every round, beside the other cards of the enemy, until you do what the card names. Then it is gone at once, and does nothing more this round. A card that Stays for the whole fight names nothing, and never goes.' },
  falters: { name: 'Falters', home: 'enemy', re: 'Falters', rule: 'An attack that Falters [9] deals half its damage if the enemy has lost [9] or more Health this round.' } };

// ---- what fight.js lacks, by the part of a card that asks for it ----
const NEEDS = { rite: 'Rite: one card on the field beside the player that counts the rounds it has stood, with an effect at the end of each round, an effect when it is loosed, a larger one when it is Ripe, and an end without effect when a round ends in which an attack of the enemy took Health from the player. Loosing it is an action of the player that is no card',
  ally: 'Ally: a figure on the field with Health, hit after Guard and before you, and a deed at the end of each round', stays: 'Stays: an enemy card that is played again every round until the player does what it names', other: 'a small effect of its own' };
const NEW_OPS = { rite: 'rite', loose: 'rite', looseKeep: 'rite', gather: 'rite', riteDeed: 'rite', scald: 'rite', ally: 'ally', allyHit: 'ally', allyGuard: 'ally', allyHex: 'ally', allyHeal: 'ally', allyDeed: 'ally', allyFall: 'ally' };
const NEW_ASKS = { rite: 'rite', riteRipe: 'rite', loosedNow: 'rite', loosedRipe: 'rite', ally: 'ally' }, NEW_COUNTS = { gathered: 'rite', loosedN: 'rite', standing: 'rite', stayed: 'stays', lostThisRound: 'other', lostOverLevel: 'other' }, NEW_POWERS = { looseDraw: 'rite', looseGuard: 'rite', riteFast: 'rite' };
function lacks(k) { const out = new Set(); if (k.type === 'ally' || k.deed) out.add('ally'); if (k.type === 'rite' || k.each || k.loosed || k.ripe || k.standsFirst) out.add('rite'); if (k.until) out.add('stays'); if (k.falter) out.add('other');
  const ask = q => { if (Array.isArray(q)) return q.forEach(ask); if (typeof q === 'string') { const x = NEW_ASKS[q.replace(/^!/, '')]; if (x) out.add(x); } else if (q) { const x = NEW_COUNTS[Object.keys(q)[0]]; if (x) out.add(x); } };
  const go = l => { for (const e of l || []) { if (NEW_OPS[e[0]]) out.add(NEW_OPS[e[0]]); if (e[0] === 'power' && NEW_POWERS[e[1]]) out.add(NEW_POWERS[e[1]]); if (e[0] === 'turn' && e[1] === 'riteFast') out.add('rite'); if (e[0] === 'if') { ask(e[1]); go(e[2]); go(e[3]); } else for (const n of e.slice(1)) if (Array.isArray(n) && NEW_COUNTS[n[1]]) out.add(NEW_COUNTS[n[1]]); } };
  go(k.fx); go(k.deed); go(k.each); go(k.eachRipe); go(k.loosed); go(k.ripe); if (k.needs) ask(k.needs); if (k.until) ask(k.until); return [...out]; }

// ---- the builder: as in cards-next.js, with the fields of a Rite (each, loosed, ripe, ripeAt, eachRipe) and of a beast (deed, gatherMore, wardsRite) ----
const CARDS = {}, SCHOOLS = {}, ORDER = [];
const BOLD = /Once in a fight|Unplayed|\bHeld\b|\bHex\b|Weakened|Stalled|\bBleed\b|\bFear\b|\bArmour\b|\bRites?\b|\b[Ll]oosed?\b|\bRipe\b|\bAlly\b|\bAllies\b/g;
const TRAITS = { held: /(^|[.:] )Held\./, once: /Once in a fight\./ };
const traitsOf = t => Object.keys(TRAITS).filter(k => TRAITS[k].test(t)), bold = t => t.replace(BOLD, m => '**' + m + '**');
const ENGINE = ['deed', 'each', 'eachRipe', 'loosed', 'ripe', 'ripeAt', 'gatherMore', 'wardsRite', 'standsFirst', 'standsAt', 'needs', 'needsText', 'cheaper', 'unplayed', 'lit'];   // lit: the condition that lights the card on the screen
// c(where, id, name, type, tier, cost, text, effects, upgrade, more). upgrade: [text, effects, fields] or { cost }. more.f is the flavour line.
function c(where, id, name, type, tier, cost, text, fx, up, o) { o = o || {}; if (CARDS[id]) throw new Error('card id used twice: ' + id);
  const k = { id, name, type, tier, cost, school: where, text: bold(text) }; if (where === 'bound' || where === 'mythic') k.pool = where; const full = { type, fx }; for (const f of ENGINE) if (o[f] != null) k[f] = full[f] = o[f];
  const tr = traitsOf(text), need = lacks(full); if (tr.length) k.traits = tr; if (o.wants) { k.wants = o.wants; if (fx) k.proto = fx; } else if (need.length) { k.wants = need.map(n => NEEDS[n]).join('. ') + '.'; k.proto = fx; } else k.fx = fx;
  k.needsNew = o.wants ? ['other'] : need; k.keywords = Object.keys(KEYWORDS).filter(w => new RegExp(KEYWORDS[w].re).test(text + ' ' + (Array.isArray(up) ? up[0] : ''))); k.flavour = o.f || null; k.conditional = !!o.cond; for (const f of ['from', 'bound', 'note', 'second']) if (o[f] != null) k[f] = o[f];
  if (!Array.isArray(up)) k.up = up; else { const u = { text: bold(up[0]) }; const t2 = traitsOf(up[0]); if (t2.join() !== tr.join()) u.traits = t2; if (up[1]) u[k.wants ? 'proto' : 'fx'] = up[1]; Object.assign(u, up[2] || {}); k.up = u; }
  CARDS[id] = k; ORDER.push(id); }
const school = (id, o) => { SCHOOLS[id] = Object.assign({ id }, o); };

// =====================================================================================================================
// THE STONE RITE. What is kept at the standing stones: weather that is asked for, beasts that are asked, and the day it is all let go.
// =====================================================================================================================
school('rite', { name: 'The Stone Rite', attr: 'presence', keyword: 'rite', also: ['loose', 'ally'], first: 'rite',
  line: 'Rite cards that stay beside you until they are Ripe, beasts that come as Allies, and a few large attacks that deal double while a Rite is Ripe.',
  plays: 'A Rite stays on the field and does one small thing each round. Loose it and it does one larger thing. After 2 or 3 rounds it is Ripe, and then the larger thing is about three times as large. You can loose it at any time, at no cost. If an attack of the enemy takes Health from you, the Rite is broken and gives nothing. So you ask each round whether you can stop everything the enemy shows and keep the Rite, or must loose it now for less. A few attacks deal double while your Rite is Ripe, so a Ripe Rite is worth holding, and worth losing. Beasts are Allies: they take what your Guard does not stop, and that keeps a Rite standing. Presence raises the Health of your beasts.',
  beats: 'Weak against: enemies that show two attacks in a round, or one too large to stop, because any Health an attack takes breaks the Rite. Attacks that ignore Guard. Short fights, in which no Rite gets Ripe. A first hand with no Rite card.',
  with: [['counter', 'The Wall loses no Health in the rounds that matter, and a Rite that is never broken gets Ripe.'], ['curse', 'Hex and a Rite both want rounds. Each buys them for the other.'], ['graves', 'Both schools have Allies. One beast or dead man in front of you keeps the Rite standing.']],
  against: ['quick', 'A Thousand Cuts ends fights before a Rite is Ripe, and has no Effort left over to guard one.'],
  change: 'New. A third thing that lasts on the field, after Ground and Ally. It is on your side only, it ripens, and the enemy can break it by hurting you.',
  carries: { re: 'Rite|Loose|Ripe|Ally' } });

// ---- common ----
c('rite', 'nr_sky', 'Black Sky', 'rite', 0, 1, 'Rite. Each round: deal [2]. Loosed: deal [5]. Ripe after [2] rounds: deal [16] instead.', [['rite']],
  ['Rite. Each round: deal [3]. Loosed: deal [6]. Ripe after [2] rounds: deal [20] instead.', [['rite']], { each: [['allyHit', 3]], loosed: [['allyHit', 6]], ripe: [['allyHit', 20]] }],
  { each: [['allyHit', 2]], loosed: [['allyHit', 5]], ripe: [['allyHit', 16]], ripeAt: 2, f: 'It came up against the wind. It usually does now.' });
c('rite', 'nr_thorn', 'Blackthorn Ring', 'rite', 0, 1, 'Rite. Each round: gain [3] Guard. Loosed: gain [6] Guard. Ripe after [2] rounds: gain [16] Guard instead.', [['rite']],
  ['Rite. Each round: gain [3] Guard. Loosed: gain [6] Guard. Ripe after [2] rounds: gain [16] Guard instead, and your Guard is not removed when the next round begins.', [['rite']], { ripe: [['allyGuard', 16], ['keep']] }],
  { each: [['allyGuard', 3]], loosed: [['allyGuard', 6]], ripe: [['allyGuard', 16]], ripeAt: 2, f: 'Planted before the Church counted years. Nobody prunes it.' });
c('rite', 'nr_boar', 'Boar Out of the Bracken', 'ally', 0, 1, 'Ally with {c4} Health. Each round: deal [2]. If a Rite stands, deal [4] instead.', [['ally', 4]],
  ['Ally with {c6} Health. Each round: deal [3]. If a Rite stands, deal [5] instead.', [['ally', 6]], { deed: [['if', 'rite', [['allyHit', 5]], [['allyHit', 3]]]] }],
  { deed: [['if', 'rite', [['allyHit', 4]], [['allyHit', 2]]]], cond: true, f: 'Nobody called it. Somebody asked.' });
c('rite', 'nr_brock', 'The Brock', 'ally', 0, 1, 'Ally with {c5} Health. Each round: gain [2] Guard. If a Rite stands, gain [4] Guard instead.', [['ally', 5]],
  ['Ally with {c7} Health. Each round: gain [3] Guard. If a Rite stands, gain [5] Guard instead.', [['ally', 7]], { deed: [['if', 'rite', [['allyGuard', 5]], [['allyGuard', 3]]]] }],
  { deed: [['if', 'rite', [['allyGuard', 4]], [['allyGuard', 2]]]], cond: true, f: 'Brockmere is named for them. They were here first.' });
c('rite', 'nr_hide', 'Hide and Bark', 'guard', 0, 1, 'Gain {g6} Guard. If a Rite stands, gain {g10} Guard instead.', [['if', 'rite', [['guard', 10]], [['guard', 6]]]],
  ['Gain {g6} Guard. If a Rite stands, gain {g10} Guard instead, and the Rite counts [1] more round.', [['if', 'rite', [['guard', 10], ['gather', 1]], [['guard', 6]]]]], { cond: true, lit: 'rite' });
c('rite', 'nr_blood', 'Blood on the Stone', 'trick', 0, 0, 'Can only be played if a Rite stands. Lose [1] Health. The Rite counts [1] more round. Draw [1] card.', [['pay', 1], ['gather', 1], ['draw', 1]],
  ['Can only be played if a Rite stands. The Rite counts [1] more round. Draw [1] card.', [['gather', 1], ['draw', 1]]], { needs: 'rite', needsText: 'No Rite stands.', f: 'The stone is not thirsty. It is used to it.' });
c('rite', 'nr_horn', 'Horn and Hoof', 'attack', 0, 1, 'Deal {a7}. Deal [3] more if a Rite stands. Deal [3] more if an Ally stands beside you.', [['hit', [7, 'standing', 3]]],
  ['Deal {a8}. Deal [4] more if a Rite stands. Deal [4] more if an Ally stands beside you.', [['hit', [8, 'standing', 4]]]], { cond: true, lit: 'rite', f: 'Edmer’s deer no longer run from the horn.' });
c('rite', 'nr_break', 'Let It Break', 'attack', 0, 1, 'Deal {a8}. If you have loosed a Rite this round, deal {a8} again.', [['hit', 8], ['if', 'loosedNow', [['hit', 8]]]],
  ['Deal {a8}. If you have loosed a Rite this round, deal {a8} again and draw [1] card.', [['hit', 8], ['if', 'loosedNow', [['hit', 8], ['draw', 1]]]]], { cond: true, lit: 'loosedNow' });

// ---- uncommon ----
c('rite', 'nr_beck', 'The Beck Rises', 'rite', 1, 1, 'Rite. Loosed: deal [6]. Ripe after [3] rounds: deal [30] instead.', [['rite']],
  ['Rite. Loosed: deal [6]. Ripe after [2] rounds: deal [30] instead.', [['rite']], { ripeAt: 2 }],
  { loosed: [['allyHit', 6]], ripe: [['allyHit', 30]], ripeAt: 3, f: 'At Wendness they sleep upstairs.' });
c('rite', 'nr_whin', 'Fire in the Whin', 'rite', 1, 1, 'Rite. Each round: the enemy loses [2] Health. Loosed: the enemy loses [4] Health. Ripe after [2] rounds: the enemy loses [12] Health instead. Guard does not stop any of it.', [['rite']],
  ['Rite. Each round: the enemy loses [3] Health. Loosed: the enemy loses [4] Health. Ripe after [2] rounds: the enemy loses [15] Health instead. Guard does not stop any of it.', [['rite']], { each: [['scald', 3]], ripe: [['scald', 15]] }],
  { each: [['scald', 2]], loosed: [['scald', 4]], ripe: [['scald', 12]], ripeAt: 2, f: 'Whin Down burns every dry year. This year somebody helped.' });
c('rite', 'nr_frost', 'Hoar Frost', 'rite', 1, 1, 'Rite. Each round: the enemy deals [3] less damage this round. Loosed: the enemy is Weakened this round. Ripe after [2] rounds: the enemy is Weakened this round and the next [2] rounds instead.', [['rite']],
  ['Gain {g4} Guard. Rite. Each round: the enemy deals [3] less damage this round. Loosed: the enemy is Weakened this round. Ripe after [2] rounds: the enemy is Weakened this round and the next [2] rounds instead.', [['guard', 4], ['rite']]],
  { each: [['cut', 3]], loosed: [['weak', 1]], ripe: [['weak', 3]], ripeAt: 2, f: 'White on the hedge at noon. The sun did not move it.' });
c('rite', 'nr_ravens', 'Ravens on the Stones', 'ally', 1, 1, 'Ally with {c3} Health. While it stands, your Rite counts [2] rounds at the end of each round, not [1]. Each round: deal [2].', [['ally', 3]],
  ['Ally with {c5} Health. While it stands, your Rite counts [2] rounds at the end of each round, not [1]. Each round: deal [3].', [['ally', 5]], { deed: [['allyHit', 3]] }],
  { deed: [['allyHit', 2]], gatherMore: 1, f: 'They count the stones too. Their number is higher.' });
c('rite', 'nr_thunder', 'Thunder Comes After', 'attack', 1, 1, 'Deal {a8}. If your Rite is Ripe, deal {a22} instead.', [['if', 'riteRipe', [['hit', 22]], [['hit', 8]]]],
  ['Deal {a10}. If your Rite is Ripe, deal {a27} instead.', [['if', 'riteRipe', [['hit', 27]], [['hit', 10]]]]], { cond: true, lit: 'riteRipe', f: 'Count from the flash. At the Slate Circle, do not bother.' });
c('rite', 'nr_inside', 'Stand Inside', 'guard', 1, 1, 'Gain {g8} Guard. Your Rite cannot be broken this round.', [['guard', 8], ['turn', 'riteFast']],
  ['Gain {g8} Guard. Your Rite cannot be broken this round. If a Rite stands, draw [1] card.', [['guard', 8], ['turn', 'riteFast'], ['if', 'rite', [['draw', 1]]]]], { f: 'Count the stones from inside. It comes out one more.' });

// ---- rare ----
c('rite', 'nr_hill', 'The Hill Comes Down', 'attack', 2, 2, 'Deal {a18}. If your Rite is Ripe, deal {a40} instead.', [['if', 'riteRipe', [['hit', 40]], [['hit', 18]]]],
  ['Held. Deal {a18}. If your Rite is Ripe, deal {a40} instead.', [['if', 'riteRipe', [['hit', 40]], [['hit', 18]]]]], { cond: true, lit: 'riteRipe', f: 'It took the road, the wall, and the man reading the boundary.' });
c('rite', 'nr_hind', 'The White Hind', 'ally', 2, 2, 'Ally with {c6} Health. While it stands, your Rite cannot be broken. Each round: heal [1] Health.', [['ally', 6]], { cost: 1 },
  { deed: [['heal', 1]], wardsRite: true, f: 'Three verderers have sworn to her. None has loosed at her.' });
c('rite', 'nr_root', 'Root and Stone', 'rite', 2, 1, 'Rite. Each round: gain [4] Guard. Loosed: gain [6] Guard. Ripe after [3] rounds: gain [6] Guard, and the enemy is Stalled this round.', [['rite']],
  ['Rite. Each round: gain [4] Guard. Loosed: gain [6] Guard. Ripe after [2] rounds: gain [6] Guard, and the enemy is Stalled this round.', [['rite']], { ripeAt: 2 }],
  { each: [['allyGuard', 4]], loosed: [['allyGuard', 6]], ripe: [['allyGuard', 6], ['stall']], ripeAt: 3, f: 'The plough stops there. So did the ox.' });
c('rite', 'nr_wasted', 'Nothing Is Wasted', 'trick', 2, 1, 'Once in a fight. For the rest of the fight, each time a Rite of yours is loosed, draw [1] card and gain [5] Guard.', [['power', 'looseDraw', 1], ['power', 'looseGuard', 5]], { cost: 0 },
  { f: 'Leaf to mould, mould to root. Men are slower.' });

// ---- legendary ----
c('rite', 'nr_circle', 'The Slate Circle', 'trick', 3, 1, 'Can only be played if a Rite stands. Your Rite does what its card says after “Loosed”, or after “Ripe” if it is Ripe. It is not loosed: it stays on the field as it is.', [['looseKeep']], { cost: 0 },
  { needs: 'rite', needsText: 'No Rite stands.', f: 'Sorrowric taxes it as a quarry. Nobody has quarried it.' });

// ---- mythic ----
c('mythic', 'nm_crown', 'The Year King’s Crown', 'trick', 4, null, 'Cannot be played. When each fight begins, a Black Sky stands as your Rite. Each fight you win takes [1] from your maximum Health for the rest of the run.', [],
  ['Cannot be played. When each fight begins, a Black Sky stands as your Rite, and it is Ripe. Each fight you win takes [1] from your maximum Health for the rest of the run.', null, { standsAt: 2 }],
  { standsFirst: 'nr_sky', wants: 'A Rite on the field at the start of every fight that is no card of the deck, and a loss of maximum Health that the run counts after each fight won.', from: 'A deed: in the Wych Hursts, kill the Year King before his year is out, which is before the end of round [8], and put on what he wore.', second: 'Upgraded by a second deed: wear it to the Slate Circle and stand a night inside.', f: 'Antler and green holly. It fits whoever is next.' });

// ---- the Bound card of the starting character ----
c('bound', 'tr_flint', 'The Flint Knife', 'attack', 1, 1, 'Deal {a6}. If you have loosed a Rite this round, gain {g5} Guard.', [['hit', 6], ['if', 'loosedNow', [['guard', 5]]]],
  ['Deal {a8}. If you have loosed a Rite this round, gain {g7} Guard.', [['hit', 8], ['if', 'loosedNow', [['guard', 7]]]]], { cond: true, lit: 'loosedNow', bound: { gear: 'Flint Knife' }, f: 'Older than iron. The Church will not touch it to bless it.' });

const ORIGINS = {
  stonekeeper: { name: 'The Stone-Keeper', fig: 'herbwife', line: 'The Slate Circle has had a keeper longer than Sorrowric has had a king.', from: 'Hildcote in the Dry Stones, Sorrowric', body: 22, coin: 5, attr: { might: 1, finesse: 2, wits: 1, will: 2, presence: 4 }, schools: ['rite', 'curse'], own: 'tr_flint', gear: 'Flint Knife',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'nr_sky', 'nr_boar', 'tr_flint'],
    bad: 'Weak against: enemies that attack twice in a round, because 3 guard cards seldom stop both, and any Health an attack takes breaks the Rite. Short fights, in which the Rite does not get Ripe. Enemies with Armour, which takes all of the 2 damage that Black Sky or the boar deals each round. Might 1, so the attacks of this character deal only their printed damage.' } };

// =====================================================================================================================
// THE ENEMIES. Four that belong to the theme: a beast, something of the land itself, a keeper of the old rites, and the king the rite makes.
// Same shape as foes-next.js. They use words the game and the last proposal already have (Wind-up and Spoil, Falters, Stays, an Ally of the enemy),
// and one thing of this school from the other side: a Rite of the enemy, which is a card that Stays, counts its rounds and is Ripe after 2.
// =====================================================================================================================
const cards = {}, FBOLD = /Falters|\bStays\b|\bAlly\b|\bRites?\b|\bRipe\b|[Ll]oosed?\b|Once in a fight|\bHeld\b|\bArmour\b|\bHex\b|Wind-up|\bSpoil\b|Weakened|Stalled/g, fbold = t => t.replace(FBOLD, m => '**' + m + '**');
const FNEW = [['falter', 'Falters'], ['until', 'Stays until something else than lost Health'], ['deed', 'Ally'], ['each', 'Rite'], ['ripe', 'Rite']];
const flacks = k => { const s = JSON.stringify([k.fx]), out = FNEW.filter(([f]) => k[f]).map(x => x[1]); if (/"foeRipe"/.test(s)) out.push('a Rite of the enemy: a card that Stays, counts its rounds, and is gone when it has done its Ripe line'); if (/"rite"|"riteRipe"|"loosedNow"/.test(s)) out.push('Rite'); return [...new Set(out)]; };
const put = k => { const need = flacks(k); if (need.length) { k.wants = need.join(', ') + '.'; k.proto = k.fx; delete k.fx; } k.text = fbold(k.text); cards[k.id] = k; };
const e = (of, id, name, type, text, fx, o) => put(Object.assign({ id, name, type, kind: /^sn_/.test(id) ? 'signature' : 'own', school: 'enemy', enemy: true, of, text, fx }, o));
const t = (of, id, name, type, tier, cost, text, fx, up, fits, flavour, o) => { const k = Object.assign({ id, name, type, cost, tier, kind: 'trophy', school: 'trophy', of, text, fx, fits, flavour }, o), u = Array.isArray(up) ? Object.assign({ text: fbold(up[0]) }, up[2]) : up; put(k); if (Array.isArray(up) && up[1]) u[k.wants ? 'proto' : 'fx'] = up[1]; k.up = u; if (/Once in a fight/.test(k.text)) k.traits = ['once']; if (/\bHeld\*\*\./.test(k.text)) k.traits = ['held']; };

// ---- the Bull at the Stones ----
e('stonebull', 'n_paws', 'Paws the Ground', 'guard', 'The enemy gains [6] Guard. Wind-up: next round the enemy plays **The Charge**. Spoil [9].', [['guard', 6]], { wind: 'sn_charge', spoil: 9, says: [9] });
e('stonebull', 'sn_charge', 'The Charge', 'attack', 'Deals {a17}.', [['hit', 17]]);
e('stonebull', 'n_hook', 'Horn Left, Horn Right', 'attack', 'Deals {a5} twice.', [['hit', 5, { times: 2 }]]);
t('stonebull', 'tn_charge', 'Head Down', 'attack', 1, 2, 'Deal {a13}. If the enemy does not attack this round, deal {a20} instead.', [['if', 'foeIdle', [['hit', 20]], [['hit', 13]]]],
  ['Deal {a16}. If the enemy does not attack this round, deal {a24} instead.', [['if', 'foeIdle', [['hit', 24]], [['hit', 16]]]]], 'The Stone Rite and The Wall: decks that use the round in which the enemy only prepares.', 'The rope is still on one horn.');
// ---- the Wych Elm of Brackstead ----
e('wychelm', 'sn_roots', 'Roots Under the Road', 'attack', 'Stays until the enemy loses [9] or more Health in one round. Deals {a3}, and [2] more for each round this card has stayed (up to [10] more).', [['hit', [3, 'stayed', 2, 10]]], { wind: 'sn_roots', until: { lostThisRound: 9 } });
e('wychelm', 'n_limb', 'A Limb Comes Down', 'attack', 'Deals {a11}.', [['hit', 11]]);
e('wychelm', 'n_bark', 'Old Bark', 'guard', 'The enemy gains [9] Guard.', [['guard', 9]]);
t('wychelm', 'tn_roots', 'Elm Board', 'guard', 2, 1, 'Gain {g7} Guard. Your Guard is not removed when the next round begins.', [['guard', 7], ['keep']],
  ['Gain {g10} Guard. Your Guard is not removed when the next round begins.', [['guard', 10], ['keep']]], 'The Wall and The Stone Rite: Guard left over from a quiet round stops the next attack.', 'Coffin wood. It has waited for somebody before.');
// ---- Hildeth of the Bleak Sisters ----
e('hildeth', 'sn_owed', 'What the Sisters Are Owed', 'curse', 'Rite of the enemy. The enemy gains [6] Guard. Stays until the enemy loses [12] or more Health in one round. Ripe after [2] rounds: deals {a18}, and this card is gone.', [['guard', 6], ['foeRipe', 2, [['hit', 18]]]], { wind: 'sn_owed', until: { lostOverLevel: 12 }, says: [12] });
e('hildeth', 'n_sickle', 'The Sickle', 'attack', 'Deals {a9}.', [['hit', 9]]);
e('hildeth', 'n_thread', 'Red Thread', 'guard', 'The enemy gains [8] Guard. Deals {a5}.', [['guard', 8], ['hit', 5]]);
t('hildeth', 'tn_owed', 'A Place Among the Sisters', 'rite', 2, 1, 'Rite. Each round: gain [2] Guard. Loosed: nothing happens. Ripe after [2] rounds: deal [24] instead.', [['rite']],
  ['Rite. Each round: gain [3] Guard. Loosed: nothing happens. Ripe after [2] rounds: deal [30] instead.', [['rite']], { each: [['allyGuard', 3]], ripe: [['allyHit', 30]] }], 'The Stone Rite, and any deck that can go 2 rounds without losing Health to an attack.', 'They kept a place open. Hildeth was to fill it.', { each: [['allyGuard', 2]], loosed: [], ripe: [['allyHit', 24]], ripeAt: 2 });
// ---- the Year King ----
e('yearking', 'n_hart', 'The King’s Hart', 'ally', 'Ally with [8] Health. Each round: deals {a3}.', [], { deed: [['hit', 3]], says: [8] });
e('yearking', 'n_seed', 'Seed-Time', 'guard', 'The enemy gains [10] Guard. The enemy heals [3] Health.', [['guard', 10], ['heal', 3]]);
e('yearking', 'n_summer', 'High Summer', 'attack', 'Deals {a6} twice.', [['hit', 6, { times: 2 }]]);
e('yearking', 'sn_reap', 'The Reaping', 'attack', 'Falters [10]. Deals {a17}.', [['hit', 17]], { falter: 10 });
e('yearking', 'sn_dead', 'Dead of the Year', 'curse', 'Deals {a5}. Next round you draw [2] cards fewer.', [['hit', 5], ['drawNext', -2]]);
t('yearking', 'tn_reap', 'The Last Sheaf', 'attack', 3, 2, 'Deal {a16}. If the enemy is at half Health or less, deal {a28} instead.', [['if', 'foeHalf', [['hit', 28]], [['hit', 16]]]],
  ['Deal {a20}. If the enemy is at half Health or less, deal {a34} instead.', [['if', 'foeHalf', [['hit', 34]], [['hit', 20]]]]], 'The Headsman’s Trade and The Stone Rite: decks that end a fight with one card.', 'What is ripe is cut. He agreed to that once.');
t('yearking', 'tn_dead', 'Another Year', 'guard', 3, 1, 'Gain {g8} Guard. Heal [3] Health.', [['guard', 8], ['heal', 3]],
  ['Gain {g10} Guard. Heal [4] Health.', [['guard', 10], ['heal', 4]]], 'Any deck. The Red Ledger and The Stone Rite most: Health back, and a round with no Health lost.', 'It comes round again. That is all anybody promised.');

const KNOWN = 'The cards it has shown. After one fight, every card and the rule by which it chooses.';
const f = (role, o) => Object.assign({ role, stage: role === 'boss' ? 3 : role === 'gatekeeper' ? 2 : 1, natures: [], breakAt: 0, pace: 1, grow: 1, deck: [], adds: [], from: 0, knownAfter: KNOWN, origin: 'nature' }, o);
const foes = {
  stonebull: f('ordinary', { name: 'The Bull at the Stones', fig: '', line: 'Led up for midsummer and tied to the tallest stone. Nobody came to do the rest.', body: [40, 6], breakAt: 8, hand: ['n_paws', 'n_hook'], mind: [['first', 'n_paws'], ['third', 'n_paws'], 'n_hook'], plain: 'n_hook',
    habit: 'Paws the Ground is a Wind-up: the enemy gains 6 Guard, and in the next round The Charge deals 17 damage. The first round and every third round begin one. In the other rounds the enemy attacks twice for 5 damage.', twist: 'The round in which the enemy paws the ground is a round with no attack: a Rite counts it for nothing, and 9 Health taken from the enemy in that round spoils The Charge. In the round of The Charge, stop 17 damage or lose what you have built.',
    plays: '1 card each round, always by choice from the cards at hand. The enemy plays Paws the Ground in the first round and in every third round, and The Charge in the round after each. In the other rounds the enemy plays Horn Left, Horn Right. The enemy has no deck. The enemy breaks at 8 Health or less.',
    signature: 'sn_charge', trophy: 'tn_charge', signatures: [['sn_charge', 'tn_charge']], schools: { draws: ['rite', 'counter', 'heavy'], punishes: ['quick', 'blood'] }, teaches: 'A round with no attack is a round to build in, and the next one is the bill.', scaling: 'Health 40, and 6 more a level. Each attack 1 heavier a level. The Spoil number does not grow.', spoils: { slain: 'A Common card, and meat. Nobody at the stones will eat it.', broken: 'Nothing. It goes back to the tallest stone and stands there.' }, offer: { chance: .5, risk: 'None.' }, lands: ['standing stones', 'heath'], realms: ['Sorrowric', 'Yarrowmark', 'nobody'], shows: ['wind-up'], note: 'No figure of a bull exists yet.' }),
  wychelm: f('ordinary', { stage: 2, name: 'The Wych Elm of Brackstead', fig: '', line: 'It has dropped a limb on four reeves. Brackstead has stopped appointing them.', body: [44, 7], armour: 2, natures: ['fearless'], hand: ['sn_roots', 'n_bark', 'n_limb'], mind: [['first', 'sn_roots'], ['third', 'sn_roots'], ['even', 'n_limb'], 'n_bark'], plain: 'n_limb', from: 3,
    habit: 'The enemy has 2 Armour: each attack of yours deals 2 less. Roots Under the Road stays and deals 2 more each round, until the enemy loses 9 Health in one round. A Limb Comes Down deals 11 in every even round.', twist: 'Small attacks do little here. Save a round for 1 large thing, a heavy attack or a Ripe Rite, and take the 9 Health at once. Hex and anything else that goes past Guard also goes past the Armour.',
    plays: '1 card each round by choice from the cards at hand, and Roots Under the Road as well while it stays. The enemy plays Roots Under the Road in the first round, and again in every third round if it is gone. The enemy plays A Limb Comes Down in the other even rounds and Old Bark in the other odd rounds. The enemy has no deck. The enemy does not break.',
    signature: 'sn_roots', trophy: 'tn_roots', signatures: [['sn_roots', 'tn_roots']], schools: { draws: ['heavy', 'rite', 'curse'], punishes: ['quick', 'bleed'] }, teaches: 'One large effect in one round, where five small ones fail.', scaling: 'Health 44, and 7 more a level. Each attack 1 heavier a level. The Armour and the 9 do not grow.', spoils: { slain: 'A Common card and firewood. It burns badly.', broken: 'It does not break.' }, offer: { chance: .5, risk: 'None.' }, lands: ['old road', 'heath', 'fallen hall'], realms: ['Brockmere', 'nobody'], shows: ['stays'], note: 'No figure of a tree exists yet. It needs one that does not move, which is the point of it.' }),
  hildeth: f('gatekeeper', { name: 'Hildeth of the Bleak Sisters', fig: 'herbwife', line: 'The Sisters were women once. She has been asked to make up the number.', body: [36, 7], breakAt: 0, hand: ['sn_owed', 'n_sickle', 'n_thread'], mind: [['first', 'sn_owed'], ['!lostLast', 'sn_owed'], ['even', 'n_sickle'], 'n_thread'], plain: 'n_sickle',
    habit: 'What the Sisters Are Owed is a Rite of the enemy. It stays, gives the enemy 6 Guard each round, and in its third round it is Ripe and deals 18. It is broken if the enemy loses 12 Health in one round. The enemy lays it in the first round, and again after each round in which the enemy lost no Health.', twist: 'You have 3 rounds to take 12 Health from the enemy in one of them, through 6 Guard or more. If you cannot, keep Guard for the third round. A player who only guards sees the Rite laid again and again.',
    plays: '1 card each round by choice from the cards at hand, and What the Sisters Are Owed as well while it stays. The enemy plays What the Sisters Are Owed in the first round, and again in any round after one in which the enemy lost no Health, if it is gone. Otherwise the enemy plays The Sickle in every even round and Red Thread in every odd round. The enemy has no deck. The enemy does not break.',
    signature: 'sn_owed', trophy: 'tn_owed', signatures: [['sn_owed', 'tn_owed']], schools: { draws: ['heavy', 'curse', 'gap'], punishes: ['counter', 'rite'] }, teaches: 'The Rite from the other side: it ripens where you can see it, and it is broken by Health taken in one round.', scaling: 'Health 36, and 7 more a level. Each attack 1 heavier a level. The Health that breaks the Rite of the enemy is 12, and 3 more for each 2 levels.', spoils: { slain: 'An Uncommon card. Oslac would pay for the head, and bill the parish for two.', broken: 'She does not break.' }, offer: { chance: 1, risk: 'None. But the Sisters still keep a place.' }, lands: ['standing stones', 'heath'], realms: ['Sorrowric', 'Aldricmark', 'nobody'], shows: ['stays'], note: 'Stands on the figure of the Herb-Wife until she has one of her own. The Stone-Keeper borrows the same figure, and the two must not share one in the game.' }),
  yearking: f('boss', { name: 'The Year King', fig: '', line: 'Crowned at midsummer to be killed at midsummer. He has asked for another year.', body: [60, 10], breakAt: 0, ally: ['n_hart', 8, 2], hand: ['n_seed', 'n_summer', 'sn_reap', 'sn_dead'], mind: 'cycle', plain: 'n_summer', from: 0,
    habit: 'The enemy plays the year, always in the same order: Seed-Time, High Summer, The Reaping, Dead of the Year, and then again. The King’s Hart is an Ally of the enemy with 8 Health: it takes your attacks first and deals 3 each round.', twist: 'Every round is known 4 rounds ahead. Seed-Time has no attack but the 3 of the hart, so kill the hart early and Seed-Time is a round with no attack at all. Take 10 Health in the round of The Reaping and it deals half. After Dead of the Year you draw 3 cards, in a round in which the enemy only guards and heals.',
    plays: '1 card each round, in a fixed order that begins again after the fourth: Seed-Time, High Summer, The Reaping, Dead of the Year. The King’s Hart attacks as well while it stands. At half Health or less, each attack of the enemy deals 3 more damage. The enemy has no deck. The enemy does not break.',
    signature: 'sn_reap', trophy: 'tn_reap', signatures: [['sn_reap', 'tn_reap'], ['sn_dead', 'tn_dead']], turnAt: .5, turnLine: 'He takes the crown off and puts it on the ground between you.', turnFx: [['bonus', 3]], schools: { draws: ['rite', 'heavy', 'graves'], punishes: ['quick', 'nerve'] }, teaches: 'A whole plan you can read ahead, and the one round in it that is yours.', scaling: 'Health 60, and 10 more a level. The hart has 2 more Health a level. Each attack 1 heavier a level.', spoils: { slain: 'No coin. A Rare card. And the crown, if his year was not out: see The Year King’s Crown.', broken: 'He does not break. That was never the arrangement.' }, offer: { chance: 1, risk: 'None. Both are always there to be taken.' }, lands: ['standing stones', 'heath', 'fallen hall'], realms: ['Brockmere', 'nobody'], shows: ['falters', 'ally'], year: 8, note: 'His year is 8 rounds: the 4 cards twice. The Year King’s Crown is won by killing him inside them. No figure of him exists yet: a man in antler and holly, and a hart beside him.' }) };

const api = { KEYWORDS, NEEDS, SCHOOLS, CARDS, ORDER, ORIGINS, cards, foes, lacks, bold };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NatureCards = api;
})(typeof self !== 'undefined' ? self : this);
