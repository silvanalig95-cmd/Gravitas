# Spoken Lines: The Plan

**What has to be made.** The game holds 3,633 written lines (counted), but many borrowed ones belong to several speakers. With one voice for each of the 10 heroes and 27 followers, and one for each nature of enemy, that is **5,080 recordings**, or 4.7 hours (0.40 seconds a word, measured on the samples). One voice for all 83 living enemies would sound poor, though. Better: 6 to 8 voices for the living and 2 each for the dead and the uncanny, every enemy keeping its own. That is at most **6,970 recordings**, or 6.3 hours. Gestures between asterisks stay silent. The 84 lines with a name in them (`{name}`, 17 names) stay text only at first.

**How they are made.** The Studio gets a page **Voices**, built like Sounds.
1. *A voice.* From a description in words, ComfyUI makes four clips of eight seconds, and you choose one by ear. That clip is the voice from then on.
2. *The lines.* For each line the Studio sends the clip, the text, and the manner. The manner comes from the moment (start, hurt, blow, falls, road). ComfyUI needs one add-on, [ComfyUI-VoxCPM2](https://github.com/Saganaki22/ComfyUI-VoxCPM2); without it, [llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/docs/multimodal/tts.md) runs the same model as a program of its own.
3. *The check.* A small speech recogniser writes down every take, and a second network compares the voice with its clip. What is wrong is made again. In the samples that was 3 of 32 lines.
4. *The finish.* Silence cut, even loudness, a small stone room for the dead and the uncanny. You listen only to what stayed doubtful.

**Time** (estimated). The makers state 0.3 seconds of work for one second of speech on an RTX 4090, and 8 GB of its memory: 1.5 to 2 hours for one take of everything. With loading, saving, and second takes, plan one night.

**Size** (measured on the samples as mono Opus, then multiplied).

| | 32 kbit/s | 40 kbit/s | 48 kbit/s |
|---|---|---|---|
| One recording, on average | 14 KB | 17 KB | 20 KB |
| 5,080 recordings | 70 MB | 86 MB | 103 MB |
| 6,970 recordings | 94 MB | 116 MB | 139 MB |

I would take 32 kbit/s, which is ample for one voice without music. GitHub keeps every old version for good, so everything should be made only once the voices are settled.

**Where the files lie.** `sound/voices/<speaker>/<mark>.opus`, one file a line, so that a changed line costs 14 KB. Only the chosen take is synced; the others stay in `sound/takes` on the PC, as with the effects. The game loads a recording when it is needed.

**A changed line.** The mark is made from the text, the voice, the manner, the model, and the finish. When the Studio starts, it compares the marks with the game's lines: what is missing goes on the waiting line, and what is no longer used is removed. A changed comma makes one line again; a new voice makes that speaker again.

**In the game.** Every line always appears as text. **Voices** gets a switch and a volume of its own; a missing recording is simply silent. The switch and the credits say that the voices are made by AI. A borrowed line keeps its source: the words are real, the voice is not.

**First step.** The designer judges the samples page (eight voices, 30 December). Then make one hero in full (about 340 lines) and play with that before anything else is made.
