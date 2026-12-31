// An Ordeal: "Who paid?", an opening of the Sellsword (design/world/living/DRIVES.md, section 2). The form is told in README.md beside this file.
// The passage is after the ballad “The Children in the Wood” (1595), as printed in The Babes in the Wood, Project Gutenberg 19361.
module.exports = {
  id: 'who-paid', kind: 'opening', hero: 'sellsword', title: 'Who paid?', asks: 'Take Annik, whose father you killed, to her aunt.', art: 'ordeal-who-paid|the-child-at-the-gate', leaves: 'annik',
  cast: {
    aunt: { place: 'town', days: [5, 7] },
    court: { place: 'town', days: [2, 4], from: 'aunt' },
    abbey: { place: 'shrine', days: [2, 5], from: 'aunt' },
    yellow: { place: 'town', days: [2, 4], from: 'aunt' },
  },
  truth: { ask: 'Who paid you to kill Annik’s father?', of: { father: 'He paid for it himself.', aunt: 'Annik’s aunt paid.', wrong: 'A merchant paid, and he meant another man.' } },
  measure: { form: 'collection', name: 'Annik has learned', unit: 'card' },
  companion: { id: 'annik', name: 'Annik', of: 'foul', plays: 1, more: 3 },
  facts: ['Annik has learned [{measure}] **Foul** cards. If she has [3] or more at the end, she stays with you.', 'Once in each fight, she plays one of them for no Effort.'],
  rules: [
    { say: 'In each fight, Annik learns the first **Foul** card you play that she does not know yet.' },
    { say: 'With [3] cards or more, she plays [2] cards in the last fight.' },
    { say: 'If you learn who paid before you reach {aunt}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'aunt',
  steps: {
    aunt: { goal: 'Take Annik to her aunt in {aunt}.', at: 'aunt', tells: true, next: { father: 'debt', aunt: 'guards', wrong: 'merchant' },
      passage: { text: 'Two of you were paid to kill Annik’s father, and her as well. When he was dead, she rode with you and talked pleasantly the whole way, and your heart relented. The other was harder of heart, and swore to do what he had been paid for. So you fell to strife, and fought about the child’s life. You killed him there, in a wood where nobody goes, and then you took her by the hand.',
        original: 'They prate and prattle pleasantly As they rode on the waye, To those that should their butchers be … So that the pretty speeche they had, Made murderers\' heart relent … Yet one of them, more hard of heart, Did vow to do his charge, Because the wretch, that hired him, Had paid him very large. The other would not agree thereto, So here they fell to strife; With one another they did fight, About the children\'s life: And he that was of mildest mood, Did slaye the other there, Within an unfrequented wood … He took the children by the hand.', source: 'The Babes in the Wood, a ballad of 1595, Project Gutenberg 19361' } },
    // her father paid
    debt: { goal: 'Annik’s father paid you himself. She inherits his debt, unless a court rules that he was murdered.', at: 'aunt', choices: [
      { say: 'Confess to the murder in court', does: ['Go to {court}, {court.days} away, and win a fight there', 'Afterwards you are hunted for murder'], to: 'court' },
      { say: 'Pay the debt', does: ['You pay [40] coin'], fx: [['coin', -40]], to: 'end' },
      { say: 'Hand Annik over to the lender', does: ['You gain [30] coin', 'Your Ordeal ends: “Paid in full”'], fx: [['coin', 30]], to: 'end:money' },
    ] },
    court: { goal: 'Go to {court} and win the fight at the court.', at: 'court', choices: [
      { say: 'Fight', does: ['You fight **The Lord’s Champion**', 'You cannot play **Foul** cards in this fight. Annik can', 'If you win, you are hunted for murder'], fight: { foe: 'trialchampion', last: true, win: [['hunted', 'foul', { did: 'confessed to a murder in court' }]] }, to: 'end' },
    ] },
    // her aunt paid
    guards: { goal: 'Annik’s aunt paid you. She does not want the child in her house.', at: 'aunt', choices: [
      { say: 'Take Annik away by force', does: ['You fight **The Men-at-Arms**', 'Then bring Annik to the shrine in {abbey}, {abbey.days} away'], fight: { foe: 'men-at-arms', last: true }, to: 'abbey' },
      { say: 'Give back what you were paid', does: ['You pay [25] coin', 'Then bring Annik to the shrine in {abbey}, {abbey.days} away'], fx: [['coin', -25]], to: 'abbey' },
      { say: 'Leave Annik with her aunt', does: ['You gain [30] coin', 'Your Ordeal ends: “Paid in full”'], fx: [['coin', 30]], to: 'end:money' },
    ] },
    abbey: { goal: 'Bring Annik to the shrine in {abbey}.', at: 'abbey', next: 'end' },
    // the wrong man
    merchant: { goal: 'The merchant who paid you meant another man, and he wants his money back.', at: 'aunt', choices: [
      { say: 'Refuse', does: ['You fight **The Halberdiers**'], fight: { foe: 'halberdiers', last: true }, to: 'end' },
      { say: 'Give the money back', does: ['You pay [25] coin'], fx: [['coin', -25]], to: 'end' },
      { say: 'Kill the man he meant', does: ['Go to {yellow}, {yellow.days} away, and win a fight there', 'Then you gain [30] coin, and Annik learns [2] **Foul** cards of your choice'], to: 'yellow' },
    ] },
    yellow: { goal: 'Go to {yellow} and win the fight against the man the merchant meant.', at: 'yellow', choices: [
      { say: 'Fight', does: ['You fight **The Duellist**', 'If you win, you gain [30] coin, and Annik learns [2] **Foul** cards of your choice'], fight: { foe: 'duellist', last: true, win: [['coin', 30], ['learn', { from: 'school', n: 2, how: 'in {yellow}' }]] }, to: 'end' },
    ] },
  },
  beats: [
    { id: 'first-night', when: 'night', always: true, goal: 'Annik asks when her father will follow.', choices: [
      { say: 'Say that he will follow soon', does: ['You heal [3] Health'], fx: [['heal', 3]] },
      { say: 'Tell her that he is dead', does: ['One wrong answer to who paid is ruled out', 'Annik plays no card in your next [2] fights'], fx: [['clue'], ['rests', 2]], out: { father: 'wrong', aunt: 'wrong', wrong: 'father' } },
    ] },
    { id: 'bridge', when: 'half', always: true, must: true, if: 'alive:r-yrsa', goal: 'Yrsa Eel-Knife was hired to take Annik from you.', choices: [
      { say: 'Refuse', does: ['You fight **Yrsa Eel-Knife**', 'If you yield, you lose up to [30] coin, and Annik stays with you'], fight: { foe: 'r-yrsa', yield: [['coin', -30]] } },
      { say: 'Pay her to say who paid you', does: ['You pay [10] coin', 'You learn who paid', 'The last fight is [1] level harder'], fx: [['coin', -10], ['answer'], ['harder', 1]] },
      { say: 'Hand Annik over', does: ['You gain [15] coin', 'Your Ordeal ends: “Paid in full”'], fx: [['coin', 15]], to: 'end:money' },
    ] },
    { id: 'coins', when: 'town', goal: 'A money-changer can tell where the coins of your pay come from.', choices: [
      { say: 'Ask him', does: ['You pay [4] coin', 'One wrong answer to who paid is ruled out'], fx: [['coin', -4], ['clue']], out: { father: 'aunt', aunt: 'father', wrong: 'aunt' } },
      { say: 'Do not ask', does: ['Nothing changes'] },
    ] },
    { id: 'innkeeper', when: 'town', any: true, goal: 'An innkeeper takes Annik for your daughter and offers you a free meal.', choices: [
      { say: 'Accept the meal', does: ['You heal [8] Health'], fx: [['heal', 8]] },
      { say: 'Say that she is not your daughter', does: ['You pay [3] coin', 'You gain [2] Nerve'], fx: [['coin', -3], ['nerve', 2]] },
    ] },
    { id: 'practice', when: 'camp', any: true, if: 'measure>=1', goal: 'Annik has taken your second knife and practises with it.', choices: [
      { say: 'Teach her', does: ['Choose [1] **Foul** card in your deck. Annik learns it'], fx: [['learn', { from: 'deck', how: 'which you taught her' }]] },
      { say: 'Take the knife away', does: ['Choose [1] card. Annik forgets it'], fx: [['forget', 1]] },
    ] },
  ],
  ends: {
    closed: { when: 'measure<3', title: 'Annik leaves', name: 'Owed Nothing', rule: 'You are no longer for hire. **Owed Nothing** deals more damage while you have less than [10] coin.', life: 'Brought Annik to safety, and she stayed there.',
      changes: ['You lose the trait **For Hire** and its card **Earn It**', 'You gain the trait **Owed Nothing**. Its card deals [9] damage, or [17] if you have less than [10] coin'], fx: [['untrait', 'for-hire'], ['trait', 'owed-nothing']] },
    late: { when: 'measure>=3', title: 'Annik stays', name: 'Annik stays', rule: 'In each fight, Annik plays [2] of her cards for no Effort, and she goes on learning yours.', life: 'Tried to leave Annik behind, and she came along.',
      changes: ['Annik is your follower. If you have no free place, your newest follower leaves', 'In each fight, she plays [2] of her cards for no Effort'], fx: [['joins', 'annik', 2]] },
    money: { when: 'named', title: 'Paid in full', name: 'Paid in Full', rule: '**Count It Twice** deals more damage the more coin you have. **Guilt** stays in your deck.', life: 'Handed Annik over for money.',
      changes: ['**Earn It** becomes **Count It Twice**. It deals up to [12] more damage for your coin instead of [6]', '**Guilt** is added to your deck, and nothing removes it', 'Later in this run, somebody attacks you with the cards that Annik learned'], fx: [['untrait', 'for-hire'], ['trait', 'paid-in-full'], ['later', 'comes-back', [8, 12]]] },
  },
  after: {
    'comes-back': { must: true, goal: 'A sellsword was hired by Annik to kill you. He knows the cards that she learned from you: {learned.annik}.', choices: [
      { say: 'Fight', does: ['You fight **Annik’s Sellsword**'], fight: { foe: 'footpad', name: 'Annik’s Sellsword', lvl: 2, terms: { deck: 'annik' } } },
      { say: 'Pay him to leave', does: ['You pay [30] coin', 'You gain [2] Nerve'], fx: [['coin', -30], ['nerve', 2]] },
    ] },
  },
};
