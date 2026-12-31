// Gravitas: what the ends of the second eight Ordeals leave on a character, and who goes on with you (expansion 4, part A). The form is that of x3o.js; build.js puts it into game.js in its block EXPANSION 4A.
//   terms   a rule of its own in each fight (run.js, EXPANSION 4A). With `rule`, the fight shows it in words
'use strict';
const TRAITS = [
  { id: 'q4-lots-are-burned', name: 'The Lots Are Burned', kind: 'reputation', from: null, ordeal: 'the-lot-has-fallen', card: 'q4-to-the-ground', line: 'They burned the bowl in the market place, and nobody said a word.', text: 'Adds **Thrown to the Ground** to your deck' },
  { id: 'q4-by-the-girdle', name: 'By the Girdle', kind: 'calling', from: null, ordeal: 'the-lot-has-fallen', card: 'q4-on-the-girdle', line: 'It walks behind you, and it looks at the sheep.', text: 'Adds **On the Girdle** to your deck' },
  { id: 'q4-in-your-place', name: 'In Your Place', kind: 'scar', from: null, ordeal: 'the-lot-has-fallen', card: 'q4-somebody-elses-lot', kit: { max: 2 }, line: 'You did not ask for a name.', text: 'Adds **Somebody Else’s Lot** to your deck\n**Maximum Health** [+2]' },
  { id: 'q4-nobody-let-go', name: 'Nobody Let Go', kind: 'calling', from: null, ordeal: 'they-cannot-stop-dancing', card: 'q4-hand-in-hand', line: 'They held on to one another, and to you.', text: 'Adds **Hand in Hand** to your deck' },
  { id: 'q4-paid-the-musicians', name: 'You Paid the Musicians', kind: 'calling', from: null, ordeal: 'they-cannot-stop-dancing', card: 'q4-the-musicians', line: 'They played until nobody was left standing.', text: 'Adds **The Musicians Are Paid** to your deck' },
  { id: 'q4-you-hear-it-too', name: 'You Hear It Too', kind: 'scar', from: null, ordeal: 'they-cannot-stop-dancing', terms: { answer: 3, name: 'You hear it too', rule: 'In every third round, the first attack card of each side happens [2] times.', what: 'your trait' }, line: 'Your foot moves when nobody plays.', text: '_In every fight:_ in every third round, the first attack card of each side happens [2] times' },
  { id: 'q4-in-good-earnest', name: 'In Good Earnest', kind: 'reputation', from: null, ordeal: 'the-piper-was-not-paid', kit: { price: -15 }, line: 'You are known for paying what was agreed.', text: 'Every price at a service [-15]%' },
  { id: 'q4-took-his-pipe', name: 'Took His Pipe', kind: 'calling', from: null, ordeal: 'the-piper-was-not-paid', card: 'q4-his-pipe', line: 'You have tried two notes on it, and only at sea.', text: 'Adds **His Pipe** to your deck' },
  { id: 'q4-kept-the-purse', name: 'Kept the Purse', kind: 'scar', from: null, ordeal: 'the-piper-was-not-paid', card: 'q4-the-towns-purse', line: 'It has the seal of a town on it.', text: 'Adds **The Town’s Purse** to your deck' },
  { id: 'q4-the-wall-stands', name: 'The Wall Stands', kind: 'calling', from: null, ordeal: 'the-wall-that-falls', card: 'q4-a-little-window', line: 'They left a hole in it, as high as her eyes, to remember it by.', text: 'Adds **A Little Window** to your deck' },
  { id: 'q4-empty-basket', name: 'The Empty Basket', kind: 'calling', from: null, ordeal: 'the-wall-that-falls', kit: { camp: 1 }, line: 'She turned it over in front of all of them.', text: 'Each night in camp heals [1] more Health' },
  { id: 'q4-she-laughed-first', name: 'She Laughed at First', kind: 'scar', from: null, ordeal: 'the-wall-that-falls', cards: ['q4-what-the-wall-holds', 'guilt'], line: 'She thought that it was a joke, until it reached her knees.', text: 'Adds **What the Wall Holds** to your deck\nAdds **Guilt** to your deck\n> Nothing removes this card' },
  { id: 'q4-did-not-let-go', name: 'Did Not Let Go', kind: 'scar', from: null, ordeal: 'hold-him-fast', card: 'q4-fear-me-not', line: 'You held him until he was cold.', text: 'Adds **Hold Me Fast** to your deck' },
  { id: 'q4-let-him-ride', name: 'Let Him Ride', kind: 'calling', from: null, ordeal: 'hold-him-fast', card: 'q4-every-seven-years', line: 'He looked back once. You have thought about it since.', text: 'Adds **Every Seven Years** to your deck' },
  { id: 'q4-a-blotted-book', name: 'A Blotted Book', kind: 'calling', from: null, ordeal: 'death-has-sent-for-you', card: 'q4-till-another-day', line: 'He turned the pages twice, and gave it back to you.', text: 'Adds **Till Another Day** to your deck' },
  { id: 'q4-another-mans-years', name: 'Another Man’s Years', kind: 'scar', from: null, ordeal: 'death-has-sent-for-you', card: 'guilt', kit: { max: 7 }, line: 'He was thirty, and had a cough.', text: '**Maximum Health** [+7]\nAdds **Guilt** to your deck\n> Nothing removes this card' },
  { id: 'q4-he-sleeps', name: 'He Sleeps', kind: 'calling', from: null, ordeal: 'give-me-the-sword', card: 'q4-between-life-and-death', kit: { nerve: 1 }, line: 'You closed the mound yourself, and put the turf back.', text: 'Adds **Between Life and Death** to your deck\nMaximum **Nerve** [+1]' },
  { id: 'q4-last-to-carry-it', name: 'The Last to Carry It', kind: 'calling', from: null, ordeal: 'give-me-the-sword', card: 'q4-tyrfing', line: 'It hums when somebody of your family writes to you.', text: 'Adds **Tyrfing** to your deck' },
  { id: 'q4-the-end-of-your-kin', name: 'The End of Your Kin', kind: 'scar', from: null, ordeal: 'give-me-the-sword', card: 'q4-both-edges', kit: { max: -2 }, line: 'You are the only one left who knows the name.', text: 'Adds **Poison on Both Edges** to your deck\n**Maximum Health** [-2]' },
  { id: 'q4-clean-and-paid', name: 'Clean and Paid', kind: 'calling', from: null, ordeal: 'the-green-coat', card: 'q4-half-a-ring', kit: { camp: 1 }, line: 'He had to fetch the water himself.', text: 'Adds **Half a Ring** to your deck\nEach night in camp heals [1] more Health' },
  { id: 'q4-two-for-one', name: 'Two for One', kind: 'scar', from: null, ordeal: 'the-green-coat', card: 'q4-two-souls', line: 'He thanked you, and that was the worst of it.', text: 'Adds **Two Souls for One** to your deck' },
  { id: 'q4-the-pocket', name: 'The Pocket', kind: 'reputation', from: null, ordeal: 'the-green-coat', kit: { spoils: 3, camp: -2 }, terms: { fear: 3 }, line: 'You have not combed your hair in seven years.', text: '_Every fight you win:_ **Coin** [+3]\n_At the start of every fight:_ the enemy has [3] **Fear**\nEach night in camp heals [2] less Health' },
];
const FOLLOWERS = [
  { id: 'q4-jelva', name: 'Jelva', tier: 1, who: 'camp-follower', from: null, ordeal: 'the-wall-that-falls', card: 'q4-bread-in-the-basket', line: 'She does not go back to a house with a wall.', text: 'Adds **Bread in the Basket** to your deck' },
  { id: 'q4-corrin', name: 'Corrin', tier: 2, who: 'hedge-knight', from: null, ordeal: 'hold-him-fast', card: 'q4-another-shape', line: 'He is seven years younger than he should be.', text: 'Adds **Another Shape** to your deck' },
  { id: 'q4-good-deeds', name: 'Good-Deeds', tier: 2, who: 'abbess', from: null, ordeal: 'death-has-sent-for-you', line: 'She walks upright now.', text: 'In each fight you may let her play [1] of her cards. It costs no Effort' },
];
const WORK = {
  'q4-jelva': { good: 'ahead', can: ['word', 'carry'], camp: ['forage+', 'mend'], home: ['body', 8] },
  'q4-corrin': { good: 'scout', can: ['delay', 'in'], camp: ['watch', 'train'], home: ['sites', 2] },
  'q4-good-deeds': { good: 'word', can: ['ahead'], camp: ['pray', 'mend'], home: ['mend', 'guilt'] },
};
module.exports = { TRAITS, FOLLOWERS, WORK };
