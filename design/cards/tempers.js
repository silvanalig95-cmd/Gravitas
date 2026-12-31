// What an enemy does once it is broken, and what it gives you if you let it go. Every enemy that can break stands here, and nobody else.
// The rule: play/game/fight.js, A BROKEN ENEMY. The reasons, the numbers and the measurements: design/escape/ESCAPE.md. play/game/data/build.js lays each entry on its enemy (foe.broken) and checks it.
//
//   t(id, temper, spare, rows)
//   temper   coward    it goes behind its Guard, and gets away soon
//            order     soldiers and swordsmen: an attack and a Guard card, a lower chance that rises quickly
//            bolts     beasts, thieves, and people who only want to be elsewhere: no Guard, and gone soon
//            bargains  the rich and the clever: weak cards, a low chance, and more for you if you let the enemy go
//            stand     a last stand. It has nowhere to go or will not: it never gets away, nothing of it is halved, and none of its cards gives Guard
//   spare    lead      it tells you what lies ahead                 favour    its realm hears of it
//            gear      it leaves you a piece of gear                tale      the tale goes ahead of you
//            rest      the fight is over and you catch your breath
//            (what each is worth: spareOf in play/game/run.js, and for the Gauntlet in gauntlet.js)
//   rows     the cards of one round from left to right, as in foe-scripts.js, all of them cards of its own plan. The rows follow one another round by round. No Wind-ups: a broken enemy has no next round in mind.
'use strict';
const T = {}, t = (id, temper, spare, rows) => { T[id] = { temper, spare, rows }; };

// ---- behind their Guard ----
t('tollmen', 'coward', 'lead', ['guard e_jostle', 'e_closeranks e_cudgel', 'e_bristle e_jostle']);            // "Leave the box! Run!"
t('bailiffs', 'coward', 'favour', ['e_bristle e_clapirons', 'e_closeranks e_fine', 'y_stand e_cudgel']);
t('resurrection', 'coward', 'lead', ['brace e_net', 'e_dirt e_net', 'brace e_cudgel']);
t('relic-thief', 'coward', 'lead', ['brace e_slip', 'e_fade e_dirt', 'e_slip e_lift']);
t('greysister', 'coward', 'rest', ['guard y_sick', 'brace e_knit', 'guard e_coated']);                        // she nursed once
t('plaguecart', 'coward', 'lead', ['guard e_cudgel', 'brace e_foulbreath', 'guard s_quicklime']);
t('crossbowmen', 'coward', 'lead', ['e_closeranks e_strew', 'brace e_snapshot', 'e_closeranks y_driveback']);
t('fletcher', 'coward', 'gear', ['guard e_strew', 'brace e_snapshot', 'guard e_coated']);                      // he does not work near
t('fingerkeeper', 'coward', 'gear', ['guard e_jostle', 's_countshort inandout', 'guard e_hardquestion']);      // "Take the box."
t('ceolwulf', 'coward', 'tale', ['brace e_fade', 'shieldarm strike', 'e_bristle inandout']);                   // he has left a field before
// ---- in order ----
t('sergeant', 'order', 'favour', ['guard strike', 'brace s_shieldrush', 'guard y_driveback']);
t('men-at-arms', 'order', 'favour', ['e_closeranks strike', 'e_closeranks s_closegap', 'e_dressranks e_swarm']);
t('halberdiers', 'order', 'favour', ['e_closeranks strike', 'e_closeranks e_allatonce', 'e_setspears e_hook']);
t('captain', 'order', 'favour', ['e_closeranks strike', 'e_stiffen strike', 'e_setspears s_pushpike']);
t('reavers', 'order', 'gear', ['e_closeranks strike', 'brace gash', 'e_closeranks s_allhands']);
t('reeves-champion', 'order', 'favour', ['parry strike', 'brace lunge', 'parry e_stophit']);
t('canonsman', 'order', 'favour', ['guard e_rod', 'e_hardquestion e_rod', 'brace e_rod']);
t('r-pravel', 'order', 'favour', ['e_closeranks hiredspear', 'guard e_allatonce', 'e_setspears hiredspear']);  // he will not lose another
t('r-ingeld', 'order', 'gear', ['guard strike', 'brace s_bythehead', 'shieldarm strike']);
t('r-faucane', 'order', 'tale', ['parry lunge', 'brace inandout', 'guard e_getinside']);                       // "The bout is yours. My compliments."
t('r-basilene', 'order', 'rest', ['guard strike', 'brace e_rod', 'e_prayer strike']);
t('h-madoss', 'order', 'favour', ['e_closeranks e_latch', 'brace e_bite', 'e_hackles wf_rundown']);   /* WOLFSKIN B: wf_rundown */
// ---- they bolt ----
t('cutpurses', 'bolts', 'lead', ['e_lift strike', 'e_snatch e_shiv']);
t('beggars', 'bolts', 'lead', ['e_snatch e_swarm', 'e_rifle s_smallhands']);
t('knifeman', 'bolts', 'lead', ['nick e_shiv', 'j4_woundopen e_shiv']);
t('footpad', 'bolts', 'lead', ['e_shiv e_snatch', 's_cutandrun e_shiv']);
t('deserter', 'bolts', 'lead', ['wf_eatsit e_snatch', 's_flail e_snatch']);   /* WOLFSKIN B: wf_eatsit */
t('levy', 'bolts', 'favour', ['e_swarm e_cudgel']);                                                           // a field to cut
t('poacher', 'bolts', 'lead', ['e_snapshot e_strew', 'o_quickshot e_strew']);
t('the-pack', 'bolts', 'rest', ['e_swarm e_bite', 's_scent e_punish']);
t('leper', 'bolts', 'rest', ['e_cudgel s_quicklime', 's_touch s_quicklime']);
t('r-torga', 'bolts', 'lead', ['leftright e_snapshot', 'needlework e_strew']);                                 // "Not worth the skin."
// ---- they bargain ----
t('taxfarmer', 'bargains', 'gear', ['e_fine e_cudgel', 'e_closeranks e_lien', 'e_rifle e_fine']);              // "I can pay you to stop."
t('champion', 'bargains', 'gear', ['brace knee', 'e_clinch e_dirt', 'brace e_wildswing']);
t('hedgeknight', 'bargains', 'gear', ['parry strike', 'e_visor y_lowsun', 'brace inandout']);
t('drunkknight', 'bargains', 'gear', ['e_dirt inandout', 'brace e_jostle', 'brace e_harder']);
t('summoner', 'bargains', 'lead', ['guard e_fine', 'e_hardquestion strike', 'guard e_clapirons']);
t('confessor', 'bargains', 'lead', ['guard e_goinpeace', 'e_hardquestion strike', 'guard e_sap']);
t('sineater', 'bargains', 'rest', ['guard e_corpsebread', 'e_nameyourdead brace', 'guard e_wishill']);         // he takes it on him
t('falsepilgrim', 'bargains', 'lead', ['e_alms e_pilgrimstaff', 'guard e_jostle', 'brace e_shiv']);
t('wallcaptain', 'bargains', 'gear', ['e_closeranks e_cudgel', 'brace strike', 'e_setspears y_driveback']);         // "I kept a chest back."
t('ploughcaptain', 'bargains', 'gear', ['brace strike', 'e_bristle y_driveback', 'brace gash']);
t('chaincaptain', 'bargains', 'gear', ['e_closeranks e_snatch', 'brace strike', 'e_net e_swarm']);
t('r-yrsa', 'bargains', 'gear', ['brace nick', 'e_slip gash', 'brace e_cornered']);
t('r-gwinoss', 'bargains', 'lead', ['wardsign vein', 'brace tally', 'wardsign s_everyknot']);
t('r-lamidor', 'bargains', 'lead', ['inandout e_strew', 'somebodyelse knee', 'e_slip e_dirt']);
t('h-bastane', 'bargains', 'gear', ['brace strike', 'e_net e_clapirons', 'parry e_hemmed']);
t('h-tervesse', 'bargains', 'lead', ['e_fade e_wishill', 'brace e_coated', 'e_hardquestion e_shiv']);
t('h-ulden', 'bargains', 'favour', ['e_fine strike', 'guard e_lien', 'e_hardquestion brace']);
// ---- a last stand ----
t('stonebull', 'stand', 'rest', ['n_hook e_tusk', 'n_hook e_cudgel']);                                         // tied to the tallest stone
t('thresher', 'stand', 'rest', ['o_shortswing e_cudgel', 's_fullswing']);
t('fevered', 'stand', 'rest', ['s_feverstrength', 'e_harder e_feverpasses']);                                  // the gate is shut behind him
t('pitfighter', 'stand', 'tale', ['e_finish knee', 'e_harder knee', 'e_finish e_punish']);                           // the crowd is all round
t('kinsman', 'stand', 'tale', ['s_formybrother strike', 'e_blindwithit strike']);
t('lastlord', 'stand', 'tale', ['e_greatblow strike', 's_command hew', 'e_hammer strike']);
t('h-raedwulf', 'stand', 'tale', ['s_secondpass strike', 'lunge e_hooves', 'hew']);                            // nobody has told him to stop
t('h-cynewulf', 'stand', 'tale', ['s_bothcheeks e_rod', 'e_sermon e_pilgrimstaff', 'e_rod e_pilgrimstaff']);
require('./expansion-3a.js').tempers(t);   // EXPANSION 3A: The Long Winter

// Every breaking point is this share of the number written with the enemy (foes.js and the files beside it). It was 1 until 30 December: with cards that apply Fear nearly every enemy broke in its second round. A last stand keeps the number as written: most of them stand low already.
const BREAKS = .85;
// ==== EXPANSION 3C begin ====
require('./expansion-3c.js').tempers({ t });   // The Old Things: the two that can break
// ==== EXPANSION 3C end ====
// ---- The Unburied (design/cards/expansion-3b.js), from a file of its own ----
require('./expansion-3b.js').tempers({ t });
// ==== EXPANSION 4c begin ====
require('./expansion-4c.js').tempers(t);   // The Drowned Shore: the two that can break
// ==== EXPANSION 4c end ====
// ==== WOLFSKIN B begin ====
require('./wolfskin-foes.js').tempers({ t });   // The Wolfskin: the two that can break
// ==== WOLFSKIN B end ====
module.exports = { tempers: T, BREAKS, TEMPERS: ['coward', 'order', 'bolts', 'bargains', 'stand'], SPARES: ['lead', 'favour', 'gear', 'tale', 'rest'] };
