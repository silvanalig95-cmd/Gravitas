# Sounds for Gravitas

The effects and the ambience are **recordings made by people**, free to use, cut and mixed for this game (since 31 December). The music is composed and played by people, under free
licences. Who made them stands in [CREDITS.md](CREDITS.md), and in the game under Menu, "Whose sounds these are". Nothing the game plays was generated.

Everything is managed in the Studio: start `Start Gravitas Art Studio.cmd` and open **Sounds** at the top of its page. There you hear every recording, switch it on or off, make it louder or
quieter, replace it, put in a file of your own, and see what you marked while playing. [The Studio's guide](../art/studio/GUIDE.md) explains the page.

## The recordings

- They lie in `picked` as `<sound>__<number>`: from 101 on those that came with the repository, from 501 on those you put in. The game plays all recordings of a sound by turns.
- No fitting recording yet: blood, bleeding, Guard gained, growing stronger, the start of a fight, a card drawn, a card removed, water. Guard gained borrows from armour,
  growing stronger from the rally, blood from a blow that strikes you, a removed card from the quill; the others are silent. An enemy's death borrows from the breaking of an enemy.
- Every effect is as short as its moment on the screen: a blow under half a second, a spell up to about one second, the end of a fight two to three.
- The music lies in `music`, one file for each piece. `music.json` says of each who made it, under which licence, and where it may be played: the title screen, the road, ordinary fights, great
  fights, the Gauntlet, death. In the game one piece crosses over into the next. A new piece whose file ends in silence: run `play/game/data/music-ends.py` and put its table into `play/game/ui/music.js`.
- What you remove moves to `takes\removed` on this computer and is not erased. Another computer no longer has it after the sync.
- Sync with GitHub Desktop after a change. The repository is public: put in only what is free to share.

## In the game

A take is heard as soon as it is in use and the page of the game is loaded again. Nothing has to be cut or made louder: the game cuts off the silence
before a sound and brings every take to the loudness of its kind, as the ear hears it. The harder a blow, the louder and the deeper it sounds. Playing a
card makes no sound; what the card does is heard. A sound that has no take yet is silent, or its nearest relative is heard (an axe sounds like the sword).

**Several things at once are never a blast.** At most three effects sound together. Of what happens in one moment, the two or three that matter most are heard: an end before
a blow or a spell, a blow before what comes of it, and that before coins and papers. The later sounds of a burst come softer, and a new one lowers the end of the older ones.
Measured on eight busy rounds: without this they were up to 9 dB louder than a single blow, with it 0 to 4 dB.

**The ambience stays in the background**, 24 dB below the effects, and changes slowly. A single sound that stands out of a recording (a bell, a dog, the crack of a log) is held at 14 dB above its mean. It follows the land you stand in, the town, the camp, and what lies over a place
(a siege, a sickness). About one day in seven it rains over open land. The sea is heard on the coast.

The button with the loudspeaker, at the top right beside the one for the full screen, has a level for each kind of sound, and turns the sound off.

## For whoever works on this

- `sounds.json`: the plain list of the sounds: `id`, `group`, `name`, `where` (when it is heard, in words), and for the few effects that may last longer than about 1.2 seconds `most`, the seconds
  that `play/game/ui/sound.js` allows them.
- `picks.json`: a record for each recording. `way` is `recorded` or `own`; `name`, `by`, `licence`, `link`, `seconds`; `prompt` says what it was mixed from; `"off": true` when it is switched off, and
  `gain` in dB. `settings.json` names the sounds that stay silent on purpose. `marks.json` holds what was marked while playing.
- `picked/manifest.js` and `music/manifest.js` are what the game reads. The Studio writes them; do not change them by hand.
- How the Studio treats these files stands in `art/studio/README.md` under "The sounds".
- `CREDITS.md`, `picked/credits.js`, and `music/credits.js` (the lists the game shows) are made from the same source as the records that came with the repository; whoever adds a recording or a piece there
  adds it to these as well. The Studio does not write them: a file put in on the page has its author and licence in `picks.json` or `music.json`.
- Until 31 December effects were generated with ComfyUI. They are obsolete, and none is played. They were synced for some hours on 30 December (9e7d501), which made the repository more than
  500 MB larger, and remain in its history. What still lies in `takes` on a computer can be erased on the page.
- `voices/` holds the recorded lines and the list of them (`manifest.js`), written by the Studio's page **Voices**.
