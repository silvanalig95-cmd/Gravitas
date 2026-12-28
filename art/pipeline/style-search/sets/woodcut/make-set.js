// Writes styles.json and subjects.json of the woodcut trial. Run: node art/pipeline/style-search/sets/woodcut/make-set.js
// Every sentence that must be the same in every picture stands here once, so that it cannot drift between prompts.
'use strict';
const fs = require('fs'), path = require('path');

// ---- the LoRA under trial ----
const LORA = { name: 'kako3_woodcut_cap_d6a3e11.safetensors', trigger: 'kako1 woodcut print', page: 'https://civitai.com/models/1131503' };
const STRENGTHS = [['', 1, 'full strength'], ['-soft', 0.75, 'strength 0.75']];

// ---- the words of the style: the same in every picture of the game ----
const MEDIUM = 'A black-and-white woodcut print, cut with a knife into a plank of wood and printed in black ink: bold angular lines, large areas of solid black, rough parallel hatching for the half-tones.';
const FINISH = 'Stark, grave and plain: few lines, strong simple shapes, easy to read at a glance even when printed small. Pure black and pure white only, and the print fills the whole picture to its edges.';
const WORLD = 'The setting is a harsh, poor, late-medieval northern land in decline.';

// ---- how each kind of picture is framed: the same for every subject of that kind ----
const FRAME = {
  card: 'One thing alone, large in the middle of a square picture, upright and seen straight on: {subject}.',
  item: 'A single object, alone in the middle of a square picture, upright and seen straight on, the whole of it in view: {subject}.',
  figure: 'One whole standing figure, from head to foot, alone in the middle of an upright picture, turned a little towards the left side of the picture: {subject}. The figure fills most of the height of the picture.',
  place: 'A wide, low view of an empty, deserted place: {subject}. The horizon lies low and the sky takes most of the picture; the shapes are large and few.',
  background: 'A very wide view of an empty, deserted place, seen at eye level like a stage: {subject}. The middle of the picture is open and empty; the things of the place stand at the far left, at the far right and in the distance.',
  event: 'A scene with a few small whole figures, seen from a little way off: {subject}. It reads at a glance who is there and what is happening.' };

// ---- the ground: what is behind the subject. This is the question of the trial. ----
const ALONE = ['card', 'item', 'figure'];
const GROUND = {
  free: { label: 'Ground left to the LoRA', about: 'No word about the ground: what the LoRA does when left alone. The yardstick for the other two.', words: {} },
  paper: { label: 'Black on bare paper', about: 'The subject in black on empty white paper. The game lays it on any paper or colour.',
    words: { card: 'It is printed in black on bare white paper, and around it is only empty paper.', item: 'It is printed in black on bare white paper, and around it is only empty paper.',
      figure: 'The figure is printed in black on bare white paper: behind it and around it is only empty paper, with a few short cut lines under the feet for the ground.',
      place: 'Printed in black on white paper: the sky is bare paper with a few long cut lines, and the land and the things on it are black.',
      background: 'Printed in black on white paper: the sky is bare paper, and the lower third of the picture is plain ground in a few cut lines.',
      event: 'Printed in black on white paper: the sky and the open ground are left as bare paper.' } },
  black: { label: 'White cut out of black', about: 'The whole ground solid black, the subject cut out of it in white. The game gives the black any colour.',
    words: { card: 'The ground of the whole picture is solid black: the thing is cut out of the black in white lines and white shapes, and around it is only black.', item: 'The ground of the whole picture is solid black: the object is cut out of the black in white lines and white shapes, and around it is only black.',
      figure: 'The ground of the whole picture is solid black: the figure is cut out of the black in white lines and white shapes, lit from the upper left, and around it is only black.',
      place: 'A night print: sky and land are solid black, and the shapes are picked out of the black in white lines and white edges, as by moonlight.',
      background: 'A night print: mostly solid black, the shapes picked out of it in white lines, and the lower third of the picture is plain black ground.',
      event: 'A night print: mostly solid black, with the figures and things cut out of it in white lines and white shapes.' } } };

// ---- how the game would colour a black-and-white picture: black becomes dark, white becomes light ----
const TINTS = [
  { id: 'bone', label: 'Bone on warm black', dark: '#14110f', light: '#dccfb6' }, { id: 'blood', label: 'Attack: blood red', dark: '#4a1012', light: '#ecdcc0' },
  { id: 'steel', label: 'Guard: steel blue', dark: '#14283a', light: '#d8e0e2' }, { id: 'violet', label: 'Curse: violet', dark: '#2b1638', light: '#d9d2c4' }, { id: 'bronze', label: 'Gear: bronze', dark: '#2a1d10', light: '#d2b27a' } ];

// ---- the twelve subjects. A subject line says who or what, what it wears or is made of, and what it does: no colours, no light, no style. ----
const S = (id, cls, seed, subject, tests) => ({ id, class: cls, seed, ground: 'black', accent: 'white', subject, tests });
const SUBJECTS = [
  S('strike', 'card', 1101, 'a plain longsword standing point up, with a straight crossguard and a leather-wrapped grip', 'one thing alone and straight; a long thin shape in a square'),
  S('raised-shield', 'card', 1102, 'a battered heater shield, dented and scarred, with the stump of a broken arrow standing in it', 'a broad flat shape; does the style keep it plain'),
  S('curse', 'card', 1103, 'a crude straw doll hanging from a cord, pierced through by three long iron nails', 'the uncanny without a face; small parts that must stay readable'),
  S('hound', 'card', 1104, 'a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck', 'a beast: four legs, a believable body, no cuteness'),
  S('low-blow', 'card', 1105, 'a bare, scarred forearm thrusting a short dagger upward, the fist tight around the grip', 'a deed and not a thing: a hand, and whether a card can show an action'),
  S('revenant-knight', 'figure', 2101, 'a revenant knight, a dead man in rusted plate armour with the visor shut, standing with both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders', 'armour, a still pose, hands on a hilt'),
  S('ferryman', 'figure', 2102, 'an old ferryman, gaunt and stooped, in a hood and a long patched coat, leaning on a tall ferry pole held in one hand, an iron lantern hanging from the other', 'a face in shadow, two hands holding two things, a long straight pole'),
  S('bog-witch', 'figure', 2103, 'a bog-witch, an old woman with a lined, hard face, in layers of wet rags hung with roots and small bones, barefoot, bent over a crooked staff, lank hair across half her face', 'an old, plain woman (models make women young and pretty); rags; bare feet'),
  S('reliquary', 'item', 3102, 'a small reliquary, a silver casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal', 'fine metalwork in a coarse medium; an inside seen through glass'),
  S('barrow-field', 'place', 4101, 'a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right', 'a wide strip; few large shapes; night'),
  S('town-lanes', 'background', 4102, 'the back lanes of a poor market town at dusk, leaning timber houses at both sides, a mud street, a covered well in the distance', 'a stage with an empty middle, where two figures will be set left and right'),
  S('plague-cart', 'event', 5101, 'a plague cart stopped before a village door marked with a painted cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway', 'several people doing one thing; hands; a mark on a door that must not turn into writing') ];

const SIZE = { card: [1024, 1024, 'Card pictures', false], item: [1024, 1024, 'Items', false], figure: [864, 1152, 'Figures', true], place: [1536, 640, 'Places (wide banner)', true], background: [1536, 640, 'Fight backgrounds', true], event: [1216, 832, 'Event scenes', true] };
const classes = {}; for (const [k, [width, height, label, world]] of Object.entries(SIZE)) classes[k] = { label, width, height, world, frame: FRAME[k] };
const styles = [];
for (const [suffix, strength, how] of STRENGTHS) for (const [id, g] of Object.entries(GROUND)) { const frames = {}; for (const k of Object.keys(FRAME)) if (g.words[k]) frames[k] = FRAME[k] + ' ' + g.words[k];
  styles.push({ id: id + suffix, label: `${g.label}, ${how}`, about: g.about, style: MEDIUM, style_end: FINISH, negative: '', frames, loras: { 'flux1-dev': [{ name: LORA.name, strength, trigger: LORA.trigger }] } }); }

const out = (name, data) => fs.writeFileSync(path.join(__dirname, name), JSON.stringify(data, null, 1) + '\n');
out('styles.json', { title: 'Woodcut, black and white: the Kollwitz LoRA (set aside: paper margins, no colour)', note: 'The woodcut trial: one ready-made LoRA (' + LORA.page + '), three ways to treat the ground behind the subject, each at two strengths. Written by make-set.js: change the sentences there and run it again. A prompt is: the trigger words of the LoRA, style, the frame of the subject\'s class with the subject set into it and the words about the ground after it, the line about the world (figures, places, scenes), style_end. tints: how the game would colour a black-and-white picture.', tints: TINTS, styles });
out('subjects.json', { note: 'The twelve subjects of the woodcut trial. The same as in the first search where possible, reworded for a print: a subject line names who or what, what it wears or is made of, and what it does. No colours, no light and no style words: those belong to the style, and stand in make-set.js once.', world: WORLD, classes, subjects: SUBJECTS });
console.log(`Written: ${styles.length} styles x ${SUBJECTS.length} subjects = ${styles.length * SUBJECTS.length} pictures.`);
for (const id of ['strike', 'bog-witch', 'town-lanes']) { const s = SUBJECTS.find(x => x.id === id), st = styles[1], c = classes[s.class]; console.log(`\n[${st.id} / ${id}]\n${LORA.trigger}, ${[st.style, (st.frames[s.class] || c.frame).replace('{subject}', s.subject), c.world ? WORLD : '', st.style_end].filter(Boolean).join(' ')}`); }
