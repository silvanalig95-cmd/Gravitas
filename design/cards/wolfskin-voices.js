// Gravitas — what The Wolfcoat says. FIVE goes into voices.js (the five occasions every character has), MORE into voices-heroes.js (the rest of the fight, single enemies, the road). The occasions are listed there.
// The lines are our own. What The Wolfcoat takes out of old books stands in voices-books.js with everybody else's, each with its original.
// He is a polite man who is ashamed of something. He notices smells, doors, dogs, and how long it is until dark. He never makes a joke of the wolf, and he never howls.
(function (root) { 'use strict';
const FIVE = {
  start: ['Walk away. I am asking you while I still can.', 'It is not yet dark. You are lucky.', 'I would sooner do this as I am. It depends on you.'],
  hurt: ['Now it has smelled that too.', 'Do not do that again. It counts.', 'That is my own blood, and I still like the smell.'],
  blow: ['That was still me.', 'I did not have to think about that one.', 'You left your throat open. I noticed that when you came in.'],
  wins: ['I remember all of it this time.', 'Cover him up. I should not be near him now.', 'Is there water somewhere? For my hands.'],
  dies: ['Take it off me. Take it off before you bury me.', 'Burn the skin. Not only me. The skin.', 'It is getting light. That is good.'] };
const MORE = { pick: ['It hangs behind the door. I do not look at it, and it knows that I do not.'],
  fight: {
    start: ['You have had onions, and you are afraid. I am sorry. I cannot help knowing.', 'I counted the doors before I sat down.', 'There are four of you behind that wall. You could at least cough.'],
    answer: ['Talk slowly. It gives me something to hold on to.', 'I hear every word. I also hear your heart.', 'You are right. It changes nothing.', 'My wife said that too. She said it more kindly.', 'Say it again when I can still understand you.', 'I agree with you. Now move.'],
    hurt: ['It closes by itself. I wish that it did not.', 'I have done worse to this arm with my own teeth.', 'You should have aimed for the belt.'],
    blow: ['Quietly. That is how it is done.', 'I was a carpenter once. This is not so different.', 'Lie still. It is over sooner.'],
    blocked: ['I saw your shoulder move before you did.', 'Too slow, and too loud.', 'This coat is thicker than it looks.'],
    retort: ['I get up. It is a habit of the other one.', 'That should have been enough. I hoped so too.', 'Do not come closer. That is not a threat.', 'I am not down. I am low.', 'Nearly. Many people have been told that.', 'If I stop now, you will meet somebody worse.'],
    wins: ['I did not eat anything. I want that written down.', 'Nobody screamed. So it was me, and not the other one.', 'He had bread in his pocket. I will leave it for somebody.'],
    dies: ['There are ten days in it. I had only got to nine.', 'Tell her that I came to the door.'],
    low: ['It wants to come out now. It thinks that it can do better.', 'Everything is very clear. That is a bad sign.', 'I can smell the river from here. I could just go.'],
    dead: ['You smell of nothing at all. I do not like that.', 'You were buried properly. I have earned less, and I would be glad of it.', 'Lie down again. I would not dig here, even at my worst.'],
    beast: ['Look at me. No, look properly. There. You see it.', 'We both know who gives way on this path.', 'I have slept beside your kind. You are not one of them.'],
    uncanny: ['The hair on my arms has stood up since the bridge.', 'You have no scent. I would not have believed it.', 'Whatever you are, you were here before the skin was.'],
    lord: ['Your dogs lay down when I came in. Did you see that?', 'You have a wolf’s head over the fire. It was somebody’s uncle.', 'I have come to your gate on both sides, my lord.'],
    gate: ['I can go through this gate or over it. I am asking first.', 'Your lantern is no use. I saw you from the hill.', 'I would like to walk in here like anybody else.'],
    rival: ['{name}. You always stand upwind. Thank you for that.', 'Go home, {name}. It is a bad night to be near me.', 'You talk to me, {name}, and you look at the belt.'],
    hunted: ['You brought dogs, {name}. They will not come, you know.', 'You found the shed where I keep my clothes, {name}. That was unkind.', 'I know what I did at your house, {name}. I know it from other people.'],
    again: ['I knew you by your left boot.', 'I let you run, and I followed you for a mile. Did you know that?', 'You again. I had just got the taste out of my mouth.'],
    breaks: ['Go now. Walk. Do not run, whatever you do.', 'He has stopped. So must I. Give me a moment.', 'Put it down and look at the ground. That helps.'],
    fled: ['Do not run from me. It is very hard to stand still.', 'I will stay here and count to a hundred.', 'I could find them in the dark. That is why I stay here.'],
    letgo: ['Go home and lock the door. Use the bar as well.', 'Go. I am glad that it was you, and that it was day.', 'Go on. I will look at this wall until you are gone.'],
    burden: ['That one hangs on me in either shape.', 'I had buried that. I seem to dig things up.', 'It does not care about it. I do.'],
    great: ['I have kept hold of this since noon.', 'Stand behind me, everybody. Further.', 'All right. Have it, then.'],
    ally: ['Go round the other side. Do not let me see your back.', 'If I look at you wrongly, hit me with the bench.', 'You are not afraid of me. That is brave, and it is a mistake.'],
    yield: ['Bind my hands. Use the good rope.', 'You have won. Please do not stand so close.', 'I give up. It was that, or the other thing.'] },
  to: {
    'the-pack': ['I know three of you. You have grown thin.'], greysister: ['You wear yours as if it weighed nothing.'], poacher: ['You have been cutting notches for me. I have seen them.'], changeling: ['You had to learn how to be a man. So did I, after.'],
    boar: ['You are the only one here who has never been sorry for anything.'], hedgewitch: ['You sold somebody a needle once. I would like to talk about it.'], mirror: ['It shows me standing up. That is kind of it.'] },
  road: {
    first: ['I have folded my good shirt. I will want it back.', 'It is ten days to the next clear morning. I am walking.'], hundred: ['I have come a long way on two feet. I am proud of that.', 'I know every wood between here and the coast. From below.'],
    village: ['The dogs went quiet when I came to the well.', 'A child waved. The mother did not.'], town: ['So many people, and all of them have eaten.', 'I keep to the middle of the street.'], city: ['I can smell the tanners from the gate.', 'Nobody looks at anybody here. It suits me.'],
    healer: ['She asked what bit me. I said that I did.', 'He counted my teeth twice.'], rest: ['I put the bed against the door. On the inside.', 'I slept in the stable. The horse did not.'], smith: ['I had him make a lock. I gave him the key.', 'He asked who the collar was for.'],
    trader: ['He sells wolf skins. I did not touch any of them.', 'I bought salt, and I stood where he could see my hands.'], trainer: ['He says that I lead with my head.', 'I was told to let go of it. I said that I would rather not.'],
    shrine: ['The candles leaned away from me. It may have been the draught.', 'I knelt at the back, beside the door.'], crossing: ['I could swim it. I paid instead.', 'The ferryman’s dog sat on his feet the whole way.'],
    cache: ['Clothes under a stone. They are not mine. So there is another one.', 'I knew that something was buried here.'], known: ['They have put a bar on the door since I was here last.', 'She remembered me. She counted the sheep while we talked.'],
    camp: ['I have tied my foot to the tree. It is only a habit.', 'Wake me if I talk. If I do not talk, wake me sooner.', 'The fire is for them. I sit behind it.'], hunger: ['They have eaten their dogs. I understood that too well.', 'I left my bread at the first door.'],
    fever: ['I can smell which houses have it.', 'Nobody asked me in. I was glad of it.'], war: ['The wolves follow the army. They looked at me and moved up.', 'After a battle nobody asks what made the marks.'],
    lordfell: ['The hounds in the yard had known it since the morning.', 'His forest belongs to nobody tonight.'], joins: ['If I tell you to climb a tree, do not ask me why.', 'Walk in front, please. I like to know where you are.'], leaves: ['They took the lantern. That was sensible.', 'They locked the door behind them. I taught them that.'],
    lost: ['I dug it deep. Nothing will get at this one.', 'It was not me. I have to keep saying that, because it is true.'], gear: ['It fits me as I am. I do not know about later.', 'It has a strap. I have broken a good many straps.'],
    card: ['I did that once without thinking. Now I have thought about it.', 'My hands know it. All four of them.'], burden: ['One thing more that does not come off.', 'I will carry it on the inside.'], coin: ['A wolf has no purse. He does not miss it.', 'I can work for my supper. I could also not work for it.'],
    low: ['I limp on the same foot in both shapes.', 'I should lie down somewhere with a door.'], kept: ['I came back, and I came back as I had left.', 'I said by morning. It is morning.'], unkept: ['I was in the wood that night. I do not know which wood.', 'They waited. I am glad that they waited indoors.'],
    lands: { 'market-town': ['Forty butchers in one street. I walked round.'], 'pilgrim-road': ['They pray to be delivered from wolves. I say it with them.'], 'old-road': ['There are pits beside this road. I know what they were for.'], 'standing-stones': ['Inside the ring I can hear nothing at all. I sat there a while.'],
      heath: ['No trees. I feel looked at.'], ferry: ['Water takes the scent off. I have been grateful for that.'], garrison: ['There is a price on the gate for a tail. It has gone up.'], 'fallen-hall': ['Somebody hung skins on these nails.'], battlefield: ['I went round it. I was hungry, and I went round it.'],
      mine: ['It is always dark here. I must keep count of the days myself.'], 'ice-road': ['I would be warmer the other way. I know that very well.'], catacomb: ['So many bones. I keep my hands in my sleeves.'] } } };
const api = { FIVE, MORE }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WolfskinVoices = api;
})(typeof self !== 'undefined' ? self : this);
