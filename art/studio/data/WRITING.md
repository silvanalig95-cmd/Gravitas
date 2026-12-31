# How to write the prompt of a picture

Every picture of the game is painted by FLUX.1 dev with one style LoRA. The style is settled and is never described in a prompt. What a prompt
says is **what is in the picture**. `style.json` holds the sentence frame of each class of picture; the files in `prompts/` hold, for each asset
of `assets.json`, three short texts that are set into the frame:

```json
"gear/arming-sword": {
  "subject": "a short arming sword in a worn brown leather scabbard, a hand's breadth of bright blade showing, with a straight steel crossguard, a grip bound in dark cord, a round wheel pommel, and its sword belt wound round the scabbard",
  "setting": "lying straight across a rough wooden table, in the warm light of a candle that stands out of view",
  "mood": "Honest and well kept: a working blade, in warm candlelight."
}
```

- **subject**: who or what, and what it is doing. A noun phrase that begins with a small letter ("a", "an", "the", "two") and has no full stop.
  It is set in after "A close view of ...", "A full-length view of ...".
- **setting**: where it is and what is directly around and behind it. It begins with a small letter and has no full stop. It follows the subject
  after a comma: "..., {setting}." Places and fight grounds have no setting: their subject is the whole place.
- **mood**: one or two short sentences with a capital and a full stop: the feeling, and the light (where it comes from, how much there is).

A card has three more fields (its shot, who is seen, its light), and rules of its own: see "Card pictures". An entry of a prompt file whose
name begins with `_` is a note, not a prompt (`_thread`: what a school of cards keeps in common).

**A picture that is good keeps its prompt, to the letter.** The Studio compares the prompt a picture was painted with to the prompt it would
send now, and lists every difference under "Prompt changed since painted", from where it is painted again. So change a text only when the
picture shall be painted anew, and never change the frame of a class, `world`, `edge` or the trigger in `style.json`: that marks every picture
of the class. `check-prompts.js --changed` prints the list.

## The rules, each learned from a trial picture that went wrong

1. **The picture shows what the name says.** A player who sees the picture beside the name must think "yes, that". Read the facts of the
   asset too (`facts.does`, `facts.flavour`): they often say which detail matters. A card whose name is a deed shows the deed: see "Card
   pictures".
2. **One subject, large, doing one thing.** Not a list of five things. Subject: 12 to 45 words (two people doing something: up to 55).
3. **Always a setting, never a blank ground.** Name the place and what is behind the subject. A single object "alone" came out on a blank
   field of colour, which looked awkward.
4. **Every sky has a colour and a weather.** "A grey sky" or plain daylight came out as a blank white field. Write "a low storm-grey sky",
   "a dull red dusk", "a night sky with a thin moon". In a night or indoor scene, say what gives the light (a candle, embers, a lantern).
5. **Gear is seen from very close.** One object, described by its material, its shape, and two or three telling details. Its setting is the
   surface it rests or hangs on, within arm's reach: a table, a fold of cloth, straw, a wall with a hook. No room, no distance: a setting such
   as "with the dark of a chapel behind it" pulled the view back and made the object too small to read in an inventory square. Rarity shows in
   how the thing is made (common: plain and worn. rare and above: fine work, gilding, a relic. mythic: one uncanny trait), never in a glow.
   What the finished gear taught:
   - **Say the outline first, in plain words** ("a straight thick bar", "one wide open hoop", "a tall narrow box with a pointed roof"). The
     Crowbar became a pickaxe and the Hooded Lantern a cauldron ("squat and round, with a cone-shaped cap").
   - **A stick with something hanging from its end is painted as a broom or a mop**: the Penitent's Scourge, the Night Mother's Distaff. Lay
     it down, and lay the cords apart from one another.
   - **One thing, once.** A bow with arrows laid across it got an arrow for a string; a flail with three chains became three flails.
   - **A garment stands on a short wooden stand or hangs on a peg** (Brigandine, Gambeson: good). Laid out with its sleeves spread it grew
     hands (Arming Doublet); on a bed it was a rug (Hair Shirt); clear of the wall on a hook it got a wire hanger (Thorn Jack).
   - **Boots and shoes turn modern** when they are tall and laced: name the period's way of closing them (a strap, a thong wound round, a
     tied knot) and the flat sole without a heel.
6. **Cards** have rules of their own: the section "Card pictures". What this rule used to say (a card fits any character) is kept there.
7. **Followers** are half-length: who they are, their age, what they wear, what they hold, their look. Describe nothing below the waist and
   nothing that reaches the ground (no staff planted on the road, no boots, no path at their feet): a pilgrim described with her staff on an
   open road came out as a small whole figure. What they hold is held at chest height; the setting is what is behind their head and shoulders. A follower and the card that comes with
   them (`facts.belongsTo`) are described with the same words for their look. The same holds for a piece of gear and its card.
   Say "an old woman" or "an old man" first, and give a woman something no man has: "a herb-wife, a small bent woman with a brown deeply
   lined face" came out bearded. A young face turns into a cartoon with big eyes (The Squire): make it long and thin, with narrow eyes, looking
   aside. An animal is held by nobody: it stands or sits whole beside its keeper (The Hound-Keeper got a dog's head to hold).
8. **Characters and enemies** are whole standing figures: build, clothing, headgear, what is in each hand, the stance. The setting is where they
   stand and what is dimly behind them. An enemy that is several (`facts.several`) is at most three figures standing close together, one in
   front. The dead and the bodiless must look it. Grim and serious, never comic, and no heaps of gore. Whole standing figures are what the
   model does best: of 69 enemies nearly all came out sound. What went wrong was in their hands: an axe "standing on its head" became an anchor
   (The Headsman), a crossbow a longbow or a tangle (The Crossbowmen, The Black Fletcher), a sword planted point-down got a spearhead for a
   pommel (The Hollow King, The Fallen Paladin). One weapon, resting on a shoulder, held low, or in use; a longbow at full draw is safe (The
   Poacher). An enemy whose cards are about a crossbow keeps it, whatever paints more easily (The Black Fletcher plays Behind the Pavise,
   Steps Out to Span and The Black Bolt): describe the crossbow by its shape, "its curved steel bow spread wide like a pair of horns", held
   level in both hands, and leave the shield out of the subject.
9. **Places** are wide and empty of people: the whole place in a few large shapes, with its time of day and its sky. **Fight grounds** are the
   same place seen at eye level as a stage: open ground in the middle, the things of the place at the far left, the far right, and far off.
10. **The world**: the late Middle Ages in northern Europe, harsh and in decline. Swords, bows, crossbows, catapults: yes. Guns, machines,
    anything modern: no. The uncanny is physical and quiet (bones, fog, candle flames, eyes in the dark), not beams and sparkles.
    Some words of the period are painted as things of ours: "a low rope barrier" became the brass posts of a museum (The Lord's Champion),
    barrels became steel drums (Bulwark), a crossbow with a "walnut stock" a rifle (Quarrel), a straight road with ruts a railway (Kept at
    Last), "a tall flat-crowned hat" a top hat (The Witchfinder), carts standing without a beast small lorries (Cragmarch, Chalk Barrow), a plough
    left in the field a tractor (Harrowness), "a dead-straight main street" with a chain across it rails (the town in the ruins), "a tall timber
    beacon" a lattice mast of steel (Lumar). Describe the shape, or choose another thing: pack mules or yoked oxen for carts, one thick mast for a beacon.
11. **Light and dark both.** The world is dark, but not every picture is: healing, shelter, loyalty, and faith are warm and may be in daylight
    or firelight. Let the mood follow what the thing is.
12. **Never write** the words picture, image, print, poster, border, frame, card, illustration, drawing, painting, or any word for the style
    (woodcut, ink, engraving, dark fantasy): they made margins and frames, or fought the style. Never ask for writing, letters, or a readable
    sign: it comes out as scribble. A milestone and an account book bring it by themselves (the "1" on the milestone of Old Road, the
    cover of The Red Ledger): say a rough standing stone, a smooth red book. Never write "alone", "isolated", or "blank", "plain" or "white background".
13. **Vary within a group.** The pictures of one group (the enemies of one place, the gear of one kind) may share their things and their
    light, but differ in setting, stance, and detail, so that no two could be mistaken for each other at the size the game shows them. For
    the cards of a school the difference is planned and counted: see "The spread within a school".

Rules 3, 4, 10, 11, and 12 hold for cards as they stand.

## Card pictures

### Where these rules come from

In December 2026 nearly every card was painted: 229 of them, all with the frame of the class ("A close view of ..."). 138 stayed, 91 are
painted again. The first rule of this section had been that a card shows an emblem and nobody in it: Guard was a shield on a peg, Lunge a
heron. **That rule is gone. A card's picture shows the deed its name says**: a shove shows someone being shoved, a kick a kick. Some of these
come out badly, and then they are painted again. What follows is how to ask for a deed so that it seldom does.

Counted by the first words of the subject, of all 229: it begins with **a whole person** ("a hooded figure ..."): 12 of 49 had to be painted
again. With **a thing** ("a longsword ..."): 34 of 89. With **a hand, an arm, a boot, a knee**: 45 of 91. Name the person first, then what the
person does.

### What the picture shows

- **The name is a deed** (Shove, Press, Pry, Headbutt): someone does it, and we see it done, or about to be done, or just done.
- **The name is a thing, a place, or a state** (Broken Oath, Debt, Irons, The Pox): the thing itself, close and still, is right. So are most
  burdens. A state that a person is in (Weariness, Shame) shows the person.
- **The name is an idea** (Reckoning, Find the Beat, Clean Stroke): find who does it, to whom, and the one moment. Never build the idea into an
  object: Half-Sword was a breastplate on a stake and became a disc on a post, Pommel a ball on a sword.

Read `facts.does`, `facts.type`, and `facts.flavour`: they choose the moment. *Overreach* deals heavy damage and leaves you open, so the man
hangs far out over his front foot, and the one he missed stands calmly behind him.

### How to show a deed: a breath before the blow, or a breath after

The model cannot join two bodies. Whoever grips, stabs, or strikes another grows into him (Gouge, Knee, Headbutt, Shield Rim, Roll With It). So
the two stand apart, and the picture still says who did what:

| Name | Asked for, and broken | Now |
|---|---|---|
| *Shove* | two hands flat on a man's chest: one knight with four arms | the one falling off the end of a jetty, the other with both arms still stretched out |
| *Put the Boot In* | a boot in the ribs of a man curled on the ground | the kicker from behind, his leg swung back; before him a man sitting in the mud with an arm raised |
| *Sunder* | an axe splitting a shield | the axe in the mud, a man staggering back with half a shield on his arm |
| *Cut-Throat* | a knife across a throat, a hand over the mouth | a yawning sentry, and a black hood rising close behind him with a knife |
| *Riposte* | a blade running along a blade into a chest | one man at the end of a thrust, the other small and dim, reeling |

How to write it:

1. **Name each figure once, with clothing and colour, and say where it stands** ("three paces before him a man in a grey coat"). The clothing
   keeps the two apart. The one who does the deed comes first.
2. **Say what the hands do only as far as the deed needs it.** "Both arms stretched out before him" is a pose, and works. Fingers, grips and
   counted limbs do not.
3. **One weapon in the picture where one is enough.** Two in reach of one hand melt together: Press, Twin Cut, Great Stroke. Two that meet
   become one sword with two hilts: Counter-Cut, Find the Beat. A big shield and a spear, axe or hammer in one picture broke 8 times of 10
   (Match Him, Stop-Thrust, Let It Split). The beaten man has dropped his, or never had one.
4. **Bodies stand, lean, run, kneel, sit, or fall stiffly backwards.** Lying, bent double, upside down and rolling break (Old Scars, Spring
   Back, Roll With It). A leap has an upright body and spread arms.
5. **Nobody reaches in from outside.** An arm or a leg whose body is not in the picture lies there like a cut-off limb: The Given Word, Long
   Point, Loose, Brace. Show the whole archer, from the side, at full draw.
6. **A wound belongs to someone who is still.** On a figure in motion it was a mess of red (Bleed for It, Pick the Scab).

**What works, to take as patterns:**

- one large armoured or hooded figure, seen from the side, in a wide stance with one weapon: Strike, Lunge, Red Mist, Vengeance, Nothing Left
  to Lose;
- two figures apart with clear ground between them: Feint, Give Ground, Close In, Keep Moving;
- someone seen from behind: Hold Fast, Unshaken, Behind the Boards, His Back;
- one large thing in the front and a small enemy far behind it: Deflect, Exactly Enough;
- a hand with one simple object, very close: Call Them In, Through the Hole, Light the Hand;
- robed people, books that are shut, candles: nearly the whole Faith school;
- light from behind, and a flat sky of one strong colour, against which a shape is read at once.

### The shots

A card prompt names its **shot**: the kind of view. `style.json` has them under the class `card`; the frame sentence of a card's shot takes the
place of the frame of the class. `close` is the frame of the class itself, word for word. Every player card names its shot since the review of
29 December 2026; `close` holds for about a quarter of them, and no other shot for more.

| Shot | The picture | Who is in it | Tried? |
|---|---|---|---|
| `close` | Close and large, in the middle: whatever the subject says, one person, two, or a thing. Say in the subject from where it is seen | anybody | 229 cards |
| `deed` | One or two whole figures from the side, head to foot | one, two, many | its sentence is that of the enemies, which came out sound |
| `person` | One person from the waist up, doing one simple thing or none | one | the followers are painted like this |
| `back` | Over the shoulder of someone who is near and dark, onto what he sees or does | one, two, many | views from behind worked with `close` |
| `pair` | Two whole figures, one near and large, one farther back and smaller, clear ground between them | two | no |
| `below` | From the ground, looking steeply up: a blow about to fall, a preacher, a leap | anybody | no |
| `crowd` | Many small figures as one shape | many | no |
| `detail` | One thing, or one hand with one small thing, fills the picture | nobody, a hand | hands with one object worked with `close` |
| `above`, `through` | Straight down; out of the dark through an opening | anybody | no |
| `sign`, `thing`, `trace`, `place` | A creature or the weather; an object; what was left behind; a building or country: for burdens, things, and states | nobody | no |
| `ally` | An Ally: near and large, its head close below the upper edge, plain ground along the foot. The card must show who fights for you, and the words of an Ally are long: a beast that stands small in the middle of the picture is covered by them. Every Ally is painted like this, or as `person`, `close`, `deed`, or `below` | anybody | no |

Read the frame of your shot before you write: your subject and setting are set into it, and the whole must read as one sentence.
`node art/studio/data/check-prompts.js --show card/guard` prints it as it is sent. The frame's opening and your subject are the first sixty
words, which is all that one of the model's two readers takes in: the doer and the deed come first.

A card prompt, whole:

```json
"card/shove": {
  "shot": "deed",
  "who": "two",
  "light": "overcast",
  "subject": "two farm men at the end of a wooden jetty, the broad one in a rust-red hood leaning forward with both arms stretched out before him and his palms open, the thin one in a grey coat already falling backwards off the last plank, his arms flung up and one foot in the air",
  "setting": "over a wide grey harbour, with a moored fishing boat at one side and open water at the other, under a pale overcast sky with long bars of cloud",
  "mood": "Blunt and sudden: one push, and there is nothing behind him. Flat silver daylight on the water."
}
```

`who` and `light` are the plan of the card. The painter never sees them; the checker counts them, and checks them against the words.
`who` is one of: `nobody`, `a hand`, `one`, `two`, `many`. `light` is one of: `night`, `dusk`, `dawn`, `overcast`, `storm`, `low sun`,
`clear`, `snow`, `fog`, `fire` (by a flame, indoors or out), `window` (indoors by daylight). A card planned as `snow` has snow or ice in its
words.

### The field is four wide to five high, and the words lie over its foot

The painting fills the whole card. The game shows it in its full width, from the upper line of the card down behind a dark plate that rises from
the foot and carries the name and the words. The more words a card has, the higher the plate: a card of one line shows nearly the whole
painting, one of four or five lines a square of it, the longest texts a band across its upper half. So, for the writer:

- **What matters lies in the upper two thirds**: the face, the hands, the weapon, the thing the card is named after. The figure may stand on
  its feet, but the picture must still say its name when it ends at the knees.
- **Nothing that matters along the lower quarter.** Ground, water, grass, a table top, the hem of a cloak belong there.
- **Nothing that matters in the two upper corners.** The card's cost and its type mark lie over them. Sky, a wall, the dark under a roof
  belong there.
- **One figure, or two staggered in depth**, suit the field: one near and large, the other farther back, smaller and higher. Two figures side
  by side at one distance become small. Say it: "ten paces behind him", "far off across the field".
- **A tall thing suits it well** (a standing spear, a tower, a gallows, a raised axe). A long level thing (a spear held flat, a bridge, a row of
  people) is seen at a slant, or coming towards us, or it is cut off at the sides.
- **Left and right cannot be ordered.** "At one side ..., at the other ..." is as much as the model keeps.

Until 29 December 2026 cards were painted four wide to three high (and the first ones square). Those that are good stay in the game: it cuts them
to the tall window around their subject (`play/game/data/card-focus.json`). The Studio lists them under "Painted in the old shape"; painting them
again is a choice, not a need. The prompts written for the wide field name something for both sides: that does no harm in the tall one.

### Hands, weapons, and their words

- **A hand holds one simple thing, and its arm belongs to someone in the picture.** In a `detail` it may come in from the edge, large and still.
  "A hand", "a fist", "two hands" at the head of a subject give a giant hand (Quick Hands) or limbs without a body (Flat of the Spade).
- **A weapon by its common word**, with one short description: "a plain arming sword", "a long axe". A rare word is guessed at: "a flanged iron
  mace" became a drum. Where the word may not be known, describe the thing: "a wide-brimmed iron hat", not "a kettle hat". A crossbow is
  seen from the front, its steel bow spread like a pair of horns, or it becomes a rifle or a longbow.
- **Steel has a colour**: grey, dark, rusted. "Bright" or "white" steel, or light that "runs along the blade", came out as a flat white bar, far
  too large (Clean Stroke, The Unbroken Word). A sword held by someone is never longer than that person.
- **Things thrown or falling through the air** are few and plain: a flying gauntlet or hand hangs in the sky like the sun (Challenge).
- **Cords, ribbons and hair in a bunch** knot into something else: a cluster of knotted cords on a hilt became a ball of worms.
- **A horn at the lips** grew out of the head (The Long Note): the blower is bareheaded, and the horn points away from him.

### Who is seen

Every time a person appears, say who it is, with their clothing and its colour: "a farm man in a rust-red hood", "a woman in a blue kerchief", "a
friar in an undyed grey habit". Clothing was obeyed wherever it was given; where it was not, the model painted its own knight in blue. The words
soldier, warrior, fighter, swordsman, man-at-arms, and champion say nothing about clothing and bring him at once. Plate armour is painted well and
may be used anywhere, on one large figure. A closed helmet or a deep hood hides a face, and hidden faces were the better ones.

**A card fits any character** (this was rule 6). The player may be the Sworn, the Sellsword, or the Penitent, so a card never shows a
recognisable hero: the people on cards are the people of the land, seen from the side, from behind, hooded. Describe age and build, not a face.
The card of a follower shows that follower.

### The spread within a school

What is still to be painted is planned as a whole: a row for each card (what it does, its shot, who is seen, its light). `--plan <group>`
prints the table from the file. Look at the pictures that stay, too: a new one must not be taken for its neighbour. `--shots` checks, for every
school with eight cards or more still to be painted (the finished ones are judged by eye):

- **`close` and `deed` on at most half of them each, any other shot on at most a quarter.** Angles, distances and numbers of people differ.
- **Neighbours in the list** (the order in which the Studio and the game show the cards) never share both shot and light.
- **Nobody is seen on at most a quarter**, burdens and curses not counted.
- **No one light on more than a third, at least five lights on twelve cards or more, night and dusk on at most half.** Light and dark, whatever
  fits: a stabbing in bright noon sun, a promise kept in falling snow. The world is dark because of what is shown, not because it is always midnight.
- **A day needs something large that is light.** The style fills every shadow with black: name the light thing (snow, water, a pale sky, a lit
  wall, stubble, dust), not only the hour. Rule 4 stands: every sky gets its colour and its weather.

### What a school keeps in common

The cards of a school differ in shot and in light; what may hold them together is a **thread**: its things, its people, its places, its one
strong colour, each described in the same words in every card. It stands at the top of the school's file as `_thread`. It is a help for whoever
writes a school anew, not a duty. Rule 7 holds across classes: a follower or a piece of gear and the card that comes with it are described
in the same words, but the card is a different view from the tile of its owner.

The thread of the common cards is the levy's war: the rust-red shield, the wide-brimmed iron hat, the rust-red hood, the quilted linen coat; farm
men under arms; the timber fort, the bridge, the ford, the stubble field, the village street. The Oath school has its knights in white
surcoats, the Foul school its brown hoods and town lanes, the Faith school its robes and candles.

### What has not been tried

No shot but `close` has been painted when this was written. If the first dozen of `deed` come out smaller, stiffer, or more alike than the
`close` ones, give them `close` and write "seen from the side" into the subject: nothing else has to change. Then rewrite this paragraph.

## Enemy cards and trophies

The groups `cards-foe-*` and `cards-trophies`. All rules of the section "Card pictures" hold, with these on top:

- **An enemy's card is seen from where the player stands.** The one who does the deed faces us, comes at us, or looks past us; whoever suffers it is
  not in the picture. At least half of a group is like this ("coming towards us along the narrow lane, his cudgel already raised"). Only when the
  deed needs a second person is that person there, turned away and plain. So a player tells at a glance: this is done to me.
- **A signature shows the one who plays it.** `facts.playedBy` names the enemy. Look up its prompt in `prompts/figures.json` and describe the same person
  in the same words (build, clothing, headgear, weapon), shortened to what the view shows. Not the same pose and not the same place as there.
- **A card many enemies play** shows somebody ordinary who could be any of them: a footpad in a brown hood, a levy man, a robed one. Vary them.
- **A card that prepares another** (`facts.prepares`) shows the drawn breath: the arm going back, the bow being spanned, the bell rope in the hand.
  **The card that comes after** (`facts.comesAfter`) shows the same person in the same place a moment later, when it lands, from another view.
- **A trophy** is what the player took from a beaten boss, and now uses: the thing or the deed, without its former owner.
- The dead, the bodiless and the beasts do their deeds in their own way: say what is wrong with them in one plain detail.

## People, events, sites, and full screens

- **People** (`figure/…`, group `people`): half-length, like followers (rule 7), painted a little taller than wide. Someone the player talks to: who they are,
  age, clothing with its colour, what they hold at chest height, how they look at us. `facts.met` says where. Behind them the place where they are met,
  dim. They are not enemies: tired, sly, kind, proud, frightened, all of it, but nobody poses.
- **Events** (`event/…`): what the player sees on arriving, a breath before the choice. Read `facts` for what happens and what can be chosen, and show the
  question, not an answer. The player is never in the picture; whoever waits there may look at us. A wide field of three to two, with shots of its own
  (`style.json`, class `scene`): `wide` is the usual one; use at least six different shots over the group, and none on more than a third. The words of the event stand
  beside the picture, not over it: the whole field may be used.
- **Sites** (`site/…`): the place where a service is had or a kind of spot on the map, as one comes upon it: the door, the light in it, the one thing that
  says what it is. A person may be there, small. It must fit any land of the continent: no coast, no high mountains, no desert, unless the kind says so.
- **Full screens** (`screen/…`): very wide, few large shapes. `title` stands behind the name of the game, `heroes` behind the choice of a character, `death` and
  `victory` behind the end of a run. The upper middle stays quiet, for words.

## What worked in the trials

- "a healer's two hands winding a clean linen bandage round a wounded forearm" + "over a rough wooden table with a bowl of water and a bundle of
  herbs on it, in a room lit by a window" + "Gentle and warm, in soft daylight: an image of care." (hands doing one thing, a near setting.
  It came right in the trial. Most of what was asked for in the same way later did not: see "Hands, weapons, and their words")
- "a crude straw doll pierced through by three long iron nails" + "hanging on a cord from a roof beam inside a dark hut, with bundles of dried
  herbs dim behind it" (a dark scene whose dark is the dark of a room)
- Gear that read well small: a sword lying across a table beside a candle. A pair of boots standing before embers. A flask on a shelf among
  dried herbs. Each is close, on a surface, with a near light.
- The twelve places and the fight grounds: nobody in them, a few large shapes, one thing standing there, a sky of one strong colour.

## Checking

`node art/studio/data/check-prompts.js` lists every asset without a prompt and every prompt that breaks a rule that can be tested by machine.
A line that begins `FAULT` breaks a rule for certain; a line that begins `look` is a place to look at.

- `check-prompts.js <group>` shows one group (the groups are those of `assets.json`), `check-prompts.js <id>` one picture.
- `--show` prints the whole prompts as they will be sent. `--show card/strike` prints that one.
- `--strict` makes an asset without a prompt a fault.
- `--changed` lists what the Studio lists under "Prompt changed since painted", what it lists only for its old shape, and what has no picture.
- `--shots` applies the card rules in full to the cards still to be painted: one without a shot, or without `who` and `light`, is a fault, and
  so is a school that breaks a rule of the spread. Run it before a school is painted.
- `--plan` prints the plan of each school of cards as a table: id, shot, who, light, name; `*` marks a card still to be painted.

A picture painted from the very prompt that stands in the file has been judged by eye: the `look` lines leave it out, unless you name its id. For
the others the checker looks for wording that broke pictures: two bodies in a grip, a body that lies or is bent double, counted limbs, a limb
at the head of the subject, weapons that meet or enter a body, more than one kind of weapon, a shield beside a long weapon, an enemy who is only
"a foe", the words that bring the knight, bright steel, a person without clothing and its colour, things that bring writing or turn modern, a
`who` or a `light` that the words contradict, and a tall thing with nothing beside it. A hit may be innocent, and may be worth the risk
(*Counter-Cut* needs the axe stuck in the log): the machine reads words, not sense.

## Frames

The painter sometimes puts a frame round a picture that nobody asked for: a pale paper margin, or a dark bar down each side. No wording has
stopped it, so the prompts do not try: they say nothing about edges, margins, or borders beyond the one fixed sentence in `style.json`. The
Studio cuts a frame off when it takes a picture in (a band of one flat colour along a whole side, ending at a straight line), and figures are
painted two wide to three high, the shape at which the trial pictures came without side bars. A thin dark bar at one side or both still stands
in 17 of the 394 finished pictures (The Inquisitor's Mute, The Pale Saint, Rot, Quarter), most of them dark scenes. What a writer can do: give the top of
every picture something to be (rule 4). A blank pale sky runs into a paper margin, and then no tool can tell the two apart.

A card of the shot `through` asks for a dark surround on purpose. Name an opening with a curved or broken edge (an arch, a gap in a wall, a
cave mouth, a torn tent flap): two straight door jambs are exactly the band the Studio cuts off.
