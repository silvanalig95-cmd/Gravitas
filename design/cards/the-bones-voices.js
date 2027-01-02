// Gravitas — what The Tallyman says. FIVE goes into voices.js (the five occasions every character has), MORE into voices-heroes.js (the rest of the fight, single enemies, the road). The occasions are listed there.
// The lines are our own. What The Tallyman takes out of old books stands in voices-books.js with everybody else's, each with its original.
// He is one of the Knocker-folk, and he pays off what his father lost at the table. He counts: men, steps, coins, doors. He says a figure as others say good evening. He does not complain and does not joke.
// He keeps what his people keep: he does not whistle, he marks nothing with a cross, and he never says that a day was good. Under open sky he misses the roof.
(function (root) { 'use strict';
const FIVE = {
  start: ['Stand still. I have to write down who began this.', 'I threw for it on the way here. I know how it fell.', 'You knew my father. Then you know why I am here.'],
  hurt: ['That goes on the other page.', 'I have written that one down.', 'My father took worse than that, and from friends.'],
  blow: ['Paid, and in one piece.', 'I had that figure ready this morning.', 'That was the interest.'],
  wins: ['This page is closed. The book is not.', 'I take what was owed. The rest stays in his pockets.', 'One line less. I will draw it through tonight, at a table.'],
  dies: ['The book is in my coat. It goes to my brother’s boy.', 'Put the lamp out. Oil costs money.', 'I never owed any of it. I only paid.'] };
const MORE = { pick: ['My father threw them for thirty years. I have thrown them for three, and I am nearly even.'],
  fight: {
    start: ['Nine steps between us. I have walked further for less.', 'I have counted you. I always do that first.', 'I will be quick. I am paying for the bed until noon.'],
    answer: ['You have said that twice now. I heard it the first time.', 'That may be so. It changes nothing in the sum.', 'My father used to say that. He said it every evening.', 'Give me that in writing.', 'I listen better than I see. Go on.', 'Is that all of it? Then we can begin again.'],
    hurt: ['Two ribs. I have others.', 'That was under the lamp. You were lucky there.', 'You aim too high. Most people do, with us.'],
    blow: ['I counted your steps. You always take three.', 'You can check it, if you like. It is correct.', 'That was for the year of the flood. There are others.'],
    blocked: ['I had put that one down already.', 'You swing at the place where a tall man has his head.', 'We hold up the roof with these arms.'],
    retort: ['I am still here. You will have to count again.', 'I have been under a fall of rock. It lasted four days.', 'You have struck off too much. Look again.', 'Get me my glasses, and we go on.', 'I cannot afford to lie down here.', 'If I stay down, a child of nine owes all of it.'],
    wins: ['He had eleven pence, and a letter. I have left the letter.', 'I make it forty breaths, from his first step to his last.', 'Somebody will have to tell his people what he owed.'],
    dies: ['Two taps on the rock, for me. Somebody will know what it means.', 'I was four payments short.'],
    low: ['I have lost count. That has never happened to me.', 'There is water in the lowest gallery. I know that feeling.', 'I can pay one more time. Not twice.'],
    dead: ['You have been struck off. I can show you the page.', 'The dead pay nothing. That is why they come to me.', 'I left bread out for you. You should have stayed down there.'],
    beast: ['You owe nobody anything. I have nothing against you.', 'You smell the oil. I will not put the lamp out.', 'Six hundredweight, I would say. Stand still, and I will know.'],
    uncanny: ['You are not in any column of mine.', 'I have counted the people in here twice. I get another number each time.', 'My people leave a crust for things like you. I have brought one.'],
    lord: ['You have a good roof, my lord. I noticed it first.', 'I have counted your steps, my lord. Two of them are loose.', 'It is a small sum, my lord. My father would have thrown you for it.'],
    gate: ['How much is it? Say the whole sum at once.', 'I have paid at this gate before. Look in your own book.', 'You charge by the head. I come up to your belt. Think about it.'],
    rival: ['{name}. You still owe me for the candle.', 'I have a page with your name on it, {name}. It is not long.', 'Put your stake down, {name}, and keep your hand where I can see it.'],
    hunted: ['You have come a long way for a small sum, {name}.', 'I do not run, {name}. My legs are too short for it.', 'Tell them that I pay on the first of the month, {name}. I always have.'],
    again: ['You again. That makes two.', 'I kept your page open.', 'You limp on the left now. That was mine.'],
    breaks: ['You may pay the rest in parts.', 'Put it down. I will note that you put it down.', 'Good. Nobody has to be carried out of here.'],
    fled: ['He left his hat. I will put it on the account.', 'They all come back to the table.', 'He went east, with one shoe. I can wait.'],
    letgo: ['Go home. I have drawn a line through it.', 'You owe me nothing. Do not say that to anybody.', 'Go, before I add it up again.'],
    burden: ['So this is mine now as well.', 'I know this kind. It is small, and it is never paid off.', 'Another man’s debt. I have a place for those.'],
    great: ['Stand back. This is everything that I have with me.', 'I have saved this up since the spring.', 'All of it, and on one throw.'],
    ally: ['You take the left one. I have counted them, there are two.', 'Hold the lamp, and do not look into it.', 'I will share it with you to the penny.'],
    yield: ['I stop here. What does it cost?', 'You have won. Say the sum, and I will find it.', 'Enough. I can still count, and I have counted.'] },
  to: {
    creditor: ['Show me the page. I will know his hand.', 'We can do this properly. I have brought my own book.'], tenant: ['I know what it is to be behind. Sit down, if you want to.'], tollmen: ['All of you, for one chain. Somebody is paying too much.', 'Is that the toll for a man, or for half a man?'], taxfarmer: ['You add in the margin. I saw it from the door.', 'You paid too much for this road. I could have told you.'],
    knocker: ['I knew your family. Nobody has left you anything for a long time.', 'One tap for me, one for you. Do you still know how it goes?'], beggars: ['Who holds your money? It is not any of you.'], 'bone-saint': ['You have more bones than belong to one man.'], ratking: ['I have got to nineteen tails. Hold still.'],
    barrowking: ['They buried you with more than you owned. I have read the account.'], namelender: ['I sign with my own name. It has cost me enough.', 'My father lent his name too. It came back with a debt on it.'], 'h-ulden': ['You count as well. Then we both know how this ends.'], countedstone: ['I make it one more than yesterday.'],
    // answers to what each of them says at the start of the fight
    bailiffs: ['Leave out the name. Read me the sum.', 'You want my father. You are three years late.'], ferryman: ['They say that you take threes. I have one left.'], barrowsteward: ['An account without an end. I have one of those at home.'],
    hildeth: ['You keep a tally as well. What does one line stand for?'], summoner: ['It is spelt wrong on the debt too. I pay all the same.'], headsman: ['You will need a lower block. I have looked at yours.'], spademan: ['Make it four feet long. You will save half an hour.'],
    resurrection: ['What do they give for one my size? I have often wondered.'], 'relic-thief': ['That is a sheep’s bone. I have four of the same.'], 'charcoal-burner': ['We buy from your people. You never gave short measure.'], tallowmaker: ['Two candles a day for eleven years. You have had my money.'],
    wight: ['You lie dry here. Who cut the gallery for you?'], flintthree: ['How much do they owe you? I can write it down, at least.'], levy: ['Fourpence a day, and you buy your own boots. I worked it out.'], captain: ['Kings owe you. I would not have let it get that far.'],
    'siege-wright': ['My brother dug for a man like you. He was paid in candles.'], crossbowmen: ['You have set that for a tall man. I can wait.'], duellist: ['I look up at everybody. Do you fight all of them?'], pitfighter: ['My father put a month’s wages on you once. You fell down.'],
    changeling: ['We had such a child once. We gave it bread, and no name.'], hangedmen: ['One of you still owes my father. I will let it go.'], nightmill: ['Somebody pays for the grinding. Somebody always does.'], 'h-household': ['His account is closed. I would rather not open another.'],
    w4_reeve: ['Your dyke is a hand too low, over there by the willows.'] },
  road: {
    first: ['I have a brim, a lamp, and forty-one names to call on.', 'Two hundred steps up to the light. Then there is no roof.'], hundred: ['A hundred days. I have cut a notch for each of them.', 'My boots have been soled four times. I have the receipts.'],
    village: ['Nineteen houses, and smoke from eleven.', 'They bend down to talk to me. I would rather they did not.'], town: ['Every second door here has lent somebody money.', 'There is a table in the back room. There always is.'], city: ['I stopped counting at the second bridge.', 'The cellars here are older than the houses. I went down to look.'],
    healer: ['He asked where it hurts. I gave him a list.', 'She charged me for half a man. I paid the whole price.'], rest: ['A low ceiling. I slept well.', 'I lay awake and went through the sums. They were right.'], smith: ['He had his anvil too high. I did not say so until I had paid.', 'I had him rivet the hinge of my glasses. It took two blows.'],
    trader: ['I let him name his price, and then I waited.', 'His scale is off by a pennyweight. I told him which side.'], trainer: ['He teaches to strike downward. I have had to turn it round.', 'I paid for three lessons. In the third I learnt something.'],
    shrine: ['A lamp before the image. I trimmed it. Nobody else had.', 'I put in a penny for him. He would have thrown for it.'], crossing: ['I do not swim. We sink, to a man.', 'I asked how deep. He asked me how tall.'],
    cache: ['Somebody buried this and never came back. I wrote that down.', 'It lay three spans deep. People are lazy.'], known: ['There were twelve of them in the spring. I count ten.', 'He remembers my father. He showed me where he used to sit.'],
    camp: ['No roof. I have pulled my brim down and turned to the fire.', 'I sleep with my back to a rock. It is quieter.', 'I threw them once more by the fire. Only to hear them.'], hunger: ['One loaf, cut into nine. I cut it, because I cut evenly.', 'The mill stands still. I listened at the door.'],
    fever: ['They mark the doors with a cross. We never do that.', 'A bell for each. I had to stop counting.'], war: ['Four hundred went east on this road. I have met thirty.', 'An army pays late. I could have told them.'],
    lordfell: ['They will look through his books tomorrow. I would like to help.', 'His stewards are burning paper in the yard.'], joins: ['We share evenly. I will show you every evening.', 'Good. That makes two to carry the lamp.'], leaves: ['I have paid him to the day.', 'He forgot his cup. I will keep it for him.'],
    lost: ['I can put a price on it. It does not help.', 'I have left the line open, in case it turns up.'], gear: ['It was made for somebody taller. I have taken it in.', 'Good work. Somebody took his time over this.'],
    card: ['I have tried it forty times. It works thirty-six times.', 'I saw a man do that for money once.'], burden: ['I have entered it. It gets no lighter by that.', 'So I carry that as well. On which side?'], coin: ['It stays with me until the first of the month.', 'I have counted it twice, and bitten one.'],
    low: ['I hear my own steps. The left one is late.', 'I need a bed, and something over my head.'], kept: ['I said the first of the month. It is the first of the month.', 'That is done, and he has signed for it.'], unkept: ['I have never missed a date before this one.', 'I have that against me now. In my own hand.'],
    lands: { 'market-town': ['Sixty stalls, and two honest scales.'], 'pilgrim-road': ['They walk it for other people’s debts. I understand that.'], 'old-road': ['Dressed stone under the grass. The joints still hold.'], 'standing-stones': ['I have counted them three times. I will leave it at that.'],
      heath: ['So much sky. I look at my boots.'], ferry: ['A penny for each head, and two for a horse. He is honest.'], garrison: ['Ninety beds, and sixty men to pay. Somebody is earning on that.'], 'fallen-hall': ['The roof went first. It is always the roof.'], battlefield: ['They lie in rows. Somebody was counting here too.'],
      mine: ['One tap for each of us. So I knock once.'], 'ice-road': ['Solid to the bottom. I have listened to it.'], catacomb: ['A ceiling at last. I can stand up straight, and so can they.'] } } };
const api = { FIVE, MORE }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TheBonesVoices = api;
})(typeof self !== 'undefined' ? self : this);
