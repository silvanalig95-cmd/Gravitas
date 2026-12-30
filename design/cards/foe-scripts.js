// Gravitas — what every enemy does, round by round. Written by hand, one plan for each enemy. Read by play/game/data/build.js, which lays each plan on its enemy; checked by play/game/plans.test.js; the numbers on the attacks are set by design/cards/tune-foes.js.
//
// An enemy does not draw. It has a plan: a row of cards for each round, and the rows come in their order, again and again.
//   open  rows played once, at the start            turn   the rows, in a circle
//   hurt  the rows from half Health down (or from the share the enemy's own `turnAt` names); an enemy without `hurt` goes on as before
//   more  the cards added where the enemy plays more cards a round: from level 5 on, and in the later stretches of the Gauntlet. A row of blows gets the one that is no blow first, and a row without a blow gets the blow
// A row is written 'card card card', played from left to right. 'a|b' is one of the two, by chance: a small doubt in a plan you know.
// 'a?q:b' is a where q is so and b otherwise, and 'a?q' is a or no card at all: the enemy answers the round before. The words for q are those of MIND in play/game/fight.js:
// lostLast (the enemy lost Health in the round before), youLostLast, youHurt (you stand at half Health or less), youHexed, youNerve, youCoin, youLong (you played 5 or more cards in the round before). '!q' is the opposite.
// A card that a Wind-up prepared takes the place of the first attack of its row, so a row after a Wind-up begins with a plain attack: that is what comes if you stopped the Wind-up.
//
// The rules of a good plan (play/game/plans.test.js checks them):
//   1. Two or three cards a round. One card alone only where that card is the whole idea of the enemy.
//   2. A round hurts and does something else: an attack and Guard, an attack and a curse, Guard and a Wind-up. Three attacks in one round are a mistake; two attacks and nothing else are rare, and small ones.
//   3. The rounds have a rhythm: a blow you see coming, a round in which the enemy is open, a round that asks something of you.
//   4. The cards of a plan make each other better. What an enemy lays on you in one round, it uses in another.
//   5. The stronger the enemy, the rarer the cards. Lords play rare and legendary cards of your own schools.
'use strict';
const S = {};
const s = (id, plan) => { S[id] = plan; };

// ==== STAGE 1, ORDINARY: two cards a round, now and then a third small one ====
s('footpad', { turn: ['s_cutandrun brace', 'e_shiv e_jostle', 'e_snatch?youCoin:e_shiv e_fade', 'e_shiv e_dirt', 'e_standdeliver e_slip'], more: 'e_shiv brace' });                              // takes the purse, then keeps away
s('cutpurses', { turn: ['e_jostle strike', 's_pardon e_lift', 'e_breakaway e_jostle', 'strike e_shiv', 'e_snatch s_pardon'], more: 'e_shiv e_jostle' });                          // Crowd you, take what you cannot play, get out of reach
s('beggars', { turn: ['e_swarm e_jostle', 's_smallhands e_closeranks', 'e_rifle e_swarm', 'e_jostle e_snatch', 'e_swarm e_closeranks'], more: 's_smallhands e_jostle' });
s('champion', { turn: ['s_bigone brace', 'e_wildswing e_dirt', 'e_clinch knee', 'e_wildswing brace', 'knee e_clinch'], more: 'knee brace' });                                        // a fairground fighter: one great swing, then out of breath
s('deserter', { turn: ['s_flail brace', 's_flail e_dirt', 'e_snatch guard', 's_flail e_jostle', 'e_snatch strike'], hurt: ['e_cornered brace', 's_flail e_jostle', 'e_cornered e_dirt'], more: 'brace strike' });                                         // hungry: hits hardest at the start
s('levy', { turn: ['e_swarm e_closeranks', 's_calledup e_jostle', 'e_hueandcry e_cudgel', 'e_cudgel e_bristle', 's_calledup e_setspears'], more: 'e_cudgel e_closeranks' });
s('preacher', { turn: ['s_scourging brace', 'e_sermon e_chant', 'lunge e_wishill', 'e_sermon guard', 'e_sermon e_chant'], more: 'e_sermon e_wishill' });                             // the first round makes all later ones worse
s('resurrection', { turn: ['e_net e_cudgel', 's_sackrope e_dirt', 'e_overhead brace', 'e_cudgel e_net', 'e_worry s_sackrope'], more: 'e_dirt e_cudgel' });                          // a net, a sack, and then the shovel
s('relic-thief', { turn: ['e_shiv brace', 's_stepfurther e_fade', 'e_shiv e_dirt', 's_stepfurther e_through', 'e_shiv brace'], more: 'e_shiv brace' });                               // three times further off, and he is gone
s('thresher', { turn: ['o_shortswing brace', 's_fullswing e_dirt', 'o_chaff e_cudgel', 's_fullswing brace', 'o_shortswing o_chaff'], more: 'brace e_cudgel' });
s('hedgewitch', { turn: ['s_knot murmur', 'e_blacken?youHexed:murmur brace', 'murmur e_wishill', 'e_blacken?youHexed:murmur guard', 'e_coated e_wishill'], more: 'murmur e_coated' });                               // Hex first, and then what feeds on it
s('stonebull', { turn: ['n_paws e_hackles', 'e_cudgel brace', 'n_hook e_dirt', 'e_tusk e_hackles'], more: 'e_tusk brace' });
s('poacher', { turn: ['s_nock e_strew', 'o_quickshot brace', 'e_snapshot e_fade', 's_nock brace', 'o_quickshot e_strew'], more: 'e_snapshot brace' });                                // every Loose he gets off is worse than the last
s('charcoal-burner', { turn: ['s_greenwood o_embers', 'o_rake', 'o_embers e_dirt', 'e_cudgel brace', 'o_rake e_dirt'], more: 'brace e_cudgel' });
s('drowned', { turn: ['s_holdunder brace', 'e_dragdown e_net', 'e_knit e_chill', 's_holdunder e_wishill', 'e_grip e_knit', 'e_dragdown'], more: 'e_chill brace' });
s('wildman', { turn: ['e_rush brace', 's_whatworked?youLostLast:e_overhead e_hackles', 'e_rush e_dirt', 's_whatworked?youLostLast:e_overhead brace'], more: 'e_tusk brace' });
s('boar', { turn: ['e_tusk e_hackles', 'e_tusk e_rush', 'e_hackles e_tusk'], hurt: ['s_woundedcharge e_hackles', 's_woundedcharge e_jostle', 's_woundedcharge e_tusk'], more: 'e_tusk brace' });   // leave it half dead and it is worse
s('crows', { turn: ['e_peck e_rise e_jostle', 's_eyes?youLostLast:e_peck e_peck', 'e_rise s_eyes?youLostLast:e_peck', 'e_peck e_rise s_eyes?youLostLast'], more: 'e_peck e_rise' });
s('fevered', { turn: ['s_feverstrength brace', 'e_feverpasses e_dirt', 'e_harder guard', 's_feverstrength e_dirt', 'e_feverpasses brace'], more: 'e_cudgel brace' });
s('leper', { turn: ['s_touch?lostLast:e_bell e_cudgel?lostLast', 's_touch?lostLast:e_bell s_quicklime?lostLast', 's_touch?lostLast:e_bell e_dirt?lostLast'], more: 'e_dirt?lostLast' });                                                             // he rings to be let past. The third time, let him
s('falsepilgrim', { open: ['e_alms e_pilgrimstaff', 'e_pilgrimstaff brace', 's_knifecloak e_jostle'], turn: ['e_shiv e_alms', 'e_pilgrimstaff guard', 's_knifecloak brace', 'e_shiv e_jostle'], more: 'e_shiv brace' });   // two harmless rounds, and then the knife

// ==== STAGE 2 AND 3, ORDINARY: two and three cards in turn ====
s('knifeman', { turn: ['s_slash e_dirt', 'twist e_fade', 'e_shiv e_shiv brace', 'e_breakaway e_dirt', 's_slash twist brace'], hurt: ['e_cornered e_dirt', 'twist e_shiv brace', 'e_cornered e_fade'], more: 'e_shiv brace' });                                // opens you up, and twists
s('plaguecart', { turn: ['s_bringout s_quicklime', 'e_cudgel e_foulbreath brace', 'e_scab s_quicklime', 'e_foulbreath guard', 'e_cudgel e_scab'], more: 'e_cudgel brace' });
s('wychelm', { turn: ['sn_roots n_bark', 'n_limb e_dirt', 'e_closein n_bark', 'sn_roots?!lostLast:n_limb n_bark', 'n_limb e_net'], more: 'n_limb n_bark' });
s('cult-acolytes', { turn: ['s_candles e_swarm', 'e_chant e_coated', 'e_sermon e_blacken brace', 's_candles e_wishill', 'e_sermon e_chant e_swarm'], more: 'e_swarm e_chant' });
s('madhermit', { turn: ['s_stone o_staffhowl', 's_embrace brace', 'o_staffhowl guard', 's_stone s_stone', 's_embrace e_jostle'], more: 's_stone brace' });                      // nobody knows what he does next, he least of all
s('changeling', { turn: ['s_weep e_wishill', 'o_turn brace', 'e_bite e_fade', 'o_turn e_sap', 'e_bite e_bite brace'], more: 'e_bite brace' });
s('fenlights', { turn: ['s_beckon e_wishill', 'o_flare e_fade', 'e_through s_beckon', 'o_flare e_net', 'e_through e_fade'], more: 'e_through e_wishill' });                            // follow, or be burned
s('men-at-arms', { turn: ['e_setspears e_allatonce', 's_closegap e_closeranks', 'e_allatonce e_order', 's_closegap e_setspears', 'e_swarm e_allatonce guard'], more: 'e_closeranks strike' });
s('crossbowmen', { turn: ['s_span parry', 'e_shiv e_strew', 'e_snapshot e_shiv brace', 's_span e_strew', 'e_shiv parry', 'e_snapshot e_dirt'], more: 'e_snapshot brace' });
s('fletcher', { turn: ['s_pavise e_strew', 'e_snapshot guard', 'e_snapshot e_coated', 'e_coated parry', 'e_span e_strew brace', 'e_snapshot e_snapshot brace'], more: 'e_snapshot brace' });
s('icebound', { turn: ['e_frozengrip e_chill', 's_coldgetsin e_net', 'e_knit e_frozengrip', 's_coldgetsin e_frozengrip brace', 'e_chill e_knit'], more: 'e_chill brace' });            // takes your Effort, and then counts the cards you could not play
s('sineater', { turn: ['e_nameyourdead e_corpsebread', 's_takeiton brace', 'e_corpsebread e_wishill guard', 's_takeiton e_nameyourdead', 'strike e_corpsebread brace'], more: 'e_corpsebread brace' });   // fills your hand with the dead, and eats
s('kinsman', { turn: ['s_formybrother parry', 'e_blindwithit e_dirt', 's_formybrother strike', 'guard e_blindwithit', 's_formybrother brace e_dirt'], more: 'strike brace' });
s('canonsman', { turn: ['e_askedonce brace', 'e_rod e_hardquestion', 'e_rod guard', 'e_askedonce e_wishill', 'e_rod brace'], more: 'e_cudgel e_hardquestion' });
s('summoner', { turn: ['e_hardquestion strike', 's_entered e_hardquestion', 'e_clapirons guard', 's_entered strike brace', 'e_hardquestion s_entered'], more: 'strike brace' });
s('ratking', { turn: ['e_hundredteeth e_overboots e_squeal', 's_morecomeup e_hundredteeth', 'e_overboots e_overboots e_squeal', 'e_hundredteeth e_hundredteeth e_squeal'], more: 'e_hundredteeth e_squeal' });
s('lampreys', { turn: ['e_latch e_thrash', 's_drink e_net', 'e_latch e_latch brace', 's_drink e_thrash', 'e_thrash e_latch'], more: 'e_latch brace' });                            // two rounds to bleed you, one to drink

// ==== GATEKEEPERS: three cards a round, and an idea you have to answer ====
s('tollmen', { turn: ['e_standdeliver e_bristle e_jostle', 's_whistle e_cudgel e_closeranks', 'e_allatonce e_jostle guard', 'e_cudgel e_cudgel e_lastoffer', 'e_standdeliver e_allatonce e_bristle'], more: 'e_cudgel brace' });
s('bailiffs', { turn: ['s_warrant e_clapirons', 'e_cudgel e_fine e_closeranks', 'e_allatonce e_bristle', 'e_clapirons e_cudgel parry', 'e_allatonce e_fine'], more: 'e_cudgel e_closeranks' });
s('taxfarmer', { turn: ['e_fine e_cudgel e_closeranks', 's_countcoin e_lien e_setspears', 'e_cudgel e_allatonce e_order', 'e_handgonne e_closeranks', 'strike e_lien e_setspears', 'e_allatonce e_fine guard'], more: 'e_cudgel e_closeranks' });
s('pitfighter', { turn: ['s_crowd knee', 'e_punish e_clinch', 'lunge e_dirt brace', 's_crowd e_closein knee', 'e_finish e_clinch'], hurt: ['e_finish knee brace', 's_crowd e_punish knee', 'e_clinch e_finish'], more: 'knee brace' });
s('duellist', { turn: ['s_riposte e_dirt', 'e_getinside e_stophit', 'e_measure lunge', 's_riposte e_coated', 'inandout e_stophit brace'], more: 'strike brace' });                    // each round asks: will you attack, or will you wait?
s('flagellants', { turn: ['s_lash e_swarm brace', 'e_swarm e_sermon e_chant', 's_lash e_cudgel e_closeranks', 'e_swarm e_harder', 'e_sermon e_chant e_cudgel'], more: 'e_cudgel e_closeranks' });
s('greysister', { turn: ['e_slowpoison e_coated s_absolve?lostLast:brace', 'e_finish?youHurt:e_coated e_dirt', 's_absolve?lostLast:guard e_coated e_wishill', 'e_finish e_knit', 'e_coated e_slowpoison brace'], more: 'e_shiv brace' });   // it was in the cup before you sat down
s('lostsoldier', { turn: ['s_answerkind e_bristle', 'strike parry', 's_answerkind e_fade', 'e_bristle strike brace'], more: 'strike brace' });
s('reavers', { turn: ['s_torch e_closeranks e_warcry', 's_allhands e_jostle', 'gash strike e_closeranks', 's_allhands e_regroup', 'gash e_allatonce brace'], hurt: ['o_chiefaxe e_closeranks', 's_allhands gash brace', 'o_chiefaxe e_regroup'], more: 'strike e_closeranks' });
s('hildeth', { turn: ['sn_owed?!lostLast:n_sickle n_thread', 'n_sickle murmur', 'n_thread n_sickle', 'sn_owed?!lostLast:n_sickle e_wishill brace', 'n_thread e_blacken?youHexed:murmur'], more: 'n_thread brace' });
s('sergeant', { turn: ['e_shieldwait strike', 's_shieldrush parry', 'strike e_order brace', 'e_shieldwait s_shieldrush', 'strike e_cudgel parry'], more: 'strike brace' });            // a wall, and then the wall comes at you
s('siege-wright', { turn: ['s_ram o_mantlet e_dirt', 'o_mallet brace', 'o_mantlet e_cudgel e_order', 'o_mallet e_dirt'], more: 'e_cudgel brace' });
s('knocker', { turn: ['s_knock e_shriek', 'e_closein e_chill', 's_threeknocks e_fade', 'e_through e_shriek guard', 'e_closein e_chill'], hurt: ['s_threeknocks e_chill brace', 'e_through e_closein e_wishill', 'e_shriek e_through'], more: 'e_through e_wishill' });
s('wight', { turn: ['s_gravecold e_knit', 'e_closein?youHexed:s_gravecold e_wishill', 's_gravecold e_chill brace', 'e_blacken?youHexed:s_gravecold e_knit', 'e_closein e_dirge brace'], more: 'e_chill e_knit' });
s('the-pack', { turn: ['s_scent e_swarm', 'e_punish?youLostLast:s_worry e_jostle', 's_worry e_bite e_closeranks', 'e_punish?youLostLast:s_worry s_scent'], hurt: ['e_punish?youLostLast:s_worry e_bite e_closeranks', 's_worry e_closeranks e_jostle', 's_scent e_punish?youLostLast:s_worry e_jostle'], more: 'e_bite e_closeranks' });
s('hangedmen', { turn: ['s_kick o_rope', 'e_chill e_knit o_rope', 's_kick e_wishill', 'e_closein o_rope brace', 's_kick e_knit'], more: 'e_chill e_knit' });
s('grave-bride', { turn: ['s_veil e_chill', 's_vow e_court', 'e_chill e_gravedust e_knit', 's_veil e_dirge brace', 's_vow e_wishill', 'e_chill s_veil e_court'], more: 'e_chill e_knit' });
s('hart', { turn: ['s_getsup?lostLast:e_antlers e_hackles', 's_getsup?lostLast:e_antlers e_hooves', 's_getsup?lostLast:e_hooves e_antlers', 's_getsup?lostLast:e_antlers e_hackles e_dirt'], hurt: ['s_getsup?lostLast:e_antlers e_hooves brace', 's_getsup?lostLast:e_hackles e_antlers e_dirt', 's_getsup?lostLast:e_antlers e_hooves guard'], more: 'e_antlers brace' });
s('halberdiers', { turn: ['s_count1 e_setspears', 'strike e_hook', 'e_allatonce brace', 's_count1 e_closeranks', 'strike e_cudgel', 'e_allatonce e_setspears'], more: 'strike e_closeranks' });          // One. Two. You know what comes after two
s('confessor', { turn: ['s_whatyoufear?youNerve:e_goinpeace strike', 's_whatyoufear?youNerve:e_goinpeace e_hardquestion', 's_whatyoufear?youNerve:e_goinpeace parry', 's_whatyoufear?youNerve:e_goinpeace e_sap strike', 's_whatyoufear?youNerve:e_goinpeace guard'], more: 'strike guard' });
s('weirthing', { turn: ['s_itdrinks e_coils', 'e_dragdown brace e_net', 's_itdrinks guard', 'e_cudgel e_coils', 'e_dragdown s_holdunder brace'], more: 'e_dragdown brace' });
s('icebell', { turn: ['s_toll e_frozengrip', 'e_icegives brace', 's_toll e_chill', 'e_icegives e_net', 's_toll s_toll e_frozengrip'], more: 'e_frozengrip brace' });                      // every toll falls due
s('fingerkeeper', { turn: ['s_countshort e_candlestick', 'e_candlestick e_jostle strike', 'inandout e_hardquestion', 's_countshort strike', 'e_candlestick parry e_jostle'], more: 'strike brace' });
s('ceolwulf', { turn: ['s_hoarfield e_bristle', 'lunge parry', 'strike inandout e_dirt', 's_hoarfield e_fade', 'inandout e_clinch', 'lunge strike brace'], more: 'strike brace' });

// ==== LORDS: three cards a round, a second plan from half Health down, and rare cards ====
s('drunkknight', { turn: ['s_drill e_dirt', 's_greatswing e_drink', 'inandout e_jostle', 'e_harder brace', 's_greatswing inandout'], hurt: ['s_drill s_greatswing', 'e_harder e_drink inandout', 'e_greatblow brace'], more: 'inandout brace' });   // half the time he remembers how it is done
s('ferryman', { turn: ['s_pole s_fare', 'e_dragdown s_pole brace', 's_fare e_hook e_dirt', 's_holdunder s_pole', 's_pole parry e_net'], hurt: ['s_holdunder s_fare s_pole', 'e_dragdown e_hook parry', 't_maul s_fare'], more: 's_pole brace' });
s('reeves-champion', { turn: ['s_salute strike', 's_firstblood parry', 'e_stophit e_getinside brace', 's_salute e_measure', 'lunge e_dirt guard'], hurt: ['s_firstblood e_stophit brace', 'e_greatblow s_salute', 'e_getinside lunge parry'], more: 'strike brace' });
s('trialchampion', { turn: ['s_gauntlet e_measure', 's_judgement parry', 'lunge brace', 's_gauntlet e_hammer guard', 'e_measure e_finish'], hurt: ['s_judgement e_measure', 'cleanstroke parry', 'e_finish s_gauntlet brace', 'e_greatblow e_clinch'], more: 'strike brace' });
s('deacon', { turn: ['s_verse e_plate', 's_hymn e_chant', 'e_sermon e_plate guard', 's_hymn e_hardquestion', 'e_sermon e_chant e_wishill'], hurt: ['s_hymn e_sermon e_chant', 's_verse e_prayer strike', 'e_sermon s_hymn e_plate'], more: 'e_sermon e_chant' });
s('hedgeknight', { turn: ['s_couch e_visor', 'lunge e_dirt', 's_ridedown parry', 'e_visor inandout', 'e_hammer strike brace'], hurt: ['e_stophit s_ridedown brace', 's_couch parry strike', 'cleave e_clinch', 'e_hammer e_visor'], more: 'strike brace' });
s('ploughcaptain', { turn: ['e_offthisfield gash', 'e_mattock e_bristle', 's_breakbread strike', 'e_mattock brace e_dirt', 'gash brace e_offthisfield'], hurt: ['s_breakbread e_offthisfield', 'e_mattock gash brace', 'e_offthisfield e_harder', 't_stonehand e_bristle'], more: 'strike brace' });
s('revenant-knight', { turn: ['s_rksalute e_closein', 'lunge e_dirt', 'strike e_dirge', 'lunge brace', 'e_closein e_chill'], hurt: ['s_rksalute lunge', 'lunge e_court', 'e_closein e_dirge', 'cleave brace', 'lunge e_chill'], more: 'e_chill brace' });   // salute, cut, raise, fall: the order never changes
s('thieftaker', { turn: ['e_strew s_soften', 's_closetrap e_net', 'e_clapirons e_bristle', 's_soften e_net strike', 'e_strew e_clapirons guard'], hurt: ['s_closetrap s_soften e_bristle', 'e_greatblow e_net', 's_soften e_clapirons e_strew', 't_maul e_bristle'], more: 'e_clapirons brace' });
s('headsman', { turn: ['s_heft e_dirt', 's_wrench brace', 'e_hammer e_wishill parry', 'e_closein e_cudgel guard', 's_heft e_order'], hurt: ['s_heft e_closein', 's_wrench parry', 't_stonehand brace', 'e_hammer e_order e_cudgel'], more: 'e_cudgel brace' });
s('tourney', { turn: ['s_lance1 brace', 'e_rush e_dirt', 'lunge parry', 'e_harder e_stophit brace', 'e_hammer guard'], hurt: ['s_lance1 e_harder', 'lunge e_clinch', 'e_hammer brace', 'cleanstroke parry', 'e_rush e_stophit guard'], more: 'strike brace' });
s('flayedprior', { turn: ['s_penance e_chant', 's_knives e_chant', 'e_sermon e_wishill guard', 's_knives gash', 's_penance e_prayer'], hurt: ['s_knives brace', 's_penance guard', 'e_sermon gash e_prayer', 's_knives e_dirt'], more: 'gash brace' });
s('palesaint', { turn: ['e_chill s_blessing e_sermon', 's_laylow e_chant', 'e_chill e_through e_wishill', 's_blessing e_greatblow', 's_laylow e_prayer'], hurt: ['s_laylow e_through e_court', 'e_greatblow s_blessing', 't_unname e_sermon e_chant', 'e_through e_chill e_prayer'], more: 'e_chill e_chant' });
s('finder', { turn: ['s_question e_clapirons brace', 's_brand e_hardquestion', 'e_sermon e_chant s_question', 's_brand e_clapirons', 'e_sermon e_prayer e_hardquestion'], hurt: ['s_brand s_question e_chant', 's_brand e_sermon guard', 's_question e_clapirons e_prayer', 's_brand t_breakguard'], more: 'e_sermon e_hardquestion' });   // he fills your hand with Dread, and then he asks again with the iron
s('oathbreaker', { turn: ['s_sneer strike', 'lunge parry', 's_breakguard e_dirt', 's_sneer gash', 'inandout lunge brace', 's_breakguard e_clinch'], hurt: ['s_breakguard lunge', 's_sneer cleanstroke', 't_breakguard brace', 'inandout gash e_bristle'], more: 'strike brace' });
s('creditor', { turn: ['e_lien e_plate', 's_interest e_court', 's_foreclose e_fine', 'strike e_lien', 's_interest e_plate brace', 'e_fine e_lien e_court'], hurt: ['s_foreclose s_interest', 'strike e_fine e_court', 's_interest e_lien e_plate', 't_foreclose e_court'], more: 'e_lien brace' });   // what you owe him is what he hits you with
s('cult-hierophant', { turn: ['e_wishill strike', 's_ring guard', 's_unname e_through', 'e_blacken e_prayer', 's_ring brace'], hurt: ['s_unname s_ring', 'e_blacken?youHexed:strike e_prayer', 's_ring e_wishill guard', 'blight e_blacken'], more: 'e_through brace' });
s('mirror', { turn: ['strike s_coat', 'e_measure?youLong:lunge parry', 's_yourface guard', 'strike lunge parry', 's_coat e_measure'], hurt: ['s_yourface s_coat', 'cutcover strike', 'e_measure lunge brace', 's_yourface cleanstroke parry'], more: 'strike guard' });
s('nightmother', { turn: ['s_forbid s_brew', 'e_coated e_blacken guard', 'e_shriek e_sap', 's_forbid murmur e_fade', 'e_blacken e_coated e_wishill'], hurt: ['s_forbid e_blacken guard', 's_brew t_unname', 'e_shriek e_blacken guard', 'blight s_forbid e_dirge'], more: 'e_coated e_wishill' });
s('yearking', { open: ['n_hart n_seed'], turn: ['n_summer brace', 'n_limb n_bark', 'sn_dead n_hook e_dirt', 'n_seed n_limb'], hurt: ['n_summer n_bark', 'lunge n_seed', 'sn_dead n_bark', 't_maul n_seed'], more: 'n_limb n_bark' });                         // seed, summer, reaping, and the dead of the year
s('the-host', { turn: ['s_delighted s_courtesy', 'e_slowpoison strike brace', 's_delighted e_sap strike', 's_courtesy guard', 'strike s_delighted'], hurt: ['s_courtesy brace', 's_delighted e_through strike', 'e_greatblow guard', 't_knock s_delighted'], more: 'strike brace' });
s('captain', { turn: ['e_setspears s_pushpike', 'e_order e_allatonce', 's_doublepay e_closeranks strike', 'lunge e_stiffen', 's_pushpike e_dirt e_closeranks'], hurt: ['s_pushpike e_setspears', 't_pushpike e_order', 'e_greatblow e_closeranks', 's_pushpike e_stiffen strike'], more: 'strike e_closeranks' });
s('jarl', { turn: ['s_shieldstorm e_dirt', 's_horn e_setspears', 'strike e_warcry brace', 'gash e_closeranks', 's_shieldstorm e_bristle'], hurt: ['o_jarlaxe e_closeranks', 's_shieldstorm gash', 's_horn o_jarlaxe', 'deadonfeet e_setspears'], more: 'strike e_closeranks' });                 // bleed you all day, and collect at the end
s('wulfrun', { turn: ['s_everyman o_hotsand', 'o_portcullis brace', 'e_snapshot e_bristle', 's_everyman e_strew', 'o_portcullis parry'], hurt: ['s_everyman o_portcullis', 'e_snapshot bulwark', 't_marrowall brace', 'o_hotsand e_bristle e_snapshot'], more: 'e_snapshot brace' });
s('fallen-paladin', { turn: ['s_smite brace', 'lunge s_light parry', 'e_hammer e_wishill', 's_smite s_light', 'e_closein e_through guard'], hurt: ['s_smite e_through', 'cleanstroke s_light parry', 'e_hammer s_smite brace', 't_breakguard s_light'], more: 'strike parry' });
s('mute', { turn: ['s_raise e_bristle', 'strike guard', 'strike brace', 'strike e_dirt', 'strike shieldarm'], hurt: ['s_raise strike', 'strike shieldarm', 'strike e_bristle', 'strike e_dirt brace'], more: 'strike brace' });                                                                                                                                        // up, higher, down, and he has to pull it free
s('barrowking', { turn: ['s_crown e_court', 's_tribute e_chill', 'e_dirge e_through guard', 'e_greatblow e_wishill', 's_tribute e_court'], hurt: ['e_greatblow s_crown', 't_stonehand e_court', 'e_dirge e_through e_court', 's_tribute e_greatblow brace'], more: 'e_chill e_court' });
s('vigilbearer', { turn: ['s_firstman e_knit', 'e_secondman e_chill', 'e_thirdman parry', 'e_greatblow brace'], hurt: ['s_firstman e_secondman', 'e_thirdman e_chill e_knit', 'e_greatblow parry', 'e_secondman e_thirdman brace'], more: 'e_chill brace' });
s('flintthree', { turn: ['e_answerroll e_setspears', 's_arrears brace', 'strike e_chill e_knit', 'e_answerroll e_closeranks', 's_arrears e_chill'], hurt: ['e_answerroll strike e_knit', 's_arrears e_setspears', 'e_answerroll e_chill e_closeranks', 't_maul brace'], more: 'strike e_closeranks' });
s('wallcaptain', { turn: ['e_wallpikes e_setspears', 's_laystone?lostLast:e_bristle strike', 'e_wallpikes s_laystone?lostLast:e_dirt', 'e_cudgel e_dirt s_laystone?lostLast:brace', 'e_wallpikes s_laystone?lostLast:e_bristle'], hurt: ['s_laystone?lostLast:e_bristle e_wallpikes', 'strike s_laystone?lostLast:brace e_bristle', 't_stonehand s_laystone?lostLast:brace', 'e_wallpikes e_setspears'], more: 'strike brace' });
s('chaincaptain', { turn: ['e_standdeliver e_setspears', 's_shiptoll gash', 'e_snatch strike e_closeranks', 's_shiptoll e_net', 'e_swarm e_standdeliver brace'], hurt: ['s_shiptoll e_swarm brace', 'gash e_snatch e_setspears', 's_shiptoll strike e_net', 't_shiptoll bulwark'], more: 'strike e_closeranks' });

// ==== THE FOUR OF THE LAST STAGE AND THE GREAT DEAD ====
s('lastlord', { turn: ['s_standard strike', 's_command e_measure', 'e_hammer e_order brace', 'lunge e_stiffen s_command', 'e_greatblow parry'], hurt: ['s_command e_greatblow', 's_standard cleave', 'e_hammer bulwark strike', 't_maul e_measure', 's_command lunge e_order'], more: 'strike parry' });
s('hollowking', { turn: ['s_decree e_court e_chill', 's_crownfall e_sap', 'e_dirge e_through e_prayer', 's_crownfall e_court', 'e_chill s_decree e_through'], hurt: ['s_crownfall e_through', 't_crownfall e_court', 's_decree e_dirge e_chill', 's_crownfall tn_dead e_sap'], more: 'e_chill e_court' });
s('weepingsaint', { turn: ['s_tears e_through', 's_stonehand e_court', 's_tears e_wishill e_dirge', 's_stonehand e_through', 'e_dirge e_court s_tears'], hurt: ['s_stonehand e_through', 't_stonehand e_court', 's_tears e_dirge e_through', 's_stonehand s_tears tn_dead'], more: 'e_through e_court' });
s('ashenhost', { turn: ['s_march e_closeranks', 's_bury e_chill e_dirge', 's_march e_through', 'e_closeranks s_march s_bury', 'e_greatblow e_chill'], hurt: ['s_march e_greatblow', 's_bury e_dirge e_closeranks', 's_march e_through brace', 't_march bulwark'], more: 's_march e_closeranks' });
s('choirbelow', { turn: ['s_cverse e_chant', 'e_sermon e_chant', 'e_through e_sermon e_chant', 'e_sermon e_dirge', 'e_dirge e_through e_chant'], hurt: ['e_sermon e_chant e_through', 's_cverse e_dirge', 'e_sermon e_through e_chant', 't_unname e_chant', 'e_dirge e_sermon'], more: 'e_through e_chant' });
s('palerider', { open: ['s_hour e_fade'], turn: ['e_greatblow e_fade', 's_glass e_through', 'strike e_court', 'e_greatblow e_sap', 's_glass e_court'], hurt: ['e_greatblow e_through', 's_glass e_court', 'cleave e_fade', 't_toll e_through e_court'], more: 'e_through e_court' });
s('famine', { turn: ['s_gnaw s_emptybowl', 'e_closein e_through brace', 's_gnaw s_swallow', 'e_through s_emptybowl e_closein', 's_gnaw e_knit'], hurt: ['s_gnaw e_through', 's_swallow s_gnaw', 's_emptybowl e_closein e_knit', 's_gnaw t_swallow'], more: 'e_closein s_emptybowl' });
s('bone-saint', { turn: ['s_reliquary e_chill', 'e_gravedust s_benediction', 'e_through e_dirge e_court', 's_benediction e_chill murmur', 's_reliquary e_gravedust'], hurt: ['s_reliquary e_through e_chill', 'e_gravedust s_benediction e_dirge', 'e_through e_blacken e_court', 'blight e_chill tn_dead'], more: 'e_chill e_court' });

// Cards of your own schools that a strong enemy plays: what the card says when the enemy holds it.
const cards = {
  twist: 'Deals {a5}. You gain [2] **Bleed**, and [1] more for each **Bleed** already on you (up to [8] more).',
  cleave: 'Deals {a28}.',
  cleanstroke: 'Deals {a12}. Guard does not block this attack.',
  cutcover: 'Deals {a12}. The enemy gains {g12} Guard.',
  shieldarm: 'The enemy gains {g11} Guard.',
  bulwark: 'The enemy gains {g14} Guard.',
  blight: 'You gain {h2} **Hex**, and [1] more for each **Hex** already on you (up to [10] more).',
  deadonfeet: 'Deals {a16}. Then you lose [2] Health for each **Bleed** on you (up to [40]). The **Bleed** stays.',
  t_maul: 'Deals {a13}. Then the enemy deals {a7}, and Guard does not block the second attack.',
  t_pushpike: 'Deals {a7} [2] times. The enemy gains {g5} Guard.',
  t_breakguard: 'You lose all your Guard. Then the enemy deals {a10}.',
  t_unname: 'You lose all your Guard. You gain {h2} **Hex**.',
  t_stonehand: 'Deals {a12}, and [1] more for each 2 Health you are missing (up to [10] more).',
  t_toll: 'At the end of the round [2] rounds after this one, you lose [14] Health. Guard does not block this loss.',
  t_knock: 'At the end of next round, you lose [11] Health. Guard does not block this loss.',
  t_marrowall: 'Deals {a18}, and [4] more for each round gone by (up to [24] more).',
  t_crownfall: 'Deals {a12}, and [4] more for each Burden in your deck (up to [16] more).',
  t_march: 'Deals {a4}, and [2] more for each round gone by (up to [10] more).',
  t_swallow: 'The enemy heals [1] Health for each 2 Guard you have (up to [8]). Then you lose all your Guard.',
  t_foreclose: 'Deals {a10}, and [1] more for each 4 coin you carry (up to [16] more).',
  t_shiptoll: 'Deals {a5}, and [1] more for each 4 coin you carry (up to [10] more).',
  tn_dead: 'The enemy gains {g8} Guard. The enemy heals [3] Health.',
};
// ---- The rivals (design/cards/rivals.js): the plans of the nine, and what your cards say when a rival holds them, from a file of their own ----
require('./rivals.js').scripts({ s, cards });
// ---- The pursuers (design/cards/hunters.js): the plans of the nine who come after you, from a file of their own ----
require('./hunters.js').scripts({ s, cards });

// a row as the game reads it: a card is its id, 'a|b' a list, 'a?q:b' an object
const row = r => r.trim().split(/\s+/).filter(Boolean).map(x => { if (x.includes('|')) return x.split('|'); const m = /^(\w[\w-]*)\?(!?\w+)(?::([\w-]+))?$/.exec(x); return m ? Object.assign({ if: m[2], then: m[1] }, m[3] ? { else: m[3] } : {}) : x; });
module.exports = { scripts: S, cards, row };
