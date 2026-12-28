# Finding the art style and the model

This is the plan and the kit for the first step of Gravitas' picture pipeline: choosing a style and a model, before any final list of pictures exists. One run paints twelve test subjects in eight styles on every model that is ready, and lays the results out as contact sheets, each picture shown large and at the size and in the frame the game gives it.

Everything here was written without access to ComfyUI. Since then the script has run once on the designer's machine, as far as sending its jobs. Section 2 says plainly what is tested and what is not.

## 1. How to run it

**The short way: double-click `style-search\Start.cmd`.** It opens a menu and asks, with numbers to choose from: which set, what to paint (ready choices such as "First look", everything, or styles and subjects picked by number), and how many pictures of each. Enter alone takes what stands in [brackets]. It then starts the search with those choices, shows the line it started it with, and offers to open the sheets when it is through. It remembers the last run of each set, and offers to go on with it (paint what is missing), to make its sheets again, or to open them. Nothing has to be typed but numbers. The menu is `Start-Menu.ps1`; it changes nothing itself and only starts `Run-StyleSearch.ps1`, which can still be started by hand as described below.

A set's `styles.json` may carry three things for the menu only: `"title"` (one line that says what the set is), `"featured": true` (offered first until another set was used) and `"presets"` (the ready choices: a label, and the styles, subjects and count it stands for).

The long way, on the machine that has ComfyUI:

1. Start ComfyUI.
2. Double-click `style-search\Run-StyleSearch.cmd`.
3. Read what it says. It names the graphics card, then says for each model whether it is ready and, if not, exactly what is missing (a workflow file, a model file, a box). It paints with every model that is ready and stops at once if none is.
4. When it is through, open `style-search\out\<run>\index.html`.

Nothing has to be installed: the script runs in the Windows PowerShell that is part of Windows.

A full run is 8 styles x 12 subjects = 96 pictures per model. With FLUX.1 dev at 28 steps that may be about an hour (a guess from the half minute Rimfolk's guide gives for one picture of the neighbouring edit model, not a measurement); with an 8-step model a fraction of that.

Useful forms:

```
Run-StyleSearch.cmd -Model flux1-dev                    one model only
Run-StyleSearch.cmd -Style woodcut,shadow-play          some styles only
Run-StyleSearch.cmd -Loras                              also every LoRA variant whose LoRA file ComfyUI has (see "LoRA variants")
Run-StyleSearch.cmd -Style woodcut+durer                one LoRA variant alone
Run-StyleSearch.cmd -Set woodcut                        a set: a trial of its own (see "Sets")
Run-StyleSearch.cmd -Subject hound,bog-witch -Count 3   three seeds of the hard ones
Run-StyleSearch.cmd -Run <name of a run>                go on with a run that was stopped, or fetch one started with -NoWait
Run-StyleSearch.cmd -Run <name> -SheetsOnly             write the sheets again
Run-StyleSearch.cmd -PromptsOnly                        write prompts.md and prompts.csv; ComfyUI is not asked
Run-StyleSearch.cmd -Server http://127.0.0.1:8188       if ComfyUI is not found by itself (it tries 8000, then 8188)
```

Stopping with Ctrl+C takes the jobs that still wait out of ComfyUI's queue. The same run name goes on where it stopped: a picture that is there is not painted again.

### What comes out

```
style-search\out\<run>\
  index.html                       the way in
  sheet_<style>_<model>.html       one contact sheet per style and model: each subject large, and beside it as the game shows it
  compare_<model>.html             every subject (rows) in every style (columns), at the game's size, one table for each class of picture
  compare_<style>_<model>.html     one style beside its LoRA variants (only if variants were painted)
  tints_<model>.html               every picture as a two-tone print in each tint (only if styles.json has tints, see "Sets")
  sheet_<style>_<model>.png        the sheet as one picture, for sending (Windows only; skipped with a note if it fails)
  <model>\<subject>_<style>_<model>_<NN>.png
  log.csv                          name, seed, size, prompt, negative, ComfyUI's number for the job, the LoRA
```

In file names the LoRA variant `woodcut+durer` is written `woodcut-durer`. The pictures also stay in ComfyUI's output folder under `Gravitas\style-search\<run>\`. The runs of a set lie one folder deeper, in `style-search\out\<set>\<run>\` and `Gravitas\style-search\<set>\<run>\`.

### How to judge the sheets

Look at `compare_<model>.html` first: it shows the pictures as small as the game does.

1. At card size, is it clear within a second what the picture shows?
2. Is every picture serious? One silly, cute or comic picture among the twelve counts against the style, because among three hundred there will be twenty-five.
3. Do the twelve look as if one hand made them? Compare the emblem cards with the figures and the places.
4. The hound, the witch's face, the ferryman's two hands: these are where models fail.
5. Do the axe and the reliquary stand straight and in the middle?
6. Any lettering, border, signature or page edge?
7. Does the picture sit in the card: does it sink into the dark where the name stands, and does it agree with bronze and slate?
8. Is the middle of the town picture empty enough for two figures to stand before it?

Then: keep the two best styles and the one or two models that did them best, and run a second round with `-Count 3` and a dozen more subjects (add them to `subjects.json`). Section 7 says how the chosen style is then made to hold over three hundred pictures.

### LoRA variants

A LoRA variant paints the words of one of the eight styles with a ready-made style LoRA, so that its pictures can be laid beside those of the plain style: `woodcut+durer` is the woodcut style with the Dürer engraving LoRA. Twenty are defined in `styles.json` (section 3 lists the LoRAs and where to get them). None is painted unless asked for.

- `Run-StyleSearch.cmd -Loras`, or a double-click on `Run-StyleSearch-Loras.cmd`, paints the plain styles and every variant whose LoRA file is in ComfyUI's `models\loras` folder. `-Style woodcut -Loras` does the same for one style. `-Style woodcut+durer` paints one variant alone. `-Style woodcut` paints the plain style only.
- A variant whose LoRA file ComfyUI does not have is **skipped**, with one line that names the file and the page to get it from. It is never painted without its LoRA: that would only repeat the plain style.
- To add variants to a run that already holds the plain styles, name the run: `Run-StyleSearch.cmd -Run <name> -Loras`. What is there is not painted again, and the variants come to stand beside their styles: `compare_<style>_<model>.html` shows one style with its variants, `compare_<model>.html` shows everything.
- The trigger words of the LoRA are set before the prompt; the rest of the prompt is that of the style. `prompts.md` says for each variant which file, which strength and which words; `prompts.csv` holds every prompt in full.
- A variant is 12 pictures. All twenty with FLUX.1 dev are 240, about two and a half hours by the same guess as above.

### Sets: a trial of its own

A set is a folder `style-search\sets\<name>\` with a `styles.json` and a `subjects.json` of its own, of the same shape as the two beside the script. `-Set <name>` reads those two in place of the main ones; `models.json` and `workflows\` are shared. The runs of a set go to `style-search\out\<name>\<run>\`, so they never mix with the runs of the main search, and `-PromptsOnly` writes `prompts.md` and `prompts.csv` into the set's folder. Everything else works as above: `-Style`, `-Subject`, `-Count`, `-Run` to go on with a run, `-SheetsOnly`. A run of the main search cannot be given the name of a set.

Two things a set's `styles.json` may hold (the main one may too):

- **A LoRA of the style's own.** A style with `"loras": { "flux1-dev": [ { "name": "file.safetensors", "strength": 1, "trigger": "its trigger words" } ] }` is always painted with that LoRA, the trigger words set before the prompt; `-Loras` is not needed. It is painted only with the models it names a LoRA for. If ComfyUI does not have the file, the style is skipped, with a line that says which file belongs in `models\loras`. A style may also carry `"settings"` (for example `{ "guidance": 3.0 }`), which are laid over those of the model, and `"about"`, a sentence shown on its sheet.
- **Tints.** A list at the top of the file, `"tints": [ { "id": "blood", "label": "Attack: blood red", "dark": "#4a1012", "light": "#ecdcc0" } ]`. The run then gets one page more, `tints_<model>.html`, linked from `index.html`: every picture as it was painted and, beside it, as a two-tone print in each tint, at the size of the game. The black of the picture becomes `dark`, the white becomes `light`, greys lie between. The browser does this while it draws the page; no picture file is changed.

Two things a set's `subjects.json` may hold:

- **A setting for a subject.** `"setting": "lying across a rough wooden table, lit by a candle that stands out of view"` on a subject is set in wherever a frame says `{setting}`, as `{mood}` and `{accent}` are. It says where the subject is and what is behind it, so that nothing is painted on a blank ground.
- **A view for a class.** `"view": "tile"` on a class makes the sheets show its pictures as the small square field of an inventory (96 points), whatever the class is called; `"niche"` shows them as an upright figure. Without it the name of the class decides, as before.

The purpose of the tint page is the question of backgrounds. A model asked for "a blood-red ground" gives a different red, a different texture and a different edge every time. If the pictures are painted in plain black and white instead, the game can give them any ground and any ink in the same way the page does, and then the ground is the same on every card by construction. The page shows whether a style survives that.

How the tint is made, for whoever builds it into the game (the rules are in the `<style>` of every sheet, under `.tint`): a box with `isolation: isolate` whose background is (light - dark) / (1 - dark), worked out for red, green and blue separately; in it the picture with `filter: grayscale(1) contrast(1.15)` and `mix-blend-mode: multiply`; over it a layer whose background is `dark`, with `mix-blend-mode: screen`. With that box colour black comes out as exactly `dark` and white as exactly `light` (measured in Chrome on a black, white and grey test picture). `light` has to be lighter than `dark` in each of red, green and blue.

#### The woodcut trial

`sets\woodcut\` tries one ready-made LoRA, the woodcut LoRA after Käthe Kollwitz (`woodcut+kollwitz` in section 3), with prompts written for it: six styles (three ways to treat the ground behind the subject, each at LoRA strength 1 and 0.75), twelve subjects and five tints. That is 72 pictures. Its two data files are written by `sets\woodcut\make-set.js`; the sentences are changed there.

1. Put `kako3_woodcut_cap_d6a3e11.safetensors` into the `models\loras` folder of ComfyUI. With the desktop program that is the `models\loras` folder of the place it keeps its models in, which need not be where the program itself lies. Then press R in ComfyUI, or start it anew, so that it sees the file.
2. In the `style-search` folder, in PowerShell: `.\Run-StyleSearch.cmd -Set woodcut`
3. The script says at once if ComfyUI does not see the LoRA file, and paints nothing in that case. Otherwise, when it is through, open `style-search\out\woodcut\<run>\index.html`: first "All styles side by side", then "Every picture as a two-tone print in each tint".
4. For a second look, two seeds of everything: `.\Run-StyleSearch.cmd -Set woodcut -Count 2`. Narrower, for the styles that look promising: `.\Run-StyleSearch.cmd -Set woodcut -Style paper,black -Count 2`. Add `-Run <the name of the first run>` and the pictures that are there are kept; only the second seeds are painted, and the sheets show both.

**What the first run showed.** Fifteen of its pictures were looked at (styles `free`, `paper` and `black` at strength 1). The cut is strong and grave, and it reads small. Three faults:

- **Black and bone-white only.** That was asked for: the plan was to tint in the game. Seen on the page, two flat tones do not sit well beside the coloured interface; the pictures want colour of their own.
- **A paper margin on most pictures.** The LoRA was trained on photographs of prints on their sheets, and gives the sheet back: a pale margin round the block, widest in `paper` (in one picture the print was a third of the frame), present in `free` and `black` too. The sentence "the print fills the whole picture to its edges" did not prevent it.
- **Onlookers nobody asked for.** A crowd of faces behind the revenant knight, groups of people in the lane that was to be an empty stage. That is the LoRA's habit of subject at full strength. The shield was also read as a gravestone.

#### The coloured woodcut trial

`sets\woodcut-colour\` answers those three. The same LoRA and the same twelve subjects; seven styles, 84 pictures. Its data files are written by `sets\woodcut-colour\make-set.js`.

- **Three ways to bring colour in**, each at LoRA strength 0.7 and 0.5 (`tone`, `wash`, `ground`, and the same with `-light`):
  - `tone`: a chiaroscuro woodcut, black lines, one flat middle tone in the colour of the subject, pale lights. One colour family a picture.
  - `wash`: a hand-coloured woodcut, thin flat washes, the colour of the subject leading and two quieter colours beside it.
  - `ground`: the subject in black and pale lights against one flat, deep field of its colour. Nearest to the placeholder figures.
- **One style with no LoRA** (`wash-plain`): the same sentences, to see what the model does alone.
- **The colour of a subject** is its `accent` in `subjects.json`, from a small fixed list in `make-set.js` (an attack is always "dull blood red", a guard "cold slate blue", and so on), so that the same meaning has the same words in every prompt. The subject lines themselves still carry no colour.
- **Against the margin:** the last sentence of every prompt says the picture is a close crop from the middle of a larger woodcut, so the image runs off all four edges. Stated as a fact about the picture, because a model takes "no border" as a call for one. The weaker LoRA should help as much as the sentence.
- **Against the onlookers:** "the only thing in the picture", "the only figure in the picture", "a deserted place where nothing lives or moves", and the weaker LoRA.

Run it as the first: `.\Run-StyleSearch.cmd -Set woodcut-colour`. Then "All styles side by side". What to look for: whether colour comes through at all at 0.7 (the LoRA has seen none); whether 0.5 still looks cut and not drawn; whether the margin is gone; whether the knight stands alone and the lane is empty.

If a margin survives in some pictures whatever the words, the cure is not in the prompt: the import step can trim a pale, even margin off the four sides by itself, and the game crops every picture to its frame in any case. If colour will not come through with this LoRA at any strength that keeps the cut, the next steps are a LoRA trained on coloured prints, or the pictures in black and white with colour laid in by the game per shape, which is more work than a tint.

**What came of the woodcut trials.** The designer set the Kollwitz LoRA aside: "The images look super cool, but it's probably too much revolved around paper and lack of color to be appropriate for this game." Both sets stay in the kit; neither is the way forward.

#### The dark fantasy trial

`sets\dark-fantasy\` tries the LoRA the designer chose next: [Retro Dark Fantasy Illustration](https://civitai.com/models/1041229), the version for FLUX.1 dev.

| | |
|---|---|
| File | `dark_fantasy_illustration_Flux-000031.safetensors` (18 MB), in ComfyUI's `models\loras` |
| Set before the prompt | `dark_fantasy_illustration` |
| Strength | 0.8 to 1.2 for FLUX, best at 1, by its page |
| Its own examples | 832 x 1216, 20 steps, long plain descriptions after the trigger word |

Its look, from six of its page's example pictures: a black ground, two or three flat strong colours, dense scratched line like a cut or a screen print, the picture filling its frame. That is close to where the placeholders were heading, and it brings what the woodcut lacked. Faces can lean towards a comic or anime manner (the page carries that tag); the figures of the set will show how far.

**How the prompts are built.** The LoRA brings the style, so the prompts carry almost no style words. They say what the LoRA cannot know:

- **The frame** of the class (one thing alone in a square; one whole figure; a wide empty place; a scene), the same for every subject of the class.
- **The subject**: who or what, what it wears or is made of, what it does.
- **The mood** of the subject (`mood` in `subjects.json`): one sentence on how it feels and how light it is. The game is dark, but not every picture is: a healing card, a kind figure and a safe place stand in the set beside a curse, a revenant and a plague cart. The fixed sentences say nothing about darkness; the line about the setting only keeps the pictures in the right century.
- **The colours** of the subject (`accent`), in the led styles only.

Four styles, eighteen subjects, 72 pictures:

- `free`: trigger word, frame, subject, mood. Nothing about colour or ground: what the LoRA does left alone.
- `led`: the same, with "a plain, flat black ground" behind cards, items and figures, and the colours named. This is the test of consistency: whether the colour of a card can be chosen, and whether the grounds stay alike from picture to picture.
- `led-soft`, `led-strong`: the led style at LoRA strength 0.8 and 1.2.

The menu offers three ready choices: a first look (`free` and `led`, every subject, 36 pictures), the strength test (three strengths, six subjects, 18 pictures), and the light subjects alone (14 pictures).

**What to look for.** Whether the light subjects (`mend`, `vigil`, `lay-sister`, `knight-errant`, `tonic`, `abbey-garden`, `harvest-table`) come out light and kind in this style, or are pulled dark. Whether `led` holds the black ground and the named colours across all cards, items and figures. Whether the lay sister is a plain woman of middle years and the bog-witch an old one. Whether hands, the hound and the reliquary hold up. Whether the wide pictures keep an open middle. Whether anything turns comic.

**What came of it.** The designer painted the first look and chose this style: "This is absolutely the style I want to go for." The LoRA at strength 1 holds its manner over cards, figures, places and scenes, light subjects and dark ones alike; faces did not turn towards a comic manner. What the eighteen `free` pictures showed about the prompts, not the style:

- **A single thing asked for "alone" gets a blank ground**, and a different one each time: the sword on slate grey, the shield on white, the hound on flat red, the curse and the reliquary on black. On the dark ones it passes; on the others it looks unfinished.
- **Two of the five figures had a pale margin** (the lay sister at the sides, the knight errant all round), and two had a black line down each side. The places and the scenes filled the whole image every time.
- **Every figure stood before a timber or stone wall.** The line about the setting named "wool, linen, leather, iron, timber and stone", and the last two became the background.
- **Words with two meanings went wrong**: "the stump of a broken arrow" gave a tree stump and a whole spear; "a reliquary" with only its material named gave a pot on legs; the sister's basin came as a basket. The barrow field got the skyline of a modern city on its horizon.

#### The dark fantasy trial, second round

`sets\dark-fantasy-2\` keeps the LoRA at strength 1 and changes how the pictures are asked for. The style is no longer in question; the question is whether the same few sentences give a usable picture for every kind of asset.

**The rules of the prompts**, each of which answers one of the faults above:

- **Every subject has a setting.** A card or a piece of gear is no longer "alone": it is somewhere that fits it (a sword driven into the earth of a battlefield, a flask on a shelf of jars, boots before a hearth), named in `setting` beside the subject. A figure stands in a place of its own (the revenant among gravestones, the ferryman on his ferry, the sister in a cloister), so that figures do not all get the same wall.
- **How much the setting may show depends on where the picture is used.** A card picture is the freest: its subject is large and the brightest thing, and the scene around it may be seen. Gear and followers will mostly be seen as a small square in the inventory: the thing fills most of the image, is seen whole and boldly drawn, and what is around it is "near, dark and simple, so that it reads at a glance even when the image is shown very small". The sheets show these two classes at 96 points.
- **Nothing names a picture.** No "picture", "print", "border" or "frame" stands in any prompt, because a model asked for a print paints the sheet it is printed on. Every prompt ends with "The scene continues beyond every edge of the image."
- **No borders are asked for.** A line down the sides came in two of five figures and cannot be had on demand; a border that is the same on every picture has to be drawn by the game, around the picture. A margin that still comes is cut off when the pictures are brought into the game (section 7).
- **The world line names the time and the country only**: "The time is the late Middle Ages, in northern Europe." Materials belong to the subject that is made of them.
- **A thing with an unusual shape is described, not only named** (the reliquary is "a house-shaped casket of gilded bronze on four short feet, with a round crystal window in its front").

Two styles, twenty-six subjects, 52 pictures:

- `scene`: trigger word, the frame of the class with the subject and its setting, the mood. Nothing about colour.
- `scene-colour`: the same, with "The colours are few and strong: {accent}, with deep black shadows." Whether naming the colours of a subject steers the picture, and whether that is worth having.

The subjects are the eighteen of the first round with their settings, four more pieces of gear (`arming-sword`, `lantern`, `boots`, `tooth-charm`) and three followers (`torchbearer`, `hired-blade`, `pilgrim`), half-length in a square. `torchbearer-whole` is the same boy from head to foot in the same square, to see which of the two reads better small.

**What to look for.** No blank ground and no margin anywhere. Gear and followers at 96 points: is it clear at once what each is, and is the setting quiet enough behind it? The five figures: does each have its own place, and is the figure still the first thing seen? The three faults of wording (the shield, the reliquary, the basin). Of the two styles: which gives the more even set.

## 2. What is untested

- **Of the main search no picture has been seen**, and of the woodcut trial fifteen. ComfyUI cannot be reached from where this is written. The style words of the main search are a first attempt by description alone; expect to change them after the first sheets.
- **One real run, reported to me, not seen by me.** On the designer's machine `Run-StyleSearch.cmd` found ComfyUI 0.50.0 at port 8188 (a card with 16 GB of video memory), found FLUX.1 dev ready with its four files, sent 96 jobs, and painting began. On Windows PowerShell 5.1 and a real ComfyUI this covers the `.cmd` file, reading the data, finding the server, checking the model against ComfyUI's lists, the hand-written `workflows\flux1-dev.json` being accepted, and queueing. It was the script as it stood before LoRA variants, sets and tints were added. Not yet reported from a real run: the waiting, fetching the pictures, the sheets, the PNG sheets, Ctrl+C.
- **Everything else was run under PowerShell 7 on Linux against a stand-in server** that answers like ComfyUI. Covered there: finding the server, a server that is not there, checking a model's files and boxes, a saved (not exported) workflow, a workflow without `%PROMPT%`, a box ComfyUI does not have, queueing, waiting, fetching, a job ComfyUI refuses, a job that fails while painting, a job that vanishes from the queue, a wait that ends by itself (the waiting jobs were taken out of the queue), going on with a run, `-NoWait` and fetching later, an exported workflow with ids of the form `57:8` and a size fed by another box, and the sheets, which were opened in a browser with stand-in pictures.
- **LoRAs, against the same stand-in:** a LoRA set into a workflow that has no LoRA box, filled into one that has, switched off for a style that names none; a variant whose file is there, one whose file is missing (skipped with its line, not painted), both in one run, variants added to a run that held the plain styles, a file in a subfolder of the loras folder, a file name with spaces, a variant that has no LoRA for one of two ready models, `-Style woodcut` painting the plain style only, and `-PromptsOnly`.
- **Sets and tints, against the same stand-in:** a run of a set and where its files go, going on with it, `-Count 2`, `-SheetsOnly`, `-PromptsOnly`, a set that is not there, a main run named like a set, a set whose LoRA file is missing, and the woodcut set as it is written (72 jobs, strengths 1 and 0.75, the trigger words before each prompt). The tint page was opened in Chrome, and the colours it makes were measured on a test picture.
- **One LoRA has run for real: the woodcut one.** The designer ran `-Set woodcut` on their machine; fifteen of the pictures were sent back and looked at, and they are plainly the LoRA's work. So on a real ComfyUI the set, the LoRA box the script sets into the workflow, the waiting and the fetching all work. Which PowerShell ran it was not reported, and the sheets and the tint page of that run were not seen here. **No other LoRA was downloaded or tried**; that each loads into FLUX.1 dev is expected (all are FLUX.1 dev LoRAs by their pages), and what they do to the pictures is known only from the words of their pages.
- **The coloured woodcut set has not been painted.** Its 84 prompts were written out by the script here (`-PromptsOnly`); whether the LoRA lets colour through at 0.7 and 0.5 is the question it asks.
- **The dark fantasy set has not been painted, and its LoRA was not tried here.** Its 72 prompts were written out by the script (`-PromptsOnly`). Six example pictures of the LoRA's own page were looked at; that is all that is known of its look.
- **The start menu (`Start.cmd`, `Start-Menu.ps1`) ran under PowerShell 7 on Linux only**, against the stand-in server: a ready choice, styles and subjects picked by number, two seeds, going on with the last run, making its sheets again, prompts only, the first search, and ComfyUI not running. Under Windows PowerShell 5.1 it has not run; it is written with what 5.1 has (read, not run). Opening the sheets in the browser from the menu could not be tried here.
- **Not run at all:** the newer parts of the script under Windows PowerShell 5.1 (they avoid what 5.1 lacks, by reading, not by running); Ctrl+C in a Windows console (an interrupt signal on Linux did reach the clean-up); the PNG sheets (they need Windows; on Linux the script said so and went on, as intended); the tint page in any browser but Chrome.
- **The two Z-Image workflows in `workflows\` were written by hand and have never run.** They are from memory of ComfyUI's templates (the text encoder's type `lumina2`, the `ModelSamplingAuraFlow` box with shift 3); if a box or a value is wrong, the script says which, and the cure is to export the template yourself (section 5).
- **How ComfyUI exports its newer templates** (which pack their boxes into a subgraph) is assumed, not seen: that Export (API) writes them out flat.
- **The model facts in section 3** come from web pages read on 28 December 2026. What was read on the makers' own pages is marked; the rest is third-party and marked as such.
- **The second dark fantasy round has not been painted.** Its prompts were written from what the first round showed; whether a named setting ends the blank grounds and the margins is what the round is for. Under the stand-in ComfyUI all 26 jobs of the `scene` style ran and the sheets were written.

## 3. The models

The designer's machine runs FLUX.1 dev today (Rimfolk's styles are FLUX.1 dev settings with a self-trained style LoRA). Its graphics card has 16 GB of video memory (an RTX 4070 Ti SUPER), by what the script printed on its first run there, as reported to me. By the table below that is enough for every model in it except Qwen-Image, with Krea 2 Turbo at the edge.

ComfyUI's newest release at the time of writing is 0.50.0 of 22 December 2026 ([changelog](https://docs.comfy.org/changelog)). All models below have a tutorial and a ready template in ComfyUI itself.

| Model | Size | Memory | Negative prompt | Steps | Licence | In the kit |
|---|---|---|---|---|---|---|
| **FLUX.1 dev** | 12B | 12 to 16 GB as fp8 (3) | no | 28, guidance 3.5 | FLUX non-commercial licence; whether pictures may be sold with a game is not clear to me (see below) | built-in workflow |
| **Z-Image Turbo** | 6B | "fits within 16GB VRAM" (1) | no (CFG 1) | 8 | Apache 2.0 (3) | built-in workflow |
| **Z-Image (base)** | 6B | about 12 GB of weights in bf16 (my arithmetic) | **yes**, CFG 3 to 5 (2) | 28 to 50 | Apache 2.0 (2) | built-in workflow |
| **Krea 2 Turbo** | 12.9B (3) | fp8 about 13 GB, 16 GB as the floor (3) | no (CFG 1) | 8 | Krea community licence: free commercial use under 1 million dollars of revenue (3) | export the template |
| **FLUX 3 Image Klein** | 5.6B (2) | "down to an RTX 3090" (2); 8 GB as int8 (3) | distilled: no; base: yes, CFG 3.5 | 16 distilled, 50 base (1) | FLUX Kommunity licence: free commercial use under 5 million dollars of revenue (3) | export the template |
| **FLUX.2 klein 4B** | 4B | 8.4 GB distilled, 9.2 GB base, on a 5090 (1) | not stated | 4 distilled | Apache 2.0 (2) | export the template |
| **Qwen-Image 2512** | 20B (3) | 24 GB as fp8 (3) | yes (from what I know of the first Qwen-Image; not stated on the page) | 50, or 4 with its Lightning LoRA (1) | Apache 2.0 (3) | export the template |
| Anima Base v1 | 2B (1) | "consumer GPUs" (1) | not stated | not stated | not stated on the page | not in the kit |
| SDXL and its fine-tunes | 2.6B | 6 to 8 GB (3) | yes | 25 to 35 | OpenRAIL++ | not in the kit |

(1) read on ComfyUI's own documentation. (2) read on the maker's page (Black Forest Labs' release notes, the Z-Image model card). (3) third-party page, not checked against the maker.

What the reading suggests, in the order I would try them:

1. **FLUX.1 dev**, because it is installed: the baseline, and the search found style LoRAs for exactly these looks for it (wood engraving, old-master engraving, manuscript). Its known weakness is a smooth, plastic finish and no negative prompt, which is how Rimfolk's "women's faces stay pretty" came about.
2. **Z-Image, base and Turbo.** Small, Apache 2.0 (no licence question at all), and the base model listens to a negative prompt, which is the direct tool against "photograph, 3d render, cartoon". Its maker calls the base model "a good base for LoRA training" and describes more variety than Turbo. For the flat, graphic styles I expect the most from it.
3. **Krea 2 Turbo**, if the card has 16 GB or more. ComfyUI's tutorial describes it as made for "stylistic diversity"; it ships official style LoRAs (among them a dark brush style, an old tarot style and a soft watercolour) and a **style-reference** workflow that paints in the manner of one given picture, which is a second road to consistency (section 7).
4. **FLUX 3 Image Klein.** New (15 October 2026), small, takes up to ten reference pictures, and LoRAs trained on its base model load into the fast one. A third-party review calls it "an editor first and a generator second" and reports faulty faces, hands and bodies in plain text-to-image; its maker is said to advise a prompt upsampler (a second, large model, which ComfyUI's tutorial lists among the files). Try it, do not start with it.
5. **FLUX.2 klein 4B and Qwen-Image 2512** only if the above disappoint: one is small and free of licence limits, the other heavy and strong at following long prompts.

Left out: FLUX.2 dev and MiniMax H3-Image (too large for a home card), SD 3.5 (few followers), FLUX 3.1 Image (not local). Anima is a model for illustration only and may suit the flat styles, but its tutorial says "anime", and its licence is not stated there. SDXL has the oldest and largest LoRA library, including woodcut and linocut styles, and follows a long prompt worst.

### Licences

The designer does not intend to sell Gravitas, so licences decide nothing here: this paragraph is for information only, in case that ever changes. Apache 2.0 models (Z-Image, FLUX.2 klein 4B, Qwen-Image) carry no limit. Krea 2 and FLUX 3 Klein allow commercial use below a revenue line, by third-party summaries I did not check against the licence texts. FLUX.1 dev's licence is "non-commercial"; its older text said outputs may be used commercially, a newer version (2.0, November 2025) made that less clear, and a paid self-hosting licence exists. I did not read the licence texts in full. Style LoRAs have terms of their own, stated on their pages, often those of the model they were trained on. Should the game ever be sold, read the licence of the chosen model and of the chosen LoRA first.

### Ready-made style LoRAs

A style LoRA is a small file that pulls a model towards one manner; Rimfolk's style is one, trained by the designer. Before one is trained for Gravitas, the kit can try ready-made ones from the public libraries. Each is a LoRA variant of the style it suits; section 1 says how variants are run.

**No LoRA in this list was downloaded or tried**, by me or by the coordinator who chose them. Title, file name, size, trigger words and download counts were read on 28 December 2026 from the public records of Civitai and Hugging Face (section 8). What each does is taken from the words of its page. Whether it suits Gravitas only its sheet will tell.

- All are for FLUX.1 dev, the model that is installed. Civitai calls that base model "Flux.1 D".
- **Strength** is the page's where it gives one, and 1.0 where it gives none ("none given").
- **Downloads** are a rough sign of use. They are counted over all versions on a page; where the page holds versions for several models, the count of this file is added.
- **Set before the prompt** is the LoRA's trigger words. The kit sets them before the words of the style.
- The sixteen files are about 3.3 GB together.

**Woodcut and white line** (`woodcut`, `white-line`)

| Variant | LoRA | File | Size | Set before the prompt | Strength | Downloads | What it does, by its page |
|---|---|---|---|---|---|---|---|
| `woodcut+durer`, `white-line+durer` | [YFG Albrecht Dürer Engraving Style [Flux]](https://civitai.com/models/1329814) | `YFG-Albrecht-Durer-v1e3.safetensors` | 38 MB | `YFG-Durer` | 1.0 (the page: 1.0 "suits fully realized engravings") | 719 | Copper engraving in the manner of Dürer. |
| `woodcut+ink-hatching`, `white-line+ink-hatching` | [Perfect Ink Drawing (Engraving Style)](https://civitai.com/models/1717646) | `1024_1NK_H4TCH1NG_flux.safetensors` | 128 MB | `1NK_H4TCH1NG` | none given for FLUX, 1.0 used (for its Z-Image Turbo version the page says above 1.0, best 1.3) | 2,448 (794 this file) | "Woodcut-inspired line art or etching-style illustration": cross-hatching and parallel lines, black and white only, high contrast. |
| `woodcut+art-cards` | [Medieval Art Cards Flux](https://civitai.com/models/2332364) | `medieval-art-cards-flux.safetensors` | 151 MB | `artc4rd` | 1.0 (page) | 145 | "15th century western European folio illustrations". Trained on about 15 pictures; the page says to expect some faulty anatomy. |
| `woodcut+kollwitz` | [Käthe Kollwitz Woodcut Print Style: Danse Macabre](https://civitai.com/models/1131503) | `kako3_woodcut_cap_d6a3e11.safetensors` | 55 MB | `kako1 woodcut print` | none given, 1.0 used | 354 | Woodcut in the manner of Käthe Kollwitz (died 1945): heavy black, few lines. Trained on 13 woodcuts. The nearest to "plain enough to read small", and the LoRA of the woodcut trial (section 1). |
| `white-line+wood-engraving` | [WOOD ENGRAVING Style LoRa for FLUX](https://civitai.com/models/1357707) | `engraving.safetensors` | 897 MB | nothing (it has no trigger; the page: open the prompt with "pencil sketch" if the style does not take) | 0.7 (the page: "around 0.7") | 461 | Wood engraving. By far the largest file of the list. |
| `white-line+etching`, `ink-wash+etching` | [Monochrome Graphic Etching](https://civitai.com/models/1076085) | `Monochrome_Graphic_Etching.safetensors` | 18 MB | `ArsMJStyle, Monochrome Graphic Etching` | none given, 1.0 used | 3,685 (823 this file) | "Bold pen-and-ink illustrations, reminiscent of graphic novel art", high contrast. Watch for a comic look, which Gravitas must not have. |

**Pen, ink and wash** (`ink-wash`; and `ink-wash+etching` above)

| Variant | LoRA | File | Size | Set before the prompt | Strength | Downloads | What it does, by its page |
|---|---|---|---|---|---|---|---|
| `ink-wash+rembrandt` | [Dutch Masters: Rembrandt Etching Style](https://civitai.com/models/1066444) | `rembr_etch4_cap_d6a3e11.safetensors` | 55 MB | `rembr1 etching` | none given, 1.0 used | 537 | Etching in the manner of Rembrandt. Its maker trained it mostly on portraits, so things and places are the open question. |

**Illuminated miniature** (`illuminated`)

| Variant | LoRA | File | Size | Set before the prompt | Strength | Downloads | What it does, by its page |
|---|---|---|---|---|---|---|---|
| `illuminated+manuscript` | [Medieval Manuscript Style [FLUX/KONTEXT]](https://civitai.com/models/1260139) | `ral-medieval-manuscripts-flux.safetensors` | 82 MB | `Illuminated manuscript illustration of` (joined to the prompt by a space, as the opening of its first sentence) | none given, 1.0 used | 2,814 (1,772 this file); 519 likes | Illuminated manuscript illustration; the page says no more. |
| `illuminated+medieval-ce` | [Medieval - CE](https://civitai.com/models/754926) | `Medieval02-00_CE_FLUX_AIT.safetensors` (its version 2) | 328 MB | `mdvlCE` | none given, 1.0 used | 3,764 (811 this file) | Medieval painting. Its maker calls version 2 "more atmospheric and more characterful" than version 1, and "somewhat more rustic". |

**Edge-lit figures** (`edge-lit`) **and shadow play** (`shadow-play`)

| Variant | LoRA | File | Size | Set before the prompt | Strength | Downloads | What it does, by its page |
|---|---|---|---|---|---|---|---|
| `edge-lit+chiaroscuro` | [V67 Chiaroscuro](https://civitai.com/models/2509646) | `Chiaroscuro_Flux.safetensors` | 164 MB | `v67chiaroscuro` | 0.75 (the page: 0.7 to 0.9 for FLUX dev, best about 0.75, at a guidance of about 4.0; the kit keeps its 3.5) | 1,052 (211 this file) | Tenebrist light: one source, deep shadow. |
| `edge-lit+silhouette`, `shadow-play+silhouette` | [Silhouette (cinematic lighting) style XL + F1D + zit](https://civitai.com/models/391031) | `silhouette style v1.safetensors` (the name has spaces) | 292 MB | `silhouette, covered in shadow` | none given, 1.0 used | 3,359 (675 this file) | Figures as dark shapes against the light, as in a film still. A lighting LoRA, not a cut-paper style. |
| `shadow-play+paper-cutout` | [Norod78/Flux_1_Dev_LoRA_Paper-Cutout-Style](https://huggingface.co/Norod78/Flux_1_Dev_LoRA_Paper-Cutout-Style), on Hugging Face | `Flux_1_Dev_LoRA_Paper-Cutout-Style.safetensors` | 172 MB | `Paper Cutout Style` | none given, 1.0 used | 301 by Hugging Face's count, which as far as I know covers the last month; 40 likes | Paper cutout pictures. Expect coloured, layered paper rather than black shapes before a lit ground. |

**Muted oil painting** (`northern-oil`)

| Variant | LoRA | File | Size | Set before the prompt | Strength | Downloads | What it does, by its page |
|---|---|---|---|---|---|---|---|
| `northern-oil+grotesque` | [Grotesque Fantasy [ZIB/ZIT/FLUX/ILL]](https://civitai.com/models/2335358) | `Secret_Grotesque_Fantasy_FLUX_v1.safetensors` | 307 MB | `secret_grotesque_fantasy, heavy gritty texture, painterly style, muted tones` | 0.9 (the page, for FLUX: "High weights: 0.8 - 1.0"; if bodies go wrong, lower it or raise the guidance) | 1,697 (288 this file) | "A classic fantasy look, with weathered, gritty textures, and distinctive earthy tones", trained on "old-school / dark / grotesque fantasy illustrations". |
| `northern-oil+dark-fantasy` | [Dark Fantasy (Flux.1D)](https://civitai.com/models/660112) | `dark_fantasy_flux.safetensors` | 164 MB | nothing (it has no trigger; its page suggests an opening sentence of its own, which the kit does not use, so that the words stay those of the style) | none given, 1.0 used | 9,988; 1,151 likes | Dark fantasy painting. By far the most used of the list. |
| `northern-oil+dark-illustration` | [nerijs/dark-fantasy-illustration-flux](https://huggingface.co/nerijs/dark-fantasy-illustration-flux), on Hugging Face | `darkfantasy_illustration_v2.safetensors` (its card calls version 2 the best file) | 344 MB | nothing ("no trigger required") | 1.2 (card) | 968 by Hugging Face's count; 77 likes | Dark fantasy illustration. |

**Gouache on black paper** (`dark-gouache`)

| Variant | LoRA | File | Size | Set before the prompt | Strength | Downloads | What it does, by its page |
|---|---|---|---|---|---|---|---|
| `dark-gouache+gouache-ce` | [Gouache - CE](https://civitai.com/models/1865703) | `Gouache01a_CE_FLUX_AIT3k.safetensors` | 82 MB | `gcheCE_style, Gouache painting style` | none given, 1.0 used | 367 (211 this file) | Gouache: opaque, matt colour. |

#### How to get them

1. **Civitai:** open the link. A page often holds versions for several models: choose the one for **Flux.1 D** and download its `.safetensors` file. To look for others, choose Models on civitai.com and set the filters to model type LoRA and base model Flux.1 D. As far as I know the site asks you to sign in before some downloads, and some new LoRAs are held back for a few days as "early access".
2. **Hugging Face:** open the link, go to "Files and versions", and download the file the table names.
3. Put the file into ComfyUI's `models\loras` folder. A subfolder of it will do: the script finds a file by its name. Keep the name the table has, or write the name you gave it into `styles.json` (under `loras`, `files`, `name`).
4. Press R in ComfyUI, or start it anew, so that it sees the file.
5. Run with `-Loras`. Whatever is still missing is named, with its page.

#### What the search found

- **Nothing ready-made matches the shadow play.** The paper-cut and shadow-puppet LoRAs the coordinator's search turned up give coloured, layered paper or ornate Chinese puppets, not plain black figures before one lit colour. The two variants given are the nearest: a lighting LoRA that turns figures into dark shapes against the light, and a paper cutout LoRA. Shadow play is therefore the direction most likely to need a LoRA of the designer's own, trained from the best pictures made by words alone (section 7).
- **Left out on purpose:** LoRAs built on the look of one game or one studio, or on the work of a living artist; for example the engravings LoRA after "Kingdom Come", the Ghibli ones, and those trained on Magic or D&D art. Gravitas should not borrow a known look. Masters long dead are another matter: three LoRAs here are named after Dürer, Rembrandt and Kollwitz.
- **Two LoRAs of the oil direction are trained on fantasy illustration by artists nobody names.** The maker of "Dark Fantasy (Flux.1D)" writes that it was trained on dark fantasy pictures "found on internet, I didn't pay attention to the names of the artists". "Grotesque Fantasy" speaks of a hand-picked selection of old-school dark fantasy illustrations. They are in the list because each is a mix and not one artist's hand. To leave one out, take its name out of the `variants` of `northern-oil` in `styles.json`.
- **Looked at and not taken:** a Book of Kells LoRA (insular ornament, not the grave miniature of about 1400).

#### Other models

Six of these pages also hold a version for Z-Image, and `styles.json` names those files too, so the same variants are painted with Z-Image once that model is ready: `1NK_H4TCH1NG_zimage_1024.safetensors` (ink hatching; Turbo, at 1.3), `MonochromeGraphicEtchingZBase_000003000.safetensors` (graphic etching; base), `Medieval02_CE_ZIMGT_AIT5k.safetensors` and `Medieval02_CE_ZIMG_AIT4k.safetensors` (Medieval - CE; Turbo and base, no trigger), `V67_Chiaroscuro_zimageturbo_3400758_epoch_1.safetensors` (Turbo, at 0.75), `silhouette style v1.1.safetensors` (Turbo), `Secret_Grotesque_Fantasy_ZIT_v1.safetensors` (Turbo, at 0.5; its maker says light weights, 0.4 to 0.6) and `Secret_Grotesque_Fantasy_ZIB_v1.safetensors` (base, at 0.8).

Krea 2 ships style LoRAs of its own (`krea2_darkbrush`, `krea2_vintagetarot`, `krea2_softwatercolor`, named in [ComfyUI's Krea 2 tutorial](https://docs.comfy.org/tutorials/image/krea/krea-2) at strength 1.0). They are not in the kit, because I could not read their file names.

#### A LoRA of your own

Once there is one (section 7), it is named on the style itself, per model:

```json
"loras": { "flux1-dev": [ { "name": "the-file.safetensors", "strength": 0.7, "trigger": "its trigger word, if it has one" } ] }
```

The style is then always painted with it, and only with the models named; if ComfyUI does not have the file, the style is skipped and the script says which file is missing. A style that names no LoRA switches off any LoRA box the workflow has, so that nothing left in an exported workflow (Rimfolk's own style, for example) colours the test.

## 4. The style directions

Eight directions. Each is one entry in `styles.json`: the words before the subject, the words after it, and the negative words for models that take them. `{ground}` and `{accent}` are the two colours of the subject (`subjects.json`): the ground follows the kind of card (attack red, guard blue, curse violet) or the mood of a place, so the test also shows how a style takes a tint. A third word of the subject may be used in a style or a frame: `{mood}`, one sentence on how the picture feels and how light or dark it is (the dark fantasy set uses it; a subject without a mood leaves it empty).

All eight are described by their manner or by schools and masters long dead. No living artist is named anywhere.

### 4.1 Backlit shadow play (`shadow-play`)

Flat black figures against one glowing colour, as in shadow-puppet theatre and the cut-paper silhouette films of the 1920s. This is the look the designer liked best among the code-drawn placeholders: dark figures on a lit, coloured ground, detail lost towards the feet, one or two accents. It suits the game because it is grave by nature, hides faces and hands (where models fail), reads at any size, and takes the colour of a card's kind as its ground without effort.

**Try first:** Z-Image base first (the negative prompt pushes away shading and realism); then Krea 2; FLUX.1 dev as the baseline. Standard settings of each model. The LoRA variants `shadow-play+silhouette` and `shadow-play+paper-cutout` are a long shot (section 3).

**Before the subject:**

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, {ground}, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen.

**After it:**

> There is no detail inside the black shapes except one or two small accents in {accent}: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**Negative:**

> detail inside the figure, shading, grey tones, realistic lighting, 3d render, photograph, white outline, clip art, cartoon, cute, comic, text, letters, border, frame, watermark, signature

**What could go wrong:** Models want to add light, volume and detail: expect grey modelling inside the black, rim lights, or a photographed puppet. The outline must then carry everything, so a subject with a weak outline (the reliquary, the plague scene) may not read; places need layers of silhouette to have depth. Consistency is the easiest of all eight once it works, since there is little to vary. Risk of looking like clip art if the edges are too clean.

### 4.2 Edge-lit figures in the dark (`edge-lit`)

Night pictures in oils: the subject is a dark mass, drawn only by a thin edge of coloured light from behind, in the manner of the seventeenth-century candlelight painters. This is the designer's "edge-lit silhouette" direction with paint in it: more body and menace than the shadow play, and still mostly darkness, which agrees with the dark frame of the cards.

**Try first:** FLUX.1 dev and Krea 2 first (both paint light well); Z-Image base with its negative against "photograph, film still". LoRA variants: `edge-lit+chiaroscuro`, `edge-lit+silhouette`.

**Before the subject:**

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of {accent} light that runs along its outline from a light behind it and to one side.

**After it:**

> Deep black all around, with a faint haze of {ground} behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**Negative:**

> photograph, film still, cinematic, 3d render, glossy, lens flare, neon, glowing eyes, bright daylight, cartoon, anime, comic, text, letters, watermark, signature, border, frame

**What could go wrong:** The nearest of the eight to ordinary "dark fantasy art": it can slide into film stills, game-box gloss, glowing eyes. Too dark at card size if the edge light is thin; check the compare page. Faces and hands are in shadow, which helps. The colour of the light must be held per kind of card or the set looks random.

### 4.3 Illuminated miniature on a dark ground (`illuminated`)

A miniature from a manuscript of about 1400: tempera and gold leaf, flat colour, fine outline, a patterned ground. The designer named "illuminated miniature" as a direction; set on a dark patterned ground instead of bare vellum it agrees with bronze and slate, and gold on dark is the richest look of the eight for a card. The period is the game's own.

**Try first:** FLUX.1 dev with a manuscript LoRA (`illuminated+manuscript`, `illuminated+medieval-ce`); Qwen-Image and Krea 2 by words alone; Z-Image base with the negative against lettering.

**Before the subject:**

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling.

**After it:**

> The ground behind the subject is a flat field of {ground} covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is {accent}. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**Negative:**

> text, letters, script, calligraphy, page of a book, margin decoration, border, frame, cartoon, caricature, funny, grotesque, photograph, 3d render, modern, watermark, signature

**What could go wrong:** Two real dangers. First, medieval figures look naive, and naive turns comic: the block asks for the grave courtly manner, and the witch and the hound will show whether it holds. Second, manuscripts bring writing: expect pseudo-script, initials and page borders, hardest to suppress on models without a negative prompt. Fine pattern turns to noise at card size. Gold is rendered differently from picture to picture.

### 4.4 Woodcut with one colour (`woodcut`)

A bold woodcut of the early sixteenth century, black on old paper with one colour added by hand, in the manner of the German Dance of Death prints. Stern, of the right age, cheap to keep consistent (black, paper, one colour), and a thick line reads at card size. A pale picture in a dark frame looks like a print pasted into a book, which may be exactly right or may glare; the sheets will tell.

**Try first:** FLUX.1 dev with a woodcut or engraving LoRA (`woodcut+kollwitz` for heavy black and few lines; `woodcut+durer`, `woodcut+ink-hatching`, `woodcut+art-cards`); Z-Image base (negative against thin lines and grey); Krea 2.

**Before the subject:**

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper.

**After it:**

> Black ink and bare paper only, with one single flat colour added by hand, {accent}, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**Negative:**

> fine engraving, thin lines, grey tones, pencil, photograph, 3d render, full colour, many colours, cartoon, comic, manga, text, letters, monogram, caption, border, frame, watermark

**What could go wrong:** Models drift from woodcut to fine engraving: thin hatching becomes grey mush at 190 pixels, so judge it small. Monograms, captions and border lines come with the genre. The one colour tends to spread or to multiply. The pale ground fights the fade into the dark at the foot of the card.

### 4.5 White line on black (`white-line`)

The woodcut turned inside out: the picture is black, and the subject is cut out of it in white lines, as in white-line wood engraving and scratchboard, with one flat colour. It keeps the severity and the low cost of the woodcut and sits naturally in a dark frame, with the lower part simply staying black.

**Try first:** Z-Image base first (the negative keeps the ground black); FLUX.1 dev with an engraving LoRA (`white-line+wood-engraving`, `white-line+durer`, `white-line+ink-hatching`, `white-line+etching`); Krea 2.

**Before the subject:**

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark.

**After it:**

> Black and white only, with one single flat colour laid in a few places: {accent}. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**Negative:**

> grey tones, soft shading, photograph, 3d render, full colour, white background, paper, cartoon, comic, manga, text, letters, border, frame, watermark, signature

**What could go wrong:** Models know this look less well than the woodcut and may give a negative image of a pencil drawing, or grey. Fine white hatching flickers when scaled down. Large subjects can fill with so much white that the black no longer dominates.

### 4.6 Muted oil painting, northern manner (`northern-oil`)

An old panel painting in the northern manner of the sixteenth century: earth colours, cold light, unflattering exactness, cracked varnish. It fits "this harsh, tough, declining dark-fantasy world" most literally, is strongest for places and scenes, and is the direction in which today's models are most at home.

**Try first:** FLUX.1 dev and Krea 2 first; Qwen-Image for the scene; Z-Image base with the negative against "digital painting, concept art, beautiful". LoRA variants: `northern-oil+grotesque`, `northern-oil+dark-fantasy`, `northern-oil+dark-illustration`.

**Before the subject:**

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish.

**After it:**

> The palette is browns, greys, bone white and dull green, with {accent} as the one stronger colour, before a dark plain ground of {ground}. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**Negative:**

> photograph, 3d render, glossy, digital painting, concept art, fantasy game art, beautiful, glamorous, saturated colours, cartoon, anime, text, letters, frame, border, watermark, signature

**What could go wrong:** It shows everything, so every fault shows: faces, hands, the hound's legs. Detail that is lovely at full size is clutter at card size; a single sword painted in oils is a still life, not an emblem. The pull towards generic digital fantasy painting is strong, and without a LoRA of its own the manner will wander over three hundred pictures. Women's faces will be made young and pretty unless a negative prompt forbids it.

### 4.7 Pen, ink and wash (`ink-wash`)

A pen drawing with brown ink and wash, in the manner of the Dutch masters' sketches: few lines, broad washes, the paper left for the lights, one thin wash of colour. Grave and economical; it loses detail in wash where the shadow play loses it in black, and it forgives a model's faults because nothing in it is finished.

**Try first:** Krea 2 (with or without its watercolour LoRA); FLUX.1 dev; Z-Image base with the negative against East Asian ink painting and comics. LoRA variants: `ink-wash+rembrandt`, `ink-wash+etching`.

**Before the subject:**

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper.

**After it:**

> The darks gather into a few large masses of wash, and one thin wash of {accent} is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**Negative:**

> sumi-e, chinese painting, japanese painting, manga, comic, cartoon, photograph, 3d render, full colour, bright colours, text, letters, signature, stamp, seal, border, frame, watermark

**What could go wrong:** Two neighbouring looks pull at it: East Asian ink painting and comic-book inking. Pale paper in a dark frame, as with the woodcut. Models add signatures, collectors' stamps and deckle edges to anything called an old drawing. Looseness varies from picture to picture, so the set can look like several hands.

### 4.8 Gouache on black paper (`dark-gouache`)

Flat, matte shapes of opaque paint on black paper, with a strict palette, in the manner of the book illustrators of the early twentieth century. A middle road between the silhouette and the painting: graphic and readable like the first, with faces, cloth and weather like the second. The black paper is the shadow, so the picture joins the dark frame by itself.

**Try first:** Krea 2 first; Z-Image base (negative against "children's book, cute"); FLUX.1 dev. LoRA variant: `dark-gouache+gouache-ce`.

**Before the subject:**

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows.

**After it:**

> A limited palette: black, {ground}, bone white and {accent}, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**Negative:**

> children's book, cute, pretty, cartoon, anime, comic, photograph, 3d render, glossy, gradient, airbrush, many colours, text, letters, border, frame, watermark, signature

**What could go wrong:** The word "illustration" invites children's-book charm; the block forbids it, and models without a negative prompt may not listen. Flatness is hard to hold: some pictures will come out as full paintings, some as posters. The palette of four colours will be broken.

### Considered and left out

- **Stained glass:** black leading against lit colour is close kin to the shadow play and reads well small, but it breaks every shape into panes and tends towards the prettiness of a church window.
- **Faded wall painting** (a doom painting flaking off plaster): right for a world in decline, but low in contrast at card size, and its figures are naive in the way that can turn comic.
- **Tarot:** the obvious look for a card game, and for that reason the least its own.

Adding one is a new entry in `styles.json`; nothing else changes.

## 5. Making a model ready

The script tells you what each model lacks. There are two cases.

**A model with a built-in workflow** (FLUX.1 dev, Z-Image Turbo, Z-Image) needs only its files in ComfyUI's models folders. The script takes the first file name of each list in `models.json` that ComfyUI has, and shows what it took. If your file has another name, put that name first in the list (`files` > `unet_name`, and so on); the script's message lists the names ComfyUI offers.

**Any other model** needs a workflow exported by you, in the Rimfolk manner:

1. In ComfyUI open the model's template (Workflow > Browse Templates; `models.json` names the template) and let ComfyUI download the files it asks for.
2. Run it once, to see that it works.
3. Write `%PROMPT%` into the prompt box, in place of the example prompt. If the model takes a negative prompt, write `%NEGATIVE%` into the negative box.
4. If the template has a prompt enhancer (Krea 2 has one, switched on), switch it off for the first test: it rewrites the prompt, and you would be judging its words, not these.
5. Choose **Workflow > Export (API)** and save the file under the name `models.json` gives (for example `style-search\workflows\krea2-turbo.json`). Save does not do: the script recognises a saved workflow and says so.

The script then sets, on whatever boxes have them: the prompt, the seed, the width and height (on the box that makes the empty picture, even where the template feeds it from a size chooser), the file name, and any setting that `models.json` gives for that model. A setting it does not give stays as the template has it.

To add a model that is not in `models.json`, copy one of its entries, give it an id and a workflow file name, and say whether it takes a negative prompt.

## 6. The test set

Twelve subjects, each with a fixed seed, so that every style and every model starts from the same noise.

| Subject | Class | Size | What it tests |
|---|---|---|---|
| `strike`: a plain longsword, point up | card | 1024 x 1024 | one thing alone and straight; a long thin shape in a square |
| `raised-shield`: a battered heater shield facing the viewer, with the stump of a broken arrow standing in it | card | 1024 x 1024 | a broad flat shape; does the style keep it plain |
| `curse`: a crude straw doll hanging from a cord, pierced through by three iron nails | card | 1024 x 1024 | the uncanny without a face; small parts that must stay readable |
| `hound`: a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck | card | 1024 x 1024 | a beast: four legs, a believable body, no cuteness |
| `revenant-knight`: a revenant knight, a dead man standing in rusted plate armour with the visor shut, both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders | figure | 864 x 1152 | armour, a symmetrical pose, hands on a hilt |
| `ferryman`: an old ferryman, gaunt, in a hood and a long patched coat, a tall ferry pole upright in his right hand and an unlit iron lantern hanging from his left | figure | 864 x 1152 | a face in shadow, two hands holding two things, a long straight pole |
| `bog-witch`: a bog-witch, an old woman in layers of wet rags hung with roots and small bones, barefoot, leaning on a crooked staff, lank grey hair over half her face | figure | 864 x 1152 | an old, plain woman's face (models make women young and pretty); rags; bare feet |
| `war-axe`: a bearded war axe on a long ash haft, the haft vertical and the blade turned to the left | item | 1024 x 1024 | an object that models like to lay at an angle |
| `reliquary`: a small reliquary, a tarnished silver casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal | item | 1024 x 1024 | fine metalwork, an inside seen through glass, no lettering on it |
| `barrow-field`: a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right | place | 1536 x 640 | a wide strip; few large shapes; night |
| `town-lanes`: the back lanes of a poor market town at dusk, leaning timber houses at both sides, a mud street, a covered well in the distance | background | 1536 x 640 | a stage with an empty middle, where two figures will be set left and right |
| `plague-cart`: a plague cart stopped before a village door marked with a red cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway | event | 1216 x 832 | several people doing one thing; hands; a mark on a door that must not turn into writing |

The frame of each class (in `subjects.json`) carries the standing wishes: one thing, upright, straight on and in the middle for cards and items ("please just have everything straight and centered"); whole figures, head to foot, facing the viewer, never a close-up; places without people; the fight background with an open middle and a dark lower third; scenes with small whole figures.

The full prompts, all 96 of them, are in [`style-search/prompts.md`](style-search/prompts.md) and `prompts.csv`, written by the script itself (`-PromptsOnly`), so they are exactly what ComfyUI is sent. After each style the list names its LoRA variants and what they set before those prompts; `prompts.csv` has a row for every one. The prompts of the woodcut trial are in [`style-search/sets/woodcut/prompts.md`](style-search/sets/woodcut/prompts.md).

### Can Rimfolk Studio run this test set as it is?

No, though its painting script comes close. `Run-PortraitBatch.ps1` could queue a list and a style file with any exported workflow, and a `-test` list is always painted whole. What stands in the way:

1. its output prefix is fixed to `Rimfolk/<list>/`, so the pictures would land among Rimfolk's;
2. a style file has one frame and one size, so six classes times eight styles would be 48 style files and six lists;
3. a style cannot choose a model, only a workflow file name;
4. the script queues and ends: it fetches nothing and makes no sheet, and the program's own pages expect people, creatures and backdrops;
5. a style without LoRAs leaves the LoRAs of the exported workflow switched on, so Rimfolk's style would colour every test picture.

`Run-StyleSearch.ps1` is therefore its own small script in the same language and manner: the same placeholders, the same way of filling a workflow, the same ComfyUI calls, names that carry subject and style, a log per run, and "what is there is not painted again".

## 7. After the choice: holding one style over three hundred pictures

Words alone will drift. Three things hold a style, in rising order of effort:

1. **Fixed words and fixed frames.** The style block, the frame per class and a small fixed table of colours (ground by kind of card, accent by school) are never written per picture; only the subject line changes. This is what `styles.json` and `subjects.json` already do, and `ASSETS.md` describes it for the full list.
2. **A style reference.** Krea 2 has a style-reference workflow, and FLUX 3 Klein and FLUX.2 take reference pictures: the three or four best pictures of the search become the reference for all others. Third-party guides agree that references serve small sets well and that a trained LoRA holds better over hundreds; I found no measurement.
3. **A style LoRA of your own**, as for Rimfolk (trained there from 47 pictures): paint about forty pictures in the chosen style, keep only the best and most alike, and train on them. Z-Image base, FLUX 3 Klein base and Krea 2 Raw are each described by their makers as the model to train on, with the LoRA then used on the fast version; Ostris' AI Toolkit is named for all three. This is the reliable road, and it is the one already walked once. The ready-made LoRAs of section 3 are the cheap first try before it; for the shadow play nothing ready-made was found, so there this road is the likely one.

The readable-at-card-size test stays in place throughout: every sheet shows the picture in the card.

**Margins and borders.** When the pictures are brought into the game, each is checked for a margin: a band of one plain colour along an edge (the pale paper of the first dark fantasy round) is cut off, and the picture is then cropped to the shape of its field. A border around a picture is drawn by the game, not painted, so that it is the same on every one. This step is not built yet.

## 8. Sources

Read on 28 December 2026.

ComfyUI's own documentation (read): [changelog](https://docs.comfy.org/changelog), [what's new](https://docs.comfy.org/whats-new), [server routes](https://docs.comfy.org/development/comfyui-server/comms_routes), and the tutorials for [FLUX.1](https://docs.comfy.org/tutorials/flux/flux-1-text-to-image), [FLUX.2 dev](https://docs.comfy.org/tutorials/flux/flux-2-dev), [FLUX.2 klein](https://docs.comfy.org/tutorials/flux/flux-2-klein), [FLUX 3 Image Klein](https://docs.comfy.org/tutorials/flux/flux-3-klein), [Z-Image](https://docs.comfy.org/tutorials/image/z-image/z-image), [Z-Image Turbo](https://docs.comfy.org/tutorials/image/z-image/z-image-turbo), [Krea 2](https://docs.comfy.org/tutorials/image/krea/krea-2), [Qwen-Image 2512](https://docs.comfy.org/tutorials/image/qwen/qwen-image-2512), [Anima](https://docs.comfy.org/tutorials/image/anima/anima).

Makers' pages (read): [Black Forest Labs' release notes](https://docs.bfl.ml/release-notes), [the Z-Image model card](https://huggingface.co/Tongyi-MAI/Z-Image).

Third-party pages (read; their numbers are estimates and they do not always agree): [a comparison of local image models, November 2026](https://botmonster.com/ai/best-local-image-generation-models-2026/), [a guide to Krea 2 on one's own machine](https://localaimaster.com/blog/krea-2-local-guide), [a review of FLUX 3 Klein](https://www.eesel.ai/blog/flux-3-klein).

The LoRA facts of section 3 were read from Civitai's public record of each page (`https://civitai.com/api/v1/models/<number>`, the number being the one in the link; the site refuses the pages themselves to a program) and from Hugging Face's record and model card of the two repositories named there. I did not see the pages' example pictures.

Known only from search summaries, not opened: the [FLUX non-commercial licence](https://bfl.ai/legal/non-commercial-license-terms) and the [self-hosting licence](https://help.bfl.ai/articles/9272590838-self-serve-dev-license-overview-pricing), [a Krea 2 LoRA training guide](https://techtactician.com/krea-2-lora-training-guide/), and [a vendor's piece on style LoRAs against reference pictures](https://runware.ai/blog/introducing-style-lora-training).

All of these pages are newer than my own knowledge of image models, which could not be used to cross-check them. FLUX 3 Image Klein and Krea 2 in particular I know only from these pages.

How the ComfyUI calls work (`/prompt`, `/history`, `/view`, `/queue`, `/object_info`, `/system_stats`) is taken from Rimfolk Studio's scripts, which use them daily, and from ComfyUI's page on its routes, which lists them without describing their fields.
