// Gravitas — the interface kit: the card, symbols, hover explanations, values and bars. Every function returns HTML as a string
// unless it says otherwise. Nothing here knows about any one screen. Load fight.js first, so that cards can be read from it, and teach
// the kit the words of the game once: Kit.learn(DATA.glossary).
(function (root) {
'use strict';
const doc = root.document, X = () => root.Fight;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CFG = { art: () => null, state: () => null, tone: 2 };
// art(kind, id, tier): where a placeholder picture is; state(): the game as it stands; tone: the level at which painted
// pictures are toned (2; 0 shows them as painted)
function config(o) { Object.assign(CFG, o); return api; }

// ---------------------------------------------------------------------------------------------------------------- symbols
// One family. Each is a solid shape on a field of 16 by 16, with what is inside it cut out as a gap, in one colour that comes from outside
// (currentColor). F sets such a drawing into the kit's view box of 24, so that a page may still add a drawing of its own to Kit.icons.
const F = (...p) => `<g transform="scale(1.5)" fill="currentColor" fill-rule="evenodd" stroke="none">${p.map(d => typeof d === 'string' ? `<path d="${d}"/>` : `<path d="${d[0]}" fill="none" stroke="currentColor" stroke-width="${d[1]}" stroke-linecap="butt" stroke-linejoin="miter"/>`).join('')}</g>`;
// >>> drawn in drafts/symbols/symbols.js, written here by drafts/symbols/to-kit.js
const ICONS = {
  // what you have
  body: F('M8 14.9L2.4 8.7C.7 6.7 1.3 2.7 4.5 2.4 6 2.3 7.4 3.2 8 4.6 8.6 3.2 10 2.3 11.5 2.4 14.7 2.7 15.3 6.7 13.6 8.7Z'),
  max: F('M8 14.9L2.4 8.7C.7 6.7 1.3 2.7 4.5 2.4 6 2.3 7.4 3.2 8 4.6 8.6 3.2 10 2.3 11.5 2.4 14.7 2.7 15.3 6.7 13.6 8.7ZM8 13.09L3.74 8.38C2.45 6.86 2.91 3.82 5.34 3.59 6.48 3.52 7.54 4.2 8 5.26 8.46 4.2 9.52 3.52 10.66 3.59 13.09 3.82 13.55 6.86 12.26 8.38Z', 'M8 11.38L5.09 8.16C4.2 7.12 4.52 5.04 6.18 4.88 6.96 4.83 7.69 5.3 8 6.03 8.31 5.3 9.04 4.83 9.82 4.88 11.48 5.04 11.8 7.12 10.91 8.16Z'),
  guard: F('M2.5 2H13.5V8C13.5 11.4 11.2 13.7 8 15.2 4.8 13.7 2.5 11.4 2.5 8Z'),
  effort: F('M8 1.2L14.8 8 8 14.8 1.2 8Z'),
  spent: F('M8 1.2L14.8 8 8 14.8 1.2 8ZM8 3.7L3.7 8 8 12.3 12.3 8Z'),
  nerve: F('M8.4 1C9 4 12.9 6.2 12.9 10.2A4.9 4.9 0 0 1 3.1 10.2C3.1 8.2 4.1 6.8 5.2 5.8 5.4 7.2 5.9 8 6.7 8.4 6.4 5.6 7 3 8.4 1ZM8 14C6.7 14 6 13 6.2 12 6.4 11 7.4 10.4 8.1 9 8.9 10.4 9.8 11.1 9.8 12.2 9.8 13.2 9.1 14 8 14Z'),
  coin: F('M8 1.4a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2ZM7.45 3h1.1v4.45H13v1.1H8.55V13h-1.1V8.55H3v-1.1h4.45ZM4.45 5.3a0.85 0.85 0 1 0 1.7 0a0.85 0.85 0 1 0 -1.7 0ZM9.85 5.3a0.85 0.85 0 1 0 1.7 0a0.85 0.85 0 1 0 -1.7 0ZM4.45 10.7a0.85 0.85 0 1 0 1.7 0a0.85 0.85 0 1 0 -1.7 0ZM9.85 10.7a0.85 0.85 0 1 0 1.7 0a0.85 0.85 0 1 0 -1.7 0Z'),
  // what is done to a fighter
  hex: F('M1 8C3.4 4.2 5.9 2.9 8 2.9S12.6 4.2 15 8C12.6 11.8 10.1 13.1 8 13.1S3.4 11.8 1 8ZM8 5.1a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8Z', 'M8 5.7C8.9 7 8.9 9 8 10.3 7.1 9 7.1 7 8 5.7Z'),
  bleed: F('M8 1.2C10 5 13.1 7.6 13.1 10.3A5.1 5.1 0 0 1 2.9 10.3C2.9 7.6 6 5 8 1.2Z'),
  fear: F('M.8 6.9L3.4 4.7C4 3.2 5.9 2.6 7.4 3.2 9 3.9 10 5.2 11 6.6L15.2 13.4 11.6 11.9C10 12.7 8 12.7 6.6 11.9 5.2 11.1 4.3 9.6 4.3 8.2L3.9 7.5Z', 'M6.9 11.6h1.1v3.6H5.6v-1h1.3Z', 'M9.1 12h1.1v3.2H9.1Z'),
  skull: F('M8 1.5C4.4 1.5 2 4 2 7.3 2 9.3 2.9 10.8 4.3 11.6V14.5H6V12.9H7.2V14.5H8.8V12.9H10V14.5H11.7V11.6C13.1 10.8 14 9.3 14 7.3 14 4 11.6 1.5 8 1.5ZM5.6 5.9a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM10.4 5.9a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM8 9.6L7.2 11.2H8.8Z'),
  weak: F('M3.3 1H6.7V2.6H5.75V5H9.3V6.8H6.6V8.5L3.4 11.1V6.8H.7V5H4.25V2.6H3.3Z', 'M9.96 6.89L13.9 11.94 14.16 14.78 11.46 13.85 8.75 10.38Z'),
  armour: F('M3 14.6V7.4C3 3.6 5 1.4 8 1.4S13 3.6 13 7.4V14.6H8.7V8H11.2V6.6H4.8V8H7.3V14.6Z'),
  counter: F('M8.2 .5H8.6L9.34 6.9 15.45 10 15.35 10.4 9.42 9.92 9.6 15.45 9.2 15.55 6.7 10.24 .7 12.57 .5 12.23 5.94 7.14Z'),
  wound: F('M3 6.4V2.6H5V1H8.2V2H10.2V5.6L12.8 3.6 14.4 5.2 10.4 9.2 3 7.2Z', 'M3 8.6L10.4 10.6V12.6L3 10.6Z', 'M3 12L10.4 14V15.2H3Z'),
  hourglass: F('M3 1.5H13V3H3ZM3 13H13V14.5H3Z', 'M4.2 4H11.8L8.9 8 11.8 12H4.2L7.1 8Z'),
  spoil: F('M1.04 3.59L10.6 0.67L11.04 2.1L1.48 5.03Z', 'M2.92 5.63L10.19 3.41L8.56 7.67L7.37 7.2L6.68 8.35Z', 'M4.2 12H11.8L9.3 8.7 8.3 9.5 7.3 8.5Z', 'M3 13H13V14.5H3Z'),
  flag: F('M3 1.4H4.5V15H3Z', 'M4.5 2.4H14.6L11.8 5.6 14.6 8.8H4.5Z'),
  // the kinds of card
  fight: F('M12.89 2.48L12.73 4.3L7.33 10.74L8.74 11.93L7.78 13.08L6.13 11.69L4.85 13.23L5.15 13.48L4.25 14.55L2.49 13.08L3.39 12L3.7 12.26L4.98 10.73L3.34 9.35L4.3 8.2L5.72 9.39L11.12 2.95Z', 'M3.11 2.48L4.88 2.95L10.28 9.39L11.7 8.2L12.66 9.35L11.02 10.73L12.3 12.26L12.61 12L13.51 13.08L11.75 14.55L10.85 13.48L11.15 13.23L9.87 11.69L8.22 13.08L7.26 11.93L8.67 10.74L3.27 4.3Z'),
  trick: F('M4.43 1.03a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8ZM4.43 2.83a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z', 'M7.08 6.02L12.6 11.54L11.54 12.6L6.02 7.08Z', 'M8.71 9.77L9.7 10.76L7.82 12.63L6.83 11.64Z', 'M10.41 11.47L11.54 12.6L9.1 15.04L7.97 13.91Z'),
  companion: F('M1.9 6.4V5.7L3.4 5C3.6 3.2 4.6 2.2 6 2.2S8.4 3.2 8.6 5L10.1 5.7V6.4Z', 'M3.6 7.3H8.4C8.3 9 7.4 10 6 10S3.7 9 3.6 7.3Z', 'M.9 15C1 12.4 2.3 10.9 4.4 10.6 5.4 11.2 6.6 11.2 7.6 10.6 9.7 10.9 11 12.4 11.1 15Z', 'M8.6 1.9C9 1.3 9.7 1 10.5 1 11.8 1 12.6 1.9 12.8 3.4L14.2 4V4.7H11.6C11.1 4.3 10.4 4.1 9.7 4 9.5 3.2 9.1 2.5 8.6 1.9Z', 'M11.6 5.6H12.7C12.6 7 12 7.9 10.9 8.1 11.4 7.5 11.6 6.6 11.6 5.6Z', 'M10 9.7C10.6 9.5 11.2 9.2 11.7 8.7 13.9 8.9 15.1 10.4 15.2 13H12.3C11.9 11.5 11.1 10.4 10 9.7Z'),
  burden: F('M4.6 7.2H11.4L14 14.6H2Z', 'M8 1.6a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8ZM8 3.2a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Z'),
  card: F('M4 1.5H12V14.5H4ZM8 5L10.2 8 8 11 5.8 8Z'),
  // the schools
  's-oath': F('M6.5 2.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z', 'M7.2 3.6h1.6v1.8H12.8V7H9.5L9.2 11.6 8 15.2 6.8 11.6 6.5 7H3.2V5.4H7.2Z'),
  's-counter': F('M2 2.5h3V6h1.5V2.5h3V6H11V2.5h3v12H2ZM7.4 8.5h1.2v3.8H7.4Z'),
  's-quick': F('M1.4 10.6L6 2.38 7.78 2.09 8 3.88Z', 'M4.2 14L10.16 3.97 11.94 3.68 12.16 5.47Z', 'M8.2 15L12.78 6.81 14.56 6.52 14.78 8.31Z'),
  's-foul': F('M1.76 2.85a1.45 1.45 0 1 0 2.9 0a1.45 1.45 0 1 0 -2.9 0Z', 'M3.3 4.35L4.68 3.19L6.03 4.8L7.86 3.26L8.83 4.41L8.06 5.05L10.38 7.81L12.28 13.65L6.85 10.76L4.54 8.01L3.77 8.65L2.81 7.5L4.65 5.96Z'),
  's-faith': F('M6.95 1.7a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0ZM9.89 2.65a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0ZM4.01 2.65a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0ZM11.71 5.15a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0ZM2.19 5.15a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0ZM11.71 8.25a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0ZM2.19 8.25a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0ZM9.89 10.75a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0ZM4.01 10.75a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0Z', 'M7.4 11.2h1.2v1.4h1.2v1.2H8.6v1.6H7.4v-1.6H6.2v-1.2h1.2Z'),
  's-blood': F('M2 8.6H14A6 6 0 0 1 2 8.6Z', 'M5.5 14.2h5v1.2h-5Z', 'M8 .8C9 2.6 10.1 3.7 10.1 4.9A2.1 2.1 0 0 1 5.9 4.9C5.9 3.7 7 2.6 8 .8Z'),
  's-common': F('M2 14.5V7.5A6 6 0 0 1 14 7.5V14.5H10.8V7.5A2.8 2.8 0 0 0 5.2 7.5V14.5ZM3 8.2h1.2v1.2H3ZM3 11h1.2v1.2H3ZM11.8 8.2H13v1.2h-1.2ZM11.8 11H13v1.2h-1.2Z'),
  's-heavy': F('M2.2 1H13.8V7.6H2.2ZM4.4 1.8V6.8H5.6V1.8ZM10.4 1.8V6.8H11.6V1.8Z', 'M7 7.6H9V15.2H7Z'),
  's-curse': F(['M1.4 8C5 2.6 11 2.6 14.6 8 11 13.4 5 13.4 1.4 8Z', 1.5], ['M8 1.4C13.4 5 13.4 11 8 14.6 2.6 11 2.6 5 8 1.4Z', 1.5]),
  's-bleed': F('M6.9 .8H9.1V5.2L13.2 2.6 8 10.6 2.8 2.6 6.9 5.2Z', 'M8 10.9C8.9 12 9.9 12.6 9.9 13.6A1.9 1.7 0 0 1 6.1 13.6C6.1 12.6 7.1 12 8 10.9Z'),
  's-fear': F('M3.4 1.5H5V15H3.4Z', 'M3.4 1.5H13.2V3H3.4Z', 'M5 5.9L7.9 3H9.6L5 7.6Z', 'M10.8 3h1.2v2.6h-1.2Z', 'M11.4 5.2C13 6.6 14.3 8.3 14.3 10A2.9 2.9 0 0 1 8.5 10C8.5 8.3 9.8 6.6 11.4 5.2ZM11.4 7.6C10.6 8.4 10 9.2 10 10A1.4 1.4 0 0 0 12.8 10C12.8 9.2 12.2 8.4 11.4 7.6Z', 'M1.5 13.8H7V15H1.5Z'),
  's-company': F('M7.2 .6H8.8V15.4H7.2Z', 'M1.8 2H14.2V3.6H1.8Z', 'M3 3.6H13V12L10.4 9.8 8 12 5.6 9.8 3 12Z'),
  's-nerve': F('M.8 4.6H4.6V3H15.2V5.6C12.4 5.8 10.6 7 10.4 9L13 11.6V14H4V11.6L6.6 9C6.4 7.6 3.6 7.6 .8 4.6Z'),
  's-tempo': F('M.8 3.4C3.4 2.4 5.8 2.6 7.4 3.8V14C5.8 12.8 3.4 12.6 .8 13.6ZM2.4 5.6V6.8C3.8 6.5 4.9 6.6 5.9 7V5.8C4.9 5.4 3.8 5.3 2.4 5.6ZM2.4 8.6V9.8C3.8 9.5 4.9 9.6 5.9 10V8.8C4.9 8.4 3.8 8.3 2.4 8.6Z', 'M15.2 3.4C12.6 2.4 10.2 2.6 8.6 3.8V14C10.2 12.8 12.6 12.6 15.2 13.6Z'),
  's-loft': F('M6.1 3.9a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z', 'M7.2 1H8.8V2.6H7.2Z', 'M6.2 4.8L8.3 5.8 4.2 15H2.8Z', 'M9.8 4.8L7.7 5.8 11.8 15H13.2Z'),
  // the attributes
  might: F('M.8 1.4C1.4 3.6 3 4.6 5.4 4.6H10.6C13 4.6 14.6 3.6 15.2 1.4 16 5 14.2 7.4 11.6 7.6L10.4 12.2 9.8 14.8H6.2L5.6 12.2 4.4 7.6C1.8 7.4 0 5 .8 1.4ZM5.6 7.6L7 8.8 6.6 9.8 5.8 9.2ZM10.4 7.6L9 8.8 9.4 9.8 10.2 9.2Z'),
  finesse: F('M14.8 1.2C8.6 1 3.6 5 3.8 11.6L10.8 5.2 5.6 12C10.2 11.6 11.4 9.4 11.6 8.6L10.4 8.4C12.4 7.4 13.4 5.8 13.6 4.6H12.6C13.8 3.6 14.6 2.6 14.8 1.2Z', 'M3.9 11.2L1.2 13.9 2.2 14.9 5.2 11.9Z'),
  wits: F('M1.4 1.2L5.6 4H10.4L14.6 1.2 14.8 7 11.6 11.2 8 15 4.4 11.2 1.2 7ZM3.6 7.2L6.6 9.6 6.9 8.2ZM12.4 7.2L9.4 9.6 9.1 8.2Z'),
  will: F('M5.8 2L8.6 6.8 10.2 4.8 15.4 14.2H.6ZM5.8 4.6L4.4 7.4 5.4 8.4 6.4 7.2 7.6 7.8Z'),
  presence: F('M1.2 4L4.8 7.4 8 2 11.2 7.4 14.8 4 13.4 11H2.6Z', 'M2.6 12.2H13.4V14.2H2.6Z'),
  // the gear slots (the off hand is guard)
  hand: F('M9 1.5h1.6V15H9Z', 'M9 3.2L6 3.9 2.6 1.6C1.8 4.6 2.2 8 3.6 10.6L6.2 7.4 9 6.8Z'),
  mail: F('M5.5 1.6L8 3 10.5 1.6 14.9 4.6 13.4 7.4 11.6 6.6V12.6L10.4 14.8 9.2 12.6 8 14.8 6.8 12.6 5.6 14.8 4.4 12.6V6.6L2.6 7.4 1.1 4.6Z'),
  feet: F('M4.2 1.4H9.6V8.4L13.6 10.2C14.6 10.8 14.8 11.6 14.8 12.6H4.2Z', 'M4.2 13.6H14.8V15H4.2Z'),
  charm: F(['M2.4 1C2.8 5 5 7.6 8 7.6S13.2 5 13.6 1', 1.4], 'M8 7.4L11.4 11.2 8 15.2 4.6 11.2Z'),
  pack: F('M4.4 1.2H11.6C12.8 1.2 13.4 2 13.4 3S12.8 4.8 11.6 4.8H4.4C3.2 4.8 2.6 4 2.6 3S3.2 1.2 4.4 1.2Z', 'M3.4 5.8H12.6V9.2L8 11 3.4 9.2Z', 'M3.4 10.6L7.2 12.1V13H8.8V12.1L12.6 10.6V15H3.4Z'),
  // the table and the road
  pile: F('M5.5 4.2H14V15H5.5Z', 'M2 1H11.2V2.8H3.8V12H2Z'),
  tick: F('M1.4 8.6L3.2 6.6 6.4 9.8 12.8 2.6 14.8 4.4 6.4 13.6Z'),
  hidden: F('M.8 6.2L2.2 5.2C5.4 9 10.6 9 13.8 5.2L15.2 6.2 13.6 7.9 15 9.9 13.7 10.8 12.2 8.9C11.2 9.6 10 10.1 8.8 10.2V12.6H7.2V10.2C6 10.1 4.8 9.6 3.8 8.9L2.3 10.8 1 9.9 2.4 7.9Z'),
  none: F('M8 1.4a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2ZM8 3.1a4.9 4.9 0 0 1 2.9 .95L4.05 10.9A4.9 4.9 0 0 1 8 3.1ZM8 12.9a4.9 4.9 0 0 1-2.9-.95L11.95 5.1A4.9 4.9 0 0 1 8 12.9Z'),
  law: F('M3 1.4H13V11.4H3ZM5 3.8V5H11V3.8ZM5 6.6V7.8H11V6.6Z', 'M5.8 12.8a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z'),
  man: F('M5 4.2C5 2.2 6.2 1 8 1S11 2.2 11 4.2L13.4 5.4V6.3H2.6V5.4Z', 'M5.2 7.2H10.8V8.2A2.8 2.8 0 0 1 5.2 8.2Z', 'M2.2 15C2.2 12.6 3.6 11.2 5.4 11L8 13 10.6 11C12.4 11.2 13.8 12.6 13.8 15Z'),
  hound: F('M.7 4.6L1.9 4.3 4.2 7H9.6L10.9 4.6 11.2 1.7 12.7 3.2 13.9 3.5 15.6 4.8V6L13.4 6.7 12.8 9.4V14.9H11.3L11 11 6.9 10.4 6 12 6.5 14.9H4.9L4 12.3 3.2 10.4 2.7 8Z'),
  up: F('M8 1.4L14 8H10V14.6H6V8H2Z'),
  down: F('M8 14.6L14 8H10V1.4H6V8H2Z'),
  name: F('M8 1L10 5.8 15.2 6.2 11.2 9.6 12.4 14.8 8 12 3.6 14.8 4.8 9.6 .8 6.2 6 5.8Z'),
  road: F('M7.2 1H8.8V2.2H12.4L14.8 4.2 12.4 6.2H8.8V15.2H7.2V11.4H3.6L1.2 9.4 3.6 7.4H7.2Z'),
  rest: F('M9.6 1.2A7 7 0 1 0 14.9 10.6 5.8 5.8 0 0 1 9.6 1.2Z'),
  shop: F('M7.2 1.2H8.8V3H14V4.4H8.8V13.2H12V14.8H4V13.2H7.2V4.4H2V3H7.2Z', 'M3 5.2L5.6 9.4A2.8 2.4 0 0 1 .4 9.4Z', 'M13 5.2L15.6 9.4A2.8 2.4 0 0 1 10.4 9.4Z'),
  find: F('M1.6 6.4C1.6 3.6 3.4 2.4 5.4 2.4H10.6C12.6 2.4 14.4 3.6 14.4 6.4Z', 'M1.6 7.6H6.4V9.8H9.6V7.6H14.4V14H1.6Z'),
  doors: F('M1 14.6V6.6A2 2 0 0 1 5 6.6V14.6Z', 'M6 14.6V4.4A2 2 0 0 1 10 4.4V14.6Z', 'M11 14.6V6.6A2 2 0 0 1 15 6.6V14.6Z'),
  venture: F('M1.6 14.8V7.4A6.4 6.4 0 0 1 14.4 7.4V14.8H12V7.6A4 4 0 0 0 4 7.6V14.8Z', 'M5.4 14.8V8A2.6 2.6 0 0 1 10.6 8V14.8ZM8.4 10.4V11.8H9.6V10.4Z'),
  holding: F('M4 1.4H5.8V3H7.1V1.4H8.9V3H10.2V1.4H12V5.4H4Z', 'M4.8 6.4H11.2L12.4 14.8H9.4V11.6A1.4 1.4 0 0 0 6.6 11.6V14.8H3.6Z'),
  trait: F('M8 1L14.2 4.5V11.5L8 15 1.8 11.5V4.5ZM7.2 4.8V7.2H4.8V8.8H7.2V11.2H8.8V8.8H11.2V7.2H8.8V4.8Z'),
  rumor: F('M9.2 1.2L15.2 4C14.8 10.4 10.2 14.8 3 14.8L1 12.8 1.8 11.4C2.8 11.5 3.6 11.4 4.4 11.2L5.6 13C6.3 12.9 6.9 12.7 7.5 12.4L6.1 10.4C8.2 9 9.4 6.4 9.2 1.2Z'),
  salve: F('M3.4 1.4H12.6L11.5 4.2H4.5Z', 'M4.9 5.1H11.1V6.4H4.9Z', 'M4.6 7.3H11.4C13.3 8.5 14.2 9.8 14.2 11.3 14.2 13.6 12.6 15 10.5 15H5.5C3.4 15 1.8 13.6 1.8 11.3 1.8 9.8 2.7 8.5 4.6 7.3Z'),
  upgrade: F('M3.5 1.5H12.5V14.5H3.5ZM8 3.8L11 7.4H9V12H7V7.4H5Z'),
  remove: F('M3.5 1.5H12.5V14.5H3.5ZM6.02 4.89L4.89 6.02 6.87 8 4.89 9.98 6.02 11.11 8 9.13 9.98 11.11 11.11 9.98 9.13 8 11.11 6.02 9.98 4.89 8 6.87Z'),
  held: F('M3.5 1.5H12.5V14.5H3.5ZM6 7V5.8A2 2 0 0 1 10 5.8V7H11V11.8H5V7ZM7.2 7H8.8V5.9A.8 .8 0 0 0 7.2 5.9Z'),
  mend: F('M4.6 7.2H11.4L14 14.6H2ZM5.6 11L7.5 13.4 11 9.4 10 8.5 7.5 11.4 6.5 10.1Z', 'M8 1.6a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8ZM8 3.2a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Z'),
  sight: F('M1 8C3.4 4.2 5.9 2.9 8 2.9S12.6 4.2 15 8C12.6 11.8 10.1 13.1 8 13.1S3.4 11.8 1 8ZM8 5.1a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8Z', 'M6.4 8a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z'),
  leave: F('M4.4 1.6C6.4 1.4 7.2 3.4 6.8 5.4L6.4 7.4H3.2C2.4 4.6 2.6 1.8 4.4 1.6Z', 'M3.4 8.6H6.4C6.6 10.2 6.2 11 5 11S3.4 10 3.4 8.6Z', 'M11.6 5C13.4 5.2 13.6 8 12.8 10.8H9.6L9.2 8.8C8.8 6.8 9.6 4.8 11.6 5Z', 'M9.6 12H12.6C12.6 13.4 12.2 14.4 11 14.4S9.4 13.6 9.6 12Z'),
  'e-carry': F('M5 1.2L8 2.2 11 1.2 10 4H6Z', 'M5.6 5H10.4C13 7 14.4 9.4 14 12 13.6 14.2 11.8 14.8 8 14.8S2.4 14.2 2 12C1.6 9.4 3 7 5.6 5Z'),
  'e-word': F('M4 1.2H14.4V4H12.6V12H5.4V4H4C2.6 4 1.6 3.6 1.6 2.6S2.6 1.2 4 1.2ZM7 5V6.2H11V5ZM7 7.6V8.8H11V7.6Z', 'M1.8 13H12.6C12.6 11.8 14.4 11.8 14.4 13.2S13.4 15 12.2 15H3.4C2.4 15 1.8 14.2 1.8 13Z'),
  'e-hunt': F(['M4.8 1C11.6 3.8 11.6 12.2 4.8 15', 2.2], ['M4.4 1.4V14.6', 0.9], 'M.4 7.1H10.6V4.9L15.8 8 10.6 11.1V8.9H.4Z'),
  'e-find': F('M6.4 .8H9.6V2.4H6.4Z', 'M4 3.2H12L13 5.4H3Z', 'M3.8 6.4H12.2V12H3.8ZM8 7.2C7.2 8.4 6.4 9 6.4 9.9A1.6 1.6 0 0 0 9.6 9.9C9.6 9 8.8 8.4 8 7.2Z', 'M3 13H13V15H3Z'),
  return: F('M8 2.4V.4L12.2 3.6 8 6.8V4.6A3.7 3.7 0 1 0 11.7 8.3H13.9A5.9 5.9 0 1 1 8 2.4Z'),
  forbid: F('M8 1.4A6.6 6.6 0 1 0 8 14.6 6.6 6.6 0 1 0 8 1.4ZM8 3.5A4.5 4.5 0 0 1 10.6 4.3L4.3 10.6A4.5 4.5 0 0 1 8 3.5ZM11.7 5.4A4.5 4.5 0 0 1 5.4 11.7Z'),
  bless: F('M8 .8L9.5 6.5 15.2 8 9.5 9.5 8 15.2 6.5 9.5 .8 8 6.5 6.5Z'),
  trap: F('M1.4 10H14.6V12.6H1.4ZM1.8 9.2L3.1 4.6 4.5 9.2ZM5 9.2L6.4 3 7.8 9.2ZM8.2 9.2L9.6 3 11 9.2ZM11.5 9.2L12.9 4.6 14.2 9.2Z'),
  promise: F('M2.2 .8H4V15.2H2.2Z', 'M5 1.6H14V12.6L9.5 9 5 12.6Z'),
  favour: F('M8 .6C9.9 2.7 10.7 4.6 10.4 6.4 10.1 7.8 9.4 8.8 9 9.8H7C6.6 8.8 5.9 7.8 5.6 6.4 5.3 4.6 6.1 2.7 8 .6Z', 'M5.9 9.8C5.8 7.2 4.8 5.2 3 5.2 1.6 5.2 .8 6.3 .8 7.5 .8 8.8 1.8 9.6 2.9 9.4 2.9 8.7 3.2 8.3 3.6 8.3 4.2 8.3 4.5 9 4.6 9.8Z', 'M10.1 9.8C10.2 7.2 11.2 5.2 13 5.2 14.4 5.2 15.2 6.3 15.2 7.5 15.2 8.8 14.2 9.6 13.1 9.4 13.1 8.7 12.8 8.3 12.4 8.3 11.8 8.3 11.5 9 11.4 9.8Z', 'M3.8 10.6H12.2V12.2H3.8Z', 'M7 13H9L10.2 15 8 16 5.8 15Z'),
};
// <<<
// other names for the same thing
Object.assign(ICONS, { litany: ICONS['s-faith'], 's-any': ICONS['s-common'], foul: ICONS['s-foul'], flag2: ICONS.flag });
// The colour each symbol stands in: a name of the palette (kit.css, --sym-…). A symbol that is not listed takes the colour of the text around it.
const HUE = { body: 'blood', max: 'blood', bleed: 'blood', wound: 'blood', counter: 'blood', fight: 'blood', guard: 'steel', armour: 'steel', hex: 'violet', weak: 'violet', effort: 'gold', coin: 'gold', nerve: 'ember',
  fear: 'bone', skull: 'bone', flag: 'bone', litany: 'faith', hourglass: 'ash', spoil: 'ash', burden: 'ash', card: 'ash', trick: 'bronze', companion: 'sage', spent: 'spent', favour: 'gold', promise: 'steel',
  's-oath': 'oath', 's-counter': 'counter', 's-quick': 'quick', 's-foul': 'foul', 's-faith': 'faith', 's-blood': 'blood', 's-common': 'common', 's-any': 'common',
  's-heavy': 'bronze', 's-curse': 'violet', 's-bleed': 'blood', 's-fear': 'bone', 's-company': 'sage', 's-nerve': 'ember', 's-tempo': 'steel' };
HUE['s-loft'] = 'loft';   // the Fencing Loft
// The Stone Rite: the school's mark (standing stones), a Rite (a trilithon), Ripe (a fruit), Released (a burst) and an Ally (a paw)
Object.assign(ICONS, { 's-rite': F('M6.1 15L5.2 6.4C5 3.6 6.3 1.4 8 1.4S11 3.6 10.8 6.4L9.9 15Z', 'M1.2 15L1.9 10.2H4.1L4.8 15Z', 'M11.2 15L11.9 10.2H14.1L14.8 15Z'), rite: F('M1.2 2.2H14.8V5.4H1.2Z', 'M2.6 6.4H6.2L6.6 14.8H2.2Z', 'M9.8 6.4H13.4L13.8 14.8H9.4Z'), ripe: F('M8 5.2C11.3 5.2 13.6 7.3 13.6 10.1S11.3 15 8 15 2.4 12.9 2.4 10.1 4.7 5.2 8 5.2Z', 'M8.3 4.6C8.3 2.7 9.5 1.3 11.8 1 11.8 3 10.6 4.4 8.3 4.6Z'), release: F('M5.9 8a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0Z', 'M7.2 .8H8.8V4.4H7.2Z', 'M7.2 11.6H8.8V15.2H7.2Z', 'M.8 7.2H4.4V8.8H.8Z', 'M11.6 7.2H15.2V8.8H11.6Z', 'M2.3 3.4L3.4 2.3 5.9 4.8 4.8 5.9Z', 'M12.6 2.3L13.7 3.4 11.2 5.9 10.1 4.8Z', 'M4.8 10.1L5.9 11.2 3.4 13.7 2.3 12.6Z', 'M11.2 10.1L13.7 12.6 12.6 13.7 10.1 11.2Z'), ally: F('M8 8.3C10.3 8.3 12.2 10.4 12.2 12.5 12.2 14.1 11 14.9 9.6 14.5 8.6 14.2 7.4 14.2 6.4 14.5 5 14.9 3.8 14.1 3.8 12.5 3.8 10.4 5.7 8.3 8 8.3Z', 'M1.5 7.3a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z', 'M4.3 4a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z', 'M8.5 4a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z', 'M11.5 7.3a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z') });
Object.assign(HUE, { 's-rite': 'rite', rite: 'rite', ripe: 'gold', release: 'rite', ally: 'sage' });
// ==== WOLFSKIN begin: the school's mark (a hide pegged out), Change (a disc of two halves; the same mark on a card says that it has another side) and the Claim (three claw marks) ====
Object.assign(ICONS, { 's-wolf': F('M6 .9L8 2.2 10 .9 10.9 3.5 14.7 2.7 15.1 4.9 11.8 6.9V9.9L15.2 12.2 14 14 10.6 12.4 9 13.2 8.7 15.7H7.3L7 13.2 5.4 12.4 2 14 .8 12.2 4.2 9.9V6.9L.9 4.9 1.3 2.700 5.1 3.5Z'), change: F('M8 1.1a6.9 6.9 0 1 0 0 13.8 6.9 6.9 0 0 0 0-13.8ZM8 3a5 5 0 0 1 0 10Z'),
  claim: F('M2 1.4C4.8 5 5.4 9.700 4.100 14.500 2.300 10.700 1.500 6 2 1.400Z', 'M7 1C10 5 10.700 10 9.200 15.300 7.200 11 6.400 6 7 1Z', 'M12 1.400C14.800 5 15.400 9.700 14.100 14.500 12.300 10.700 11.500 6 12 1.400Z') });
Object.assign(HUE, { 's-wolf': 'wolf', change: 'wolf', claim: 'wolf' });
// ==== WOLFSKIN end ====
// ==== EXPANSION 5c begin: The Bones: the school's mark (a knucklebone), Spend, Turn, Venus, Dogs (two ones), and the Stake (a pile with what is put on it) ====
Object.assign(ICONS, { 's-bones': F('M2.700 2.600C4.400 1.400 6 3.200 8 3.200S11.600 1.400 13.300 2.600 15.200 6.200 14.300 8 15 12.200 13.300 13.400 10 12.800 8 12.800 4.400 14.600 2.700 13.400 .8 9.800 1.700 8 1 3.800 2.700 2.600ZM5 5.800C6 7 10 7 11 5.800V7.200C10 8.400 6 8.400 5 7.200Z'),
  bonespend: F('M3.400 1C4.900 .2 6.300 1.500 8 1.500S11.100 .2 12.600 1 14.200 3.700 13.400 5 14 8.200 12.600 9 9.700 8.500 8 8.500 4.900 9.800 3.400 9 1.800 6.300 2.600 5 2 1.800 3.400 1Z', 'M7 10.200H9V12H11.400L8 15.600 4.600 12H7Z'), boneturn: F('M8 .6L12.200 4.600H3.800Z', 'M8 15.400L3.800 11.400H12.200Z', 'M2 5.900H14V10.100H2ZM4 7.400V8.600H12V7.400Z'),
  venus: F('M8 .8a4.700 4.700 0 1 0 0 9.400 4.700 4.700 0 0 0 0-9.400ZM8 3a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5Z', 'M6.900 10.700H9.100V12H11.200V14H9.100V15.600H6.900V14H4.800V12H6.900Z'), dogs: F('M.8 4.300H7.300V11.700H.8ZM4.050 6.600a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800Z', 'M8.700 4.300H15.200V11.700H8.700ZM11.950 6.600a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800Z'),
  stake: F('M8 .8L11.400 4.200 8 7.600 4.600 4.200Z', 'M3.400 8.400H12.600V11H3.400Z', 'M1.800 12H14.200V14.800H1.800Z') });
Object.assign(HUE, { 's-bones': 'bones', bonespend: 'bones', boneturn: 'bones', venus: 'bones', dogs: 'bones', stake: 'bones' });
// ==== EXPANSION 5c end ====
// ==== EXPANSION 5b begin: the school's mark (a still), the Kettle, Pour (a pot tipped over), the three ingredients (a sprig, a crystal, a heap that smokes) and the Flask ====
Object.assign(ICONS, { 's-still': F('M5.2 1.1C7.800 1.100 8.900 2.700 10.300 4.400L15.300 10.700 14.100 11.700 9.300 6.700 8 6.300C9.900 7.100 11 8.800 11 10.800 11 13.300 8.700 15 5.800 15S.6 13.300 .6 10.800C.6 8.900 1.700 7.200 3.500 6.500V2.800C3.500 1.800 4.200 1.100 5.200 1.100Z', 'M12.500 12.700H15.300V15H12.500Z'),
  kettle: F(['M3.100 5.200C3.100 .700 12.900 .700 12.900 5.200', 1.300], 'M1 5.600H15V7.300H14.100C14.100 10.900 12.900 13 11.100 13.900L11.700 15.600H9.800L9.400 14.500H6.600L6.200 15.600H4.300L4.900 13.900C3.100 13 1.900 10.900 1.900 7.300H1Z'),
  pour: F('M1.300 5.900L9.100 1.300 9.900 2.600 9.300 3C11 6.300 10.300 9 7.900 10.400S2.900 10.400 2.400 7Z', 'M12.700 7.200C14 9.300 14.900 10.700 14.900 12.100A2.200 2.200 0 0 1 10.500 12.100C10.500 10.700 11.400 9.300 12.700 7.200Z'),
  herb: F(['M8 15.500V5', 1.300], 'M7.600 13C4.500 13.200 2.400 11.500 1.800 8.500 5 8.300 7.100 10 7.600 13Z', 'M8.400 13C11.500 13.200 13.600 11.500 14.200 8.500 11 8.300 8.900 10 8.400 13Z', 'M7.600 8.200C5.100 8.200 3.500 6.800 3.100 4.400 5.600 4.400 7.200 5.800 7.600 8.200Z', 'M8.400 8.200C10.900 8.200 12.500 6.800 12.900 4.400 10.400 4.400 8.800 5.800 8.400 8.200Z', 'M8 5.100C6.500 3.700 6.500 2 8 .500 9.500 2 9.500 3.700 8 5.100Z'),
  salt: F('M8 .900L14.300 4.300 8 7.700 1.700 4.300Z', 'M1.100 5.500L7.400 8.900V15.500L1.100 12.100Z', 'M14.900 5.500L8.600 8.900V15.500L14.900 12.100Z'),
  ash: F('M.800 15C2.500 11.700 5 10 8 10S13.500 11.700 15.200 15Z', ['M5.700 8.500C4 6.900 7.100 5.400 5.500 2.700', 1.300], ['M9.700 8.500C7.900 6.400 11.700 4.400 9.800 1.100', 1.300]),
  flask: F('M6.100 .700H9.900V2.400H9.300V5.500C11.800 6.300 13 8.200 13 10.600 13 13.500 11.100 15.300 8 15.300S3 13.500 3 10.600C3 8.200 4.200 6.300 6.700 5.500V2.400H6.100ZM4.900 10.400C5.900 9.900 6.900 10.700 8 10.700S10.100 9.900 11.100 10.400C10.900 8.700 9.900 7.400 8 7.100 6.100 7.400 5.100 8.700 4.900 10.400Z') });
Object.assign(HUE, { 's-still': 'still', kettle: 'still', pour: 'still', flask: 'still', herb: 'herb', salt: 'salt', ash: 'ashes' });
// ==== EXPANSION 5b end ====
// Kit.icon('guard') · Kit.icon('burden', 'sym-steel'): in another colour of the palette
const icon = (n, cls) => `<svg class="ic k-${n}${HUE[n] && !/\bsym-/.test(cls || '') ? ' sym-' + HUE[n] : ''}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.none}</svg>`;

// ---- the twelve laws of the land: one symbol for each kind of land, named law-<kind> (Kit.icon('law-ice-road')). They are drawn by the rules of the family above:
// a solid shape on the field of 16, one idea each, nothing thinner than 1.2. Kit.lawPaths holds the same drawings as plain paths, for the map, which draws on a canvas.
const LAW_PATHS = {
  'ice-road': ['M1.5 2H14.5V4.4H13.5L12.2 10.2 10.9 4.4H9.5L8 14.6 6.5 4.4H5.1L3.8 10.2 2.5 4.4H1.5Z'],                                                    // icicles under an edge: cold hands
  garrison: ['M1.6 2.6H5.2V10.2L3.4 13.4 1.6 10.2Z', 'M6.2 2.6H9.8V10.2L8 13.4 6.2 10.2Z', 'M10.8 2.6H14.4V10.2L12.6 13.4 10.8 10.2Z'],                   // three shields side by side: in the line
  battlefield: ['M7.2 1.2H8.8V14.8H7.2Z', 'M8.8 5.3C10.6 5.1 12.1 4.1 13.1 2.3C15.5 5.1 15.5 8.7 13.1 11.5C12.1 9.7 10.6 8.7 8.8 8.5Z', 'M7.2 5.3C5.4 5.1 3.9 4.1 2.9 2.3C.5 5.1 .5 8.7 2.9 11.5C3.9 9.7 5.4 8.7 7.2 8.5Z'],   // a war axe with two blades: no quarter
  heath: ['M3.4 9.4a4.6 4.6 0 0 1 9.2 0Z', 'M1 10.6H15V12.3H1Z', 'M4 13.4H12V14.7H4Z'],                                                                  // a low sun over flat land: open ground
  'market-town': ['M7.3 1.6H8.7V3H14V4.4H8.7V12.6H11V14.2H5V12.6H7.3V4.4H2V3H7.3Z', 'M1.2 8.2H5.8A2.3 2.3 0 0 1 1.2 8.2Z', 'M10.2 8.2H14.8A2.3 2.3 0 0 1 10.2 8.2Z', 'M2.9 4.4H4.1V8.2H2.9Z', 'M11.9 4.4H13.1V8.2H11.9Z'],   // scales: the peace of the market
  mine: ['M.8 8.6C2.4 3 13.6 3 15.2 8.6L13.3 8.9C11.8 5.6 4.2 5.6 2.7 8.9Z', 'M7.1 4.6H8.9V14.6H7.1Z'],                                                  // a pick: deeper
  catacomb: ['M.6 6.6L1.9 5.8C3.7 8.4 5.8 9.6 8 9.6S12.3 8.4 14.1 5.8L15.4 6.6C13.3 9.8 10.8 11.3 8 11.3S2.7 9.8.6 6.6Z', 'M7.3 11.9H8.7V14.6H7.3Z', 'M3.5 10.6L4.8 11.3 3.6 13.6 2.3 12.9Z', 'M12.5 10.6L13.7 12.9 12.4 13.6 11.2 11.3Z'],   // a closed eye: tread softly
  ferry: ['M1.2 9.2H14.8L12.4 13.8H3.6Z', 'M7.2 1.6H8.6V8.2H7.2Z', 'M9.4 2.2L13.2 4.4 9.4 6.6Z'],                                                        // a boat: the fare
  'old-road': ['M4.4 14.6V5.6A3.6 3.6 0 0 1 11.6 5.6V14.6ZM6.4 6.6V8H9.6V6.6ZM6.4 9.4V10.8H9.6V9.4Z', 'M2 13.2H14V14.6H2Z'],                              // a milestone: the long march
  'fallen-hall': ['M3.2 14.4V6.6A4.8 4.8 0 0 1 12.8 6.6V14.4H9.4V11.4H6.6V14.4ZM5 6.4V7.9H11V6.4Z'],                                                     // a helm: the one who is left
  'pilgrim-road': ['M7.1 1.4H8.9V4.2H11.8V6H8.9V11.4H7.1V6H4.2V4.2H7.1Z', 'M4.6 11.4H11.4V12.9H13V14.6H3V12.9H4.6Z'],                                    // a wayside cross on its steps: the pilgrim road
  'standing-stones': ['M3.2 7.4H6V14.6H3.2Z', 'M10 6.4H12.8V14.6H10Z', 'M1.8 4.6L13.6 1.6 14.2 3.9 2.4 6.9Z'] };                                         // two stones, and the lintel slipped: nothing where it was
// EXPANSION 3R begin: the second laws, named law-<kind>-2, by the same rules
Object.assign(LAW_PATHS, {
  'market-town-2': ['M8 .9A3.1 3.1 0 1 0 8 7.1A3.1 3.1 0 1 0 8 .9ZM8 2.6A1.4 1.4 0 1 1 8 5.4A1.4 1.4 0 1 1 8 2.6Z', 'M2.9 8.3A1.5 1.5 0 1 0 2.9 11.3A1.5 1.5 0 1 0 2.9 8.3Z', 'M8 8.3A1.5 1.5 0 1 0 8 11.3A1.5 1.5 0 1 0 8 8.3Z', 'M13.1 8.3A1.5 1.5 0 1 0 13.1 11.3A1.5 1.5 0 1 0 13.1 8.3Z', 'M.7 14.8A2.2 2.6 0 0 1 5.1 14.8Z', 'M5.8 14.8A2.2 2.6 0 0 1 10.2 14.8Z', 'M10.9 14.8A2.2 2.6 0 0 1 15.3 14.8Z'],   // a coin over three heads: paid by the crowd
  'pilgrim-road-2': ['M7.2 .8H8.8V2.2C11.2 2.6 12 4.6 12 7.2C12 9.6 12.7 10.7 14 11.9H2C3.3 10.7 4 9.6 4 7.2C4 4.6 4.8 2.6 7.2 2.2Z', 'M6.2 12.9H9.8A1.8 1.9 0 0 1 6.2 12.9Z'],   // a bell: the hours are rung
  'old-road-2': ['M.9 9.4H15.1V14.6H.9Z', 'M3.9 8.4A4.1 5.2 0 0 1 12.1 8.4ZM5.4 6.1V7.5H7.3V6.1ZM8.7 6.1V7.5H10.6V6.1Z'],                                      // two eyes over a wall: lying in wait
  'standing-stones-2': ['M1.6 3.4L4.4 2.4V14.6H1.6Z', 'M14.4 3.4L11.6 2.4V14.6H14.4Z', 'M5.6 5H7.1L8.4 8 7.1 11H5.6L6.9 8Z', 'M8.2 5H9.7L11 8 9.7 11H8.2L9.5 8Z'],   // two stones, and a sound that comes back: the stones answer
  'heath-2': ['M2.4 1.6H13.6V7.6C13.6 11.2 11.2 13.6 8 14.8C4.8 13.6 2.4 11.2 2.4 7.6ZM8 3.6L5 7.4H7V11.6H9V7.4H11Z'],                                          // a shield with the head of an arrow through it: no cover
  'ferry-2': ['M.8 4.6C2.6 2.6 4.6 2.6 6.4 4S10.2 5.4 11.9 4 14.4 2.9 15.2 3.3V5.7C13.8 5.2 12.8 5.6 11.6 6.6S8 7.8 6.2 6.4 2.6 5.4.8 7.2Z', 'M.8 10.2C2.6 8.2 4.6 8.2 6.4 9.6S10.2 11 11.9 9.6 14.4 8.5 15.2 8.9V14.6H.8Z'],   // the river over its bank: high water
  'garrison-2': ['M4.6 .9L6.7 5.2H5.4V14.9H3.8V5.2H2.5Z', 'M11.4 .9L13.5 5.2H12.2V14.9H10.6V5.2H9.3Z', 'M6.4 8.6H9.6V10.2H6.4Z'],                              // two spears side by side: double watch
  'fallen-hall-2': ['M.9 12.7H15.1V14.6H.9Z', 'M4.6 11.8V7.2L3.1 5.6 4.2 4.6 5.6 5.9V2.4H7V6.4H7.5V1.4H8.9V6.4H9.4V2.2H10.8V7H11.3V3.8H12.6V8.6C12.6 10 12.2 11 11.4 11.8Z'],   // a hand out of the ground: nobody stays down
  'battlefield-2': ['M1 2H6.6V5.2H1Z', 'M7.8 2H15V5.2H7.8Z', 'M1 6.4H3.8V9.6H1Z', 'M5 6.4H11V9.6H5Z', 'M12.2 6.4H15V9.6H12.2Z', 'M1 10.8H6.6V14H1Z', 'M7.8 10.8H15V14H7.8Z'],   // a wall: backs to the wall
  'mine-2': ['M6 9H10V14.8H6Z', 'M8 5.4C9.2 6.6 9.4 7.1 9.4 7.5A1.4 1.2 0 0 1 6.6 7.5C6.6 7.1 6.8 6.6 8 5.4Z', 'M4.4 1.2C6.4 2.4 3.4 3.6 5.2 5.4L4 6.2C1.6 4 4 2.8 3.2 2Z', 'M11.6 1.2C13.6 2.4 10.6 3.6 12.4 5.4L11.2 6.2C8.8 4 11.2 2.8 10.4 2Z'],   // a candle that burns low in bad air
  'ice-road-2': ['M8 1A7 7 0 1 0 8 15A7 7 0 1 0 8 1ZM8.9 1.6L6.9 6.2 9.6 8.4 6.6 14.4 8.2 14.4 11.6 8 8.9 5.8 10.6 1.6Z'],                                     // the ice with a crack across it: the fifth crack
  'catacomb-2': ['M8 .9C10.3 3.9 11.1 5.2 11.1 6.6A3.1 3 0 0 1 4.9 6.6C4.9 5.2 5.7 3.9 8 .9Z', 'M1.4 9.8H14.6C14.2 12.9 11.8 14.8 8 14.8S1.8 12.9 1.4 9.8Z'] });   // a drop over a bowl: the old hunger
// EXPANSION 3R end
for (const k of Object.keys(LAW_PATHS)) ICONS['law-' + k] = F(...LAW_PATHS[k]);

// ---------------------------------------------------------------------------------------------------------------- the glossary
// Every rule word is explained in one place: data/glossary.js. A page teaches the kit those words once, Kit.learn(DATA.glossary), and the
// kit shows them. The kit holds no explanation of its own: only the symbol for a word whose entry names none, and other spellings of a word.
//   glossary[key] = { name, text, foe?, kind?, icon?, colour? }      foe: what the word means when it stands on an enemy's card
//   icon and colour: the symbol the word carries wherever it is printed, and the colour of the palette (kit.css, --sym-…) it stands in. An entry
//   with an icon and no colour shows the symbol over its explanation only.
const glossary = {};
const SYMBOL = { might: 'might', finesse: 'finesse', wits: 'wits', will: 'will', presence: 'presence', band: 'man', trophy: 'name', signature: 'name', slain: 'skull' };
const ALIAS = { traps: 'trap', pledges: 'pledge', spoiled: 'spoil', body: 'health', weak: 'weakened', armor: 'armour', once: 'once in a fight', used: 'used up', opening: 'begins in hand', 'the dead': 'dead', stall: 'stalled', followup: 'follow-up', windup: 'wind-up', 'wind up': 'wind-up',
  broken: 'breaks', 'break': 'breaks', breaking: 'breaks', wounds: 'wound', oaths: 'oath', burdens: 'burden', loosed: 'ranged', 'guard-card': 'guard card', trophies: 'trophy', companions: 'companion',
  attacks: 'attack', 'guard cards': 'guard card', 'breaking point': 'breaks', followers: 'follower', 'gets away': 'get away', 'got away': 'get away' };
const norm = s => String(s).toLowerCase().replace(/[:.,;]+$/, '').trim();
// a word on an enemy's card may be another word of the glossary than on yours
const FOEWORD = { held: 'wind-up' }, side = (w, foe) => foe && FOEWORD[w] ? FOEWORD[w] : w;
// A page teaches the kit the words of its game: { key: { name, text, foe, kind, icon } }, or key: 'the text'. A word taught twice takes the
// later text. Returns the kit.
function learn(words) { for (const k of Object.keys(words || {})) { const w = typeof words[k] === 'string' ? { text: words[k] } : words[k] || {}, key = norm(k), old = glossary[key] && typeof glossary[key] === 'object' ? glossary[key] : {};
    const g = glossary[key] = Object.assign({}, old, w, { name: w.name || old.name || k, text: w.text || w.rule || old.text || '' }), n = norm(g.name); if (n !== key && !glossary[n] && !ALIAS[n]) ALIAS[n] = key; }
  // "Body" is the old name of Health: whatever still asks for it is given Health
  if (glossary.health && !Object.getOwnPropertyDescriptor(glossary, 'body')) Object.defineProperty(glossary, 'body', { get: () => glossary.health, configurable: true, enumerable: false });
  return api; }
// the entry for a word, by its key, its name or another spelling. foe: as it reads on an enemy's card.
function gloss(key, foe) { if (key == null) return null; let k = norm(key); if (!glossary[k] && ALIAS[k]) k = ALIAS[k]; let g = glossary[k]; if (!g) return null; if (typeof g === 'string') g = { name: String(key).replace(/[:.,;]+$/, ''), text: g };
  const ic = g.icon || SYMBOL[k], text = foe && g.foe ? g.foe : g.text; return ic === g.icon && text === g.text ? g : Object.assign({}, g, { icon: ic, text }); }

// ---------------------------------------------------------------------------------------------------------------- hover explanations
// Two things explain themselves when the pointer rests on them.
//   An element that carries data-tip: a glossary word ('litany'; 'foe:litany' for the word as it reads on an enemy's card), 'card:id', or a
//   description made with Kit.tip({ h, k, i, t, rows, sum, words, foot, card }). Give it only to names, values, bold or underlined words and
//   markers, so that nothing opens from a large area.
//   A card drawn by Kit.card (data-help): beside the card stand the explanation of every bold word on it, and every card it makes or prepares.
// A tip that opens from something on a card stands above the card (or below it), so the two never cover each other or the card's words.
const TIP = { wait: 280, helpWait: 240, off: false, el: null, anchor: null, timer: 0, resolvers: [], help: null, helpFor: null, helpTimer: 0 };
function tip(spec) { return spec == null ? '' : ` data-tip="${esc(typeof spec === 'string' ? spec : JSON.stringify(spec))}"`; }
// lines of a reckoning: [what, how much, class?], and the sum under a rule. class 'head': the line of one card; 'sub': a line that belongs to the head above it
const rowsHtml = spec => `<div class="rows">${(spec.rows || []).map(r => `<div${r[2] ? ` class="r-${esc(r[2])}"` : ''}><span>${rich(r[0], { tips: false })}</span><b>${esc(r[1])}</b></div>`).join('')}${spec.sum ? `<div class="sum"><span>${esc(spec.sum[0])}</span><b>${esc(spec.sum[1])}</b></div>` : ''}</div>`;
// brief: the short of a long explanation (glossary: brief, foeBrief), for the words beside a whole card, where several stand at once
const wordHtml = (w, foe, brief) => { const g = gloss(w, foe); return g ? `<div class="w"><b>${g.icon ? icon(g.icon, g.colour && 'sym-' + g.colour) : ''}${esc(g.name)}${g.kind ? `<i>${esc(g.kind)}</i>` : ''}</b>${rich(brief && (foe && g.foe ? g.foeBrief : g.brief) || g.text, { tips: false })}</div>` : ''; };
// A long explanation (more than about 35 words: a law, mostly) is not set as one block. Each sentence is a line of a list, with its
// numbers and the game's own words marked as they are elsewhere. A run of amounts said in the same words ("on level 1 pays 8 coin, on
// level 2 pays 16 coin, and on level 3 pays 32 coin") is set as a small table, in the text's own words; anything else stays a line.
const LONG = 35, wordsIn = t => String(t).trim().split(/\s+/).length;
function marked(t) { return String(t).replace(/\b[A-Z][a-z]+\b/g, (w, i, all) => { const g = glossary[w.toLowerCase()]; return g && typeof g === 'object' && g.name === w && all.slice(Math.max(0, i - 2), i) !== '**' ? `**${w}**` : w; }).replace(/(^|[^\w\[*])(\d+)(?![\w\]])/g, '$1[$2]'); }
function amounts(sent) { const segs = sent.replace(/[.!?]+\s*$/, '').split(/,\s+(?:and\s+)?/); if (segs.length < 3) return null; const shape = x => x.replace(/\d+/g, '#'), sh = shape(segs[1]); if ((sh.match(/#/g) || []).length !== 2) return null;
  for (let i = 2; i < segs.length; i++) if (shape(segs[i]) !== sh) return null; const s0 = shape(segs[0]); if (!s0.endsWith(sh)) return null; const head = segs[0].slice(0, segs[0].length - (s0.length - s0.lastIndexOf(sh) === sh.length ? segs[0].length - s0.lastIndexOf(sh) : 0)).trim();
  const cut = x => { const m = /^(\D*\d+)(\D*\d+\D*)$/.exec(x); return m ? [m[1].trim(), m[2].trim()] : null; }, rows = [segs[0].slice(s0.lastIndexOf(sh))].concat(segs.slice(1)).map(cut); return rows.every(Boolean) ? { head, rows } : null; }
function longHtml(t) { const ss = String(t).match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)\s*/g) || [String(t)], line = x => rich(marked(x.trim()), { tips: false, sym: false });
  return `<ul class="long">${ss.filter(x => x.trim()).map(x => { const a = amounts(x.trim()); return a ? `<li>${a.head ? line(a.head + ':') : ''}<span class="amts">${a.rows.map(r => `<span>${line(r[0])}</span><span>${line(r[1])}</span>`).join('')}</span></li>` : `<li>${line(x)}</li>`; }).join('')}</ul>`; }
function tipHtml(spec, a) {
  for (const f of TIP.resolvers) { const h = f(spec, a); if (h) return h; }
  if (typeof spec === 'string') { if (spec.startsWith('card:')) return cardTip({ card: spec.slice(5) }); const foe = spec.startsWith('foe:'), g = gloss(foe ? spec.slice(4) : spec, foe); return g ? tipHtml({ h: g.name, i: g.icon, ic: g.colour, k: g.kind, t: g.text }) : null; }
  if (spec.card) return cardTip(spec);
  let h = spec.h ? `<h4>${spec.i ? icon(spec.i, spec.ic && 'sym-' + spec.ic) : ''}${esc(spec.h)}</h4>` : '';
  if (spec.k) h += `<span class="k">${esc(spec.k)}</span>`;
  if (spec.rows) h += rowsHtml(spec);
  if (spec.lead) h += `<p class="lead">${rich(spec.lead, { tips: false })}</p>`;   // the short of it, before the long of it
  if (spec.t) h += [].concat(spec.t).filter(Boolean).map(t => lined(t) || wordsIn(t) <= LONG ? lines(t, { tips: false }) : longHtml(t)).join('');
  if (spec.no) h += `<p class="no">${esc(spec.no)}</p>`;
  if (spec.words) h += spec.words.map(w => wordHtml(w, spec.foe)).join('');
  if (spec.foot) h += `<p class="foot">${esc(spec.foot)}</p>`;
  if (spec.src) h += `<div class="w"><b>${esc(spec.src[0])}</b>${spec.src[1] ? `<span class="orig">${esc(spec.src[1])}</span>` : ''}</div>`;   // the words of a real work as they were first written (sources.js)
  return h || null;
}
// A card's name, wherever it is written, finds the card.
let NAMES = null, NAMES_OF = null;
const unesc = s => String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function byName(w, foe) { const F = X(); if (!F) return null; if (NAMES_OF !== F.CARDS) { NAMES_OF = F.CARDS; NAMES = {}; for (const id of Object.keys(F.CARDS)) { const n = norm(F.CARDS[id].name || ''); if (n) (NAMES[n] = NAMES[n] || []).push(id); } }
  const l = NAMES[norm(unesc(w))] || NAMES[norm(unesc(w)).replace(/s$/, '')]; return !l ? null : l.find(id => !!F.CARDS[id].enemy === !!foe) || l[0]; }
// The cards a card makes or prepares, each with what becomes of it: [{ id, side, label }]. Read from what the card does, not from its words;
// a card its words name in bold is added, so that a card named is always a card shown.
function makes(K, id, foe) { const F = X(), out = [], seen = {}, add = (cid, side, label) => { if (!cid || cid === id || seen[cid] || !F.CARDS[cid]) return; seen[cid] = 1; out.push({ id: cid, side, label }); };
  if (K.other) { add(K.other, null, K.side === 'wolf' ? 'Its human side' : 'Its wolf side'); if (out[0]) out[0].turned = true; }   // WOLFSKIN (added line): a card with two sides shows the other one
  if (K.wind) add(K.wind, 'foe', 'Prepared. The enemy plays this card next round.');
  (function go(l) { for (const e of l || []) { if (!Array.isArray(e)) continue;
      if (e[0] === 'burden') add(e[1], null, e[2] ? 'Added to your deck for the rest of the run.' : 'Added to your discard pile for this fight.'); else if (e[0] === 'addCard') add(e[1], 'foe', 'Added to the enemy’s deck.');
      else if (e[0] === 'if' || e[0] === 'chance') { go(e[2]); go(e[3]); } } })([].concat(K.fx || [], K.unplayed || [], K.thrown || [], K.onDraw || []));
  ((foe && K.foeText) || K.text || '').replace(/\*\*(.+?)\*\*/g, (_, w) => { if (!gloss(w)) { const cid = byName(w, foe); if (cid) add(cid, F.CARDS[cid].enemy ? 'foe' : null, 'Named on this card.'); } return ''; });
  return out; }
// WOLFSKIN (added line): the numbers of the other side are the ones it would have in the form that shows it
const otherForm = (S, id) => { const F = S && S.fight; if (!F || !F.ws || F.done) return S; return Object.assign({}, S, { fight: Object.assign({}, F, { ws: Object.assign({}, F.ws, { wolf: X().CARDS[id].side === 'wolf' }) }) }); };
// what stands beside a card: its bold words explained, the cards it makes shown. spec: { id, up, side } or, for a card that is no card of the game, { words, side }.
function helpParts(spec) { const F = X(), foe = spec.side === 'foe', S = CFG.state(); let words = spec.words || [], cards = [];
  if (spec.id && F && F.CARDS[spec.id]) { const I = info({ id: spec.id, up: !!spec.up }, S, { side: spec.side }); words = I.words.slice(); const own = words.indexOf(I.K.type); if (own > 0) words.unshift(words.splice(own, 1)[0]); for (const w of spec.more || []) { const k = side(norm(w), foe); if (gloss(k) && !words.includes(k)) words.push(k); } cards = makes(I.K, spec.id, foe);
    for (const k of cards) for (const w of info({ id: k.id }, S, { side: k.side || undefined }).words) if (!words.includes(w)) words.push(w);   // and the words of the cards it makes
    if (!foe && I.K.type !== 'burden' && /(^|\. )Cannot be played\./.test(I.K.text || '') && gloss('unplayable')) words.unshift('unplayable');
    if (I.K.other && !words.includes('change') && !(S && S.fight && !S.fight.done)) words.unshift('change'); }   // WOLFSKIN (added line): outside a fight no plate says what a change is
  return { words, cards, foe, S, ed: spec.ed && root.EditionLook ? root.EditionLook.words(spec.ed) : null }; }
function helpHtml(spec) { const P = helpParts(spec); if (!P.words.length && !P.cards.length && !P.ed && !spec.from) return null;
  const W = (spec.from ? `<div class="w">${origin(spec)}</div>` : '') + (P.ed ? `<div class="w ed"><b>${esc(P.ed.name)}</b>${esc(P.ed.text)}</div>` : '') + P.words.map(w => wordHtml(w, P.foe, true)).join(''), C = P.cards.map(k => `<figure><figcaption>${esc(k.label)}</figcaption>${card(k.turned ? { id: k.id, up: !!spec.up } : { id: k.id }, k.turned ? otherForm(P.S, k.id) : P.S, { side: k.side || undefined, tips: false }) /* WOLFSKIN: the other side of a card that turns */}</figure>`).join('');
  return `${W ? `<div class="words">${W}</div>` : ''}${C ? `<div class="cards${P.cards.length > 1 ? ' many' : ''}">${C}</div>` : ''}`; }
// a card shown whole, with its words explained beside it: what opens from a card's name plate (Kit.mini)
// why a Burden is in the deck, and since when (origins.js)
const origin = c => c && c.from ? `<div class="orig"><b>Why you have it</b><p>${esc(c.from)}</p>${c.at ? `<p class="at">${esc(c.at)}</p>` : ''}</div>` : '';
function cardTip(spec) { const F = X(); if (!F) return null; let id = spec.card, up = !!spec.up; if (/\+$/.test(id) && !F.CARDS[id]) { id = id.slice(0, -1); up = true; }   // (the name of a card joined from two may itself end in a plus)
  if (!F.CARDS[id]) return null; const ref = Object.assign({ id, up }, spec.ed ? { ed: spec.ed } : null), S = spec.ahead && CFG.ahead ? CFG.ahead(id) : CFG.state(), I = info(ref, S, { side: spec.side }), more = helpHtml(Object.assign({ id, up, side: spec.side }, spec.ed ? { ed: spec.ed } : null));
  return `<div class="whole">${card(ref, S, { side: spec.side, tips: false })}<div class="side"><span class="k">${esc(I.kind)}</span>${I.K.flavour ? `<p class="flav">${esc(I.K.flavour)}</p>` : ''}${origin(spec)}${I.K.most ? `<p>Your deck can hold no more than ${I.K.most} of this card.</p>` : ''}${[].concat(spec.t || []).filter(Boolean).map(t => `<p>${rich(t, { tips: false })}</p>`).join('')}${spec.foot ? `<p class="foot">${esc(spec.foot)}</p>` : ''}</div></div>${more ? `<div class="kit-help in">${more}</div>` : ''}`; }
// The explanations beside a card stand in one column, or in two or three where one would be taller than the card or than the screen.
// want: the height they may take before a further column is opened. What still does not fit the screen is set smaller.
function columns(el, want) { const w = el.querySelector('.words'), vw = root.innerWidth - 12, vh = root.innerHeight - 12; if (!w) return; const n = w.children.length;
  for (let c = 1; c <= Math.min(3, n); c++) { w.style.setProperty('--n', c); if (c > 1 && el.offsetWidth > vw) { w.style.setProperty('--n', c - 1); break; } if (w.offsetHeight <= want) break; }
  const over = Math.min(vh / el.offsetHeight, vw / el.offsetWidth); if (over < 1) el.style.zoom = Math.max(.6, over).toFixed(3); }
function showTip(a) { if (TIP.off || !a.isConnected) return; let spec = a.getAttribute('data-tip'); if (!spec) return; if (spec[0] === '{') { try { spec = JSON.parse(spec); } catch (e) { return; } }
  const html = tipHtml(spec, a); if (!html) return; const el = TIP.el = doc.createElement('div'); el.className = 'kit-tip' + (typeof spec === 'object' && spec.card || (typeof spec === 'string' && spec.startsWith('card:')) ? ' withcard' : ''); el.setAttribute('role', 'tooltip'); el.innerHTML = html; if (root.Sources) root.Sources.mark(el); doc.body.appendChild(el);   // Sources: whose words these are (sources.js)
  const whole = el.querySelector('.whole'); if (whole) columns(el, whole.offsetHeight);
  const r = a.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, vw = root.innerWidth, vh = root.innerHeight, gap = 9;
  let x = r.left + Math.min(0, (r.width - Math.min(w, 60)) / 2), y = r.bottom + gap; if (y + h > vh - 6) y = vh - h - 3 >= r.bottom + 2 ? vh - h - 3 : r.top - gap - h >= 6 ? r.top - gap - h : Math.max(6, vh - h - 6);
  if (y < r.bottom && y + h > r.top) x = r.right + gap + w <= vw - 6 ? r.right + gap : r.left - gap - w;   // no room above or below: stand beside it
  const host = a.closest('.cw');
  if (host) { const c = host.getBoundingClientRect(), note = host.querySelector('.tag.why'), nr = note && note.offsetParent ? note.getBoundingClientRect() : null, top = nr ? Math.min(c.top, nr.top) : c.top;   // opened from a card: above the card, or below it
    x = Math.max(Math.min(c.left, c.right - w), Math.min(r.left + r.width / 2 - w / 2, Math.max(c.left, c.right - w))); y = top - gap - h >= 6 ? top - gap - h : c.bottom + gap + h <= vh - 6 ? c.bottom + gap : Math.max(6, vh - h - 6); }
  // clear: what this explanation must not cover (a character's picture). Where it would, it stands to the left of it
  x = Math.max(6, Math.min(x, vw - w - 6)); const keep = spec && spec.clear && doc.querySelector(spec.clear), kr = keep && keep.getBoundingClientRect(); if (kr && y < kr.bottom && y + h > kr.top && x + w > kr.left && x < kr.right && kr.left - gap - w >= 6) x = kr.left - gap - w;
  el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px'; }
function showHelp(cw) { if (TIP.off || !cw.isConnected) return; let spec; try { spec = JSON.parse(cw.getAttribute('data-help')); } catch (e) { return; }
  const html = helpHtml(spec); if (!html) return; const el = TIP.help = doc.createElement('div'); el.className = 'kit-help'; el.innerHTML = html; doc.body.appendChild(el); columns(el, root.innerHeight - 12);
  const c = cw.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, vw = root.innerWidth, vh = root.innerHeight, gap = 12, side = cw.closest('[data-help-side]'), left = !!side && side.getAttribute('data-help-side') === 'left' && c.left - gap - w >= 6, right = !left && (c.right + gap + w <= vw - 6 || c.left - gap - w < 6);   // data-help-side="left" on the card or around it: the explanation opens to the left where it has room
  el.style.left = Math.round(right ? Math.min(c.right + gap, Math.max(6, vw - w - 6)) : c.left - gap - w) + 'px'; el.style.top = Math.round(Math.max(6, Math.min(c.top, vh - h - 6))) + 'px'; }
function hideHelp() { clearTimeout(TIP.helpTimer); TIP.helpFor = null; if (TIP.help) { TIP.help.remove(); TIP.help = null; } }
function hideOne() { clearTimeout(TIP.timer); TIP.anchor = null; if (TIP.el) { TIP.el.remove(); TIP.el = null; } }
function hideTip() { hideOne(); hideHelp(); }
if (doc) {
  doc.addEventListener('mouseover', e => { const t = e.target; if (!t || !t.closest) return; const a = t.closest('[data-tip]'), c = t.closest('[data-help]');
    if (a !== TIP.anchor) { hideOne(); if (a && !TIP.off) { TIP.anchor = a; TIP.timer = setTimeout(() => showTip(a), TIP.wait); } }
    if (c !== TIP.helpFor) { hideHelp(); if (c && !TIP.off) { TIP.helpFor = c; TIP.helpTimer = setTimeout(() => showHelp(c), TIP.helpWait); } } });
  doc.addEventListener('mousedown', hideTip, true); doc.addEventListener('scroll', hideTip, true); doc.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  doc.documentElement.addEventListener('mouseleave', hideTip);
}
tip.hide = hideTip; tip.use = f => { TIP.resolvers.push(f); }; tip.html = tipHtml; tip.help = helpHtml; tip.show = showTip; tip.showHelp = showHelp;
Object.defineProperty(tip, 'wait', { get: () => TIP.wait, set: n => { TIP.wait = n; TIP.helpWait = Math.min(TIP.helpWait, n); } });
Object.defineProperty(tip, 'off', { get: () => TIP.off, set: b => { TIP.off = !!b; if (b) hideTip(); } });
const term = (key, label) => `<span class="term"${tip(key)}>${label == null ? esc((gloss(key) || { name: key }).name) : label}</span>`;

// ---------------------------------------------------------------------------------------------------------------- words, their symbols and their numbers
// The marking of every rules text (../WORDING.md, "Lines, signs, and symbols"):
//   **Guard**       a keyword: bold, it explains itself, and it stands behind its own symbol (its glossary entry names icon and colour).
//                   A bold word that is the name of a card shows that card; a named Burden has the Burden's weight.
//   [9]             a plain amount. [9+] and [5-]: it stands higher or lower than printed, as the rules mark it (Fight.text): green
//                   where that is better for you, red where it is worse, so an enemy's number that is higher is red. [9^]: an upgrade changed it.
//   [+2] [-4]       a change to something of yours, printed with its sign: green for more, red for less. [+4!] [-1!]: the other way round.
//   _If ...:_       the condition of a line, at its head. It ends with a colon.
//   \n              a new line; "> " at its beginning: it stands under the line before it.
// rich(text, o) returns the words as they run; lines(text, o) returns a text written in lines as a list, one effect a line, each behind its symbol.
//   o.tips: false   nothing opens from the words            o.foe    as the words read on an enemy's card
//   o.nums, o.kinds one entry for each number, in order: what opens from it (a tip) or null, and what it counts ('a': damage)
//   o.values        also the plain words Guard, Health, Effort, Nerve, coin, and Wound are set as keywords (a card's text)
//   o.sym: false    no symbols
const MARKS = /\*\*(.+?)\*\*|\[([+-]?\d+)([+\-!]?)(\^?)\]|_([^_\n]{1,200}?:)_|([\u0001\u0002])|(\n(?:> )?)|\b(Guard|Health|Effort|Nerve|coin|Wounds?)\b/g;
// the symbol a word carries in a text, or ''
function signOf(w, o) { const g = gloss(side(norm(w), o.foe)); if (g) return g.icon && g.colour ? icon(g.icon, 'sym-' + g.colour) : ''; const id = byName(w, o.foe); return !id ? '' : X().CARDS[id].type === 'burden' ? icon('burden') : o.line ? icon('card') : ''; }
function compose(text, o) { const tips = o.tips !== false, sym = o.sym !== false; let i = 0, lead = '', inIf = 0;
  const num = m => { const [, , n, k, u] = m, sg = /^[+-]/.test(n) ? n[0] : '', spec = o.nums ? o.nums[i] : null; i++; const cls = sg && (!k || k === '!') ? (sg === '+') === !k ? ' up' : ' dn' : k === (o.foe ? '+' : '-') || k === '!' ? ' dn' : k || u ? ' up' : '';
    return `<span class="n${cls}"${tips && spec ? tip(spec) : ''}>${sg === '-' ? '\u2212' + n.slice(1) : n}</span>`; };
  // a word: [its symbol, the bold word]. In a line the first word that has a symbol gives it to the line's head
  const word = w => { const k = side(norm(w), o.foe), g = gloss(k), cid = !g && tips ? byName(w, o.foe) : null; let s = sym ? signOf(w, o) : ''; if (s && o.line && !lead && !inIf) { lead = s; s = ''; }
    return [s, `<b class="kw"${!tips ? '' : g ? tip(o.foe ? 'foe:' + k : k) : cid ? tip('card:' + cid) : ''}>${/\[/.test(w) ? run(w) : esc(w)}</b>`]; };
  const piece = h => `<span class="pr">${h}</span>`, hit = (k, before) => sym && o.kinds && (o.kinds[k] === 'a' || (o.kinds[k] === 'c' && /\bdeals? $/i.test(before)));
  function run(str) { const T = []; let last = 0, h = '';
    for (const m of str.matchAll(MARKS)) { if (m[8] && !o.values) continue; if (m.index > last) T.push({ x: str.slice(last, m.index) }); last = m.index + m[0].length; T.push(m[1] != null ? { w: m[1] } : m[2] != null ? { n: m } : m[5] != null ? { c: m[5] } : m[8] ? { w: m[8] } : { r: m[6] || m[7] }); }
    if (last < str.length) T.push({ x: str.slice(last) });
    // a number, its symbol and its word are one piece, and a line never ends inside it
    for (let j = 0; j < T.length; j++) { const t = T[j], b = T[j + 1] && T[j + 1].x === ' ' ? T[j + 2] : null;
      if (t.x != null) h += esc(t.x);
      else if (t.c) { inIf++; h += `<i class="if">${run(t.c)}</i>`; inIf--; }
      else if (t.r) h += t.r === '\u0001' ? '<span class="n up txt">' : t.r === '\u0002' ? '</span>' : o.br && t.r === '\n' ? o.br : t.r === '\n' ? '<br>' : '<br><i class="fx-in"></i>';
      else if (t.n) { const k = i, N = num(t.n); if (b && b.w) { const [s, w] = word(b.w); h += piece(N + (s || ' ') + w); j += 2; } else h += hit(k, j ? T[j - 1].x || '' : '') ? piece(N + icon('fight')) : N; }
      else { const [s, w] = word(t.w); if (b && b.n) { h += piece(s + w + ' ' + num(b.n)); j += 2; } else h += s ? piece(s + w) : w; } }
    return h; }
  const h = run(String(text == null ? '' : text)); return { h, lead }; }
const rich = (s, o) => compose(s, o || {}).h;
// A text is written in lines if it has a line break, a signed number or a condition in it, or a keyword and no full stop at its end.
const lined = t => { t = String(t == null ? '' : t); return /\n|\[[+-]\d|_[^_\n]{1,200}?:_/.test(t) || (/\*\*/.test(t) && !/[.!?\u2026][\u201d\u2019")]*\s*$/.test(t)); };
// Kit.lines(G.text): one effect a line, its symbol in a column of its own. A text that is written in sentences comes back as the paragraph it is
// today, so a screen may hand every rules text to it. o: as for rich, and cls: a class for the list or the paragraph.
function lines(t, o) { o = o || {}; if (t == null || t === '') return ''; const cls = o.cls ? ' ' + o.cls : ''; if (!lined(t)) return `<p${cls ? ` class="${cls.trim()}"` : ''}>${rich(t, o)}</p>`;
  return `<ul class="fx${cls}">${String(t).split('\n').filter(l => l.trim()).map(l => { const sub = l.startsWith('> '), c = compose(sub ? l.slice(2) : l, Object.assign({}, o, { line: true })); return `<li${sub ? ' class="under"' : ''}><span class="fx-i">${c.lead || '<i></i>'}</span><span>${c.h}</span></li>`; }).join('')}</ul>`; }
// what an upgrade changed, marked for rich(): changed numbers, and sentences that are new
const SENT = /[^.!?]+[.!?]*\s*/g, NUM = /\[(-?\d+)([+\-!]?)\]/g;
function changed(base, up) { const B = base.match(SENT) || [], shape = s => s.replace(NUM, '#').trim();
  return (up.match(SENT) || []).map(s => { if (B.some(b => b.trim() === s.trim())) return s; const b = B.find(b => shape(b) === shape(s));
    if (!b) return '\u0001' + s.replace(/\s+$/, '') + '\u0002' + (/\s$/.test(s) ? ' ' : ''); const old = b.match(NUM) || []; let i = 0; return s.replace(NUM, (m, n, k) => old[i++] === m ? m : `[${n}${k}^]`); }).join(''); }

// ---- a number on a card, reckoned: what the rules say it is made of (Fight.parts), in plain words ----
const NUMBER_OF = { me: { a: 'Damage of this attack', g: 'Guard this card gives', h: 'Hex this card applies', f: 'Fear this card applies', c: 'What this Companion does' },
  foe: { a: 'Damage of the enemy’s attack', g: 'Guard the enemy gains', h: 'Hex the enemy applies', f: 'Fear', c: 'What this card does' } };
const NUMBER_IC = { a: 'fight', g: 'guard', h: 'hex', f: 'fear', c: 'companion' };
const some = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
// what a growing number counts, with the count
const COUNTED = { paid: n => `This card costs ${n} Effort`, known: n => some(n, 'Known card') + ' of this enemy', notches: n => some(n, 'enemy', 'enemies') + ' counted in this run', litany: (n, who) => who === 'foe' ? `Litany count ${n}` : some(n, 'Litany card', 'Litany cards') + ' played', wounds: n => some(n, 'Wound') + ' in your deck', woundsHand: n => some(n, 'Wound') + ' in your hand', burdensHand: n => some(n, 'Burden') + ' in your hand',
  dreadHand: n => `${n} Dread in your hand`, burdens: n => some(n, 'Burden') + ' in your deck', oaths: n => some(n, 'Oath card') + ' in your deck', companionsHand: n => some(n, 'Companion card') + ' in your hand', attacks: n => some(n, 'attack') + ' you made this round',
  played: n => some(n, 'card') + ' you played this round', nerve: n => `${n} Nerve`, missing: n => `${n} Health you are missing`, round: n => `Round ${n}`, gone: n => some(n, 'round') + ' gone by', guard: (n, who) => `${who === 'foe' ? 'The enemy’s' : 'Your'} Guard ${n}`,
  theirGuard: (n, who) => `${who === 'foe' ? 'Your' : 'The enemy’s'} Guard ${n}`, theirHex: (n, who) => `${n} Hex on ${who === 'foe' ? 'you' : 'the enemy'}`, theirBleed: (n, who) => `${n} Bleed on ${who === 'foe' ? 'you' : 'the enemy'}`, theirFear: n => `${n} Fear on the enemy`,
  reached: n => `${n} Health your attacks took this round`, held: n => `Held for ${some(n, 'round')}`, rage: n => `The enemy’s Rage ${n}`, men: n => `${n} of the band standing`, coin: n => `Your coin ${n}` };
// x: one entry of Fight.parts or Fight.now. whole: with what it has grown by (the number after "Now"); otherwise the number as the words state it.
// plain: without the notes on what happens to an attack after its number is made up (for a caller that lists those lines itself).
function numberTip(x, S, who, c, whole, plain) { const F = X(), fight = S && S.fight && S.fight.turn ? S.fight : null, K = F.def(c), rows = [['Printed on the card', String(x.base)]], notes = [];
  const add = (label, n) => rows.push([label, signed(n)]);
  for (const p of x.parts || []) switch (p.from) {
    case 'might': case 'finesse': case 'wits': case 'presence': add(`${p.from[0].toUpperCase() + p.from.slice(1)} ${p.of}`, p.n); break;
    case 'gear': add('Your gear', p.n); break;
    case 'level': { const m = who === 'foe' && fight && fight.foe.hitMod || 0; if (p.n - m) add('The enemy’s strength in this ' + (S && S.g && !S.map ? 'stretch' : 'land'), p.n - m); if (m) add('This enemy’s own', m); break; }
    case 'least': add('An enemy’s attack begins with at least 1', p.n); break;
    case 'weak': add(who === 'foe' ? 'The enemy is Weakened' : 'You are Weakened', p.n); break;
    case 'chain': add(`${some(fight ? fight.turn.attacks : 0, 'attack')} you made this round`, p.n); break;
    case 'edge': if (who === 'foe') add(p.n > 0 ? 'The enemy grew stronger in this fight' : 'Lowered for the rest of this fight', p.n);
      else { const t = fight ? fight.turn.edge : 0, f = fight ? fight.pw.edge : 0; if (t && f && t + f === p.n) { add('Raised for this round', t); add('Raised for this fight', f); } else add(f && !t ? 'Raised for this fight' : t && !f ? 'Raised for this round' : 'Raised for this round or this fight', p.n); } break;
    case 'grow': if (whole) { let n = null; try { n = F.COUNT[p.key](S, who, c); } catch (e) { n = null; } add(n != null && COUNTED[p.key] ? COUNTED[p.key](n, who) : 'What it has grown by', p.n); } break;
    case 'spares': add('The enemy never breaks or dies by its own price', p.n); break;
    case 'falter': add('The attack has faltered: half, rounded down', p.n); break;
    case 'broken': add('Broken: half', p.n); break;
    case 'wf': add(p.name, p.n); break;   // WOLFSKIN B (added line)
    case 'poppy': add('Poppy Heads, this round', p.n); break;   // EXPANSION 5b (added line)
    case 'midwife': add('Hex on the enemy (The Midwife of Skalm)', p.n); break; case 'guardMore': add('Raised for this fight', p.n); break; case 'floor': add('No attack deals less this round', p.n); break;   // EXPANSION 3C (added line)
    case 'wolf': add(who === 'foe' ? 'The enemy is a wolf' : fight && fight.ws && fight.ws.skin === 'bear' ? 'You are a bear (wolf form)' : fight && fight.ws && fight.ws.skin === 'raven' ? 'You are a raven (wolf form)' : 'You are a wolf', p.n); break; case 'wolfhalf': add('In wolf form: a quarter less', p.n); break;   // WOLFSKIN (added line)
    default: add('Something else', p.n); }
  const v = whole ? x.value : Math.max(0, x.value - (x.grown || 0)), raw = rows.reduce((t, r, i) => t + (i ? +String(r[1]).replace('\u2212', '-') : +r[1]), 0); if (raw < 0) rows.push(['It is never less than 0', '']);
  if (x.grows && !whole) notes.push('This number grows. “Now” at the foot of the card shows what it comes to.');
  // what happens to an attack after its number is made up: said, never counted in
  if (x.k === 'a' && fight && !plain) { const f = fight.foe, T = fight.turn, fx = JSON.stringify(K.fx || []);
    if (who !== 'foe') { if (T.once) notes.push(`Your next attack deals ${T.once} more. That is not counted here.`); if (f.armour && !T.pierce && !/"pierce":true/.test(fx)) notes.push(`The enemy’s Armour takes ${f.armour} off when the attack lands.`); if (f.natures.includes('bodiless') && !T.blessed && !/"holy":true/.test(fx)) notes.push('The enemy is Bodiless: the attack deals half.'); }
    else { if (T.untouched) notes.push('The enemy’s attacks deal no damage to you this round.'); else if (T.cut && !f.natures.includes('mindless')) notes.push(`${T.cut} more is taken off the enemy’s attacks this round, in all.`); } }
  return { h: (NUMBER_OF[who === 'foe' ? 'foe' : 'me'][x.k] || 'This number') + (whole ? ', now' : ''), i: NUMBER_IC[x.k], rows, sum: [whole ? 'Now' : x.grows ? 'Before it grows' : 'This card, now', String(v)], t: notes }; }

// ---------------------------------------------------------------------------------------------------------------- pictures
// Small pixel pictures are drawn on a canvas at a whole multiple of their size, without smoothing. Where the size on screen is not a
// whole multiple (a card that has risen, a window smaller than the design), the next whole multiple is drawn and fitted, so pixels stay even.
const IMGS = new Map(), KEPT = 200; let ZOOM = 1;   // the pictures loaded last, the latest at the end, and how many are kept

// ---- finished pictures
// The game shows a finished picture where there is one and the placeholder everywhere else. The finished pictures are listed by
// art/final/manifest.js (the Art Studio writes it). The page tells the kit once: Kit.finals(window.GRAVITAS_FINAL, 'path/to/art/final/').
// A picture is named '<kind>/<the game's own id>': card/strike, hero/sworn, enemy/tollmen, follower/hound, gear/arming-sword,
// place/heath (the place picture), ground/heath (the ground behind a fight there). final(name) is the one place that says whether a
// thing has a finished picture. Every picture the kit draws passes through whose() below, which finds the thing a picture is of:
//   1. The caller says so: Kit.card (always), Kit.figure(fig, mul, { of: 'hero/sworn' }), Kit.pic(kind, id, w, h, mul), Kit.pix(..., of).
//   2. The caller gave only a placeholder (Kit.figure('hedge-knight'), Kit.pix(address of a placeholder)). If one thing of the game
//      uses that placeholder, the picture is of that thing.
//   3. Several things share that placeholder (a hero and three enemies wear the same pixel figure). Then the page around the picture
//      decides: an element around it with data-of="hero/sworn"; a hover explanation around it that names the thing (the run screens'
//      tiles do) or is headed by its name; a button that chooses a hero or opens your character; or, last, the name of exactly
//      one of those things written beside the picture.
//      Where nothing says which, the placeholder stays: a wrong finished picture is worse than a placeholder.
//   A caller that shows a placeholder for something else (a person of an event, who has no finished picture) says of: false.
// A thing may have several finished pictures (the list names the others under "more"); a card always has exactly one. The rule is
// one look per thing for a whole run: the screens tell the kit which run it is, Kit.lookAt(S), and final()
// picks among the main picture and the others by a hash of the run's fixed mark and the thing's name. So an enemy, a follower or a piece of gear
// looks the same from the start of a run to its end, and may look different in the next run. With no seed (the title screen, the
// development pages) the main picture is shown. A caller may give its own key in place of the run's seed, for two of the same thing
// that should differ (a site of the map): Kit.figure(fig, mul, { of, look: key }), Kit.pic(..., key), Kit.final(name, key).
// A finished picture is painted, not pixel art. It is toned once (see "toning" below) and drawn into the canvas element whole, as large
// as the screen needs it; the style sheet lets it cover its field (kit.css: .kit-pix.final, object-fit). No halo, no whole-multiple scaling.
const FIN = { base: '', pics: {}, n: 0 }; let THINGS = null, LOOK = null;
function finals(list, base) { FIN.pics = (list && list.pictures) || {}; if (base != null) FIN.base = base; FIN.n = Object.keys(FIN.pics).length; THINGS = null;
  if (doc) doc.querySelectorAll('canvas.kit-pix').forEach(draw); return api; }
function look(seed) { const v = seed == null || seed === '' ? null : String(seed); if (v === LOOK) return api; LOOK = v; if (doc && FIN.n) doc.querySelectorAll('canvas.kit-pix').forEach(draw); return api; }
// The look of a run: its fixed mark, set when it began. S.seed is no mark: it is the dice, and changes with each roll. Every drawing of a screen says it anew, so a picture never changes between two sheets.
const lookOf = S => !S ? null : S.g ? 'g' + S.g.seed : S.map && S.map.run != null ? S.map.run : null;
function lookAt(S) { const v = lookOf(S); return v == null ? api : look(v); }
const mixed = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const OTHER_NAME = { enemy: 'foe', foe: 'enemy' };
// A rival or a pursuer whose own picture is not painted yet has a painted stand-in, the same one on a sheet, in the ledger, and in the fight (data/wanderers.js, data/ways.js: look, stand).
// The order is the one of looks() in ui/wanderers-view.js and of faceOf() in ui/ways-view.js. The name of the first that is painted, or null
function standFor(id) { const D = (root.Run && root.Run.D) || {}, r = ((D.wanderers || {}).RIVALS || []).find(x => x.foe === id), h = r ? null : ((D.ways || {}).HUNTERS || []).find(x => x.id === id), x = r || h; if (!x) return null;
  return (r ? ['figure/road-' + r.id, r.look, 'figure/' + r.stand, 'follower/' + r.stand, 'hero/' + r.stand, 'enemy/' + r.stand] : [h.look, 'figure/' + h.stand, 'enemy/' + h.stand, 'hero/' + h.stand]).filter(Boolean).find(n => final(n)) || null; }
// THE PAIRS: a character, be it one with a story of its own or one made for a pair of schools. Until hero/<id> is painted it stands there in the painting of somebody else (stand). As a wolf (hero/<id>-wolf) it has
// a painting of its own, or else the wolf that is always its own (wolf: hero/wolf-<kind>), or else the Wolfcoat's.
const heroRec = id => { const D = (root.Run && root.Run.D) || {}; return (D.heroes || {})[id] || (D.pairs || {})[id] || null; };
// The three skins of The Wolfskin that are no wolf's have a painting each, whoever wears them (hero/skin-bear, hero/skin-raven, hero/skin-old); until it is painted, the one of the card that gives the skin stands there.
const SKINS = { 'skin-bear': 'card/ws_gundrask-wolf', 'skin-raven': 'card/ws_kraddik-wolf', 'skin-old': 'card/ws_murth-wolf' };
const heroStand = id => { if (SKINS[id]) return [SKINS[id]]; const w = /^(.+)-wolf$/.exec(id), H = heroRec(w ? w[1] : id); return !H ? [] : w ? [H.wolf && H.wolf !== 'own' ? 'hero/wolf-' + H.wolf : '', 'hero/wolfcoat-wolf'] : [H.stand]; };
// name: 'enemy/tollmen' ('foe/tollmen' is the same thing). key: a caller's own key in place of the run's seed (see above).
function final(name, key) { if (!FIN.n || !name) return null; const i = name.indexOf('/'), k0 = name.slice(0, i), kind = k0 === 'foe' ? 'enemy' : k0, own = kind + name.slice(i); let p = FIN.pics[name]; if (!p && OTHER_NAME[k0]) p = FIN.pics[OTHER_NAME[k0] + name.slice(i)];
  if ((!p || !p.file) && kind === 'enemy') { const n = standFor(name.slice(i + 1)), f = n && final(n, key); return f ? Object.assign({}, f, { name: own, kind }) : null; }
  if ((!p || !p.file) && kind === 'hero') { for (const n of heroStand(name.slice(i + 1))) { const f = n && n !== own && final(n, key); if (f) return Object.assign({}, f, { name: own, kind, lent: n }); } return null; }   // THE PAIRS
  if (!p || !p.file) return null; let nth = 0; const by = key != null && key !== '' ? String(key) : LOOK;
  if (kind !== 'card' && by != null && Array.isArray(p.more) && p.more.length) { const all = [p].concat(p.more.filter(m => m && m.file)); nth = mixed(by + '|' + own) % all.length; p = all[nth]; }
  return { name: own, kind, nth, src: (p.file[0] === '/' ? '' : FIN.base) + p.file + (p.y != null ? (p.st != null ? '?t=' + p.st : '') + '#' + [p.y, p.w, p.h].join(',') : p.t != null ? '?t=' + p.t : ''), w: p.w, h: p.h, box: (root.GRAVITAS_FOCUS || {})[p.t] || null }; }
// every thing of the game that has a placeholder picture, by the address of that placeholder
function things() { if (THINGS && THINGS.art === CFG.art) return THINGS; const by = new Map(), names = {}, F = X(), D = (root.Run && root.Run.D) || {};
  const add = (src, name, called) => { if (!src) return; names[name] = called; const l = by.get(src); if (l) l.push(name); else by.set(src, [name]); };
  try { for (const id in D.heroes || {}) add(CFG.art('figure', D.heroes[id].fig), 'hero/' + id, D.heroes[id].name);
    for (const id in (F && F.FOES) || {}) add(CFG.art('figure', F.FOES[id].fig), 'enemy/' + id, F.FOES[id].name);
    for (const id in D.followers || {}) add(CFG.art('figure', D.followers[id].who), 'follower/' + id, D.followers[id].name);
    for (const id in D.gear || {}) add(CFG.art('item', D.gear[id].art, D.gear[id].tier), 'gear/' + id, D.gear[id].name);
    for (const id in D.places || {}) add(CFG.art('place', id), 'place/' + id, D.places[id].name); } catch (e) { /* a page without the data: only what is named outright is found */ }
  return THINGS = { art: CFG.art, by, names }; }
// the one thing a placeholder is the picture of ('place/heath'), or null where it is the picture of none or of several
const thing = src => { const l = things().by.get(src); return l && l.length === 1 ? l[0] : null; };
// what a thing is called: called('hero/sworn')
function called(of) { const i = String(of || '').indexOf('/'), k = of.slice(0, i), id = of.slice(i + 1), D = (root.Run && root.Run.D) || {}, F = X(), l = k === 'gear' ? D.gear : k === 'follower' ? D.followers : k === 'hero' ? { [id]: heroRec(id) } : k === 'enemy' || k === 'foe' ? F && F.FOES : k === 'place' || k === 'ground' ? D.places : k === 'card' ? F && F.CARDS : null; return (l && l[id] && l[id].name) || ''; }
// The address of the placeholder of a thing named by kind and id (for a caller that knows the thing and not its placeholder).
function placeholder(kind, id, tier) { const F = X(), D = (root.Run && root.Run.D) || {}, of = (o, k) => o && o[id] ? o[id][k] : null;
  switch (kind) { case 'card': { const c = F && F.CARDS[id]; return c && c.art != null ? CFG.art('card', c.art) : null; } case 'hero': return CFG.art('figure', (heroRec(id) || {}).fig);
    case 'enemy': case 'foe': return CFG.art('figure', of(F && F.FOES, 'fig')); case 'follower': return CFG.art('figure', of(D.followers, 'who'));
    case 'gear': { const g = (D.gear || {})[id]; return g ? CFG.art('item', g.art, g.tier) : null; } case 'place': case 'ground': return CFG.art('place', id); default: return CFG.art(kind, id, tier); } }
// The picture of a thing: { final: true, name, src, w, h } where art/final holds it, else { final: false, name, src: its placeholder }.
function picture(kind, id, key) { const name = (kind === 'foe' ? 'enemy' : kind) + '/' + id, f = final(name, key); return f ? Object.assign({ final: true }, f) : { final: false, name, src: placeholder(kind, id) || null }; }
// which of several things that share a placeholder is meant here: what the page around the picture says
function hinted(cv, list) { const has = k => k && list.includes(k) ? k : null, N = things().names, named = t => { const m = list.filter(x => N[x] && N[x] === t); return m.length === 1 ? m[0] : null; }; let k = null;
  const a = cv.closest('[data-of]:not(canvas)'); if (a && (k = has(a.getAttribute('data-of')))) return k;
  for (let t = cv.closest('[data-tip]'), n = 0; t && n < 3; t = t.parentElement && t.parentElement.closest('[data-tip]'), n++) { const v = t.getAttribute('data-tip') || ''; if (v[0] !== '{') continue;
    try { const o = JSON.parse(v); if ((k = has(o.of) || has(o.rvGear && 'gear/' + o.rvGear) || has(o.rvFollower && 'follower/' + o.rvFollower) || has(o.rvFoe && 'enemy/' + o.rvFoe) || (typeof o.h === 'string' && named(o.h)))) return k; } catch (e) { /* not a specification */ } }
  const d = cv.closest('[data-do^="hero:"]'); if (d && (k = has('hero/' + d.getAttribute('data-do').slice(5)))) return k;
  if (cv.closest('[data-do="character"]')) { const S = CFG.state && CFG.state(); if (S && S.me && (k = has('hero/' + S.me.hero))) return k; }   // the button that opens your character shows your character
  const box = (cv.closest('.kit-fig') || cv).parentElement, sheet = cv.closest('.kit-sheet'), said = [];
  if (box) box.querySelectorAll('.t-name, h2, h3, h4').forEach(n => said.push(n.textContent.trim())); if (sheet) { const h = sheet.querySelector('header h2'); if (h) said.push(h.textContent.trim()); }
  const m = list.filter(x => N[x] && said.includes(N[x])); return m.length === 1 ? m[0] : null; }
function whose(cv) { if (!FIN.n) return null; const of = cv.dataset.of, key = cv.dataset.look; if (of) return of === '-' ? null : final(of, key); const list = things().by.get(cv.dataset.src); if (!list) return null;
  if (list.length === 1) return final(list[0], key); if (!list.some(n => final(n))) return null; const k = hinted(cv, list); return k ? final(k, key) : null; }
// ---- toning
// A painted picture is drawn towards the interface's own colours once, when it is first shown, into a canvas of its own, and every
// place that shows it is drawn from that copy: wide bright areas are turned down, white becomes aged paper, black becomes the ink of
// the cards, and a thin warm wash lies over all. Only drawing and blending: no point of a picture is read back, so it works for a page
// opened from a file, and nothing is filtered while the game runs. (The recipes are the frame drafts': drafts/frames/frames.js, level 2,
// and frames2.js, the stronger ground.)
const INK = '#0c0e12', PAPER = '#e6d9ba', WASH = '#1b150d';
const blank = (w, h) => { const c = doc.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const lay = (g, op, colour, a) => { g.globalCompositeOperation = op; g.globalAlpha = a == null ? 1 : a; g.fillStyle = colour; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
const grey = v => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})`; };
// Where a picture is bright over a wide area (a sky, snow, bare paper) it is turned down; where it is dark it is left alone. The picture
// is drawn very small (its brightness on a coarse grid), turned to grey, cut off below t, inverted and spread out again: a sheet of
// gain between 1 (dark places) and 1 - k * (1 - t) (white places), by which the picture is multiplied.
function gainSheet(src, k, t, grid) { let w = src.width, h = src.height, cur = src; const small = Math.max(4, grid || 10);
  while (Math.max(w, h) > small) { w = Math.max(1, Math.ceil(w / 2)); h = Math.max(1, Math.ceil(h / 2)); const n = blank(w, h), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, w, h); cur = n; }
  const g = cur.getContext('2d'); lay(g, 'saturation', '#808080'); lay(g, 'lighten', grey(t)); lay(g, 'difference', '#ffffff'); lay(g, 'lighter', grey(t)); lay(g, 'source-over', '#ffffff', 1 - k);
  while (Math.max(w, h) < 160) { w *= 2; h *= 2; const n = blank(w, h), q = n.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cur, 0, 0, w, h); cur = n; }
  return cur; }
function turnDown(g, k, t, grid) { const m = gainSheet(g.canvas, k, t, grid); g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, g.canvas.width, g.canvas.height); g.globalCompositeOperation = 'source-over'; }
const TONES = {
  // every painted picture: wide bright areas down, whites to paper, a thin warm wash, blacks to the ink of the interface
  2: g => { turnDown(g, .42, .36); lay(g, 'saturation', '#808080', .08); lay(g, 'multiply', PAPER); lay(g, 'source-over', WASH, .06); lay(g, 'lighten', INK); },
  // the ground behind a fight: turned down hard where it is bright, greyed, flattened with the stage's own dark, and darkened, so that it recedes. One rule for every place.
  g: g => { turnDown(g, .74, .18, 14); lay(g, 'saturation', '#808080', .3); lay(g, 'multiply', '#c2bcae'); lay(g, 'source-over', '#0f1115', .15); lay(g, 'lighten', INK); lay(g, 'saturation', '#808080', .42); lay(g, 'source-over', '#0f1115', .3); lay(g, 'multiply', '#c4c1ba'); },
  // a fighter who is down: the same picture without its colour, dark
  x: g => { lay(g, 'saturation', '#808080', .9); lay(g, 'multiply', '#a4a7af'); lay(g, 'lighten', INK); },
  // a bright pixel ground where its points cannot be read (a page opened from a file): turned down where it is bright, as dusked() does
  d: g => { turnDown(g, .76, .1, 12); },
};
// Toning takes a few thousandths of a second for a picture. So that a screen with many new pictures (a whole deck) does not stall, no
// more than BUDGET of it is done between two frames: the pictures left over stay dark for a frame or two and are drawn then.
const BAKE = { spent: 0, raf: 0, wait: new Set(), n: 0, ms: 0, most: 0, BUDGET: 6 };
function pump() { BAKE.raf = 0; BAKE.spent = 0; const l = [...BAKE.wait]; BAKE.wait.clear(); for (const c of l) if (c.isConnected) draw(c); }
function toned(r, level) { const key = String(level), f = TONES[key]; if (!f) return own(r); r.tones = r.tones || {}; if (r.tones[key]) return r.tones[key];
  const t0 = root.performance.now(), w = r.img.naturalWidth, h = r.img.naturalHeight, s = Math.min(1, 1280 / Math.max(w, h)), c = blank(w * s, h * s), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; whole(g, r, c.width, c.height); f(g); r.tones[key] = c;
  const ms = root.performance.now() - t0; BAKE.spent += ms; BAKE.n++; BAKE.ms += ms; BAKE.most = Math.max(BAKE.most, ms); if (!BAKE.raf) BAKE.raf = root.requestAnimationFrame(pump); return c; }
// A picture shown much smaller than it was painted is made smaller by halves, and each half is kept: a browser that shrinks it in one step may
// skip most of its points, and a painting then looks like coarse pixels. k: how large it is wanted, as a part of its full size.
function smaller(r, key, src, k) { r.half = r.half || {}; const l = r.half[key] = r.half[key] && r.half[key][0] === src ? r.half[key] : [src]; let i = 0;
  while (k <= .5 && Math.min(l[i].width, l[i].height) > 48) { if (!l[i + 1]) { const c = blank(l[i].width / 2, l[i].height / 2), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.drawImage(l[i], 0, 0, c.width, c.height); l[i + 1] = c; } i++; k *= 2; }
  return l[i]; }
const toneOf = cv => cv.dataset.tone != null && cv.dataset.tone !== '' ? cv.dataset.tone : cv.dataset.fx === 'dusk' ? 'g' : CFG.tone;
// A finished picture takes its field. The figure it stands in becomes a panel (kit.css). The canvas holds the picture whole (or, in a
// frame that showed the head of a pixel figure, its head and shoulders), no larger than the screen needs; data-flip="1" mirrors it.
function finish(cv, f) { const r = load(f.src), box = cv.parentNode;
  if (cv._final !== f.src) { cv._final = f.src; cv._key = null; cv._drawn = false; cv.classList.remove('whole', 'fx-live'); cv.classList.add('final', 'final-' + f.kind);
    if (box && box.classList) { box.classList.remove('noart'); if (box.classList.contains('kit-fig')) { box.classList.add('final'); const bw0 = box.offsetWidth; box.classList.toggle('slight', bw0 > 0 && bw0 < 110); box.classList.toggle('mid', bw0 >= 110 && bw0 < 190); const hc = cv.previousElementSibling; if (hc && hc.classList.contains('kit-halo')) hc.remove(); } }
    cut(cv); }
  const level = toneOf(cv), iw = r.img.naturalWidth, ih = r.img.naturalHeight, cw = cv.offsetWidth, ch = cv.offsetHeight, person = f.kind === 'hero' || f.kind === 'enemy', head = cw > 0 && ((cv.classList.contains('cut') && person) || (cv.dataset.cut === 'head' && (person || (f.kind === 'follower' && ih > iw))));
  const wide = cw > 0 && ch > 0 && !!box && !!box.classList && box.classList.contains('k-scene') && box.classList.contains('wide');   // runs out into the window: the fade is painted into the picture, so that no edge of a mask can show
  let sx = 0, sy = 0, sw = iw, sh = ih; if (head) { sw = iw / 1.45; sh = Math.min(ih, sw * ch / cw); sx = (iw - sw) / 2; sy = .2 * (ih - sh); if (f.box) { sx = iw * hold(f.box[0], f.box[2], sw / iw); sy = ih * hold(f.box[1], f.box[3], sh / ih, true); } }
  else if (wide) { const r = Math.max(cw / iw, ch / ih); sw = Math.min(iw, cw / r); sh = Math.min(ih, ch / r); const b = f.box || [.5, .5, .5, .5]; sx = iw * hold(b[0], b[2], sw / iw); sy = ih * hold(b[1], b[3], sh / ih, true); }
  else if (f.box && cw && ch && !cv.closest('.c-win')) aim(cv, f.box, cw / iw, ch / ih);
  // as large as it is seen: the field covered, at the density of the screen and the size of the window (a card may rise to about 1.36)
  const dpr = root.devicePixelRatio || 1, grow = cv.closest('.c-win') ? 1.36 : 1, need = cw && ch ? Math.max(cw / sw, ch / sh) * dpr * ZOOM * grow : 1, k = Math.min(1, Math.max(need, 64 / Math.max(sw, sh))), bw = Math.max(1, Math.round(sw * k)), bh = Math.max(1, Math.round(sh * k));
  const ed = box && box.dataset ? box.dataset.ed || '' : '', key = [f.src, level, cv.dataset.flip || '', bw, bh, Math.round(sx), Math.round(sy), ed, wide ? 'fade' : ''].join('|'); if (cv._key === key) return;
  if (TONES[String(level)] && !(r.tones && r.tones[String(level)]) && BAKE.spent > BAKE.BUDGET) { BAKE.wait.add(cv); cv.width = cv.height = 2; return; }
  const full = toned(r, level), src = smaller(r, String(level), full, bw * iw / (sw * (full.width || iw))), q = (src.width || iw) / iw; cv.width = bw; cv.height = bh; const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (cv.dataset.flip === '1') { g.translate(bw, 0); g.scale(-1, 1); } g.drawImage(src, sx * q, sy * q, sw * q, sh * q, 0, 0, bw, bh); if (ed && root.EditionLook) root.EditionLook.paint(ed, g, bw, bh, f.src); if (wide) fade(g, bw, bh); cv._key = key; }
function fade(g, w, h) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; for (const [x, y, stops] of [[w, 0, [[0, 0], [.02, 0], [.12, .14], [.28, .5], [.44, .87], [.56, 1], [1, 1]]], [0, h, [[0, 1], [.56, 1], [.8, .5], [.98, 0], [1, 0]]]]) { const l = g.createLinearGradient(0, 0, x, y); for (const [at, a] of stops) l.addColorStop(at, `rgba(0, 0, 0, ${a})`); g.fillStyle = l; g.fillRect(0, 0, w, h); } g.globalCompositeOperation = 'source-over'; }
// Where a picture is cut, its figure stays in view (GRAVITAS_FOCUS, data/focus.js: where the figure stands, in thousandths). a, b: from where to where it stands; part: how much
// of the picture is seen, both of 1. A figure that fits stands in the middle; of one that does not, the upper part is shown (top), or its middle. Returns where the cut begins.
function hold(a, b, part, top) { a /= 1000; b /= 1000; const s = top && b - a > part * .94 ? a - part * .05 : (a + b - part) / 2; return Math.max(0, Math.min(1 - part, s)); }
function aim(cv, b, kx, ky) { const k = Math.max(kx, ky), px = kx / k, py = ky / k, at = (s, part) => part > .995 ? 50 : Math.round(1000 * s / (1 - part)) / 10; let x = at(hold(b[0], b[2], px), px); if (cv.dataset.flip === '1') x = 100 - x; const p = `${x}% ${at(hold(b[1], b[3], py, true), py)}%`; if (cv._aim !== p) { cv._aim = p; cv.style.objectPosition = p; } }
// A frame around a picture may show only a part of its field (a tile that showed the head of a pixel figure). A finished picture
// covers what is seen: where less than three quarters of the field is inside the frame, the picture fills the frame instead.
function cut(cv) { let p = cv.parentElement, frame = null; for (let n = 0; p && n < 3 && !frame; n++, p = p.parentElement) { if (p.classList.contains('kit-fig') || p.classList.contains('c-win')) return; const o = root.getComputedStyle(p); if (o.overflowX === 'hidden' || o.overflowY === 'hidden') frame = p; }
  if (!frame || !cv.offsetWidth) return; const r = cv.getBoundingClientRect(), c = frame.getBoundingClientRect(); if (!r.width || !c.width) return;
  const seen = Math.max(0, Math.min(r.right, c.right) - Math.max(r.left, c.left)) * Math.max(0, Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top)); if (seen >= .75 * r.width * r.height) return;
  const k = r.width / cv.offsetWidth; cv._was = [cv.style.width, cv.style.height, cv.style.margin]; cv.style.width = c.width / k + 'px'; cv.style.height = c.height / k + 'px'; cv.style.margin = `${(c.top - r.top) / k}px 0 0 ${(c.left - r.left) / k}px`; cv.classList.add('cut'); }
function unfinish(cv) { cv._final = null; cv._aim = null; cv.style.objectPosition = ''; cv._key = null; BAKE.wait.delete(cv); cv.className = cv.className.replace(/\b(final(-\w+)?|cut)\b/g, '').replace(/\s+/g, ' ').trim(); cv.style.backgroundImage = ''; if (cv._was) { cv.style.width = cv._was[0]; cv.style.height = cv._was[1]; cv.style.margin = cv._was[2]; cv._was = null; }
  const box = cv.parentNode; if (box && box.classList) { box.classList.remove('final', 'slight', 'mid');   // a figure that stood as a panel stands free again, with its outline
    if (box.classList.contains('kit-fig') && doc && !(cv.previousElementSibling && cv.previousElementSibling.classList.contains('kit-halo'))) { const hc = doc.createElement('canvas'); hc.className = 'kit-halo'; hc.width = hc.height = 1; hc.setAttribute('aria-hidden', 'true'); box.insertBefore(hc, cv); } } }
// The web pack lays several pictures on one sheet (pack-web.py), because a page there may hold only so many files. Such a picture's
// address ends in '#y,w,h': the sheet is loaded once, and the picture is the part of it that begins y points down. Its `img` is then
// no image but { naturalWidth, naturalHeight, sheet, y }, and whole() draws it.
// Every picture kept costs memory (as a file, and once more for each size and tone it is drawn in), and a long game shows many hundreds. The ones
// not asked for the longest are let go. What stands on the screen stays there: it was drawn into a canvas of its own.
function forget() { let over = IMGS.size - KEPT; for (const [src, r] of IMGS) { if (over <= 0) return; if (r.ok === null || r.wait.size) continue; IMGS.delete(src); over--;
  for (const c of [...Object.values(r.tones || {}), ...Object.values(r.half || {}).flat()]) if (c && c !== r.img && c.getContext) c.width = c.height = 0; r.tones = r.half = null; } }
function load(src) { let r = IMGS.get(src); if (r) { IMGS.delete(src); IMGS.set(src, r); return r; } r = { img: null, ok: null, wait: new Set(), then: null }; IMGS.set(src, r); if (IMGS.size > KEPT) forget();
  const done = ok => { r.ok = ok; r.wait.forEach(draw); r.wait.clear(); const l = r.then; r.then = null; if (l) l.forEach(f => f()); }, at = src.indexOf('#');
  if (at > 0) { const [y, w, h] = src.slice(at + 1).split(',').map(Number), s = load(src.slice(0, at)); r.img = { naturalWidth: w, naturalHeight: h, sheet: s.img, y };
    if (s.ok === null) (s.then = s.then || []).push(() => done(s.ok)); else r.ok = s.ok; return r; }
  // (decoded before it is drawn, so that the first drawing of a painted picture does not wait for it)
  r.img = new Image(); r.img.onload = () => { if (r.img.decode) r.img.decode().then(() => done(true), () => done(true)); else done(true); }; r.img.onerror = () => done(false); r.img.src = src; return r; }
// Draws a loaded picture whole into a field dw by dh. A part of a sheet that is made smaller is cut out first, so that no point of its
// neighbour on the sheet is mixed into its edge.
function whole(g, r, dw, dh) { const i = r.img; if (!i.sheet) return g.drawImage(i, 0, 0, dw, dh); const w = i.naturalWidth, h = i.naturalHeight;
  if (dw === w && dh === h) return g.drawImage(i.sheet, 0, i.y, w, h, 0, 0, w, h); const c = blank(w, h); c.getContext('2d').drawImage(i.sheet, 0, i.y, w, h, 0, 0, w, h); g.drawImage(c, 0, 0, dw, dh); }
const own = r => { if (!r.img.sheet) return r.img; if (!r.own) { r.own = blank(r.img.naturalWidth, r.img.naturalHeight); whole(r.own.getContext('2d'), r, r.own.width, r.own.height); } return r.own; };
// What never changes is drawn into the picture once. A CSS filter on the element would do the same work again for every frame of
// every animation near it, which is what made the fight screen slow.
//   data-fx="dusk": a bright picture is darkened where it is bright, so that figures and cards stand out before it. The local
//   brightness is taken on a coarse grid and spread widely (a third of the width, half of the height); the brighter it is, the
//   more the picture is turned down there. Where the browser will not let a picture's points be read (a page opened from a
//   file), the picture gets the class fx-live and the style sheet may run a filter on it instead.
const GAIN = [1, 1, .8, .65, .54, .45, .39, .34, .3, .27, .24];
function dusked(r) { if (r.dusk !== undefined) return r.dusk; const w = r.img.naturalWidth, h = r.img.naturalHeight; r.dusk = null;
  try { const c = doc.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); whole(g, r, w, h); const d = g.getImageData(0, 0, w, h), p = d.data;
    const gw = Math.min(w, 48), gh = Math.min(h, 24), num = new Float64Array(gw * gh), den = new Float64Array(gw * gh);
    for (let y = 0; y < h; y++) { const gy = Math.min(gh - 1, Math.floor(y * gh / h)); for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = p[i + 3] / 255, k = gy * gw + Math.min(gw - 1, Math.floor(x * gw / w)); num[k] += (.2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2]) / 255 * a; den[k] += a; } }
    const blur = (src, n, m, sig, across) => { const out = new Float64Array(src.length), wt = []; for (let k = 0; k < n; k++) wt.push(Math.exp(-k * k / (2 * sig * sig)));
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let v = 0; for (let q = 0; q < n; q++) v += src[across ? j * n + q : q * m + j] * wt[Math.abs(q - i)]; out[across ? j * n + i : i * m + j] = v; } return out; };
    const N = blur(blur(num, gw, gh, .3 * gw, true), gh, gw, .5 * gh, false), D = blur(blur(den, gw, gh, .3 * gw, true), gh, gw, .5 * gh, false), lum = new Float64Array(gw * gh); for (let k = 0; k < lum.length; k++) lum[k] = D[k] > 0 ? N[k] / D[k] : 0;
    for (let y = 0; y < h; y++) { const fy = Math.max(0, Math.min(gh - 1, (y + .5) * gh / h - .5)), y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0;
      for (let x = 0; x < w; x++) { const fx = Math.max(0, Math.min(gw - 1, (x + .5) * gw / w - .5)), x0 = Math.floor(fx), x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0;
        const v = (lum[y0 * gw + x0] * (1 - tx) + lum[y0 * gw + x1] * tx) * (1 - ty) + (lum[y1 * gw + x0] * (1 - tx) + lum[y1 * gw + x1] * tx) * ty, t = Math.max(0, Math.min(1, v)) * 10, k = Math.min(9, Math.floor(t)), gain = GAIN[k] + (t - k) * (GAIN[k + 1] - GAIN[k]), i = (y * w + x) * 4;
        p[i] *= gain; p[i + 1] *= gain; p[i + 2] *= gain; } }
    g.putImageData(d, 0, 0); r.dusk = c; } catch (e) { try { r.dusk = toned(r, 'd'); } catch (e2) { r.dusk = null; } }
  return r.dusk; }
// A figure's outline (2 points wide, in the bronze of the frames) and the shadow it throws, on a canvas of their own behind it.
const HALO = 34, HALO_BELOW = 46;   // room for them around the figure, in points: at the sides and above, and below
function halo(hc, img, cv, on) { const mul = +cv.dataset.mul || 1, W = img.naturalWidth * mul, H = img.naturalHeight * mul, s = Math.max(1, Math.min(4, on / mul)), key = `${img.src}|${W}|${H}|${s.toFixed(2)}`; if (hc._key === key) return; hc._key = key;
  const cw = Math.ceil((W + 2 * HALO) * s), ch = Math.ceil((H + HALO + HALO_BELOW) * s); hc.width = cw; hc.height = ch; hc.style.cssText = `left:${-HALO}px;top:${-HALO}px;width:${cw / s}px;height:${ch / s}px`;
  const t = doc.createElement('canvas'); t.width = cw; t.height = ch; const tg = t.getContext('2d'); tg.imageSmoothingEnabled = false; tg.drawImage(img, HALO * s, HALO * s, W * s, H * s);
  tg.globalCompositeOperation = 'source-in'; tg.fillStyle = (root.getComputedStyle(hc).getPropertyValue('--accd') || '').trim() || '#7a6238'; tg.fillRect(0, 0, cw, ch);
  const o = doc.createElement('canvas'); o.width = cw; o.height = ch; const og = o.getContext('2d'), d = 2 * s; for (const dx of [-d, 0, d]) for (const dy of [-d, 0, d]) og.drawImage(t, dx, dy);
  const g = hc.getContext('2d'); g.clearRect(0, 0, cw, ch); g.shadowColor = 'rgba(0, 0, 0, .7)'; g.shadowBlur = 18 * s; g.shadowOffsetY = 10 * s; g.drawImage(o, 0, 0); }
function draw(cv) { if (!cv.isConnected) return; const f = whose(cv);
  if (f) { const q = load(f.src); if (q.ok === null) { q.wait.add(cv); return; } if (q.ok) return finish(cv, f); }   // a finished picture that does not load: the placeholder
  if (cv._final || cv.classList.contains('final') || (cv.parentNode && cv.parentNode.classList && cv.parentNode.classList.contains('kit-fig') && cv.parentNode.classList.contains('final'))) unfinish(cv);
  const src = cv.dataset.src, r = src ? load(src) : { ok: false }; if (r.ok === null) { r.wait.add(cv); return; }
  const hc = cv.previousElementSibling && cv.previousElementSibling.classList.contains('kit-halo') ? cv.previousElementSibling : null;
  if (!r.ok) { if (cv.parentNode) { cv.parentNode.classList.add('noart'); if (hc) hc.remove(); cv.remove(); } return; }
  const sw = r.img.naturalWidth, sh = r.img.naturalHeight, dpr = root.devicePixelRatio || 1, on = cv.getBoundingClientRect().width * dpr / sw, m = Math.max(on, (+cv.dataset.mul || 1) * ZOOM * dpr), b = Math.max(1, Math.min(10, Math.ceil(m - .02)));
  if (cv.width !== sw * b || cv.height !== sh * b || !cv._drawn) { let from = r.img; if (cv.dataset.fx === 'dusk') { const k = dusked(r); if (k) from = k; cv.classList.toggle('fx-live', !k); }
    cv.width = sw * b; cv.height = sh * b; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(from, 0, 0, sw * b, sh * b); cv._drawn = true; }
  cv.classList.toggle('whole', Math.abs(on - b) < .02); if (hc && on > 0) halo(hc, r.img, cv, on); }
function paint(el) { if (!el || el.nodeType !== 1) return; if (el.matches('canvas.kit-pix')) draw(el); else el.querySelectorAll('canvas.kit-pix').forEach(draw); }
if (doc && root.MutationObserver) {
  new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) paint(n); }).observe(doc.documentElement, { childList: true, subtree: true });
  doc.addEventListener('transitionend', e => { if (e.propertyName === 'transform' || e.propertyName === 'scale') paint(e.target); }, true);
}
// A picture w × h points large, shown at a multiple. src: the address of the placeholder. of: the thing it is a picture of
// ('gear/arming-sword'), where the caller knows; its finished picture is shown in the same field when there is one.
const pix = (src, w, h, mul, cls, fx, of, key) => `<canvas class="kit-pix${cls ? ' ' + cls : ''}" data-src="${esc(src || '')}" data-mul="${mul}"${fx ? ` data-fx="${fx}"` : ''}${of ? ` data-of="${esc(of)}"` : of === false ? ' data-of="-"' : ''}${key != null && key !== '' ? ` data-look="${esc(key)}"` : ''} width="${w}" height="${h}" style="width:${w * mul}px;height:${h * mul}px"></canvas>`;
// the same for a thing named by kind and id: Kit.pic('gear', 'arming-sword', 96, 96, .5)
const pic = (kind, id, w, h, mul, cls, fx, key) => pix(placeholder(kind, id), w, h, mul, cls, fx, (kind === 'foe' ? 'enemy' : kind) + '/' + id, key);
// A standing figure, 96 × 128 points. id: the placeholder figure. o.of: whose figure it is ('hero/sworn', 'enemy/tollmen'): a painted
// figure then stands in the same field as a panel. o.of: false: a placeholder and nothing else. o.look: a key of the caller's own to choose among several pictures. Without a picture: an empty niche.
// o.flip: a painted figure is shown mirrored (every figure is painted turned a little to the left; the player's stands on the left of the stage and faces the enemy).
// o.name: true (the thing's own name) or a name; o.base: markup of the caller's own instead. A painted figure then stands on a base that carries it, flush
// with the frame, 36 points high under a large figure and 26 under a medium one (the caller leaves that room under the figure). A pixel figure has no base.
function figure(id, mul, o) { o = o || {}; mul = mul || 2; const w = o.w || 96, h = o.h || 128, src = o.src !== undefined ? o.src : id == null ? null : CFG.art('figure', id), fin = o.of ? final(o.of, o.look) : null;
  // box: [width, height] of the field a painted figure fills, at any size (a pixel figure keeps to its whole multiple)
  const bw = fin && o.box ? o.box[0] : w * mul, bh = fin && o.box ? o.box[1] : h * mul;
  const base = o.base != null ? o.base : o.name === true ? esc(called(o.of)) : o.name ? esc(o.name) : '';
  return `<span class="kit-fig${src || fin ? '' : ' noart'}${fin ? ' final' : ''}${base ? ' named' : ''}${o.cls ? ' ' + o.cls : ''}" style="width:${bw}px;height:${bh}px">${base ? `<span class="kf-base">${base}</span>` : ''}${src || fin ? (fin ? '' : '<canvas class="kit-halo" width="1" height="1" aria-hidden="true"></canvas>') + pix(src, w, h, mul, '', '', o.of, o.look).replace('<canvas ', fin && o.flip ? '<canvas data-flip="1" ' : '<canvas ') : ''}</span>`; }

// ---- tiles and plates
// The stones of a rarity, as the card's foot has them: a stone between two studs (legendary), a stone in the four mythic colours between two small ones (mythic). side: 'l' or 'r', the small stone of that side.
const RARE = ['#a3a9b3', '#6fa8f2', '#f2c44e', '#f06a2a', '#a8a03c'], n2 = v => +(+v).toFixed(2);
function facet(t, cx, cy, h, side) { const mix = (a, b, p) => `color-mix(in srgb, ${a} ${Math.round(p * 100)}%, ${b})`, mc = side === 'l' ? 'var(--m1)' : 'var(--m4)', g = side ? [mix(mc, '#fff', .6), mix(mc, '#fff', .8), mix(mc, '#000', .7), mix(mc, '#000', .5)] : t === 4 ? [mix('var(--m1)', '#fff', .72), 'var(--m2)', 'var(--m3)', 'var(--m4)'] : [mix(RARE[t], '#fff', .55), RARE[t], mix(RARE[t], '#000', .76), mix(RARE[t], '#000', .5)], o = h + 1.3;
  return `<path d="M${cx} ${n2(cy - o)}L${n2(cx + o)} ${cy}L${cx} ${n2(cy + o)}L${n2(cx - o)} ${cy}Z" fill="#06070a"/><path d="M${cx} ${n2(cy - h)}L${n2(cx - h)} ${cy}H${cx}Z" fill="${g[0]}"/><path d="M${cx} ${n2(cy - h)}L${n2(cx + h)} ${cy}H${cx}Z" fill="${g[1]}"/><path d="M${n2(cx - h)} ${cy}L${cx} ${n2(cy + h)}V${cy}Z" fill="${g[2]}"/><path d="M${n2(cx + h)} ${cy}L${cx} ${n2(cy + h)}V${cy}Z" fill="${g[3]}"/>`; }
function stones(t) { const h = t === 4 ? 7 : 6.5; let x = '';
  if (t === 3) x += [-1, 1].map(d => `<path class="stud" d="M${n2(d * (h + 8))} -2.7l2.7 2.7l-2.7 2.7l-2.7-2.7Z"/>`).join('');
  if (t === 4) x += `<path d="M${n2(-h - 16)} 0L0 ${n2(-h - 3.4)}L${n2(h + 16)} 0L0 ${n2(h + 3.4)}Z" fill="#14110d" stroke="#8a7a3a" stroke-width=".7"/>` + facet(4, n2(-h - 8.6), 0, 3.2, 'l') + facet(4, n2(h + 8.6), 0, 3.2, 'r');
  return x + facet(t, 0, 0, h); }
// A thing as a square tile, and always an element: its finished picture where there is one (a person cut to head and shoulders), else
// its placeholder, else a plain tile: gear with the sign of its slot, a follower with the sign of one, anything else with its first letter. The tile is ruled in the colour of its rarity: one struck rule,
// a black line outside, a dark line against the picture; a legendary has a boss at each corner and its stone between two studs in the
// lower rule, a mythic a tarnished rule, a second line in the mythic colours, corner stones and its long stone.
// kind: 'gear' | 'follower' | 'hero' | 'enemy' | 'place'. o.size: the side in points (96; under 70 the small cut). o.tier: the rarity (read from
// the data for gear and followers). o.name: the name, where the data does not hold the thing. o.look: see Kit.final. o.cls, o.attrs: for the element.
const SLOT_SIGN = { hand: 'hand', off: 'guard', body: 'mail', feet: 'feet', charm: 'charm', pack: 'pack' };   // gear without a picture shows the sign of its slot
function tile(kind, id, o) { o = o || {}; const D = (root.Run && root.Run.D) || {}, F = X(), k = kind === 'foe' ? 'enemy' : kind, rec = (k === 'gear' ? D.gear : k === 'follower' ? D.followers : k === 'hero' ? { [id]: heroRec(id) } : k === 'enemy' ? F && F.FOES : k === 'place' ? D.places : null) || {}, R = rec[id] || {};
  const s = o.size || 96, sm = s < 70, t = Math.max(0, Math.min(4, o.tier != null ? o.tier : R.tier || 0)), name = o.name || R.name || '', of = k + '/' + id, fin = id != null && final(of, o.look), src = fin || id == null ? null : placeholder(k, id, t), inn = sm ? 2 : 3, w = s - 2 * inn, person = k === 'follower' || k === 'hero' || k === 'enemy';
  const pic = fin ? pix('', w, w, 1, '', '', of, o.look).replace('<canvas ', person ? '<canvas data-cut="head" ' : '<canvas ')
    : src && person ? `<span class="tp" style="left:${n2(-21 * w / 54)}px;top:${n2(-8 * w / 54)}px">${pix(src, 96, 128, n2(w / 54), '', '', false)}</span>`
    : src ? pix(src, k === 'place' ? 364 : 96, k === 'place' ? 150 : 96, n2(k === 'place' ? w / 150 : w / 96), k === 'place' ? 'tpl' : '', '', false) : k === 'gear' && SLOT_SIGN[R.slot] || k === 'follower' ? `<b class="tl-sign">${icon(k === 'gear' ? SLOT_SIGN[R.slot] : id === 'hound' ? 'hound' : 'companion')}</b>` : `<b class="tl-letter">${esc((String(name).replace(/^(the|a|an)\s+/i, '')[0] || '?').toUpperCase())}</b>`;
  const C = ['a', 'b', 'c', 'd'], more = t === 3 ? C.map(c => `<i class="cb ${c}"></i>`).join('') + `<svg class="st" width="44" height="16" viewBox="-22 -8 44 16"><path class="bed" d="M-20 0L-13.5-6.5H13.5L20 0L13.5 6.5H-13.5Z"/>${stones(3)}</svg>`
    : t === 4 ? '<i class="opal"></i>' + C.map(c => `<svg class="cs ${c}" width="10" height="10" viewBox="0 0 10 10">${facet(4, 5, 5, 3.3, c === 'a' || c === 'c' ? 'l' : 'r')}</svg>`).join('') + `<svg class="st" width="56" height="22" viewBox="-28 -11 56 22">${stones(4)}</svg>` : '';
  return `<span class="kit-tile r${t} k-${k}${sm ? ' z-s' : ''}${fin || src ? '' : ' none'}${o.cls ? ' ' + o.cls : ''}" style="--s:${s}px"${o.attrs ? ' ' + o.attrs : ''}><span class="win">${pic}<i class="ov"></i></span>${more}</span>`; }
// A place in the Plate frame: its picture (finished, else the placeholder) w × h points large, in a bronze bar with a dark line against
// the picture. o.name: true (the place's own name) or a name: the frame then stands on a base that carries it. o.cls, o.attrs.
// A caller may know somebody only by the figure of the placeholders ('figure', 'poacher'). Where that figure has no painting of its own, the painting of
// whoever it stands for is meant: the enemy, the character or the follower of the same id, else the only one who has that figure.
function behind(id) { if (final('figure/' + id)) return null; for (const k of ['enemy/', 'hero/', 'follower/']) if (final(k + id)) return k + id; const l = (things().by.get(CFG.art('figure', id)) || []).filter(n => final(n)); return l.length === 1 ? l[0] : null; }
function plate(kind, id, w, h, o) { o = o || {}; const who = kind === 'figure' && FIN.n ? behind(id) : null; if (who) { kind = who.slice(0, who.indexOf('/')); id = who.slice(who.indexOf('/') + 1); }
  const k = kind === 'foe' ? 'enemy' : kind, of = k + '/' + id, fin = final(of, o.look), src = fin ? null : placeholder(k, id), m = Math.min(w, h) < 110 ? 3 : Math.min(w, h) < 190 ? 6 : 9, iw = w - 2 * m, ih = h - 2 * m, name = o.name === true ? called(of) : o.name || '';
  const pw = k === 'place' ? 364 : 96, ph = k === 'place' ? 150 : k === 'gear' ? 96 : 128, mul = n2(Math.max(iw / pw, ih / ph));
  return `<span class="kit-plate${m === 3 ? ' slight' : m === 6 ? ' mid' : ''}${name ? ' named' : ''}${fin || src ? '' : ' none'}${o.cls ? ' ' + o.cls : ''}" style="width:${w}px;height:${h}px"${o.attrs ? ' ' + o.attrs : ''}><span class="win">${fin ? pix('', iw, ih, 1, '', '', of, o.look) : src ? `<span class="tp" style="left:${n2((iw - pw * mul) / 2)}px;top:${n2((ih - ph * mul) / 2)}px">${pix(src, pw, ph, mul, '', '', false)}</span>` : ''}<i class="ov"></i></span>${name ? `<span class="kf-base">${esc(name)}</span>` : ''}</span>`; }

// ---- the picture of a window ----
// It always stands at the window's top right. Somebody (an enemy, a figure, a character, a follower) stands there whole, in the golden frame. A place or an event lies larger,
// reaches into the corner, and runs out into the window towards the words and downwards: such a picture may be cut. The styles (.k-scene, run-view.css) keep the words clear of
// it, and artFit (run-view.js) takes it smaller where the window would not fit the screen. '' where nothing is painted.
const WHOLE = { enemy: 2 / 3, hero: 2 / 3, figure: 624 / 864, follower: 1 };
function scene(of, key) { if (!of) return ''; const i = of.indexOf('/'); if (of.slice(0, i) === 'figure' && FIN.n) of = behind(of.slice(i + 1)) || of; const f = final(of, key); if (!f) return ''; const r = WHOLE[f.kind];
  return `<div class="k-scene ${r ? 'who' : 'wide'}"${r ? ` style="--r:${r.toFixed(4)}"` : ''} aria-hidden="true">${r ? pix('', Math.round(300 * r), 300, 1, '', '', of, key) : pix('', 700, 479, 1, '', '', of, key)}</div>`; }

// ---------------------------------------------------------------------------------------------------------------- the card
const TYPE = { attack: ['Attack', 'fight'], guard: ['Guard', 'guard'], trick: ['Trick', 'trick'], curse: ['Curse', 'hex'], companion: ['Companion', 'companion'], burden: ['Burden', 'burden'] };
const RARITY = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'];
const TRAIT = { held: 'Held', once: 'Once in a fight', used: 'Used up', oath: 'Oath', foul: 'Foul', litany: 'Litany', opening: 'Begins in hand' };
// The card's gilded line, in the card's measure (216 by 304): it stands in .c-frame, above the painting and the plate, and steps in at each corner.
const FRAME = (d => `<svg viewBox="0 0 216 304" width="216" height="304"><path class="f-hi" transform="translate(.9 .9)" d="${d}"/><path class="f-cut" d="${d}"/><path class="f-au" d="${d}"/></svg>`)('M11.5 5.5H204.5V11.5H210.5V292.5H204.5V298.5H11.5V292.5H5.5V11.5H11.5Z');
// The corner stones of a mythic card: a small square stone, cut like the ones in the middle, in the step that the border makes at each lower corner.
const CORNERS = (() => { const sq = (x, y, h, c) => { const t = h * .46, m = (p, q) => `color-mix(in srgb, ${c} ${p}%, ${q})`, P = (l, f) => `<path fill="${f}" d="M${l.map(q => q.map(n2).join(' ')).join('L')}Z"/>`,
    A = [x - h, y - h], B = [x + h, y - h], C = [x + h, y + h], D = [x - h, y + h], a = [x - t, y - t], b = [x + t, y - t], d = [x + t, y + t], e = [x - t, y + t];
    return `<path fill="#08090b" d="M${n2(x - h - 1.1)} ${n2(y - h - 1.1)}H${n2(x + h + 1.1)}V${n2(y + h + 1.1)}H${n2(x - h - 1.1)}Z"/>` + P([A, B, b, a], m(62, '#fff')) + P([A, a, e, D], m(88, '#fff')) + P([B, C, d, b], m(78, '#000')) + P([D, e, d, C], m(52, '#000')) + P([a, b, d, e], c)
      + `<path d="M${n2(x - t + .3)} ${n2(y - t + .5)}H${n2(x + t * .4)}" stroke="#fff" stroke-opacity=".55" stroke-width=".7"/>`; };
  return `<svg class="c-corner" viewBox="0 0 216 304" width="216" height="304">${sq(5.9, 298.1, 2.9, 'var(--m1)')}${sq(210.1, 298.1, 2.9, 'var(--m4)')}</svg>`; })();
// The stone of the slab: a small tile of specks, drawn once into a canvas and used as a background image (--tx-stone). Nothing is filtered.
let stoned = false;
function stone() { if (stoned) return; stoned = true; if (typeof document === 'undefined') return;
  try { const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); let a = 11;
    const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, z = .6 + r() * 1.7; g.fillStyle = r() > .5 ? `rgba(255,255,255,${(.03 + r() * .07).toFixed(3)})` : `rgba(0,0,0,${(.1 + r() * .22).toFixed(3)})`;
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) g.fillRect(x + dx, y + dy, z, z); }
    document.documentElement.style.setProperty('--tx-stone', `url(${c.toDataURL('image/png')})`); } catch (e) {} }
// The gem sits in a notch of the border: the inner rule lifts into a point over it, and the stone hangs into the channel between the rules.
// Each rarity has a stone of its own cut, and it grows with the rarity: a common card has a plain iron stud, an uncommon one a stone of four
// facets and a small one at each side of it, a rare one a table cut into it and two small ones at each side. From there on a setting grows to the sides and not upwards, so that it stays clear of the words above it
// (no setting rises higher than the one of an uncommon card): a legendary card has a long stone and a row of small ones at each side, and a mythic
// one a long stone in four colours between two shorter ones, with a row of small stones beyond them, in the first colour at the left and the last at the right.
function setting(t) { const cx = 32, base = 20, r2 = n => +n.toFixed(2);
  const stone = (x, h, off, cls) => { const cy = base - h, pk = r2(cy - h - off), f = r2(18.5 - pk);
    return { f, mask: `<path class="s-mask" d="M${r2(x - f + .5)} 19.4V18L${x} ${r2(pk - .3)}L${r2(x + f - .5)} 18V19.4Z"/>`, bez: `<path class="s-bez" d="M${r2(x - f)} 18.5L${x} ${pk}L${r2(x + f)} 18.5"/>`,
      gem: `<g class="s-gem ${cls || ''}">${cut(x, cy, h, cls)}</g>` }; };
  const four = (x, cy, h) => `<path class="g1" d="M${x} ${cy - h}L${x - h} ${cy}H${x}Z"/><path class="g2" d="M${x} ${cy - h}L${x + h} ${cy}H${x}Z"/><path class="g3" d="M${x - h} ${cy}L${x} ${cy + h}V${cy}Z"/><path class="g4" d="M${x + h} ${cy}L${x} ${cy + h}V${cy}Z"/>`;
  const dia = (x, cy, h, c) => `<path class="${c}" d="M${x} ${r2(cy - h)}L${r2(x + h)} ${cy}L${x} ${r2(cy + h)}L${r2(x - h)} ${cy}Z"/>`;
  const cut = (x, cy, h, cls) => { if (t === 0) return dia(x, cy, h, 'g4') + dia(x, cy, h - 1.1, 'g0') + `<path class="gl" d="M${r2(x - h + 1.9)} ${cy}L${x} ${r2(cy - h + 1.9)}"/>`;
    if (t === 1 || cls) return four(x, cy, h) + (cls ? '' : `<path class="gl" d="M${r2(x - h + 1.4)} ${cy}L${x} ${r2(cy - h + 1.4)}"/>`);
    const k = r2(h * .5); if (t === 2) return four(x, cy, h) + dia(x, cy, k, 'gt') + `<path class="gl" d="M${r2(x - k + .6)} ${cy}L${x} ${r2(cy - k + .6)}"/>`;
    return ''; };
  const svg = (...a) => `<svg class="c-set" viewBox="0 -4 64 28" width="64" height="28">${a.join('')}</svg>`;
  if (t === 0) { const m = stone(cx, 4.6, 4.24); return svg(m.mask, m.bez, m.gem); }
  // a long stone: six-sided, w to each side and h up and down, with a table cut into it; its bezel keeps the same distance from it all round
  const hex = (x, cy, w, h) => [[x - w, cy], [x - w + h, cy - h], [x + w - h, cy - h], [x + w, cy], [x + w - h, cy + h], [x - w + h, cy + h]].map(([a, b]) => [r2(a), r2(b)]), P = l => 'M' + l.map(q => q.join(' ')).join('L') + 'Z';
  const long = (x, w, h, tones, table) => { const cy = base - h, pk = r2(cy - h - 3), f = r2(w + 18.5 - cy + 4.24), g = r2(w - (cy - pk) + 4.24), o = hex(x, cy, w, h), i = hex(x, cy, w - h * .92, h * .46);
    const face = o.map((q, k) => `<path class="${tones[k]}" d="${P([q, o[(k + 1) % 6], i[(k + 1) % 6], i[k]])}"/>`).join(''), third = r2((w - h * 1.4) / 3), tb = table.length > 1
      ? table.map((c, k) => { const y0 = r2(cy - h * .46), y1 = r2(cy + h * .46), n = table.length, at = (e, d) => r2(clampX(x - third * 1.9 + e * (third * 3.8 / n) + d)), clampX = v => Math.max(i[1][0], Math.min(i[2][0], v)); return `<path class="${c}" d="${P([[k ? at(k, 1.6) : i[1][0], y0], [k < n - 1 ? at(k + 1, 1.6) : i[2][0], y0], ...(k < n - 1 ? [[at(k + 1, -1.6), y1]] : [i[3], i[4]]), ...(k ? [[at(k, -1.6), y1]] : [i[5], i[0]])])}"/>`; }).join('') : `<path class="${table[0]}" d="${P(i)}"/>`;
    return { f, mask: `<path class="s-mask" d="M${r2(x - f + .5)} 19.4V18L${r2(x - g)} ${r2(pk - .3)}H${r2(x + g)}L${r2(x + f - .5)} 18V19.4Z"/>`, bez: `<path class="s-bez" d="M${r2(x - f)} 18.5L${r2(x - g)} ${pk}H${r2(x + g)}L${r2(x + f)} 18.5"/>`,
      gem: `<g class="s-gem${x < cx ? ' lft' : x > cx ? ' rgt' : ''}">${face}${tb}<path class="gl" d="M${r2(o[1][0] + 1)} ${r2(cy - h + 1.1)}H${r2(x + w * .1)}"/></g>` }; };
  // a low step of the rule at both sides of the stones: from a to b (from the middle), with small stones in the channel under it
  const step = (a, b, xs) => [-1, 1].map(d => { const X = v => r2(cx + d * v); return { mask: `<path class="s-mask" d="M${X(a)} 19.4V15.4H${X(b - 3.4)}L${X(b)} 18.8V19.4Z"/>`, bez: `<path class="s-bez" d="M${X(a)} 14.6H${X(b - 3.9)}L${X(b)} 18.5"/>`,
    gem: xs.map(([v, h]) => `<g class="s-gem side ${d < 0 ? 'lft' : 'rgt'}">${four(X(v), 19.6, h)}</g>`).join('') }; });
  if (t < 3) { const m = stone(cx, t === 1 ? 5.6 : 6.6, 4.24), S = t === 1 ? step(m.f - 3.9, 29, [[20.5, 2.6]]) : step(m.f - 3.9, 43, [[23.5, 3], [33.5, 2.4]]);   // the small stones beside an uncommon and a rare one
    return svg(S.map(p => p.mask).join(''), S.map(p => p.bez).join(''), m.mask, m.bez, m.gem, S.map(p => p.gem).join('')); }
  const L = t === 3 ? [long(cx, 15, 4.7, ['g1', 'g1', 'g2', 'g4', 'g4', 'g3'], ['gt'])] : [long(cx, 17, 4.7, ['g1', 'g2', 'g1', 'g4', 'g3', 'g3'], ['o1', 'o2', 'o3', 'o4']), long(cx - 38, 7.4, 3.4, ['g2', 'g1', 'g2', 'g3', 'g3', 'g3'], ['gt']), long(cx + 38, 7.4, 3.4, ['g2', 'g1', 'g2', 'g3', 'g3', 'g3'], ['gt'])];
  const S = t === 3 ? step(17, 60, [[30, 3], [40, 2.5], [49, 2]]) : step(44, 84, [[58, 2.8], [67, 2.3], [75, 1.8]]), all = [...S, ...L];
  return svg(all.map(p => p.mask).join(''), S.map(p => p.bez).join(''), L.map(p => p.mask + p.bez).join(''), all.map(p => p.gem).join('')); }

// The line under a card's name. Cards are shown at any size and place, so a line of one point falls between two rows of screen pixels on some cards and
// looks thicker there. Once cards have been drawn and stand still, each line is made as high as whole screen pixels and moved by less than one onto them.
let crispT = 0;
function crisp() { const px = root.devicePixelRatio || 1, l = [];
  for (const el of document.querySelectorAll('.fF .c-bar')) { const w = el.offsetWidth, box = el.closest('.cw') || el.closest('.fF'), r = w ? el.getBoundingClientRect() : null, z = r ? r.width / w : 0; if (z > .2) l.push([el, z, box.getBoundingClientRect().top, r.bottom]); }
  // inside the card a box is painted on whole points (at: where the line is painted); the card's own size and place come on top of that
  for (const [el, z, from, bottom] of l) { const at = from + Math.round((bottom - from) / z - 3) * z, n = Math.max(1, Math.round(z * px - .25)); el.style.setProperty('--lh', (n / px / z).toFixed(4)); el.style.setProperty('--ly', ((Math.round(at * px) / px - at) / z).toFixed(4) + 'px'); } }
const crispSoon = () => { if (typeof document === 'undefined' || !document.querySelectorAll) return; clearTimeout(crispT); crispT = setTimeout(() => root.requestAnimationFrame(crisp), 240); };
if (typeof document !== 'undefined' && root.addEventListener) root.addEventListener('resize', crispSoon);

// everything a card shows, worked out once: used by the card and by what stands beside it
// The words are the rules' own (Fight.text): numbers as they stand now, marked where they stand higher or lower than usual. Nothing is reckoned here.
const NOW = /\s*Now: ((?:\[-?\d+[+\-]?\])(?: and \[-?\d+[+\-]?\])*)\.\s*$/, TOKEN = /\{[aghcf]\d+\}|\[-?\d+[+\-!^]*\]/g, BRACKET = /\[-?\d+[+\-!^]*\]/g;
// ==== EXPANSION 4E begin: what one card of yours carries beside its words: a mark, or that it was only lent to you (x4e.js; data/x4e.js, MARKS) ====
function marks4(c, has) { const M = ((typeof X4E !== 'undefined' && X4E) || {}).MARKS || {}, W = M[c.mark]; return [c.hold && !has.includes('Held') && 'Held', W && { label: W.name, tip: { h: W.name, t: W.rule } }, c.lent && { label: 'Lent', tip: { h: 'Lent', t: 'It goes back when the lord of this stretch is beaten.' } }].filter(Boolean); }
// ==== EXPANSION 4E end ====
function info(ref, S, o) { o = o || {}; const F = X(), c = typeof ref === 'string' ? { id: ref } : ref, bare = !!(c.name && c.type), K = bare ? c : F.def(c), foe = o.side === 'foe', who = foe ? 'foe' : 'me', fight = S && S.fight && S.fight.turn ? S.fight : null, own = o.text == null && !bare;
  const T = TYPE[K.type] || TYPE.trick, burden = K.type === 'burden', tier = burden || K.tier == null ? null : Math.max(0, Math.min(4, K.tier));
  // A trait has its line above the words. Where the words name it again as a sentence of its own ("**Oath**. Deal 10."), that sentence is left out.
  const traitsOwn = (K.traits || []).map(t => TRAIT[t]).filter(Boolean), short = { 'Once in a fight': 'Once' }, once = s => traitsOwn.reduce((s, w) => [w, short[w]].filter(Boolean).reduce((s, w) => s.replace(new RegExp('(^|[.!?:]\\s+)\\*\\*' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\*\\*\\.(\\s+|$)', 'i'), '$1'), s), s).trim();
  let text = o.text != null ? o.text : bare ? (K.text || '').replace(/\{[aghcf](\d+)\}/g, '[$1]') : F.text(c, S, who), now = [], nums = [];
  // what a growing number comes to ("Now: [12+].") is taken off the end of the words: the card gives it a line of its own
  if (own) { const m = NOW.exec(text); if (m) { text = text.slice(0, m.index); const N = F.now(c, S, who); now = (m[1].match(BRACKET) || []).map((t, j) => { const q = /\[(-?\d+)([+\-]?)/.exec(t), x = N[j] || null; return { n: q[1], mark: x && x.price ? '' : q[2], k: x ? x.k : null, price: !!(x && x.price), tip: x ? numberTip(x, S, who, c, true) : null }; }); } }
  text = once(text);
  // each number in the words, in order, with its reckoning where the rules give one and something changes it
  if (own) { const P = F.parts(c, S, who); let i = 0; ((foe && K.foeText) || K.text || '').replace(TOKEN, t => { const x = t[0] === '{' ? P[i++] : null, s = x ? numberTip(x, S, who, c, false) : null; nums.push(s && (s.rows.length > 1 || s.t.length) ? s : null); return t; });
    if ((text.match(BRACKET) || []).length !== nums.length) nums = [];
    // a broken enemy: the plain numbers of its card that are halved say so (Fight.text has halved them)
    else if (foe && fight && F.dulled && F.dulled(S)) { const raw = (K.foeText || K.text || '').replace(NOW, '').match(TOKEN) || [], shown = text.match(BRACKET) || []; shown.forEach((t, j) => { const a = /^\[(-?\d+)/.exec(raw[j] || ''), b = /^\[(-?\d+)-\]/.exec(t); if (!nums[j] && a && b && +a[1] !== +b[1]) nums[j] = { h: 'The enemy is broken', i: 'flag', rows: [['Printed on the card', a[1]], ['Broken: half', signed(+b[1] - +a[1])]], sum: ['Now', b[1]], t: [] }; }); } }
  let kinds = (((foe && K.foeText) || K.text || '').match(TOKEN) || []).map(t => t[0] === '{' ? t[1] : ''); if ((text.match(BRACKET) || []).length !== kinds.length) kinds = [];   // what each number counts
  if (K.upgraded && own && !foe) { const b = F.text({ id: c.id }, S), m = NOW.exec(b); text = changed(once(m ? b.slice(0, m.index) : b), text); }
  // An enemy's card on the table (o.blows: { n: [what each of its blows will deal, by the rules' forecast], why: [[what took something off, how much]] }).
  // Its corner, its words and the forecast of the round then show one and the same number, and that number opens the whole sum.
  let blow = null;
  if (foe && own && fight && o.blows && o.blows.n && o.blows.n.length) { const P = F.parts(c, S, 'foe'), hitN = F.foeHit(S, c), all = o.blows.n, same = all.every(n => n === all[0]), why = o.blows.why || []; let i = 0, j = -1, at = -1, x = null;
    (K.text || '').replace(TOKEN, t => { j++; if (t[0] === '{') { const q = P[i++]; if (at < 0 && q && q.k === 'a' && q.value === hitN) { at = j; x = q; } } return t; });
    const s = x ? numberTip(x, S, 'foe', c, true, true) : { rows: [], t: [] }, rows = s.rows.concat(why);
    blow = { all, same, rows, t: s.t, sum: [same ? (all.length > 1 ? `Each of the ${all.length} blows, now` : 'This blow, now') : 'The blows, now', same ? String(all[0]) : all.join(' + ')] };
    if (x && at >= 0 && nums.length) { const spec = { h: 'Damage of the enemy’s attack', i: 'fight', rows, sum: blow.sum, t: s.t };
      const mark = n => n < (x.grows ? x.value : x.usual) ? '-' : n > x.usual ? '+' : '';
      if (x.grows) { const j = F.now(c, S, 'foe').findIndex(q => q.k === 'a' && q.value === hitN); if (j >= 0 && now[j]) { now[j].tip = spec; if (same && all[0] !== x.value) { now[j].n = String(all[0]); now[j].mark = mark(all[0]); } } }   // a number that grows: its line "Now" is the blow
      else if (same && all[0] !== x.value) { let k = -1; text = text.replace(BRACKET, t => ++k === at ? `[${all[0]}${mark(all[0])}]` : t); nums[at] = spec; } else if (why.length) nums[at] = spec; } }
  const cost = { n: null, cls: '', tip: null };
  if (foe) { const hits = !bare && F.hits(c), g = (K.fx || []).filter(e => e[0] === 'guard'), strike = e => { for (const x of e || []) { if (x[0] === 'hit') return x; if (x[0] === 'if' || x[0] === 'chance') { const r = strike(x[2]) || strike(x[3]); if (r) return r; } } return null; }, h = hits && strike(K.fx);
    if (blow) { cost.n = blow.same ? blow.all[0] + (blow.all.length > 1 ? '×' + blow.all.length : '') : blow.all.join('+'); if (blow.all.length > 1) cost.cls = 'wide';
      cost.tip = Object.assign({ h: 'The enemy’s attack', i: 'fight', t: [`The damage this card will deal as the round stands${blow.all.length > 1 ? `, in ${blow.all.length} blows` : ''}, before your Guard.`].concat(blow.t) }, blow.rows.length > 1 ? { rows: blow.rows, sum: blow.sum } : null); }
    else if (hits && fight) { const n = F.foeHit(S, c), times = h && h[2] && h[2].times ? F.num(S, h[2].times, 'foe', c) : 1, P = F.parts(c, S, 'foe').find(x => x.k === 'a' && x.value === n), s = P ? numberTip(P, S, 'foe', c, false) : null; cost.n = n + (times > 1 ? '×' + times : ''); if (times > 1) cost.cls = 'wide';
      cost.tip = Object.assign({ h: 'The enemy’s attack', i: 'fight', t: [`The damage this card would deal now${times > 1 ? `, ${times} times` : ''}, before your Guard.`].concat(s ? s.t : []) }, s && s.rows.length > 1 ? { rows: s.rows, sum: s.sum } : null); }
    else if (hits) { cost.n = h && typeof h[1] === 'number' ? h[1] : '?'; cost.tip = { h: 'The enemy’s attack', i: 'fight', t: 'The damage this card deals, before your Guard.' }; }
    else if (g.length) { cost.n = own && c.laid != null && c.gave != null ? c.gave : g.reduce((s, e) => s + (fight ? F.num(S, (F.foeFx ? F.foeFx(S, c, e) : e)[1], 'foe', c) : typeof e[1] === 'number' ? e[1] : 0), 0); cost.cls = 'grd'; cost.tip = { h: 'The enemy’s Guard', i: 'guard', t: 'The Guard this card gives the enemy. It is in place as soon as the card is shown.' }; }
    else cost.cls = 'none'; }
  else { const base = K.cost; cost.n = o.cost !== undefined ? o.cost : fight && !bare ? F.cost(S, c) : base; const first = !bare && K.upgraded ? F.CARDS[c.id].cost : base;
    if (cost.n == null) { cost.cls = 'none'; cost.tip = { h: 'No cost', t: 'This card cannot be played.' }; }
    else { if (base != null && (cost.n < base || base < first)) cost.cls = 'less'; else if (base != null && cost.n > base && !K.costAll) cost.cls = 'more';
      cost.tip = { h: 'Cost', i: 'effort', t: `This card costs ${cost.n} Effort to play${K.costAll ? ': all the Effort you have' : base != null && cost.n !== base ? `. ${base} is printed on it` : ''}.` }; } }
  // the trait line: the card's own traits, and what the caller adds (a string, or { label, tip, word })
  // a trait the words carry with its number ("**Litany** 2.") stays in the words and is not said twice
  const traits = traitsOwn.filter(w => !new RegExp('\\*\\*' + w + '\\*\\*\\s*\\[', 'i').test(text)).concat(o.traits || [], own && !foe ? marks4(c, traitsOwn) : []), words = traitsOwn.concat((o.traits || []).map(w => typeof w === 'string' ? w : w.word).filter(Boolean));
  (text.match(/\*\*(.+?)\*\*/g) || []).forEach(w => words.push(w.slice(2, -2)));
  const seen = {}, list = words.map(w => side(norm(w), foe)).filter(w => gloss(w) && !seen[(gloss(w) || {}).name] && (seen[gloss(w).name] = 1));
  const kind = foe ? `${T[0]} · the enemy’s card` : burden ? 'Burden · cannot be played' : `${T[0]}${tier != null ? ' · ' + RARITY[tier] : ''}${K.upgraded ? ' · upgraded' : ''}`;
  return { c, K, T, tier, burden, text, now, nums, kinds, cost, traits, words: list, kind, bare, foe }; }
// The words of a card. Up to three sentences stand each on a line of its own; a longer text runs on. Every value and keyword stands with its symbol.
// The panel grows over the picture with every line past the fifth, so before a card is drawn its lines are counted (LETTERS: how wide Spectral
// sets each character from the space to "~", in hundredths of its size). Where the symbols would cost a line of picture that the words alone do
// not, the card goes without them; where the words cost it anyway, it has both. No card gives up more than one line for them.
const LETTERS = [25,25,45,50,50,75,69,25,25,25,35,50,25,37,25,25,50,50,50,50,50,50,50,50,50,50,25,25,50,50,50,48,81,75,66,73,77,65,61,77,81,39,39,72,63,96,80,81,64,81,66,53,67,81,74,98,74,72,65,25,25,25,50,50,27,49,56,48,56,48,34,55,58,31,31,56,29,86,58,54,57,56,40,43,35,56,48,75,50,48,48,25,25,25,50];
function linesOf(html) { const W = 1348; let lines = 0;   // the column is 182 points wide, the words 13.5 high
  for (const part of html.split('<span class="c-s">')) { if (!part) continue; let x = 0, w = 0, n = 1; const st = [], end = () => { if (x && x + w > W) { n++; x = 0; } x += w; w = 0; };
    for (const [t] of part.matchAll(/<svg[\s\S]*?<\/svg>|<[^>]*>|&#?\w+;|[^<&]/g)) { if (t.startsWith('<svg')) w += 118; else if (t[0] === '<') { if (t[1] === '/') st.pop(); else st.push((/class="(pr|kw|n)\b/.exec(t) || [])[1]); }
      else if (t === ' ' && !st.includes('pr') && !st.includes('kw')) { end(); x += 25; } else w += t[0] === '&' || t === '\u2019' ? 25 : st.includes('n') && /\d/.test(t) ? 54 : (LETTERS[t.charCodeAt(0) - 32] || 48) * (st.includes('kw') ? 1.03 : 1); }
    end(); lines += n; } return lines; }
const sentences = t => t.replace(/([.!?]["\u201d\u2019]?\u0002?)\s+(?=\u0001?(?:\*\*|\[|[A-Z\u201c"]))/g, '$1\n').split('\n');
// One mechanic, one block. A text of several mechanics that does not stand as lines of single sentences is set as blocks with a small gap between
// them, not as one paragraph. A block is a keyword clause together with the sentences that only explain it: a new block begins at a sentence that
// begins with a keyword, and at a sentence that does not refer back to the one before. A sentence refers back where it carries on in words
// ("Then …", "If not, …", "… deal 12 instead", "… again", "This attack …", "Guard does not block this loss", "Reaching the Spoil number …"),
// or begins with "The" and a name its block has given ("The Bleed stays."). Where a card's text keeps a mechanic apart from its explanation, the
// order of the sentences is changed in the card's source, not here.
const BACK = /^(?:Then|If not|Otherwise|If fewer|If there is none|If you have less|If you gain none|If the enemy does not attack|If you are above half|If you play \S+ (?:or more )?cards|Either|Each later time|Before round|Those|These|They|It|Its|That|Reaching the|This (?:attack|loss|damage|penalty)|The (?:second|third) attack|Guard (?:and Armour )?do(?:es)? not (?:block|reduce))\b|\b(?:this attack|these attacks|this way|again|a second|does not count|you also|(?:you|is) then)\b|\b(?:deals?|gains?|heals?|loses?|draws?) \S+(?: \w+)? instead\b|\b(?:deals?|gains?|heals?) \S+ (?:more|less)(?: \(up to [^)]*\))?\.$|\bcounts as \S+ fewer\b/;
function blocksOf(S) { const B = []; let all = '';
  for (const s of S) { const p = s.replace(/[\u0001\u0002]/g, ''), the = /^The \*\*([^*]+)\*\*/.exec(p), lit = /^\*\*Litany\*\* \[/.test(p), back = B.length && (lit || (!/^\*\*/.test(p) && ((the && all.includes('**' + the[1] + '**')) || BACK.test(p.replace(/\*\*/g, '')))));   // a Litany number speaks of the number before it
    if (back) { B[B.length - 1] += ' ' + s; all += ' ' + p; } else { B.push(s); all = p; } }
  return B; }
// A bare keyword ("**Reads you**.") is no mechanic of its own on a card's face: where a keyword clause follows it, the two stand together
// ("Reads you. Wind-up: next round the enemy plays Weep Still."), so that the name at the end of the clause is not read as a new mechanic.
const BARE = /^(?:\*\*[^*]+\*\*[.!]?\s*)+$/, plain = t => t.replace(/[\u0001\u0002]/g, '');
const joinBare = S => { const O = []; for (const s of S) { const l = O.length - 1; if (l >= 0 && BARE.test(plain(O[l])) && /^\*\*/.test(plain(s))) O[l] += ' ' + s; else O.push(s); } return O; };
function cardWords(I, o) { const S = joinBare(sentences(I.text)), B = blocksOf(S), short = S.length > 1 && S.length <= 3, base = { tips: o.tips, foe: I.foe, nums: I.nums, kinds: I.kinds }, more = (I.traits.length ? .85 : 0) + (I.now.length ? 1.8 : 0);
  const set = (each, sym) => { const h = rich(each ? (each === 'b' ? B : S).join('\n') : I.text, Object.assign({ values: true, sym, br: each ? '</span><span class="c-s">' : '' }, base)); return each ? `<span class="c-s">${h}</span>` : h; };
  const today = Math.max(5, linesOf(rich(I.text, Object.assign({ sym: false }, base))) + more) + .2; let h = '', n = 0, how = false;
  // Several mechanics stand as blocks ('b'), with a gap between them that counts as a part of a line; `room` is what the blocks cost over the running text.
  const blk = B.length > 1 ? 'b' : false, gaps = blk ? (B.length - 1) * .35 : 0, room = blk ? Math.max(5, linesOf(set('b', false)) + more + gaps) + .2 - today : 0;
  // [each sentence on its own line, or the blocks, or the running text; with symbols; lines of picture it may cost], the first that fits
  for (const [each, sym, over] of short ? [[true, true, 0], [true, false, 0], [true, true, 1], [true, false, 1], [blk, true, room + 1], [blk, false, 99]] : [[blk, true, room], [blk, false, 99]]) { h = set(each, sym); how = each; n = linesOf(h) + more + (each === 'b' ? gaps : 0); if (n <= today + over) break; }
  return { html: h, len: (n <= 8.5 ? '' : n <= 11.4 ? 'len5' : n <= 13 ? 'len6' : 'len7') + (how === 'b' ? ' blk' : ''), n }; }

// The mark of a card's school stands at its foot, before the word for its kind; its name and what the school does open from it. A card of no school has none.
const ATTR_NAME = k => (gloss(k) || { name: '' }).name;
function schoolTip(id) { const G = ((root.Run && root.Run.D) || {}).schools, H = G && G[id]; return H ? { h: H.name, i: 's-' + id, k: 'School' + (H.attr && ATTR_NAME(H.attr) ? ' · ' + ATTR_NAME(H.attr) : ''), t: H.line } : null; }
const schoolMark = (K, t) => K.schools ? K.schools.map(s => schoolMark(Object.assign({}, K, { school: s, schools: null }), t)).join('') : schoolMark1(K, t);   // a card of two schools shows both
const schoolMark1 = (K, t) => { const T = K.school && ICONS['s-' + K.school] ? schoolTip(K.school) : null; return T ? `<span class="c-school"${t(T)}>${icon('s-' + K.school)}</span>` : ''; };

// The card. ref: a card id, { id, up } as it lies in a deck, or a bare definition. S: the game, so that numbers show what they are worth now.
// opts: cls ('playable', 'lit' (its condition holds now), 'dim', 'costly', 'offered', 'struck'), side: 'foe', tag and foot (plates on the top and bottom edge), traits (more words for the
// trait line), cost and text (shown instead of the card's own), attrs (a string of attributes for the wrapper), style, tips: false, art (a picture address),
// blows (an enemy's card on the table: { n: [what each blow will deal], why: [[what took something off, how much]] }, so that it shows what the forecast shows).
// A number that something changes opens its reckoning. A number that grows has a line of its own at the foot of the words: "Now 12".
// With tips, the card as a whole explains itself too: its bold words and the cards it makes stand beside it while the pointer is on it.
const KIND_WORD = { attack: 'attack', guard: 'guard card', trick: 'trick', curse: 'curse', companion: 'companion', burden: 'burden' };
// The Stone Rite (design/cards/stone-rite.js): two kinds of card that stand on the field, the words that go with them, and what its numbers count
Object.assign(TYPE, { rite: ['Rite', 'rite'], ally: ['Ally', 'ally'] }); Object.assign(KIND_WORD, { rite: 'rite', ally: 'ally' }); Object.assign(ALIAS, { rites: 'rite', release: 'released', releasing: 'released', allies: 'ally' });
Object.assign(COUNTED, { riteRounds: n => some(n, 'round') + ' your Rite has stood', field: n => `${n} of your Rite and your Ally on the field`, foeLost: n => `${n} Health the enemy has lost this round` });
// ==== EXPANSION 3C begin: what the numbers of The Old Things count ====
Object.assign(COUNTED, { unspent: n => `${n} Effort you have not spent`, mirror: n => `${n} damage dealt by your last card this round`, tally: n => `The count stands at ${n}`, ajar: n => `The door stands ${some(n, 'step')} open`, wheeled: n => `The wheel has gone all the way round ${some(n, 'time')}`,
  rendered: n => some(n, 'Burden') + ' the enemy has taken', sold: n => some(n, 'sale') + ' to this enemy', sworn: n => some(n, 'card') + ' counted: Oath cards in your deck and Litany cards played', tallyAll: n => some(n, 'card') + ' you played in this fight', bestAttr: n => `Your highest attribute ${n}`,
  paidThird: n => `${some(n, 'time')} 3 coin paid`, theirOdd: n => some(n, 'card') + ' of the enemy this round that is no attack and no Guard card', laidDown: n => some(n, 'Burden') + ' set aside' });
// ==== EXPANSION 3C end ====
// ==== EXPANSION 5b begin: what the numbers of The Alembic count ====
Object.assign(COUNTED, { stIn: n => some(n, 'ingredient') + ' in the Kettle', stHerbs: n => `${n} Herb in the Kettle`, stSalts: n => `${n} Salt in the Kettle`, stAshes: n => `${n} Ash in the Kettle`, stStood: n => `The brew has stood ${some(n, 'round')}`, stKinds: n => some(n, 'kind') + ' of ingredient in the Kettle',
  pouredHerbs: n => `${n} Herb poured`, pouredSalts: n => `${n} Salt poured`, pouredAshes: n => `${n} Ash poured`, poured: n => some(n, 'ingredient') + ' poured', stPours: n => `You have poured ${some(n, 'time')} in this fight` });
// ==== EXPANSION 5b end ====
// ==== WOLFSKIN begin: what the numbers of The Wolfskin count, and the mark of a card with two sides ====
Object.assign(COUNTED, { claim: n => `The Claim stands at ${n}`, claimNow: n => `${n} Health the Claim took from you this round`, claimAll: n => `${n} Health the Claim has taken from you in this fight`, turnedNow: n => some(n, 'card') + ' turned over in your hand this round', changes: n => `You have changed ${some(n, 'time')} in this fight`,
  changesNow: n => `You have changed ${some(n, 'time')} this round`, humanRounds: n => some(n, 'round') + ' of this fight ended as a human', wolfRounds: n => some(n, 'round') + ' of this fight ended as a wolf', foeClaim: n => `The enemy’s Claim stands at ${n}` });
const twoMark = (K, t) => { const O = K.other && X() && X().CARDS[K.other]; return O ? `<span class="c-two${K.side === 'wolf' ? ' wolf' : ''}"${t({ h: 'A card with two sides', i: 'change', k: K.side === 'wolf' ? 'This is its wolf side' : 'This is its human side', t: `The other side is ${O.name}. This card turns over when you change form.` })}>${icon('change')}</span>` : ''; };
// ==== WOLFSKIN end ====
// ==== EXPANSION 5c begin: what the numbers of The Bones count ====
Object.assign(COUNTED, { bones: n => some(n, 'bone') + ' before you', boneSum: n => `Your bones add up to ${n}`, boneLow: n => `Your lowest bone shows ${n}`, boneHigh: n => `Your highest bone shows ${n}`, bone: n => `The bone shows ${n}`, boneKinds: n => some(n, 'different side') + ' on your bones', ones: n => some(n, 'bone') + ' with 1', sixes: n => some(n, 'bone') + ' with 6',
  lows: n => some(n, 'bone') + ' with 1 or 3', threesNow: n => some(n, 'bone') + ' with 3', bonesOff: n => some(n, 'bone') + ' spent this round', bonesSpent: n => `Bones spent in this fight: ${n} in all`, venuses: n => some(n, 'round') + ' with a Venus', riteStood: n => some(n, 'round') + ' your Rite has stood', stakesLost: n => some(n, 'Stake') + ' lost in this fight', theirBones: n => `The enemy’s bones add up to ${n}` });
// ==== EXPANSION 5c end ====
// How far the painting runs on under the words, and which part of it stands above them, by the lines of the text: a long text leaves the painting little room of its own, so there it runs further and is moved up (kit.css, .c-art)
const reach = n => { const t = Math.max(0, Math.min(1, (n - 3.5) / 3.5)); return `--un:${Math.round(96 + 36 * t)}px;--up:${Math.round(28 + 72 * t)}%`; };
// An Ally shows who it is: its painting is moved up until the figure stands above the words (kit.css, .fig), its head never above the edge of the card
const shown = (K, fin) => K.type === 'ally' && fin && fin.box ? `;--ft:${fin.box[1] / 1000};--fb:${fin.box[3] / 1000}` : '';
// EDITIONS (ui/editions.js): the rare look of this one card, or null. A Burden has none.
const edOf = (c, K, S, o) => root.EditionLook && root.Editions && K.type !== 'burden' ? root.Editions.of(c, S, o.side) : null;
function card(ref, S, o) { o = o || {}; stone(); crispSoon(); const I = info(ref, S, o), K = I.K, ed = edOf(I.c, K, S, o), EL = ed ? root.EditionLook.layers(ed, K) : null, tips = o.tips !== false, t = s => tips ? tip(s) : '', foe = o.side === 'foe', W = cardWords(I, { tips });
  const rc = I.tier == null ? 'rn' : 'r' + I.tier, src = o.art !== undefined ? o.art : K.art == null ? null : CFG.art('card', K.art), name = String(K.name), nl = name.length, of = o.art === undefined && I.c.id ? 'card/' + (K.pic || (K.side === 'wolf' && K.other && !final('card/' + I.c.id) && final('card/' + K.other) ? K.other : I.c.id)) /* WOLFSKIN: until a wolf side is painted, the painting of its human side stands there */ : null, fin = of ? final(of) : null;
  const plate = (x, cls) => x ? [].concat(x).map((h, i) => `<span class="tag ${cls}${h.cls ? ' ' + h.cls : ''}"${i ? ` style="margin-top:${cls ? -i * 22 : i * 22}px"` : ''}>${h.html != null ? h.html : h}</span>`).join('') : '';
  const more = (o.traits || []).map(w => typeof w === 'string' ? w : w.word).filter(Boolean), spec = I.bare ? (I.words.length ? { words: I.words, side: o.side } : null) : Object.assign({ id: I.c.id }, I.c.up ? { up: true } : null, ed ? { ed } : null, foe ? { side: 'foe' } : null, more.length ? { more } : null, !foe && ref && ref.from ? { from: ref.from, at: ref.at } : null);
  const nowLine = I.now.length ? `<div class="c-now"><span class="lab"${t('now')}>Now</span>${I.now.map(n => `<b class="n${!n.mark ? '' : (n.mark === '+') === !foe ? ' up' : ' dn'}"${n.tip ? t(n.tip) : ''}>${n.price ? icon('body') : I.now.length > 1 && NUMBER_IC[n.k] ? icon(NUMBER_IC[n.k]) : ''}${n.n}</b>`).join('<i>and</i>')}</div>` : '';
  return `<div class="cw${foe ? ' foe' : ''}${o.cls ? ' ' + o.cls : ''}"${tips && spec ? ` data-help="${esc(JSON.stringify(spec))}"` : ''}${o.attrs ? ' ' + o.attrs : ''}${o.style ? ` style="${o.style}"` : ''}>${plate(o.tag, '')}${plate(o.foot, 'foot')}<div class="card fF t-${TYPE[K.type] ? K.type : 'trick'} ${rc} ${W.len}${W.n > 5.6 ? ' deep' : ''}${ed ? ` ed-${ed}` : ''}${shown(K, fin) ? ' fig' : ''}" style="${reach(W.n)}${shown(K, fin)}${K.at != null ? `;--at:${K.at}%` : ''}${ed ? ';' + root.EditionLook.style(ed, K, W.n) : ''}">
    <div class="c-in"><div class="c-art"><div class="c-win${src || fin ? '' : ' noart'}"${ed ? ` data-ed="${ed}"` : ''}>${src || fin ? pix(src, 96, 96, 2.125, '', '', of) : ''}${EL ? EL.over.replace('%P', () => src || fin ? pix(src, 96, 96, 2.125, '', '', of) : '') : ''}</div></div>
    <div class="c-panel"><div class="c-bar"><div class="c-name${nl > 19 ? ' xlong' : nl > 14 ? ' long' : ''}"><span>${esc(name).replace(/\+$/, '<em>+</em>')}</span></div></div>
      <div class="c-box">${I.traits.length ? `<div class="c-traits">${I.traits.map(w => typeof w === 'string' ? `<span${gloss(w) ? t(foe ? 'foe:' + norm(w) : norm(w)) : ''}>${esc(w)}</span>` : `<span${w.tip ? t(w.tip) : ''}>${esc(w.label)}</span>`).join(' · ')}</div>` : ''}<div class="c-text">${W.html}</div>${nowLine}</div>
      <div class="c-type">${schoolMark(K, t)}<span class="ty"${gloss(KIND_WORD[K.type]) ? t(KIND_WORD[K.type]) : ''}>${I.T[0]}</span>${twoMark(K, t)}</div></div></div>
    ${I.tier == null ? '' : EL ? EL.stones(I.tier) : setting(I.tier)}<i class="c-frame">${EL ? EL.frame(I.tier) : FRAME}</i>${I.tier === 4 && !EL ? CORNERS : ''}${EL ? EL.rim : ''}<div class="c-cost ${I.cost.cls}"><b${I.cost.tip ? t(I.cost.tip) : ''}>${I.cost.n == null ? '–' : I.cost.n}</b></div><div class="c-tico">${icon(I.T[1])}</div>
  </div></div>`; }
// a card face down, at any size; with n it is a pile: empty at 0, stacked from 2
function back(o) { o = o || {}; const s = o.scale || 1, one = `<span class="cback" style="transform:scale(${s})"><span><b>G</b></span></span>`, n = o.n;
  return `<span class="kit-back${n === 0 ? ' empty' : n > 1 ? ' stack' : ''}${o.cls ? ' ' + o.cls : ''}" style="width:${Math.round(216 * s)}px;height:${Math.round(304 * s)}px${o.style ? ';' + o.style : ''}"${o.attrs ? ' ' + o.attrs : ''}>${n > 1 ? one + one : ''}${one}</span>`; }
// a card as a name plate; the card itself opens from it
function mini(ref, S, o) { o = o || {}; if (ref == null) return `<span class="mini unknown">${icon('hidden')}Unseen</span>`; const c = typeof ref === 'string' ? { id: ref } : ref, K = X().def(c);
  return `<span class="mini t-${K.type}${o.cls ? ' ' + o.cls : ''}"${tip({ card: c.id, up: !!c.up, side: o.side })}>${icon((TYPE[K.type] || TYPE.trick)[1])}<span>${esc(K.name).replace(/\+$/, '<em>+</em>')}</span>${o.n > 1 ? `<span>×${o.n}</span>` : ''}</span>`; }

// ---------------------------------------------------------------------------------------------------------------- values and bars
const signed = n => (n < 0 ? '\u2212' : '+') + Math.abs(n);
// a value with its symbol: val('coin', 35) · val('body', '19 / 24', { tip: 'body' })
function val(ic, text, o) { o = o || {}; return `<span class="val${o.cls ? ' ' + o.cls : ''}"${tip(o.tip === undefined ? (gloss(ic) ? ic : null) : o.tip)}>${icon(ic)}<b>${text}</b>${o.label ? ` ${o.label}` : ''}</span>`; }
// a bar: cur of max. lose: a hatched stretch that is about to go. me: green instead of red. mark: a point on it, in the same units, with
// label (what the point is, written under the bar) and labelTip (what opens from the label). ticks: further points, drawn as fine lines.
function bar(cur, max, o) { o = o || {}; const p = n => Math.max(0, Math.min(100, 100 * n / Math.max(1, max))), c = Math.max(0, cur), gain = Math.max(0, o.gain || 0), all = c + gain, lose = Math.min(all, Math.max(0, o.lose || 0)), rest = Math.min(lose, Math.max(0, (o.lose || 0) - (o.hex || 0))), hex = lose - rest, end = all - lose, part = (cls, a, b) => `<u${cls ? ` class="${cls}"` : ''} style="left:${p(a)}%;width:${p(b) - p(a)}%"></u>`;   // lose: what goes when the round ends, and hex: the part of it that Hex takes, in purple; gain: what is healed, in light green. Each in its full length: the Health that is left ends where the green ends, and what is lost stands beyond it
  const ticks = (o.ticks || []).filter(t => t > 0 && t < max).map(t => `<span class="tk" style="left:${p(t)}%"></span>`).join('');
  return `<div class="bar${o.me ? ' me' : ''}${o.cls ? ' ' + o.cls : ''}"><s style="width:${p(c)}%"></s><i style="width:${p(c)}%"></i>${hex && hex === lose ? '' : part('', end + hex, all)}${hex ? part('hx', end, end + hex) : ''}${gain ? part('hl', Math.max(0, end - gain), end) : ''}${ticks}${o.mark != null && o.mark > 0 ? `<em style="left:${p(o.mark)}%">${o.label ? `<span class="lab${p(o.mark) > 34 ? ' left' : ''}"${tip(o.labelTip)}>${o.label}</span>` : ''}</em>` : ''}</div>`; }
const pips = (n, max, o) => o && o.icon ? `<span class="pips big">${Array.from({ length: Math.max(n, max) }, (_, i) => icon(o.icon, i < n ? '' : 'sym-spent o')).join('')}</span>` : `<span class="pips">${Array.from({ length: Math.max(n, max) }, (_, i) => `<i class="${i < n ? '' : 'o'}"></i>`).join('')}</span>`;
const gems = (n, max, o) => `<span class="egems${o && o.small ? ' small' : ''}${o && o.cls ? ' ' + o.cls : ''}">${Array.from({ length: Math.max(n, max) }, (_, i) => `<i class="egem ${i < n ? '' : 'spent'}"></i>`).join('')}</span>`;
const shield = (n, o) => `<div class="shield${n > 0 ? '' : ' none'}${o && o.cls ? ' ' + o.cls : ''}"${o && o.style ? ` style="${o.style}"` : ''}><svg viewBox="0 0 24 27"><path d="M12 1.5 2.5 5.5v7.2c0 5.6 4 9.9 9.5 12.8 5.5-2.9 9.5-7.2 9.5-12.8V5.5z"/></svg><b${tip(o && o.tip !== undefined ? o.tip : 'guard')}>${n}</b></div>`;
const lozenge = (n, o) => `<div class="lozenge${n > 0 ? '' : ' none'}"${o && o.style ? ` style="${o.style}"` : ''}><b${tip(o && o.tip !== undefined ? o.tip : 'effort')}>${n}</b></div>`;
function chip(ic, html, o) { o = o || {}; return `<span class="chip${o.cls ? ' ' + o.cls : ''}"${tip(o.tip === undefined ? (ic && gloss(ic) ? ic : null) : o.tip)}>${ic ? icon(ic) : ''}${html}</span>`; }
function btn(label, o) { o = o || {}; return `<button type="button" class="btn${o.quiet ? ' quiet' : ''}${o.cls ? ' ' + o.cls : ''}"${o.attrs ? ' ' + o.attrs : ''}${o.off ? ' disabled' : ''}>${label}</button>`; }
// a sheet laid over the screen. Whatever carries data-close inside it is for the page to act on.
function sheet(o) { return `<div class="kit-veil${o.cls ? ' ' + o.cls : ''}"${o.close === false ? '' : ' data-close="veil"'}><div class="kit-sheet"${o.style ? ` style="${o.style}"` : ''}>${o.title ? `<header><h2>${o.title}</h2><span class="sub">${o.sub || ''}</span>${o.close === false ? '' : btn('Close', { quiet: true, attrs: 'data-close="1"' })}</header>` : ''}<div class="body">${o.body || ''}</div>${o.foot ? `<div class="foot">${o.foot}</div>` : ''}</div></div>`; }

// ---------------------------------------------------------------------------------------------------------------- fitting a screen
// A screen is designed for w × h points and for anything larger. In a larger box it is given the room, and from one and a half times the
// design it is drawn larger in half steps, so pictures stay at whole multiples. In a smaller box it is shrunk as a whole, down from minW × minH.
// Returns the size to lay out in, and the scale to draw it at. scaled(el, f) gives the screen's root both.
function fit(box, o) { o = Object.assign({ w: 1600, h: 900 }, o); const mw = o.minW || o.w, mh = o.minH || o.h, cw = box.clientWidth || o.w, ch = box.clientHeight || o.h;
  const z = cw >= o.w && ch >= o.h ? Math.max(1, Math.floor(Math.min(cw / o.w, ch / o.h) * 2) / 2) : Math.min(1, cw / mw, ch / mh);
  ZOOM = z; doc.documentElement.style.setProperty('--kz', z); return { w: Math.floor(cw / z), h: Math.floor(ch / z), z }; }
// The root is laid out at its scale (zoom), not drawn and then shrunk (transform). A browser sets every line to whole points of the screen when it lays a page out;
// shrunk afterwards, a line one point thick covers a little less than a point, and Firefox leaves some of them out: gold borders with one side missing (1 January 2027).
// The empty translation keeps what a transformed root is to its children: the frame that fixed and absolute boxes stand in.
const ZOOMS = !!(root.CSS && root.CSS.supports && root.CSS.supports('zoom', '.5'));
function scaled(el, f) { const s = el.style; s.width = f.w + 'px'; s.height = f.h + 'px'; if (ZOOMS) { s.zoom = f.z === 1 ? '' : f.z; s.transform = 'translate(0)'; } else s.transform = `scale(${f.z})`; return f; }

const api = { heroRec, config, art: (kind, id, tier) => id == null ? null : CFG.art(kind, id, tier), finals, look, lookAt, final, picture, pic, thing, esc, icon, icons: ICONS, glossary, gloss, learn, tip, term, rich, lines, pix, figure, tile, plate, scene, paint, card, cardInfo: info, cardHelp: helpHtml, cardMakes: makes, numberTip, back, mini, setting, signed, val, bar, pips, gems, shield, lozenge, chip, btn, sheet, fit, scaled,
  TYPE, RARITY, TRAIT, get zoom() { return ZOOM; }, get toning() { return { kept: IMGS.size, pictures: BAKE.n, ms: +BAKE.ms.toFixed(1), most: +BAKE.most.toFixed(1), waiting: BAKE.wait.size }; } };
api.lawPaths = LAW_PATHS;   // the symbols of the laws of the land as plain paths (the map draws them on its canvas)
// ---------------------------------------------------------------------------------------------------------------- the kinds of place
// One sign for every kind of site and of service, the same on the map and in every list: Kit.kind('healer') beside "A healer" in a town, in the
// map's panel, in a line that counts kinds. kind: [its drawing, its tone]. A drawing is the name of a symbol above, or the map's own shape on a field
// of 24 (a filled path, or { d, line } drawn as a line): map-view.js draws these very shapes, and takes them from here where the kit is loaded.
// The tones are the map's six: an enemy, help, gain, a quiet thing, a settlement, a crossing (kit.css, .ic.kind.t-…).
const KINDS = { fight: ['fight', 'foe'], elite: ['skull', 'foe'], lord: ['M3 7.5l4.6 4.2L12 4.5l4.4 7.2L21 7.5 19.3 17H4.7zM4.7 18.6h14.6v2H4.7z', 'foe'],
  healer: ['body', 'aid'], rest: ['M12 3.5L21.5 20H14l-2-5.5-2 5.5H2.5z', 'aid'], camp: ['rest', 'aid'],
  trader: ['shop', 'gain'], smith: ['M2.5 7.5h18v2.6c-2.6.2-4.4 1.2-5.3 3h-.2v2.4h2.5v3H6.5v-3H9v-2.4C8 11.4 5.6 10 2.5 9.6z', 'gain'], cache: ['find', 'gain'],
  trainer: [{ d: 'M12 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM12 7.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM8.5 15.8L6 21M15.5 15.8L18 21', line: 1.8 }, 'gain'],
  shrine: ['M10.8 2.5h2.4V7h4v2.4h-4V17h3.3v2H19v2.5H5V19h2.5v-2h3.3V9.4h-4V7h4z', 'calm'], door: ['M5 21V10a7 7 0 0 1 14 0v11zM8.2 21h7.6V10.2a3.8 3.8 0 0 0-7.6 0z', 'calm'],
  event: [{ d: 'M12 21v-8M12 13L6.5 6.5M12 13l5.5-6.5M6.3 10.7l.2-4.2 4.2.4M17.7 10.7l-.2-4.2-4.2.4', line: 2 }, 'calm'],
  unknown: [{ d: 'M8 8.6a4 4 0 1 1 5.9 3.5c-1.2.7-1.9 1.4-1.9 3M12 18.4v1.6', line: 2.2 }, 'calm'], job: ['promise', 'gain'],
  village: ['M3.5 12L12 5l8.5 7h-2.3v7.5h-4.4V15h-3.6v4.5H5.8V12z', 'home'], town: ['M4 20v-9l5-4 5 4v9zM15 20v-6l2.5-2.5L20 14v6z', 'home'],
  city: ['M5 21V9H4V4h3.2v2H10V4h4v2h2.8V4H20v5h-1v12h-4.5v-5a2.5 2.5 0 0 0-5 0v5z', 'home'], board: ['promise', 'home'], start: ['M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z', 'home'],
  bridge: ['M2 8.5h20v2.4h-1.6V17h-2.3a3.05 3.05 0 0 0-6.1 0 3.05 3.05 0 0 0-6.1 0H3.6v-6.1H2z', 'way'], ferry: ['M2.5 14.5h19l-3.5 5H6zM11 3.5h1.4V13H11zM13.4 4.5l5.6 8h-5.6z', 'way'],
  ford: [{ d: 'M3 9.5c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0M3 15c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0', line: 2 }, 'way'], pass: ['M2 19.5L8.5 7l3.5 6.2L15 8.5l7 11h-7.5L12 15.3 9.5 19.5z', 'way'] };
// Kit.kind('healer') · Kit.kind('rest', 'big'): the sign of a kind in its tone, or '' for a kind that has none
const kind = (n, cls) => { const k = KINDS[n]; if (!k) return ''; const g = k[0], body = typeof g === 'string' ? ICONS[g] || `<path fill="currentColor" fill-rule="evenodd" stroke="none" d="${g}"/>` : `<path fill="none" stroke="currentColor" stroke-width="${g.line}" d="${g.d}"/>`;
  return `<svg class="ic kind t-${k[1]}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`; };
// Kit.trade('healer', picture): who or what this is, as its sign with its word, at the foot of the picture. Without a picture the sign stands alone, large
const TRADE = { healer: 'Healer', rest: 'Rest', smith: 'Smith', trader: 'Trader', trainer: 'Trainer', shrine: 'Shrine', stranger: 'Stranger', today: 'Today', lead: 'Lead', job: 'Work' };
const trade = (n, pic, word) => { const s = kind(n); return s ? `<span class="k-who${pic ? '' : ' bare'} t-${KINDS[n][1]}">${pic || ''}<span class="k-sg">${s}<i>${word || TRADE[n] || ''}</i></span></span>` : pic || ''; };
Object.assign(api, { kinds: KINDS, kind, trade, trades: TRADE });
root.Kit = api;
})(typeof self !== 'undefined' ? self : this);
