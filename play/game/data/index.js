// The game's data, installed into the rules. For node: the checks and the simulator.
'use strict';
const data = require('./game.js').install(require('../fight.js'), require('../run.js'));
module.exports = { data, heroes: Object.keys(data.heroes) };
