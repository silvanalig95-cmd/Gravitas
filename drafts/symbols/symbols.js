// Gravitas — drafts of a family of small symbols: one for each school of cards and one for each mechanic that earns one.
// Drafts with alternatives for choosing. The chosen set (every `pick`, and the tables at the foot) stands in the game: play/game/ui/kit.js, ICONS.
// A drawing changed here is brought into the kit by  node drafts/symbols/to-kit.js . The sheets are drawn by sheet.html and exported by export.js.
//
// THE CONSTRUCTION, the same for every drawing:
//   Grid      one square view box of 16 by 16 units. At the smallest size (16 pixels) one unit is one pixel.
//   Field     the drawing keeps inside 1 to 15 (a margin of 1 unit), and is centred by eye, not by its box.
//   Mass      a symbol is a solid, filled shape first: a silhouette. What is inside it is cut out of it as a gap.
//   Line      where a thing is a line (a cord, a stalk, a string) it is 1.5 units wide; never thinner than 1.25.
//   Gap       a cut or a space between two parts is 1 unit or more. No part is smaller than 1.5 units.
//   Corners   cut, not rounded: mitred joins and straight ends. A curve is drawn only where the thing itself is round (a coin, a drop, a ring).
//   Detail    one idea, at most three parts and one cut. If it needs 32 pixels to be understood, it is redrawn.
//   Colour    one colour, taken from outside: every path is filled (or stroked) with currentColor. No gradient, no text, no bitmap.
//
// A path is a string (a solid: filled with the even-odd rule, so a closed sub-path inside another cuts a hole) or { d, w } (a line w units wide).
// Parts that overlap are separate paths, so that they join instead of cutting each other.
(function (root) { 'use strict';
const VIEW = '0 0 16 16';
const disc = (x, y, r) => `M${+(x - r).toFixed(2)} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

const SYMBOLS = {
  // ------------------------------------------------------------------------------------------------ schools
  // The Sworn Sword (oath)
  's-oath-sword': { name: 'The planted sword', paths: [disc(8, 2.5, 1.5), 'M7.2 3.6h1.6v1.8H12.8V7H9.5L9.2 11.6 8 15.2 6.8 11.6 6.5 7H3.2V5.4H7.2Z'] },
  's-oath-ring': { name: 'The oath-ring', paths: ['M8 4.6a5.1 5.1 0 1 0 0 10.2 5.1 5.1 0 0 0 0-10.2ZM8 6.5a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4Z', 'M6.2 1h3.6l1.3 1.5v3H4.9v-3Z'] },
  's-oath-hand': { name: 'The oath hand', paths: ['M6 1.8H7.7V6.4H8.6V1.2H10.3V5.8H11.8V11.4H5.4V9.6L2.4 6.9 3.5 5.7 6 7.9Z', 'M4.6 12.4H12.6L13.6 15H3.6Z'] },
  // The Wall (counter)
  's-wall-battlement': { name: 'The battlement', paths: ['M2 2.5h3V6h1.5V2.5h3V6H11V2.5h3v12H2ZM7.4 8.5h1.2v3.8H7.4Z'] },
  's-wall-shields': { name: 'The shield wall', paths: ['M1.5 2.5H9.5V8C9.5 10.8 7.9 12.8 5.5 14.2 3.1 12.8 1.5 10.8 1.5 8Z', 'M10.5 2.5H14.5V8C14.5 10.8 12.9 12.8 10.5 14.2L8.5 13.05C9.6 11.9 10.5 10.2 10.5 8Z'] },
  's-wall-portcullis': { name: 'The portcullis', paths: ['M3 2.5H13V12.4L12.25 14.6 11.5 12.4V8.6H8.75V12.4L8 14.6 7.25 12.4V8.6H4.5V12.4L3.75 14.6 3 12.4ZM4.5 4H7.25V7.1H4.5ZM8.75 4H11.5V7.1H8.75Z'] },
  // A Thousand Cuts (quick)
  's-quick-cuts': { name: 'Three cuts', paths: ['M1.4 10.6L6 2.38 7.78 2.09 8 3.88Z', 'M4.2 14L10.16 3.97 11.94 3.68 12.16 5.47Z', 'M8.2 15L12.78 6.81 14.56 6.52 14.78 8.31Z'] },
  's-quick-daggers': { name: 'The paired daggers', paths: [disc(5, 2.2, 1), 'M4.4 3h1.2v1.6H7.2v1.2H6.3L5 12.6 3.7 5.8H2.8V4.6H4.4Z', disc(11, 4.4, 1), 'M10.4 5.2h1.2v1.6h1.6V8h-.9L11 14.8 9.7 8H8.8V6.8h1.6Z'] },
  's-quick-sickle': { name: 'The sickle', paths: ['M12.2 11.2A6 6 0 1 0 2.2 10.3A4.6 4.6 0 1 1 10.4 10.2L11.2 15l1.8-.4Z'] },
  // The Knife in the Dark (foul)
  's-foul-dagger': { name: 'The rondel dagger', paths: [disc(3.21, 2.85, 1.45), 'M3.3 4.35L4.68 3.19L6.03 4.8L7.86 3.26L8.83 4.41L8.06 5.05L10.38 7.81L12.28 13.65L6.85 10.76L4.54 8.01L3.77 8.65L2.81 7.5L4.65 5.96Z'] },
  's-foul-cowl': { name: 'The empty cowl', paths: ['M1.5 15C1.5 11.6 3.4 10.6 4.7 9.8 4 6 5.6 2.2 9.2 1 8.8 2 9.5 2.5 10.4 3.6 11.8 5.4 12 7.7 11.3 9.8 12.6 10.6 14.5 11.6 14.5 15ZM8 4.8C6.3 4.8 5.9 7 6.2 9.1 6.4 10.3 7.2 11.1 8 11.1 8.8 11.1 9.6 10.3 9.8 9.1 10.1 7 9.7 4.8 8 4.8Z'] },
  's-foul-rat': { name: 'The rat', paths: ['M.8 12.4L4.6 9.6C6 7.6 8.8 7 10.8 7.8 12.6 8.6 13.4 10.6 13 13.4H3.2L.8 13.2Z', disc(5.6, 8.3, 1.2), { d: 'M12.2 12.7C15.6 12.7 15.6 8.2 13.4 6 12.4 5 11 4.6 9.8 5', w: 1.25 }] },
  // The Penitent (faith)
  's-faith-scourge': { name: 'The knotted scourge', paths: ['M1.4 14.2L3 15 7.8 5.4 6.2 4.6Z', { d: 'M7 5Q10.5 .6 13.4 4.2', w: 1.4 }, { d: 'M7 5Q11.6 3.4 12.5 8.6', w: 1.4 }, { d: 'M7 5Q10 6 10.1 11.8', w: 1.4 }, disc(13.6, 4.9, 1.3), disc(12.6, 9.3, 1.3), disc(10.1, 12.5, 1.3)] },
  's-faith-beads': { name: 'The paternoster', paths: [[[8, 1.7], [10.94, 2.65], [5.06, 2.65], [12.76, 5.15], [3.24, 5.15], [12.76, 8.25], [3.24, 8.25], [10.94, 10.75], [5.06, 10.75]].map(p => disc(p[0], p[1], 1.05)).join(''), 'M7.4 11.2h1.2v1.4h1.2v1.2H8.6v1.6H7.4v-1.6H6.2v-1.2h1.2Z'] },
  's-faith-shell': { name: 'The pilgrim’s shell', paths: ['M6.6 14.6L1.9 9.6A6.4 6.4 0 0 1 14.1 9.6L9.4 14.6ZM7.5 3H8.5V11H7.5ZM4.9 4.6L3.98 4.98 6.2 10.6 6.9 10.3ZM11.1 4.6L12.02 4.98 9.8 10.6 9.1 10.3Z', 'M5.8 13.6h4.4V15H5.8Z'] },
  // The Red Ledger (blood)
  's-blood-tally': { name: 'The tally', paths: ['M2.2 2.5h1.5v11H2.2ZM5.2 2.5h1.5v11H5.2ZM8.2 2.5h1.5v11H8.2ZM11.2 2.5h1.5v11h-1.5Z', 'M.6 9.9L14.6 3.5l.6 1.4L1.2 11.3Z'] },
  's-blood-ledger': { name: 'The ledger and the drop', paths: ['M1.5 8.4L7.4 10V15L1.5 13.4ZM14.5 8.4L8.6 10V15L14.5 13.4Z', 'M8 1C9.2 3.2 10.6 4.6 10.6 6.1A2.6 2.6 0 0 1 5.4 6.1C5.4 4.6 6.8 3.2 8 1Z'] },
  's-blood-bowl': { name: 'The bleeding bowl', paths: ['M2 8.6H14A6 6 0 0 1 2 8.6Z', 'M5.5 14.2h5v1.2h-5Z', 'M8 .8C9 2.6 10.1 3.7 10.1 4.9A2.1 2.1 0 0 1 5.9 4.9C5.9 3.7 7 2.6 8 .8Z'] },
  // no school (common)
  's-common-horseshoe': { name: 'The horseshoe', paths: ['M2 14.5V7.5A6 6 0 0 1 14 7.5V14.5H10.8V7.5A2.8 2.8 0 0 0 5.2 7.5V14.5ZM3 8.2h1.2v1.2H3ZM3 11h1.2v1.2H3ZM11.8 8.2H13v1.2h-1.2ZM11.8 11H13v1.2h-1.2Z'] },
  's-common-spear': { name: 'The winged spear', paths: ['M8 .8C10.4 3.6 11.4 6.6 10.2 9.8L8.9 10.6V15.2H7.1V10.6L5.8 9.8C4.6 6.6 5.6 3.6 8 .8Z', 'M4.8 11.4H11.2V12.7H4.8Z'] },
  's-common-nail': { name: 'The nail', paths: ['M4.4 1.6H11.6L10.6 4.2H5.4Z', 'M6.8 4.2H9.2L8 15.2Z'] },
  // The Headsman’s Trade (heavy)
  's-heavy-maul': { name: 'The great maul', paths: ['M2.2 1H13.8V7.6H2.2ZM4.4 1.8V6.8H5.6V1.8ZM10.4 1.8V6.8H11.6V1.8Z', 'M7 7.6H9V15.2H7Z'] },
  // The Evil Eye (curse)
  's-curse-knot': { name: 'The witch-knot', paths: [{ d: 'M1.4 8C5 2.6 11 2.6 14.6 8 11 13.4 5 13.4 1.4 8Z', w: 1.5 }, { d: 'M8 1.4C13.4 5 13.4 11 8 14.6 2.6 11 2.6 5 8 1.4Z', w: 1.5 }] },
  // The Bleeder (bleed)
  's-bleed-barb': { name: 'The barbed head', paths: ['M6.9 .8H9.1V5.2L13.2 2.6 8 10.6 2.8 2.6 6.9 5.2Z', 'M8 10.9C8.9 12 9.9 12.6 9.9 13.6A1.9 1.7 0 0 1 6.1 13.6C6.1 12.6 7.1 12 8 10.9Z'] },
  // The Company (company)
  's-company-banner': { name: 'The company’s banner', paths: ['M7.2 .6H8.8V15.4H7.2Z', 'M1.8 2H14.2V3.6H1.8Z', 'M3 3.6H13V12L10.4 9.8 8 12 5.6 9.8 3 12Z'] },
  // Cold Nerve (nerve)
  's-nerve-anvil': { name: 'The anvil', paths: ['M.8 4.6H4.6V3H15.2V5.6C12.4 5.8 10.6 7 10.4 9L13 11.6V14H4V11.6L6.6 9C6.4 7.6 3.6 7.6 .8 4.6Z'] },
  // The Reader (tempo)
  's-tempo-book': { name: 'The open book', paths: ['M.8 3.4C3.4 2.4 5.8 2.6 7.4 3.8V14C5.8 12.8 3.4 12.6 .8 13.6ZM2.4 5.6V6.8C3.8 6.5 4.9 6.6 5.9 7V5.8C4.9 5.4 3.8 5.3 2.4 5.6ZM2.4 8.6V9.8C3.8 9.5 4.9 9.6 5.9 10V8.8C4.9 8.4 3.8 8.3 2.4 8.6Z', 'M15.2 3.4C12.6 2.4 10.2 2.6 8.6 3.8V14C10.2 12.8 12.6 12.6 15.2 13.6Z'] },
  's-loft-dividers': { name: 'The dividers', paths: [disc(8, 3.9, 1.9), 'M7.2 1H8.8V2.6H7.2Z', 'M6.2 4.8L8.3 5.8 4.2 15H2.8Z', 'M9.8 4.8L7.7 5.8 11.8 15H13.2Z'] },

  // ------------------------------------------------------------------------------------------------ mechanics
  'attack-swords': { name: 'Crossed swords', paths: ['M12.89 2.48L12.73 4.3L7.33 10.74L8.74 11.93L7.78 13.08L6.13 11.69L4.85 13.23L5.15 13.48L4.25 14.55L2.49 13.08L3.39 12L3.7 12.26L4.98 10.73L3.34 9.35L4.3 8.2L5.72 9.39L11.12 2.95Z', 'M3.11 2.48L4.88 2.95L10.28 9.39L11.7 8.2L12.66 9.35L11.02 10.73L12.3 12.26L12.61 12L13.51 13.08L11.75 14.55L10.85 13.48L11.15 13.23L9.87 11.69L8.22 13.08L7.26 11.93L8.67 10.74L3.27 4.3Z'] },
  'attack-axe': { name: 'The bearded axe', paths: ['M9 1.5h1.6V15H9Z', 'M9 3.2L6 3.9 2.6 1.6C1.8 4.6 2.2 8 3.6 10.6L6.2 7.4 9 6.8Z'] },
  'guard-shield': { name: 'The shield', paths: ['M2.5 2H13.5V8C13.5 11.4 11.2 13.7 8 15.2 4.8 13.7 2.5 11.4 2.5 8Z'] },
  'guard-bordure': { name: 'The bordured shield', paths: ['M2 1.5H14V8C14 11.7 11.5 14.1 8 15.6 4.5 14.1 2 11.7 2 8ZM3.5 3V8C3.5 10.8 5.3 12.7 8 13.95 10.7 12.7 12.5 10.8 12.5 8V3Z', 'M4.6 4.1H11.4V8C11.4 10.2 10 11.7 8 12.7 6 11.7 4.6 10.2 4.6 8Z'] },
  'health-heart': { name: 'The heart', paths: ['M8 14.9L2.4 8.7C.7 6.7 1.3 2.7 4.5 2.4 6 2.3 7.4 3.2 8 4.6 8.6 3.2 10 2.3 11.5 2.4 14.7 2.7 15.3 6.7 13.6 8.7Z'] },
  'health-whole': { name: 'The heart in its rule', paths: ['M8 14.9L2.4 8.7C.7 6.7 1.3 2.7 4.5 2.4 6 2.3 7.4 3.2 8 4.6 8.6 3.2 10 2.3 11.5 2.4 14.7 2.7 15.3 6.7 13.6 8.7ZM8 13.09L3.74 8.38C2.45 6.86 2.91 3.82 5.34 3.59 6.48 3.52 7.54 4.2 8 5.26 8.46 4.2 9.52 3.52 10.66 3.59 13.09 3.82 13.55 6.86 12.26 8.38Z', 'M8 11.38L5.09 8.16C4.2 7.12 4.52 5.04 6.18 4.88 6.96 4.83 7.69 5.3 8 6.03 8.31 5.3 9.04 4.83 9.82 4.88 11.48 5.04 11.8 7.12 10.91 8.16Z'] },
  'health-candle': { name: 'The candle', paths: ['M8 1.2C9 2.8 9.9 3.7 9.9 4.7A1.9 1.9 0 0 1 6.1 4.7C6.1 3.7 7 2.8 8 1.2Z', 'M6.3 7.6H9.7V13.2H6.3Z', 'M3.4 13.2H12.6L11.4 15H4.6Z'] },
  'effort-lozenge': { name: 'The lozenge', paths: ['M8 1.2L14.8 8 8 14.8 1.2 8Z'] },
  'effort-void': { name: 'The lozenge, spent', paths: ['M8 1.2L14.8 8 8 14.8 1.2 8ZM8 3.7L3.7 8 8 12.3 12.3 8Z'] },
  'nerve-flame': { name: 'The flame', paths: ['M8.4 1C9 4 12.9 6.2 12.9 10.2A4.9 4.9 0 0 1 3.1 10.2C3.1 8.2 4.1 6.8 5.2 5.8 5.4 7.2 5.9 8 6.7 8.4 6.4 5.6 7 3 8.4 1ZM8 14C6.7 14 6 13 6.2 12 6.4 11 7.4 10.4 8.1 9 8.9 10.4 9.8 11.1 9.8 12.2 9.8 13.2 9.1 14 8 14Z'] },
  'nerve-brand': { name: 'The firebrand', paths: ['M9.6 1C10 2.8 12.4 4 12.4 6.4A2.9 2.9 0 0 1 6.6 6.4C6.6 5.2 7.2 4.4 7.8 3.8 8 4.6 8.3 5 8.8 5.3 8.6 3.6 8.9 2.2 9.6 1Z', 'M6.8 10.2H12L11.4 11.8H7.4Z', 'M7.7 12.7H11.1L10 15.4H8.8Z'] },
  'coin-penny': { name: 'The cross penny', paths: ['M8 1.4a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2ZM7.45 3h1.1v4.45H13v1.1H8.55V13h-1.1V8.55H3v-1.1h4.45Z' + disc(5.3, 5.3, .85) + disc(10.7, 5.3, .85) + disc(5.3, 10.7, .85) + disc(10.7, 10.7, .85)] },
  'coin-rim': { name: 'The rimmed penny', paths: ['M8 1.4a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2ZM8 3.1a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8Z', disc(8, 8, 3.5)] },
  'coin-purse': { name: 'The purse', paths: ['M4.6 1.4L6.7 2.7 8 1.6 9.3 2.7 11.4 1.4 10.4 4.5H5.6Z', 'M5.6 5.5H10.4C13 7.4 14.3 9.9 13.7 12.3 13.2 14.2 11.5 14.8 8 14.8 4.5 14.8 2.8 14.2 2.3 12.3 1.7 9.9 3 7.4 5.6 5.5Z'] },
  'hex-eye': { name: 'The evil eye', paths: ['M1 8C3.4 4.2 5.9 2.9 8 2.9S12.6 4.2 15 8C12.6 11.8 10.1 13.1 8 13.1S3.4 11.8 1 8ZM8 5.1a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8Z', 'M8 5.7C8.9 7 8.9 9 8 10.3 7.1 9 7.1 7 8 5.7Z'] },
  'hex-foil': { name: 'The witch-mark', paths: ['M8 1.4a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2ZM8 2.6a5.4 5.4 0 1 1 0 10.8 5.4 5.4 0 0 1 0-10.8Z'].concat([[8, 2.6], [12.68, 5.3], [12.68, 10.7], [8, 13.4], [3.32, 10.7], [3.32, 5.3]].map(p => `M8 8A5.4 5.4 0 0 1 ${p[0]} ${p[1]}A5.4 5.4 0 0 1 8 8Z`)) },
  'bleed-drop': { name: 'The drop', paths: ['M8 1.2C10 5 13.1 7.6 13.1 10.3A5.1 5.1 0 0 1 2.9 10.3C2.9 7.6 6 5 8 1.2Z'] },
  'bleed-drops': { name: 'Two drops', paths: ['M6.2 2.6C7.9 5.8 10.5 8 10.5 10.5A4.3 4.3 0 0 1 1.9 10.5C1.9 8 4.5 5.8 6.2 2.6Z', 'M12.4 1.2C13.2 2.8 14.5 3.9 14.5 5.2A2.1 2.1 0 0 1 10.3 5.2C10.3 3.9 11.6 2.8 12.4 1.2Z'] },
  'fear-crow': { name: 'The raven', paths: ['M.8 6.9L3.4 4.7C4 3.2 5.9 2.6 7.4 3.2 9 3.9 10 5.2 11 6.6L15.2 13.4 11.6 11.9C10 12.7 8 12.7 6.6 11.9 5.2 11.1 4.3 9.6 4.3 8.2L3.9 7.5Z', 'M6.9 11.6h1.1v3.6H5.6v-1h1.3Z', 'M9.1 12h1.1v3.2H9.1Z'] },
  'fear-gibbet': { name: 'The gibbet', paths: ['M3.4 1.5H5V15H3.4Z', 'M3.4 1.5H13.2V3H3.4Z', 'M5 5.9L7.9 3H9.6L5 7.6Z', 'M10.8 3h1.2v2.6h-1.2Z', 'M11.4 5.2C13 6.6 14.3 8.3 14.3 10A2.9 2.9 0 0 1 8.5 10C8.5 8.3 9.8 6.6 11.4 5.2ZM11.4 7.6C10.6 8.4 10 9.2 10 10A1.4 1.4 0 0 0 12.8 10C12.8 9.2 12.2 8.4 11.4 7.6Z', 'M1.5 13.8H7V15H1.5Z'] },
  'skull': { name: 'The death’s head', paths: ['M8 1.5C4.4 1.5 2 4 2 7.3 2 9.3 2.9 10.8 4.3 11.6V14.5H6V12.9H7.2V14.5H8.8V12.9H10V14.5H11.7V11.6C13.1 10.8 14 9.3 14 7.3 14 4 11.6 1.5 8 1.5ZM5.6 5.9a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM10.4 5.9a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM8 9.6L7.2 11.2H8.8Z'] },
  'weak-stalk': { name: 'The wilted flower', paths: [{ d: 'M5.4 15.2V7.4A3.1 3.1 0 0 1 11.6 7.4', w: 1.5 }, 'M9.6 7H13.6L14.4 12.6 12.8 11 11.6 13.4 10.4 11 8.8 12.6Z', 'M5.4 10.4C3.4 10 1.8 11.2 1.4 13.6 3.6 13.8 5 12.6 5.4 10.4Z'] },
  'weak-sword': { name: 'The broken sword', paths: ['M3.3 1H6.7V2.6H5.75V5H9.3V6.8H6.6V8.5L3.4 11.1V6.8H.7V5H4.25V2.6H3.3Z', 'M9.96 6.89L13.9 11.94 14.16 14.78 11.46 13.85 8.75 10.38Z'] },
  'armour-helm': { name: 'The helm', paths: ['M3 14.6V7.4C3 3.6 5 1.4 8 1.4S13 3.6 13 7.4V14.6H8.7V8H11.2V6.6H4.8V8H7.3V14.6Z'] },
  'armour-hauberk': { name: 'The mail shirt', paths: ['M5.5 1.6L8 3 10.5 1.6 14.9 4.6 13.4 7.4 11.6 6.6V12.6L10.4 14.8 9.2 12.6 8 14.8 6.8 12.6 5.6 14.8 4.4 12.6V6.6L2.6 7.4 1.1 4.6Z'] },
  'counter-briar': { name: 'The briar', paths: ['M3.31 13.14A10.2 10.2 0 0 1 13.14 3.31L13.2 4.81A8.7 8.7 0 0 0 4.81 13.2Z', 'M3.68 11.59L.91 8.92L4.44 9.27Z', 'M5.62 7.34L4.36 3.7L7.34 5.62Z', 'M9.27 4.44L9.81 .62L11.59 3.68Z', 'M5.37 9.88L8.38 10.18L6.49 8.02Z', 'M8.02 6.49L10.54 8.16L9.88 5.37Z'] },
  'counter-caltrop': { name: 'The caltrop', paths: ['M8.2 .5H8.6L9.34 6.9 15.45 10 15.35 10.4 9.42 9.92 9.6 15.45 9.2 15.55 6.7 10.24 .7 12.57 .5 12.23 5.94 7.14Z'] },
  'counter-urchin': { name: 'The urchin', paths: ['M1 12.2L3.6 9.6 4 6.4 5.9 8 6.6 4.4 8.6 6.8 10.2 3.4 11.2 6.8 13.8 5 13.4 8.6 15.4 9.4 13.8 11 14.4 13.4H3.2Z', 'M4.8 13.4h1.7v1.4H4.8Z', 'M10.6 13.4h1.7v1.4h-1.7Z'] },
  'counter-adder': { name: 'The adder', paths: [{ d: 'M2.4 14H9.6C12.4 14 13 11.6 11 10.6L6.4 8.6C4.2 7.6 4.8 4.6 7.6 4.6H10', w: 1.7 }, 'M9.6 3.1L13.4 3 15 4.4 13.4 6 9.6 6Z'] },
  'wound-gash': { name: 'The stitched gash', paths: ['M2.4 13.6Q5.9 5.9 13.6 2.4Q10.1 10.1 2.4 13.6Z', 'M3.34 9.26L7.72 13.64L6.8 14.56L2.42 10.18Z', 'M5.81 5.81L10.19 10.19L9.27 11.11L4.89 6.73Z', 'M8.28 2.36L12.66 6.74L11.74 7.66L7.36 3.28Z'] },
  'wound-hand': { name: 'The bandaged hand', paths: ['M3 6.4V2.6H5V1H8.2V2H10.2V5.6L12.8 3.6 14.4 5.2 10.4 9.2 3 7.2Z', 'M3 8.6L10.4 10.6V12.6L3 10.6Z', 'M3 12L10.4 14V15.2H3Z'] },
  'wound-bone': { name: 'The broken bone', paths: [disc(11.36, 2.87, 1.45), disc(13.13, 4.64, 1.45), 'M11.25 3.33L12.67 4.75L9.56 7.86L8.14 7.86L8.28 6.3Z', disc(3.3, 12.21, 1.45), disc(5.07, 13.98, 1.45), 'M3.76 12.1L5.17 13.52L8.14 10.55L8.28 9.27L6.87 8.99Z'] },
  'burden-weight': { name: 'The weight', paths: ['M4.6 7.2H11.4L14 14.6H2Z', 'M8 1.6a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8ZM8 3.2a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Z'] },
  'burden-shackle': { name: 'The shackle', paths: ['M5.6 6.2a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8ZM5.6 8.3a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6Z', { d: 'M8.7 7.1L10.5 5.3', w: 1.4 }, { d: 'M10.27 5.53A2.3 1.5 -45 1 0 13.53 2.27A2.3 1.5 -45 1 0 10.27 5.53Z', w: 1.25 }] },
  'windup-hourglass': { name: 'The hourglass', paths: ['M3 1.5H13V3H3ZM3 13H13V14.5H3Z', 'M4.2 4H11.8L8.9 8 11.8 12H4.2L7.1 8Z'] },
  'windup-bow': { name: 'The drawn bow', paths: [{ d: 'M7.8 1.6C13.6 4.4 13.6 11.6 7.8 14.4', w: 1.6 }, { d: 'M7.8 1.6L2.6 8 7.8 14.4', w: 1.25 }, { d: 'M2.6 8H12.6', w: 1.3 }, 'M15.4 8L12 5.9V10.1Z'] },
  'windup-maul': { name: 'The raised maul', paths: ['M2.01 14.14L3.19 15.06 10.59 5.46 9.41 4.54Z', 'M9.37 .63L14.43 4.53 12.23 7.37 7.17 3.47Z'] },
  'spoil-glass': { name: 'The broken hourglass', paths: ['M1.04 3.59L10.6 0.67L11.04 2.1L1.48 5.03Z', 'M2.92 5.63L10.19 3.41L8.56 7.67L7.37 7.2L6.68 8.35Z', 'M4.2 12H11.8L9.3 8.7 8.3 9.5 7.3 8.5Z', 'M3 13H13V14.5H3Z'] },
  'spoil-rope': { name: 'The snapped rope', paths: ['M1.22 13.22L5.52 8.92 6.76 8.18 6.26 9.24 7.36 8.64 6.76 9.74 7.82 9.24 7.08 10.48 2.78 14.78Z', 'M14.78 2.78L10.48 7.08 9.24 7.82 9.74 6.76 8.64 7.36 9.24 6.26 8.18 6.76 8.92 5.52 13.22 1.22Z'] },
  'trick-key': { name: 'The key', paths: ['M4.43 1.03a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8ZM4.43 2.83a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z', 'M7.08 6.02L12.6 11.54L11.54 12.6L6.02 7.08Z', 'M8.71 9.77L9.7 10.76L7.82 12.63L6.83 11.64Z', 'M10.41 11.47L11.54 12.6L9.1 15.04L7.97 13.91Z'] },
  'trick-mask': { name: 'The mummer’s mask', paths: ['M1.2 6.2C3 4.6 5.6 4.4 8 5.8 10.4 4.4 13 4.6 14.8 6.2 14.8 9.6 13.2 11.6 11 11.6 9.6 11.6 8.6 10.6 8 9.4 7.4 10.6 6.4 11.6 5 11.6 2.8 11.6 1.2 9.6 1.2 6.2ZM3.1 8C3.9 6.8 5.9 6.8 6.7 8 5.9 9.2 3.9 9.2 3.1 8ZM9.3 8C10.1 6.8 12.1 6.8 12.9 8 12.1 9.2 10.1 9.2 9.3 8Z'] },
  'companion-cowls': { name: 'Two in cowls', paths: ['M9.8 3C11.8 4.4 13 6 13 7.8 13 8.8 12.7 9.6 12.2 10.2 14 10.9 15 12.4 15 15H4.6C4.6 12.4 5.6 10.9 7.4 10.2 6.9 9.6 6.6 8.8 6.6 7.8 6.6 6 7.8 4.4 9.8 3ZM9.8 5.8C8.8 5.8 8.3 6.9 8.3 7.9 8.3 8.9 9 9.6 9.8 9.6S11.3 8.9 11.3 7.9C11.3 6.9 10.8 5.8 9.8 5.8Z', 'M4.8 1.6C5.9 2.4 6.9 3.2 7.5 4.2 6.2 5.2 5.5 6.4 5.5 7.8 5.5 8.5 5.6 9.1 5.9 9.7 4.5 10.5 3.6 11.9 3.5 13.8H1C1 11.4 1.8 10 3.2 9.2 2.7 8.6 2.4 7.8 2.4 6.9 2.4 5.2 3.2 3 4.8 1.6Z'] },
  'companion-pair': { name: 'Two under kettle hats', paths: ['M1.9 6.4V5.7L3.4 5C3.6 3.2 4.6 2.2 6 2.2S8.4 3.2 8.6 5L10.1 5.7V6.4Z', 'M3.6 7.3H8.4C8.3 9 7.4 10 6 10S3.7 9 3.6 7.3Z', 'M.9 15C1 12.4 2.3 10.9 4.4 10.6 5.4 11.2 6.6 11.2 7.6 10.6 9.7 10.9 11 12.4 11.1 15Z', 'M8.6 1.9C9 1.3 9.7 1 10.5 1 11.8 1 12.6 1.9 12.8 3.4L14.2 4V4.7H11.6C11.1 4.3 10.4 4.1 9.7 4 9.5 3.2 9.1 2.5 8.6 1.9Z', 'M11.6 5.6H12.7C12.6 7 12 7.9 10.9 8.1 11.4 7.5 11.6 6.6 11.6 5.6Z', 'M10 9.7C10.6 9.5 11.2 9.2 11.7 8.7 13.9 8.9 15.1 10.4 15.2 13H12.3C11.9 11.5 11.1 10.4 10 9.7Z'] },
  'companion-hound': { name: 'The hound', paths: ['M.7 4.6L1.9 4.3 4.2 7H9.6L10.9 4.6 11.2 1.7 12.7 3.2 13.9 3.5 15.6 4.8V6L13.4 6.7 12.8 9.4V14.9H11.3L11 11 6.9 10.4 6 12 6.5 14.9H4.9L4 12.3 3.2 10.4 2.7 8Z'] },
  // the attributes
  'might-ox': { name: 'The ox', paths: ['M.8 1.4C1.4 3.6 3 4.6 5.4 4.6H10.6C13 4.6 14.6 3.6 15.2 1.4 16 5 14.2 7.4 11.6 7.6L10.4 12.2 9.8 14.8H6.2L5.6 12.2 4.4 7.6C1.8 7.4 0 5 .8 1.4ZM5.6 7.6L7 8.8 6.6 9.8 5.8 9.2ZM10.4 7.6L9 8.8 9.4 9.8 10.2 9.2Z'] },
  'finesse-feather': { name: 'The feather', paths: ['M14.8 1.2C8.6 1 3.6 5 3.8 11.6L10.8 5.2 5.6 12C10.2 11.6 11.4 9.4 11.6 8.6L10.4 8.4C12.4 7.4 13.4 5.8 13.6 4.6H12.6C13.8 3.6 14.6 2.6 14.8 1.2Z', 'M3.9 11.2L1.2 13.9 2.2 14.9 5.2 11.9Z'] },
  'wits-fox': { name: 'The fox', paths: ['M1.4 1.2L5.6 4H10.4L14.6 1.2 14.8 7 11.6 11.2 8 15 4.4 11.2 1.2 7ZM3.6 7.2L6.6 9.6 6.9 8.2ZM12.4 7.2L9.4 9.6 9.1 8.2Z'] },
  'will-mountain': { name: 'The mountain', paths: ['M5.8 2L8.6 6.8 10.2 4.8 15.4 14.2H.6ZM5.8 4.6L4.4 7.4 5.4 8.4 6.4 7.2 7.6 7.8Z'] },
  'presence-crown': { name: 'The crown', paths: ['M1.2 4L4.8 7.4 8 2 11.2 7.4 14.8 4 13.4 11H2.6Z', 'M2.6 12.2H13.4V14.2H2.6Z'] },
  // the gear slots (the hand carries attack-axe, the off hand guard-shield, the body armour-hauberk)
  'slot-boot': { name: 'The boot', paths: ['M4.2 1.4H9.6V8.4L13.6 10.2C14.6 10.8 14.8 11.6 14.8 12.6H4.2Z', 'M4.2 13.6H14.8V15H4.2Z'] },
  'slot-pendant': { name: 'The pendant', paths: [{ d: 'M2.4 1C2.8 5 5 7.6 8 7.6S13.2 5 13.6 1', w: 1.4 }, 'M8 7.4L11.4 11.2 8 15.2 4.6 11.2Z'] },
  'slot-pack': { name: 'The pack and its bedroll', paths: ['M4.4 1.2H11.6C12.8 1.2 13.4 2 13.4 3S12.8 4.8 11.6 4.8H4.4C3.2 4.8 2.6 4 2.6 3S3.2 1.2 4.4 1.2Z', 'M3.4 5.8H12.6V9.2L8 11 3.4 9.2Z', 'M3.4 10.6L7.2 12.1V13H8.8V12.1L12.6 10.6V15H3.4Z'] },
  // what the kit draws for the table and the road, in the same family
  'u-pile': { name: 'Two cards', paths: ['M5.5 4.2H14V15H5.5Z', 'M2 1H11.2V2.8H3.8V12H2Z'] },
  'u-tick': { name: 'The tick', paths: ['M1.4 8.6L3.2 6.6 6.4 9.8 12.8 2.6 14.8 4.4 6.4 13.6Z'] },
  'u-hidden': { name: 'The closed eye', paths: ['M.8 6.2L2.2 5.2C5.4 9 10.6 9 13.8 5.2L15.2 6.2 13.6 7.9 15 9.9 13.7 10.8 12.2 8.9C11.2 9.6 10 10.1 8.8 10.2V12.6H7.2V10.2C6 10.1 4.8 9.6 3.8 8.9L2.3 10.8 1 9.9 2.4 7.9Z'] },
  'u-none': { name: 'The struck ring', paths: ['M8 1.4a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2ZM8 3.1a4.9 4.9 0 0 1 2.9 .95L4.05 10.9A4.9 4.9 0 0 1 8 3.1ZM8 12.9a4.9 4.9 0 0 1-2.9-.95L11.95 5.1A4.9 4.9 0 0 1 8 12.9Z'] },
  'u-law': { name: 'The writ and its seal', paths: ['M3 1.4H13V11.4H3ZM5 3.8V5H11V3.8ZM5 6.6V7.8H11V6.6Z', disc(8, 12.8, 2.2)] },
  'u-man': { name: 'A man under a kettle hat', paths: ['M5 4.2C5 2.2 6.2 1 8 1S11 2.2 11 4.2L13.4 5.4V6.3H2.6V5.4Z', 'M5.2 7.2H10.8V8.2A2.8 2.8 0 0 1 5.2 8.2Z', 'M2.2 15C2.2 12.6 3.6 11.2 5.4 11L8 13 10.6 11C12.4 11.2 13.8 12.6 13.8 15Z'] },
  'u-up': { name: 'Up', paths: ['M8 1.4L14 8H10V14.6H6V8H2Z'] },
  'u-down': { name: 'Down', paths: ['M8 14.6L14 8H10V1.4H6V8H2Z'] },
  'u-star': { name: 'The mullet', paths: ['M8 1L10 5.8 15.2 6.2 11.2 9.6 12.4 14.8 8 12 3.6 14.8 4.8 9.6 .8 6.2 6 5.8Z'] },
  'u-road': { name: 'The waymark', paths: ['M7.2 1H8.8V2.2H12.4L14.8 4.2 12.4 6.2H8.8V15.2H7.2V11.4H3.6L1.2 9.4 3.6 7.4H7.2Z'] },
  'u-rest': { name: 'The moon', paths: ['M9.6 1.2A7 7 0 1 0 14.9 10.6 5.8 5.8 0 0 1 9.6 1.2Z'] },
  'u-shop': { name: 'The scales', paths: ['M7.2 1.2H8.8V3H14V4.4H8.8V13.2H12V14.8H4V13.2H7.2V4.4H2V3H7.2Z', 'M3 5.2L5.6 9.4A2.8 2.4 0 0 1 .4 9.4Z', 'M13 5.2L15.6 9.4A2.8 2.4 0 0 1 10.4 9.4Z'] },
  'u-find': { name: 'The chest', paths: ['M1.6 6.4C1.6 3.6 3.4 2.4 5.4 2.4H10.6C12.6 2.4 14.4 3.6 14.4 6.4Z', 'M1.6 7.6H6.4V9.8H9.6V7.6H14.4V14H1.6Z'] },
  'u-doors': { name: 'Three doors', paths: ['M1 14.6V6.6A2 2 0 0 1 5 6.6V14.6Z', 'M6 14.6V4.4A2 2 0 0 1 10 4.4V14.6Z', 'M11 14.6V6.6A2 2 0 0 1 15 6.6V14.6Z'] },
  'u-venture': { name: 'The door in the arch', paths: ['M1.6 14.8V7.4A6.4 6.4 0 0 1 14.4 7.4V14.8H12V7.6A4 4 0 0 0 4 7.6V14.8Z', 'M5.4 14.8V8A2.6 2.6 0 0 1 10.6 8V14.8ZM8.4 10.4V11.8H9.6V10.4Z'] },
  'u-holding': { name: 'The tower', paths: ['M4 1.4H5.8V3H7.1V1.4H8.9V3H10.2V1.4H12V5.4H4Z', 'M4.8 6.4H11.2L12.4 14.8H9.4V11.6A1.4 1.4 0 0 0 6.6 11.6V14.8H3.6Z'] },
  'u-trait': { name: 'The badge', paths: ['M8 1L14.2 4.5V11.5L8 15 1.8 11.5V4.5ZM7.2 4.8V7.2H4.8V8.8H7.2V11.2H8.8V8.8H11.2V7.2H8.8V4.8Z'] },
  'u-rumor': { name: 'The horn', paths: ['M9.2 1.2L15.2 4C14.8 10.4 10.2 14.8 3 14.8L1 12.8 1.8 11.4C2.8 11.5 3.6 11.4 4.4 11.2L5.6 13C6.3 12.9 6.9 12.7 7.5 12.4L6.1 10.4C8.2 9 9.4 6.4 9.2 1.2Z'] },
  'u-salve': { name: 'The jar', paths: ['M3.4 1.4H12.6L11.5 4.2H4.5Z', 'M4.9 5.1H11.1V6.4H4.9Z', 'M4.6 7.3H11.4C13.3 8.5 14.2 9.8 14.2 11.3 14.2 13.6 12.6 15 10.5 15H5.5C3.4 15 1.8 13.6 1.8 11.3 1.8 9.8 2.7 8.5 4.6 7.3Z'] },
  'u-upgrade': { name: 'A card, better', paths: ['M3.5 1.5H12.5V14.5H3.5ZM8 3.8L11 7.4H9V12H7V7.4H5Z'] },
  'u-remove': { name: 'A card, struck', paths: ['M3.5 1.5H12.5V14.5H3.5ZM6.02 4.89L4.89 6.02 6.87 8 4.89 9.98 6.02 11.11 8 9.13 9.98 11.11 11.11 9.98 9.13 8 11.11 6.02 9.98 4.89 8 6.87Z'] },
  'u-held': { name: 'A card, locked', paths: ['M3.5 1.5H12.5V14.5H3.5ZM6 7V5.8A2 2 0 0 1 10 5.8V7H11V11.8H5V7ZM7.2 7H8.8V5.9A.8 .8 0 0 0 7.2 5.9Z'] },
  'u-mend': { name: 'The weight, dealt with', paths: ['M4.6 7.2H11.4L14 14.6H2ZM5.6 11L7.5 13.4 11 9.4 10 8.5 7.5 11.4 6.5 10.1Z', 'M8 1.6a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8ZM8 3.2a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Z'] },
  'u-leave': { name: 'Footprints', paths: ['M4.4 1.6C6.4 1.4 7.2 3.4 6.8 5.4L6.4 7.4H3.2C2.4 4.6 2.6 1.8 4.4 1.6Z', 'M3.4 8.6H6.4C6.6 10.2 6.2 11 5 11S3.4 10 3.4 8.6Z', 'M11.6 5C13.4 5.2 13.6 8 12.8 10.8H9.6L9.2 8.8C8.8 6.8 9.6 4.8 11.6 5Z', 'M9.6 12H12.6C12.6 13.4 12.2 14.4 11 14.4S9.4 13.6 9.6 12Z'] },
  'u-sight': { name: 'The open eye', paths: ['M1 8C3.4 4.2 5.9 2.9 8 2.9S12.6 4.2 15 8C12.6 11.8 10.1 13.1 8 13.1S3.4 11.8 1 8ZM8 5.1a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8Z', disc(8, 8, 1.6)] },
  'u-sack': { name: 'The sack', paths: ['M5 1.2L8 2.2 11 1.2 10 4H6Z', 'M5.6 5H10.4C13 7 14.4 9.4 14 12 13.6 14.2 11.8 14.8 8 14.8S2.4 14.2 2 12C1.6 9.4 3 7 5.6 5Z'] },
  'u-scroll': { name: 'The scroll', paths: ['M4 1.2H14.4V4H12.6V12H5.4V4H4C2.6 4 1.6 3.6 1.6 2.6S2.6 1.2 4 1.2ZM7 5V6.2H11V5ZM7 7.6V8.8H11V7.6Z', 'M1.8 13H12.6C12.6 11.8 14.4 11.8 14.4 13.2S13.4 15 12.2 15H3.4C2.4 15 1.8 14.2 1.8 13Z'] },
  'e-bow': { name: 'The bow and its arrow', paths: [{ d: 'M4.8 1C11.6 3.8 11.6 12.2 4.8 15', w: 2.2 }, { d: 'M4.4 1.4V14.6', w: .9 }, 'M.4 7.1H10.6V4.9L15.8 8 10.6 11.1V8.9H.4Z'] },
  'u-pennon': { name: 'The hanging banner', paths: ['M2.2 .8H4V15.2H2.2Z', 'M5 1.6H14V12.6L9.5 9 5 12.6Z'] },
  'u-lis': { name: 'The fleur-de-lis', paths: ['M8 .6C9.9 2.7 10.7 4.6 10.4 6.4 10.1 7.8 9.4 8.8 9 9.8H7C6.6 8.8 5.9 7.8 5.6 6.4 5.3 4.6 6.1 2.7 8 .6Z', 'M5.9 9.8C5.8 7.2 4.8 5.2 3 5.2 1.6 5.2 .8 6.3 .8 7.5 .8 8.8 1.8 9.6 2.9 9.4 2.9 8.7 3.2 8.3 3.6 8.3 4.2 8.3 4.5 9 4.6 9.8Z', 'M10.1 9.8C10.2 7.2 11.2 5.2 13 5.2 14.4 5.2 15.2 6.3 15.2 7.5 15.2 8.8 14.2 9.6 13.1 9.4 13.1 8.7 12.8 8.3 12.4 8.3 11.8 8.3 11.5 9 11.4 9.8Z', 'M3.8 10.6H12.2V12.2H3.8Z', 'M7 13H9L10.2 15 8 16 5.8 15Z'] },
  'u-lantern': { name: 'The lantern', paths: ['M6.4 .8H9.6V2.4H6.4Z', 'M4 3.2H12L13 5.4H3Z', 'M3.8 6.4H12.2V12H3.8ZM8 7.2C7.2 8.4 6.4 9 6.4 9.9A1.6 1.6 0 0 0 9.6 9.9C9.6 9 8.8 8.4 8 7.2Z', 'M3 13H13V15H3Z'] },
  // kept from the kit, redrawn to the family
  'banner': { name: 'The banner', paths: ['M3 1.4H4.5V15H3Z', 'M4.5 2.4H14.6L11.8 5.6 14.6 8.8H4.5Z'] },
  'card': { name: 'The card', paths: ['M4 1.5H12V14.5H4ZM8 5L10.2 8 8 11 5.8 8Z'] },
};
for (const id of Object.keys(SYMBOLS)) { SYMBOLS[id].id = id; SYMBOLS[id].viewBox = VIEW; }

// a symbol as an SVG element: it takes its colour from the text around it (currentColor) and its size from `size` (pixels) or from the font (1em)
function svg(id, size, cls) { const s = SYMBOLS[id]; if (!s) return '';
  const body = s.paths.map(p => typeof p === 'string' ? `<path fill-rule="evenodd" d="${p}"/>` : `<path fill="none" stroke="currentColor" stroke-width="${p.w}" stroke-linejoin="miter" stroke-miterlimit="6" stroke-linecap="butt" d="${p.d}"/>`).join('');
  return `<svg class="sy sy-${id}${cls ? ' ' + cls : ''}" viewBox="${VIEW}"${size ? ` width="${size}" height="${size}"` : ''} fill="currentColor" aria-hidden="true">${body}</svg>`; }

// ---------------------------------------------------------------------------------------------------- the rules of the family, as data
const RULES = [
  ['Grid', 'One square view box of 16 by 16 units. At 16 pixels one unit is one pixel, so every edge that matters lies on a whole or a half unit.'],
  ['Field', 'The drawing keeps inside 1 to 15, a margin of 1 unit. It is centred by eye, by its mass, not by its box.'],
  ['Solid first', 'A symbol is a filled silhouette. What is inside it is cut out as a gap. No outline drawings: an outline thins to nothing at 14 pixels.'],
  ['Line', 'Where the thing itself is a line (a cord, a stalk, a tail) it is 1.25 to 1.7 units wide, never thinner.'],
  ['Gap', 'A cut, or the space between two parts, is 1 unit or more. No part is smaller than 1.5 units across.'],
  ['Corners', 'Cut, not rounded: mitred joins and straight ends. A curve is drawn only where the thing is round (a coin, a drop, a ring, a skull).'],
  ['Detail', 'One idea. At most three parts and one kind of cut. A symbol that needs 32 pixels to be understood is redrawn.'],
  ['Colour', 'One colour, given from outside: every path takes currentColor. No gradient, no text, no bitmap, no second tone.'],
  ['Sizes', '16 pixels in a line of text (0.95 em of 17-pixel Spectral), 20 to 24 on a marker plate or a forecast chip, 32 to 48 beside a school’s name. The same path at every size.'],
];

// ---------------------------------------------------------------------------------------------------- the colours
// A small palette, each colour with one meaning that is learned once. Two mechanics may share a colour because their symbols differ;
// no colour carries a meaning alone. `from` says what the game's kit.css has today and what is changed.
const PALETTE = {
  blood: { hex: '#dc6a5e', name: 'Blood', means: 'The body and what harms it', from: 'kit.css today: #d77b72 on the heart, --badd #c5544c on Bleed and Wound, --k-attack #c8746a on Attack and Counter. One red in place of three: --badd stands at 3.5 to 1 on the panel, too dark at text size; this red stands at 4.6 to 1.' },
  steel: { hex: '#8aa3c6', name: 'Steel', means: 'What stands between you and the attack', from: 'kit.css --k-guard, unchanged.' },
  violet: { hex: '#b384e0', name: 'Violet', means: 'What is laid on a fighter and stays', from: 'kit.css --hex, which exists but is not used on the symbols (they take --k-curse #a08ac6). Weakened moves here from its own dull ochre #b9aa7e: it is a curse’s work, and Wits raises it as Wits raises Hex.' },
  gold: { hex: '#e3bd62', name: 'Gold', means: 'What you spend', from: 'kit.css: #e3bd62 on coin, --acc2 #e6c887 on Effort. One gold for both.' },
  ember: { hex: '#e59a55', name: 'Ember', means: 'What burns in a fighter', from: 'kit.css, the colour of Nerve today, unchanged.' },
  bone: { hex: '#d9d3c2', name: 'Bone', means: 'Death, and the fear of it', from: 'kit.css #c9c3b4 on Fear and the skull, a little lighter here so that it does not sink beside the text colour #d6d2c9.' },
  ash: { hex: '#a3a8b0', name: 'Ash', means: 'Dead weight and waiting', from: 'kit.css --k-burden #9a9da4, a little lighter. Wind-up, Spoil, and Stalled have no colour today; they take this one.' },
  sage: { hex: '#7daa8a', name: 'Sage', means: 'Those who stand with you', from: 'kit.css --k-companion, unchanged. Used on the Companion mark only: it is the one colour near the green of a number that got better.' },
  bronze: { hex: '#b39d6e', name: 'Bronze', means: 'A Trick, as a kind of card', from: 'kit.css --k-trick, unchanged. A kind colour only, on the corner mark of a Trick card.' },
};
// A number that changes something of the player's stands with its sign and is green when the change is better for the player and red when
// it is worse, whatever the sign ("the enemy's attacks +4" is red). A plain amount ("Deal 9") keeps the colour of the text and is bold.
const NUMBERS = { good: '#a6dca8', bad: '#f0a6a6', plain: '#efe2c6', from: 'kit.css --good and --bad, unchanged, and kept for numbers only: no symbol takes them.' };

// ---------------------------------------------------------------------------------------------------- the schools
// key: the school's id in DATA.schools. colour: as run-view.css has it today (.sc-<key>). today: the mark the game draws now (run-view.js).
// candidates: three ideas; pick: the recommended one.
const SCHOOLS = [
  { key: 'oath', colour: '#e6c887', today: 's-oath', candidates: ['s-oath-sword', 's-oath-hand', 's-oath-ring'], pick: 's-oath-sword', keyword: 'Oath',
    why: 'The school is named for it, and upright with a full cross-guard it is the honest opposite of the Knife in the Dark’s slanted dagger.' },
  { key: 'counter', colour: '#9db4d6', today: 's-counter', candidates: ['s-wall-battlement', 's-wall-shields', 's-wall-portcullis'], pick: 's-wall-battlement', keyword: 'Unmarked',
    why: 'Three merlons and a slit: the clearest silhouette of the whole set at 16 pixels, and nothing else in the set is a block.' },
  { key: 'quick', colour: '#e58378', today: 's-quick', candidates: ['s-quick-cuts', 's-quick-daggers', 's-quick-sickle'], pick: 's-quick-cuts', keyword: 'Follow-up',
    why: 'Three cuts side by side say “many, fast”; it keeps the idea of today’s mark, as solid strokes that hold at 16 pixels.' },
  { key: 'foul', colour: '#b89ad8', today: 's-foul', candidates: ['s-foul-dagger', 's-foul-cowl', 's-foul-rat'], pick: 's-foul-dagger', keyword: 'Foul',
    why: 'A rondel dagger held low and slanted. The name of the school, and the pair to the Sworn Sword.' },
  { key: 'faith', colour: '#e9e3d2', today: 's-faith', candidates: ['s-faith-beads', 's-faith-scourge', 's-faith-shell'], pick: 's-faith-beads', keyword: 'Litany',
    why: 'Each bead is a prayer said: the school counts its Litany cards the same way. A bare cross, today’s mark, is also the oath sword at 16 pixels.' },
  { key: 'blood', colour: '#dc6a5e', today: 's-blood', candidates: ['s-blood-bowl', 's-blood-tally', 's-blood-ledger'], pick: 's-blood-bowl', keyword: 'Blood',
    why: 'Blood let into a bowl is blood given on purpose, which is what the school does. Today’s mark is a drop, and the drop is Bleed.' },
  { key: 'common', colour: '#c9a467', today: 's-any', candidates: ['s-common-horseshoe', 's-common-spear', 's-common-nail'], pick: 's-common-horseshoe', keyword: null,
    why: 'What every road and every company has. An arch is like nothing else in the set. Common cards can also stay without a mark.' },
  // the seven schools that came into the game later: one idea each, no older mark to compare with
  { key: 'heavy', colour: '#b39d6e', today: 's-any', candidates: ['s-heavy-maul'], pick: 's-heavy-maul', keyword: 'Heavy', why: 'The heaviest thing a man can swing, standing on its shaft. The axe is taken: it is the hand slot.' },
  { key: 'curse', colour: '#b384e0', today: 's-any', candidates: ['s-curse-knot'], pick: 's-curse-knot', keyword: null, why: 'Four loops tied shut: a wish tied into a cord. The eye itself is Hex.' },
  { key: 'bleed', colour: '#dc6a5e', today: 's-any', candidates: ['s-bleed-barb'], pick: 's-bleed-barb', keyword: null, why: 'A barbed head and what it draws. The drop alone is Bleed.' },
  { key: 'fear', colour: '#d9d3c2', today: 's-any', candidates: ['fear-gibbet'], pick: 'fear-gibbet', keyword: null, why: 'Drawn as a candidate for Fear, and better as the school: what is hung up at a crossroads for others to see.' },
  { key: 'company', colour: '#7daa8a', today: 's-any', candidates: ['s-company-banner'], pick: 's-company-banner', keyword: 'Order', why: 'What a company stands around. It hangs from a crossbar, where the flag of the breaking point flies from its pole. The two men are the Companion card.' },
  { key: 'nerve', colour: '#e59a55', today: 's-any', candidates: ['s-nerve-anvil'], pick: 's-nerve-anvil', keyword: 'Steel', why: 'It is struck and does not move. The flame is Nerve itself.' },
  { key: 'tempo', colour: '#8aa3c6', today: 's-any', candidates: ['s-tempo-book'], pick: 's-tempo-book', keyword: 'Read', why: 'The school is The Reader. No other symbol is a book since the Litany took the beads.' },
  // the first school of design/cards/next
  { key: 'loft', colour: '#7fcfc6', today: 's-any', candidates: ['s-loft-dividers'], pick: 's-loft-dividers', keyword: 'Stance', why: 'A fencing master’s dividers: the school measures where you stand, and the two legs are a stance. Nothing else in the set is an instrument.' },
];
// what the game draws for the schools today (copied from play/game/ui/run-view.js: 24-unit line drawings, stroke 1.5 to 1.7, round ends)
const TODAY_SCHOOL = {
  's-oath': '<path d="M12 2.5l1.6 2.2v10.2h-3.2V4.7zM7.5 15h9M12 15v4.2"/><circle cx="12" cy="20.4" r="1.2"/>',
  's-counter': '<path d="M4 20.5V8.5h3.2V6h3.2v2.5h3.2V6h3.2v2.5H20v12zM4 12.5h16M4 16.5h16M9.5 12.5v4M14.5 8.5v4M14.5 16.5v4"/>',
  's-quick': '<path d="M4.5 14 12 3.5M8.5 18.5 17 6M13 20.5l6.5-9.5"/>',
  's-foul': '<path d="M12 21.5 9.8 12h4.4zM8 12h8M12 12V6.2"/><circle cx="12" cy="4.7" r="1.4"/>',
  's-faith': '<path d="M12 3.5v17M7.5 8.5h9M8 20.5h8"/>',
  's-blood': '<path d="M12 3.5c2.4 4 5 6.5 5 9.3a5 5 0 01-10 0c0-2.8 2.6-5.3 5-9.3zM9.5 12.5h5M9.5 15h3.5"/>',
  's-any': '<path d="M12 3.5l7 4v9l-7 4-7-4v-9z"/><circle cx="12" cy="12" r="2.6"/>',
};

// ---------------------------------------------------------------------------------------------------- the mechanics that earn a symbol
// The cut: a keyword earns a symbol if (1) it is a counted value that stands on a fighter, in your purse, or in the forecast of a round
// (a marker plate or a chip), or (2) it is a kind of card (the mark in a card's corner), or (3) it is a thing that happens on 40 cards or more.
// word: the glossary key. count: cards whose words carry it [yours, trophies, enemies', burdens]. kit: the symbol the kit draws today (ICONS).
// verdict: what becomes of the kit's symbol. also: other words that take the same symbol.
const MECHANICS = [
  { id: 'attack', word: 'attack', name: 'Attack, damage', count: [96, 65, 163, 3], kit: 'fight', colour: 'blood', candidates: ['attack-swords', 'attack-axe'], pick: 'attack-swords', verdict: 'Keep the idea, redrawn solid',
    why: 'Crossed swords are the fight in every armorial; solid blades hold at 16 pixels where today’s lines close up.' },
  { id: 'guard', word: 'guard', name: 'Guard', count: [83, 53, 105, 1], kit: 'guard', colour: 'steel', candidates: ['guard-shield', 'guard-bordure'], pick: 'guard-shield', verdict: 'Keep the idea, redrawn solid', also: ['Guard card'],
    why: 'A plain heater shield, filled. The bordure is kept for a card’s corner if the kind and the value should differ.' },
  { id: 'health', word: 'health', name: 'Health', count: [31, 26, 42, 5], kit: 'body', colour: 'blood', candidates: ['health-heart', 'health-candle'], pick: 'health-heart', verdict: 'Keep the idea, redrawn solid', also: ['Heal'],
    why: 'The heraldic heart, with a point and no shine. A candle burning down is the other idea, but a flame is Nerve.' },
  { id: 'maxhealth', word: 'health', name: 'Maximum Health', count: null, kit: 'max', colour: 'blood', candidates: ['health-whole'], pick: 'health-whole', verdict: 'Replace',
    why: 'Today a heart with a plus, a modern sign. The heart inside its own rule: the measure, not what is in it.' },
  { id: 'effort', word: 'effort', name: 'Effort', count: [13, 10, 6, 6], kit: 'effort', colour: 'gold', candidates: ['effort-lozenge', 'effort-void'], pick: 'effort-lozenge', verdict: 'Keep',
    why: 'The gold lozenge is already the game’s Effort. The voided one is its spent state, not another idea.' },
  { id: 'nerve', word: 'nerve', name: 'Nerve', count: [2, 0, 3, 0], kit: 'nerve', colour: 'ember', candidates: ['nerve-flame', 'nerve-brand'], pick: 'nerve-flame', verdict: 'Keep the idea, redrawn solid',
    why: 'A flame with a cut heart. The firebrand reads as a torch, and a torch is the light you carry in the mine.' },
  { id: 'coin', word: 'coin', name: 'Coin', count: [3, 8, 16, 1], kit: 'coin', colour: 'gold', candidates: ['coin-penny', 'coin-purse', 'coin-rim'], pick: 'coin-penny', verdict: 'Replace',
    why: 'A long-cross penny, as they were struck and cut into halves and farthings. Today’s ring in a ring is the kept third candidate.' },
  { id: 'hex', word: 'hex', name: 'Hex', count: [9, 10, 7, 0], kit: 'hex', colour: 'violet', candidates: ['hex-eye', 'hex-foil'], pick: 'hex-eye', verdict: 'Keep the idea, redrawn solid', also: ['Curse'],
    why: 'The evil eye with a slit pupil: solid, so it does not read as “look” or “show”. Also the corner mark of a Curse card, as today.' },
  { id: 'bleed', word: 'bleed', name: 'Bleed', count: [3, 3, 2, 0], kit: 'bleed', colour: 'blood', candidates: ['bleed-drop', 'bleed-drops'], pick: 'bleed-drop', verdict: 'Keep the idea, redrawn solid',
    why: 'One drop, the boldest shape. It is free for Bleed alone once the Red Ledger no longer uses a drop.' },
  { id: 'fear', word: 'fear', name: 'Fear', count: [4, 6, 1, 0], kit: 'fear', colour: 'bone', candidates: ['fear-crow', 'fear-gibbet', 'skull'], pick: 'fear-crow', verdict: 'Replace',
    why: 'The raven that waits for the field to be over. Today Fear and death share one skull; the skull stays for death and Doom.' },
  { id: 'weakened', word: 'weakened', name: 'Weakened', count: [3, 2, 3, 0], kit: 'weak', colour: 'violet', candidates: ['weak-sword', 'weak-stalk'], pick: 'weak-sword', verdict: 'Replace',
    why: 'A hilt with a stump, and the point fallen beside it: a fighter whose blow has lost its strength. Two parts, the gap between them wide enough to stay open at 14 pixels. The earlier choice was the wilted flower.' },
  { id: 'armour', word: 'armour', name: 'Armour', count: [5, 6, 0, 0], kit: 'armour', colour: 'steel', candidates: ['armour-helm', 'armour-hauberk'], pick: 'armour-helm', verdict: 'Replace',
    why: 'A barbute with its T-shaped opening. Today’s shirt reads as a shirt of our time at any size.' },
  { id: 'counter', word: 'counter', name: 'Counter', count: [1, 0, 4, 0], kit: 'counter', colour: 'blood', candidates: ['counter-caltrop', 'counter-urchin', 'counter-briar', 'counter-adder'], pick: 'counter-caltrop', verdict: 'Replace',
    why: 'Four iron points, and one of them always up: whoever comes on is hurt. The earlier choice was the urchin, too friendly for this game. Today’s two opposed arrows are a modern sign for “exchange”.' },
  { id: 'wound', word: 'wound', name: 'Wound', count: [18, 1, 3, 1], kit: 'wound', colour: 'blood', candidates: ['wound-hand', 'wound-gash', 'wound-bone'], pick: 'wound-hand', verdict: 'Replace',
    why: 'A hand and the bandage round its wrist, as the card’s own picture shows it: an upright block with slanted gaps, like nothing else in the set. The stitched gash stood too close to the crossed swords.' },
  { id: 'burden', word: 'burden', name: 'Burden', count: [1, 0, 5, 1], kit: 'burden', colour: 'ash', candidates: ['burden-weight', 'burden-shackle'], pick: 'burden-weight', verdict: 'Keep the idea, redrawn solid', also: ['Dread', 'Doubt', 'Guilt', 'Debt', 'Weariness', 'Broken Oath'],
    why: 'A market weight with its ring. Every named Burden takes it. The kit draws Might with the same path today: Might needs its own.' },
  { id: 'windup', word: 'wind-up', name: 'Wind-up', count: [1, 0, 50, 0], kit: 'hourglass', colour: 'ash', candidates: ['windup-hourglass', 'windup-maul', 'windup-bow'], pick: 'windup-hourglass', verdict: 'Keep the idea, redrawn solid', also: ['Stalled'],
    why: 'Time running to the next round. A drawn bow would promise a Ranged attack, a raised maul an attack of one kind only.' },
  { id: 'spoil', word: 'spoil', name: 'Spoil', count: [0, 0, 50, 0], kit: 'none', colour: 'ash', candidates: ['spoil-glass', 'spoil-rope'], pick: 'spoil-glass', verdict: 'Replace',
    why: 'The Wind-up’s hourglass, broken at the waist: the two always stand together. Today’s struck-out circle is a road sign.' },
  { id: 'litany', word: 'litany', name: 'Litany', count: [17, 9, 1, 1], kit: 'litany', colour: 'bone', candidates: ['s-faith-beads'], pick: 's-faith-beads', verdict: 'Replace',
    why: 'The Penitent’s beads. Today an open book, which is also what a ledger and a law look like.' },
  { id: 'trick', word: 'trick', name: 'Trick', count: null, kind: 186, kit: 'trick', colour: 'bronze', candidates: ['trick-key', 'trick-mask'], pick: 'trick-key', verdict: 'Replace',
    why: 'A key: the way round, not through. Today’s lozenge in a lozenge is Effort drawn twice.' },
  { id: 'companion', word: 'companion', name: 'Companion', count: null, kind: 10, kit: 'companion', colour: 'sage', candidates: ['companion-pair', 'companion-cowls', 'companion-hound'], pick: 'companion-pair', verdict: 'Replace',
    why: 'Two men under kettle hats, one behind the other: the figure of the band, doubled. The two in cowls that stood here first ran together into lumps at the size of text.' },
  { id: 'card', word: 'draw pile', name: 'Card', count: [27, 17, 15, 13], kit: 'card', colour: 'ash', candidates: ['card'], pick: 'card', verdict: 'Keep the idea, redrawn solid', also: ['Draw', 'Discard', 'Crowded'],
    why: 'For a count of cards on a plate or a chip (“1 card fewer”). In a sentence, “Draw 2 cards” stays words.' },
  { id: 'breaks', word: 'breaks', name: 'Breaking point', count: null, kit: 'flag', colour: 'bone', candidates: ['banner'], pick: 'banner', verdict: 'Keep the idea, redrawn solid',
    why: 'The banner that comes down when the enemy gives up. Fear raises it, so it stands by the raven.' },
  { id: 'doom', word: 'slain', name: 'Death, Doom', count: null, kit: 'skull', colour: 'bone', candidates: ['skull'], pick: 'skull', verdict: 'Keep the idea, redrawn solid',
    why: 'The death’s head, for what kills: slain, Doom, a deadly round. No longer for Fear.' },
];
// a school's own keyword takes the school's mark, in the school's colour: Oath, Unmarked, Follow-up, Foul, Litany, Blood.

// ---------------------------------------------------------------------------------------------------- what stays words only
const WORDS_ONLY = [
  { words: 'Once in a fight (59 cards), Held (20), Ranged (10), Used up, Begins in hand, Bound, Heavy, Signature, Stays', why: 'Properties of the whole card. They stand on the trait line in capitals or as the first sentence, and nine more marks there would be a row nobody reads.' },
  { words: 'Reads you (44), Unplayed (7), Open (5), Raw (3), Thrown (2), Goad, Order, Known, Read, Steel', why: 'Conditions: “if” and “when”. A symbol can name a thing; it cannot say “if”.' },
  { words: 'Crowded (14), Winded (6)', why: 'A state for one round that is nothing but a value: shown as the card mark with −1 and the lozenge with −1.' },
  { words: 'Draw (72), Discard (41), Heal (49), Set aside (13)', why: 'Verbs. Where a count of them stands on a plate, the card or the heart stands with it.' },
  { words: 'Dread (16), Guilt (5), Doubt (2), Debt, Weariness, Broken Oath', why: 'Named Burdens. They take the Burden’s weight and keep their own name.' },
  { words: 'Bodiless, Fearless, Mindless, Dead, Serves, Band', why: 'What an enemy is. One line under its name, read once a fight.' },
  { words: 'Trophy, Ransom, Yield, Level, Wake, Test, Upgrade, Rarity, Follower', why: 'Words of the journey. They stand in headings and on buttons, where there is room for a word.' },
];

// ---------------------------------------------------------------------------------------------------- the rest of the family
// The attributes and the gear slots, which stand on the character sheet, and what the kit draws for the table and the road.
// [the kit's name, the drawing, what it stands for]
const ATTRIBUTES = [['might', 'might-ox', 'Might'], ['finesse', 'finesse-feather', 'Finesse'], ['wits', 'wits-fox', 'Wits'], ['will', 'will-mountain', 'Will'], ['presence', 'presence-crown', 'Presence']];
const SLOTS = [['hand', 'attack-axe', 'Hand'], ['guard', 'guard-shield', 'Off hand'], ['mail', 'armour-hauberk', 'Body'], ['feet', 'slot-boot', 'Feet'], ['charm', 'slot-pendant', 'Charm'], ['pack', 'slot-pack', 'Pack']];
const UTILITY = [['pile', 'u-pile', 'A pile of cards'], ['tick', 'u-tick', 'Done'], ['hidden', 'u-hidden', 'Not seen'], ['none', 'u-none', 'Nothing, or not allowed'], ['law', 'u-law', 'A law'], ['man', 'u-man', 'One of a band'], ['hound', 'companion-hound', 'A hound that follows you'], ['up', 'u-up', 'More'], ['down', 'u-down', 'Less'],
  ['name', 'u-star', 'Trophy, signature'], ['road', 'u-road', 'The road'], ['rest', 'u-rest', 'Rest'], ['shop', 'u-shop', 'A service'], ['find', 'u-find', 'A find'], ['doors', 'u-doors', 'Three doors'], ['venture', 'u-venture', 'A venture'], ['holding', 'u-holding', 'A holding'], ['trait', 'u-trait', 'A trait'], ['rumor', 'u-rumor', 'A rumour'], ['salve', 'u-salve', 'A salve'],
  ['upgrade', 'u-upgrade', 'Upgrade a card'], ['remove', 'u-remove', 'Remove a card'], ['held', 'u-held', 'A card held'], ['mend', 'u-mend', 'A Burden taken off'], ['sight', 'u-sight', 'Seen ahead'], ['leave', 'u-leave', 'Leaves you'], ['e-carry', 'u-sack', 'An errand: carry'], ['e-word', 'u-scroll', 'An errand: a word'], ['e-hunt', 'e-bow', 'An errand: hunt'], ['e-find', 'u-lantern', 'An errand: find'],
  ['promise', 'u-pennon', 'A promise'], ['favour', 'u-lis', 'Favour with a realm']];

const api = { VIEW, ATTRIBUTES, SLOTS, UTILITY, SYMBOLS, svg, RULES, PALETTE, NUMBERS, SCHOOLS, TODAY_SCHOOL, MECHANICS, WORDS_ONLY };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Symbols = api;
})(typeof self !== 'undefined' ? self : this);
