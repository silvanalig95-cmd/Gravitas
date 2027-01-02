// Which animation of the battlefield belongs to which card. ui/fight-fx.js draws them; this file only says who gets which.
//
//   Strokes.of(card)            the kind of stroke of a card: from the table below, by its id; a card that is not in it goes by rule()
//   Strokes.blow(card)          the same, for a hit: a card whose own stroke is no blow gets the one HITS names, else one its name and school suggest
//   Strokes.own(card)           true: it shows at the frame of the one who plays the card, false: at the frame of the other
//   Strokes.tool(card, stroke)  what is seen in a stroke that knows several things (WITH: a boot instead of a fist), or null
//   Strokes.KINDS[name]         { sort: 'blow' | 'spell' | 'defence' | 'skill' | 'state', own }
//
// The table was written by hand: each card was judged by its name, its words, its type, and what its picture shows. What decides is the main thing
// the card does. A card that can hit has a blow (a blow or a spell); a Guard card has a defence; a trick has what is done in it.
// A new card: add its id to a line. Without a line rule() chooses by name, type, and data, and data/check-strokes.js names it.
(function (root) {
  'use strict';
  // ---- the kinds. blow: a weapon, a body, or a beast, drawn as steel, wood, dust, and blood, without a glow. spell: it may glow.
  const SORT = {
    blow: 'cut cuts heavy axe hammer club lunge spear pikes lance dagger fist bash whip arrow bolt knife sling stone charge hooves mob reap claws bite birds swarm snatch shout dust rope irons',
    spell: 'blood fire lightning light hex dread cold roots water spirits poison',
    defence: 'guard shields hedge wall stand parry dodge ward armour bark',
    skill: 'rally horn bell sharpen ready aim feint measure drink mend breath net strew read oath gauntlet candles cards dice pay sands',
    state: 'shatter heal bleed curse fear weaken stronger doom' };
  const FOE = new Set('bell feint measure net strew gauntlet sands shatter bleed curse fear weaken doom'.split(' '));   // of the defences, skills, and states these are meant for the other side; so are all blows and spells
  const KINDS = {}; for (const s in SORT) for (const k of SORT[s].split(' ')) KINDS[k] = { sort: s, own: s === 'blow' || s === 'spell' ? false : !FOE.has(k) };

  const TABLE = {
    // ---- blades
    cut: `tr_yourownname tr_bareback tr_fromtheroof tr_whatheleft strike cutcover finishit cleanstroke latecut giveandtake outlast travellight backhand thirdcut secondpass redhand tasteofiron countercut answer gash hamstring openhim deepcut cutstraps firstblow fairstroke
      tr_owednothing
      unstained lo_blind lo_quarrel f-hired-blade g-the-sword-remembers g-what-is-left tr_forhire t_cutandrun s_answerkind t_answerkind s_drill s_rkcut s_sneer o_givenback s_namesteel s_formybrother
      e_blindwithit t_formybrother e_thirdman s_hoarfield t_hoarfield bloodprice
      flick oiledblade singlestroke swornstrike onthebeat cutrecover wornedge x_nobodythere x_longmemory`,
    cuts: `twin flurry whirl papercuts lo_return s_knives t_knives t_namecaution
      eelknife`,
    heavy: `overreach hew cleave heldblow cutshort everything bleedfor reckoning nothingleft stepforward makeplain example swornstroke vengeance unbrokenword g-great-stroke g-the-answer s_greatswing2 t_greatswing
      s_rkfall t_rkfall s_judgement2 t_judgement s_breakguard t_breakguard s_yoursword t_yoursword s_firstman t_firstman o_allthree e_secondman s_bythehead t_bythehead
      notuntil wordforword lastofit overcommit druskalone`,
    lunge: `lunge inandout halfsword mastershand jab additup worry riposte stopthrust straight gapinpattern lo_point lo_low lo_stand lo_change lo_allout lo_slow t-long-point e_getinside e_stophit
      s_firstblood t_firstblood
      inagain samedoor firstintent tapstep frombelow faucane passingstep`,
    dagger: `needlework vein coiled coldblood coldfury oldwounds nick twist letitrun deadonfeet pickmoment kidney bootknife hisback cutthroat knifedark shank g-mercy-stroke g-dagger-hand g-the-quiet-thrust
      tr_countittwice
      f-the-lancet f-the-quiet-knife tr_flint e_shiv e_finish e_worry e_coated s_slash t_slash s_drawknife t_drawknife s_courtesy t_courtesy s_bleedyou s_paidblow t_paidblow s_knifecloak t_knifecloak
      s_purseorskin t_purseorskin
      biteback hisownknife flintedge cutandgone steadyhand`,
    knife: `emptyhand`,
    reap: `n_sickle n_summer sn_reap tn_reap`,
    // ---- axes, hammers, wood
    axe: `overhand sunder followthrough breaker backswing fell putback notchedblock g-butchers-work g-hook-the-leg g-no-second-stroke e_greatblow o_chiefaxe o_jarlaxe s_hfall t_hfall s_wrench s_infront t_infront
      e_hook e_mattock s_oldtrade t_oldtrade s_nosleep t_nosleep
      brokenalready allcansee asgood x_oldscore`,
    hammer: `tr_whatheweighed weight maul ringbell bonebreaker stagger e_hammer s_raise s_mfall t_mfall s_maul t_maul o_mallet
      knockaside`,
    club: `tally asheruns seenbefore stepinside measure g-flat-of-the-spade g-pry tr_markstaff e_cudgel e_wildswing e_overhead2 e_harder s_flail t_flail s_warrant2 s_whatworked o_staffhowl s_pole s_soften t_soften
      s_laylow t_laylow s_bigone2 t_bigone s_fullswing o_shortswing t_fullswing o_rake s_askedagain t_askedagain e_rod s_entered t_entered e_pilgrimstaff e_candlestick s_putitdown
      fencrossing altarblood slowbruise x_warmingup`,
    whip: `sig_scourge s_scourging t_scourging s_lash t_lash bloodforblood`,
    // ---- points on a shaft
    spear: `press holdfield waitopening steeled readypoint followblood hiredspear flank thatone manatback g-javelin f-old-drill e_cornered s_atease t_atease
      drivequarry recruit pravelthree`,
    pikes: `levy together pushofpike rollcall s_calledup s_pushpike t_pushpike s_count2 s_count3 t_count3 e_wallpikes
      withothers`,
    lance: `f-lance-couched s_lance t_lance s_lance1 s_lance2 s_lance3 t_lance1 t_lance3 t_secondpass
      ninetylances`,
    // ---- the body, the shield, the crowd
    fist: `tr_lastring shove pommel leftright leadhand headbutt lowblow knee gouge bootin f-last-orders f-what-is-owed e_punish s_embrace t_embrace s_kick t_kick s_gauntlet s_feverstrength t_feverstrength e_goinpeace
      s_bothcheeks
      elbowknee kickstool x_kickstones`,
    bash: `shieldrim dropshield giveback s_shieldrush t_shieldrush s_closegap s_shieldstorm t_shieldstorm s_namecaution
      shoulderin`,
    charge: `tr_glossy bullthrough shoulderthrough rout nr_boar e_rush s_ram t_ram e_tusk s_woundedcharge t_woundedcharge e_antlers sn_charge n_hook tn_charge n_hart`,
    hooves: `nr_horn f-under-the-hooves s_ridedown t_ridedown e_hooves s_secondpass
      baggagetrain`,
    mob: `crowd e_jostle e_closein e_allatonce e_swarm e_hemmed s_allhands t_allhands s_march t_march s_press t_press s_trample s_trample2 t_trample o_passes s_headcount t_headcount s_bowls t_bowls
      e_answerroll s_eventrade t_eventrade`,
    shout: `bellow laugh goad e_shriek e_warcry s_crowd s_command f-a-verse-about-you
      intohisface`,
    // ---- what is shot or thrown
    arrow: `g-loose f-from-the-trees o_quickshot s_nock2 t_nock s_aimed2 t_aimed`,
    bolt: `crossbowman g-quarrel e_snapshot e_span2 e_handgonne2 s_bolt t_bolt s_fbolt t_fbolt`,
    sling: `s_stone t_stone`,
    stone: `nr_hill s_knock2 s_roof t_knock t_roof s_bringout2 s_crownfall t_crownfall s_stonehand t_stonehand s_everyman o_portcullis t_marrowall n_limb sn_called tn_owed s_owedground
      t_owedground
      redwardhinges bleaksisters allholding deadfall`,
    dust: `tr_smokeineyes sand salt s_knock e_dirt e_gravedust s_quicklime t_quicklime s_bury s_threeknocks
      longdrought`,
    // ---- beasts
    claws: `o_turn`,
    bite: `tr_teeth f-hound f-loose-the-dogs e_bite s_worry t_worry s_scent t_scent s_gnaw t_gnaw e_hundredteeth e_latch s_itdrinks s_giventongue t_giventongue
      edgewolf setthemon`,
    birds: `tr_albatross nr_ravens f-go-for-the-eyes e_peck e_rise s_eyes t_eyes`,
    swarm: `s_reliquary2 s_morecomeup t_morecomeup e_overboots e_squeal`,
    // ---- a purse, a rope, a chain
    snatch: `cuthispurse f-quick-fingers e_snatch e_lift e_rifle e_standdeliver e_fine e_breakaway2 e_plate e_lien s_cutandrun s_pardon t_pardon s_smallhands t_smallhands s_tribute s_countcoin2 s_farbank s_interest
      s_foreclose s_foreclose2 t_foreclose s_alms e_alms s_arrears s_shiptoll t_shiptoll s_keptback
      nothisturn x_cutpurse`,
    rope: `thieftakersknot knot promise t-rope-scar s_sackrope t_sackrope s_knot t_knot o_rope s_everyknot t_everyknot
      skalmwheel anklewire edmersnares fourthrope`,
    irons: `irons e_clapirons s_closetrap2 s_key s_keysfor t_keysfor s_worthalive t_worthalive`,
    // ---- blood, the elements, and what is cast
    blood: `spitblood bitedown tithe drain usepain scab pact redmist sharewound writeinred waitforit slowhim white butchersbill stalk bloodtrail runitdown walkitdown showblood spiteye wound deepwound scar bleeding
      nr_blood t-old-arrow e_scab s_penance t_penance t_bleedyou s_drink t_drink t_itdrinks mortify
      oncredit eyeforeye reopenedhands bloodineyes givestones`,
    fire: `cauterise torchbearer nr_whin f-hold-the-light e_sermon s_torch s_torch2 t_torch o_flare s_brand t_brand s_torches t_torches s_greenwood t_greenwood o_embers o_hotsand
      burnstraw`,
    lightning: `nr_sky nr_thunder`,
    light: `rebuke sermon judgement castout requiem blessblade layhands invocation holyday newwords f-shrive t-last-rites s_verse2 s_hymn t_hymn s_reliquary t_reliquary s_benediction t_benediction s_absolve t_absolve
      s_blessing s_light t_light s_smite t_smite o_release
      layahand benison`,
    hex: `tr_breatheonthem murmur illwish pins sourlook layiton hex eye wither spite hollow nameit overlook saidthrice seencoming oldacquaintance hangingcurse passiton foretold badtiming illwished g-the-distaff g-through-the-hole
      e_wishill s_unname t_unname t_interest
      nothingedged namething insidestones colernverse`,
    dread: `tr_oneofthree looktoolong stare cowhim sayname kneesgo falter wearopenly offerterms longshadow lettell nowheretorun unhurried showofforce nowayout nameprice headsenthome witnesses doubt dread shame turncoat g-faceless
      t-show-the-brand tr_hood e_hardquestion s_ring t_ring s_crown t_crown o_stirs o_wakes s_yourface s_forbid s_decree t_decree s_question t_question s_takeiton t_takeiton e_nameyourdead e_askedonce
      s_whatyoufear t_whatyoufear s_nameknown
      standthere nogoodchoice`,
    cold: `nr_frost e_chill s_gravecold t_gravecold e_frozengrip s_coldgetsin t_coldgetsin e_icegives sn_dead
      arnice longwatch`,
    roots: `nr_thorn nr_root nr_wasted nm_crown g-blackthorn sn_roots n_seed tn_dead
      strawking autumnsown`,
    water: `stillwater cleanhands fenwater nr_break nr_beck e_dragdown e_grip s_holdunder t_holdunder o_riverrises s_heave s_heave2 t_heave s_swallow t_swallow s_cverse s_cverse2 s_cverse3 s_chymn t_chymn t_cverse
      s_tears t_tears s_sink t_sink s_peat t_peat e_coils
      carrowboat waitwater ysmeretears samarenebasin holdbreath tertane x_mirefoot`,
    spirits: `jar lullaby dirge olddead hunger crownunderhill nr_hind g-light-the-hand f-the-pale-horse e_dirge e_sap e_through e_court s_weep s_weep2 s_weep3 t_weep s_beckon t_beckon t_tribute
      o_riseagain s_emptybowl t_emptybowl s_veil t_veil s_vow2 e_corpsebread s_leftitopen t_leftitopen`,
    poison: `sourwell blight dregs coat slowpoison pox rot f-herb-wife g-hemlock e_foulbreath e_blacken e_slowpoison s_brew t_brew e_feverpasses s_touch t_touch s_letmehelp t_letmehelp
      murrain`,
    // ---- defences
    guard: `tr_threechains tr_bendtheneck tr_onyourfeet guard breath shieldarm braceforit deflect matchhim staybehind wearhim lowernothing breakonit coverup exactlyenough standsworn turnedge shieldfirst campfollower coverme vowshield shieldweak oath keepword
      notamark takeshield g-let-it-split e_shieldwait g-boss-and-spike o_chaff veteran e_measure
      givehimtime fieldkept lethimbegin twofronts`,
    shields: `strengthnumbers shieldwall shieldstogether closeranks standbehind holdline unbroken g-stand-together e_closeranks e_dressranks t_closegap t_ateathistable
      fillgap shieldbearer x_secondrank`,
    hedge: `keepdistance holdthemoff meetcharge tr_drill e_bristle e_setspears f-set-spears s_count1
      openwall x_points`,
    wall: `tr_sohighawall bulwark digin wallremembers marrowstone g-behind-the-boards g-plant-the-wall t_bury t_keptback t_laystone tn_roots s_pavise o_mantlet s_laystone
      closequarters`,
    stand: `tr_likeastatue tr_hotiron tr_openhand brace hold patience unshaken shoulderit narrowground bide setfeet clench backwall pastcaring oldscars bareteeth stillness steady keepcounsel ironwill lookdeath deadweight setjaw unblinking nottoday saynothing
      standsquare neverfirst lethimcome bloodfloor loom holdeye lethimthink diefor nostepback vigil nr_brock tr_scarred e_lastoffer e_regroup e_stiffen e_clinch e_falter s_yourwalk t_yourwalk n_paws s_countshort
      t_countshort t_findfeet t_putitdown t_bothcheeks e_hackles e_offthisfield t_drill
      waitthrough deadatnoon`,
    parry: `parry turnblade bind bracehaft longguard catch feelout lo_high lo_plough lo_recover lo_door lo_stay lo_forty t_salute t_pole t_namesteel t_rod s_afteryou s_salute s_riposte t_riposte s_rod
      planthaft cometoguard crookedguard sameagain`,
    dodge: `giveground slip backoff stepin closein keepmoving springback doubleback quicken nevertwice momentum fold rollwith somebodyelse hisproblem anticipate bait halfstep threemoves stepahead lo_half lo_nothing
      g-on-your-toes g-show-your-heels e_fade e_slip e_breakaway s_stepfurther s_stepfurther2 t_stepfurther s_watch t_watch t_afteryou e_thrash
      duckunder bothfeet`,
    ward: `wardsign avert psalm martyr compline sanctuary notyet nr_inside nr_circle g-fork-the-curse g-thumb-the-tooth g-a-knot-tied g-the-eleventh-finger f-her-rule e_prayer e_chant t_blessing t_forbid sn_owed n_thread
      gracebefore`,
    armour: `tr_otherskin tightenstraps wellwornkit givenothing weightword g-laced-tight g-visor-down e_visor s_coat t_coat g-nothing-inside`,
    bark: `scartissue nr_hide n_bark
      blackewe x_shakeoff`,
    // ---- skills and tricks
    rally: `rally standardstands onmyword sergeant knowwork spendthem colours standingorders standsto tie_banner tie_colours e_order e_regroup2 e_hueandcry2 s_whistle2 t_calledup t_crowd s_horn2 s_standard t_standard
      t_command s_rally t_rally s_ateathistable
      callup recruitdrum raedwulforders steppedout`,
    horn: `whistle callback g-the-long-note s_whistle t_whistle s_horn t_horn
      openmuster`,
    bell: `bell thirteenth g-call-them-in e_hueandcry s_bringout e_bell s_toll t_toll
      dorvelbell`,
    sharpen: `grudge thousand deadcalm butcher
      whetedge`,
    ready: `toolstrade tryagain knowtools heft windup raisedaxe championspace rhythm insidereach norest secondeffort noquarter takeyourtime lo_talk lo_habit lo_two load_arms f-squire e_overhead s_greatswing s_couch
      s_rksalute s_rkraise t_rksalute s_judgement s_higher s_dragfree t_dragfree s_bigone s_heft t_heft
      drawback letfall fellingstroke axeonblock shielddown makeupmind oncemore`,
    aim: `e_span e_handgonne s_nock s_span s_fspan s_aimed
      lieinwait`,
    feint: `feint drawhimon playdead falseyield nothingbeneath wrongfoot leaddance
      secondintent onetoomany lookover ononeknee`,
    measure: `findbeat coldeye secondlook sizeup takeopening tell watchfeet callit byheart howitends openbook studyhim whilerecovers tr_sight t_nameknown
      valossefloor`,
    drink: `tr_smallsip feed load_physic g-poppy-milk f-pilgrim e_drink s_delighted t_delighted
      breadwater`,
    mend: `dresscut lickwounds footsore load_grain g-probe-and-needle f-bind-it-up t-leechcraft e_knit
      closewound crossmead`,
    breath: `wind gatheryourself layitdown walkitoff drawbreath longbreath savestrength grit runhot bidetime stillhand resolve talking beg weariness s_findfeet s_getsup t_getsup s_breakbread
      leaveshield lighterbyone carvethsilence`,
    net: `g-throw-the-net e_net s_closetrap t_closetrap s_slavenet t_slavenet`,
    strew: `caltrops caltrop e_strew
      pitfall`,
    read: `redledger lesson blackledger absolution bookofnames debt tie_writ f-the-psalter s_warrant t_warrant
      readout outofturn namedbefore calixenepage toomanyplans x_byorder`,
    oath: `givenword herestand quarter keptatlast vowsword parole oldestoath brokenoath broken tr_oathbound t_vow t_sneer
      swornstand valgaroaths`,
    gauntlet: `challenge glove t_gauntlet`,
    candles: `miserere holdlight response penance amen wholeoffice confession plainsong offerup antiphon guilt f-say-the-words s_candles t_candles s_verse t_verse s_vow
      hollownesscandle threenights`,
    cards: `tr_littlehound sleight quick takestock downtolast thinkahead onemoretrick f-something-in-the-pack t_whatworked t_yourface t_key
      callcard turnoutpack putby twoofakind oneofeach`,
    dice: `bones throwitin keepback sidebet evilluck`,
    pay: `buymoment doublepay bribe taxseal s_fare t_fare s_doublepay s_doublepay2 t_doublepay s_countcoin t_countcoin t_farbank t_alms t_arrears
      somebodypays gatemoney quarterday ferryfare`,
    sands: `borrowedtime g-borrowed-time s_hour s_glass s_glass2 t_hour t_glass e_outlast
      hourbehind`,
    doom: `doom`,
    shatter: `nodoorshut x_teardown`,
    weaken: `backdown` };

  // The stroke of these shows at the frame of the one who plays the card, though its kind is meant for the other side: your own blood, a blessing, thorns around you, the scourge.
  const AT_SELF = new Set(`oncredit reopenedhands givestones layahand benison arnice autumnsown carrowboat ysmeretears holdbreath tertane closequarters spitblood bitedown usepain pact redmist bloodforblood wound deepwound scar bleeding nr_blood t-old-arrow e_scab t_bleedyou mortify cauterise torchbearer f-hold-the-light blessblade layhands
    invocation holyday newwords f-shrive t-last-rites s_reliquary t_reliquary s_benediction t_benediction s_absolve t_absolve s_blessing s_light t_light nr_thorn nr_root nr_wasted nm_crown g-blackthorn n_seed tn_dead
    stillwater cleanhands fenwater s_swallow t_swallow t_cverse t_tears e_coils hunger crownunderhill nr_hind e_court o_riseagain t_weep coat pox rot doubt dread shame turncoat illwished caltrop
    irons promise t-rope-scar thieftakersknot thirteenth g-call-them-in e_hueandcry s_scourging t_scourging s_lash t_lash e_rise e_squeal borrowedtime g-borrowed-time t_glass s_glass`.split(/\s+/));
  // and the other way round: words spoken to the other, coins laid in the other's hand
  const AT_OTHER = new Set('readout outofturn namedbefore calixenepage x_byorder talking beg s_breakbread bribe buymoment'.split(' '));

  // Cards whose own stroke is no blow, and that can hit all the same: what is seen when they do.
  const HITS = { lunge: 'e_measure s_salute s_riposte t_riposte e_slip s_afteryou', cut: 't_drill g-boss-and-spike makeupmind', pikes: 'f-set-spears s_count1 openwall', charge: 'e_hackles s_getsup', fist: 'e_offthisfield', dust: 'o_chaff', bite: 'e_thrash',
    club: 's_rod', rope: 'n_thread', stone: 's_laystone pitfall', spear: 'veteran', bash: 's_pavise o_mantlet', dagger: 'e_fade s_watch', hammer: 's_higher dorvelbell', axe: 'drawback fellingstroke axeonblock' };

  // With what: which shape of ui/fight-shapes.js is seen in the strokes that can show more than one (without an entry: a sword, a fist, a bow, a man in his own dust).
  const WITH = { axe: 'drawback letfall fellingstroke axeonblock heft raisedaxe windup championspace norest s_heft t_heft', hammer: 's_higher s_dragfree t_dragfree', club: 'planthaft e_overhead s_bigone s_rod t_rod t_pole', lance: 's_couch', bolt: 'e_span e_handgonne s_span s_fspan',
    sword: 'makeupmind shielddown oncemore s_rksalute t_rksalute s_rkraise lo_talk lo_habit lo_two load_arms f-squire toolstrade knowtools insidereach rhythm tryagain', boot: 'kickstool x_kickstones knee bootin s_kick t_kick',
    boar: 'nr_boar e_tusk e_hackles s_woundedcharge t_woundedcharge', stag: 'e_antlers n_hart n_hook sn_charge tn_charge', ram: 's_ram t_ram' };

  // EXPANSION 3A begin: The Long Winter (design/cards/expansion-3a.js)
  { const X3 = { axe: 'fellit', heavy: 'intothegap timetheswing standingatdawn', cuts: 'acrosstheice', lunge: 'fasterthanfear stepinthesnow finishearly', dagger: 'smokehole stillwarm', cut: 'tothebone thinice', cold: 'weightofsnow w_breath w_whiteout s_heavierbythehour t_heavierbythehour w_coldesthour w_meltwater', candles: 'ninthcandle', stand: 'sititout handsbehind', shields: 'theiceholds behindtheshield',
      bite: 'hazelhound f-the-bear s_unfed t_unfed w_sleeve w_lean s_whatsheisowed t_whatsheisowed w_throat s_thetithe t_thetithe w_trough bothsides', dread: 'howlsatthedoor s_nomorning t_nomorning w_somethingout', rally: 'winterquarters', feint: 'shortestday w_ring', fire: 'midwinterfire', bleed: 'redsnow', mob: 'beatersinthewood', hammer: 'paidbackinfull', spirits: 's_twoyearsunder t_twoyearsunder',
      breath: 'blowonfingers', mend: 'bankedfire coalinthehorn lastofthewood ninedaysrations', guard: 'furandgrease w_fullbelly w_liesdown w_rubsitsneck', wall: 'snowedin w_freezesover', charge: 'sametracks s_itpassesover t_itpassesover w_turnsup w_harness f-the-team', club: 'f-the-pole', claws: 's_thewholebear t_thewholebear w_pawsaside', irons: 'w_fouryards', stronger: 'w_standsup w_chainswings w_turnsround w_nolighter', ward: 'w_rime w_emptyseat w_lampsgoout', bark: 'w_stillthere', fist: 'w_holdson', bell: 'w_farbells', knife: 'f-skinning-knife' };
    for (const k in X3) TABLE[k] = (TABLE[k] || '') + ' ' + X3[k]; HITS.cut += ' redsnow'; HITS.light = ((HITS.light || '') + ' ninthcandle').trim(); HITS.hammer = ((HITS.hammer || '') + ' behindtheshield').trim(); HITS.fire = ((HITS.fire || '') + ' midwinterfire').trim(); HITS.cold = ((HITS.cold || '') + ' theiceholds').trim(); }
  // EXPANSION 3A end
// ==== EXPANSION 3C begin ====
  // The Old Things (design/cards/expansion-3c.js, play/game/data/x3c.js)
  for (const [k, ids] of Object.entries({ cut: 'f-one-two-three to_lean', cuts: 'to_did so_did', heavy: 'swungfirst o_twice', lunge: 'samebook so_signs to_signs', dagger: 'f-nobody-saw-him ateverycut', spear: '', hooves: 'droversalt tr_herd f-bring-them-in edranload', mob: 'o_dance', bite: 'hendrethdogs', club: 'so_render o_ladle', whip: 'o_train o_wreath', stone: 'so_lean o_drops o_rocks o_topple so_runner to_runner o_grind o_hopper o_beam',
    dust: 'o_heel', claws: 'o_edge o_comes o_lip', snatch: 'o_nobody', water: 'wendnessdam so_leave o_swallow o_silt o_brim o_race to_leave', fire: 'o_scald o_boil o_tips to_render', cold: 'so_draught to_draught thrandpurse', hex: 'pinsinhem skalmmidwife o_flour o_deed', dread: 'stonescry nobodycrosses o_knock o_behind', spirits: 'o_cup so_ring to_ring o_veil o_length o_dowry o_rises',
    guard: 'vowatrail waitbell o_lid o_another o_hinge', stand: 'letthemlook dryround o_recount', dodge: 'halfabeat changeplaces o_thin', bark: 'o_moss', bash: 'cutshield', ward: 'g-tree-at-ostrel', light: 'swornpsalter', rally: 'roundfire letthemcome', ready: 'elmboard onethatcounts thirdtime keepitwarm o_axle', measure: 'briarlesson so_price to_price', feint: 'makeitquick notricks handtomouth', oath: 'orrantruce o_pen o_term',
    sharpen: 'nohalfmeasures firstblood ormbrookfair', shatter: 'shieldsdown', mend: 'o_sacks', breath: 'o_still' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
// ==== EXPANSION 3C end ====
  // ==== EXPANSION 3B: The Unburied begin ====
  for (const [k, ids] of Object.entries({
    wall: 'pavisebearer', horn: 'fifer', spear: 'oldsoldiers', candles: 'singingboy rc_finger goodasfirst fourtocarry f-wash-and-wind', mend: 'laysister f-off-the-cart', ward: 'osmer v_mid', rope: 'tetheredgoat', hex: 'strawchild everyblade', dread: 'stillstanding walksbehind knowsyourhouse ninenights s_hearitout v_high f-she-says-his-name o_coldwelcome',
    curse: 'nothingstays s_seatkept', spirits: 'headlessdrummer officedead x3_sin s_shroud o_nopriest s_byyourownhand t_byyourownhand o_learnt v_mid2', fire: 'burnwithrest', breath: 'onyourfeet', rally: 'workoftwo carryhome burialparty s_fifthman', strew: 'shallowgrave o_tampdown', snatch: 'gravegoods s_takenforrent t_takenforrent',
    cards: 'barrownight withinreach t_hearitout', dagger: 'sameplace', blood: 'digwithhands', hammer: 'earthonlid', light: 'swornonbone', oath: 'sworetogether', poison: 'newgravedirt', bleed: 'lookdown', charge: 'untilhedrops', pay: 'x3_gift s_account', drink: 'g-place-at-the-table t_seatkept',
    club: 'g-six-foot-down s_digyourplace t_digyourplace o_undercrossroads', stand: 'f-after-you o_gravestiff', dust: 'o_clay', mob: 'o_outstanding o_everyoneofthem o_householdrises', guard: 'o_yearsbehind o_shiftweight', cold: 't_fifthman', fist: 'o_bearers', lunge: 'o_needle', irons: 'o_sewnshut o_keysatbelt',
    armour: 't_shroud', measure: 'o_measureyou', shout: 's_lowvoice t_lowvoice v_low2 v_high2', heavy: 't_account', bell: 'o_accountread' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  for (const [k, ids] of [['dust', 'o_tampdown'], ['fist', 's_fifthman'], ['shout', 'o_accountread']]) HITS[k] = ((HITS[k] || '') + ' ' + ids).trim();
  // ==== EXPANSION 3B end ====
  // ==== EXPANSION 4D begin ==== people who remember (play/game/data/x4d.js)
  for (const [k, ids] of Object.entries({ mob: 'f-p4-every-goose', bolt: 'f-p4-on-account', light: 'f-p4-he-speaks-first', cut: 'f-p4-his-fathers-sword', wall: 'f-p4-yngvas-shield', stand: 'p4-old-scar' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  // ==== EXPANSION 4D end ====
  // ==== EXPANSION 4A: eight more Ordeals (design/cards/expansion-4a.js) begin ====
  for (const [k, ids] of Object.entries({ charge: 'q4-to-the-ground', bite: 'q4-on-the-girdle', feint: 'q4-somebody-elses-lot', mob: 'q4-hand-in-hand', pay: 'q4-the-musicians', horn: 'q4-his-pipe', snatch: 'q4-the-towns-purse', wall: 'q4-a-little-window q4-what-the-wall-holds',
    mend: 'q4-bread-in-the-basket q4-whole-and-sound', claws: 'q4-another-shape', stand: 'q4-fear-me-not q4-bide-with-thee', spirits: 'q4-every-seven-years', sands: 'q4-till-another-day', heavy: 'q4-tyrfing', breath: 'q4-between-life-and-death', poison: 'q4-both-edges', guard: 'q4-half-a-ring',
    cuts: 'q4-two-souls', ward: 'q4-fear-not', light: 'q4-friend-at-need', rally: 'q4-now-i-can-walk', read: 'q4-reckoning-clear' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  // ==== EXPANSION 4A end ====
  // ==== EXPANSION 4B begin ====
  // two schools in one card, and the cards without a school (design/cards/expansion-4b.js)
  for (const [k, ids] of Object.entries({ rope: 'j4_hold', rally: 'j4_newman j4_cameback j4_pace', guard: 'j4_tire j4_letthru j4_kneel', feint: 'j4_slip', poison: 'j4_threshold', stone: 'j4_ownhands j4_leans j4_moot j4_roof', whip: 'j4_whip', armour: 'j4_mail', hex: 'j4_names', candles: 'j4_ends j4_altarsafe j4_backwards j4_philene',
    cuts: 'j4_another j4_step', stand: 'j4_backs j4_boards', read: 'j4_litnames j4_orders', dagger: 'j4_bead j4_woundopen j4_again j4_gate j4_dropsleft', measure: 'j4_intime', light: 'j4_altar', blood: 'j4_lightheaded', heavy: 'j4_arm j4_skorvald', dread: 'j4_door', oath: 'j4_hand', axe: 'j4_rested j4_never', shields: 'j4_table',
    drink: 'j4_meal', charge: 'j4_shoulder', wall: 'j4_doors j4_cartwood j4_nights j4_yard j4_halvel', arrow: 'j4_arrow', breath: 'j4_round', club: 'j4_answer', parry: 'j4_hands', hammer: 'j4_wait', ready: 'j4_twothings', horn: 'j4_store', cards: 'j4_leftover', sharpen: 'j4_grind', spear: 'j4_pullout', fire: 'j4_winter', net: 'j4_loom' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  for (const [k, ids] of [['stone', 'j4_round'], ['cut', 'j4_twothings']]) HITS[k] = ((HITS[k] || '') + ' ' + ids).trim();
  // ==== EXPANSION 4B end ====
  // ==== EXPANSION 5F begin ====
  // two schools in one card (design/cards/expansion-5f.js)
  for (const [k, ids] of Object.entries({ horn: 'u5_inname', club: 'u5_knocks u5_widow', oath: 'u5_palms u5_body u5_hilt u5_seal', pay: 'u5_eyvar', cut: 'u5_shirt u5_word', stand: 'u5_relief u5_gamli u5_eleven u5_pillar', axe: 'u5_firstin', ready: 'u5_gap u5_poleaxe', rope: 'u5_rope', dread: 'u5_day u5_mask u5_house',
    read: 'u5_deed u5_rules u5_book', measure: 'u5_marshal u5_masters', claws: 'u5_notasked u5_nowolves', parry: 'u5_fists u5_opening u5_white u5_sixth', fist: 'u5_parishes u5_head', strew: 'u5_blackthorn', wall: 'u5_hedge u5_ford', heavy: 'u5_shields u5_right', hex: 'u5_mirror u5_glass', bite: 'u5_dog u5_watch', cuts: 'u5_shoes u5_seventh u5_swords',
    breath: 'u5_fiddler u5_miles u5_halfway', hammer: 'u5_tap u5_anvil u5_noonbell', dagger: 'u5_pins u5_otherhand', shatter: 'u5_lastpin', dodge: 'u5_wall', sands: 'u5_thousand', lunge: 'u5_wrongman', blood: 'u5_samewound u5_answer', light: 'u5_prays', bell: 'u5_bellrope u5_samehour', shout: 'u5_hell u5_wept', candles: 'u5_candle u5_penance u5_priest',
    bash: 'u5_glove', whip: 'u5_prince' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  // ==== EXPANSION 5F end ====
  // ==== EXPANSION 5G begin: cards of two schools (design/cards/expansion-5g.js) ====
  for (const [k, ids] of Object.entries({ dagger: 'w5_closer w5_heron', rope: 'w5_anhour', fist: 'w5_third', lunge: 'w5_sleeve w5_maskoff', cut: 'w5_cheek w5_ring', stone: 'w5_unlifted w5_morning w5_thesk', shout: 'w5_meldar', charge: 'w5_halvard w5_promised-wolf w5_barred', heavy: 'w5_overback', hammer: 'w5_wedge w5_onemore w5_driven', axe: 'w5_axe', spear: 'w5_onepull', bite: 'w5_axe-wolf w5_whistle-wolf w5_lambs-wolf w5_glove-wolf w5_onepull-wolf', claws: 'w5_barred-wolf w5_shutters-wolf w5_lesson-wolf', breath: 'w5_slack', stand: 'w5_show w5_mound w5_lambs w5_grove w5_ninth', guard: 'w5_hood w5_point', parry: 'w5_eleven w5_lesson', wall: 'w5_shutters', bleed: 'w5_straw w5_called', mend: 'w5_room', fire: 'w5_alight', sharpen: 'w5_tenyears', blood: 'w5_feed w5_bowl w5_thirsty w5_liver', measure: 'w5_vein w5_when', read: 'w5_letting w5_table', strew: 'w5_flints', dread: 'w5_lap w5_deadmarch w5_answer w5_answer-wolf w5_prow w5_name-wolf', rally: 'w5_fivemen w5_weeks w5_name w5_rider w5_poles w5_whistle', horn: 'w5_before', hex: 'w5_oneleft w5_doorstep w5_askedin w5_otherhand w5_tied w5_glove w5_brynka', candles: 'w5_shadow w5_promised w5_vespers', ready: 'w5_when-wolf', poison: 'w5_goesbad', shields: 'w5_secondwatch w5_instep w5_shields', light: 'w5_notch' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  for (const [k, ids] of [['stone', 'w5_ninth w5_grove']]) HITS[k] = ((HITS[k] || '') + ' ' + ids).trim();
  // ==== EXPANSION 5G end ====
  // ==== EXPANSION 4F begin: the run of the Gauntlet (design/cards/expansion-4f.js) ====
  for (const [k, ids] of Object.entries({ pay: 'r4_chest', ward: 'r4_jaw r4_verse r4_office', bell: 'r4_bell', read: 'r4_letter', candles: 'r4_lamp', drink: 'r4_seed', guard: 'r4_halfshield', wall: 'r4_marrend', hex: 'r4_thread', rope: 'r4_cord', spear: 'r4_boy r4_corwen', dagger: 'r4_awl r4_gorn', cut: 'r4_cut r4_blade', blood: 'r4_red', heavy: 'r4_ostrand' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  // ==== EXPANSION 4F end ====
  // ==== EXPANSION 4c begin ====
  // The Drowned Shore (design/cards/expansion-4c.js, play/game/data/x4c.js)
  for (const [k, ids] of Object.entries({ light: 's_w4lamp t_w4lamp w4_lampup', pay: 'w4_salvage', rope: 's_w4haul t_w4haul w4_meshes s_w4rope t_w4rope w4_belay', club: 'w4_leadline w4_oar', water: 's_w4under t_w4under s_w4ninth t_w4ninth w4_crews w4_silt w4_goesout w4_spring w4_liesstill f-w4-brings-it-up w4_blows t_w4breach',
    snatch: 's_w4stay t_w4stay', stand: 'w4_touchit', hooves: 'w4_hooves', fist: 'w4_handonhead w4_wethands f-w4-back-under', whip: 'w4_weedhair', mob: 's_w4parish t_w4parish', bash: 'w4_doors', dread: 'w4_knowyou', heavy: 's_w4roll w4_tail s_w4peat', guard: 't_w4roll w4_mussels', charge: 'w4_tailup', shatter: 't_w4peat',
    irons: 'w4_onehand w4_withy', shout: 's_w4breach', wall: 'w4_mend', dust: 'w4_spades', claws: 'f-w4-balance' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
// ==== EXPANSION 4c end ====
  // ==== WOLFSKIN begin: both sides of every card (design/cards/wolfskin.js) ====
  for (const [k, ids] of Object.entries({
    bite: 'ws_knife-wolf ws_eat-wolf ws_seam-wolf ws_tooth-wolf ws_first-wolf ws_drink-wolf ws_ten-wolf ws_morning-wolf ws_leg-wolf', claws: 'ws_door-wolf ws_fold-wolf ws_stay-wolf ws_floor-wolf ws_again-wolf ws_dark-wolf ws_tenth-wolf ws_winter-wolf ws_ulfgyth-wolf ws_upright-wolf ws_road-wolf wc_belt-wolf', dagger: 'ws_knife ws_tooth ws_drink', charge: 'ws_tracks-wolf ws_snare-wolf', axe: 'ws_cost ws_winter', cut: 'ws_front',
    wall: 'ws_door ws_stay', guard: 'ws_wound ws_fold ws_eat ws_scar wc_belt', stand: 'ws_watch ws_fire ws_dark ws_first ws_give ws_there ws_ten', dodge: 'ws_river ws_tracks', shields: 'ws_morning', parry: 'ws_upright',
    stronger: 'ws_skin ws_home ws_give-wolf ws_fits ws_fits-wolf ws_gundrask ws_gundrask-wolf ws_murth ws_murth-wolf ws_shirt-wolf ws_hurts-wolf', heal: 'ws_skin-wolf ws_home-wolf ws_wound-wolf ws_scar-wolf ws_wake ws_wake-wolf', measure: 'ws_watch-wolf ws_seam ws_wind ws_road', feint: 'ws_fire-wolf ws_river-wolf ws_there-wolf ws_front-wolf ws_shirt ws_both', breath: 'ws_wind-wolf ws_night ws_night-wolf ws_both-wolf',
    mend: 'ws_stitch ws_needle ws_hurts', blood: 'ws_stitch-wolf ws_cost-wolf ws_trade ws_trade-wolf ws_leg', oath: 'ws_latch', dread: 'ws_latch-wolf ws_ulfgyth', ready: 'ws_floor ws_again', sands: 'ws_tenth', birds: 'ws_kraddik ws_kraddik-wolf', hex: 'ws_needle-wolf ws_burn-wolf', rope: 'ws_snare', fire: 'ws_burn' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  // ==== WOLFSKIN end ====
  // ==== EXPANSION 5c begin: The Bones (design/cards/the-bones.js) ====
  for (const [k, ids] of Object.entries({ hammer: 'kb_number kb_three kb_count kb_venus', fist: 'kb_pair kb_loser kb_streak kb_teeth', sling: 'kb_sixes', club: 'kb_rattle kb_nothing', dagger: 'kb_notcount kb_double', bite: 'kb_dogsout',
    guard: 'kb_behind kb_father kb_shirt', wall: 'kb_low kb_fours', stand: 'kb_corners', parry: 'kb_keep kb_seen',
    dice: 'kb_turn kb_again kb_small kb_dogluck kb_cup kb_table kb_fifth kb_field kb_ninety kb_loaded kb_thrand kb_knee kb_split', measure: 'kb_read kb_friend', read: 'kb_house', pay: 'kb_bag', breath: 'kb_steady kb_pot', blood: 'kb_throwown', hex: 'kb_never', water: 'kb_threes', sands: 'kb_stone' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  HITS.stone = (HITS.stone ? HITS.stone + ' ' : '') + 'kb_stone';   // the Rite strikes when it is released
  // ==== EXPANSION 5c end ====
  // ==== WOLFSKIN B begin: ten opponents, what they leave, and what followers, gear and the Ordeal bring (design/cards/wolfskin-foes.js, data/wolfskin-b.js) ====
  for (const [k, ids] of Object.entries({
    bite: 's_wf_hairinside s_wf_leaves wf_leftsnake wf_rightsnake s_wf_boldasdeath s_wf_ownlasse wf_ninewinters wf_boybites wf_eatsit t_wf_midnight s_wf_midnight wf_halfadog wf_rauka', claws: 't_wf_hairinside wf_atthefold wf_emptypaws wf_noughtwithstands wf_licksface wf_ulfcomes', dagger: 't_wf_pawinbag wf_queensknife', spear: 's_wf_pawinbag wf_boarspear', birds: 's_wf_ravenquoth t_wf_ravenquoth wf_treetop', fist: 'wf_goodcounsel wf_goodboots', charge: 's_wf_bythembers wf_throughtheline', axe: 'wf_benchaxe', mob: 'wf_rundown',
    guard: 'wf_coils wf_grewsullen t_wf_bythembers', stand: 'wf_liesonthem t_wf_boldasdeath wf_heavierbeam wf_stoneontop wf_ninenights wf_liesacross', dodge: 'wf_roundthehouse wf_past', bark: 'wf_hide', irons: 'wf_ironjaw',
    stronger: 'wf_hairout t_wf_whilethefit wf_bothgreat wf_skinon wf_wolfshirts wf_bydaybynight', breath: 'wf_hairin wf_skinoff wf_undresses wf_sitsdown', heal: 't_wf_leaves wf_licksclean', mend: 'wf_meat t_wf_ownlasse', feint: 'wf_warns wf_eyesclose wf_honey wf_bothfaces', measure: 'wf_feathers', horn: 'wf_callsthem', rope: 'wf_snare wf_straps', dread: 's_wf_whilethefit s_wf_closesround', ready: 't_wf_closesround', hex: 'wf_hairgrows wf_hair wf_sweettoeye', fire: 'wf_burntheskin' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  // ==== WOLFSKIN B end ====
  // ==== EXPANSION 5b begin: The Alembic (design/cards/still-room.js) ====
  for (const [k, ids] of Object.entries({
    guard: 'st_yarrow st_lid', dust: 'st_salt st_wound', hex: 'st_grey st_bad', water: 'st_water st_scald st_eyes st_strong', drink: 'st_cup st_taste st_fresh st_pinch st_bottle st_soup', measure: 'st_stir sm_spoon', wall: 'st_stone st_keeps', club: 'st_ladle', fist: 'st_kick', ready: 'st_more st_larger',
    irons: 'st_threshold', mend: 'st_simple st_widow st_fever', breath: 'st_vinegar st_simmer st_washed', stone: 'st_hot', read: 'st_skim st_nostone', poison: 'st_poppy st_poison st_wolfsbane', stand: 'st_bank', sharpen: 'st_slow st_never', fire: 'st_runs st_ulverra', sands: 'st_quint', ward: 'st_oil', blood: 'st_blood' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  // ==== EXPANSION 5b end ====
  // ==== The small cards of the opponents begin ==== (design/cards/foes-tempo.js)
  for (const [k, ids] of Object.entries({ dust: 'y_churned y_leaves', light: 'y_lowsun', bash: 'y_driveback', cold: 'y_graveair', stand: 'y_stand', poison: 'y_sick' })) TABLE[k] = (TABLE[k] || '') + ' ' + ids;
  // ==== The small cards of the opponents end ====
  const BY_ID = {}, TWICE = [], HIT_BY_ID = {}; for (const k in HITS) for (const id of HITS[k].split(' ')) HIT_BY_ID[id] = k; const TOOL = {}; for (const k in WITH) for (const id of WITH[k].trim().split(/\s+/)) TOOL[id] = k; for (const k in TABLE) for (const id of TABLE[k].trim().split(/\s+/)) { if (BY_ID[id]) TWICE.push(id); BY_ID[id] = k; }

  // ---- a card that is not in the table: by its name, then by its school and its data -------------------------------------------------------------
  const w = s => new RegExp('\\b(?:' + s + ')\\b', 'i');
  const HIT = [['bolt', w('bolt|quarrel|crossbow|arbalest')], ['arrow', w('arrows?|shot|loose|bow|nock|aimed')], ['knife', w('thrown? knife|knives thrown')], ['sling', w('sling|slingstone')], ['net', null],
    ['lightning', w('thunder|lightning|storm|black sky')], ['fire', w('fire|torch(?:es)?|embers?|flare|flames?|brimstone|burn(?:s|ing)?|hot iron|scorch')], ['cold', w('cold|chill|frost|frozen|ice|winter|rime')],
    ['water', w('river|beck|drown(?:ed)?|flood|wave|tide|water|peat|fen')], ['roots', w('roots?|thorns?|briar|bramble|vine')], ['birds', w('ravens?|crows?|peck|talons?|wings?|birds?')], ['swarm', w('swarm|rats?|flies|wasps|bees|locusts')],
    ['bite', w('bite|gnaw|teeth|fangs?|maw|jaws?|hounds?|dogs?|wolf|wolves|snap')], ['claws', w('claws?|rake|scratch|maul(?:ed|s) by|rend')], ['hooves', w('hoo(?:f|ves)|horse|trample|ride')], ['lance', w('lances?|joust|tilt')],
    ['pikes', w('pikes?|spears|hedge of')], ['spear', w('spear|javelin|boar-?spear|pole-?arm')], ['axe', w('axe|hatchet|hew|chop|cleaver|mattock|halberd|bill')], ['hammer', w('hammer|maul|mallet|mace|sledge')],
    ['whip', w('whip|lash|scourge|flay|chain')], ['club', w('club|cudgel|staff|stick|rod|crozier|flail|spade|shovel|pole|haft')], ['bash', w('shield|buckler|boss|pavise')], ['reap', w('scythe|sickle|reap(?:er|ing)?|sheaf')],
    ['fist', w('fists?|boot|kick|knee|punch|shove|elbow|headbutt|slap|pommel|gauntlet')], ['charge', w('charge|rush|ram|shoulder|horns?|antlers|tusks?|gore')], ['stone', w('stones?|rocks?|roof|hill|boulder|avalanche|portcullis')],
    ['dagger', w('dagger|knife|shiv|shank|dirk|needle|stab|jab|throat|kidney|lancet')], ['lunge', w('lunge|thrust|point|riposte|stop-hit|pierce')], ['cuts', w('cuts|flurry|twin|twice|whirl|again and again')],
    ['heavy', w('great|cleave|judgement|full|everything|overhand|fall|execution|sunder')], ['light', w('sermon|psalm|hymn|smite|blessing|saint|holy|requiem')], ['spirits', w('ghosts?|spirits?|dead|grave|haunt|wail')],
    ['poison', w('poison|venom|pox|plague|foul|rot|hemlock')], ['snatch', w('purse|snatch|steal|toll|tribute|coins?|pay')], ['mob', w('together|crowd|all hands|every man|mob|ranks')], ['shout', w('shout|roar|scream|shriek|howl|cry')], ['cut', w('cut|slash|stroke|sword|blade|edge')]].filter(x => x[1]);
  const TRICK = [['bell', w('bell|toll')], ['horn', w('horn|whistle|call')], ['rally', w('banner|colours|standard|rally|company|orders?')], ['net', w('net|snare|trap|lime')], ['strew', w('caltrops?|spikes')], ['dust', w('sand|dirt|dust|ash|lime|salt|smoke')],
    ['rope', w('rope|knot|noose|cord|bind')], ['irons', w('irons|chains?|shackles?|fetters?|key')], ['sharpen', w('whet|whetstone|sharpen|edge|grind')], ['drink', w('drink|draught|flask|cup|ale|wine|milk|broth|physic')], ['mend', w('bandage|dress|mend|stitch|salve|bind up|leech(?:craft)?|heal(?:er|ing)?')],
    ['read', w('book|ledger|page|letter|writ|warrant|read|verse|charter|deed')], ['oath', w('oath|vow|word|promise|sworn|swear')], ['candles', w('candles?|prayer|pray|litany|psalm|hymn|amen|vigil|office')], ['dice', w('dice|bones|wager|bet|luck|gamble')], ['sands', w('hour|glass|time')], ['pay', w('pay|coins?|purse|bribe|price|toll|debt')],
    ['breath', w('breath|wind|rest|calm|strength')], ['ready', w('raise|raised|ready|heft|wind up|draws?|hold')], ['aim', w('aim|span|nock')], ['measure', w('watch|look|eye|study|measure|learn|know|see|size')], ['feint', w('feint|trick|bait|lure|false|goad')], ['dodge', w('step|slip|dodge|run|heels|toes|quick|away')], ['stand', w('stand|hold|steady|grit')]];
  const WARD = [['shields', w('shields|ranks|together|line')], ['wall', w('wall|bulwark|barricade|boards|pavise|gate|stone|palisade|mantlet')], ['hedge', w('spears|pikes|stakes|bristle|hedge')], ['armour', w('armour|mail|plate|visor|helm|straps?|coat|gauntlets?')], ['bark', w('bark|hide|skin|scar')],
    ['roots', w('thorns?|roots?|briar|blackthorn')], ['ward', w('ward|sign|psalm|prayer|blessing|sanctuary|saint|chant|charm|circle')], ['parry', w('parry|blade|riposte|guard house|bind|point|sword|plough|high guard')], ['dodge', w('step|back|slip|dodge|sway|fade|roll|toes|ground|aside|away')], ['guard', w('shield|buckler|cover|guard')], ['stand', w('stand|brace|hold|steady|still|fast')]];
  const CURSE = [['poison', w('poison|blight|rot|pox|plague|brew|well|hemlock|venom')], ['spirits', w('dead|ghosts?|spirits?|grave|dirge|wail|lullaby|weep')], ['dread', w('fear|dread|dark|shadow|name|stare')], ['bell', w('bell|toll')], ['sands', w('hour|glass|sand')], ['rope', w('knots?|cord|thread')], ['cold', w('cold|frost|winter')]];
  const SCHOOL = { heavy: 'heavy', quick: 'cuts', curse: 'hex', faith: 'light', blood: 'blood', bleed: 'dagger', loft: 'lunge', fear: 'dread', company: 'spear', foul: 'dagger', rite: 'roots', nerve: 'spear', counter: 'lunge' };
  const says = D => JSON.stringify([D.fx, D.stance, D.unplayed, D.thrown, D.deed, D.each, D.released, D.ripe, D.onDraw, D.falls]), hits = D => /\["(?:hit|fieldHit)"/.test(says(D));
  const named = (l, n) => { for (const [k, re] of l) if (re.test(n)) return k; return null; };
  function rule(D) { const n = String(D.name || ''), f = says(D), has = op => f.includes('["' + op + '"'); if (D.ranged) return named(HIT.slice(0, 4), n) || 'arrow';
    if (hits(D) || D.type === 'attack') return named(HIT, n) || (has('hex') ? 'hex' : has('bleed') ? 'dagger' : SCHOOL[D.school] || 'cut');
    if (D.type === 'guard') return named(WARD, n) || (D.school === 'faith' || D.school === 'curse' ? 'ward' : D.school === 'loft' ? 'parry' : D.school === 'quick' ? 'dodge' : D.school === 'nerve' ? 'stand' : D.school === 'rite' ? 'bark' : 'guard');
    if (D.type === 'curse') return named(CURSE, n) || (has('fear') && !has('hex') ? 'dread' : 'hex');
    if (D.type === 'burden') return named(CURSE, n) || 'dread'; if (D.type === 'rite') return named(HIT, n) || 'roots';
    return named(TRICK, n) || (has('fear') ? 'dread' : has('hex') ? 'hex' : has('bleed') ? 'blood' : has('heal') ? 'mend' : D.school === 'faith' ? 'candles' : has('coin') ? 'pay' : D.type === 'companion' ? 'rally' : has('rage') || has('bonus') || has('edge') ? 'ready' : has('draw') || has('fetch') ? 'cards' : has('guard') ? 'guard' : 'breath'); }

  const of = D => !D ? 'cut' : BY_ID[D.id] || rule(D), strikes = k => !!KINDS[k] && (KINDS[k].sort === 'blow' || KINDS[k].sort === 'spell');
  function blow(D) { const k = of(D); if (strikes(k)) return k; if (D && HIT_BY_ID[D.id]) return HIT_BY_ID[D.id]; const n = D && named(HIT, String(D.name || '')); return n || (D && SCHOOL[D.school]) || 'cut'; }
  function own(D) { if (!D) return false; if (AT_SELF.has(D.id)) return true; if (AT_OTHER.has(D.id)) return false; const k = of(D); if (BY_ID[D.id]) return KINDS[k].own; return KINDS[k].own || (strikes(k) && !hits(D) && /^(?:guard|companion|burden|rite)$/.test(D.type)); }

  const TOOLS = { ready: [['axe', w('axe|heft')], ['hammer', w('hammer|maul|mallet')], ['club', w('club|cudgel|staff')], ['lance', w('lance|couch')]], aim: [['bolt', w('span|bolt|crossbow|arbalest|quarrel')]], fist: [['boot', w('boot|kick|knee|stamp')]], parry: [['club', w('staff|pole|rod')]],
    charge: [['boar', w('tusks?|boar|gore')], ['stag', w('antlers|horns?|stag|hart')], ['ram', w('the ram|battering')]] };
  const tool = (D, k) => D ? TOOL[D.id] || (TOOLS[k || of(D)] && named(TOOLS[k || of(D)], String(D.name || ''))) || null : null;
  root.Strokes = { tool, WITH, TOOL, of, blow, own, rule, hits, strikes, KINDS, TABLE, HITS, BY_ID, HIT_BY_ID, TWICE, AT_SELF, AT_OTHER };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Strokes;
})(typeof window !== 'undefined' ? window : globalThis);
