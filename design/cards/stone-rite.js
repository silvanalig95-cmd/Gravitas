// Gravitas — The Stone Rite: the school of the forces of nature. Rites that stand on the field and ripen, beasts that stand beside you, and primal attacks.
// The design is design/cards/next/NATURE.md. This file is the built school: its keywords, its cards, its character, its four enemies and what they say.
// It is one file so that it can be read whole. The three catalogues take their part of it with one line each:
//   design/cards/cards.js    require('./stone-rite.js').cards(...)    the school, the keywords, 19 cards, the mythic, the Bound card, The Stone-Keeper
//   design/cards/foes.js     require('./stone-rite.js').foes(...)     the enemies' cards, the trophies, the four enemies
//   design/cards/voices.js   require('./stone-rite.js').voices(...)   what the four enemies and The Stone-Keeper say
// The rules are in play/game/fight.js under "RITES AND ALLIES". What a card needs from them stands in fields of the card:
//   a Rite   type 'rite', fx [['rite']]: each (what it does each round), released (released before it is Ripe), ripe (released Ripe), ripeAt (rounds until Ripe),
//            broken (what it does when it breaks; most do nothing)
//   an Ally  type 'ally', fx [['ally', Health]]: deed (what it does each round), falls (when its Health is gone), wardsRite (your Rite cannot break while it
//            stands), ripens (your Rite counts that many more rounds each round)
//   says     the same in words, for the fight screen: { each, eachRite, released, ripe, also }. The face of a Rite card is made from these, so the two cannot differ.
// Where this file departs from NATURE.md (the reasons are in the report of the build, and in short here):
//   - "Loosed" is "Released": the other word belongs to another sketched school.
//   - A Rite that is not Ripe cannot be released in a round in which the enemy attacks (fight.js, RULES.riteLock). With a free release in every round no Rite ever broke.
//   - A second Rite cannot be played while one stands (the design released the old one first).
//   - What a Rite deals is not reduced by Armour. The Hill Comes Down ignores Armour, and so does Horn and Hoof once upgraded.
//   - The large attacks grow with the rounds your Rite has stood, where the design asked for a Ripe Rite and paid nothing without one.
//   - The Year King holds 3 cards at hand and High Summer winds up The Reaping, so that his year is still 4 rounds (an enemy's hand holds 2 or 3 cards).
(function (root) { 'use strict';

const ONE_RITE = { needs: '!rite', needsText: 'A Rite of yours already stands.' }, NEEDS_RITE = { needs: 'rite', needsText: 'No Rite of yours stands.', cond: true };
// The face of a Rite card: one line for each of its three parts, and what else it does. P: { each, released, ripe: [words, effects, more words after “instead”], at, broken, first: [words, effects] }
const riteText = P => [P.first && P.first[0] + '.', P.each && `Each round: ${P.each[0]}.`, `**Released**: ${P.released[0]}.`, `**Ripe** after [${P.at}] round${P.at === 1 ? '' : 's'}: ${P.ripe[0]}${P.released[1].length ? ' instead' : ''}${P.ripe[2] || ''}.`, P.broken && `If this **Rite** is broken: ${P.broken[0]}.`].filter(Boolean).join(' ');
const riteFields = P => Object.assign({ each: P.each ? P.each[1] : [], released: P.released[1], ripe: P.ripe[1], ripeAt: P.at, says: { each: P.each ? P.each[0] : null, released: P.released[0], ripe: P.ripe[0] + (P.ripe[2] || '') } }, P.broken ? { broken: P.broken[1] } : null);
const riteFx = P => [['rite']].concat(P.first ? P.first[1] : []);
const NOTHING = ['nothing happens', []];

function cards(api) { const { c, school, KEYWORDS, ORIGINS, ENGINE } = api;
  // the fields the fight rules read from a card of this school (cards.js copies only the fields it knows)
  for (const k of ['each', 'released', 'ripe', 'ripeAt', 'broken', 'deed', 'falls', 'wardsRite', 'ripens', 'standsFirst', 'standsAt', 'winCost', 'says', 'art']) if (!ENGINE.includes(k)) ENGINE.push(k);

  Object.assign(KEYWORDS, {
    rite: { name: 'Rite', home: 'rite', re: '\\bRites?\\b', rule: 'A Rite card stays on the field beside you when you play it. When you end the round, before the enemy’s cards take effect, the Rite does what its card says after “Each round”, and it counts the round. You can have [1] Rite at a time. If an attack of the enemy takes Health from you, your Rite is broken when the round ends: it goes to your discard pile and does nothing.' },
    ripe: { name: 'Ripe', home: 'rite', re: '\\bRipe\\b', rule: 'A Rite counts the rounds it has stood. It is Ripe when the count reaches the number its card names. A Ripe Rite that you release does what its card says after “Ripe”.' },
    released: { name: 'Released', home: 'rite', re: '\\b[Rr]eleased?\\b', rule: 'You can release your Rite in your turn, and it costs no Effort. The Rite goes to your discard pile and does what its card says after “Released”, or after “Ripe” if it is Ripe. A Rite that is not Ripe cannot be released in a round in which the enemy attacks.' },
    ally: { name: 'Ally', home: 'rite', re: '\\b(Ally|Allies)\\b', rule: 'An Ally stands on the field beside you and has Health of its own. Damage of the enemy’s attacks that your Guard does not block is taken from the Ally’s Health before yours. When you end the round, before the enemy’s cards take effect, the Ally does what its card says after “Each round”. You can have [1] Ally at a time, and a new one takes the place of the old one. An Ally with no Health left falls, and its card goes to your discard pile.' },
  });

  school('rite', { name: 'The Stone Rite', attr: 'presence', keyword: 'rite', also: ['ripe', 'released', 'ally'], first: 'rite',
    line: 'Rites that stand on the field beside you and ripen, beasts that stand beside you as Allies, and large attacks that grow with the rounds your Rite has stood.',
    plays: 'A Rite card stays on the field beside you. Each time you end the round it does a small thing and counts the round. After 2 or 3 rounds it is Ripe. You can release your Rite at no cost: it leaves the field and does a larger thing, about 3 times as large if it is Ripe. If an attack of the enemy takes Health from you, your Rite is broken and gives nothing. A Rite that is not Ripe cannot be released in a round in which the enemy attacks. So lay a Rite in a round whose attacks you can stop, and release it early in a round with no attack if you expect an attack you cannot stop. A beast is an Ally: it has Health of its own, and it takes the damage your Guard does not block before you do, which keeps your Rite standing. Armour does not reduce what a Rite deals. Some attacks deal more for each round your Rite has stood. Presence raises the Health of your Allies.',
    beats: 'Weak against: enemies that attack with 2 cards in a round, or with 1 attack too large to stop, because any Health an attack takes from you breaks your Rite. Enemies that attack in every round, because a Rite that is not Ripe cannot be released then. Attacks that ignore Guard. Short fights, in which no Rite gets Ripe. A first hand with no Rite card.',
    with: [['counter', 'The Wall loses no Health in the rounds that matter, and a Rite that is never broken gets Ripe.'], ['curse', 'Hex and a Rite both want rounds. Each buys them for the other.']],
    against: ['quick', 'A Thousand Cuts ends fights before a Rite is Ripe, and has no Effort left over to guard one.'],
    change: 'New. A Rite is a third thing that lasts on the field, after Ground and Ally: it is yours only, it ripens, and the enemy breaks it by hurting you. Built from design/cards/next/NATURE.md, with a lock on releasing a Rite that is not Ripe.' });

  // ---- common: 8 ----
  { const P = { each: ['deal [2] damage', [['fieldHit', 2]]], released: ['deal [5] damage', [['fieldHit', 5]]], ripe: ['deal [16] damage', [['fieldHit', 16]]], at: 2 },
      U = Object.assign({}, P, { each: ['deal [3] damage', [['fieldHit', 3]]], released: ['deal [6] damage', [['fieldHit', 6]]], ripe: ['deal [20] damage', [['fieldHit', 20]]] });
    c('rite', 'nr_sky', 'Black Sky', 'rite', 0, 1, riteText(P), riteFx(P), [riteText(U), null, riteFields(U)], Object.assign({ f: 'It came up against the wind. It usually does now.', art: 'curse' }, ONE_RITE, riteFields(P))); }
  { const P = { each: ['gain [4] Guard', [['fieldGuard', 4]]], released: ['gain [7] Guard', [['fieldGuard', 7]]], ripe: ['gain [18] Guard', [['fieldGuard', 18]]], at: 2 },
      U = Object.assign({}, P, { ripe: ['gain [18] Guard', [['fieldGuard', 18], ['keep']], ', and your Guard is not removed when the next round begins'] });
    c('rite', 'nr_thorn', 'Blackthorn Ring', 'rite', 0, 1, riteText(P), riteFx(P), [riteText(U), null, riteFields(U)], Object.assign({ f: 'Planted before the Church counted years. Nobody prunes it.', art: 'snare' }, ONE_RITE, riteFields(P))); }
  c('rite', 'nr_boar', 'Boar Out of the Bracken', 'ally', 0, 1, '**Ally** with {c4} Health. Each round: deal [3] damage. If a **Rite** of yours stands, deal [5] damage instead.', [['ally', 4]],
    ['**Ally** with {c6} Health. Each round: deal [3] damage. If a **Rite** of yours stands, deal [5] damage instead. When this **Ally** falls: deal [6] damage.', [['ally', 6]], { falls: [['fieldHit', 6]], says: { each: 'deal [3] damage', eachRite: 'deal [5] damage', also: 'When it falls: deal [6] damage' } }],
    { f: 'Nobody called it. Somebody asked.', art: 'hound', deed: [['if', 'rite', [['fieldHit', 5]], [['fieldHit', 3]]]], says: { each: 'deal [3] damage', eachRite: 'deal [5] damage' } });
  c('rite', 'nr_brock', 'The Brock', 'ally', 0, 1, '**Ally** with {c5} Health. Each round: gain [2] Guard. If a **Rite** of yours stands, gain [4] Guard instead.', [['ally', 5]],
    ['**Ally** with {c7} Health. Each round: gain [2] Guard, and this **Ally** heals [2] Health. If a **Rite** of yours stands, gain [4] Guard instead.', [['ally', 7]], { deed: [['allyHeal', 2], ['if', 'rite', [['fieldGuard', 4]], [['fieldGuard', 2]]]], says: { each: 'gain [2] Guard', eachRite: 'gain [4] Guard', also: 'It heals [2] Health each round' } }],
    { f: 'Hendreth is named for them. They were here first.', art: 'foundling', deed: [['if', 'rite', [['fieldGuard', 4]], [['fieldGuard', 2]]]], says: { each: 'gain [2] Guard', eachRite: 'gain [4] Guard' } });
  c('rite', 'nr_hide', 'Hide and Bark', 'guard', 0, 1, 'Gain {g6} Guard. If a **Rite** of yours stands, gain {g10} Guard instead.', [['if', 'rite', [['guard', 10]], [['guard', 6]]]],
    ['Gain {g6} Guard. If a **Rite** of yours stands, gain {g10} Guard instead, and your Rite counts [1] more round.', [['if', 'rite', [['guard', 10], ['ripen', 1]], [['guard', 6]]]]],
    { f: 'Boar hide over oak bark. Neither was asked.', art: 'brace', cond: true });
  c('rite', 'nr_blood', 'Blood on the Stone', 'trick', 0, 0, 'Can only be played if a **Rite** of yours stands. Lose [1] Health. Your Rite counts [1] more round. Draw [1] card.', [['pay', 1], ['ripen', 1], ['draw', 1]],
    ['Can only be played if a **Rite** of yours stands. Your Rite counts [1] more round. Draw [1] card.', [['ripen', 1], ['draw', 1]]],
    Object.assign({ f: 'The stone is not thirsty. It is used to it.', art: 'pact' }, NEEDS_RITE));
  c('rite', 'nr_horn', 'Horn and Hoof', 'attack', 0, 1, 'Deal {a7}. Deal [3] more if a **Rite** of yours stands. Deal [3] more if an **Ally** of yours stands.', [['hit', [7, 'field', 3]]],
    ['Deal {a8}. Deal [4] more if a **Rite** of yours stands. Deal [4] more if an **Ally** of yours stands. This attack ignores Armour.', [['hit', [8, 'field', 4], { pierce: true }]]],
    { f: 'Edmer’s deer no longer run from the horn.', art: 'lunge', cond: true });
  c('rite', 'nr_break', 'Let It Break', 'attack', 0, 1, 'Deal {a9}. If you have **released** a **Rite** this round, deal {a9} again.', [['if', 'released', [['hit', 9, { times: 2 }]], [['hit', 9]]]],
    ['Deal {a9}. If you have **released** a **Rite** this round, deal {a9} again. If that Rite was **Ripe**, deal {a9} a third time.', [['if', 'releasedRipe', [['hit', 9, { times: 3 }]], [['if', 'released', [['hit', 9, { times: 2 }]], [['hit', 9]]]]]]],
    { f: 'The dam at Wendness held forty years. Then somebody leaned on it.', art: 'cleave', cond: true });

  // ---- uncommon: 6 ----
  { const P = { released: ['deal [8] damage', [['fieldHit', 8]]], ripe: ['deal [34] damage', [['fieldHit', 34]]], at: 3 }, U = Object.assign({}, P, { at: 2 });
    c('rite', 'nr_beck', 'The Beck Rises', 'rite', 1, 1, riteText(P), riteFx(P), [riteText(U), null, riteFields(U)], Object.assign({ f: 'At Wendness they sleep upstairs.', art: 'blight' }, ONE_RITE, riteFields(P))); }
  { const P = { each: ['the enemy loses [3] Health', [['lose', 3]]], released: ['the enemy loses [5] Health', [['lose', 5]]], ripe: ['the enemy loses [12] Health', [['lose', 12]]], at: 2 },
      U = Object.assign({}, P, { broken: ['the enemy loses [6] Health', [['lose', 6]]] });
    c('rite', 'nr_whin', 'Fire in the Whin', 'rite', 1, 1, riteText(P), riteFx(P), [riteText(U), null, riteFields(U)], Object.assign({ f: 'Whin Down burns every dry year. This year somebody helped.', art: 'torch' }, ONE_RITE, riteFields(P))); }
  { const P = { each: ['the enemy deals [3] less damage this round', [['cut', 3]]], released: ['the enemy is Weakened this round and next round', [['weak', 2]]], ripe: ['the enemy is Weakened this round and the next [2] rounds', [['weak', 3]]], at: 2 },
      U = Object.assign({}, P, { first: ['Gain {g4} Guard', [['guard', 4]]] });
    c('rite', 'nr_frost', 'Hoar Frost', 'rite', 1, 1, riteText(P), riteFx(P), [riteText(U), riteFx(U), riteFields(U)], Object.assign({ f: 'White on the hedge at noon. The sun did not move it.', art: 'fear' }, ONE_RITE, riteFields(P))); }
  c('rite', 'nr_ravens', 'Ravens on the Stones', 'ally', 1, 1, '**Ally** with {c3} Health. Each round: deal [2] damage. While this **Ally** stands, your **Rite** counts [2] rounds at the end of each round.', [['ally', 3]],
    ['**Ally** with {c5} Health. Each round: deal [3] damage. While this **Ally** stands, your **Rite** counts [2] rounds at the end of each round.', [['ally', 5]], { deed: [['fieldHit', 3]], says: { each: 'deal [3] damage', also: 'Your Rite counts [2] rounds each round' } }],
    { f: 'They count the stones too. Their number is higher.', art: 'eye', deed: [['fieldHit', 2]], ripens: 1, says: { each: 'deal [2] damage', also: 'Your Rite counts [2] rounds each round' } });
  c('rite', 'nr_thunder', 'Thunder Comes After', 'attack', 1, 1, 'Deal {a9}, and [5] more for each round your **Rite** has stood (up to [15] more).', [['hit', [9, 'riteRounds', 5, 15]]],
    ['Deal {a11}, and [6] more for each round your **Rite** has stood (up to [18] more).', [['hit', [11, 'riteRounds', 6, 18]]]],
    { f: 'Count from the flash. At the Slate Circle, do not bother.', art: 'sunder', cond: true });
  c('rite', 'nr_inside', 'Stand Inside', 'guard', 1, 1, 'Gain {g7} Guard. Your **Rite** cannot be broken this round.', [['guard', 7], ['turn', 'riteFast']],
    ['Gain {g7} Guard. Your **Rite** cannot be broken this round. If a Rite of yours stands, draw [1] card.', [['guard', 7], ['turn', 'riteFast'], ['if', 'rite', [['draw', 1]]]]],
    { f: 'Count the stones from inside. It comes out one more.', art: 'hold' });

  // ---- rare: 4 ----
  c('rite', 'nr_hill', 'The Hill Comes Down', 'attack', 2, 2, 'Deal {a22}, and [8] more for each round your **Rite** has stood (up to [24] more). This attack ignores Armour.', [['hit', [22, 'riteRounds', 8, 24], { pierce: true }]],
    ['Held. Deal {a22}, and [8] more for each round your **Rite** has stood (up to [24] more). This attack ignores Armour.', null],
    { f: 'It took the road, the wall, and the man reading the boundary.', art: 'maul', cond: true, best: true });
  c('rite', 'nr_hind', 'The White Hind', 'ally', 2, 2, '**Ally** with {c6} Health. Each round: heal [1] Health. While this **Ally** stands, your **Rite** cannot be broken.', [['ally', 6]], { cost: 1 },
    { f: 'Three verderers have sworn to her. None has shot at her.', art: 'pilgrim', deed: [['heal', 1]], wardsRite: true, says: { each: 'heal [1] Health', also: 'Your Rite cannot be broken' } });
  { const P = { each: ['gain [4] Guard', [['fieldGuard', 4]]], released: ['gain [6] Guard', [['fieldGuard', 6]]], ripe: ['gain [6] Guard', [['fieldGuard', 6], ['stall']], ', and the enemy is Stalled this round'], at: 3 }, U = Object.assign({}, P, { at: 2 });
    c('rite', 'nr_root', 'Root and Stone', 'rite', 2, 1, riteText(P), riteFx(P), [riteText(U), null, riteFields(U)], Object.assign({ f: 'The plough stops there. So did the ox.', art: 'bulwark' }, ONE_RITE, riteFields(P))); }
  c('rite', 'nr_wasted', 'Nothing Is Wasted', 'trick', 2, 1, 'Once in a fight. For the rest of the fight, each time you **release** a **Rite**, draw [1] card and gain [5] Guard. For the rest of the fight, a Rite of yours that is broken does what its card says after **Released**.', [['power', 'releaseDraw', 1], ['power', 'releaseGuard', 5], ['power', 'brokenGives', 1]], { cost: 0 },
    { f: 'Leaf to mould, mould to root. Men are slower.', art: 'bones' });

  // ---- legendary: 1 ----
  c('rite', 'nr_circle', 'The Slate Circle', 'trick', 3, 1, 'Can only be played if a **Rite** of yours stands. Your Rite does what its card says after **Released**, or after **Ripe** if it is Ripe. It stays on the field.', [['riteEcho']], { cost: 0 },
    Object.assign({ f: 'Sevar taxes it as a quarry. Nobody has quarried it.', art: 'prayer', best: true }, NEEDS_RITE));

  // ---- the mythic, and the card The Stone-Keeper brings ----
  c('mythic', 'nm_crown', 'The Year King’s Crown', 'trick', 4, null, 'Cannot be played. When each fight begins, a **Black Sky** stands as your **Rite**. Each fight you win lowers your maximum Health by [1] for the rest of the run.', [],
    ['Cannot be played. When each fight begins, a **Black Sky** stands as your **Rite**, and it is **Ripe** at once. Each fight you win lowers your maximum Health by [1] for the rest of the run.', null, { standsAt: 2 }],
    { standsFirst: 'nr_sky', winCost: 1, f: 'Antler and green holly. It fits whoever is next.', art: 'oath',
      from: 'A deed: in the Wych Hursts, kill the Year King before his year is out, which is before the end of round [8], and put on what he wore.',
      note: 'The rules of the card run (a Rite stands when the fight begins, and each fight won takes 1 from the greatest Health). The deed is not wired: like every mythic of the catalogue it waits for the run to hand mythics out.' });
  c('bound', 'tr_flint', 'The Flint Knife', 'attack', 1, 1, 'Deal {a6}. This round you can **release** your **Rite** even if it is not **Ripe** and the enemy attacks.', [['hit', 6], ['turn', 'freeRite']],
    ['Deal {a8}. This round you can **release** your **Rite** even if it is not **Ripe** and the enemy attacks. Each time you release a Rite this round, gain [5] Guard.', [['hit', 8], ['turn', 'freeRite'], ['turn', 'releaseGuard', 5]]],
    { bound: { gear: 'Flint Knife' }, f: 'Older than iron. The Church will not touch it to bless it.', art: 'vein' });

  // ---- the character ----
  ORIGINS.stonekeeper = { name: 'The Stone-Keeper', fig: 'herbwife', line: 'The Slate Circle has had a keeper longer than Sevar has had a king.', from: 'Hildcote in the Dry Stones, Sevar', body: 22, coin: 5,
    attr: { might: 1, finesse: 2, wits: 1, will: 2, presence: 4 }, schools: ['rite', 'curse'], own: 'tr_flint', gear: 'Flint Knife',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'nr_sky', 'nr_boar', 'tr_flint'],
    bad: 'Weak against: enemies that attack with 2 cards in a round, because 3 guard cards seldom stop both, and any Health an attack takes from you breaks your Rite. Enemies that attack in every round, because a Rite that is not Ripe cannot be released then. Short fights, in which the Rite does not get Ripe. This character has Might 1, so each attack deals only the damage printed on it.' };
}

// ------------------------------------------------------------------------------------------------------------------- the enemies
function foes(api) { const { cards, foes } = api, E = (id, name, type, kind, of, text, fx, more) => { cards[id] = Object.assign({ id, name, type, kind, school: 'enemy', enemy: true, of, text, fx }, more); };
  const T = (id, name, type, cost, tier, of, text, fx, up, more) => { cards[id] = Object.assign({ id, name, type, cost, tier, kind: 'trophy', school: 'trophy', of, text, fx, up }, more); };

  // ---- The Bull at the Stones ----
  E('n_paws', 'Paws the Ground', 'guard', 'own', 'stonebull', '**Wind-up**: next round the enemy plays **The Charge**. **Spoil** [9]. The enemy gains [6] Guard.', [['guard', 6]], { wind: 'sn_charge', spoil: 9 });
  E('sn_charge', 'The Charge', 'attack', 'signature', 'stonebull', 'Deals {a17}.', [['hit', 17]], { flavour: 'It was led up here to die. It has had the summer to think about that.' });
  E('n_hook', 'Horn Left, Horn Right', 'attack', 'own', 'stonebull', 'Deals {a5}. Then the enemy deals {a5} again.', [['hit', 5], ['hit', 5]]);
  T('tn_charge', 'Head Down', 'attack', 2, 1, 'stonebull', 'Deal {a13}. If the enemy does not attack this round, deal {a20} instead.', [['if', 'foeIdle', [['hit', 20]], [['hit', 13]]]],
    { text: 'Deal {a16}. If the enemy does not attack this round, deal {a24} instead.', fx: [['if', 'foeIdle', [['hit', 24]], [['hit', 16]]]] },
    { flavour: 'The rope is still on one horn.', fits: 'The Stone Rite and The Wall: decks that use the round in which the enemy only prepares.' });

  // ---- The Wych Elm of Kerrock ----
  E('sn_roots', 'Roots Under the Road', 'attack', 'signature', 'wychelm', '**Stays** until the enemy loses [9] Health or more in a single round. Deals {a3}, and [2] more for each round this card has stayed (up to [10] more).', [['hit', [3, 'stayed', 2, 10]]],
    { wind: 'sn_roots', until: { foeLost: 9 }, flavour: 'The road to Kerrock was straight once. The road-makers did not ask the elm.' });
  E('n_limb', 'A Limb Comes Down', 'attack', 'own', 'wychelm', 'Deals {a11}.', [['hit', 11]]);
  E('n_bark', 'Old Bark', 'guard', 'own', 'wychelm', 'The enemy gains [9] Guard. The enemy heals [4] Health.', [['guard', 9], ['heal', 4]]);
  T('tn_roots', 'Elm Board', 'guard', 1, 2, 'wychelm', 'Gain {g7} Guard. Your Guard is not removed when the next round begins.', [['guard', 7], ['keep']],
    { text: 'Gain {g10} Guard. Your Guard is not removed when the next round begins.', fx: [['guard', 10], ['keep']] },
    { flavour: 'Coffin wood. It has waited for somebody before.', fits: 'The Wall and The Stone Rite: Guard left over from a quiet round stops the next attack.' });

  // ---- Hildeth of the Bleak Sisters: she holds a Rite of her own ----
  E('sn_owed', 'What the Sisters Are Owed', 'rite', 'signature', 'hildeth', '**Stays** until the enemy loses [12] Health or more in a single round. The enemy gains [6] Guard. **Ripe** after [2] rounds: this card is gone, and next round the enemy plays **The Debt Is Called**.', [['guard', 6]],
    { wind: 'sn_owed', until: { foeLost: 12 }, ripeAt: 2, ripePlays: 'sn_called', flavour: 'Nine stones, and a gap the width of a woman.' });
  E('sn_called', 'The Debt Is Called', 'attack', 'own', 'hildeth', 'Deals {a20}.', [['hit', 20]], { flavour: 'They do not move. Something comes all the same.' });
  E('n_sickle', 'The Sickle', 'attack', 'own', 'hildeth', 'Deals {a11}.', [['hit', 11]]);
  E('n_thread', 'Red Thread', 'guard', 'own', 'hildeth', 'The enemy gains [8] Guard. Deals {a7}.', [['guard', 8], ['hit', 7]]);
  { const P = { each: ['gain [2] Guard', [['fieldGuard', 2]]], released: NOTHING, ripe: ['deal [24] damage', [['fieldHit', 24]]], at: 2 }, U = Object.assign({}, P, { each: ['gain [3] Guard', [['fieldGuard', 3]]], ripe: ['deal [30] damage', [['fieldHit', 30]]] });
    T('tn_owed', 'A Place Among the Sisters', 'rite', 1, 2, 'hildeth', riteText(P), riteFx(P), Object.assign({ text: riteText(U) }, riteFields(U)),
      Object.assign({ flavour: 'They kept a place open. Hildeth was to fill it.', fits: 'The Stone Rite, and any deck that can go 2 rounds without losing Health to an attack.' }, ONE_RITE, riteFields(P))); }

  // ---- The Year King: his year is 4 rounds, and a hart stands in front of him ----
  E('n_hart', 'The King’s Hart', 'ally', 'own', 'yearking', '**Ally** of the enemy. This card has Health, and your attacks take that Health before the enemy’s. **Stays** until that Health is gone. Deals {a3}.', [['hit', 3]], { wind: 'n_hart', ally: [6, .5], flavour: 'Twelve points. Somebody has hung holly on them.' });
  E('n_seed', 'Seed-Time', 'guard', 'own', 'yearking', 'The enemy gains [10] Guard. The enemy heals [4] Health.', [['guard', 10], ['heal', 4]]);
  E('n_summer', 'High Summer', 'attack', 'own', 'yearking', '**Wind-up**: next round the enemy plays **The Reaping**. Deals {a8}. Then the enemy deals {a8} again.', [['hit', 8], ['hit', 8]], { wind: 'sn_reap' });
  E('sn_reap', 'The Reaping', 'attack', 'signature', 'yearking', '**Falters** [10]. Deals {a20}.', [['hit', 20]], { falter: 10, flavour: 'What is ripe is cut. He agreed to that once.' });
  E('sn_dead', 'Dead of the Year', 'curse', 'signature', 'yearking', 'Deals {a6}. Next round you draw [2] cards fewer.', [['hit', 6], ['drawNext', -2]], { flavour: 'Nothing grows. Nothing is owed. It is the only rest he gets.' });
  T('tn_reap', 'The Last Sheaf', 'attack', 2, 3, 'yearking', 'Deal {a16}. If the enemy is at half Health or less, deal {a28} instead.', [['if', 'foeHalf', [['hit', 28]], [['hit', 16]]]],
    { text: 'Deal {a20}. If the enemy is at half Health or less, deal {a34} instead.', fx: [['if', 'foeHalf', [['hit', 34]], [['hit', 20]]]] },
    { flavour: 'Whoever cuts it is king next. Nobody hurries.', fits: 'The Headsman’s Trade and The Stone Rite: decks that end a fight with one card.' });
  T('tn_dead', 'Another Year', 'guard', 1, 3, 'yearking', 'Gain {g8} Guard. Heal [3] Health.', [['guard', 8], ['heal', 3]],
    { text: 'Gain {g10} Guard. Heal [4] Health.', fx: [['guard', 10], ['heal', 4]] },
    { flavour: 'It comes round again. That is all anybody promised.', fits: 'Any deck. The Red Ledger and The Stone Rite most: Health back, and a round with no Health lost.' });

  const KNOWN = 'The cards it has shown. After one fight, every card and the rule by which it chooses.';
  Object.assign(foes, {
    stonebull: { name: 'The Bull at the Stones', stage: 1, role: 'ordinary', fig: 'bruiser',
      line: 'Led up for midsummer and tied to the tallest stone. Nobody came to do the rest.',
      habit: 'Paws the Ground is a Wind-up: the enemy gains 6 Guard, and in the next round The Charge deals 17 damage. The enemy plays Paws the Ground in round 1, and again and again after that. Horn Left, Horn Right deals 5 damage 2 times.',
      twist: 'A round in which the enemy plays Paws the Ground is a round with only a weak attack. If the enemy loses 9 Health in that round, The Charge is cancelled. Otherwise keep Guard for the next round, in which The Charge deals 17 damage.',
      plays: '1 card each round, always by choice from the cards at hand. The enemy plays Paws the Ground in round 1 and in every third round, and The Charge in the round after each. In the other rounds the enemy plays Horn Left, Horn Right. The enemy has no deck. Once broken, the enemy makes a last stand and never gets away.',
      body: [40, 6], breakAt: 8, natures: [], pace: 1, hand: ['n_paws', 'n_hook'], mind: [['first', 'n_paws'], ['third', 'n_paws'], 'n_hook'], grow: 1, deck: [], adds: [], plain: 'n_hook',
      signature: 'sn_charge', trophy: 'tn_charge', signatures: [['sn_charge', 'tn_charge']], from: 0,
      schools: { draws: ['rite', 'counter', 'heavy'], punishes: ['quick', 'blood'] },
      teaches: 'A round with no attack is a round to build in, and the next one is the bill.', knownAfter: KNOWN,
      scaling: 'Health 40, and 6 more a level. Each attack 1 heavier a level. The Spoil number does not grow.',
      spoils: { slain: 'A Common card, and meat. Nobody at the stones will eat it.', broken: 'Nothing. It goes back to the tallest stone and stands there.' },
      end: { slain: 'The Bull at the Stones is dead. Midsummer has been kept after all.', broke: 'The Bull at the Stones goes back to the tallest stone and stands there.' },
      offer: { chance: .5, risk: 'None. The Charge comes in round 2 unless you spoil it.' }, origin: 'design/cards/next/NATURE.md',
      note: 'No figure of a bull exists yet: it stands on the figure of the bruiser until it has one.' },
    wychelm: { name: 'The Wych Elm of Kerrock', stage: 2, role: 'ordinary', fig: 'drowned-man',
      line: 'It has dropped a limb on four reeves. Kerrock has stopped appointing them.',
      habit: 'The enemy has 2 Armour: each attack of yours deals 2 less damage. Roots Under the Road Stays and deals 2 more damage each round, until the enemy loses 9 Health or more in a single round. A Limb Comes Down deals 11 damage. Old Bark gives the enemy 9 Guard and heals 4 Health.',
      twist: 'Small attacks do little against 2 Armour. Save a round for 1 large effect, a heavy attack or a Ripe Rite, and take the 9 Health at once: that ends Roots Under the Road. Armour does not reduce Hex, or what a Rite deals.',
      plays: '1 card each round by choice from the cards at hand, and Roots Under the Road as well while it stays. The enemy plays Roots Under the Road in round 1, and again in every third round if it is gone. Otherwise the enemy plays A Limb Comes Down in rounds with an even number and Old Bark in rounds with an odd number. The enemy has no deck. The enemy does not break.',
      body: [40, 6], armour: 2, breakAt: 0, natures: ['fearless'], pace: 1, hand: ['sn_roots', 'n_bark', 'n_limb'], mind: [['first', 'sn_roots'], ['third', 'sn_roots'], ['even', 'n_limb'], 'n_bark'], grow: 1, deck: [], adds: [], plain: 'n_limb',
      signature: 'sn_roots', trophy: 'tn_roots', signatures: [['sn_roots', 'tn_roots']], from: 3,
      schools: { draws: ['heavy', 'rite', 'curse'], punishes: ['quick', 'bleed'] },
      teaches: 'One large effect in one round, where five small ones fail.', knownAfter: KNOWN,
      scaling: 'Health 40, and 6 more a level. Each attack 1 heavier a level. The Armour and the 9 do not grow.',
      spoils: { slain: 'A Common card and firewood. It burns badly.', broken: 'It does not break.' },
      end: { slain: 'The Wych Elm of Kerrock is down. The road can be mended now, if anyone is left to mend it.' },
      offer: { chance: .5, risk: 'None. Roots Under the Road is the first card the enemy plays.' }, origin: 'design/cards/next/NATURE.md',
      note: 'No figure of a tree exists yet: it stands on the figure of the barrow-wight until it has one. It needs one that does not move, which is the point of it.' },
    hildeth: { name: 'Hildeth of the Bleak Sisters', stage: 2, role: 'gatekeeper', fig: 'bog-witch',
      line: 'The Sisters were women once. She has been asked to make up the number.',
      habit: 'What the Sisters Are Owed is a Rite of the enemy. It Stays and gives the enemy 6 Guard each round. When it has stayed 2 rounds it is Ripe: it is gone, and in the next round The Debt Is Called deals 20 damage. It ends at once, and nothing follows, if the enemy loses 12 Health or more in a single round. The enemy plays it in round 1. Later the enemy can play it again only after a round in which the enemy lost no Health.',
      twist: 'You have 2 rounds to take 12 Health from the enemy in one of them, through 6 Guard or more. If you cannot, keep Guard for the third round. If you only guard, the enemy lays the Rite again and again.',
      plays: '1 card each round by choice from the cards at hand, and What the Sisters Are Owed as well while it stays. The enemy plays What the Sisters Are Owed in round 1, and again in any round after one in which the enemy lost no Health, if it is gone. Otherwise the enemy plays The Sickle in rounds with an even number and Red Thread in rounds with an odd number. The Debt Is Called is played in place of the chosen card. The enemy has no deck. The enemy does not break.',
      body: [36, 7], breakAt: 0, natures: [], pace: 1, hand: ['sn_owed', 'n_sickle', 'n_thread'], mind: [['first', 'sn_owed'], ['!lostLast', 'sn_owed'], ['even', 'n_sickle'], 'n_thread'], grow: 1, deck: [], adds: [], plain: 'n_sickle',
      signature: 'sn_owed', trophy: 'tn_owed', signatures: [['sn_owed', 'tn_owed']], from: 0,
      schools: { draws: ['heavy', 'curse', 'tempo'], punishes: ['counter', 'rite'] },
      teaches: 'The Rite from the other side: it ripens where you can see it, and it is ended by Health taken in one round.', knownAfter: KNOWN,
      scaling: 'Health 36, and 7 more a level. Each attack 1 heavier a level. The 12 Health that ends the Rite of the enemy does not grow.',
      spoils: { slain: 'An Uncommon card. Oslac would pay for the head, and bill the parish for two.', broken: 'She does not break.' },
      end: { slain: 'Hildeth is dead. The Bleak Sisters are one short, as they were before.' },
      offer: { chance: 1, risk: 'None. But the Sisters still keep a place.' }, origin: 'design/cards/next/NATURE.md',
      note: 'Stands on the figure of the bog-witch until she has one of her own. The Stone-Keeper stands on the herb-wife: the two must not share one.' },
    yearking: { name: 'The Year King', stage: 3, role: 'boss', fig: 'wildman',
      line: 'Crowned at midsummer to be killed at midsummer. He has asked for another year.',
      habit: 'The enemy plays the year, always in the same order: Seed-Time, High Summer, The Reaping, Dead of the Year, and then again. The King’s Hart is an Ally of the enemy with Health of its own: your attacks take that Health before the enemy’s, and while the hart stands it deals 3 damage each round.',
      twist: 'Every round is known 4 rounds ahead. Seed-Time has no attack of its own, so once the hart has fallen it is a round with no attack at all. The Reaping Falters: it deals half its damage if the enemy has lost 10 Health or more in that round. After Dead of the Year you draw 2 cards fewer, in a round in which the enemy only gains Guard and heals. At half Health or less, each attack of the enemy deals 2 more damage, the hart’s too.',
      plays: '1 card each round by choice from the cards at hand, in a fixed order that begins again after the last: Seed-Time, High Summer, Dead of the Year. High Summer is a Wind-up for The Reaping, which is played in the round after it in place of the chosen card. The King’s Hart is played as well in every round while it stands. At half Health or less, each attack of the enemy deals 2 more damage for the rest of the fight. The enemy has no deck. The enemy does not break.',
      body: [54, 8], ally: 'n_hart', breakAt: 0, natures: [], pace: 1, hand: ['n_seed', 'n_summer', 'sn_dead'], mind: 'cycle', grow: 1, hitMod: [[3, -1]], deck: [], adds: [], plain: 'n_summer',
      signature: 'sn_reap', trophy: 'tn_reap', signatures: [['sn_reap', 'tn_reap'], ['sn_dead', 'tn_dead']],
      turnAt: .5, turnLine: 'He takes the crown off and puts it on the ground between you.', turnFx: [['bonus', 2]], from: 0,
      schools: { draws: ['rite', 'heavy', 'curse'], punishes: ['quick', 'nerve'] },
      teaches: 'A whole plan you can read ahead, and the one round in it that is yours.', knownAfter: KNOWN,
      scaling: 'Health 54, and 8 more a level. The hart has 6 Health, and 1 more every 2 levels. Every blow 1 heavier a level, the hart’s too. From level 3: every blow 1 lighter.',
      spoils: { slain: 'Coin, a Rare card, and The Last Sheaf. And the crown, if his year was not out: see The Year King’s Crown.', broken: 'He does not break. That was never the arrangement.' },
      end: { slain: 'The Year King is dead, a little late. Somebody will be crowned at midsummer.' },
      offer: { chance: 1, risk: 'None. The Reaping comes in round 3 of every year.' }, origin: 'design/cards/next/NATURE.md', year: 8,
      note: 'His year is 4 rounds. The design gave him 4 cards at hand. An enemy’s hand holds 2 or 3, so High Summer winds up The Reaping, and the order of the year is the same. Stands on the figure of the wild man until he has one of his own: a man in antler and holly, and a hart beside him.' },
  });
}

// ------------------------------------------------------------------------------------------------------------------- what they say
function voices(api) { const { FOES, HEROES } = api;
  Object.assign(FOES, {
    stonebull: { nature: 'beast',
      start: ['*It paws at the turf. A rope trails from one horn.*', '*A snort. It has stood at that stone since midsummer.*'],
      hurt: ['*It bellows, and the stones give the sound back.*'], blow: ['*It shakes the blood off its horn and turns.*'],
      low: ['*It lowers its head and looks at you along the horn.*'], breaks: ['*It backs against the tallest stone. The rope holds.*'], dies: ['*It kneels first, like something that was taught to.*'] },
    wychelm: { nature: 'uncanny', pool: false,
      start: ['*Nothing moves. The road has lifted a hand’s breadth since morning.*', '*A limb creaks, and there is no wind.*'],
      hurt: ['*Sap runs from the cut, dark and slow.*', '*The whole crown shivers, once.*'], blow: ['*The limb lies where it fell. The tree has others.*'],
      low: ['*Leaves come down on you. It is not autumn.*'], dies: ['*It splits to the root, and stands a moment longer.*'], wins: ['*The roots close over the road again.*'] },
    hildeth: { nature: 'living',
      start: ['The Sisters are owed. I only keep the tally.', 'Stand in the gap, then. It was kept for somebody.'],
      hurt: ['Stone does not bleed. I am not stone yet.', 'That is noted. They will have it back from you.'],
      blow: ['That was theirs. I only carried it.', 'Paid in part.'],
      low: ['There is room in the ring. Lie down between them.', 'You will stand a long time. It is not so bad.'],
      dies: ['Then the number stays short. They will ask you next.', 'Count them again when I am down.'],
      wins: ['Now the number is made up. Not by me.', 'Stand there. The moss comes slowly.'] },
    yearking: { nature: 'living',
      start: ['Midsummer is past. I asked them for another year.', 'They crowned me to kill me. You are late, or early.'],
      hurt: ['The corn is cut the same way. I never liked the sight.', 'Not yet. The year is not out.'],
      blow: ['That was seed-time. The rest follows.', 'What is ripe is cut. I did warn them.'],
      low: ['Lie in the furrow. Something will come of you.', 'You would have made a good king. A short reign.'],
      dies: ['Put it on. It fits whoever is next.', 'So the year is out after all.'],
      wins: ['Another year, then. Tell them I asked fairly.', 'The field takes what it is given.'] },
  });
  HEROES.stonekeeper = {
    start: ['I have counted the stones today. You are not among them.', 'The ring was here before your road. Mind where you stand.'],
    hurt: ['The stones have had blood before. Mine too.', 'That will be on the stone by morning.'],
    blow: ['The hill did that. I only asked.', 'It was coming down anyway.'],
    wins: ['Leave the body. The ravens keep the count.', 'The stones will not remember you. I may.'],
    dies: ['Somebody must keep the ring. Tell Hildcote.', 'Count them for me. It will come out wrong.'] };
}

const api = { cards, foes, voices };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StoneRite = api;
})(typeof self !== 'undefined' ? self : this);
