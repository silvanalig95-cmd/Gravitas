# How to write the prompt of a picture

Every picture of the game is painted by FLUX.1 dev with one style LoRA. The style is settled and is never described in a prompt. What a prompt
says is **what is in the picture**. `style.json` holds the sentence frame of each class of picture; the files in `prompts/` hold, for each asset
of `assets.json`, three short texts that are set into the frame:

```json
"card/strike": {
  "subject": "a longsword in a mailed fist, caught in the middle of a hard downward cut, the blade a bright streak",
  "setting": "over churned battlefield mud, with the dark shapes of spearmen behind under a low storm-grey sky",
  "mood": "Sudden and violent: cold light runs along the steel."
}
```

- **subject**: who or what, and what it is doing. A noun phrase that begins with a small letter ("a", "an", "the", "two") and has no full stop.
  It is set in after "A close view of ...", "A full-length view of ...".
- **setting**: where it is and what is directly around and behind it. It begins with a small letter and has no full stop. It follows the subject
  after a comma: "..., {setting}." Places and fight grounds have no setting: their subject is the whole place.
- **mood**: one or two short sentences with a capital and a full stop: the feeling, and the light (where it comes from, how much there is).

## The rules, each learned from a trial picture that went wrong

1. **The picture shows what the name says.** A player who sees the picture beside the name must think "yes, that". *Strike* is a sword in the
   middle of a cut, not a sword stuck in the ground. *Raised Shield* is a shield held up on an arm with something landing on it, not a shield
   leaning on a wall. Read `facts.does` and `facts.flavour` too: what the card does often suggests the act. For a name that is an idea (Doubt,
   Debt, Guilt, Patience), choose one concrete thing or act of the period that stands for it, and show that thing doing something.
2. **One subject, large, doing one thing.** Not a list of five things. Subject: 12 to 45 words.
3. **Always a setting, never a blank ground.** Name the place and what is behind the subject. A single object "alone" came out on a blank
   field of colour, which looked awkward.
4. **Every sky has a colour and a weather.** "A grey sky" or plain daylight came out as a blank white field. Write "a low storm-grey sky",
   "a dull red dusk", "a night sky with a thin moon". In a night or indoor scene, say what gives the light (a candle, embers, a lantern).
5. **Gear is seen from very close.** One object, described by its material, its shape, and two or three telling details. Its setting is the
   surface it rests or hangs on, within arm's reach: a table, a fold of cloth, straw, a wall with a hook. No room, no distance: a setting such
   as "with the dark of a chapel behind it" pulled the view back and made the object too small to read in an inventory square. Rarity shows in
   how the thing is made (common: plain and worn. rare and above: fine work, gilding, a relic. mythic: one uncanny trait), never in a glow.
6. **Cards fit any character.** The player's character may be anyone, so a card never shows a recognisable hero: show hands, arms, weapons, a
   figure from behind, hooded, helmeted, or in shadow, or the thing itself. An enemy or a victim may be there as a dimmer shape.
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
13. **Vary within a group.** Twenty cards of one school share a thread (its things, its light), which you choose and keep, but differ in
    setting, viewpoint, and what is happening, so that no two could be mistaken for each other at card size.

## What worked in the trials

- "a healer's two hands winding a clean linen bandage round a wounded forearm" + "over a rough wooden table with a bowl of water and a bundle of
  herbs on it, in a room lit by a window" + "Gentle and warm, in soft daylight: an image of care." (hands doing one thing, a near setting)
- "a crude straw doll pierced through by three long iron nails" + "hanging on a cord from a roof beam inside a dark hut, with bundles of dried
  herbs dim behind it" (a dark scene whose dark is the dark of a room)
- Gear that read well small: a sword lying across a table beside a candle. A pair of boots standing before embers. A flask on a shelf among
  dried herbs. Each is close, on a surface, with a near light.

## Checking

`node art/studio/data/check-prompts.js` lists every asset without a prompt and every prompt that breaks a rule that can be tested by machine.
`node art/studio/data/check-prompts.js <group>` shows one group (the groups are those of `assets.json`). Add `--show` to print the whole
prompts as they will be sent.

## Frames

The painter sometimes puts a frame round a picture that nobody asked for: a pale paper margin, or a dark bar down each side. No wording has
stopped it, so the prompts do not try: they say nothing about edges, margins, or borders beyond the one fixed sentence in `style.json`. The
Studio cuts a frame off when it takes a picture in (a band of one flat colour along a whole side, ending at a straight line), and figures are
painted two wide to three high, the shape at which the trial pictures came without side bars. What a writer can do: give the top of every
picture something to be (rule 4). A blank pale sky runs into a paper margin, and then no tool can tell the two apart.
