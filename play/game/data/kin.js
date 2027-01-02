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
// EXPANSION 3A begin: The Long Winter (design/cards/expansion-3a.js)
{ const put = (k, needs, more) => { THINGS[k].needs.push(...l(needs || '').filter(Boolean)); THINGS[k].more.push(...l(more || '').filter(Boolean)); };
  put('bleed', 'bothsides', 'hazelhound redsnow beatersinthewood tothebone'); put('hex', '', 'weightofsnow'); put('fear', '', 'howlsatthedoor'); put('company', 'winterquarters bothsides', 'beatersinthewood'); put('litany', 'ninthcandle', ''); put('oaths', '', 'standingatdawn');
  put('heavy', '', 'sametracks furandgrease bankedfire lastofthewood coalinthehorn'); put('health', '', 'stillwarm'); put('guard', 'paidbackinfull', 'theiceholds'); put('many', 'blowonfingers', 'acrosstheice'); put('open', 'smokehole', ''); put('known', 'timetheswing', ''); put('held', '', 'handsbehind sititout'); put('allies', '', 'hazelhound'); }
// EXPANSION 3A end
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
FINE.push(...l('fellit midwinterfire fasterthanfear shortestday stepinthesnow intothegap finishearly behindtheshield thinice snowedin ninedaysrations'));   // EXPANSION 3A
// ==== EXPANSION 3C begin ====
// The Old Things (design/cards/expansion-3c.js)
{ const more = { company: ['hendrethdogs', 'roundfire'], hex: ['skalmmidwife', ''], oaths: ['', 'swornpsalter'], litany: ['', 'swornpsalter vowatrail'], rites: ['', 'droversalt nobodycrosses'], fear: ['', 'stonescry'], known: ['', 'samebook halfabeat'], many: ['', 'ateverycut'], health: ['', 'ormbrookfair'], burdens: ['', 'edranload'] };
  for (const k in more) { THINGS[k].needs.push(...l(more[k][0]).filter(Boolean)); THINGS[k].more.push(...l(more[k][1]).filter(Boolean)); }
  FINE.push(...l('swungfirst thrandpurse makeitquick elmboard wendnessdam nohalfmeasures shieldsdown letthemcome onethatcounts keepitwarm firstblood waitbell thirdtime changeplaces cutshield handtomouth dryround orrantruce notricks')); }
// ==== EXPANSION 3C end ====
// ==== EXPANSION 3B: The Unburied (design/cards/expansion-3b.js) begin ====
{ const T = THINGS, add = (k, needs, more) => { if (needs) T[k].needs.push(...l(needs)); if (more) T[k].more.push(...l(more)); }, fear0 = T.fear.brings, hex0 = T.hex.brings;
  T.fear.brings = K => fear0(K) || has(K, 'fearFlat'); T.hex.brings = K => hex0(K) || K.id === 'nothingstays' || K.id === 'tetheredgoat' || K.id === 'strawchild';
  add('allies', 'burnwithrest workoftwo', 'onyourfeet'); add('company', 'fourtocarry sworetogether', 'pavisebearer carryhome'); add('litany', 'officedead goodasfirst', 'swornonbone singingboy burialparty'); add('oaths', null, 'sworetogether');
  add('fear', 'headlessdrummer ninenights', 'untilhedrops'); add('hex', null, 'knowsyourhouse'); add('bleed', null, 'lookdown untilhedrops'); add('burdens', null, 'laysister gravegoods burialparty newgravedirt'); add('heavy', null, 'earthonlid digwithhands barrownight');
  T.discard = { name: 'The discard pile', title: 'What Was Put Down', sign: 'card', fed: 5, line: 'Both make use of the cards in your discard pile.', brings: K => l('shallowgrave gravegoods barrownight sameplace nothingstays walksbehind officedead digwithhands earthonlid withinreach swornonbone carryhome').includes(K.id), needs: [], more: l('shallowgrave gravegoods barrownight earthonlid withinreach digwithhands sameplace walksbehind nothingstays') };
  T.foul = { name: 'Foul cards', title: 'No Clean Way', sign: 'foul', fed: 4, line: 'Foul cards, and a card that gains from each of them.', brings: K => trait(K, 'foul'), needs: l('everyblade'), more: [] };
  FINE.push('osmer', 'fifer', 'oldsoldiers', 'stillstanding'); }
// ==== EXPANSION 3B end ====
// ==== WOLFSKIN begin (design/cards/wolfskin.js) ====
{ const T = THINGS; T.change = { name: 'Change', title: 'Two Coats', sign: 'change', fed: 3, line: 'A card that changes you, and a card that gains from the change.', brings: K => l('ws_skin ws_home ws_stitch ws_night ws_ten ws_upright ws_kraddik ws_gundrask ws_ulfgyth').includes(K.id),
    needs: l('ws_again ws_latch ws_floor ws_tenth'), more: l('ws_knife ws_fold ws_river ws_tracks ws_dark ws_watch ws_eat ws_wind ws_morning ws_front ws_shirt ws_both ws_burn ws_snare ws_leg ws_road ws_seam ws_winter ws_drink') };
  T.claim = { name: 'Claim', title: 'What the Skin Is Owed', sign: 'claim', fed: 3, line: 'A card that lives on the Claim, and a card that lets you pay less of it.', brings: K => l('ws_wound ws_seam ws_give ws_stitch ws_scar ws_wake ws_ulfgyth ws_needle').includes(K.id), needs: [], more: l('ws_cost ws_scar ws_wake ws_trade ws_needle ws_tooth ws_stay ws_there ws_hurts') };
  FINE.push(...l('ws_door ws_fire ws_first ws_fits ws_murth ws_give ws_home')); }
// ==== WOLFSKIN end ====
// ==== EXPANSION 5c begin (design/cards/the-bones.js) ====
{ const T = THINGS; T.venus = { name: 'The right throw', title: 'Until It Is Right', sign: 'venus', fed: 2, line: 'A card that changes how your bones lie, and a card that pays for the right throw.', brings: K => l('kb_turn kb_again kb_keep kb_cup kb_table kb_loaded kb_steady kb_house kb_seen kb_father kb_fifth kb_split').includes(K.id), needs: l('kb_venus kb_stone'), more: l('kb_pair kb_three kb_count kb_corners kb_table') };
  T.spend = { name: 'Spent bones', title: 'One After the Other', sign: 'bonespend', fed: 3, line: 'A card that spends bones, and a card that gains from each of them.', brings: K => has(K, 'kbSpend') || has(K, 'kbAny') || has(K, 'kbEvery'), needs: l('kb_ninety kb_bag'), more: l('kb_nothing kb_throwown') };
  T.lows = { name: 'Low bones', title: 'The Low Side', sign: 'dogs', fed: 2, line: 'A card that turns your bones low, and a card that wants them low.', brings: K => l('kb_knee kb_turn kb_loaded kb_seen kb_father kb_fifth').includes(K.id), needs: [], more: l('kb_dogluck kb_low kb_dogsout kb_threes kb_small') };
  T.stake = { name: 'Stakes', title: 'Win or Lose', sign: 'stake', fed: 2, line: 'A card on which you can win or lose, and a card that gains either way.', brings: K => has(K, 'kbStake'), needs: l('kb_friend'), more: l('kb_streak') };
  FINE.push(...l('kb_number kb_behind kb_fours kb_sixes kb_rattle kb_read kb_never kb_teeth kb_notcount kb_loser kb_double kb_shirt kb_field kb_loaded kb_seen')); }
// ==== EXPANSION 5c end ====
// ==== EXPANSION 5b begin: The Alembic (design/cards/still-room.js) ====
{ const T = THINGS, fills = K => /"st(?:Add|Choose|Missing|Fill)"/.test(JSON.stringify([K.fx, K.lasts]));
  T.kettle = { name: 'Kettle', title: 'Something on the Fire', sign: 'kettle', fed: 3, line: 'A card that fills the Kettle, and a card that makes use of what is in it.', brings: fills,
    needs: l('st_cup st_kick st_eyes st_taste st_simple st_vinegar st_skim st_poppy st_bottle st_bad st_fresh st_bank st_slow st_widow st_strong st_fever st_simmer st_quint st_oil st_poison st_nostone st_larger'), more: l('st_scald st_lid st_stone st_ladle st_more st_hot st_never st_keeps st_runs st_wound st_ulverra') };
  T.company.more.push('st_soup'); T.change.more.push('st_wolfsbane'); FINE.push(...l('st_yarrow st_salt st_grey st_water st_stir st_threshold st_pinch st_blood st_washed')); }
// ==== EXPANSION 5b end ====
// two of these in one deck undo each other: one Foul card played breaks every Oath card
const CLASH = [['oath', 'foul']];
// ---- EXPANSION 3R begin: where the repaired cards stand now (design/cards/expansion-3r.js) ----
{ const move = (id, from, to) => { if (from) { const [t, k] = from.split('.'), L = THINGS[t][k], i = L.indexOf(id); if (i >= 0) L.splice(i, 1); } if (to === 'fine') { if (!FINE.includes(id)) FINE.push(id); } else if (to) { const [t, k] = to.split('.'); if (!THINGS[t][k].includes(id)) THINGS[t][k].push(id); } };
  move('secondeffort', 'heavy.needs', 'fine'); move('showofforce', null, 'heavy.more'); move('headsenthome', 'fear.needs', 'fear.more'); move('standsto', 'company.needs', 'company.more'); move('walkitdown', 'bleed.needs', 'bleed.more'); move('openhim', null, 'bleed.more');
  move('hisback', 'open.needs', 'open.more'); move('layiton', null, 'hex.more'); move('nr_wasted', 'rites.needs', 'rites.more'); for (const id of l('savestrength nostepback nr_beck nr_whin nr_sky butcher leaddance unhurried')) move(id, null, 'fine'); }
// ---- EXPANSION 3R end ----
// ==== EXPANSION 4B begin ====
// two schools in one card, and the cards without a school (design/cards/expansion-4b.js)
{ const more = { company: ['j4_newman j4_pace', 'j4_hold j4_another'], hex: ['j4_ends j4_backwards', ''], litany: ['j4_litnames j4_altar j4_intime', 'j4_bead j4_kneel j4_altarsafe'], rites: ['j4_ownhands j4_philene', 'j4_backs j4_hand'], fear: ['j4_gate', 'j4_door'], bleed: ['j4_step j4_lightheaded', 'j4_woundopen'], oaths: ['j4_moot', ''],
    known: ['', 'j4_dropsleft j4_orders'], many: ['j4_hands', 'j4_again'], health: ['j4_skorvald', 'j4_names j4_cameback j4_letthru j4_mail j4_whip'], guard: ['j4_slip', 'j4_leans j4_doors'], open: ['', 'j4_woundopen j4_gate'], heavy: ['j4_halvel', ''], held: ['', 'j4_wait'], once: ['', 'j4_leftover'] };
  for (const k in more) { THINGS[k].needs.push(...l(more[k][0]).filter(Boolean)); THINGS[k].more.push(...l(more[k][1]).filter(Boolean)); }
  const open0 = THINGS.open.brings; THINGS.open.brings = K => open0(K) || l('j4_hold j4_newman j4_tire j4_slip j4_threshold j4_lightheaded j4_door j4_dropsleft').includes(K.id);
  const health0 = THINGS.health.brings; THINGS.health.brings = K => health0(K) || K.id === 'j4_names';
  if (!THINGS.fear.more.includes('nowheretorun')) THINGS.fear.more.push('nowheretorun'); FINE.push('rollwith');   // written anew in the same file
  FINE.push(...l('j4_rested j4_boards j4_arrow j4_answer j4_yard j4_round j4_never j4_tire')); }
// ==== EXPANSION 4B end ====
// ==== EXPANSION 5F begin ====
// two schools in one card (design/cards/expansion-5f.js). A card that needs a Pledge stands with the Oaths: nearly every Oath card that asks for something is one
{ const more = { oaths: ['u5_gamli u5_body u5_eyvar u5_marshal u5_notasked u5_knocks', 'u5_inname u5_rope u5_word u5_deed'], hex: ['u5_glass', 'u5_deed'], fear: ['', 'u5_day'], heavy: ['u5_firstin u5_poleaxe', 'u5_head u5_bellrope u5_gap u5_tap'], stance: ['u5_hilt u5_otherhand', 'u5_book u5_masters'],
    litany: ['u5_hell u5_wept u5_noonbell u5_priest', 'u5_prays u5_right u5_penance u5_candle'], known: ['u5_candle u5_samehour', 'u5_pins u5_opening u5_marshal'], many: ['u5_house u5_wall u5_miles', 'u5_inname u5_lastpin u5_seventh u5_swords u5_tap'], health: ['u5_prince', 'u5_shoes u5_palms'], guard: ['u5_parishes u5_hedge', 'u5_mirror u5_ford u5_sixth u5_fists'],
    open: ['', 'u5_widow u5_poleaxe u5_watch'], bleed: ['', 'u5_answer'], held: ['', 'u5_gamli u5_widow'] };
  for (const k in more) { THINGS[k].needs.push(...l(more[k][0]).filter(Boolean)); THINGS[k].more.push(...l(more[k][1]).filter(Boolean)); }
  const open1 = THINGS.open.brings; THINGS.open.brings = K => open1(K) || l('u5_otherhand u5_thousand u5_nowolves u5_head').includes(K.id);
  FINE.push(...l('u5_relief u5_shields u5_mask u5_samewound u5_wrongman u5_blackthorn')); }
// ==== EXPANSION 5F end ====
// ==== EXPANSION 5G begin ====
// cards of two schools, for 38 pairs (design/cards/expansion-5g.js): each asks for what both of its schools bring
{ const more = { bleed: ['w5_bowl w5_liver', 'w5_straw w5_goesbad w5_letting w5_called'], hex: ['w5_driven w5_tied', 'w5_bowl w5_askedin w5_glove'], fear: ['w5_room w5_deadmarch w5_maskoff w5_meldar', 'w5_shutters'], company: ['w5_fivemen w5_oneleft w5_table w5_weeks w5_halvard w5_name', 'w5_shields w5_prow w5_rider w5_whistle'],
    heavy: ['w5_driven w5_thesk', 'w5_onemore w5_instep w5_point w5_axe'], litany: ['w5_vespers', ''], rites: ['w5_feed w5_shadow w5_promised', 'w5_flints w5_mound w5_wedge w5_ring w5_lambs'], stance: ['w5_tenyears w5_called w5_grove', ''], health: ['w5_alight', 'w5_thirsty w5_slack w5_anhour w5_show w5_third w5_straw w5_feed w5_sleeve'],
    held: ['', 'w5_lap w5_ninth w5_morning w5_onepull w5_fivemen'], known: ['w5_before w5_letting w5_deadmarch w5_table w5_when', 'w5_third w5_notch w5_heron'], guard: ['', 'w5_eleven'], change: ['w5_answer', 'w5_axe w5_shutters w5_whistle w5_promised w5_glove'], claim: ['', 'w5_answer w5_name'] };
  for (const k in more) { THINGS[k].needs.push(...l(more[k][0]).filter(Boolean)); THINGS[k].more.push(...l(more[k][1]).filter(Boolean)); }
  const also = { hex: 'w5_goesbad w5_brynka w5_tied', fear: 'w5_alight w5_prow w5_answer', known: 'w5_show', change: 'w5_barred w5_lesson w5_when' }; for (const k in also) { const old = THINGS[k].brings, ids = l(also[k]); THINGS[k].brings = K => old(K) || ids.includes(K.id); }
  FINE.push(...l('w5_closer w5_cheek w5_vein w5_doorstep w5_hood w5_heron w5_secondwatch w5_unlifted w5_overback w5_otherhand w5_poles w5_barred w5_lesson w5_brynka')); }
// ==== EXPANSION 5G end ====
const api = { THINGS, FINE, CLASH };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KIN = api;
})(typeof self !== 'undefined' ? self : this);
