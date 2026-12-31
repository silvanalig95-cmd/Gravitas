# Sounds for Gravitas

The effects and the ambience are **recordings made by people**, free to use, cut and mixed for this game (since 31 December). Who made them stands in
[CREDITS.md](CREDITS.md), and in the game under Menu, "Whose sounds these are". A sound without a fitting recording can still be made on your own computer:
ComfyUI makes it, and you choose the takes in the Studio (start `Start Gravitas Art Studio.cmd` and open **Sounds** at the top of its page).

## The recordings

- They lie in `picked` as `<sound>__101` and up; the numbers below 100 are takes made with ComfyUI. The game does not tell them apart and plays all takes of a sound by turns.
- 169 effects for 60 sounds and 37 loops for 18 kinds of ambience, all chosen by ear.
- No fitting recording yet: blood, bleeding, Guard gained, growing stronger, the start of a fight, a card drawn, a card removed, water. Guard gained borrows from armour,
  growing stronger from the rally, blood from a blow that strikes you, a removed card from the quill; the others are silent. An enemy's death borrows from the breaking of an enemy.
- Every effect is as short as its moment on the screen: a blow under half a second, a spell up to about one second, the end of a fight two to three.

## Once: get ComfyUI ready

1. **Update ComfyUI.** Version 0.22 or newer is needed.
   - The desktop program: menu, then Help, then Check for Updates.
   - The portable version: close it and double-click `update\update_comfyui.bat` in its folder.
2. **Load the files** and put them where the table says. No account is needed. The page lists the ones that are missing.

| File | Size | For | Folder |
|---|---|---|---|
| [stable_audio_3_medium.safetensors](https://huggingface.co/Comfy-Org/stable-audio-3/resolve/main/checkpoints/stable_audio_3_medium.safetensors?download=true) | 9.2 GB | all effects | `ComfyUI\models\checkpoints` |
| [t5gemma_b_b_ul2.safetensors](https://huggingface.co/Comfy-Org/stable-audio-3/resolve/main/text_encoders/t5gemma_b_b_ul2.safetensors?download=true) | 1.2 GB | all effects | `ComfyUI\models\text_encoders` |

3. **Start ComfyUI** and wait until its page is open. No workflow has to be loaded there.

What needs a file you do not have is left out; the rest can be made. All effects are made with the medium model of Stable Audio 3. Its small model for
effects ([2.3 GB](https://huggingface.co/Comfy-Org/stable-audio-3/resolve/main/checkpoints/stable_audio_3_small_sfx.safetensors?download=true)) is no longer needed: the medium one scores better on
sound effects in [its makers' report](https://arxiv.org/html/2605.17991). Takes of the small one stay and can be used. It can still be chosen for a direction of your own.

## Making and choosing

- Every sound has two **directions**: different ideas of the same sound, each with words of its own.
- **Make the trial** makes 14 sounds of every kind in all their directions. Nothing is made twice, and the Studio can be closed at any time.
- Listen, and press **Use this** at every take you like, in as many directions as you like. The game plays them by turns, in a mixed order and never
  the same one twice in a row.
- **Two more takes** of a direction, **Change the words**, or **A direction of your own**, when none is good.
- Sync with GitHub Desktop. Only the takes in use are uploaded (`sound\picked`). All other takes stay on the computer that made them (`sound\takes`).

- **Recordings** stand first in a sound that has some. People recorded them; their authors and licences are in `CREDITS.md`. They are used and taken out like any other take, and while one is in the game, the Studio counts nothing as missing for that sound.
- A recording that you take out moves to `sound\takes` on this computer and stays on the page, to be put back. Another computer no longer has it after the sync.

## Listening through a remote desktop

A remote desktop squeezes the sound, so a take cannot be judged through it. Listen and choose at the computer that makes the sounds, or copy its folder
`sound\takes` to the same place on another computer: the Studio there shows the takes, and ComfyUI is not needed for listening and choosing.

## What makes a sound heavy

The first words ("close perspective, dry recording") gave effects that were thin or boxy and very short. It was the wording, not a setting: the model and
its settings are those of ComfyUI's own template. Measured on the small model, which made the effects before, two to four takes of each, as shares of the strength:

| | below 120 Hz | 120 to 400 Hz | 400 to 2000 Hz | above 2000 Hz | length |
|---|---|---|---|---|---|
| Sword, first words | 0% | 0% | 2% | 98% | 0.20 s |
| Sword, now | 28% | 45% | 18% | 8% | 0.30 s |
| Hammer, first words | 21% | 63% | 12% | 5% | 0.26 s |
| Hammer, now | 31% | 58% | 7% | 4% | 0.69 s |

- Say what is struck and what gives way, then the kind of weight: "hard cracking attack, dense crunchy mids, heavy bass punch, saturated, cinematic film
  sound design".
- "Deep sub-bass boom" alone gives a dull thud without an edge: fire made with "deep roaring whoosh with a bass thump" had nothing above 400 Hz. "Crisp" or "bright" alone gives an edge without weight.
- Things that are bright by nature (coins, small bells) stay bright, whatever the words say.

## In the game

A take is heard as soon as it is in use and the page of the game is loaded again. Nothing has to be cut or made louder: the game cuts off the silence
before a sound and brings every take to the loudness of its kind, as the ear hears it. The harder a blow, the louder and the deeper it sounds. Playing a
card makes no sound; what the card does is heard. A sound that has no take yet is silent, or its nearest relative is heard (an axe sounds like the sword).

**Several things at once are never a blast.** At most three effects sound together. Of what happens in one moment, the two or three that matter most are heard: an end before
a blow or a spell, a blow before what comes of it, and that before coins and papers. The later sounds of a burst come softer, and a new one lowers the end of the older ones.
Measured on eight busy rounds: without this they were up to 9 dB louder than a single blow, with it 0 to 4 dB.

**The ambience stays in the background**, 18 dB below the effects, and changes slowly. It follows the land you stand in, the town, the camp, and what lies over a place
(a siege, a sickness). About one day in seven it rains over open land. The sea is heard on the coast.

The button with the loudspeaker, at the top right beside the one for the full screen, has a level for each kind of sound, and turns the sound off.

## For whoever works on this

- `sounds.json`: every sound, with its directions, their words, length, and model, the number of takes to make of each, and the seed. `trial`
  marks the trial. `aside` names the groups that are set aside.
- What the Studio writes, and the workflows it sends, stand in `art/studio/README.md` under "The sounds".
- A recording's record in `picks.json` has `way: "recorded"`, what it is made of (`prompt`), its authors (`by`), and its licences (`licence`). `CREDITS.md` and
  `picked/credits.js` (the list the game shows) are made from the same source; whoever adds a recording adds it to all three.
- **Music is set aside** since 30 December; scores written and produced by composers, under free licences, are being looked for. The ambience is back since 31 December, as
  recordings; the directions for made ambience stay in `sounds.json` and are not needed.
  For made music the model would be ACE Music V1 Flash
  ([ace_music_v1_flash_int8_convrot.safetensors](https://huggingface.co/Comfy-Org/ACE-Music-V1-Flash/resolve/main/checkpoints/ace_music_v1_flash_int8_convrot.safetensors?download=true),
  6.9 GB, into `ComfyUI\models\checkpoints`) with ComfyUI 0.49. One piece had been chosen, `picked/mus-town__5.opus`; it is kept and not played.
- For then: all the music is made with ACE Music V1 Flash. The directions written for Stable Audio 3 stand in the history of `sounds.json` (186c8c4). Pieces
  without voices say so at the start of their words, have section tags without lines, and the language `zxx`.
- Section tags with a note (`[Verse 1 - Low Male Choir, Slow Unison]`) are the strongest control the music model has; a tag without lines
  is a passage without singing; answering voices stand in parentheses. The lines are invented Latin. The model does not list Latin among its languages, so
  several takes are needed; Italian (`it`) is the nearest one it lists.
- Tested against a stand-in for ComfyUI, and the wording of the effects with the real small model. The medium model, which now makes them, and the music model were not run here.
- The takes were synced for some hours on 30 December (9e7d501) and then no longer: they made the repository more than 500 MB larger, and remain in its history.
  They lay in `sound/incoming` then; the Studio moves them to `sound/takes` when it starts.
  Sounds that had takes by then got new seeds, so that new takes are not the old ones over again.
- A recording has the way `recorded` in `picks.json`, with `by` and `licence`, and a number from 101 on. The Studio keeps these fields, and gives takes it makes other numbers.
- `voices/` holds the recorded lines and the list of them (`manifest.js`), written by the Studio's page **Voices**.
