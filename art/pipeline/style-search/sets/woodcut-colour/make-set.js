// Writes styles.json and subjects.json of the coloured woodcut trial. Run: node art/pipeline/style-search/sets/woodcut-colour/make-set.js
// It follows the first woodcut trial (sets/woodcut), whose pictures were black and bone-white only, mostly with a paper margin
// round them, and at full LoRA strength often with onlookers nobody asked for. This set asks three questions:
//   1. Which way of bringing colour in suits the game: one middle tone, thin washes of a few colours, or a coloured ground?
//   2. Does a weaker LoRA let the colour through and drop the margin and the onlookers, and how much of the cut does it keep?
//   3. What does the model do with the same sentences and no LoRA at all?
// Every sentence that must be the same in every picture stands here once, so that it cannot drift between prompts.
'use strict';
const fs = require('fs'), path = require('path');

// ---- the LoRA under trial: it was trained on black-and-white prints, so colour needs it weaker ----
const LORA = { name: 'kako3_woodcut_cap_d6a3e11.safetensors', trigger: 'kako1 woodcut print', page: 'https://civitai.com/models/1131503' };
const STRENGTHS = [['', 0.7, 'LoRA 0.7'], ['-light', 0.5, 'LoRA 0.5']];

// ---- the words of the style: the same in every picture of the game ----
const MEDIUM = 'A coloured woodcut, cut with a knife into planks of wood and printed in black ink and a few flat colours: bold angular black lines, large areas of solid black, rough parallel hatching for the half-tones.';
// the crop sentence is said as a fact about the picture, because a model takes "no border" as a call for one
const FINISH = 'Stark, grave and plain: few lines, strong simple shapes, easy to read at a glance even when printed small. The colours are flat, muted and few. The picture is a close crop from the middle of a larger woodcut, so the inked image runs off all four edges of the frame.';
const WORLD = 'The setting is a harsh, poor, late-medieval northern land in decline.';

// ---- the colour: the question of the trial. {accent} is the one colour that belongs to the subject (see ACCENT). ----
const COLOUR = {
  tone: { label: 'One middle tone', about: 'A chiaroscuro woodcut: black lines, one flat middle tone in the colour of the subject, pale lights. One colour family a picture, so the colour can carry meaning (red for an attack, blue for a guard).',
    words: 'It is a chiaroscuro woodcut in three tones: black for the lines and the deep shadows, one flat middle tone of {accent} laid over most of the picture, and pale bone-white only where the light falls.' },
  wash: { label: 'Thin washes of a few colours', about: 'A hand-coloured woodcut, as in the early printed books: black lines with thin flat washes, the colour of the subject leading and two quieter colours beside it.',
    words: 'It is hand-coloured as the old printed books were: over the black lines lie thin, flat washes of muted colour, mostly {accent}, with a little dull ochre and a little grey-blue beside it, and each colour stays inside its cut shape.' },
  ground: { label: 'A coloured ground', about: 'The subject in black line and pale lights against one flat, deep field of its colour: nearest to the placeholder figures on their coloured arches.',
    words: 'Behind the subject the whole ground of the picture is one flat, deep field of {accent}, and the subject stands against it in black line and solid black with pale bone-white lights.',
    wide: 'The whole sky is one flat, deep field of {accent}, and the land and the things on it stand against it in black line and solid black with pale bone-white lights.' } };
const WIDE = ['place', 'background', 'event'];

// ---- how each kind of picture is framed: the same for every subject of that kind ----
const FRAME = {
  card: 'One thing, the only thing in the picture, large in the middle of a square picture, upright and seen straight on: {subject}. The space around it is plain and empty.',
  item: 'A single object, the only thing in the picture, in the middle of a square picture, upright and seen straight on, the whole of it in view: {subject}. The space around it is plain and empty.',
  figure: 'One whole standing figure, from head to foot, the only figure in the picture, in the middle of an upright picture, turned a little towards the left side of the picture: {subject}. The figure fills most of the height of the picture, and the space beside and behind it is plain and empty.',
  place: 'A wide, low view of a deserted place where nothing lives or moves: {subject}. The horizon lies low and the sky takes most of the picture; the shapes are large and few.',
  background: 'A very wide view of a deserted place where nothing lives or moves, seen at eye level like an empty stage: {subject}. The middle of the picture is open and empty; the things of the place stand at the far left, at the far right and in the distance.',
  event: 'A scene with a few small whole figures, seen from a little way off: {subject}. It reads at a glance who is there and what is happening.' };

// ---- the colour that belongs to a subject. A fixed, small vocabulary: the same words wherever the same meaning returns. ----
const ACCENT = { attack: 'dull blood red', guard: 'cold slate blue', curse: 'bruised violet', companion: 'dull ochre yellow', gear: 'tarnished bronze brown',
  cold: 'cold slate blue', river: 'murky river green', uncanny: 'bruised violet', night: 'deep night blue', dusk: 'smoky rust orange', death: 'dull blood red' };

// ---- the twelve subjects, as in the first trial. A subject line says who or what, what it wears or is made of, and what it does: no colours, no light, no style. ----
const S = (id, cls, seed, accent, subject, tests) => ({ id, class: cls, seed, accent: ACCENT[accent], subject, tests });
const SUBJECTS = [
  S('strike', 'card', 1101, 'attack', 'a plain longsword standing point up, with a straight crossguard and a leather-wrapped grip', 'one thing alone and straight; a long thin shape in a square'),
  S('raised-shield', 'card', 1102, 'guard', 'a knight\'s shield, flat along the top and pointed at the foot, battered and dented, with the stump of a broken arrow standing in its face', 'a broad flat shape; in the first trial it turned into a gravestone'),
  S('curse', 'card', 1103, 'curse', 'a crude straw doll hanging from a cord, pierced through by three long iron nails', 'the uncanny without a face; small parts that must stay readable'),
  S('hound', 'card', 1104, 'companion', 'a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck', 'a beast: four legs, a believable body, no cuteness'),
  S('low-blow', 'card', 1105, 'attack', 'a bare, scarred forearm thrusting a short dagger upward, the fist tight around the grip', 'a deed and not a thing: a hand, and whether a card can show an action'),
  S('revenant-knight', 'figure', 2101, 'cold', 'a revenant knight, a dead man in rusted plate armour with the visor shut, standing with both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders', 'armour, a still pose, hands on a hilt; in the first trial a crowd of faces stood behind him'),
  S('ferryman', 'figure', 2102, 'river', 'an old ferryman, gaunt and stooped, in a hood and a long patched coat, leaning on a tall ferry pole held in one hand, an iron lantern hanging from the other', 'a face in shadow, two hands holding two things, a long straight pole'),
  S('bog-witch', 'figure', 2103, 'uncanny', 'a bog-witch, an old woman with a lined, hard face, in layers of wet rags hung with roots and small bones, barefoot, bent over a crooked staff, lank hair across half her face', 'an old, plain woman (models make women young and pretty); rags; bare feet'),
  S('reliquary', 'item', 3102, 'gear', 'a small reliquary, a metal casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal', 'fine metalwork in a coarse medium; an inside seen through glass'),
  S('barrow-field', 'place', 4101, 'night', 'a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right', 'a wide strip; few large shapes; night'),
  S('town-lanes', 'background', 4102, 'dusk', 'the back lanes of a poor market town at dusk, leaning timber houses at both sides, an empty mud street between them, a covered well in the distance', 'a stage with an empty middle, where two figures will be set left and right; in the first trial onlookers stood in it'),
  S('plague-cart', 'event', 5101, 'death', 'a plague cart stopped before a village door marked with a painted cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway', 'several people doing one thing; hands; a mark on a door that must not turn into writing') ];

const SIZE = { card: [1024, 1024, 'Card pictures', false], item: [1024, 1024, 'Items', false], figure: [864, 1152, 'Figures', true], place: [1536, 640, 'Places (wide banner)', true], background: [1536, 640, 'Fight backgrounds', true], event: [1216, 832, 'Event scenes', true] };
const classes = {}; for (const [k, [width, height, label, world]] of Object.entries(SIZE)) classes[k] = { label, width, height, world, frame: FRAME[k] };
const framesOf = c => { const f = {}; for (const k of Object.keys(FRAME)) f[k] = FRAME[k] + ' ' + (WIDE.includes(k) && c.wide ? c.wide : c.words); return f; };
const styles = [];
for (const [suffix, strength, how] of STRENGTHS) for (const [id, c] of Object.entries(COLOUR))
  styles.push({ id: id + suffix, label: `${c.label}, ${how}`, about: c.about, style: MEDIUM, style_end: FINISH, negative: '', frames: framesOf(c), loras: { 'flux1-dev': [{ name: LORA.name, strength, trigger: LORA.trigger }] } });
// the yardstick: the same sentences and no LoRA
styles.push({ id: 'wash-plain', label: `${COLOUR.wash.label}, no LoRA`, about: 'The same sentences with no LoRA: what the model does alone. If this is as good, the game needs no LoRA for its look, or its own.', style: MEDIUM, style_end: FINISH, negative: '', frames: framesOf(COLOUR.wash) });

const out = (name, data) => fs.writeFileSync(path.join(__dirname, name), JSON.stringify(data, null, 1) + '\n');
out('styles.json', { title: 'Woodcut with colour: the Kollwitz LoRA, weaker', note: 'The coloured woodcut trial: one ready-made LoRA (' + LORA.page + ') at two reduced strengths, three ways to bring colour in, and one style without the LoRA as a yardstick. Written by make-set.js: change the sentences there and run it again. A prompt is: the trigger words of the LoRA, style, the frame of the subject\'s class with the subject set into it and the words about colour after it, the line about the world (figures, places, backgrounds and events), style_end. {accent} is the colour of the subject, from subjects.json.', styles });
out('subjects.json', { note: 'The twelve subjects of the coloured woodcut trial, the same as in the first woodcut trial, with two reworded where that trial misread them. A subject line names who or what, what it wears or is made of, and what it does. No colours, no light and no style words in the line: the one colour that belongs to a subject is its accent, taken from the small fixed list in make-set.js.', world: WORLD, classes, subjects: SUBJECTS });
console.log(`Written: ${styles.length} styles x ${SUBJECTS.length} subjects = ${styles.length * SUBJECTS.length} pictures.`);
for (const [sid, id] of [['tone', 'strike'], ['wash', 'bog-witch'], ['ground', 'town-lanes']]) { const s = SUBJECTS.find(x => x.id === id), st = styles.find(x => x.id === sid), c = classes[s.class];
  console.log(`\n[${st.id} / ${id}]\n${LORA.trigger}, ${[st.style, st.frames[s.class].replace('{subject}', s.subject), c.world ? WORLD : '', st.style_end].filter(Boolean).join(' ').replace(/\{accent\}/g, s.accent)}`); }
