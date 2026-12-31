# The voices

Who speaks in the game, with which voice, and how each line is said. The Studio makes the takes from these files.

## The files
- `cast/heroes.json`: the player's twelve characters. `cast/followers.json`: the followers. `cast/people.json`: the people met on the road. The enemies stand in files of their own beside them; the check reads every `.json` in `cast`.
- `check-cast.js`: compares the cast with the game.

Each file is a list of speakers:

| Field | What it holds |
|---|---|
| `id`, `name` | `hero/crone`, `follower/squire`, `stranger/toll`, `foe/wight`; `pool/<nature>` for lines that enemies without their own borrow (a pool has directions and no voice) |
| `kind` | `living`, `dead`, `uncanny`, `beast`, or `group` |
| `look` | what the painting shows; `"unseen": true` when there is no painting yet and the look comes from the prompt |
| `voice` | the description from which the voice is made: sex, age, build, pitch, texture, pace, accent, and bearing, in 15 to 45 words |
| `sex` | `man` or `woman`: the Studio measures how high a new clip lies and makes it again when it cannot be right. Left out for children, for beings that are neither, and for voices meant to be unusually high or low |
| `sample` | two or three sentences in character, about eight seconds: the first take, and the reference for all others |
| `room`, `lower` | `""`, `"stone"`, or `"far"`; semitones down afterwards, 0 for the living |
| `moods` | one direction for each occasion on which the speaker has lines |
| `lines` | the exact text of a line, and how this one line is spoken, in 3 to 14 words |
| `approved` | the voice was heard and chosen: description and sample stay as they are |
| `voiceOf` | no voice of its own: the nine rivals met on the road speak with the voice they have as enemies, and their entry only adds moods and lines to that enemy |
| `mute` | an animal that never speaks |

**Occasions** are named as in the Studio. In a fight the name stands alone (`start`, `hurt`, `low`), outside of fights it is `road/village` or `road/low`, `lands` covers all new lands, and `to` all lines to one certain enemy. The followers have `joins`, `camp`, `low`, `back`, and `leaves`, the people on the road `meet/met`, and the rivals `meet/well`, `meet/hurt`, `meet/warm`, and `meet/cold`.

**The text of a line** is the key exactly as it stands in the game, with a leading condition such as `{he} ` or `{hound} `. The condition is cut off before the line is spoken. A line that is only a gesture between asterisks, and a line with `{name}`, are never spoken and get no direction. **What has no mouth has no voice:** a tree, a stone, a storm, and an animal only have such gestures. A being that is no human and does speak must not sound like a man in a costume: give it a voice of its own kind, and use `lower` (up to 12) and `room`.

## How to write
- **The description begins with the person:** "An old man of seventy-five, gaunt, ...". Never only a trade ("a ferryman"): the model then takes any voice. Great age has to be heard in words as well: frail, cracked, trembling, short of air. A sentence spoken in the clip that suits the person helps too.
- **The painting decides the voice.** Two speakers of the same age and sex differ in at least three of these: build, pitch, texture, pace, region, bearing. Never name a real person, a film, or a game.
- **A direction says how, not only what:** "short, through clenched teeth, holding it back", not "angry". Mood, then loudness or pace, then what lies beneath it. The state of the body on an occasion (dying, just struck, badly wounded) is put before the mood by `lines.js` where the direction does not speak of it. Dying is quiet, dry humour is spoken entirely straight, and a shout is only a shout if the moment is one. A line out of an old book is never recited.
- No brackets, colons, or asterisks: the model reads them as signs.

## To add something
- **A line:** add it to the game (`design/cards/voices*.js`), build the data, and run the check: it names every line without a direction of its own. Write one under `lines`. Until then the mood of the occasion is used.
- **A changed line:** the check names the old text. Change the key, read the direction again, and make a new take.
- **A speaker:** add an entry with all fields, then a mood for every occasion the check asks for.
- **A painting for somebody who had none:** compare it with `look` and `voice`, correct both, and take `unseen` out.

## The check
```
node play/game/data/build.js
node design/voices/check-cast.js          # --near also lists the ten pairs of descriptions that are most alike
```
It fails when a speaker with lines has no voice, an occasion has no mood, a direction belongs to a line that is no longer in the game, a description is shorter than 15 or longer than 45 words, a direction is longer than 14 words, two descriptions are nearly alike, or a name stands in a description. A word with a capital letter must be a place or a people from the list at the top of the check, where a new place is added. Notes do not fail: a file that is not there yet, a line without its own direction, or a direction shorter than 3 words.
