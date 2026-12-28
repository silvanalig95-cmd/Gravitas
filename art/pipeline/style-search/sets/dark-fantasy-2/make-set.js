// Writes styles.json and subjects.json of the second dark fantasy round. Run: node art/pipeline/style-search/sets/dark-fantasy-2/make-set.js
// The style is settled: the designer chose the "Retro Dark Fantasy Illustration" LoRA at strength 1 after the first round. This
// round is about how to ask. What the first round showed, and what the designer said of it:
//   - A single thing asked for "alone" came on a blank ground of any colour (slate, white, red, black): "they look quite awkward.
//     Just having this plain blank background." So every subject now has a setting: where it is, and what is behind it.
//   - Two of five figures had a pale margin. Nothing here names a picture, a print, a card or a frame, and every prompt says that
//     the scene goes on past the edges. Where a margin still comes, it is cut off when the pictures are brought into the game.
//   - Gear and followers will be seen small, in the square fields of an inventory: they are square, the thing fills the image,
//     and what is behind it is near, dark and simple. A card picture is freer: its subject may sit in its scene.
//   - The line about the setting of the world named timber and stone, and every figure got a timber or stone wall behind it.
//     It now names the time and the country only.
// Every sentence that must be the same in every picture stands here once, so that it cannot drift between prompts.
'use strict';
const fs = require('fs'), path = require('path');

const LORA = { name: 'dark_fantasy_illustration_Flux-000031.safetensors', trigger: 'dark_fantasy_illustration', page: 'https://civitai.com/models/1041229' };

// ---- how each kind of image is framed: the same for every subject of that kind. {setting} and {mood} belong to the subject. ----
const SMALL = 'so that it reads at a glance even when the image is shown very small';
const FRAME = {
  card: 'A close view of {subject}, {setting}. It is large and in the middle of the image, and it is the sharpest and brightest thing in it; what lies around it is dimmer and simpler.',
  item: 'A close view of a single object: {subject}, {setting}. The object is seen whole, stands in the middle and fills most of the image, clearly lit and boldly drawn; what lies around it is near, dark and simple, ' + SMALL + '.',
  follower: 'A half-length view, from the waist up, of {subject}, {setting}. The head is in the upper middle of the image and the figure fills most of it, clearly lit and boldly drawn; what lies behind is dim and simple, ' + SMALL + '.',
  'follower-whole': 'A full-length view of {subject}, {setting}. The whole figure, from head to foot, stands in the middle and fills the height of the image, clearly lit and boldly drawn; what lies behind is dim and simple, ' + SMALL + '.',
  figure: 'A full-length view of {subject}, {setting}. The whole figure is seen from head to foot, turned a little towards the left, and fills most of the height of the image.',
  place: 'A wide, low view of a quiet place with nobody in it: {subject}. The shapes are large and few.',
  background: 'A very wide view of a quiet place with nobody in it, seen at eye level like a stage: {subject}. The middle of the image is open ground; the things of the place stand at the far left, at the far right and in the distance.',
  event: 'A scene with a few small whole figures, seen from a little way off: {subject}. It reads at a glance who is there and what is happening.' };
const COLOUR = 'The colours are few and strong: {accent}, with deep black shadows.';
const EDGE = 'The scene continues beyond every edge of the image.';
// the time and the country, and nothing that could become a background
const WORLD = 'The time is the late Middle Ages, in northern Europe.';

// ---- the subjects: who or what; its setting (where it is, what is behind it); its mood; its colours ----
const S = (id, cls, seed, accent, mood, subject, setting, tests) => ({ id, class: cls, seed, accent, mood, subject, setting, tests });
const SUBJECTS = [
  // cards: the subject may sit in a scene
  S('strike', 'card', 1101, 'deep red and cold steel grey', 'Cold and clear: the steel catches the light.',
    'a plain longsword with a straight crossguard and a leather-wrapped grip', 'driven point-first into the trampled earth of a battlefield, with broken spears and a torn banner far behind it under a heavy sky', 'a long thin thing in a square, now with a place around it'),
  S('raised-shield', 'card', 1102, 'steel blue', 'Steady and stubborn: it has held, and it will hold.',
    'a battered knight\'s shield, flat along the top and pointed at the foot, with a broken-off arrow shaft sticking out of its face', 'propped upright against the stone wall of a gatehouse, with spent arrows lying on the ground around it', 'the first round gave a tree stump and a spear for "the stump of a broken arrow"'),
  S('curse', 'card', 1103, 'sickly violet', 'Uncanny and quiet, with very little light.',
    'a crude straw doll pierced through by three long iron nails', 'hanging on a cord from a roof beam inside a dark hut, with bundles of dried herbs dim behind it', 'a dark card: the black may stay, but it is the dark of a room'),
  S('mend', 'card', 1106, 'warm gold and leaf green', 'Gentle and warm, in soft daylight: an image of care.',
    'a healer\'s two hands winding a clean linen bandage round a wounded forearm', 'over a rough wooden table with a bowl of water and a bundle of herbs on it, in a room lit by a window', 'a light card; hands'),
  S('vigil', 'card', 1107, 'warm candle gold', 'Calm and hopeful: one small warm light holding a large dark at bay.',
    'a single thick candle burning, wax run down its side, with a small wooden cross leaning beside it', 'on the stone ledge of a chapel wall, with the dark of the nave behind it', 'light inside the dark'),
  S('hound', 'card', 1104, 'ochre brown', 'Loyal and alert, in plain daylight.',
    'a lean war hound with a studded leather collar, standing in profile with its head up and its ears pricked', 'on a windswept heath, with low hills and a grey sky behind it', 'a beast; the first round set it on a flat red ground'),
  // gear: seen small, in a square field
  S('reliquary', 'item', 3102, 'tarnished bronze and bone white', 'Solemn and precious, glinting softly.',
    'a small reliquary, a house-shaped casket of gilded bronze on four short feet, with a round crystal window in its front and a single finger bone to be seen behind the crystal', 'standing on an embroidered altar cloth, with the dark of a chapel behind it', 'the first round gave a pot on legs: now the shape is named'),
  S('tonic', 'item', 3103, 'clear green and warm gold', 'Clean and bright: the glass catches the light.',
    'a small round flask of thick green glass, stoppered with a cork and sealed with wax, half full of a clear tonic, with a sprig of dried herbs tied to its neck', 'standing on a wooden shelf among dim jars and bundles of herbs', 'glass and liquid; worked in the first round'),
  S('arming-sword', 'item', 3104, 'cold steel grey and brown leather', 'Plain and well kept: a working blade.',
    'a short arming sword in a worn leather scabbard, with its belt wound around it', 'lying across a rough wooden table, lit by a candle that stands out of view', 'a long thing in a small square: does it still read'),
  S('lantern', 'item', 3105, 'warm lantern yellow and black iron', 'A small steady light in a dark place.',
    'a hooded iron lantern with a window of horn and a small flame burning inside it', 'hanging from an iron hook on a timber post, with the dark of a stable behind it', 'a thing that gives light'),
  S('boots', 'item', 3106, 'brown leather and ember orange', 'Homely and worn: they have walked a long way.',
    'a pair of worn leather riding boots, mended at the toe', 'standing side by side on the flagstones before a hearth, with a low fire glowing behind them', 'a plain, dull thing: does it stay worth looking at'),
  S('tooth-charm', 'item', 3107, 'bone white and dull silver', 'Small, old and a little sinister.',
    'a charm made of a wolf\'s tooth bound in silver wire, on a leather cord', 'lying on a fold of dark wool cloth', 'a very small thing made large'),
  // followers: seen small, in a square field
  S('torchbearer', 'follower', 6101, 'torch orange and deep blue', 'Watchful, and brave for his age, lit warm by his own torch.',
    'a torchbearer, a thin boy of twelve with cropped hair, in a patched wool tunic too big for him, holding a burning torch up beside his head', 'on a road at night, with the dark of a wood behind him', 'a child who is not sweet; a light held near the face'),
  S('hired-blade', 'follower', 6102, 'rust red and steel grey', 'Hard and unimpressed: he is waiting to be paid.',
    'a hired blade, a scarred man of forty with a broken nose and a short grey beard, in a padded jack with a mail collar, one hand resting on the hilt of the sword at his hip', 'in the doorway of a tavern, with the lit room dim behind him', 'a hard face that is not a villain\'s'),
  S('pilgrim', 'follower', 6103, 'dusty grey and pale gold', 'Tired and steady, in mild daylight: someone good to walk beside.',
    'a pilgrim, a weathered woman of fifty in a broad-brimmed hat with a scallop shell pinned to it and a grey travelling cloak, both hands on the head of her staff', 'on an open road by day, with low hills behind her', 'a plain woman of fifty; a light follower'),
  S('torchbearer-whole', 'follower-whole', 6101, 'torch orange and deep blue', 'Watchful, and brave for his age, lit warm by his own torch.',
    'a torchbearer, a thin boy of twelve with cropped hair, in a patched wool tunic too big for him, holding a burning torch up beside his head', 'standing on a road at night, with the dark of a wood behind him', 'the same follower from head to foot, to set beside the half-length one: which reads better small'),
  // figures: enemies and the player's own, upright
  S('revenant-knight', 'figure', 2101, 'cold steel blue', 'Cold and still: he has stood here a long time, and a faint light lies on the steel.',
    'a revenant knight, a dead man in rusted plate armour with the visor shut and a torn surcoat hanging from his shoulders, both hands resting on the pommel of a notched longsword set point down before him', 'standing among the leaning stones of an old graveyard at night, with a ruined chapel dim behind him', 'a dark figure; armour; hands on a hilt'),
  S('bog-witch', 'figure', 2103, 'marsh green and violet', 'Sly and unsettling, in a dim marsh light.',
    'a bog-witch, an old woman with a lined, hard face and lank grey hair, in layers of wet rags hung with roots and small bones, barefoot, bent over a crooked staff', 'standing at the edge of a marsh at dusk, with reeds and dead trees in the mist behind her', 'an old, plain woman'),
  S('ferryman', 'figure', 2102, 'river green, with the warm yellow of a lantern', 'Patient and weary, lit from below by his lantern.',
    'an old ferryman, gaunt and stooped, in a hood and a long patched coat, with a tall ferry pole in one hand and an iron lantern hanging from the other', 'standing on the planks of his flat ferry at night, with a wide misty river behind him', 'two hands holding two things; the first round set him before a blank pale ground'),
  S('lay-sister', 'figure', 2104, 'white and soft blue, with a little warm gold', 'Bright and kind: clear daylight on white linen, someone people are glad to see.',
    'a lay sister of a hospital order, a woman of middle years with a calm, kind, weathered face, in a plain grey habit with a white linen veil and apron, her sleeves rolled to the elbow, holding a wide pewter basin of water in both hands', 'standing in the cloister of a hospital by day, with stone arches and a sunlit garden behind her', 'a figure of hope; the first round gave a pale margin and a basket for the basin'),
  S('knight-errant', 'figure', 2105, 'warm gold and deep red', 'Upright and resolute, in clear morning light: a man others would follow.',
    'a knight errant, a lean man of thirty with a short beard, bareheaded, in worn mail under a plain surcoat, his helm under one arm and the other hand resting on the hilt of the sword at his hip', 'standing on a road at sunrise, with open fields and a far church tower behind him', 'a hero; the first round gave a white frame all round'),
  // places and scenes: these filled the image in the first round and are kept
  S('barrow-field', 'place', 4101, 'night blue and bone white', 'Silent and cold, under moonlight.',
    'a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right and empty moorland as far as the horizon', 'the first round put the skyline of a modern city on the horizon'),
  S('abbey-garden', 'place', 4103, 'leaf green and warm gold', 'Peaceful and sunlit: a safe place, a rest on a hard road.',
    'the walled herb garden of an abbey on a summer morning, with beds of herbs in neat rows, a stone well, one old apple tree in fruit, and the arches of the cloister behind', 'a light place; worked in the first round'),
  S('town-lanes', 'background', 4102, 'rust orange and slate blue', 'Tired and quiet, in the last light of the day.',
    'the back lanes of a poor market town at dusk, with leaning timber houses at both sides, an empty mud street between them, and a covered well in the distance', 'a stage with an empty middle; worked in the first round'),
  S('plague-cart', 'event', 5101, 'dull red and ash grey', 'Grim and hushed, under a heavy sky.',
    'a plague cart stopped before a village door marked with a painted cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway', 'a dark scene; several people doing one thing'),
  S('harvest-table', 'event', 5102, 'warm gold and autumn orange', 'Glad and warm, in late afternoon sun: a good day in a hard year.',
    'a harvest supper in a village yard, with a long trestle table under an old oak, six villagers sitting at it passing bread and a jug, and an old man standing at its end playing a fiddle', 'a light scene') ];
// places and scenes have no separate setting: their subject is the setting
for (const s of SUBJECTS) if (!FRAME[s.class].includes('{setting}')) { s.tests = s.setting; delete s.setting; }

const SIZE = { card: [1024, 1024, 'Card images', null], item: [1024, 1024, 'Gear (shown small, in a square field)', 'tile'], follower: [1024, 1024, 'Followers, half-length (shown small, in a square field)', 'tile'], 'follower-whole': [1024, 1024, 'Followers, whole figure, to compare', 'tile'],
  figure: [864, 1152, 'Figures', null], place: [1536, 640, 'Places (wide banner)', null], background: [1536, 640, 'Fight backgrounds', null], event: [1216, 832, 'Event scenes', null] };
const classes = {}; for (const [k, [width, height, label, view]] of Object.entries(SIZE)) { classes[k] = { label, width, height, world: true, frame: FRAME[k] }; if (view) classes[k].view = view; }

const plain = {}, named = {}; for (const k of Object.keys(FRAME)) { plain[k] = FRAME[k] + ' {mood}'; named[k] = FRAME[k] + ' ' + COLOUR + ' {mood}'; }
const lora = { 'flux1-dev': [{ name: LORA.name, strength: 1, trigger: LORA.trigger }] };
const styles = [
  { id: 'scene', label: 'A setting behind everything', about: 'Every subject in its place: a setting behind single things, the frame of its kind, its mood. Nothing about colour: the LoRA chooses.', style: '', style_end: EDGE, negative: '', frames: plain, loras: lora },
  { id: 'scene-colour', label: 'The same, colours named', about: 'The same, with the colours of the subject named. Does naming them steer the image, and is that better or worse than leaving the LoRA to it?', style: '', style_end: EDGE, negative: '', frames: named, loras: lora } ];

const small = SUBJECTS.filter(s => /^(item|follower)/.test(s.class)).map(s => s.id);
const presets = [
  { label: 'Second look: a setting behind everything, every subject', styles: ['scene'] },
  { label: 'The same with the colours named, every subject', styles: ['scene-colour'] },
  { label: 'Gear and followers only (the small squares), both ways', styles: ['scene', 'scene-colour'], subjects: small } ];

const out = (name, data) => fs.writeFileSync(path.join(__dirname, name), JSON.stringify(data, null, 1) + '\n');
out('styles.json', { title: 'Dark fantasy, second round: a setting behind everything, no blank grounds, no margins', featured: true, note: 'The second dark fantasy round: the chosen LoRA (' + LORA.page + ', file ' + LORA.name + ') at strength 1, with prompts that give every subject a setting. Written by make-set.js: change the sentences there and run it again. A prompt is: the trigger word of the LoRA, the frame of the subject\'s class with the subject and its setting set into it, in the second style the colours of the subject, its mood, the line about the time and the country, and the line that the scene goes on past the edges. {setting}, {accent} and {mood} come from the subject, in subjects.json.', presets, styles });
out('subjects.json', { note: 'The twenty-six subjects of the second dark fantasy round. A subject names who or what; its setting says where it is and what is behind it; its mood says how it feels and how light it is; its accent names its colours. Gear and followers are square and are shown small.', world: WORLD, classes, subjects: SUBJECTS });
console.log(`Written: ${styles.length} styles x ${SUBJECTS.length} subjects = ${styles.length * SUBJECTS.length} images.`);
