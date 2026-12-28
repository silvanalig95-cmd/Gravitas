// Writes concordance.md: every proper name and every hint about the world that the game already holds,
// each with where it stands and the line it stands in, grouped by subject. It is the evidence for LORE.md.
// Run: node design/world/make-concordance.js            (add --unfiled to print the lines of the build that fall under no subject)
// Reads only. Three sources, always told apart:
//   game       play/game/data/game.js (what the build plays) — the truth
//   map        play/game/data/world-map.js (the baked continent) and the name tables in play/game/world.js
//   catalogue  design/cards/foes.js and design/world/*.js, only what is NOT in the build — a store to pick from, not fact
// Do not edit concordance.md by hand. To file a line under a subject, add a pattern to SUBJECTS below.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { DATA } = require(path.join(ROOT, 'play/game/data/game.js'));
const World = require(path.join(ROOT, 'play/game/world.js'));
const G = World.load(require(path.join(ROOT, 'play/game/data/world-map.js')));
const WORLD_SRC = fs.readFileSync(path.join(ROOT, 'play/game/world.js'), 'utf8');
const CAT = { foes: require('../cards/foes.js'), places: require('./places.js'), events: require('./events.js'), rewards: require('./rewards.js'), quests: require('./quests.js') };

// ---------------------------------------------------------------------------------------------------------------------
// the lines: { src, kind, of, field, text }
// ---------------------------------------------------------------------------------------------------------------------
const lines = [];
const add = (src, kind, of, field, text) => { if (typeof text !== 'string') return; const t = text.replace(/\s+/g, ' ').trim(); if (t.length < 2) return; lines.push({ src, kind, of, field, text: t }); };
const each = v => Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : [];
const says = (fx, out = []) => { if (Array.isArray(fx)) { if (fx[0] === 'say' && typeof fx[1] === 'string') out.push(fx[1]); fx.forEach(x => says(x, out)); } else if (fx && typeof fx === 'object') Object.values(fx).forEach(x => says(x, out)); return out; };

// a line of spoils is read only if it says more than what is won
const tells = v => typeof v === 'string' && (!/\b(?:Common|Uncommon|Rare|Mythic|cards?|coin|deck|purse|Health|Nerve|Guard|gear)\b/.test(v) || /Crown|barred|[Ss]aint|relic|Thief-Taker|finger-bone|silver|glass|price on your head|report/.test(v));
// --- the game
for (const h of each(DATA.heroes)) { add('game', 'character', h.name, 'name', h.name); add('game', 'character', h.name, 'line', h.line); }
for (const s of each(DATA.schools)) add('game', 'school', s.name, 'name', s.name);
const foeName = id => (DATA.foes[id] && DATA.foes[id].name) || (CAT.foes.foes[id] && CAT.foes.foes[id].name) || id;
for (const c of each(DATA.cards)) { const mine = typeof c.of === 'string', kind = mine || c.enemy ? 'enemy card' : 'card', of = c.name + (mine ? ' (' + foeName(c.of) + ')' : ''); add('game', kind, of, 'name', c.name); add('game', kind, of, 'flavour', c.flavour); }
for (const f of each(DATA.foes)) { add('game', 'enemy', f.name, 'name', f.name); add('game', 'enemy', f.name, 'line', f.line); add('game', 'enemy', f.name, 'when it turns', f.turnLine);
  for (const [k, v] of Object.entries(f.spoils || {})) if (tells(v)) add('game', 'enemy', f.name, 'spoils, ' + k, v); for (const [k, v] of Object.entries(f.end || {})) add('game', 'enemy', f.name, 'ending, ' + k, v);
  if (typeof f.terms === 'string') add('game', 'enemy', f.name, 'terms', f.terms); }
for (const p of each(DATA.places)) { add('game', 'kind of land', p.name, 'name', p.name); add('game', 'kind of land', p.name, 'line', p.line); add('game', 'kind of land', p.name, 'name of its law', p.lawName);
  each(p.names).forEach(n => add('game', 'kind of land', p.name, 'a name it can bear', n)); each(p.locations).forEach(l => { add('game', 'kind of land', p.name, 'a stop', l.name + (l.holds ? ': ' + l.holds : '')); });
  each(p.fightsAt).forEach(n => add('game', 'kind of land', p.name, 'where it fights', n)); add('game', 'kind of land', p.name, 'its gate', (p.gateAt || '') + (p.gateLine ? ': ' + p.gateLine : '')); add('game', 'kind of land', p.name, 'its way out', (p.wayoutAt || '') + (p.wayoutLine ? ': ' + p.wayoutLine : ''));
  if (p.parting) add('game', 'kind of land', p.name, 'at parting', [p.parting.name, p.parting.hint].filter(Boolean).join(': ')); }
for (const e of each(DATA.events)) { add('game', 'event', e.name, 'name', e.name); add('game', 'event', e.name, 'line', e.line); add('game', 'event', e.name, 'text', e.text);
  each(e.options).forEach(o => { add('game', 'event', e.name, 'choice “' + o.label + '”', o.text); says(o.fx).forEach(s => add('game', 'event', e.name, 'choice “' + o.label + '”, said', s)); }); }
for (const t of each(DATA.terms)) { add('game', 'terms of a fight', t.name, 'name', t.name); add('game', 'terms of a fight', t.name, 'line', t.line); }
for (const x of each(DATA.gear)) { add('game', 'gear', x.name, 'name', x.name); add('game', 'gear', x.name, 'line', x.line); add('game', 'gear', x.name, 'later', x.later); }
for (const x of each(DATA.followers)) { add('game', 'follower', x.name, 'name', x.name); add('game', 'follower', x.name, 'line', x.line); add('game', 'follower', x.name, 'later', x.later); }
for (const x of each(DATA.traits)) { add('game', 'trait', x.name, 'name', x.name); add('game', 'trait', x.name, 'line', x.line); add('game', 'trait', x.name, 'later', x.later); }
for (const x of each(DATA.services)) { add('game', 'service', x.name, 'name', x.name); add('game', 'service', x.name, 'line', x.line); each(x.offers).forEach(o => add('game', 'service', x.name, 'an offer', o.label)); }
for (const x of each(DATA.glossary)) if (/^(?:The Dead|Serves a lord)$/.test(x.name)) add('game', 'glossary', x.name, 'text', x.text);

// --- the map
const KIND_WORD = { 'market-town': 'market town', 'pilgrim-road': 'pilgrim road', 'old-road': 'old road', 'standing-stones': 'standing stones', heath: 'heath', ferry: 'ferry', garrison: 'garrison', 'fallen-hall': 'fallen hall', battlefield: 'battlefield', mine: 'mine', 'ice-road': 'ice road', catacomb: 'catacomb' };
const realmOf = r => r != null && r >= 0 ? G.realms[r].name.replace(/^the /, '') : 'nobody’s';
for (const r of G.realms) { add('map', 'realm ' + r.id, r.name, 'name', r.name); add('map', 'realm ' + r.id, r.name, 'ruler', r.ruler); }
for (const l of G.lands) add('map', 'land ' + l.id + ' (' + KIND_WORD[l.kind] + ', ' + realmOf(l.realm) + ')', l.name, 'name', l.name);
for (const s of G.sites) if (s.name) add('map', 'site ' + s.id + ' (' + (s.sub || s.kind) + ' in ' + G.lands[s.land].name + ', ' + realmOf(s.realm) + ')', s.name, 'name', s.name);
const riverNames = [...new Set(G.rivers.map(r => r.name).filter(Boolean))]; riverNames.forEach(n => add('map', 'river', n, 'name', n)); G.lakes.forEach(k => add('map', 'lake', k.name, 'name', k.name));

// --- the catalogue: only what the build does not hold
const inGame = { foes: new Set(Object.keys(DATA.foes)), places: new Set(Object.keys(DATA.places)), events: new Set(each(DATA.events).map(e => e.id)), things: new Set([...each(DATA.gear), ...each(DATA.followers), ...each(DATA.traits)].map(x => x.id)) };
const gameCardNames = new Set(each(DATA.cards).map(c => c.name));
for (const [id, f] of Object.entries(CAT.foes.foes)) if (!inGame.foes.has(id)) { add('catalogue', 'enemy', f.name, 'name', f.name); add('catalogue', 'enemy', f.name, 'line', f.line); for (const [k, v] of Object.entries(f.spoils || {})) if (tells(v)) add('catalogue', 'enemy', f.name, 'spoils, ' + k, v); }
for (const [id, p] of Object.entries(CAT.places.KINDS)) if (!inGame.places.has(id)) { add('catalogue', 'kind of place', p.name, 'name', p.name); add('catalogue', 'kind of place', p.name, 'line', p.line); each(p.names).forEach(n => add('catalogue', 'kind of place', p.name, 'a name it can bear', n)); add('catalogue', 'kind of place', p.name, 'after', p.after); }
for (const f of each(CAT.places.NEW_FOES)) { add('catalogue', 'enemy', f.name, 'name', f.name); add('catalogue', 'enemy', f.name, 'line', f.line); }
for (const s of each(CAT.places.STATES)) { add('catalogue', 'state of a place', s.name, 'name', s.name); add('catalogue', 'state of a place', s.name, 'line', s.line); }
for (const e of CAT.events.ENTRIES) if (!inGame.events.has(e.id)) { add('catalogue', 'event', e.name, 'name', e.name); add('catalogue', 'event', e.name, 'line', e.line); }
for (const c of each(CAT.events.CHAINS)) { add('catalogue', 'chain of events', c.name, 'name', c.name); add('catalogue', 'chain of events', c.name, 'line', c.line); each(c.links).forEach(l => add('catalogue', 'chain of events', c.name, 'link “' + l.name + '”', l.text)); }
for (const r of CAT.rewards.REWARDS) if (!inGame.things.has(r.id)) { add('catalogue', r.kind || 'reward', r.name, 'name', r.name); add('catalogue', r.kind || 'reward', r.name, 'line', r.line); }
for (const q of CAT.quests.QUESTS) { add('catalogue', 'quest', q.name, 'name', q.name); add('catalogue', 'quest', q.name, 'line', q.line); }

// ---------------------------------------------------------------------------------------------------------------------
// the subjects. `re` files a line; `not` keeps a line out; `reads` is what the evidence says, in plain words (written by hand).
// `map: false` leaves the map's names out of a subject (they have their own); `cat: false` leaves the catalogue out.
// ---------------------------------------------------------------------------------------------------------------------
const SAINT_STOCK = (WORLD_SRC.match(/SAINTS = \[([^\]]+)\]/) || [, ''])[1].split(',').map(s => s.trim().replace(/'/g, '')).filter(Boolean);
const tableOf = name => { const m = WORLD_SRC.match(new RegExp('\\b' + name + ' = \\[([^\\]]+)\\]')); return m ? m[1].split(',').map(s => s.replace(/^\s*'|'\s*$/g, '')).filter(s => s.trim()) : []; };
const W = s => new RegExp('\\b(?:' + s + ')\\b');
const Wi = s => new RegExp('\\b(?:' + s + ')\\b', 'i');
const SUBJECTS = [
  { group: 'Faith', title: 'Saints by name', cat: true,
    reads: 'Three saints are named in the build: Orran, Hild and Wend, each only in the name of a place a land can bear. The map names five on its lands and seats (Cuthred, Edmund, Wystan twice, Cyneburh, Sigeric) and builds village names on four more roots that are saints in the stock (Orran-, Hild-, Wend-, Aldric-). No saint has a story, a feast or a deed yet. Kings and saints share one stock of names: the three living kings (Oswin, Sigeric, Thurstan) all bear a saint’s name.',
    re: /\bSaint\b|\bSt\.\s|\bOrran|\bHild\b|\bHild[a-z]|\bWend(?:’s)?\b|\bWend[a-z]|\bCuthred|\bCyneburh|\bWystan|\bEdmund|\bSigeric|\bAldric|\bMartyrs?\b|\bsaints?\b/, not: /^The Saint Maren$/ },
  { group: 'Faith', title: 'The Church’s people and offices', map: false,
    reads: 'A church with bishops (a hedge-priest is one “no bishop ordained”), abbesses, priors, deacons, friars, sextons, sacristans and lay brothers; an inquisition that keeps a mute; witchfinders paid by the head; flagellants and road preachers outside its walls. Pilgrims are common enough to pass for. In the game it is an abbess who keeps the hours, locks the penitent’s chain and hears confession (“She holds you to more, so she lifts more”), which the real Church never allowed. No pope, no council and no head of the Church is named anywhere.',
    re: Wi('bishops?|archbishop|abbess|abbot|priors?|prioress|deacons?|friars?|priests?|sexton|sacristan|monks?|nuns?|lay brother|canons?|chaplain|confessor|inquisitor(?:’s)?|witchfinder|preacher|flagellants?|pilgrims?|palmer(?:’s)?|penitents?|hermit|anchorite|anchoress|beadle|verger|grey sisters?|almoner|pardoner|ordained|clerics?') , extra: /^(?:Confession|Keep the Hours|Wear the Chain|Unlearning)$/ },
  { group: 'Faith', title: 'What the Church does and keeps', map: false,
    reads: 'Seven offices a day, the first before light (matins and compline are named). Confession, unction, vigils of arms, alms boxes, hospices, reliquaries, pilgrim badges, stations on a pilgrim road. Relics are bought, stolen and sold, and a saint’s bone finds “three buyers”. God is spoken of rarely and never named; the saints do the work. It is plainly a Latin Christianity of the fourteenth century with the names filed off.',
    re: Wi('relics?|reliquar(?:y|ies)|shrines?|altars?|mass|matins|compline|vespers|lauds|offices|confess(?:ion|ed|or)?|absolution|absolved?|indulgences?|penance|tithes?|alms|vigil|unction|shriven?|psalms?|hymns?|holy water|pilgrimage|badge|crucifix|martyr(?:s|ed|dom)?|miracles?|sanctuary|excommunicat\\w*|heres(?:y|ies)|heretics?|abbeys?|priory|minster|chapels?|cathedral|hospice|lazar|censer|incense|rosary|god|heaven|hell|amen|paternoster|litany|sermon|parish|the faithful|consecrated|hallowed|last rites|blessing|requiem|lay on hands|cast out|bless the blade|the whole office|seven times a day|the long form'),
    not: /^(?:Hell for Leather)$/ },
  { group: 'The dead', title: 'Dead kings and their courts', cat: true,
    reads: 'The content holds four dead kings and has never told them apart: the Barrow-King (buried with his court; the Pale Crown is his), the Barrow-Wight (“a king once”, still expecting tribute), the King Under the Hill (not haggled with in six hundred years), and the Hollow King (his mail was empty; “every barrow in the land faces” his seat, and “the heir before you gets up” from it). The map adds a fifth, the Pale King, ruler of the Barrow Realm.',
    re: /Barrow-King|Barrow-Wight|Barrow King|Hollow King|Hollow Mail|Hollow Court|Hollow Crown|King Under|Under the Hill|Pale King|Pale Crown|Unburied Earl|Heir to Ash|\bheirs?\b|\bthrone\b|\btribute\b|\bcourtiers?\b|was a king|Last Lord|county of ash|Barrow Realm|Hollow Kingdom|Kings under grass|tombs of kings|every barrow|court stands up|still expects|patient with debtors|the living see it on you/ },
  { group: 'The dead', title: 'The dead that walk, and what is done about them', map: false,
    reads: 'The dead walk, and it surprises nobody. They keep doing what they did: a knight keeps a watch for a lord two hundred years dead, a host walks out of a town burned with its gates barred, hanged men, a drowned man, a bride. They cannot bleed, take no fear and do not break. The living answer with burial, corpse roads, salt, sextons, and resurrection men who sell bodies to physicians. The catacombs hold “six hundred years of the faithful”, and a parish answers for a corpse found in it.',
    re: Wi('the dead|dead men|dead man(?:’s)?|corpses?|graves?|gravedigger|barrows?|revenants?|wights?|buried|bury|burial|unburied|drowned|hanged men|ghosts?|haunt(?:s|ed)?|restless|crypts?|catacombs?|charnel|ossuary|shrouds?|grave-bride|bier|coffin|tombs?|sepulchre|risen|carrion|undercroft|resurrection men|by the body|funeral|interred|two hundred years dead|ashen host|bone-saint|choir below|the abbey sank|still walking|corpse road|lies down again|then they get up|not dead|walled up|scratched from the inside|coffins|one of the drowned|it has hands|no breath in it'),
    not: /^(?:Dead Weight|Dead to Rights|Dead Calm)$/ },
  { group: 'The uncanny', title: 'The Night Mother', cat: true,
    reads: 'One enemy and two pieces of gear. She is known in every village; the stories disagree and “all of them are true”. She spins (a distaff) and has teeth to spare. Nothing says what she is, where she lives, or what she wants.',
    re: /Night Mother|Night-Mother|\bShe spins\b|She has others|stories stop disagreeing/ },
  { group: 'The uncanny', title: 'Witches, hexes, and the people who deal in them', map: false,
    reads: 'Hexes work and are a trade: a hedge-witch, acolytes in fives with candles, a hierophant who “read the wrong book properly”. Being named by a witch marks a person (Witch-Named). Charms are sold and work a little (a hag-stone, a hand of glory). The Church hunts it by the head and is not seen to win.',
    re: Wi('witch(?:es|ed|craft)?|hedge-witch|hex(?:es|ed)?|cursed?|curses|hags?|hag-stone|coven|acolytes?|hierophant|grimoire|the wrong book|evil eye|overlook(?:ed)?|ill-wish\\w*|familiar|cunning (?:man|woman|folk)|wise woman|witch-named|hand of glory|poppet|charms?|sorcer\\w+|devil|fiend|black candle|bewitch\\w*|five hoods|cult(?:’s)?|witch-bottle|cards laid out|the black card|keeper of the ring'),
    not: /^(?:Hex|Curse)$/ },
  { group: 'The uncanny', title: 'Other uncanny things', map: false,
    reads: 'Small, local, and told flatly: knockers in the mines who are owed a share; fen lights; a child on the road; a thing that wears your face; standing stones that “everybody knows not to count”; a night that lasts nine days and “has happened before”. None of it is explained, and none of it is rare enough to be news.',
    re: Wi('knockers?(?:’)?|fen lights?|will-o\\S*|standing stones?|not to count them|changeling|child on the road|wears your face|long night|sun does not come up|not on this road yesterday|uncanny|it is not a child|what answers|whatever it prays to|has begun to answer|the stones|the singing did not stop|thirteenth stone|drowning stone|well that weighs|inside the ring|reflection is late|corner of your eye|lamp goes out|follow the lantern|grave with your name|hang it on the oak|stranger at your fire|throws no shadow|buyer of bad things|a year off the end|does not take coin|his kind of fare|remembers every fare|walked across behind you|on no map|what holds the light|bone-fire|tune, from nobody') },
  { group: 'The riders and the great ills', title: 'The Pale Rider, the Famine, plague and pox', cat: true,
    reads: 'The Pale Rider is “not Death” but “one of the ones who ride ahead and make the arrangements”; the Famine “walks behind the bad harvests, tidying up”; a plague cart is “paid by the load”; the pox is an enemy. So the great ills have bodies and can be met on a road, and there are more riders than the one shown. “The famine year” is a fixed point in memory (a saint has wept since).',
    re: /Pale Rider|\bFamine\b|Appointed Hour|Plague Cart|\bThe Pox\b/, extra: Wi('famine|plague|pox|pestilence|lepers?|murrain|bad harvests?|starv\\w+|contagion|red cross(?:es)?|blight|has grain again|quicklime|the glass|finished with the fields') },
  { group: 'Crown, law and lords', title: 'Kings, lords and their officers', map: false, cat: true,
    reads: 'There is a king whose name bailiffs use (“In the King’s Name”), a forest that is the lord’s, reeves, magistrates, a tax farmer who “bought the right to collect”, thief-takers, heralds, champions and tourneys. Lords are often dead and their oaths still run (“The oath outlived the lord”). No king, queen or lord is named in the game. The catalogue adds a Regent and a Bishop holding one old capital with “the crown under neither”, and a king’s forest with verderers.',
    re: /\b(?:[Kk]ing(?:’s|s)?|[Qq]ueen(?:’s)?|[Rr]egent(?:’s)?|[Pp]rince(?:ss)?|[Ee]arl(?:’s)?|[Cc]ountess|[Dd]uke|[Bb]aron|[Ll]ord(?:’s|s)?|[Ll]ady(?:’s)?|Sir|[Jj]arl(?:’s)?|[Mm]argrave|[Ww]arden|[Rr]eeve(?:’s)?|[Mm]agistrate(?:’s)?|[Ss]heriff|[Bb]ailiff(?:’s|s)?|[Ss]teward|[Hh]erald(?:’s)?|[Cc]astellan|[Cc]onstable|[Vv]erderer(?:’s)?|[Tt]ax [Ff]armer|[Tt]hief-[Tt]aker|[Ee]xchequer|[Cc]hancellor|liege|vassal|fealty|homage|kingdom|the crown|royal)\b/,
    not: /Barrow-King|Hollow King|King Under|Pale King|Beggar King|Kings under grass|^Lady Luck$/ },
  { group: 'Crown, law and lords', title: 'Law, custom and oaths', map: false,
    reads: 'A dead man found on the road is the parish’s to answer for. Debts are worked off at a Debtor’s Stone. Thieves are branded where a glove will not cover it; the forest and its deer are the lord’s; trial by combat stands, and a killing has a blood-price. Warrants, charters and seals matter, and are forged. An oath binds past the death of the man it was sworn to, and breaking one is the worst thing the game’s first character can do.',
    re: Wi('lawful|writs?|warrants?|charters?|trial by|ordeal|gallows|hangman|outlaws?|wolfshead|blood-price|blood price|wergild|assize|oaths?|sworn|swore|vows?|justice|verdict|pardon|bounty|forged seal|poach\\w*|debtor(?:’s)?|pillory|gaol|thief’s brand|the brand|answers? for|price on your head|by law|in law|the lord’s|sanctuary|deeds|clerk|deposition|the court|the dock|witness|the hundred|your second|taking off a glove|he will hang for|they hang him|whose man you are'),
    not: /^(?:Oath|Vow)$/ },
  { group: 'War', title: 'The war, the levy and the garrisons', map: false,
    reads: 'A war that is officially over and in practice not: a lost soldier whom “nobody told”, a levy on “day two hundred” of forty owed, deserters who ran “from the war’s rations”, a garrison that “stopped being paid”, a town “burned with the gates barred”, a sutler who has out-lasted four armies and a camp follower who has buried two. No line says who fought whom, or over what, or who won. A ford is remembered by those who were at it.',
    re: Wi('wars?|levy|levied|muster(?:ed)?|arm(?:y|ies)|garrisons?|soldiers?|deserters?|sieges?|besieg\\w+|the ford|battles?|battlefield|ransoms?|forty days|campaign|truce|pavise|spearm[ae]n|men-at-arms|serjeants?|sergeants?|crossbow\\w*|catapult|trebuchet|hand-gonne|gonne|powder|camp follower|sutler|stopped being paid|the town burned|gates barred|sacked|veterans?|conscript\\w*|called up|nobody told him|it was over|the watch|who won|the wall was built against|six frightened men|master of engines|the wall comes down|the wall stands|a line stood|quota|the press|straggler|their village hears'),
    not: /^(?:War Cry)$/ },
  { group: 'War', title: 'Free companies, reavers and other armed bands', map: false,
    reads: 'Soldiering is a trade (“War is a trade”): a Free Company with a captain, a pay chest, and a great pavise “forty years in the line”. Reavers “came up the river when the garrison stopped being paid”, and their jarl’s hearth-men are “the ones who stayed when the river froze”: so they came by river from a cold side, and a winter kept them. Below them: brigands, footpads, toll-men, the Beggar King’s boys.',
    re: Wi('free company(?:’s)?|mercenar\\w+|sellswords?|hired blade|captain(?:’s)?|reavers?|raid(?:s|ers|ing)?|hearth-men|longships?|river froze|came up the river|brigands?|bandits?|footpads?|toll-men|tollmen|beggar king(?:’s)?|routiers?|sea-king|wreckers?|war is a trade|false beacon|boats going the other way|for the river|the company wants it back|riders behind') },
  { group: 'The old days', title: 'The old empire, and every count of years', cat: true,
    reads: 'Three depths of time. Six hundred years: the catacombs begin to fill; the King Under the Hill is last haggled with. Two hundred years: a lord dies whose knight still stands watch; a saint stops moving in its niche. Living memory: forty years of a free company, “the famine year”, the war. Before all of it, an empire “nobody remembers” that built the straight roads (“The Legion Road”; mile-forts on the map). In the catalogue a black pilgrimage walks to a shrine “that burned a century ago”.',
    re: /\b(?:empire|imperial|legions?|Legion|mile-forts?|[Aa] hundred years|[Tt]wo hundred|[Ss]ix hundred|hundred years|centur(?:y|ies)|generations?|years ago|\d+ years|(?:[Ff]orty|[Tt]hirty|[Tt]wenty|[Tt]en|[Nn]ine|[Ss]even|[Tt]hree|[Ff]ifty|[Ss]ixty) (?:years|winters)|since the famine|since Lammas|grandfather(?:’s)?|grandmother(?:’s)?|[Oo]ld people say|nobody remembers|has happened before|famine year|before the war|after the war|(?:forty|thirty) years of|[Mm]ilestone|[Ss]ignal [Pp]ost|older than the|old masons|[Mm]osaic|the old kings|name scratched over)\b/ },
  { group: 'Money and work', title: 'Coin, debt and trade', map: false,
    reads: 'One money everywhere, called coin; silver, pennies and farthings are spoken of. Debt has its own school of cards (the Red Ledger), its own stone, and collectors who bought the right. Named trades: salt pans, mines with knockers, charcoal, tolls, counting-houses, fairs. Physicians pay for bodies; a witchfinder is paid by the head; a plague cart by the load. Nobody in the content is rich.',
    re: Wi('silver|penn(?:y|ies)|pence|farthings?|shillings?|groats?|gold|usur\\w+|lenders?|pawn\\w*|guild(?:s|sman|smen)?|merchants?|counting-house|salt pans?|wool|charcoal|wages?|interest|creditors?|chapman|pedlar|tinker|customs man|debts?|ledgers?|bought the right|by the load|by the head|by the body|paid on delivery|everything has a price|lien|salt is worth|credit|on the slate|tally stick|by the bale|buys ore|sold by weight|bit one once|does not want your coin'),
    not: /^(?:Debt|Interest|Lien)$/ },
  { group: 'The year', title: 'Named days, seasons and weather', map: false, cat: true,
    reads: 'The year runs by the Church’s feasts (only Lammas is named) and by harvest and winter. Rivers freeze hard enough to hold ships. The north is ice with roads across it. No year is numbered anywhere in the content and no month is named.',
    re: Wi('lammas|michaelmas|martinmas|candlemas|yule|easter|lent|advent|whitsun|midsummer|midwinter|all souls|all hallows|feast|fast day|sunday|sabbath|harvests?|winter|first frost|froze|frozen|thaw|sun does not come up|long night|one night a year|third winter|what the year has finished with|by spring|until spring|before the snow goes|harder frost') },
  { group: 'Beyond the map', title: 'What lies outside the continent', map: false, cat: true,
    reads: 'Almost nothing, and that is itself a fact: the world of the game is this one land. Three hints of an elsewhere: a sledge camp sells “things from across the water that nobody here can name”; a pilgrim “has been to the far shrine twice”; raiders “use the ice as you do”. The reavers came from somewhere. No other country is named.',
    re: Wi('across the water|far shrine|from over the sea|over the sea|foreign|outland\\w*|the ice as you do|from across|nobody here can name|strangers? from') },
];

// ---------------------------------------------------------------------------------------------------------------------
// filing
// ---------------------------------------------------------------------------------------------------------------------
const filed = new Set();
const esc = s => s.replace(/\|/g, '\\|');
const where = l => l.src === 'map' ? l.kind : l.kind + ' ' + l.of + (l.field === 'name' ? '' : ', ' + l.field);
const out = [];
const P = s => out.push(s);
const SRC_ORDER = { game: 0, map: 1, catalogue: 2 }, SRC_HEAD = { game: 'In the game', map: 'On the map', catalogue: 'In the catalogue only (not in the build; a store to pick from)' };
const isName = l => l.field === 'name' || l.field === 'a name it can bear' || l.field === 'where it fights';
const ownLine = l => l.field === 'line' || l.field === 'flavour' || l.field === 'when it turns';
const thing = l => l.src + '|' + l.kind + '|' + l.of;
const gameText = new Set(lines.filter(l => l.src === 'game').map(l => l.text));
const hits = SUBJECTS.map(S => { const fits = l => { if (S.map === false && l.src === 'map') return false; if (!S.cat && l.src === 'catalogue') return false; if (l.src === 'catalogue' && gameText.has(l.text)) return false; if (!(S.re.test(l.text) || (S.extra && S.extra.test(l.text)))) return false; if (S.not && S.not.test(l.text)) return false; return true; };
  // a thing whose name falls under the subject brings its own line along: the name alone proves little
  const named = new Set(lines.filter(l => l.field === 'name' && fits(l)).map(thing));
  const got = lines.filter(l => fits(l) || (ownLine(l) && named.has(thing(l)) && !(S.not && S.not.test(l.text))));
  // the bare name of a thing whose own line is filed too says nothing more: drop it
  const withLine = new Set(got.filter(l => !isName(l)).map(thing));
  const kept = got.filter(l => !(l.field === 'name' && withLine.has(thing(l))));
  const seen = new Set(), uniq = []; for (const l of kept) { const k = l.src + '|' + where(l) + '|' + l.text; if (seen.has(k)) continue; seen.add(k); uniq.push(l); }
  got.forEach(l => filed.add(l)); return uniq; });

const count = (list, f) => { const o = {}; for (const x of list) { const k = f(x); if (k != null) o[k] = (o[k] || 0) + 1; } return o; };
const gameProse = lines.filter(l => l.src === 'game' && /line|flavour|text|said|choice|spoils|ending|turns|later|stop|gate|way out|parting/.test(l.field));

P('# Concordance: what the game already says about its world');
P('');
P('Written by `design/world/make-concordance.js`. Do not edit by hand; run the script again.');
P('');
P('Every proper name and every hint about the world that the content holds, with where it stands and the line it stands in. This is the evidence that `LORE.md` is drawn from; where the lore goes past it or against it, the lore says so.');
P('');
P('Three sources, never mixed:');
P('');
P('- **In the game**: `play/game/data/game.js`, what the build plays. ' + count(lines, l => l.src).game + ' names and lines read (' + Object.keys(DATA.foes).length + ' enemies, ' + Object.keys(DATA.cards).length + ' cards of which ' + each(DATA.cards).filter(c => c.flavour).length + ' have a flavour line, ' + DATA.events.length + ' events, ' + Object.keys(DATA.places).length + ' kinds of land, ' + Object.keys(DATA.gear).length + ' pieces of gear, ' + Object.keys(DATA.followers).length + ' followers, ' + Object.keys(DATA.traits).length + ' traits, ' + Object.keys(DATA.services).length + ' services). Rules text is not read: it says nothing about the world.');
P('- **On the map**: the baked continent of seed ' + G.seed + ' (`play/game/data/world-map.js`): ' + G.realms.length + ' realms, ' + G.lands.length + ' lands, ' + G.sites.filter(s => s.name).length + ' named sites, ' + riverNames.length + ' named rivers, ' + G.lakes.length + ' lakes. Its names are dealt from tables in `play/game/world.js`; they were not written to mean anything, and the lore gives them their meaning afterwards.');
P('- **In the catalogue only**: enemies, places, events, rewards and quests under `design/` that the build does not hold (' + count(lines, l => l.src).catalogue + ' names and lines). They are ideas in store, not facts; names and one-line descriptions only.');
P('');
P('## Contents');
P('');
let lastGroup = null; SUBJECTS.forEach((S, i) => { if (S.group !== lastGroup) { P('- **' + S.group + '**'); lastGroup = S.group; } P('  - ' + S.title + ' (' + hits[i].length + ')'); });
P('- **Registers**'); ['Every enemy in the game', 'Named gear, followers and traits', 'Names a land can bear (the content’s own place names)', 'The map: realms, rulers, lands and their named sites', 'The map: roots the names are built on', 'The stock the map’s names are dealt from', 'What contradicts what'].forEach(t => P('  - ' + t));
P('');

lastGroup = null;
SUBJECTS.forEach((S, i) => { if (S.group !== lastGroup) { P('## ' + S.group); P(''); lastGroup = S.group; }
  P('### ' + S.title); P(''); P('*Reads as:* ' + S.reads); P('');
  const list = hits[i];
  for (const src of ['game', 'map', 'catalogue']) { const mine = list.filter(l => l.src === src); if (!mine.length) continue; P('**' + SRC_HEAD[src] + '**'); P('');
    for (const l of mine.filter(l => !isName(l))) P('- ' + where(l) + ': “' + l.text.replace(/^“|”$/g, '') + '”');
    const names = mine.filter(isName); if (names.length) { const by = {}; for (const l of names) { const k = l.src === 'map' ? 'map' : l.field === 'name' ? l.kind : l.kind + ' ' + l.of + ', ' + l.field; (by[k] = by[k] || []).push(l.src === 'map' ? l.text + ' (' + l.kind.replace(/ \(.*$/, '') + ')' : l.text); }
      for (const [k, v] of Object.entries(by)) P('- ' + (k === 'map' ? 'Names' : 'Names only, ' + k) + ': ' + v.join('; ') + '.'); }
    P(''); }
  if (!list.length) P('- nothing'); P(''); });

// ---------------------------------------------------------------------------------------------------------------------
// registers
// ---------------------------------------------------------------------------------------------------------------------
P('## Registers'); P('');
P('### Every enemy in the game'); P('');
P('| Enemy | Level | Its line |'); P('|---|---|---|');
for (const f of each(DATA.foes).slice().sort((a, b) => a.stage - b.stage || a.name.localeCompare(b.name))) P('| ' + esc(f.name) + ' | ' + f.stage + ' | ' + esc(f.line) + ' |');
P('');
const catFoes = Object.entries(CAT.foes.foes).filter(([id]) => !inGame.foes.has(id)).map(([, f]) => f);
P('In the catalogue only (' + catFoes.length + '): ' + catFoes.map(f => f.name + ' (“' + f.line + '”)').join('; ') + '.'); P('');

P('### Named gear, followers and traits'); P('');
P('Gear whose name is a proper name or names an owner; every follower; every trait.'); P('');
for (const x of each(DATA.gear)) if (/^The |’s /.test(x.name)) P('- gear ' + x.name + ': “' + x.line + '”' + (x.later ? ' Later: ' + x.later : ''));
for (const x of each(DATA.followers)) P('- follower ' + x.name + ': “' + x.line + '”');
for (const x of each(DATA.traits)) P('- trait ' + x.name + ': “' + x.line + '”');
P('');

P('### Names a land can bear (the content’s own place names)'); P('');
P('Each kind of land carries ten names in the game data. The map does not use them (it deals its own, below), so these two stocks of place names stand side by side. Names in the first stock that hold a saint, a king or a claim about the past are facts the lore must either use or drop.'); P('');
for (const p of each(DATA.places)) P('- **' + p.name + '** (“' + p.line + '”): ' + each(p.names).join(', ') + '. Gate: ' + p.gateAt + '. Way out: ' + p.wayoutAt + '.');
P('');

P('### The map: realms, rulers, lands and their named sites'); P('');
const siteWord = s => s.name + ' (' + s.id + (s.sub ? ', ' + s.sub : '') + ')';
for (const r of G.realms) { P('**' + r.name.replace(/^the /, 'The ') + '** · ' + r.ruler + ' · faction ' + r.faction + ' · capital ' + G.sites[r.capital].name + ' (' + r.capital + ')'); P('');
  for (const id of r.lands) { const l = G.lands[id]; const named = l.sites.map(i => G.sites[i]).filter(s => s.name && s.id !== l.seat); P('- ' + l.name + ' (land ' + l.id + ', ' + KIND_WORD[l.kind] + ', ' + l.biome + '): seat ' + (l.seat >= 0 && G.sites[l.seat] ? siteWord(G.sites[l.seat]) : 'none') + (named.length ? '; ' + named.map(siteWord).join(', ') : '')); } P(''); }
P('**Lands that belong to nobody**'); P('');
for (const l of G.lands) if (!(l.realm >= 0)) { const named = l.sites.map(i => G.sites[i]).filter(s => s.name && s.id !== l.seat); P('- ' + l.name + ' (land ' + l.id + ', ' + KIND_WORD[l.kind] + ', ' + l.biome + '): seat ' + (l.seat >= 0 && G.sites[l.seat] ? siteWord(G.sites[l.seat]) : 'none') + (named.length ? '; ' + named.map(siteWord).join(', ') : '')); }
P('');
P('Rivers: ' + riverNames.join(', ') + '. Lakes: ' + G.lakes.map(k => k.name).join(', ') + '.'); P('');
P('The five places a run begins: ' + G.starts.map(id => { const s = G.sites[id]; return 'site ' + id + ' in ' + G.lands[s.land].name + ' (' + realmOf(s.realm) + ')'; }).join('; ') + '.'); P('');

P('### The map: roots the names are built on'); P('');
P('How many names on the map (realms, lands, named sites, rivers, lakes) are built on each root. A root that carries a realm and also a dozen villages elsewhere is where names clash.'); P('');
const ROOTS = [...new Set((WORLD_SRC.match(/const ROOT = \{[\s\S]*?\};/) || [''])[0].match(/'[A-Z][a-z]+'/g) || [])].map(s => s.replace(/'/g, ''));
const mapNames = lines.filter(l => l.src === 'map' && l.field === 'name');
const longest = w => ROOTS.filter(r => w.startsWith(r)).sort((a, b) => b.length - a.length)[0];
const rootUse = ROOTS.map(r => [r, mapNames.filter(l => l.text.replace(/^Saint \S+ /, '').split(/[ -]/).some(w => /^[A-Z]/.test(w) && longest(w) === r))]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length);
P('| Root | Names | Where |'); P('|---|---|---|');
for (const [r, ls] of rootUse) if (ls.length >= 4 || ls.some(l => /^realm/.test(l.kind))) P('| ' + r + ' | ' + ls.length + ' | ' + esc(ls.map(l => l.text + (/^realm/.test(l.kind) ? ' (realm)' : /^land/.test(l.kind) ? ' (land)' : /^(river|lake)/.test(l.kind) ? ' (' + l.kind + ')' : '')).join(', ')) + ' |');
P('');
P('“Pale”, “Hollow”, “Grey”, “Old”, “Red” and “Black” are also words the content uses for people and things (the Pale Rider, the Pale Saint, the Pale Crown, the Hollow King, the Grey Sister, the Red Ledger): ' + ['Pale', 'Hollow', 'Grey'].map(r => r + ' on the map: ' + (mapNames.filter(l => new RegExp('\\b' + r).test(l.text)).map(l => l.text).join(', ') || 'none')).join('. ') + '.'); P('');

P('### The stock the map’s names are dealt from'); P('');
P('From `play/game/world.js`. Another seed, or another deal, draws from the same lists; a name that is to mean something must be fixed there or in the baked map.'); P('');
P('- Saints: ' + SAINT_STOCK.join(', ') + '.');
P('- Men: ' + tableOf('MEN').join(', ') + '. Women: ' + tableOf('WOMEN').join(', ') + '.');
P('- By-names of rulers: ' + tableOf('STYLE').map(s => s.trim()).filter(Boolean).join(', ') + '.');
const RN = (WORLD_SRC.match(/const REALM_NAMES = \{[\s\S]*?\n\s*none:[^\n]*/) || [''])[0];
for (const f of World.FACTIONS) { const m = RN.match(new RegExp(f + ': \\[\\[([^\\]]+)\\], \\[([^\\]]+)\\]\\]')); if (m) P('- Faction ' + f + ': realm names ' + m[1].replace(/'/g, '').replace(/\{X\}/g, '(a region)').replace(/\{C\}/g, '(its capital)').replace(/\{N\}/g, '(a saint)') + '; rulers ' + m[2].replace(/'/g, '').replace(/\{M\}/g, '(a man)').replace(/\{F\}/g, '(a woman)').replace(/\{E\}/g, '').replace(/\{C\}/g, '(its capital)') + '.'); }
const sharedSK = SAINT_STOCK.filter(s => tableOf('MEN').includes(s) || tableOf('WOMEN').includes(s));
P('- Names that are both a saint’s and a person’s in these lists: ' + sharedSK.join(', ') + '. On this map: ' + G.realms.filter(r => SAINT_STOCK.some(s => new RegExp('\\b' + s + '\\b').test(r.ruler))).map(r => r.ruler).join(', ') + ' bear a saint’s name; Saint Sigeric’s (site 1393) and King Sigeric the Younger share one.'); P('');

// ---------------------------------------------------------------------------------------------------------------------
// what contradicts what (written by hand from the evidence above; each item names its lines)
// ---------------------------------------------------------------------------------------------------------------------
const landNamed = n => G.lands.find(l => l.name === n);
const wystan = World.route(G, landNamed('Saint Wystan’s Way').seat, landNamed('Saint Wystan’s Mile').seat).days;
const fromChain = World.days(G, G.realms[7].capital); let iceFar = Infinity; for (const st of G.sites) if (G.lands[st.land].kind === 'ice-road' && fromChain[st.id] < iceFar) iceFar = fromChain[st.id];
P('### What contradicts what'); P('');
P('Found while filing. None is fatal; each is a choice the lore has to make.'); P('');
[
  'Five dead kings, never told apart. Game: Barrow-King (“buried with his court”, spoils “The Pale Crown”), Barrow-Wight (“It was a king once”), King Under the Hill (event), the Hollow King (gear The Hollow Mail; event The Hollow King’s Seat). Map: the Pale King. The Pale Crown belongs to the Barrow-King in the game, which makes the map’s Pale King and the game’s Barrow-King either one person or a muddle.',
  '“Pale” is worn by four unrelated things: the Pale Rider (an enemy, “not Death”), the Pale Saint (an enemy), the Pale Crown (spoils), and on the map the Pale King, the Pale Marches (a Yarrowmark garrison land) and Palewatch (a seat in the Barrow Realm). The generator can also name a dead realm “the Pale Marches”.',
  'An empire “nobody remembers” (kind of land Old road) beside exact counts of six hundred and two hundred years (Catacomb; King Under the Hill; Revenant Knight; Pale Saint). Either somebody remembers, or the counts are the Church’s and the empire is older than the Church’s books.',
  'A hand-gonne (enemy card of the Tax Farmer’s guard, “More noise than aim”) in a world set as “no machines; crossbows and catapults are fine”. One card; black powder exists nowhere else.',
  'Two stocks of place names that never meet: the game’s kinds of land carry names such as “The Way of Saint Orran”, “Saint Wend’s Way”, “The King’s Old Road”, “The Legion Road”, “Aldric’s Seat”; the map names every land from its own tables and uses none of them. Saints Orran, Hild and Wend therefore have no road of their own on the map, only villages (Orranton, Hildness, Wendhaven and others).',
  'Saint Wystan has two roads in two realms: Saint Wystan’s Way (land in Sorrowric) and Saint Wystan’s Mile (land in the See of Greymouth), ' + wystan + ' days apart by the quickest way.',
  'The seat called Saint Sigeric’s stands on Saint Wystan’s Way, in the kingdom of King Oswin, while the living King Sigeric rules the neighbour. The seat called Saint Cyneburh’s stands in Red Abbeylands.',
  'River and realm do not match: the Yarrow runs to Stagbridge, capital of Sorrowric; the Yarrowmark March lies north-west across the Sorrow. The Sorrow is the border of Sorrowric, not its middle. The Marrowall March is a land of Sorrowric, far from Marrowric.',
  'The reavers “came up the river when the garrison stopped being paid” and their hearth-men are “the ones who stayed when the river froze” (game); on the map the Reaver Coast is an island in the warm south-east with a toehold on Saint Edmund’s Way, and the nearest ice is ' + iceFar + ' days’ travel from its capital.',
  'The Barrow Realm has “the Winter Minster” as its capital (a catacomb seat) and one living-looking town, Hollowness, with a road to the See’s landing at Boar Staithe: the dead hold a town and a trade road.',
  'The catalogue’s “Old capital” (“Two banners on one wall, and the crown under neither”: a Regent and a Bishop) has no place on the map: no capital is shared, and no realm is ruled by a regent.',
  'One coinage is assumed everywhere (prices in “coin”) across eight realms that are at odds, the dead among them.',
  'Names that read as mistakes of the name tables: “the Hall at High” (seat of the Briar Weald), “the Snow Ice”, “the Cold Ice”, “the Winter Snows”, “the Snow Whites”, “White Frost”.',
].forEach(s => P('- ' + s));
P('');
const unfiled = gameProse.filter(l => !filed.has(l));
P('---'); P('');
P(gameProse.length - unfiled.length + ' of the ' + gameProse.length + ' lines of prose in the game are filed under at least one subject above. The other ' + unfiled.length + ' name nothing and state nothing about the world beyond the moment they describe (run the script with `--unfiled` to print them).');
P('');

fs.writeFileSync(path.join(__dirname, 'concordance.md'), out.join('\n'));
console.log('concordance.md: ' + out.length + ' lines; ' + lines.length + ' names and lines read (' + Object.entries(count(lines, l => l.src)).map(([k, n]) => k + ' ' + n).join(', ') + '); ' + SUBJECTS.map((S, i) => S.title + ' ' + hits[i].length).join('; '));
console.log('prose lines of the game filed: ' + (gameProse.length - unfiled.length) + ' of ' + gameProse.length);
if (process.argv.includes('--unfiled')) for (const l of unfiled) console.log('  ' + where(l) + ': ' + l.text);
