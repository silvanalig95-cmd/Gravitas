// Writes styles.json and subjects.json of the dark fantasy trial. Run: node art/pipeline/style-search/sets/dark-fantasy/make-set.js
// The LoRA is the designer's own choice: "Retro Dark Fantasy Illustration". Its look is its own: black grounds, a few flat
// strong colours, dense scratched line. So the prompts say little about style. What they must say is what the LoRA cannot know:
//   what is in the picture, how it is framed, and its mood: a picture of this game may be dark or light or anything between.
// The trial asks three questions:
//   1. Left alone (trigger word, subject, mood and nothing else): what does the LoRA do, and is it right for cards, figures and places?
//   2. Led (a black ground behind single things, the colours named): can the colour of a card be chosen, and do the grounds stay alike?
//   3. How strong: 0.8, 1.0 or 1.2?
// Every sentence that must be the same in every picture stands here once, so that it cannot drift between prompts.
'use strict';
const fs = require('fs'), path = require('path');

const LORA = { name: 'dark_fantasy_illustration_Flux-000031.safetensors', trigger: 'dark_fantasy_illustration', page: 'https://civitai.com/models/1041229' };

// ---- how each kind of picture is framed: the same for every subject of that kind ----
const FRAME = {
  card: 'One thing alone, large in the middle of a square picture, upright and seen straight on: {subject}.',
  item: 'A single object alone in the middle of a square picture, upright and seen straight on, the whole of it in view: {subject}.',
  figure: 'One whole standing figure from head to foot, alone in an upright picture, turned a little towards the left: {subject}. The figure fills most of the height of the picture.',
  place: 'A wide, low view of a quiet, empty place: {subject}. The shapes are large and few.',
  background: 'A very wide view of a quiet, empty place, seen at eye level like a stage: {subject}. The middle of the picture is open ground; the things of the place stand at the far left, at the far right and in the distance.',
  event: 'A scene with a few small whole figures, seen from a little way off: {subject}. It reads at a glance who is there and what is happening.' };

// ---- what the led styles add. {accent} and {mood} belong to the subject. ----
const GROUND = { card: 'Behind it is a plain, flat black ground.', item: 'Behind it is a plain, flat black ground.', figure: 'Behind the figure is a plain, flat black ground, with a little earth under the feet.' };
const COLOUR = 'The colours are few and flat: {accent}, and black.';
const READ = 'Strong, simple shapes that read at a glance even when the picture is shown small.';
// only what keeps the pictures in the right century; nothing about how dark or light the world is
const WORLD = 'The setting is late-medieval northern Europe: wool, linen, leather, iron, timber and stone.';

// ---- the subjects. A line says who or what, what it wears or is made of, and what it does. Its mood says how it feels and how
//      light it is; its accent names its colours. Dark and light subjects stand side by side on purpose. ----
const S = (id, cls, seed, accent, mood, subject, tests) => ({ id, class: cls, seed, accent, mood, subject, tests });
const SUBJECTS = [
  S('strike', 'card', 1101, 'deep red and cold steel grey', 'Cold and clear: the steel catches the light.',
    'a plain longsword standing point up, with a straight crossguard and a leather-wrapped grip', 'one thing alone and straight; a long thin shape in a square'),
  S('raised-shield', 'card', 1102, 'steel blue', 'Steady and stubborn: it has held, and it will hold.',
    'a knight\'s shield, flat along the top and pointed at the foot, battered and dented, with the stump of a broken arrow standing in its face', 'a broad flat shape'),
  S('curse', 'card', 1103, 'sickly violet', 'Uncanny and quiet, with very little light.',
    'a crude straw doll hanging from a cord, pierced through by three long iron nails', 'a dark card; the uncanny without a face'),
  S('mend', 'card', 1106, 'warm gold and leaf green', 'Gentle and warm, in soft daylight: a picture of care.',
    'a healer\'s two hands winding a clean linen bandage round a wounded forearm, with a bowl of water and a bundle of herbs beside them', 'a light card: can this style be kind; hands'),
  S('vigil', 'card', 1107, 'warm candle gold', 'Calm and hopeful: one small warm light holding a large dark at bay.',
    'a single thick candle burning on a stone ledge, wax run down its side, with a small wooden cross leaning against the wall behind it', 'light inside the dark: hope without sweetness'),
  S('hound', 'card', 1104, 'ochre brown', 'Loyal and alert, in plain daylight.',
    'a lean war hound standing in profile, head up and ears pricked, with a studded leather collar round its neck', 'a beast: four legs, a believable body, no cuteness'),
  S('revenant-knight', 'figure', 2101, 'cold steel blue', 'Cold and still: he has stood here a long time, and a faint light lies on the steel.',
    'a revenant knight, a dead man in rusted plate armour with the visor shut, standing with both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders', 'a dark figure; armour, a still pose, hands on a hilt'),
  S('bog-witch', 'figure', 2103, 'marsh green and violet', 'Sly and unsettling, in a dim marsh light.',
    'a bog-witch, an old woman with a lined, hard face, in layers of wet rags hung with roots and small bones, barefoot, bent over a crooked staff, lank hair across half her face', 'an old, plain woman (models make women young and pretty); rags; bare feet'),
  S('ferryman', 'figure', 2102, 'river green, with the warm yellow of a lantern', 'Patient and weary, lit from below by his lantern.',
    'an old ferryman, gaunt and stooped, in a hood and a long patched coat, leaning on a tall ferry pole held in one hand, an iron lantern hanging from the other', 'neither dark nor light; two hands holding two things; a long straight pole'),
  S('lay-sister', 'figure', 2104, 'white and soft blue, with a little warm gold', 'Bright and kind: clear daylight on white linen, someone people are glad to see.',
    'a lay sister of a hospital order, a woman of middle years with a calm, kind, weathered face, in a plain grey habit with a white linen veil and apron, her sleeves rolled to the elbow, carrying a basin of water against her hip with a folded cloth over her arm', 'a figure of hope; a plain woman of middle years; white cloth in a style of black grounds'),
  S('knight-errant', 'figure', 2105, 'warm gold and deep red', 'Upright and resolute, in clear morning light: a man others would follow.',
    'a knight errant, a lean man of thirty with a short beard, bareheaded, in worn mail under a plain surcoat, standing straight with his helm under one arm and the other hand resting on the hilt of the sword at his hip', 'a hero, as the player\'s own figure would be: noble without swagger'),
  S('reliquary', 'item', 3102, 'tarnished bronze and bone white', 'Solemn and precious, glinting softly.',
    'a small reliquary, a metal casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal', 'fine metalwork; an inside seen through glass'),
  S('tonic', 'item', 3103, 'clear green and warm gold', 'Clean and bright: the glass catches the light.',
    'a small flask of thick green glass, stoppered with a cork and sealed with wax, half full of a clear tonic, with a sprig of dried herbs tied to its neck by a thread', 'a light item: glass, liquid, a small thing that must read at a glance'),
  S('barrow-field', 'place', 4101, 'night blue and bone white', 'Silent and cold, under moonlight.',
    'a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right', 'a dark place; a wide strip; few large shapes'),
  S('abbey-garden', 'place', 4103, 'leaf green and warm gold', 'Peaceful and sunlit: a safe place, a rest on a hard road.',
    'the walled herb garden of an abbey on a summer morning, with beds of herbs in neat rows, a stone well, one old apple tree in fruit, and the arches of the cloister behind', 'a light place: can this style show a haven by day'),
  S('town-lanes', 'background', 4102, 'rust orange and slate blue', 'Tired and quiet, in the last light of the day.',
    'the back lanes of a poor market town at dusk, leaning timber houses at both sides, an empty mud street between them, a covered well in the distance', 'a stage with an empty middle, where two figures will be set left and right'),
  S('plague-cart', 'event', 5101, 'dull red and ash grey', 'Grim and hushed, under a heavy sky.',
    'a plague cart stopped before a village door marked with a painted cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway', 'a dark scene; several people doing one thing; hands'),
  S('harvest-table', 'event', 5102, 'warm gold and autumn orange', 'Glad and warm, in late afternoon sun: a good day in a hard year.',
    'a harvest supper in a village yard, with a long trestle table under an old oak, six villagers sitting at it passing bread and a jug, and an old man standing at its end playing a fiddle', 'a light scene: plain people at ease, without turning sweet or comic') ];

const SIZE = { card: [1024, 1024, 'Card pictures', false], item: [1024, 1024, 'Items', false], figure: [864, 1152, 'Figures', true], place: [1536, 640, 'Places (wide banner)', true], background: [1536, 640, 'Fight backgrounds', true], event: [1216, 832, 'Event scenes', true] };
const classes = {}; for (const [k, [width, height, label, world]] of Object.entries(SIZE)) classes[k] = { label, width, height, world, frame: FRAME[k] };

const free = {}, led = {}; for (const k of Object.keys(FRAME)) { free[k] = FRAME[k] + ' {mood}'; led[k] = [FRAME[k], GROUND[k], COLOUR, '{mood}'].filter(Boolean).join(' '); }
const lora = strength => ({ 'flux1-dev': [{ name: LORA.name, strength, trigger: LORA.trigger }] });
const styles = [
  { id: 'free', label: 'Left alone, LoRA 1.0', about: 'The trigger word, the framing, the subject and its mood: nothing about colour or ground. What the LoRA does by itself.', style: '', style_end: '', negative: '', frames: free, loras: lora(1) },
  { id: 'led', label: 'Led, LoRA 1.0', about: 'The same, with a plain black ground behind single things and the colours of the subject named. Can the colour of a card be chosen, and do the grounds stay alike from card to card?', style: '', style_end: READ, negative: '', frames: led, loras: lora(1) },
  { id: 'led-soft', label: 'Led, LoRA 0.8', about: 'The led style with the LoRA weaker: the low end of what its maker gives for FLUX.', style: '', style_end: READ, negative: '', frames: led, loras: lora(0.8) },
  { id: 'led-strong', label: 'Led, LoRA 1.2', about: 'The led style with the LoRA stronger: the high end of what its maker gives for FLUX.', style: '', style_end: READ, negative: '', frames: led, loras: lora(1.2) } ];

// what the start menu offers for this set
const presets = [
  { label: 'First look: the style left alone and the style led, every subject', styles: ['free', 'led'] },
  { label: 'How strong: the led style at LoRA 0.8, 1.0 and 1.2, six subjects', styles: ['led-soft', 'led', 'led-strong'], subjects: ['strike', 'mend', 'revenant-knight', 'lay-sister', 'abbey-garden', 'plague-cart'] },
  { label: 'Only the light subjects, left alone and led', styles: ['free', 'led'], subjects: ['mend', 'vigil', 'lay-sister', 'knight-errant', 'tonic', 'abbey-garden', 'harvest-table'] } ];

const out = (name, data) => fs.writeFileSync(path.join(__dirname, name), JSON.stringify(data, null, 1) + '\n');
out('styles.json', { title: 'Dark fantasy, first round: the LoRA left alone, and led onto a black ground', note: 'The dark fantasy trial: one ready-made LoRA (' + LORA.page + ', file ' + LORA.name + '), left alone and led, and the led style at three strengths. Written by make-set.js: change the sentences there and run it again. A prompt is: the trigger word of the LoRA, the frame of the subject\'s class with the subject set into it, for the led styles the ground and the colours, the mood of the subject, the line about the setting (figures, places, backgrounds and events), and for the led styles a line about plain shapes. {accent} and {mood} come from the subject, in subjects.json.', presets, styles });
out('subjects.json', { note: 'The eighteen subjects of the dark fantasy trial, dark and light side by side. A subject line names who or what, what it wears or is made of, and what it does. Its mood says how it feels and how light it is; its accent names its colours. The LoRA brings the style.', world: WORLD, classes, subjects: SUBJECTS });
console.log(`Written: ${styles.length} styles x ${SUBJECTS.length} subjects = ${styles.length * SUBJECTS.length} pictures.`);
for (const [sid, id] of [['free', 'mend'], ['led', 'lay-sister'], ['led', 'abbey-garden']]) { const s = SUBJECTS.find(x => x.id === id), st = styles.find(x => x.id === sid), c = classes[s.class];
  console.log(`\n[${st.id} / ${id}]\n${LORA.trigger}, ${[st.style, st.frames[s.class].replace('{subject}', s.subject), c.world ? WORLD : '', st.style_end].filter(Boolean).join(' ').replace(/\{accent\}/g, s.accent).replace(/\{mood\}/g, s.mood)}`); }
