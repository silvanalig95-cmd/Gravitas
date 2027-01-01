// An Ordeal: "Give me the sword". An opening of the sworn, the stonekeeper, the reliccarver, and the boundswalker, and later for everybody.
// After The Waking of Angantheow, in Corpus Poeticum Boreale by Gudbrand Vigfusson and F. York Powell, 1883, volume 1. The form is told in README.md beside this file.
const WAKING = 'Corpus Poeticum Boreale, by Gudbrand Vigfusson and F. York Powell, 1883, volume 1, The Waking of Angantheow';
const BLADE = { edge: 3, name: 'Tyrfing', rule: 'Each of your attacks deals [3] more damage.', what: 'rule of this fight' };
module.exports = {
  id: 'give-me-the-sword', kind: 'opening', hero: ['sworn', 'stonekeeper', 'reliccarver', 'boundswalker'], later: 'run', title: 'Give me the sword', asks: 'Your dead father keeps a sword that you need. He does not want you to have it.', art: 'ordeal-give-me-the-sword|barrow-door',
  cast: {
    barrow: { place: 'shrine', days: [2, 5] },
    kin: { place: 'town', days: [3, 6], from: 'barrow' },
  },
  truth: { ask: 'Why did he take the sword into his grave?', of: { kin: 'It kills the family of whoever carries it.', blood: 'Once it is drawn, it has to kill before it goes back.', smith: 'It was stolen from the smith who made it, and he wants it back.' } },
  measure: { form: 'store', name: 'What Tyrfing has drunk', unit: 'cup', from: 4, most: 9 },
  facts: [{ if: 'flag:sword', say: 'You carry Tyrfing. It has [{measure}] cups of blood in it.' }],
  rules: [
    { if: 'flag:sword', terms: BLADE, say: 'You fight with Tyrfing. In every fight each of your attacks deals [3] more damage.' },
    { if: 'flag:sword', on: 'win', fx: [['measure', 3, 'from a fight you won']], say: 'Each fight you win gives the sword [3] cups to drink.', g: { on: 'slain', fx: [['measure', 3, 'from an enemy you killed']], say: 'Each enemy you kill gives the sword [3] cups to drink. One you let go gives it nothing.' } },
    { if: 'flag:sword,measure=0', on: ['road', 'town'], fx: [['body', -6]], say: 'The sword is dry. At each place you come to, it drinks from your hand. You lose [6] Health.', g: { say: 'The sword is dry. At each step that is no fight and no camp, it drinks from your hand. You lose [6] Health.' } },
    { if: 'flag:sword,measure>0', on: ['road', 'town'], fx: [['measure', -1, 'dried on the blade']], say: 'At each place you come to, the sword needs [1] cup. If there is none, you lose [6] Health.', g: { say: 'At each step that is no fight and no camp, the sword needs [1] cup. If there is none, you lose [6] Health.' } },
    { say: 'If you learn why he took it into his grave before you reach {kin}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'barrow',
  steps: {
    barrow: { goal: 'Your father lies in his barrow in {barrow} with his sword, Tyrfing. You need it. Go and ask him for it.', at: 'barrow',
      passage: { text: '“Awake, O Angantheow! Give me the sharp blade that the Dwarves smithied out of the cairn. It avails you nought to hide it.” “Neither father nor son buried me, nor any others of my kin, but it was my foemen that laid me in my cairn. The slayer of Hialmar lies under my shoulders. It is all wrapped about with fire.”',
        original: 'Awake, O Angantheow! … Give me the sharp blade that the Dwarves smithied out of the cairn. It avails thee nought to hide it. … Neither father nor son buried me, nor any others of my kin, but it was my foemen that laid me in my cairn … The slayer of Hialmar lies under my shoulders. It is all wrapped about with fire.', source: WAKING },
      choices: [
        { say: 'Take it from him', does: ['You fight **Your Father**', 'If you win, carry Tyrfing to your kin in {kin}'], fight: { foe: 'wight', name: 'Your Father', win: [['flag', 'sword']] }, to: 'carry' },
        { say: 'Stand in the fire and ask again', does: ['You lose [9] Health', 'You lose [2] Nerve', 'He gives you Tyrfing. Carry it to your kin in {kin}'], fx: [['body', -9], ['nerve', -2], ['flag', 'sword']], to: 'carry' },
      ] },
    carry: { goal: 'Carry Tyrfing to your kin in {kin}. They know why your father took it with him.', at: 'kin', tells: true, next: { kin: 'brother', blood: 'drawn', smith: 'smith' },
      passage: { text: '“You little know, my daughter, at what you rejoice. This Tyrfing, if you will believe me, shall be the destruction of all your race. You shall own it, and enjoy it long. But keep it always sheathed, this slayer of Hialmar. Touch not the edges, there is poison on both of them. This doomer of men is worse than a plague.”',
        original: 'Thou little knowest, my daughter, at what thou rejoicest … This Tyrfing, if thou wilt believe me, shall be the destruction of all thy race. … Thou shalt own it, and enjoy it long; but keep it aye sheathed, this slayer of Hialmar; touch not the edges, there is poison on both of them; this Doomer of men is worse than a plague.', source: WAKING } },
    brother: { goal: 'Your brother runs to meet you in {kin}, and the sword comes out of its sheath by itself.', at: 'kin', choices: [
      { say: 'Hold the blade with your hands', does: ['You lose [8] Health', 'He lives. Carry Tyrfing back to {barrow}'], fx: [['body', -8]], to: 'back' },
      { say: 'Let it have him', does: ['Your Ordeal ends: “It drank from your own house”'], to: 'end:kinend' },
      { say: 'Turn around and ride away', does: ['You never see your family again', 'Your Ordeal ends: “You kept it”'], to: 'end:kept' },
    ] },
    drawn: { goal: 'You draw the sword to show it to your kin in {kin}. It does not go back into the sheath.', at: 'kin', choices: [
      { say: 'Kill the old dog with it', does: ['You lose [3] Nerve', 'It goes back. Carry Tyrfing to {barrow}'], fx: [['nerve', -3]], to: 'back' },
      { say: 'Let it choose', does: ['It chooses your uncle', 'Your Ordeal ends: “It drank from your own house”'], to: 'end:kinend' },
      { say: 'Ride away with it, still drawn', does: ['Your Ordeal ends: “You kept it”'], to: 'end:kept' },
    ] },
    smith: { goal: 'The smith who made Tyrfing sits in your mother’s kitchen in {kin}. He has waited there for three generations.', at: 'kin', choices: [
      { say: 'Pay him for it, late', does: ['You pay [24] coin', 'He tells you to bury it. Carry Tyrfing back to {barrow}'], fx: [['coin', -24]], to: 'back' },
      { say: 'Refuse', does: ['You fight **The Smith Who Made It**', 'If you win, carry Tyrfing back to {barrow}, or keep it'], fight: { foe: 'summoner', name: 'The Smith Who Made It' }, to: 'paid' },
      { say: 'Give him a cousin instead', does: ['He takes one away with him', 'Your Ordeal ends: “It drank from your own house”'], to: 'end:kinend' },
    ] },
    paid: { goal: 'The smith lies on the kitchen floor. Tyrfing is yours now, and nobody else will ever come to ask for it.', at: 'kin', choices: [
      { say: 'Bury it all the same', does: ['Carry Tyrfing back to {barrow}'], to: 'back' },
      { say: 'Keep it', does: ['Your Ordeal ends: “You kept it”'], to: 'end:kept' },
    ] },
    back: { goal: 'Carry Tyrfing back to your father in {barrow}, and lay it under his shoulders.', at: 'barrow', choices: [
      { say: 'Go in with it', does: ['Your hand does not open. You fight **The One Who Carries It**', 'It has [2] more Health for each cup the sword has drunk'], fight: { foe: 'mirror', name: 'The One Who Carries It', last: true, lvl: 0, terms: BLADE, each: { per: 'measure', term: 'extraBody', n: 2 } }, to: 'end' },
      { say: 'Keep it after all', does: ['Your Ordeal ends: “You kept it”'], to: 'end:kept' },
    ] },
  },
  beats: [
    { id: 'shepherd', when: 'road', always: true, goal: 'A shepherd drives his flock away from the barrow, and he runs. He says that the hill burned again last night.',
      passage: { text: '“Foolish I hold him that will come hither alone in the dark night. Fires are flitting, grave-mounds are opening, field and fen are ablaze. Let us run harder.” “Let us not be frightened by such snortings, though fires be ablaze all over the island.”',
        original: 'Foolish I hold him that will come hither alone in the dark night: fires are flitting, grave-mounds are opening, field and fen are ablaze. Let us run harder.—Quoth Herwor; Let us not be frightened by such snortings [of the flame}, though fires be ablaze all over the island.', source: WAKING },
      choices: [
        { say: 'Run with him, and ask', does: ['You lose [3] Health', 'One wrong answer to why he took the sword is ruled out'], fx: [['body', -3], ['clue']], out: { kin: 'smith', blood: 'kin', smith: 'blood' } },
        { say: 'Take a sheep that he forgot', does: ['You heal [5] Health', 'You lose [1] Nerve'], fx: [['heal', 5], ['nerve', -1]] },
      ] },
    { id: 'hum', when: 'camp', any: true, always: true, if: 'flag:sword', goal: 'Tyrfing hums in its sheath at night. It wants something warm.', choices: [
      { say: 'Cut your own arm', does: ['You lose [5] Health', 'The sword gains [2] cups'], fx: [['body', -5], ['measure', 2, 'from your own arm']] },
      { say: 'Read the letters on the blade', does: ['You lose [2] Nerve', 'One wrong answer to why he took the sword is ruled out'], fx: [['nerve', -2], ['clue']], out: { kin: 'blood', blood: 'smith', smith: 'kin' } },
      { say: 'Bury it until morning', does: ['The sword loses [2] cups', 'You gain [2] Nerve'], fx: [['measure', -2, 'lost to the earth'], ['nerve', 2]] },
    ] },
    { id: 'champion', when: 'road', any: true, if: 'flag:sword', goal: 'A man bars the road. He wants to see if the sword is as good as the songs.', choices: [
      { say: 'Show him', does: ['You fight **The Hedge Knight**'], fight: { foe: 'hedgeknight' } },
      { say: 'Tell him to walk on', does: ['You lose [2] Nerve'], fx: [['nerve', -2]] },
      { say: 'Let him hold it for a moment', does: ['The sword gains [2] cups', '**Guilt** is added to your deck'], fx: [['measure', 2, 'from a man who wanted to hold it'], ['burden', 'guilt']] },
    ] },
    { id: 'offer', when: 'town', any: true, if: 'flag:sword', goal: 'A lord’s man in {here} has heard what you carry. He lays coin on the table and does not count it.', choices: [
      { say: 'Hire the sword out for a night', does: ['You gain [26] coin', 'It comes back with [3] cups more', '**Shame** is added to your deck'], fx: [['coin', 26], ['measure', 3, 'from a night in {here}'], ['burden', 'shame']] },
      { say: 'Push the coin back', does: ['You gain [1] Nerve'], fx: [['nerve', 1]] },
    ] },
    { id: 'aunt', when: 'half', any: true, goal: 'Your father’s sister meets you on the road. She has walked three days to say one thing to you.', choices: [
      { say: 'Let her tell it slowly', does: ['She eats all your bread. You lose [2] Health', 'One wrong answer to why he took the sword is ruled out'], fx: [['body', -2], ['clue']], out: { kin: 'blood', blood: 'kin', smith: 'kin' } },
      { say: 'Take her home on a cart', does: ['You pay [6] coin', 'You gain [3] Nerve'], fx: [['coin', -6], ['nerve', 3]] },
    ] },
    { id: 'widow', when: 'night', any: true, goal: 'A woman asks you for your name. Then she tells you how your father killed her husband, and with which hand.', choices: [
      { say: 'Listen to all of it', does: ['You lose [2] Nerve', 'She gives you what he left on the field. You gain [12] coin'], fx: [['nerve', -2], ['coin', 12]] },
      { say: 'Say that it was a fair fight', does: ['She throws a stone. You lose [4] Health'], fx: [['body', -4]] },
    ] },
  ],
  ends: {
    sleeps: { when: 'measure>=0', title: 'He sleeps now', name: 'He Sleeps', rule: '**Between Life and Death** keeps you alive for a round, and then you hit back.', life: 'Took Tyrfing from a dead father in {barrow}, and gave it back.',
      passage: { text: '“Surely I felt between life and death, when the fires were burning all about me.”', original: 'Surely I felt between Life and Death when the fires were burning all about me!', source: WAKING },
      changes: ['You gain the trait **He Sleeps** and its card **Between Life and Death**', 'Your maximum Nerve rises by [1]'], fx: [['trait', 'q4-he-sleeps']] },
    kept: { when: 'named', title: 'You kept it', name: 'The Last to Carry It', rule: '**Tyrfing** deals great damage, and takes [4] of your Health each time.', life: 'Took Tyrfing from a dead father in {barrow}, and carries it.',
      changes: ['You gain the trait **The Last to Carry It** and its card **Tyrfing**'], fx: [['trait', 'q4-last-to-carry-it']] },
    kinend: { when: 'named', title: 'It drank from your own house', name: 'The End of Your Kin', rule: '**Poison on Both Edges** gives the enemy Hex and Bleed, and costs you Health.', life: 'Carried Tyrfing home to {kin}. There is no family there now.',
      changes: ['You gain the trait **The End of Your Kin** and its card **Poison on Both Edges**', 'Your maximum Health falls by [2]', '**Dread** is added to your deck'], fx: [['trait', 'q4-the-end-of-your-kin'], ['burden', 'dread']] },
  },
};
