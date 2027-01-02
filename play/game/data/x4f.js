// Gravitas: the run of the Gauntlet (expansion 4, part F). What lasts a whole run, as lists. The rules are in play/game/x4f.js.
//   RIVALS   { [enemy]: by (the name for short), school, wants (what the rival takes of what you leave: WANTS), theme: [cards the rival brings and adds: none of them stands in the rival's plan already], lines }
//            The nine are the rivals of the map (design/cards/rivals.js), with their plans, their signature cards and their voices.
//            lines: first, again, last: under the name when a fight with the rival is announced · took: when a card you left has been taken
//   WANTS    { [id]: how it is said }, the choice itself is made in x4f.js
(function (root) { 'use strict';
const l = s => s.trim().split(/\s+/);
const WANTS = { dear: 'the one that costs the most Effort', rare: 'the rarest', guard: 'a Guard card, if there is one', curse: 'a Curse, if there is one', yours: 'one of your own schools, if there is one', cheap: 'the one that costs the least Effort', company: 'a Companion, if there is one', hard: 'the one that deals the most damage', other: 'one of a school that is not yours, if there is one' };
const RIVALS = {
  'r-ingeld': { by: 'Ingeld', school: 'heavy', wants: 'dear', theme: l('backswing baggagetrain cleanstroke outlast vengeance pommel bulwark'), lines: {
    first: 'He is counting your party. It does not take him long.', again: 'He has slept since the last time. You can see that he has eaten, too.', last: 'He has the land now, and stands on it. All that is missing is your head.', took: 'You had no use for it. I have.' } },
  'r-yrsa': { by: 'Yrsa', school: 'bleed', wants: 'rare', theme: l('deepcut slowbruise deadonfeet outlast secondpass shallowgrave knee'), lines: {
    first: 'She has been walking behind you since the morning.', again: 'She wears your old glove. You had not missed it.', last: 'She does not ask for the purse this time.', took: 'Somebody left this lying.' } },
  'r-faucane': { by: 'Faucane', school: 'counter', wants: 'guard', theme: l('vowshield dropshield shieldarm shallowgrave bulwark twin outlast'), lines: {
    first: 'He has swept the ground where you are going to stand.', again: 'He remembers every stroke of the last time, and says so.', last: 'He has put his coat on a nail. He means to stay.', took: 'You permit? Thank you.' } },
  'r-gwinoss': { by: 'Gwinoss', school: 'curse', wants: 'curse', theme: l('hex spite feed nameit overlook murmur'), lines: {
    first: 'She has your name on a scrap of paper. She has spelled it right.', again: 'There are more knots in the thread than last time.', last: 'The thread goes once round the house, and the end is in her hand.', took: 'I shall need that for the seventh knot.' } },
  'r-basilene': { by: 'Basilene', school: 'faith', wants: 'yours', theme: l('psalm vowshield martyr tithe fairstroke lickwounds vengeance'), lines: {
    first: 'She asks whether you have eaten. Then she takes up the rod.', again: 'She has prayed for you since. It has not changed her mind.', last: 'Two graves are open behind her. She does not say which is whose.', took: 'It was yours. You put it down. I am glad.' } },
  'r-torga': { by: 'Torga', school: 'quick', wants: 'cheap', theme: l('twin whirl secondpass thirdcut acrosstheice nick lunge'), lines: {
    first: 'You see her tracks before you see her. They run beside yours.', again: 'She has not slept, and it has not slowed her.', last: 'No tracks at all. She has been standing there since last night.', took: 'You drop things.' } },
  'r-pravel': { by: 'Pravel', school: 'company', wants: 'company', theme: l('firstblow fairstroke vowshield vengeance baggagetrain lunge'), lines: {
    first: 'Four men, and they have already agreed who takes your boots.', again: 'One of the three is new. The coat is the old one.', last: 'They hold the gate in two ranks, as it is written in the drill.', took: 'Enter it in the book. Found, one.' } },
  'r-hask': { by: 'Hask', school: 'blood', wants: 'hard', theme: l('scab clench reckoning bareteeth lickwounds tithe'), lines: {
    first: 'There is earth under his nails, and it is fresh.', again: 'The last wound you gave him has closed. He is angry about it.', last: 'He has dug the hole himself this time, and made it wide enough for two.', took: 'It hurts to hold. Good.' } },
  'r-lamidor': { by: 'Lamidor', school: 'foul', wants: 'other', theme: l('elbowknee pommel slowbruise gash twin deepcut murmur'), lines: {
    first: 'He has poured two cups, and drinks from neither.', again: 'He was so worried about you. He has asked everybody where you were.', last: 'He keeps this house now. The former owner had a weak stomach.', took: 'Shall I carry that for you? There.' } },
};
// ---- THE YEAR ----
//   YEARS    { [id]: name, rule (one line a rule), line (out of a chronicle: design/writing/lines/x4f.json has the original), terms (fight.js) }. What a Year does outside of a fight stands in x4f.js under its id.
const YEARS = {
  hungry: { name: 'The Hungry Year', rule: 'Each enemy you slay heals you by [+2] **Health**\nA rest at a camp heals half as much', line: 'There was very great hunger, and corn so dear as no man remembered before.' },
  war: { name: 'The Year of Castent’s War', rule: 'In round 1 you have [+1] **Effort** and draw [1] more card\nFrom round 6 on, the enemy plays [1] more card each round', line: 'There was soon tribulation in the land, for every man that might soon robbed another.', terms: { early: { effort: 1, draw: 1 }, late: { from: 6, pace: 1 } } },
  still: { name: 'The Still Year', rule: 'You keep the cards in your hand when a round ends (up to [8] cards)\nYou draw [4] cards each round', line: 'You might go a whole day’s journey, and never find a man sitting in a town, nor the land tilled.', terms: { keepHand: true, hand: 4 } },
  penny: { name: 'The Year of Kervan’s Penny', rule: 'Everything that is sold costs a quarter less\nAfter each lord you lose a third of your coin', line: 'The penny was so bad that a man who had a pound at a market could not exchange twelve pence of it for anything.' },
  truce: { name: 'The Truce of Fulm', rule: 'If you let an enemy go, you heal [+4] **Health** and regain [+1] **Nerve**\nIf you slay an enemy that has broken, a **Guilt** is added to your deck', line: 'He made a truce with the people, and they gave him hostages.' },
  nights: { name: 'The Year of Long Nights', rule: 'At a camp you do two things, and not one\nBeating a lord does not heal you', line: 'Neither light, nor orb, nor anything at all of it was seen.' },
  tides: { name: 'The Year of the Great Ebb', rule: 'In rounds 1, 3, 5, and so on, you have [+1] **Effort**\nIn rounds 2, 4, 6, and so on, you have [-1] **Effort**', line: 'There was so great an ebb of the tide everywhere in one day, as no man remembered before.', terms: { tide: 1 } },
  winter: { name: 'The Year Without Summer', rule: 'Up to [5] of your **Guard** stay when a round ends\nUp to [5] of the enemy’s **Guard** stay as well', line: 'The fowls and fishes perished through much cold and hunger.', terms: { linger: 5 } },
};

// ---- THE BEGINNING ----
//   BEGIN    { id, name, schools, in: the 3 cards that come. For each Guard card among them a Guard leaves the starting deck, for each other card a Strike }
const BEGIN = [
  { id: 'gloves', name: 'A Skinner’s Gloves', schools: ['bleed'], in: l('gash openhim followblood') },
  { id: 'snare', name: 'Wire and Patience', schools: ['bleed'], in: l('nick lethimcome bloodfloor') },
  { id: 'axe', name: 'Askmund’s Long Axe', schools: ['heavy'], in: l('hew followthrough bracehaft') },
  { id: 'needles', name: 'Kesta’s Needles', schools: ['quick'], in: l('twin leftright jab') },
  { id: 'pins', name: 'Nine Pins in a Cloth', schools: ['curse'], in: l('murmur tally wardsign') },
  { id: 'hand', name: 'The Open Hand', schools: ['blood'], in: l('redhand clench bitedown') },
  { id: 'psalter', name: 'Half a Psalter', schools: ['faith'], in: l('psalm response rebuke') },
  { id: 'wait', name: 'What Ryska Taught', schools: ['nerve'], in: l('coiled stillness coldeye') },
  { id: 'door', name: 'Stenmund’s Door', schools: ['counter'], in: l('catch shieldrim dropshield') },
  { id: 'hood', name: 'The Hood of Valderent', schools: ['fear'], in: l('stare rout loom') },
  { id: 'men', name: 'Two of Sunnard’s Men', schools: ['company'], in: l('hiredspear torchbearer whistle') },
  { id: 'vow', name: 'Oswulf’s Vow', schools: ['oath'], in: l('fairstroke vowshield firstblow') },
  { id: 'sleeve', name: 'Something up the Sleeve', schools: ['foul'], in: l('sand kidney somebodyelse') },
  { id: 'book', name: 'The Book of Guards', schools: ['tempo'], in: l('seenbefore anticipate takeopening') },
  { id: 'term', name: 'A Term with Umbrent', schools: ['loft'], in: l('lo_point cometoguard tapstep') },
  { id: 'stone', name: 'The Third Stone', schools: ['rite'], in: l('nr_thorn blackewe nr_hide') },
  { id: 'kb-cup', name: 'Four Bones and a Cup', schools: ['bones'], in: l('kb_number kb_behind kb_turn') },   // EXPANSION 5c
  { id: 'wf-shirt', name: 'Bodvik’s Other Shirt', schools: ['wolf'], in: l('ws_skin ws_knife ws_fold') },   // WOLFSKIN B
];

// ---- THOSE WHO COME BACK ----
//   BACK     { [enemy]: [whose given name it is, the 3 cards of yours they play if they stand beside you] }: single people who can break. Nobody else has a name to come back by
const BACK = { knifeman: ['m', l('cutandgone worry backhand')], champion: ['m', l('overhand shove hold')], tallowmaker: ['m', l('slowbruise layiton buymoment')], footpad: ['m', l('quick bootknife backoff')], 'relic-thief': ['m', l('rebuke giveground quick')], deserter: ['m', l('redhand outlast knee')], thresher: ['m', l('hew overhand brace')], poacher: ['m', l('hamstring nick pickmoment')], fletcher: ['m', l('gash keepdistance hamstring')], kinsman: ['m', l('inandout parry lunge')], fevered: ['m', l('headbutt scab lastofit')], summoner: ['m', l('sizeup feelout tell')], sineater: ['m', l('psalm mortify dirge')], canonsman: ['m', l('rebuke anticipate psalm')], leper: ['m', l('illwish stare giveground')], falsepilgrim: ['m', l('shank sand psalm')], shroudweaver: ['f', l('pins wardsign murmur')] };

// ---- THINGS TO CARRY ----
//   LOADS    { [card of design/cards/expansion-4f.js]: after (how many beaten lords later it pays), gives (what it pays, in words), fx (as effects), who (the one who asks you), asks }
const LOADS = {
  r4_chest: { after: 1, gives: '[34] coin', fx: [['coin', 34]], who: 'Hemmor, a clerk of the toll', asks: 'The road is watched, and so is he. Nobody watches you.' },
  r4_jaw: { after: 1, gives: 'Maximum **Health** [+3]', fx: [['max', 3]], who: 'Sister Celetis of the priory', asks: 'The saint is to leave before the lord hears that he is here.' },
  r4_bell: { after: 1, gives: 'You remove up to [2] cards', fx: [['remove', { n: 2, burden: true }]], who: 'The sexton of Escavent', asks: 'They melt bells here now. This one has been under his bed since the spring.' },
  r4_letter: { after: 2, gives: '1 of [3] cards, Rare or better', fx: [['cards', { n: 3, tier: [2, 3], title: 'What Halmesse sends back' }]], who: 'A rider without a horse', asks: 'The horse is dead, and the letter is late already.' },
  r4_lamp: { after: 2, gives: 'You upgrade up to [2] cards', fx: [['upgrade', { n: 2 }]], who: 'Lowena, who keeps the light', asks: 'She has carried it as far as her feet would go.' },
  r4_seed: { after: 2, gives: '1 of [2] pieces of gear, Rare or better', fx: [['gears', { n: 2, tier: [2, 3], title: 'What the dry farms give' }]], who: 'Two farmers and a sack', asks: 'Beyond the second lord there is earth, and nothing to put into it.' },
};

// ---- THE BARGAIN AFTER A LORD ----
//   BARGAINS { [id]: name, who, gives (words), now (effects), price (words), and when it falls, due: 'lord' (in the fight with the next lord: lvl levels, pace cards more), 'after' (fx, once the next lord is beaten), 'coin' (the next n fights), 'cards' (the next n fights that would pay cards) }
const BARGAINS = {
  edge: { name: 'Both Edges', who: 'A whetstone woman', gives: 'You upgrade [2] cards of your choice', now: [['upgrade', { n: 2 }]], price: 'The next lord is [2] levels higher', due: 'lord', lvl: 2 },
  rare: { name: 'The Closed Box', who: 'A man who does not sit down', gives: 'You choose 1 of [3] cards, Legendary', now: [['cards', { n: 3, tier: [3, 3], title: 'Out of the closed box' }]], price: 'When the next lord is beaten: maximum **Health** [-4]', due: 'after', fx: [['max', -4]] },
  gear: { name: 'On Loan from the Dead', who: 'A widow with four keys', gives: 'You choose 1 of [3] pieces of gear, Rare or better', now: [['gears', { n: 3, tier: [2, 3], title: 'On loan from the dead' }]], price: 'The next [4] fights pay no coin', due: 'coin', n: 4 },
  whole: { name: 'New Blood', who: 'A leech with clean hands', gives: 'You heal all your **Health**\nMaximum **Health** [+4]', now: [['max', 4], ['heal', 999]], price: 'When the next lord is beaten: [2] **Doubt** are added to your deck', due: 'after', fx: [['burden', 'doubt', 2]] },
  clean: { name: 'The Long Night Off', who: 'Somebody who buys habits', gives: 'You remove [3] cards of your choice', now: [['remove', { n: 3, burden: true }]], price: 'The next lord plays [1] more card each round', due: 'lord', pace: 1 },
  purse: { name: 'Money Without a Face', who: 'A hand under a table', gives: 'You get [60] coin', now: [['coin', 60]], price: 'The next [2] fights that would let you choose a card do not', due: 'cards', n: 2 },
  // WOLFSKIN B: what is healed is written down in the debt (`healed`), and the next lord has it as Health
  'wf-wounds': { name: 'Your Wounds, in Good Hands', who: 'Two sisters who do not heal each other', gives: 'After each fight before the next lord, you heal up to [7] of the **Health** which that fight cost you', now: [], price: 'The next lord has [1] more **Health** for each **Health** you healed this way', due: 'lord', mends: 7 },
};

// ---- LATE HARDSHIPS ----
//   HARDSHIPS { [id]: name, rule, deed (what lifts it), need (how often, 1 where it is missing) }. What each does, and when its deed is done, stands in x4f.js under its id.
const HARDSHIPS = {
  rust: { name: 'Rust', rule: 'Your first attack each round deals [-3] damage', deed: 'Upgrade a card' },
  foot: { name: 'The Bad Foot', rule: 'You draw [2] fewer cards in round 1', deed: 'Rest at a camp' },
  warned: { name: 'They Are Warned', rule: 'Every enemy starts with [10] **Guard**', deed: 'Win a fight within [4] rounds' },
  price: { name: 'A Price on Your Head', rule: 'Every enemy plays [1] more card in rounds 1 and 2', deed: 'Let an enemy go' },
  water: { name: 'Bad Water', rule: 'After each fight you lose [2] **Health**', deed: 'Buy something from anybody' },
  whisper: { name: 'What They Say About You', rule: 'Fights pay half the coin', deed: 'Win a fight in which you lose no more than [3] Health' },
  sleep: { name: 'No Sleep', rule: 'A rest at a camp heals nothing', deed: 'Slay [3] enemies', need: 3 },
  voice: { name: 'The Voice from Ulsk', rule: 'You start each fight with [4] **Hex** on you', deed: 'Remove a card from your deck' },
};

// ---- THE BET WITH THE RIVAL ----
//   BETS     { [id]: name, ask({n}) (what you must do), win and lose in words and as effects: the rival names a stake of its own for each }
const BETS = {
  rounds: { name: 'Who is faster', win: '1 of [3] cards out of {by}’s deck, upgraded', lose: '{by} takes [1] card of yours, the rarest' },
  health: { name: 'Who bleeds less', win: '1 of [2] pieces of gear, Uncommon or better', lose: 'You pay [30] coin, or all you have' },
  clean: { name: 'Who plays fewer cards', win: 'You remove [1] card and upgrade [1]', lose: 'A **Doubt** is added to your deck' },
};

const api = { WANTS, RIVALS, YEARS, BEGIN, BACK, LOADS, BARGAINS, HARDSHIPS, BETS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.X4FData = api;
})(typeof self !== 'undefined' ? self : this);
