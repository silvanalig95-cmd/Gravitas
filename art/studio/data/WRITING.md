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

## The rules, each learned from a trial picture that went wrong

1. **The picture shows what the name says.** A player who sees the picture beside the name must think "yes, that". Read the facts of the
   asset too (`facts.does`, `facts.flavour`): they often say which detail matters. A card shows its name by an emblem, not by acting it out:
   see "Card pictures".
2. **One subject, large, doing one thing.** Not a list of five things. Subject: 12 to 45 words (a card: 8 to 40).
3. **Always a setting, never a blank ground.** Name the place and what is behind the subject. A single object "alone" came out on a blank
   field of colour, which looked awkward.
4. **Every sky has a colour and a weather.** "A grey sky" or plain daylight came out as a blank white field. Write "a low storm-grey sky",
   "a dull red dusk", "a night sky with a thin moon". In a night or indoor scene, say what gives the light (a candle, embers, a lantern).
5. **Gear is seen from very close.** One object, described by its material, its shape, and two or three telling details. Its setting is the
   surface it rests or hangs on, within arm's reach: a table, a fold of cloth, straw, a wall with a hook. No room, no distance: a setting such
   as "with the dark of a chapel behind it" pulled the view back and made the object too small to read in an inventory square. Rarity shows in
   how the thing is made (common: plain and worn. rare and above: fine work, gilding, a relic. mythic: one uncanny trait), never in a glow.
6. **Cards** have rules of their own: the section "Card pictures". What this rule used to say (a card fits any character) is kept there.
7. **Followers** are half-length: who they are, their age, what they wear, what they hold, their look. Describe nothing below the waist and
   nothing that reaches the ground (no staff planted on the road, no boots, no path at their feet): a pilgrim described with her staff on an
   open road came out as a small whole figure. What they hold is held at chest height; the setting is what is behind their head and shoulders. A follower and the card that comes with
   them (`facts.belongsTo`) are described with the same words for their look. The same holds for a piece of gear and its card.
8. **Characters and enemies** are whole standing figures: build, clothing, headgear, what is in each hand, the stance. The setting is where they
   stand and what is dimly behind them. An enemy that is several (`facts.several`) is at most three figures standing close together, one in
   front. The dead and the bodiless must look it. Grim and serious, never comic, and no heaps of gore.
9. **Places** are wide and empty of people: the whole place in a few large shapes, with its time of day and its sky. **Fight grounds** are the
   same place seen at eye level as a stage: open ground in the middle, the things of the place at the far left, the far right, and far off.
10. **The world**: the late Middle Ages in northern Europe, harsh and in decline. Swords, bows, crossbows, catapults: yes. Guns, machines,
    anything modern: no. The uncanny is physical and quiet (bones, fog, candle flames, eyes in the dark), not beams and sparkles.
11. **Light and dark both.** The world is dark, but not every picture is: healing, shelter, loyalty, and faith are warm and may be in daylight
    or firelight. Let the mood follow what the thing is.
12. **Never write** the words picture, image, print, poster, border, frame, card, illustration, drawing, painting, or any word for the style
    (woodcut, ink, engraving, dark fantasy): they made margins and frames, or fought the style. Never ask for writing, letters, or a readable
    sign: it comes out as scribble. Never write "alone", "isolated", or "blank", "plain" or "white background".
13. **Vary within a group.** The pictures of one group (the enemies of one place, the gear of one kind) may share their things and their
    light, but differ in setting, stance, and detail, so that no two could be mistaken for each other at the size the game shows them. For
    the cards of a school the difference is planned and counted: see "The spread within a school".

Rules 3, 4, 10, 11, and 12 hold for cards as they stand.

## Card pictures

### Where these rules come from

The first fourteen cards were written to an earlier rule: a weapon in a fist, doing what the name says to a shadowed foe, with men behind.
All fourteen came out as one picture: an armoured knight, whole body, at middle distance, in the middle of a blow. The words began with the
weapon, but the sentence described a fight, so the model drew the fighter. And what such a sentence asks for (hands on long thin weapons, a
second body, the two in contact) is what this model draws worst. *Strike* got a sword held at the hilt and at the point. *Guard* asked for a
shield with an enemy's axe landing on it, and one knight carried both. *Overhand* asked for a flanged mace and got a great drum on a pole.
*Overreach* got two bodies run into one. Whoever was asked for, "a crouching soldier" or "a swordsman", the same knight in blue and a great
helm appeared: he is the Sworn, one of the three characters, and the model's own habit.

The same model, in the same weeks, painted the twelve places without a fault: each empty of people, a few large shapes, one thing standing
in it (a boat with a lantern, a well, a cart, a ring of stones), a crowd as one dark mass, a sky of one strong colour. The rules below ask
for that kind of picture.

### An emblem, not a film still

A card's picture is one clear thing that says the card's name at a glance, when the card is 190 pixels wide. The emblem books of the
Renaissance did this work: a picture, a motto, a short text, and the picture is never the motto acted out. *Guard* is a shield hung on a peg
with a fresh axe cut in it. *Lunge* is a heron striking at a fish. *Patience* is a mill wheel stopped by ice. *Press* is a hedge of spear
points seen from behind the men who carry them. Nobody has to count limbs to read it, so nothing is lost when the model miscounts them.

### The picture still shows what the name says

Rule 1 holds in this sense: the name is read from the picture by the clearest image of it, not by a figure acting out the verb. Ask of a
name:

- What **thing** is it? Guard: a shield. Bind: an axe held fast in a log.
- What does it **leave behind**? Sunder: a shield split in two in the mud. Slip: an empty cloak pinned to a door by a crossbow bolt.
- What **creature or weather** does the same? Lunge: a heron. Give Ground: a birch bent flat by a gale, and not broken.
- What **place** is it? Bulwark: a barricade across a street. Patience: a frozen mill.
- Who is **in the middle of it and not moving**? Unshaken: a watchman facing a dark wood. Take Stock: a captain looking over a field.

Read `facts.does`, `facts.type`, and `facts.flavour`: what the card does chooses between the candidates. *Overreach* deals heavy damage and
leaves you open, so its fox is far out on thin ice, and the duck it wanted is already in the air. A name that is an idea (Doubt, Debt,
Guilt) takes one concrete thing of the period, as before.

Six names, each done three ways with three different shots (the first of each row is the kind of answer to look for first):

| Name | One way | Another | A third |
|---|---|---|---|
| *Strike* | `detail`: the edge of an arming sword sunk in the iron-bound rim of a shield | `trace`: a hacked oak post in a drill yard, one deep fresh cut in it, pale chips on the earth | `sign`: a kestrel dropping out of a storm sky, claws open, just above the grass |
| *Guard* | `thing`: a rust-red shield on a peg on a fort gatepost, one fresh axe cut across it | `place`: a small timber fort on a rise, its gate shut and its bridge drawn up | `sign`: a hedgehog rolled tight on a path, a fox sitting a pace off |
| *Patience* | `place`: a watermill, its wheel stopped and sheathed in ice | `back`: an old angler in a brown wool cloak, seen from behind on a river bank, his rod propped on a forked stick | `sign`: a fox sitting quite still by a rabbit hole in a snowy bank |
| *Shove* | `pair`: two levy men on a jetty, one stumbling backwards off the end, the other three paces short of him | `above`: a rowing boat just pushed off, a widening gap of dark water between it and the jetty | `trace`: an overturned bench and a spilled jug before an open tavern door, one shoe on the threshold |
| *Doubt* | `back`: a traveller in a grey cloak, stopped where a track splits in fog | `place`: a ford whose stepping stones go under brown flood water halfway across | `detail`: a hand holding a key just short of the keyhole of an iron-bound door |
| *Lay On Hands* | `trace`: a pair of crutches left leaning on a wayside shrine, footprints going on down the road | `thing`: a stone basin of clear water on an infirmary windowsill, a folded linen cloth beside it | `crowd`: the sick sitting in a line along a cloister wall, all turned toward one lit door |

The last name is itself something these rules forbid (hands on a body). Many names in the schools are (Knee, Gouge, Headbutt, Cut-Throat).
Show what the act leaves, what it is done with, or what does the same in nature.

### The shots

Every card prompt names its **shot**: the kind of picture. `style.json` has, under the class `card`, a table `shots`. Each shot has a frame
sentence of its own, which says the view first, then what fills the picture, then what stays simple. The frame of a card's shot takes the
place of the frame of the class; everything else is put together as before. A card without a shot gets the frame of the class ("A close
view of ..."): that is how the schools not yet rewritten are still painted.

| Shot | The picture | Who is in it | What to write |
|---|---|---|---|
| `detail` | So close that one thing, or one hand with one thing, fills everything and is cut off by the edges | nobody, or a hand | The thing and its telling part. The setting is the surface, and the little that shows behind |
| `thing` | One object in its place: lying, standing, hanging, leaning | nobody | The object and how it rests. The setting is the place, and what is at each side |
| `trace` | What the act left behind when it was over | nobody | The things as they lie, and what they lie on |
| `person` | One person from the waist up, at rest, from the front, the side, or three-quarters | one | Who, how old, what they wear and its colour, which way they are turned. Nothing in the hands |
| `back` | One person seen from behind, looking into the scene | one | Who, and what they wear. The setting is what they look at: it is wide, and lighter than they are |
| `pair` | Two small figures far off and apart, before or after the blow | two | Who both are, what each is doing, and the distance between them ("three paces off") |
| `crowd` | Many small figures as one shape | many | The shape (a rank, a ring, a line, a knot), what they wear, where they are |
| `place` | A building or a piece of country | nobody | The one shape that matters, large, and the weather |
| `through` | Out of the dark, through an opening, onto something in the light | anybody | The thing seen. The setting begins "seen from ... through ..." and names the opening |
| `above` | Straight down from above | anybody | What reads from above: tracks, rows, a table top, hats and shields |
| `below` | From the ground, looking steeply up | anybody | A thing high up. The setting names what is at each side of it, and the sky |
| `sign` | A creature or the weather doing what the card does, out of doors | nobody | The creature or the event, and the one instant |

Read the frame of your shot in `style.json` before you write: your subject and setting are set into it, and the whole must read as one
sentence. `node art/studio/data/check-prompts.js --show card/guard` prints it as it is sent. The frame's opening and your subject are the
first sixty words, which is all that one of the model's two readers takes in: put the thing itself first in the subject, and its telling
detail early.

A card prompt, whole:

```json
"card/guard": {
  "shot": "thing",
  "who": "nobody",
  "light": "dawn",
  "subject": "a wooden shield, flat along the top and pointed at the foot, painted rust-red, hanging by its strap from an iron peg, with one fresh pale axe cut across its boards",
  "setting": "on the timber gatepost of a small fort, with the open gateway at one side and the log palisade running away at the other, in thin cold first light under a pale yellow dawn sky",
  "mood": "Steady and stubborn: it has held, and it will hold. Thin, cold morning light on scarred wood."
}
```

`who` and `light` are the plan of the card. The painter never sees them; the checker counts them, and checks them against the words.
`who` is one of: `nobody`, `a hand`, `one`, `two`, `many`. `light` is one of: `night`, `dusk`, `dawn`, `overcast`, `storm`, `low sun`,
`clear`, `snow`, `fog`, `fire` (by a flame, indoors or out), `window` (indoors by daylight). A card planned as `snow` has snow or ice in its
words.

### The field is four wide to three high

Cards are painted four wide to three high (1152 by 864, kept at 768 by 576). The window of a card has about that shape, and a square
painting lost a quarter of itself there, cut from the top and from the bottom. Now the card shows the whole painting. For the writer:

- **The subject lies in the middle band, with room at its sides.** Say what is at the sides: "with the open gateway at one side and the log
  palisade running away at the other". A wide field with nothing named for its sides invites a second copy of the subject. No trial of ours
  has shown that yet, and naming the sides costs a dozen words.
- **Nothing that matters in the two upper corners.** The card's cost and its type mark lie over them. Sky, a wall, the dark under a roof
  belong there.
- **Nothing that matters along the lower edge.** There the picture passes into the dark panel of the card's text. Ground, water, a table
  top, a step belong there.
- **A wide field suits `pair`, `crowd`, `place`, and `trace`** better than a square did. It suits a single tall thing (a standing spear, a
  tower, a post, a gallows) worse: the thing can only be small, between two empty sides. For a tall thing, name what stands at each side of
  it, or choose another shot: the head of the spear as a `detail`, the tower from `below` with a gable beside it, the post as one of a row.
  The checker warns of a tall thing whose prompt says nothing of a side.
- **Left and right cannot be ordered.** "At one side ..., at the other ..." is as much as the model keeps.

### Nothing complicated touches

Never two weapons meeting, a weapon entering a body, hands on a body, or a thing held in two hands. Each is a place where long thin shapes
cross, and there the model joins them: the first *Parry* asked for two edges meeting and got one sword with a second cross-guard on its
blade. Show instead:

- **the moment before**: the heron's beak just above the water, the lantern flame shrunk to a bead;
- **the moment after**: the split shield in the mud, the gouge across the crown of an iron hat;
- **the thing by itself**: the buckler on its nail, scored by a dozen old cuts.

Things that are simply fixed in each other are fine, because nothing has to be held: an axe sunk in a log, a bolt in a door, a sword edge in
a shield rim, seen so close that no arm is in view. People in one picture stand apart, and the words say how far: "three paces off", "at the
far end of the planks". A rank of men behind their shields is one shape, not forty contacts, and is right for a `crowd`.

### Hands

At most one hand in a picture, and only in a `detail`, where it is as large as the picture and has nothing to do but lie open or hold one
small thing still (a conjuror's hand lifting a cup, an open palm under a falling coin). Everywhere else people are small, cloaked, gloved
and at rest, or seen from behind. Write nothing about their hands and give them nothing to hold: what a person has with them hangs from a
shoulder, leans beside them, or stands on the ground ("a lit iron lantern set down on the road at his heel"). Never count fingers, hands,
arms, or legs ("two fists", "both hands", "one knee"): a limb that is counted is looked at, and drawn wrong, more often than one that is
not mentioned. Most of the first fourteen cards had a hand, a limb, or a grip wrong.

### One weapon or tool, by its common word

One weapon or tool in a picture, named by its common word with one short description: "a plain arming sword of grey steel", "a
long-hafted felling axe", "a buckler, a small round shield of dark steel". A second weapon in the words is a second weapon in the wrong
place: the first *Turn the Blade* named a sword and a spear, and one knight carried both. A rare word is guessed at: "a flanged iron mace"
became a drum, "the heavy round iron pommel" a ball on a chain. Where the common word may not be known, describe the thing: "a
wide-brimmed iron hat", not "a kettle hat". A shield is not a weapon in this count, and a row of the same weapon (a hedge of spears) is one
thing.

Give steel its colour: grey steel, dark iron, rusted iron. Steel that was asked to be "bright", or "a bright streak", came out as a flat
white bar, and far too large. Size follows from what stands beside the thing: a sword with nobody holding it cannot be twice the length of
its bearer.

### Who is seen

Every time a person appears, say who it is, with their clothing and its colour: "a peasant levy man of middle years in a quilted linen
coat, a rust-red hood pushed back", "a woman in a rust-red hood", "a friar in an undyed grey habit", "a hired pikeman in a yellow and black
coat", "an old steward in a long brown gown". Clothing was obeyed wherever it was given (the first *Lunge* asked for a hood and got one).
Where it was not, the model painted its own knight. The words soldier, warrior, fighter, swordsman, man-at-arms, and champion say nothing
about clothing and bring him at once: do not use them. Plate armour, great helms, visors, and gauntlets appear only in a school that is
about knights (The Sworn Sword). The checker takes the word "knights" in the `people` of the school's `_thread` as leave to use them.

**A card fits any character** (this was rule 6). The player may be the Sworn, the Sellsword, or the Penitent, so a card never shows a
recognisable hero. The people on cards are the people of the school (the levy, the garrison, friars, footpads): small, from behind, from
the side, hooded. Describe age and build, never a face.

### The spread within a school

A school is planned as a whole before one prompt is written: a table with a row for each card (what it does in the game, its shot, who or
what is seen, its light). `--plan <group>` prints the table back from the file. The rules of the spread, which `--shots` checks for every
school of eight cards or more:

- **No shot on more than a quarter of the school's cards.** The first fourteen were one shot.
- **Neighbours in the list differ in shot.** The list is the order of `assets.json`, in which the Studio and the game show the cards: the
  cards that are met together are the ones that must not be taken for each other.
- **At least a third of the cards show no person at all** (`who` is `nobody`; a hand is not nobody). People are what the model draws
  worst, and what makes cards look alike.
- **At most a third of the cards at night or dusk.** The rest are spread over dawn, overcast day, storm, low sun, clear day, snow light,
  fog, and indoors by fire or by a window. No one light on more than a quarter of the cards, at least five different lights in a school of
  twelve or more, and neighbours in different light where it can be had (a warning, not a fault). The world is dark (rule 11) because of
  what is shown, not because every hour is midnight.
- **A day needs something large that is light.** The style fills every shadow with black: five of the first fourteen cards came out more
  than half black, and only three of those were set at dusk or by a lamp. Name the light thing (snow, water, a pale sky, a lit wall,
  stubble), not only the hour.
- **Rule 4 stands**: every sky still gets its colour and its weather, and a daylight sky needs it most.

### What a school keeps in common

The cards of a school differ in shot and in light, so something else must hold them together and make each one known as a card of its
school: its **thread**. A thread is four short lists:

- its **things**, described once and then in the same words in every card ("a wooden shield, flat along the top and pointed at the foot,
  painted rust-red");
- its **people**: who they are, what they wear, in which colour;
- its **places**;
- its **light**, or its one strong colour.

The thread stands at the top of the school's file as `_thread`, with these four names (`things`, `people`, `places`, `light`), and
`--shots` wants it there for every school of eight cards or more. A card shows at least one thing, person, or place of its thread, unless it is a `sign`. Rule 7 holds across
classes: a follower or a piece of gear and the card that comes with it are described in the same words, but the card is a different shot
from the tile of its owner.

The thread of the common cards is the levy's war: the rust-red shield, the plain arming sword, the ash spear with a rust-red rag below its
head, the wide-brimmed iron hat, the quilted linen coat; farm men under arms in undyed grey-brown wool; the timber fort, the bridge, the
ford, the stubble field, the camp, the village street. The burdens in the same file are what a hard life leaves behind: things at the
height of the ground or of a table, close and still, seldom a person, in cold or sickly light, with red only where blood is the meaning.

### What has not been tried

None of the shots had been painted when these rules were written. They are reasoned from the fourteen first cards and the twelve places,
and the LoRA at full strength may still pull a person shot back to its knight. The first trial: *Strike*, *Guard*, *Hold Fast*, *Shove*,
*Catch Your Breath*, and *Second Wind*, three seeds each, at LoRA strength 1 and again with the same seeds at 0.8. Compare with the old
square pictures of the first five: is the person the one described, are there as many people as asked for, is the view the one the shot
names, is there one weapon of a believable size. If the person shots still bring the knight at strength 1, lower the strength before giving
up the shots. Then rewrite this paragraph to say what was learned.

## What worked in the trials

- "a healer's two hands winding a clean linen bandage round a wounded forearm" + "over a rough wooden table with a bowl of water and a bundle of
  herbs on it, in a room lit by a window" + "Gentle and warm, in soft daylight: an image of care." (hands doing one thing, a near setting.
  It came right in the trial; a card now asks for at most one hand, see "Hands")
- "a crude straw doll pierced through by three long iron nails" + "hanging on a cord from a roof beam inside a dark hut, with bundles of dried
  herbs dim behind it" (a dark scene whose dark is the dark of a room)
- Gear that read well small: a sword lying across a table beside a candle. A pair of boots standing before embers. A flask on a shelf among
  dried herbs. Each is close, on a surface, with a near light.
- The twelve places: nobody in them, a few large shapes, one thing standing there, a sky of one strong colour. The card shots `place`,
  `thing`, and `trace` ask for the same again, nearer.

## Checking

`node art/studio/data/check-prompts.js` lists every asset without a prompt and every prompt that breaks a rule that can be tested by machine.
A line that begins `FAULT` breaks a rule for certain; a line that begins `look` is a place to look at.

- `check-prompts.js <group>` shows one group (the groups are those of `assets.json`), `check-prompts.js <id>` one picture.
- `--show` prints the whole prompts as they will be sent. `--show card/strike` prints that one.
- `--strict` makes an asset without a prompt a fault.
- `--shots` applies the card rules in full: a card without a shot, without `who` and `light`, or in a file without `_thread` is a fault,
  and so is a school that breaks a rule of the spread. Without `--shots` these are `look` lines, because the schools not yet rewritten have
  no shots. A rewritten school must pass `check-prompts.js <group> --shots` with 0 faults before it is painted.
- `--plan` prints the plan of each school of cards as a table: id, shot, who, light, name.

For every school of cards the checker prints the spread of its shots, of who is seen, and of its light (for a school that has no shots
yet: as near as its words tell). It also looks at the words of a card for what the card rules forbid, and names the card and the words: hands and counted limbs, things that touch ("striking the", "edges
meeting", "crashing down onto", "locked"), a weapon against a body, a blow in the middle of being struck, a second body outside a `pair`
or a `crowd`, the words that bring the knight, plate armour outside a school of knights, more than one kind of weapon, steel asked to be
bright, a person without clothing and its colour, a `who` or a `light` that the words contradict, and a tall thing with nothing beside it.
These are `look` lines: the machine reads words, not sense, and a hit may be innocent ("locked in ice" is let through; a "bolt" on a door
counts as a crossbow bolt).

## Frames

The painter sometimes puts a frame round a picture that nobody asked for: a pale paper margin, or a dark bar down each side. No wording has
stopped it, so the prompts do not try: they say nothing about edges, margins, or borders beyond the one fixed sentence in `style.json`. The
Studio cuts a frame off when it takes a picture in (a band of one flat colour along a whole side, ending at a straight line), and figures are
painted two wide to three high, the shape at which the trial pictures came without side bars. What a writer can do: give the top of every
picture something to be (rule 4). A blank pale sky runs into a paper margin, and then no tool can tell the two apart.

A card of the shot `through` asks for a dark surround on purpose. Name an opening with a curved or broken edge (an arch, a gap in a wall, a
cave mouth, a torn tent flap): two straight door jambs are exactly the band the Studio cuts off.
