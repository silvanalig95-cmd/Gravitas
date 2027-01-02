// Exchanges: two to four lines that answer each other, between your character and an enemy.
//   personal: of this character with this enemy. They stand with the character: "@<enemy> f: … | m: …" in lines-*.txt, and for the characters with a story in talks-story.txt
//   by kind:  a kind of character with a kind of enemy: talks-kinds.txt. Which character and which enemy belongs to which kind stands here
// fight.js opens a fight with one where it has one (voiceTalk): a personal one always goes first; each comes once in a run.
'use strict';
const fs = require('fs'), path = require('path'), w = s => s.trim().split(/\s+/);
const ME = {
  holy: w('penitent reliccarver vigilknight pillarsaint bellringer hellpreacher bannpriest hourkeeper pilgrimguide twoaltars infirmarian lotpriest pledged dosepriest grovepriest woundbearer'),
  soldier: w('sellsword sergeant deserter vigilknight forlornhope banneret rollbearer bridgefighter siegewidow spared ransomed halfhanged wheelwalker ramcaptain doublepay drummer drillmistress recruiter campcook sentry'),
  rogue: w('dancer picklock thimblerigger streetcaptain nightrunner bodysnatcher collector informer beggarking barrowrobber alleywolf sharper bravo knifethrower mountebank blackmask ratcatcher skingambler gamester'),
  noble: w('sworn banneret provost listmarshal cupbearer ransomed generalsdaughter firstblood falconer hazarder avenger'),
  law: w('executioner pursuivant doomsman charterclerk provost lawspeaker turnkey advocate listmarshal bucklerclerk reckoner'),
  healer: w('bathkeeper infirmarian bloodletter surgeon leechgatherer dosepriest salvewoman brewster stillmaid'),
  seer: w('crone stonekeeper fortuneteller entrailreader moundsitter covenmother stavecaster lotpriest hourkeeper sunstone mirrorseller reckoner'),
  hunter: w('huntsman trapper kennelwoman falconer harpooner icefisher hedger'),
  player: w('mummer ropedancer sworddancer fireeater strongman dancingmaster knifethrower mountebank stagdancer striker prizefighter pitfighter dancer tallyman hazarder gallowsdicer'),
  trade: w('seamstress timberman slaughterman woodcutter brewster stonebreaker nailsmith stoneraiser perfumer tavernkeeper philtreseller drover foldkeeper bankkeeper'),
  killer: w('executioner questioner bravo poisoner slaughterman blackmask gallowsdicer fencingtutor'),
  wolf: w('wolfcoat hearthguard nightrunner foldkeeper alleywolf sevenyearswolf bitten trapper woodcutter howler stepson packmother lambtaker skingambler salvewoman stagdancer'),
  big: w('sentry bellringer hillwoman'), small: w('streetcaptain thimblerigger timberman informer knifethrower nailsmith ratcatcher tavernkeeper debtor tallyman'),
  moth: w('ropedancer hourkeeper nightwatchman mare'), cinder: w('fireeater burningman student stillmaid'), tusked: w('forlornhope bankkeeper advocate ramcaptain campcook'), fair: w('mummer sharper alderwoman philtreseller'), salt: w('herringgirl illluck'),
};
const FOE = {
  law: w('tollmen bailiffs taxfarmer reeves-champion sergeant thieftaker summoner canonsman h-ulden w4_reeve chaincaptain'),
  soldiers: w('men-at-arms crossbowmen halberdiers captain sergeant wallcaptain r-pravel h-raedwulf lostsoldier siege-wright'),
  levy: w('levy deserter'), robber: w('cutpurses knifeman footpad reavers relic-thief r-yrsa r-ingeld poacher'),
  clergy: w('deacon preacher flagellants canonsman summoner r-basilene flayedprior cult-acolytes cult-hierophant hildeth'),
  lords: w('lastlord hedgeknight jarl trialchampion reeves-champion captain wallcaptain oathbreaker taxfarmer'),
  poor: w('beggars fevered leper plaguecart levy'), witches: w('hedgewitch madhermit cult-acolytes cult-hierophant r-gwinoss'),
  hunters: w('h-madoss poacher h-bastane thieftaker wf-paw h-harka'), champions: w('champion pitfighter duellist tourney trialchampion reeves-champion r-faucane'),
  killers: w('headsman knifeman fingerkeeper h-tervesse greysister fletcher r-gwinoss'), wolfmen: w('wf-inside wf-evening wf-jarna'),
  dead: w('tenant thawed unabsolved drowned icebound twiceburied hangedmen grave-bride wight revenant-knight h-uthe'), sea: w('w4_crew w4_lamps w4_nix'),
  beasts: w('the-pack shewolf hart boar chainbear mdogs wf-nine'),
};
const lines = s => s.split(' | ').map(t => { const m = /^([fm]):\s+(.+)$/.exec(t.trim()); if (!m) throw new Error('not "f: …" or "m: …": ' + s); return [m[1] === 'f' ? 'foe' : 'me', typeset(m[2].trim())]; });
const typeset = t => t.replace(/"([^"]*)"/g, '“$1”').replace(/'/g, '’').replace(/\.\.\./g, '…');
// lines-*.txt and talks-story.txt: { id: { pick: [the quote on the choice screen], fight: { occasion: [lines] }, to: { enemy: [line] }, talks: { enemy: [[who, line], …] } } }
function read(files) { const out = {}; let at = null; for (const f of files) fs.readFileSync(path.join(__dirname, f), 'utf8').split('\n').forEach((l, i) => { l = l.trim(); if (!l || l.startsWith('//')) return; const bad = why => { throw new Error(`${f}:${i + 1}: ${why}: ${l}`); };
    if (l.startsWith('# ')) { at = l.slice(2).trim(); if (out[at]) bad('stands twice'); out[at] = { fight: {}, to: {}, talks: {} }; return; } if (!at) bad('no character yet');
    let m = /^@([\w-]+)\s+(.+)$/.exec(l); if (m) { const t = lines(m[2]); if (out[at].talks[m[1]] || out[at].to[m[1]]) bad('this enemy stands twice'); if (t.length === 1 && t[0][0] === 'me') out[at].to[m[1]] = [t[0][1]]; else out[at].talks[m[1]] = t; return; }
    m = /^(\w+):\s+(.+)$/.exec(l); if (!m) bad('not understood'); const said = m[2].split(' / ').map(t => typeset(t.trim())); if (m[1] === 'pick') out[at].pick = said; /* the quote on the choice screen, not a line of the fight */ else out[at].fight[m[1]] = said; }); return out; }
function kinds() { const out = []; let at = null; fs.readFileSync(path.join(__dirname, 'talks-kinds.txt'), 'utf8').split('\n').forEach((l, i) => { l = l.trim(); if (!l || l.startsWith('//')) return; const m = /^## (\w+) > (\w+)$/.exec(l); if (m) { if (m[1] !== 'any' && m[1] !== 'woman' && !ME[m[1]] || !FOE[m[2]]) throw new Error('talks-kinds.txt:' + (i + 1) + ': unknown kind: ' + l); at = m; return; } out.push({ me: at[1], foe: at[2], l: lines(l) }); }); return out; }
const files = re => fs.readdirSync(__dirname).filter(f => re.test(f)).sort();
module.exports = { ME, FOE, read, kinds, files };
