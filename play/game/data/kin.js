// Which cards belong together. Read by the draft of the Gauntlet (draft.js), and checked by data/check-kin.js. Written by hand, card by card: the words of a card say what it does, not whether it is worth anything alone.
// For each THING a deck can rest on:
//   name         the word for it
//   title, line  how a set of 2 such cards is called in the draft, and what they do for each other
//   sign         the symbol of a school or of a keyword that stands for it
//   brings       what makes a card count as one that brings it: read from the card, or ids by name where no rule finds them
//   needs        cards that do little or nothing without it. One of another school is offered alone only to a deck that holds `fed` cards that bring the thing
//   more         cards that are worth playing without it, and better with it
// A card that stands in no list is as good in one deck as in another.
(function (root) {
'use strict';
const has = (K, w) => JSON.stringify([K.fx, K.each, K.released, K.ripe, K.trap, K.stance, K.unplayed, K.lasts, K.start, K.thrown, K.kept]).includes(`["${w}"`), trait = (K, t) => (K.traits || []).includes(t), l = s => s.trim().split(/\s+/);
const THINGS = {
  bleed: { name: 'Bleed', title: 'Follow the Blood', sign: 'bleed', fed: 3, line: 'One card makes the enemy bleed. The other makes use of it.', brings: K => has(K, 'bleed'),
    needs: l('bloodfloor followblood slowhim white deadonfeet walkitdown worry'), more: l('oldwounds keepdistance twist salt runitdown steadyhand butchersbill letitrun') },
  hex: { name: 'Hex', title: 'Ill Wishes', sign: 'curse', fed: 3, line: 'One card lays Hex on the enemy. The other makes use of it.', brings: K => has(K, 'hex') || K.id === 'hourbehind',
    needs: l('tally feed nameit saidthrice lullaby'), more: l('sourlook blight avert samarenebasin') },
  fear: { name: 'Fear', title: 'Something to Fear', sign: 'fear', fed: 3, line: 'One card frightens the enemy. The other makes use of it.', brings: K => has(K, 'fear'),
    needs: l('rout holdeye noquarter nowayout headsenthome fourthrope'), more: l('kneesgo intohisface brokenalready longshadow falter druskalone') },
  company: { name: 'Companions', title: 'Men at Your Side', sign: 'company', fed: 3, line: 'A Companion card, and a card that gives your companions orders.', brings: K => K.type === 'companion' || has(K, 'muster'),
    needs: l('flank thatone standbehind whistle doublepay onmyword knowwork colours diefor spendthem callback fillgap standingorders standsto pushofpike'), more: l('coverme closeranks together withothers holdline ninetylances showofforce shieldstogether holdthemoff sergeant') },
  heavy: { name: 'Heavy cards', title: 'Behind Every Blow', sign: 'heavy', fed: 3, line: 'A card for 2 Effort or more, and a card that gains from it.', brings: K => K.cost >= 2 && K.type === 'attack',
    needs: l('followthrough bracehaft drawbreath secondeffort'), more: l('heft windup backswing putback raisedaxe spitblood') },
  windup: { name: 'Wind-up', title: 'The Long Swing', sign: 'heavy', fed: 2, line: 'A blow you prepare, and a card that makes use of the wait.', brings: K => has(K, 'windup'), needs: l('letfall planthaft'), more: [] },
  litany: { name: 'Litany', title: 'Verse and Answer', sign: 'faith', fed: 3, line: 'Each Litany card you play makes those after it stronger.', brings: K => trait(K, 'litany'),
    needs: l('psalm rebuke holdlight response dirge sermon compline amen judgement requiem wholeoffice plainsong antiphon penance newwords invocation'), more: l('altarblood ysmeretears mortify offerup') },
  oaths: { name: 'Oaths', title: 'A Man of His Word', sign: 'oath', fed: 3, line: 'An Oath card, and a card that grows with each Oath in your deck.', brings: K => trait(K, 'oath'),
    needs: l('givenword weightword swornstroke unbrokenword keptatlast oldestoath raedwulforders'), more: l('straight unbroken cleanhands fieldkept') },
  rites: { name: 'Rites', title: 'Among the Stones', sign: 'rite', fed: 2, line: 'A Rite, and a card that needs it to stand.', brings: K => K.type === 'rite',
    needs: l('nr_hide nr_blood nr_break nr_thunder nr_inside nr_hill nr_wasted nr_circle flintedge insidestones'), more: l('nr_boar nr_brock nr_ravens nr_hind nr_horn edgewolf givestones') },
  allies: { name: 'Allies', title: 'Out of the Bracken', sign: 'rite', fed: 2, line: 'A beast at your side, and a card that gains from it.', brings: K => !!K.ally || /^\*?\*?Ally/.test(K.text || ''), needs: l('setthemon'), more: l('nr_horn givestones') },
  traps: { name: 'Traps', title: 'Laid Beforehand', sign: 'trap', fed: 2, line: 'A Trap, and a card that gains from your Traps.', brings: K => !!K.trap, needs: l('edmersnares'), more: l('drivequarry') },
  stance: { name: 'Stance', title: 'How You End It', sign: 'loft', fed: 3, line: 'The last card you play in a round does more. Both build on that.', brings: K => !!K.stance,
    needs: l('lo_habit lo_two lo_return lo_change secondintent valossefloor'), more: l('lo_stay lo_quarrel') },
  many: { name: 'Many attacks', title: 'Quick Hands', sign: 'quick', fed: 4, line: 'A card that attacks quickly or often, and a card that gains from many attacks.', brings: K => K.type === 'attack' && (K.cost === 0 || (K.fx || []).some(e => e[0] === 'hits' || (e[0] === 'hit' && e[2] > 1)) || trait(K, 'return') || K.returns != null) || l('leftright flurry needlework twin papercuts elbowknee inagain cutrecover passingstep eelknife').includes(K.id),
    needs: l('thirdcut springback nevertwice thousand norest momentum findbeat whirl'), more: l('twin backhand stepin keepmoving grudge closein additup rhythm lookover') },
  health: { name: 'Your own Health', title: 'Paid in Blood', sign: 'blood', fed: 3, line: 'A card that costs you Health, and a card that gains from Health you have lost.', brings: K => /\*\*Blood\*\* \[?\d/.test(K.text || ''),
    needs: l('bloodforblood redledger ysmeretears grit'), more: l('redhand clench writeinred eyeforeye crossmead closewound biteback tasteofiron') },
  burdens: { name: 'Burdens', title: 'What Weighs on You', sign: 'burden', fed: 1, line: 'Both make use of the Burdens in your deck.', brings: K => K.type === 'burden' || ['bloodprice', 'looktoolong'].includes(K.id),
    needs: l('reckoning sharewound spite layitdown walkitoff'), more: l('usepain cauterise scab oldscars wearopenly unshaken confession passiton castout martyr keepword hisproblem shoulderit offerup') },
  guard: { name: 'Guard', title: 'Behind the Shield', sign: 'counter', fed: 5, line: 'A card that gives you Guard, and a card that turns Guard against the enemy.', brings: K => K.type === 'guard', needs: l('dropshield giveback leaveshield redwardhinges shielddown'), more: l('openwall shieldrim countercut answer shoulderin steppedout frombelow giveandtake pushofpike bothfeet') },
  held: { name: 'Cards you keep', title: 'Not Yet', sign: 'nerve', fed: 3, line: 'A card that is worth keeping in your hand, and a card that gains from what you keep.', brings: K => !!K.unplayed || trait(K, 'held'), needs: l('stillwater'), more: l('longwatch lieinwait unblinking deadweight saynothing keepback') },
  known: { name: 'What comes next', title: 'One Step Ahead', sign: 'tempo', fed: 2, line: 'See the enemy’s cards before they are played, and gain from knowing them.', brings: K => has(K, 'look') || has(K, 'read') || l('sizeup feelout foretold openbook outofturn namedbefore calixenepage sameagain').includes(K.id),
    needs: l('byheart howitends studyhim'), more: l('anticipate seenbefore halfstep watchfeet callit gapinpattern onthebeat seencoming measure oldacquaintance stepahead') },
  open: { name: 'An open enemy', title: 'Where It Hurts', sign: 'foul', fed: 2, line: 'Leave the enemy open, then strike.', brings: K => l('ononeknee lookover nothingbeneath wrongfoot bribe playdead').includes(K.id), needs: l('hisback'), more: l('kidney cutthroat knifedark shank nothingbeneath') },
  once: { name: 'Once in a fight', title: 'Once More', sign: 'foul', fed: 2, line: 'A strong card for one use in a fight, and a way to use it again.', brings: K => /Once in a fight/.test(K.text || ''), needs: l('onemoretrick'), more: [] },
  lasting: { name: 'Lasting cards', title: 'What Stays', sign: 'lasting', fed: 2, line: 'A card that stays in play, and a card that keeps it there.', brings: K => !!K.lasts && !K.trap, needs: l('standardstands'), more: l('holdfield') },
};
// Looked at, and as good in one deck as in another, though their words sound as if they asked for something.
const FINE = l(`nameit judgement lethimcome waitforit meetcharge stalk pickmoment bloodtrail cutstraps drawhimon laugh makeplain offerterms lethimthink nogoodchoice example showblood saidthrice
  coiled coldblood coldfury ironwill nottoday lookdeath deadcalm waitopening readypoint steady keepcounsel singlestroke takeyourtime notuntil callcard waitthrough bidetime
  maul breaker shoulderthrough cutshort stagger knockaside bonebreaker fell everything heldblow backwall nothingleft bareteeth lickwounds bloodprice
  pins knot overlook hollow sourwell dregs hangingcurse blessblade sanctuary holyday layhands bell takeopening crowd tell bait stepinside badtiming givehimtime onetoomany whilerecovers wrongfoot
  firstblow vowshield challenge witnesses vigil shieldweak vengeance oath herestand quarter unstained vowsword notamark glove swornstand swornstrike breadwater wordforword threenights valgaroaths standsworn
  deflect riposte standsquare matchhim givenothing catch stopthrust exactlyenough breakonit coverup shieldwall turnedge shieldfirst neverfirst wallremembers
  beg bootin cuthispurse falseyield hisownknife gouge caltrops spiteye takeshield asheruns cutandgone eelknife bloodineyes gatemoney
  firstintent cometoguard crookedguard faucane lo_high lo_point lo_low lo_door lo_blind doubleback insidereach leadhand secondpass samedoor carrowboat flick duckunder emptyhand
  press finishit backoff downtolast latecut shieldarm buymoment sidebet outlast travellight lastofit braceforit twofronts asgood burnstraw oneofeach narrowground kickstool allholding tightenstraps strengthnumbers rollcall wellwornkit knowtools mastershand baggagetrain wornedge
  gatheryourself nameprice veteran playdead lo_nothing lo_forty notchedblock arnice fencrossing hourbehind shieldbearer pravelthree ononeknee cutrecover oncemore`);
// two of these in one deck undo each other: one Foul card played breaks every Oath card
const CLASH = [['oath', 'foul']];
const api = { THINGS, FINE, CLASH };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KIN = api;
})(typeof self !== 'undefined' ? self : this);
