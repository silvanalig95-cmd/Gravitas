// An Ordeal: "The white bird", an opening. After "The Rime of the Ancient Mariner" by Samuel Taylor Coleridge, 1798, Project Gutenberg 151.
// The form is told in README.md beside this file.
const RIME = n => `The Rime of the Ancient Mariner by Samuel Taylor Coleridge, 1798, Project Gutenberg 151, part the ${n}`;
const DRINK = { say: 'Drink the salt water', does: ['You heal [10] Health', 'Your Ordeal ends: “The bird stays”'], fx: [['heal', 10]], to: 'end:stays' };
module.exports = {
  id: 'the-white-bird', kind: 'opening', later: 'inner', hero: ['deserter', 'penitent', 'huntsman'], title: 'The white bird', asks: 'You shot a white bird for no reason. Now you carry it around your neck.', art: 'ordeal-the-white-bird|fog-on-the-moor',
  cast: {
    water: { place: 'crossing', days: [3, 5] },
    hermit: { place: 'shrine', days: [2, 5], from: 'water' },
  },
  truth: { ask: 'What has to happen before the bird falls off?', of: { love: 'You have to love something alive, without being told to.', tell: 'You have to tell it to somebody who can forgive it.', dice: 'Nothing helps. Two of them threw dice for you, and one has won.' } },
  measure: { form: 'store', name: 'Water you can drink', unit: 'skin', from: 6, most: 8, zero: 'stays' },
  facts: ['You have [{measure}] skins of water. Outside the towns every well has turned to salt.', 'With [3] skins or more at the end, you keep your wits.'],
  rules: [
    { on: 'road', fx: [['measure', -1, 'a dry day']], say: 'At each place that is no town, you drink [1] skin of water.', g: { on: ['win', 'yield'], fx: [['measure', -1, 'you fought in the sun']], say: 'Each fight costs you [1] skin of water.' } },
    { on: 'town', fx: [['measure', 2, 'a well in a town']], say: 'Each time you come to a town, you fill [2] skins.', g: { fx: [['measure', 3, 'a well that is not salt']], say: 'At each market, keeper, and job you fill [3] skins.' } },
    { terms: { openDraw: 1 }, say: 'A wind blows on you alone. You start each fight with [1] more card in your hand, except the last one.' },
    { say: 'If you learn what makes the bird fall off before you reach {water}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'water',
  steps: {
    water: { goal: 'Go back to the water near {water}, where you shot the bird.', at: 'water', tells: true, next: { love: 'love', tell: 'tell', dice: 'dice' },
      passage: { text: 'Water, water, everywhere, and all the boards did shrink. Water, water, everywhere, nor any drop to drink. The very deep did rot. Yes, slimy things did crawl with legs upon the slimy sea. And every tongue, through utter drought, was withered at the root. We could not speak, no more than if we had been choked with soot.',
        original: 'Water, water, every where, And all the boards did shrink; Water, water, every where, Nor any drop to drink. The very deep did rot: O Christ! That ever this should be! Yea, slimy things did crawl with legs Upon the slimy sea. … And every tongue, through utter drought, Was withered at the root; We could not speak, no more than if We had been choked with soot.', source: RIME('second') } },
    love: { goal: 'Snakes swim in the still water near {water}. They shine blue, green, and black.', at: 'water',
      passage: { text: 'Within the shadow of the ship I watched their rich attire: blue, glossy green, and velvet black, they coiled and swam, and every track was a flash of golden fire. O happy living things! No tongue could say how beautiful they were. A spring of love gushed from my heart, and I blessed them without knowing it.',
        original: 'Within the shadow of the ship I watched their rich attire: Blue, glossy green, and velvet black, They coiled and swam; and every track Was a flash of golden fire. O happy living things! no tongue Their beauty might declare: A spring of love gushed from my heart, And I blessed them unaware', source: RIME('fourth') },
      choices: [
        { say: 'Kill what hunts them', does: ['You fight **The Thing Under the Ship**'], fight: { foe: 'weirthing', name: 'The Thing Under the Ship', last: true, lvl: 1 }, to: 'end' },
        { say: 'Sit down and watch them', does: ['You drink [3] skins of water', 'You lose [4] Nerve, because the dead sit beside you'], fx: [['measure', -3, 'you sat and watched the snakes'], ['nerve', -4]], to: 'end' },
        DRINK,
      ] },
    tell: { goal: 'Tell it to the hermit near {hermit}. The dead crew does not want you to.', at: 'hermit',
      passage: { text: '“Forgive me my sin, holy man!” The hermit crossed his brow. “Say quick,” he said, “I bid you say, what kind of man are you?” At once my whole body was wrenched with a woeful agony, which forced me to begin my tale. And then it left me free.',
        original: '“O shrieve me, shrieve me, holy man!” The Hermit crossed his brow. “Say quick,” quoth he, “I bid thee say-- What manner of man art thou?” Forthwith this frame of mine was wrenched With a woeful agony, Which forced me to begin my tale; And then it left me free.', source: RIME('seventh') },
      choices: [
        { say: 'Go in past the dead', does: ['You fight **The Dead Crew**'], fight: { foe: 'h-household', name: 'The Dead Crew', last: true, lvl: -1 }, to: 'end' },
        { say: 'Tell it to the dead first', does: ['You lose [6] Nerve', 'They let you go in'], fx: [['nerve', -6]], to: 'end' },
        DRINK,
      ] },
    dice: { goal: 'The one who won you waits on a wreck near {water}. Her skin is white, and her hair is yellow.', at: 'water',
      passage: { text: 'Her lips were red, her looks were free, her locks were yellow as gold. Her skin was as white as leprosy. She was the nightmare Life-in-Death, who makes the blood thick with cold. The bare wreck came alongside, and the two of them were throwing dice. “The game is done! I’ve won! I’ve won!” she said, and whistled three times.',
        original: 'Her lips were red, her looks were free, Her locks were yellow as gold: Her skin was as white as leprosy, The Night-Mare LIFE-IN-DEATH was she, Who thicks man’s blood with cold. The naked hulk alongside came, And the twain were casting dice; “The game is done! I’ve won! I’ve won!” Quoth she, and whistles thrice.', source: RIME('third') },
      choices: [
        { say: 'Take yourself back', does: ['You fight **The One Who Won You**'], fight: { foe: 'grave-bride', name: 'The One Who Won You', last: true, lvl: -1 }, to: 'end' },
        { say: 'Give her a part of you', does: ['You lose [5] maximum Health', 'She unties the bird'], fx: [['max', -5]], to: 'end' },
        DRINK,
      ] },
  },
  beats: [
    { id: 'shot', when: 'start', always: true, goal: 'A white bird followed you for nine days and ate from your hand. You shot it.',
      passage: { text: '“God save you! Why do you look like that?” “With my crossbow I shot the albatross.” I had done a hellish thing, and it would bring them woe, for they all said that I had killed the bird that made the wind blow. Then they all said that I had killed the bird that brought the fog and mist. It was right, they said, to kill such birds, that bring the fog and mist.',
        original: '“God save thee, ancient Mariner! From the fiends, that plague thee thus!-- Why look’st thou so?”--With my cross-bow I shot the ALBATROSS. … And I had done an hellish thing, And it would work ’em woe: For all averred, I had killed the bird That made the breeze to blow. … Then all averred, I had killed the bird That brought the fog and mist. ’Twas right, said they, such birds to slay, That bring the fog and mist.', source: RIME('first') + ' and part the second' },
      choices: [
        { say: 'Say that it brought the fog', does: ['You gain [2] Nerve', 'The others give you [1] skin of water less'], fx: [['nerve', 2], ['measure', -1, 'the others gave you less']] },
        { say: 'Say that you do not know why', does: ['You lose [2] Nerve', 'One wrong answer to what makes the bird fall off is ruled out'], fx: [['nerve', -2], ['clue']], out: { love: 'dice', tell: 'love', dice: 'tell' } },
      ] },
    { id: 'crew', when: 'half', always: true, must: true, goal: 'Dead men stand across the road, and all of them pull at one rope.',
      passage: { text: 'They groaned, they stirred, they all rose up, and did not speak, nor move their eyes. It would have been strange, even in a dream, to see those dead men rise. The body of my brother’s son stood by me, knee to knee. The body and I pulled at one rope, but he said nothing to me.',
        original: 'They groaned, they stirred, they all uprose, Nor spake, nor moved their eyes; It had been strange, even in a dream, To have seen those dead men rise. … The body of my brother’s son, Stood by me, knee to knee: The body and I pulled at one rope, But he said nought to me.', source: RIME('fifth') },
      choices: [
        { say: 'Cut the rope', does: ['You fight **The Men at the Rope**', 'If you yield, you lose [2] skins of water'], fight: { foe: 'drowned', name: 'The Men at the Rope', yield: [['measure', -2, 'the men at the rope took it']] } },
        { say: 'Pull with them until dark', does: ['You lose [6] Health'], fx: [['body', -6]] },
        { say: 'Pour water out for them', does: ['You lose [2] skins of water', 'They let you through'], fx: [['measure', -2, 'you poured it out for the dead']] },
      ] },
    { id: 'rain', when: 'camp', any: true, goal: 'You dream that the buckets are full of dew. When you wake up, it rains.',
      passage: { text: 'The buckets had stood on the deck for so long. I dreamt that they were filled with dew, and when I awoke, it rained. My lips were wet, my throat was cold, and all my clothes were damp. Surely I had drunk in my dreams, and still my body drank.',
        original: 'The silly buckets on the deck, That had so long remained, I dreamt that they were filled with dew; And when I awoke, it rained. My lips were wet, my throat was cold, My garments all were dank; Sure I had drunken in my dreams, And still my body drank.', source: RIME('fifth') },
      choices: [
        { say: 'Fill the skins', does: ['You fill [3] skins of water'], fx: [['measure', 3, 'it rained at night']] },
        { say: 'Lie there and drink', does: ['You heal [9] Health'], fx: [['heal', 9]] },
      ] },
    { id: 'guest', when: 'town', any: true, goal: 'Three guests are on their way to a wedding. You hold one of them by the sleeve.',
      passage: { text: 'He holds him with his skinny hand. “There was a ship,” he says. “Let go of me, you old greybeard!” At once he drops his hand. He holds him with his glittering eye. The wedding guest stands still, and listens like a child of three years. The wedding guest sits down on a stone. He cannot choose but hear.',
        original: 'He holds him with his skinny hand, “There was a ship,” quoth he. “Hold off! unhand me, grey-beard loon!” Eftsoons his hand dropt he. He holds him with his glittering eye-- The Wedding-Guest stood still, And listens like a three years child … The Wedding-Guest sat on a stone: He cannot chuse but hear', source: RIME('first') },
      choices: [
        { say: 'Tell him all of it', does: ['You lose [2] Nerve', 'One wrong answer to what makes the bird fall off is ruled out'], fx: [['nerve', -2], ['clue']], out: { love: 'tell', tell: 'dice', dice: 'love' } },
        { say: 'Go to the feast with him', does: ['You heal [5] Health', 'You fill [1] skin'], fx: [['heal', 5], ['measure', 1, 'a wedding']] },
      ] },
    { id: 'sail', when: 'road', goal: 'Something comes towards you over the flat land. It has sails, and there is no wind.', choices: [
      { say: 'Bite your arm and call out', does: ['You lose [3] Health', 'One wrong answer to what makes the bird fall off is ruled out'], fx: [['body', -3], ['clue']], out: { love: 'dice', tell: 'dice', dice: 'love' } },
      { say: 'Lie flat until it has passed', does: ['You lose [1] skin of water'], fx: [['measure', -1, 'you lay flat until it had passed']] },
    ] },
  ],
  ends: {
    fell: { when: 'measure>=3', title: 'The bird fell off', name: 'One of Three', rule: '**One of Three** is in your deck. It holds the enemy, and you draw a card.', life: 'Shot a white bird, and still tells people about it.',
      passage: { text: 'In the same moment I could pray, and from my neck the albatross fell off, and sank like lead into the sea. Since then, at an uncertain hour, that agony returns. I pass, like night, from land to land. I have strange power of speech. The moment I see his face, I know the man who must hear me.',
        original: 'The self same moment I could pray; And from my neck so free The Albatross fell off, and sank Like lead into the sea. … Since then, at an uncertain hour, That agony returns … I pass, like night, from land to land; I have strange power of speech; That moment that his face I see, I know the man that must hear me', source: RIME('fourth') + ' and part the seventh' },
      changes: ['You gain the trait **One of Three** and its card of the same name', '**One of Three**: the enemy is **Weakened** this round, and you draw [1] card'], fx: [['trait', 'one-of-three']] },
    parched: { when: 'measure<3', title: 'Seven days, seven nights', name: 'Seven Days, Seven Nights', rule: 'Your maximum Nerve is [2] higher. Your maximum Health is [3] lower.', life: 'Shot a white bird, and nearly died of thirst beside the water.',
      passage: { text: 'I closed my eyes, and kept them closed, and they beat like pulses, for the sky and the sea, and the sea and the sky, lay like a load on them, and the dead were at my feet. Seven days, seven nights, I saw that curse, and yet I could not die.',
        original: 'I closed my lids, and kept them close, And the balls like pulses beat; For the sky and the sea, and the sea and the sky Lay like a load on my weary eye, And the dead were at my feet. … Seven days, seven nights, I saw that curse, And yet I could not die.', source: RIME('fourth') },
      changes: ['The bird has fallen off, but you were too long without water', 'You gain the trait **Seven Days, Seven Nights**: maximum Nerve [+2], maximum Health [-3]'], fx: [['trait', 'seven-days']] },
    stays: { when: 'named', title: 'The bird stays', name: 'Around Your Neck', rule: '**The Albatross** is in your deck. It stays in your hand, and works against the enemy there.', life: 'Shot a white bird, and still wears it.',
      passage: { text: 'What evil looks I had from old and young! Instead of the cross, the albatross was hung about my neck.',
        original: 'Ah! well a-day! what evil looks Had I from old and young! Instead of the cross, the Albatross About my neck was hung.', source: RIME('second') },
      changes: ['You gain the trait **Around Your Neck** and its card **The Albatross**', '**The Albatross** cannot be played. As long as it is in your hand, the enemy gains [2] **Hex** and [2] **Fear** each round'], fx: [['trait', 'around-your-neck']] },
  },
};
