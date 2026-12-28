# Finding the art style and the model

This is the plan and the kit for the first step of Gravitas' picture pipeline: choosing a style and a model, before any final list of pictures exists. One run paints twelve test subjects in eight styles on every model that is ready, and lays the results out as contact sheets, each picture shown large and at the size and in the frame the game gives it.

Everything here was written without access to ComfyUI. Section 2 says plainly what that means.

## 1. How to run it

On the machine that has ComfyUI:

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
  compare_<model>.html             every subject (rows) in every style (columns), at the game's size
  sheet_<style>_<model>.png        the sheet as one picture, for sending (Windows only; skipped with a note if it fails)
  <model>\<subject>_<style>_<model>_<NN>.png
  log.csv                          name, seed, size, prompt, negative, ComfyUI's number for the job
```

The pictures also stay in ComfyUI's output folder under `Gravitas\style-search\<run>\`.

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

## 2. What is untested

- **No picture was made.** ComfyUI could not be reached from where this was written. The style words are a first attempt by description alone; expect to change them after the first sheets.
- **The script has never met a real ComfyUI.** It was run under PowerShell 7 on Linux against a stand-in server that answers like ComfyUI. Covered there: finding the server, a server that is not there, checking a model's files and boxes, a saved (not exported) workflow, a workflow without `%PROMPT%`, a box ComfyUI does not have, queueing, waiting, fetching, a job ComfyUI refuses, a job that fails while painting, a job that vanishes from the queue, a wait that ends by itself (the waiting jobs were taken out of the queue), going on with a run, `-NoWait` and fetching later, LoRAs (set into a workflow that has no LoRA box, filled into one that has, switched off for a style that names none, left out when the file is missing), an exported workflow with ids of the form `57:8` and a size fed by another box, and the sheets, which were opened in a browser with stand-in pictures.
- **Not run at all:** Windows PowerShell 5.1 (the script avoids what 5.1 lacks, by reading, not by running); the `.cmd` file; Ctrl+C in a Windows console (an interrupt signal on Linux did reach the clean-up); the PNG sheets (they need Windows; on Linux the script said so and went on, as intended).
- **The three workflows in `workflows\` were written by hand and have never run.** `flux1-dev.json` uses boxes that have been stable for two years. `z-image-turbo.json` and `z-image.json` are from memory of ComfyUI's templates (the text encoder's type `lumina2`, the `ModelSamplingAuraFlow` box with shift 3); if a box or a value is wrong, the script says which, and the cure is to export the template yourself (section 5).
- **How ComfyUI exports its newer templates** (which pack their boxes into a subgraph) is assumed, not seen: that Export (API) writes them out flat.
- **The model facts in section 3** come from web pages read on 28 December 2026. What was read on the makers' own pages is marked; the rest is third-party and marked as such.

## 3. The models

The designer's machine runs FLUX.1 dev today (Rimfolk's styles are FLUX.1 dev settings with a self-trained style LoRA). Its graphics card is named nowhere; that it trains FLUX LoRAs suggests 16 GB or more. **That is an assumption**, and the first line the script prints settles it.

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
2. **Z-Image, base and Turbo.** Small, Apache 2.0 (no licence question for a game that may be sold), and the base model listens to a negative prompt, which is the direct tool against "photograph, 3d render, cartoon". Its maker calls the base model "a good base for LoRA training" and describes more variety than Turbo. For the flat, graphic styles I expect the most from it.
3. **Krea 2 Turbo**, if the card has 16 GB or more. ComfyUI's tutorial describes it as made for "stylistic diversity"; it ships official style LoRAs (among them a dark brush style, an old tarot style and a soft watercolour) and a **style-reference** workflow that paints in the manner of one given picture, which is a second road to consistency (section 7).
4. **FLUX 3 Image Klein.** New (15 October 2026), small, takes up to ten reference pictures, and LoRAs trained on its base model load into the fast one. A third-party review calls it "an editor first and a generator second" and reports faulty faces, hands and bodies in plain text-to-image; its maker is said to advise a prompt upsampler (a second, large model, which ComfyUI's tutorial lists among the files). Try it, do not start with it.
5. **FLUX.2 klein 4B and Qwen-Image 2512** only if the above disappoint: one is small and free of licence limits, the other heavy and strong at following long prompts.

Left out: FLUX.2 dev and MiniMax H3-Image (too large for a home card), SD 3.5 (few followers), FLUX 3.1 Image (not local). Anima is a model for illustration only and may suit the flat styles, but its tutorial says "anime", and its licence is not stated there. SDXL has the oldest and largest LoRA library, including woodcut and linocut styles, and follows a long prompt worst.

### Licences

Gravitas may be sold one day, so this matters before three hundred pictures are made. Apache 2.0 models (Z-Image, FLUX.2 klein 4B, Qwen-Image) carry no limit. Krea 2 and FLUX 3 Klein allow commercial use below a revenue line, by third-party summaries I did not check against the licence texts. FLUX.1 dev's licence is "non-commercial"; its older text said outputs may be used commercially, a newer version (2.0, November 2025) made that less clear, and a paid self-hosting licence exists. **I did not read the licence texts in full; read the one of the chosen model before the main run.** Style LoRAs from Civitai have their own terms, often those of the model they were trained on.

### Style LoRAs worth a look

Found by search; Civitai refused to show me the pages, so names, strengths and trigger words are from search summaries and **unverified**. None is named in `styles.json` as delivered.

| For | LoRA | Model |
|---|---|---|
| woodcut, white-line | [Wood Engraving style](https://civitai.com/models/1357707/wood-engraving-style-lora-for-flux) (strength about 0.7) | FLUX.1 dev |
| woodcut, white-line | [an engraving style after Duerer](https://civitai.com/models/1329814/yfg-albrecht-durer-engraving-style-flux) | FLUX.1 dev |
| woodcut, ink-wash | [Perfect Ink Drawing (engraving style)](https://civitai.com/models/1717646/perfect-ink-drawing-engraving-style) (strength above 1) | Z-Image Turbo |
| illuminated | [Medieval Manuscript Style](https://civitai.com/models/1260139/medieval-manuscript-style-flux), [Book of Kells](https://civitai.com/models/781806/the-book-of-kells-flux) | FLUX.1 dev / Kontext |
| illuminated | [Medieval Illumination Style](https://civitai.com/models/1856273/qwen-image-medieval-illumination-style) | Qwen-Image |
| edge-lit, northern-oil | [a dark fantasy style](https://civitai.com/models/2234987/dc-dark-fantasy-style-2), [another](https://civitai.com/models/2242801/razs-fantasy-style-fluxzit) | Krea 2, FLUX.1, Z-Image Turbo |
| woodcut | [Woodcut / Linocut](https://civitai.com/models/144860/woodcut-linocut-sdxl-10-art-style-lora) | SDXL |
| edge-lit, dark-gouache, ink-wash | Krea's own style LoRAs `krea2_darkbrush`, `krea2_vintagetarot`, `krea2_softwatercolor` (named in [ComfyUI's Krea 2 tutorial](https://docs.comfy.org/tutorials/image/krea/krea-2), strength 1.0) | Krea 2 |

To try one: put the file into ComfyUI's `models\loras` folder and name it in the style, per model:

```json
"loras": { "flux1-dev": [ { "name": "the-file.safetensors", "strength": 0.7, "trigger": "its trigger word, if it has one" } ] }
```

A LoRA that ComfyUI does not have is said once and left out; the style is then painted without it. A style that names no LoRA switches off any LoRA box the workflow has, so that nothing left in an exported workflow (Rimfolk's own style, for example) colours the test.

## 4. The style directions

Eight directions. Each is one entry in `styles.json`: the words before the subject, the words after it, and the negative words for models that take them. `{ground}` and `{accent}` are the two colours of the subject (`subjects.json`): the ground follows the kind of card (attack red, guard blue, curse violet) or the mood of a place, so the test also shows how a style takes a tint.

All eight are described by their manner or by schools and masters long dead. No living artist is named anywhere.

### 4.1 Backlit shadow play (`shadow-play`)

Flat black figures against one glowing colour, as in shadow-puppet theatre and the cut-paper silhouette films of the 1920s. This is the look the designer liked best among the code-drawn placeholders: dark figures on a lit, coloured ground, detail lost towards the feet, one or two accents. It suits the game because it is grave by nature, hides faces and hands (where models fail), reads at any size, and takes the colour of a card's kind as its ground without effort.

**Try first:** Z-Image base first (the negative prompt pushes away shading and realism); then Krea 2; FLUX.1 dev as the baseline. Standard settings of each model.

**Before the subject:**

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, {ground}, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen.

**After it:**

> There is no detail inside the black shapes except one or two small accents in {accent}: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**Negative:**

> detail inside the figure, shading, grey tones, realistic lighting, 3d render, photograph, white outline, clip art, cartoon, cute, comic, text, letters, border, frame, watermark, signature

**What could go wrong:** Models want to add light, volume and detail: expect grey modelling inside the black, rim lights, or a photographed puppet. The outline must then carry everything, so a subject with a weak outline (the reliquary, the plague scene) may not read; places need layers of silhouette to have depth. Consistency is the easiest of all eight once it works, since there is little to vary. Risk of looking like clip art if the edges are too clean.

### 4.2 Edge-lit figures in the dark (`edge-lit`)

Night pictures in oils: the subject is a dark mass, drawn only by a thin edge of coloured light from behind, in the manner of the seventeenth-century candlelight painters. This is the designer's "edge-lit silhouette" direction with paint in it: more body and menace than the shadow play, and still mostly darkness, which agrees with the dark frame of the cards.

**Try first:** FLUX.1 dev and Krea 2 first (both paint light well); Z-Image base with its negative against "photograph, film still".

**Before the subject:**

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of {accent} light that runs along its outline from a light behind it and to one side.

**After it:**

> Deep black all around, with a faint haze of {ground} behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**Negative:**

> photograph, film still, cinematic, 3d render, glossy, lens flare, neon, glowing eyes, bright daylight, cartoon, anime, comic, text, letters, watermark, signature, border, frame

**What could go wrong:** The nearest of the eight to ordinary "dark fantasy art": it can slide into film stills, game-box gloss, glowing eyes. Too dark at card size if the edge light is thin; check the compare page. Faces and hands are in shadow, which helps. The colour of the light must be held per kind of card or the set looks random.

### 4.3 Illuminated miniature on a dark ground (`illuminated`)

A miniature from a manuscript of about 1400: tempera and gold leaf, flat colour, fine outline, a patterned ground. The designer named "illuminated miniature" as a direction; set on a dark patterned ground instead of bare vellum it agrees with bronze and slate, and gold on dark is the richest look of the eight for a card. The period is the game's own.

**Try first:** FLUX.1 dev with a manuscript LoRA; Qwen-Image and Krea 2 by words alone; Z-Image base with the negative against lettering.

**Before the subject:**

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling.

**After it:**

> The ground behind the subject is a flat field of {ground} covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is {accent}. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**Negative:**

> text, letters, script, calligraphy, page of a book, margin decoration, border, frame, cartoon, caricature, funny, grotesque, photograph, 3d render, modern, watermark, signature

**What could go wrong:** Two real dangers. First, medieval figures look naive, and naive turns comic: the block asks for the grave courtly manner, and the witch and the hound will show whether it holds. Second, manuscripts bring writing: expect pseudo-script, initials and page borders, hardest to suppress on models without a negative prompt. Fine pattern turns to noise at card size. Gold is rendered differently from picture to picture.

### 4.4 Woodcut with one colour (`woodcut`)

A bold woodcut of the early sixteenth century, black on old paper with one colour added by hand, in the manner of the German Dance of Death prints. Stern, of the right age, cheap to keep consistent (black, paper, one colour), and a thick line reads at card size. A pale picture in a dark frame looks like a print pasted into a book, which may be exactly right or may glare; the sheets will tell.

**Try first:** FLUX.1 dev with a wood-engraving LoRA; Z-Image base (negative against thin lines and grey); Krea 2.

**Before the subject:**

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper.

**After it:**

> Black ink and bare paper only, with one single flat colour added by hand, {accent}, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**Negative:**

> fine engraving, thin lines, grey tones, pencil, photograph, 3d render, full colour, many colours, cartoon, comic, manga, text, letters, monogram, caption, border, frame, watermark

**What could go wrong:** Models drift from woodcut to fine engraving: thin hatching becomes grey mush at 190 pixels, so judge it small. Monograms, captions and border lines come with the genre. The one colour tends to spread or to multiply. The pale ground fights the fade into the dark at the foot of the card.

### 4.5 White line on black (`white-line`)

The woodcut turned inside out: the picture is black, and the subject is cut out of it in white lines, as in white-line wood engraving and scratchboard, with one flat colour. It keeps the severity and the low cost of the woodcut and sits naturally in a dark frame, with the lower part simply staying black.

**Try first:** Z-Image base first (the negative keeps the ground black); FLUX.1 dev with an engraving LoRA; Krea 2.

**Before the subject:**

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark.

**After it:**

> Black and white only, with one single flat colour laid in a few places: {accent}. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**Negative:**

> grey tones, soft shading, photograph, 3d render, full colour, white background, paper, cartoon, comic, manga, text, letters, border, frame, watermark, signature

**What could go wrong:** Models know this look less well than the woodcut and may give a negative image of a pencil drawing, or grey. Fine white hatching flickers when scaled down. Large subjects can fill with so much white that the black no longer dominates.

### 4.6 Muted oil painting, northern manner (`northern-oil`)

An old panel painting in the northern manner of the sixteenth century: earth colours, cold light, unflattering exactness, cracked varnish. It fits "this harsh, tough, declining dark-fantasy world" most literally, is strongest for places and scenes, and is the direction in which today's models are most at home.

**Try first:** FLUX.1 dev and Krea 2 first; Qwen-Image for the scene; Z-Image base with the negative against "digital painting, concept art, beautiful".

**Before the subject:**

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish.

**After it:**

> The palette is browns, greys, bone white and dull green, with {accent} as the one stronger colour, before a dark plain ground of {ground}. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**Negative:**

> photograph, 3d render, glossy, digital painting, concept art, fantasy game art, beautiful, glamorous, saturated colours, cartoon, anime, text, letters, frame, border, watermark, signature

**What could go wrong:** It shows everything, so every fault shows: faces, hands, the hound's legs. Detail that is lovely at full size is clutter at card size; a single sword painted in oils is a still life, not an emblem. The pull towards generic digital fantasy painting is strong, and without a LoRA of its own the manner will wander over three hundred pictures. Women's faces will be made young and pretty unless a negative prompt forbids it.

### 4.7 Pen, ink and wash (`ink-wash`)

A pen drawing with brown ink and wash, in the manner of the Dutch masters' sketches: few lines, broad washes, the paper left for the lights, one thin wash of colour. Grave and economical; it loses detail in wash where the shadow play loses it in black, and it forgives a model's faults because nothing in it is finished.

**Try first:** Krea 2 (with or without its watercolour LoRA); FLUX.1 dev; Z-Image base with the negative against East Asian ink painting and comics.

**Before the subject:**

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper.

**After it:**

> The darks gather into a few large masses of wash, and one thin wash of {accent} is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**Negative:**

> sumi-e, chinese painting, japanese painting, manga, comic, cartoon, photograph, 3d render, full colour, bright colours, text, letters, signature, stamp, seal, border, frame, watermark

**What could go wrong:** Two neighbouring looks pull at it: East Asian ink painting and comic-book inking. Pale paper in a dark frame, as with the woodcut. Models add signatures, collectors' stamps and deckle edges to anything called an old drawing. Looseness varies from picture to picture, so the set can look like several hands.

### 4.8 Gouache on black paper (`dark-gouache`)

Flat, matte shapes of opaque paint on black paper, with a strict palette, in the manner of the book illustrators of the early twentieth century. A middle road between the silhouette and the painting: graphic and readable like the first, with faces, cloth and weather like the second. The black paper is the shadow, so the picture joins the dark frame by itself.

**Try first:** Krea 2 first; Z-Image base (negative against "children's book, cute"); FLUX.1 dev.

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

The full prompts, all 96 of them, are in [`style-search/prompts.md`](style-search/prompts.md) and `prompts.csv`, written by the script itself (`-PromptsOnly`), so they are exactly what ComfyUI is sent.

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
3. **A style LoRA of your own**, as for Rimfolk (trained there from 47 pictures): paint about forty pictures in the chosen style, keep only the best and most alike, and train on them. Z-Image base, FLUX 3 Klein base and Krea 2 Raw are each described by their makers as the model to train on, with the LoRA then used on the fast version; Ostris' AI Toolkit is named for all three. This is the reliable road, and it is the one already walked once.

The readable-at-card-size test stays in place throughout: every sheet shows the picture in the card.

## 8. Sources

Read on 28 December 2026.

ComfyUI's own documentation (read): [changelog](https://docs.comfy.org/changelog), [what's new](https://docs.comfy.org/whats-new), [server routes](https://docs.comfy.org/development/comfyui-server/comms_routes), and the tutorials for [FLUX.1](https://docs.comfy.org/tutorials/flux/flux-1-text-to-image), [FLUX.2 dev](https://docs.comfy.org/tutorials/flux/flux-2-dev), [FLUX.2 klein](https://docs.comfy.org/tutorials/flux/flux-2-klein), [FLUX 3 Image Klein](https://docs.comfy.org/tutorials/flux/flux-3-klein), [Z-Image](https://docs.comfy.org/tutorials/image/z-image/z-image), [Z-Image Turbo](https://docs.comfy.org/tutorials/image/z-image/z-image-turbo), [Krea 2](https://docs.comfy.org/tutorials/image/krea/krea-2), [Qwen-Image 2512](https://docs.comfy.org/tutorials/image/qwen/qwen-image-2512), [Anima](https://docs.comfy.org/tutorials/image/anima/anima).

Makers' pages (read): [Black Forest Labs' release notes](https://docs.bfl.ml/release-notes), [the Z-Image model card](https://huggingface.co/Tongyi-MAI/Z-Image).

Third-party pages (read; their numbers are estimates and they do not always agree): [a comparison of local image models, November 2026](https://botmonster.com/ai/best-local-image-generation-models-2026/), [a guide to Krea 2 on one's own machine](https://localaimaster.com/blog/krea-2-local-guide), [a review of FLUX 3 Klein](https://www.eesel.ai/blog/flux-3-klein).

Known only from search summaries, not opened: the Civitai pages in section 3 (the site refused the request), the [FLUX non-commercial licence](https://bfl.ai/legal/non-commercial-license-terms) and the [self-hosting licence](https://help.bfl.ai/articles/9272590838-self-serve-dev-license-overview-pricing), [a Krea 2 LoRA training guide](https://techtactician.com/krea-2-lora-training-guide/), and [a vendor's piece on style LoRAs against reference pictures](https://runware.ai/blog/introducing-style-lora-training).

All of these pages are newer than my own knowledge of image models, which could not be used to cross-check them. FLUX 3 Image Klein and Krea 2 in particular I know only from these pages.

How the ComfyUI calls work (`/prompt`, `/history`, `/view`, `/queue`, `/object_info`, `/system_stats`) is taken from Rimfolk Studio's scripts, which use them daily, and from ComfyUI's page on its routes, which lists them without describing their fields.
