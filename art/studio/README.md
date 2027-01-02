# Gravitas Art Studio: how it is built

For the next developer. The designer's own guide is [GUIDE.md](GUIDE.md).

Gravitas Art Studio is one program for Windows that serves one page on `127.0.0.1`. With it the designer has ComfyUI,
on their own computer, paint every picture of the game, looks at the pictures, replaces the ones that are not good,
and gets them into the game by syncing the repository. The designer installs nothing: the program is published with
the .NET runtime inside, committed to `art/studio/app`, and started by `Start Gravitas Art Studio.cmd` in the
repository's root.

It is small on purpose: one web server (Kestrel, one handler, no framework above it), one page of plain HTML, CSS and
JavaScript, no database. About 9,500 lines of C# and 2,800 lines of page.

## Where things are

| Path | What it is |
| --- | --- |
| `Start Gravitas Art Studio.cmd` (repository root) | What the designer double-clicks. Copies `app` to `%LOCALAPPDATA%\GravitasArtStudio\program\<build>` and starts it from there with `--repo <the folder of the .cmd>`, so the repository's files are never in use during a sync. CRLF, ASCII. |
| `Play Gravitas.cmd` (repository root) | What the designer double-clicks to play the game from the repository. Calls the start file above with `--play`: the program starts as the game's server only (or the running one is found), and the browser is sent to `/repo/play/game/index.html`, the game beside its pictures. The Studio itself stays closed until its page is opened (`Hosting/Workshop.cs`), so playing changes nothing in the repository. The game's saves are the browser's, kept under the server's address, so they depend on the port (8830 unless another program has taken it). |
| `art/studio/app/` | The published program: `GravitasArtStudio.exe` (one file, self-contained, trimmed, win-x64), `build.txt`, `version.txt`. Written only by `tools/publish.py`. |
| `art/studio/src/` | The program. `Core/` is everything that does not know about HTTP, `Hosting/` the web server and the start, `page/` the page (`app.js`, with `spares.js` for the shelf of spare pictures and `search.js` for the search), `workflow/` the ComfyUI workflow and the model's files. |
| `art/studio/setup/` | What the designer double-clicks to set up ComfyUI for the voices. |
| `art/studio/tests/Tests/` | Unit tests (xunit). |
| `art/studio/tests/e2e/` | Tests that run the real program: against the trial script, in a browser, against a slow ComfyUI, with spare pictures, with the search, on folders of the versions 0.1.0 and 0.2.0, and of the delivery. |
| `art/studio/tests/fake-comfy.js` | A stand-in for ComfyUI (Node, no packages). |
| `art/studio/tools/publish.py` | Builds `app`. |
| `art/studio/data/` | The list of pictures, the style and the prompts. Not written by the program, except `prompts-edited.json` and `settings.json`. |

## The files are the truth

The program keeps no database. What it knows, it reads from the repository each time it needs it, so it comes up
right with its own folder empty.

```
art/final/<id>.png                     the picture the game uses: the first, the main one   committed
art/final/<id>.2.png, .3.png           further pictures of the same thing                   committed
art/final/<id>.jpg                     a picture version 0.1.0 saved, until it is made again committed
art/final/manifest.js                  which pictures there are, for the game               committed
art/final/records.json                 what each was painted with                           committed
art/spare/<class>/<for-id>__<seed>.png a spare picture, as the game would show it           committed
art/spare/spares.json                  the list of spares: records, notes, suggestions      committed
art/originals/<id>.png, <id>.2.png     the painted original of each picture of the game     ignored by git
art/originals/<id>__<seed>.png         a further picture to choose from                     ignored
art/originals/removed/<id>__<seed>.*   whatever was deleted or replaced                     ignored
art/originals/spare/<class>/...png     the painted original of a spare                      ignored
art/originals/moves.json               the last moves, for "Undo"                           ignored
art/originals/moving/                  a move that is being done                            ignored
art/originals/records.json             what every original was painted with                 ignored
art/studio/data/prompts-edited.json    prompts changed on the page                          committed
art/studio/data/settings.json          the style strength chosen on the page                committed
```

An id is `<kind>/<the game's id>`, as in `assets.json`: `card/strike` is `art/final/card/strike.png`. That naming is
the whole contract with the game (`Core/Layout.cs`).

### Several pictures of one thing

A class of `style.json` says how many pictures a thing of it may have (`classes.<class>.variants`): 1 for a card, 6
for every other class today. A thing is finished when it has at least one picture; everything that counts on the
page counts things.

- Number 1 is the main picture, `<id>.png`. A further picture is `<id>.2.png`, `<id>.3.png` and so on. An id holds no
  full stop, so `footpad.2` can only be the second picture of `footpad`.
- A number is a name, not a position. Removing number 2 leaves 1 and 3 as they are, and the next new picture takes
  the lowest free number.
- Nothing is renamed, with two exceptions. "Make this the main picture" swaps two pictures: their finals, their
  originals and their records. And when the main picture is removed, the picture with the lowest number left takes
  its name, so that there is always a number 1 while the thing has a picture.
- "Delete and paint again" keeps the number of the picture it replaces (the job carries it as its `slot`). "Use this
  one" puts a candidate in the place of the picture that is shown large; "Add to the game as another picture" gives
  it the lowest free number. Candidates keep their `__<seed>` names.
- Originals follow the same naming (`art/originals/<id>.2.png`). In the removed folder a painted original is
  `<id>__<seed>.png` and the picture the game had is `<id>__<seed>.final.png` (`<id>__<seed>.jpg` for a JPEG of
  version 0.1.0).

### Saved without loss

A finished picture is a PNG: 24-bit, no alpha, no metadata, the encoder's best packing (`Core/Pictures.cs`). When the
part that is kept already has the keep size, its pixels are copied as they are; otherwise it is scaled with Lanczos.
A JPEG that version 0.1.0 wrote stays valid and is listed under its own name until its picture is made again. A
`.jpg` and a `.png` of the same picture never lie side by side: when the PNG is written, the JPEG is removed in the
same step, and the manifest is written after both. If a look at the folder ever finds both (the program was stopped
between the two), the PNG wins and the JPEG is removed.

**manifest.js** is one line of JavaScript, rewritten whenever a final picture is added, replaced or removed, and only
when its text would change. The keys are quoted, so the part after `=` is also JSON. `t` is a number made from the
bytes of the file (the first six bytes of its SHA-256), so it changes exactly when the picture does and is the same on
every computer; the game can put it behind the file's address to get past the browser's cache.

```js
window.GRAVITAS_FINAL = {"v":1,"pictures":{"card/strike":{"file":"card/strike.png","w":768,"h":576,"t":147629179583424},"enemy/footpad":{"file":"enemy/footpad.png","w":768,"h":1152,"t":188255813869695,"more":[{"file":"enemy/footpad.2.png","w":768,"h":1152,"t":127762709405670},{"file":"enemy/footpad.3.png","w":768,"h":1152,"t":270189011379104}]}}};
```

The pictures are sorted by id. `file` is relative to `art/final`. `pictures[id]` is the main picture, exactly as
version 0.1.0 wrote it; `more` is there only when the thing has further pictures, sorted by number. `v` stays 1: a
game that knows only the first shape reads the main pictures and nothing else. A folder without further pictures
gives a manifest that is byte for byte what 0.1.0 wrote (`Tests/SeveralPicturesTests.cs` holds it to that, against a
frozen copy of the 0.1.0 writer in `Tests/Old010.cs`). With no finished picture and no manifest, none is written.

**records.json** holds, for each finished picture, what is needed to paint it again and what was done to it. The key
is the picture's file name without its ending: `enemy/footpad` for the main picture, `enemy/footpad.2` for number 2.
The records are sorted by id and then by number. A record with `"fine": true` is a picture the player of the page
marked as good (**Keep this one**): a changed prompt or a new shape no longer lists it. Making the picture anew, or
putting another in its place, writes a record without the mark.

```json
{
  "v": 1,
  "note": "What each finished picture was painted with, ...",
  "pictures": {
    "card/strike": {
      "seed": 4142638858,
      "prompt": "dark_fantasy_illustration An extreme close-up of ...",
      "subject": "...", "setting": "...", "mood": "...",
      "model": "flux1-dev",
      "files": { "unet_name": "flux1-dev-fp8.safetensors", "clip_name1": "...", "clip_name2": "clip_l.safetensors", "vae_name": "ae.safetensors" },
      "lora": "dark_fantasy_illustration_Flux-000031.safetensors",
      "loraStrength": 1,
      "settings": { "steps": 28, "cfg": 1, "guidance": 3.5, "sampler_name": "euler", "scheduler": "simple" },
      "paint": [1152, 864],
      "shot": "detail",
      "for": "card/strike",
      "painted": "2026-12-28T20:34:39Z",
      "keep": [768, 576],
      "original": [1152, 864],
      "whole": false,
      "cut": { "left": 0, "right": 0, "top": 0, "bottom": 0 },
      "kept": [0, 0, 1152, 864],
      "saved": "png"
    },
    "enemy/footpad.2": { "seed": 2619925174, "...": "..." }
  }
}
```

`whole` is the switch "Keep the whole picture"; `cut` is the frame that was cut from the original, in pixels; `kept`
is the part of the original (x, y, width, height) that became the picture. `shot` is the kind of picture the prompt
named, and is there only when it named one. `loraStrength` is the style strength the picture was painted at. `for`
is the asset the picture was painted for; with the seed it names a painting for good, wherever its files lie later.
`saved` says how the picture was saved: `"png"`; a record without the key is a JPEG of version 0.1.0. A record that
0.1.0 wrote is read as it is and is not touched until its picture changes. `art/originals/records.json` has the same
records for every original, by id and then by seed.

### Spare pictures

A spare is a finished picture that belongs to no thing at the moment (`Core/Library.Moves.cs`, `Core/Studio.Spares.cs`).
Its file is `art/spare/<class>/<for-id>__<seed>.png`, so for Strike `art/spare/card/card/strike__4142638860.png`: the
class and the id of what it was *painted for*, and the seed. That is the name of the painting and does not depend on
where it lay since. A second file of the same painting gets `-2`; a picture without a known seed gets
`unknown-<date>-<time>`; a JPEG of version 0.1.0 stays a `.jpg` as long as its original is not there to cut it anew.

**spares.json** is the list, for people and other programs as much as for this one. The key is the path of the picture
under `art/spare` without its ending. An example:

```json
{
  "v": 1,
  "note": "Spare pictures: pictures of the game that were set aside and may suit another thing. ...",
  "spares": {
    "card/card/strike__4142638860": {
      "file": "card/card/strike__4142638860.jpg",
      "for": "card/strike",
      "name": "Strike",
      "class": "card",
      "size": [512, 512],
      "setAside": "2026-12-28T21:50:12Z",
      "from": "card/strike",
      "note": "One knight swings at a whole army. Too much for a plain Strike.",
      "makeCard": true,
      "makeCardNote": "A card for standing alone against many",
      "suggestions": [
        { "id": "card/herestand", "why": "He stands alone before them all and does not yield, which is what the card says." },
        { "newCard": "Against the Whole Line", "does": "Deal 9, and 3 more if no follower is with you.", "why": "Nobody stands beside him in the picture." }
      ],
      "record": { "seed": 4142638860, "subject": "...", "for": "card/strike", "...": "as in records.json" }
    }
  }
}
```

| Field | What it says | Written by |
| --- | --- | --- |
| `file` | the picture, relative to `art/spare` | the Studio |
| `for`, `name`, `class` | what it was painted for: the id, its name at that time, its class | the Studio |
| `size` | width and height of the file | the Studio |
| `setAside`, `from` | when it was set aside, and the thing it was with last | the Studio |
| `note` | the designer's note | the page |
| `makeCard`, `makeCardNote` | "Make a card for this picture", and the line on it | the page |
| `suggestions` | what others propose, each with its reason | **others**, such as the designer's coding assistant |
| `record` | what it was painted with, as in `records.json` | the Studio |

For someone who works on the shelf from outside:

- To find the wishes, look for `makeCard: true`, open the picture under `file`, and read `makeCardNote`, `note` and
  the texts in `record`.
- Write only into `suggestions`. `{ "id", "why" }` names a thing of `assets.json` the picture would suit; it must be of
  a class with the same shape, otherwise the page says that it cannot take it. `{ "newCard", "does", "why" }` proposes
  a card that does not exist yet: its name, its rules, the reason. The page shows these apart from its own, under
  "Suggested by your assistant", and does nothing by itself.
- When a proposed card has been built and is in `assets.json`, replace its entry by one with the card's `id`: the
  page then has a button for it. The files are moved by the page, not by hand, because a move touches several files.
- The file is written as `JSON.stringify(list, null, 2)` writes it, with a line end at the end, sorted by key. Fields
  the Studio does not know are kept.

The Studio reads the file again when it changes. While it does not read as JSON (a conflict of a sync, a comma), the page
says so, shows the pictures all the same, moves nothing and writes nothing over it. A picture in `art/spare` without
an entry is shown with what its name says; an entry without a picture is dropped at the next change.

**A move** (`Library.Transfer`) takes one or several pictures from their places to others: a picture of the game, one
to choose from, the shelf, or the removed folder. A picture goes with its original and its record. The record is copied
under the new key and `for` stays as it was. In the game and on the shelf the picture is cut from its original for the
shape it needs there; when that would give the picture there is already, or the original is not on this computer, the
file is moved to the byte. A move survives being stopped at any moment:

1. What the new places will hold is written into `art/originals/moving/`. Stopped here, nothing has happened.
2. `moving/move.json` is written: the copies and their places, the changes to the lists, the old files that go.
3. The new places are filled, then the lists are written, then the old files are removed, then `move.json`. Each of these
   can be done twice. Stopped among them, the next look at the folders finishes the move (`Library.Settle`), also
   after a new start. The same happens when another program holds a file: the page says so and the program goes on by
   itself.

`Tests/SpareMoveTests.cs` stops nine kinds of move at every step and sees that each is then done whole or not at all.

**Undo.** `art/originals/moves.json` keeps the last 1000 moves with what each took from where. A move can be undone
while its pictures lie where it put them and their old places are free; otherwise the page says why not. The notes and
suggestions of a spare come back with it. The file is not synced: a move is undone on the computer that made it, and on
another one the picture is simply given back.

**Which things may take a picture:** those of its own class, of the class it was painted for, and of any class that
paints in the same shape (`Pictures.SameShape`, from `style.json`). Today that joins gear and followers; the square
cards of version 0.1.0 can go to these as well.

**The suggestions** (`Core/Matching.cs`) compare words and nothing else; the program cannot see a picture. The subject, the
setting and the mood the picture was painted from, and the designer's note, are held against each thing's name,
prompt, school and the texts the game shows on it. Words are reduced to their stem; a word few things have weighs more
than one that many have; words that say nothing here are left out; some that belong together (guard and shield) count
for half; the same kind of picture counts a little. A thing without a picture counts half as much again, one of
another class a little over half. The reason on the page is the words that weighed most. The weights were set on the 34
finished cards whose prompts were rewritten after they were painted: the old prompt leads to its own card first for 17
and among the first six for 26. That says how well texts find each other, not how well a picture suits a card.

**Nothing is destroyed.** Every delete and every replacement is a move into `art/originals/removed/`, with the seed in
the name (`Core/Library.cs`). A name that is taken there gets `-2`, `-3` and so on.

**The program's own folder** is `%LOCALAPPDATA%\GravitasArtStudio`: `settings.json` (the address of ComfyUI if the
designer named one, the measured seconds per picture, `stallMinutes`), `line.json` (the jobs ComfyUI holds, so a
restart can still collect them), `seen.json` (which pictures were looked at), `log.txt`, `running.json` (the copy that
runs), and `program\<build>\` (the copies the start file makes; the program removes the older ones).

## How a picture is painted

- **The prompt** (`Core/PromptText.cs`) is built exactly as `model()` in `art/studio/data/check-prompts.js` builds it:
  the LoRA's trigger, the frame with the subject and the setting put in, the mood, the world and the edge sentence,
  joined by single spaces. The frame is `class.shots[prompt.shot].frame` when the prompt names a shot and the class
  has it, otherwise `class.frame`; a shot the class does not have gives the class frame and one line on the page that
  says so. A unit test compares the two for every prompt of the repository: it reads the checker's closing line, and
  fails when the checker's output is cut off or a prompt is not compared. An entry in `prompts-edited.json` wins over
  the prompt files. Whatever else a prompt entry carries (the plan keys `who` and `light` of a card) is not used, and
  is written back as it was when the designer changes the prompt. Keys that begin with `_` are notes, not prompts.
- **The style strength** is `lora.strength` of `style.json` until the designer chooses another on the page; the
  choice is kept in `art/studio/data/settings.json` (`loraStrength`) and holds for every job from the moment it is
  handed to ComfyUI. With the strength of `style.json` the workflow carries that file's own number, so it stays equal
  to the trial script's to the letter.
- **Sizes** come from `art/studio/data/style.json` (`classes.<class>.paint`, `.keep`, `.inset`), never from the code.
- **The seed** (`Seeds` in `Core/PromptText.cs`): the first seed of an asset is the 32-bit FNV-1a hash of its id; each
  further picture takes the next number not yet used for that asset. Used seeds are remembered by the file names in
  `art/originals` and by both records files.
- **The workflow** (`Core/Workflow.cs`, `src/workflow/`) is the one of the trial script
  `art/pipeline/style-search/Run-StyleSearch.ps1`: the exported FLUX.1 dev workflow, the same choice of model files
  through `/object_info`, the same LoRA loader put between the model and its users. `tests/e2e/workflow.test.js` runs
  the script and the program against the same stand-in and compares what they send.
- **The waiting line** (`Core/Studio.Painting.cs`) is held by the program. ComfyUI gets at most two jobs at a time.
  "Stop painting" empties the line and withdraws the program's own job that still waits inside ComfyUI
  (`POST /queue {"delete": [...]}`); it never interrupts ComfyUI and never touches a job it did not send. The picture
  ComfyUI has begun is finished by it and kept.
- **Watching**: once a second the program reads `/queue` and `/history/<id>`. An error from ComfyUI is
  shown on the picture and at the top, and the next job goes on. A job that vanished is sent once more. Three failures
  in a row stop the line. A job that runs longer than `stallMinutes` (ten; twice that for the first picture after
  ComfyUI was found) is reported as taking far longer than usual; the program waits for it and does not interrupt.
- **Taking a picture in** (`Core/Pictures.cs`, `Core/Frames.cs`): the PNG is saved as the original; the frame search
  runs on it; the part that is kept is cropped to the keep shape around its centre and brought to the keep size; the
  PNG for the game is written without metadata; the records and then the manifest are rewritten.

### Slow is not away

With a real model ComfyUI answers late while it paints, and the first picture after it starts takes far longer than
the rest. The first Windows run showed the program calling that "does not answer". The rules now
(`Core/Studio.Painting.cs`, `Core/Comfy.cs`):

- A question may take `AnswerSeconds` (20) while a job of the program is in ComfyUI, 6 otherwise. A question without
  an answer is a miss, not a failure of a picture: it is asked again at the next round, and no failure is counted.
- While the questions about its jobs are answered, ComfyUI is not asked about itself as well.
- ComfyUI counts as away only when nothing at all has answered for `AwaySeconds` (60) while it paints, or after three
  misses in a row while it is idle. The state then carries the moment of its last answer.
- While it is there, `comfy.late` says that an answer took longer than `LateMs` (3000) or is still outstanding; the
  page shows an amber dot, keeps what ComfyUI last said about itself on show, and says "ComfyUI is busy painting and
  answers slowly. That is normal."
- A job whose sending got no answer is looked for in ComfyUI's queue by its file name prefix before it is sent again,
  so no picture is painted twice. A finished picture that cannot be fetched is asked for five times.
- The first picture after ComfyUI was found does not count for the average; the page says that it is slower, and
  shows the time left from the second picture on.
- The two boxes of the page cannot contradict each other: `line.now` is worked out together with the state of
  ComfyUI, and while ComfyUI counts as away nothing is said to be painted (`Tests/SlowComfyTests.cs`,
  `tests/e2e/busy.test.js`).

### A picture and the rules of today

`Studio.StandingOf` says for each finished picture how it stands against the data as it is now:

- **Prompt changed**: the prompt as it would be sent now is not the record's `prompt`. Since the whole string is
  compared, a change to a frame sentence, the world or the edge sentence in `style.json` marks pictures too. A record
  whose `for` names another asset is exempt (a picture adopted from another asset has, by design, a prompt that is
  not its asset's): a picture that was given from one thing to another is never marked, nor painted over by "Paint these
  again". It is not marked as an old shape either.
- **Old shape**: the record's `original` does not have the shape the class paints now (a square card, now that cards
  are 4:3).
- **Stale**: the picture is a JPEG, or its size is not the one `Pictures.KeepSize` gives for its original. A picture
  in the old shape keeps its shape: as wide as the class keeps (or as its original, if that is smaller), with the
  height its shape gives.

Pictures with a changed prompt are what "Prompt changed since painted" lists and "Paint these again" replaces (each
goes to the removed folder; the new one takes the same number). Pictures in an old shape whose prompt is as it was are
listed apart, under "Painted in the old shape", and replaced only by "Paint the old shapes again": the game cuts them
to fit, so a good one need not be painted again. In the state a row's `x` counts both kinds and `xs` the second. A stale picture whose original is on
the disk can be made again without painting (`Library.Remake`, "Make them again" for all, "Make it again" for one):
same cut, new size, saved without loss; nothing goes to the removed folder, since the painting is the same. A
picture whose original is missing is skipped, and the page says so. The run for all pictures works in the background,
one picture at a time, and a picture that was looked at does not become "new" again.

### Frames

The model sometimes paints a pale margin or dark bars at the sides. `Frames.Find` looks at each side for a band of one
flat colour that ends at a straight line within `trim.search` of the side, and cuts it with `trim.extra` pixels more.
If one side of a pair is cut and the side across has a band nearly as clear (`trim.pairShare`), that one is cut too.
All numbers are in `style.json` under `trim`. A cut of more than 12% of the width or the height is marked on the page
for a look (`Frames.MuchShare`). "Keep the whole picture" makes the final again from the uncut original; the class's
`inset` still applies.

The search follows a Python reference that was tuned on the designer's own pictures. Those pictures are not in the
repository and must not be added to it. The C# code was run on them once: the four framed ones gave the expected cuts
to the pixel (22/22, 45/45/31/31, 27/26, 60/59), and twelve pictures without a frame came through uncut. The
committed tests (`Tests/FrameTests.cs`) draw their own pictures.

## The search

`page/search.js`. The field in the top bar finds a picture by its name in all groups at once. The page holds the whole
list already (`/api/assets`), so typing asks nothing of the program: the list is folded once (no capitals, accents or
apostrophes, every other sign a space) and every keystroke compares against that; 949 pictures take well under a
millisecond. A picture is found when every word that was typed is part of its name, of its id or of the name of its
group. A file name (`art\final\card\hew.png`, `art/originals/card/hew__123.png`) is read as the id in it. The order:
the name or id itself, a name that begins with the words, words that begin words of the name, words inside the name,
found by the id, found by the group; within each, the order of the list.

What was found is a view of the work area like a group or the shelf (`view.group === 'search'`, in the address as
`#g=search&q=heads`), so "Back", "Before" and "Next" of an open picture work on it as they do on a group, and the rows
follow the state every second like tiles do (`hitLines` uses `tileLines` of `app.js`, so a row and a tile say the
same). The first 60 rows are drawn; "show them all" draws the rest. A row has the buttons of the open picture that
can do no harm unseen: "Paint" for a missing picture (`/api/paint`) and "Paint two more to choose from" for a finished
one (`/api/more`). "Delete and paint again" replaces a picture at once, so it stays in the open picture.

Escape and "Clear" lead back to where the page was before the first letter (`view.before`). The top bar is sticky, so
the field is in reach from a long group; an open picture covers it, and has a "Search" button and the keys "/" and
Ctrl+K instead, which close the picture and go to the field.

### Not built: one seed at several strengths

The designer compares strengths today as the guide says: set a strength, "Paint two more to choose from", set
another, paint two more; each candidate says its strength. Painting the *same seed* at 1.0, 0.8 and 0.6 does not fit
the files as they are, because a painting is named by its asset and its seed everywhere: the candidate's file
(`art/originals/<id>__<seed>.png`), its record (`records.json`, by id and then seed), ComfyUI's file prefix by which
an unanswered job is found again, the removed folder and the spares, `/picture?kind=candidate&id=&seed=`, and the
buttons "Use this one", "Remove", "Set aside" and "Give", which name a candidate by its seed. `Seeds.Next` therefore
never gives a seed twice for one asset, and a job carries no strength of its own: it takes the one that is set when
it is handed to ComfyUI. Three pictures of one seed would overwrite each other. It would take: a strength on the job
(`Job`, `line.json`, `/api/more`), and the strength as a second part of the name wherever the seed is one now (file,
record key, prefix, picture address, the candidate buttons, removed and spare names), with the old names still read.

## The sounds

The page **Sounds** manages the recordings and the music of the game. Nothing is made there, and ComfyUI has no part in it (until 0.7.0 it generated effects;
those are obsolete). `Core/Sounds.cs` holds the files and what the page is told, `Sounds.Changes.cs` the buttons, and `Sounds.Old.cs` what earlier versions left.
The page is `page/sounds.html` with `sounds.js` and `sounds.css`.

```
sound/sounds.json                    every sound: id, group, name, where it is heard, "most" (seconds)  committed, only read
sound/picked/<id>__<n>.flac|.opus    the recordings                                                     committed
sound/picks.json                     their records: way, name, by, licence, link, seconds, off, gain    committed
sound/settings.json                  { "silent": [ids] }: silent on purpose                             committed
sound/picked/manifest.js             what the game plays (window.GRAVITAS_SOUNDS, v 2)                  committed
sound/music/music.json, <id>.opus    the pieces of music, with "moods": where each may be played        committed
sound/music/manifest.js              what the game plays of them (window.GRAVITAS_MUSIC, v 1)           committed
sound/marks.json                     what was marked while playing: "out" or "review", note, date       committed
sound/CREDITS.md, */credits.js       whose recordings and music these are, for the game                 committed, not written here
sound/takes/removed/, takes.json     what was removed on the page, and its records                      ignored by git
```

- A recording is known by its key, `amb-heath__101`, a piece by `music/<id>`. `way` is `recorded` for what came with the repository (numbers from 101 on) and `own` for
  what the designer put in (from 501 on). An own number is made from the content of the file, so that two computers seldom give the same number to different files.
  Numbers up to 100 were generated. A field the program does not know is kept.
- Both manifests are written anew at every start and at every look of the page if they are not right. They have a line for each sound or piece, so that git can join two
  computers' changes. `off` recordings are not in them, `gain` only when it is not 0, and a silent sound has no files and `"silent": true`.
- `Core/SyncedList.cs` reads and writes the four lists. One that a sync left with conflict marks is read as two versions, joined, and written back; the page says so. One
  that cannot be read at all is not written over: its changes are refused, and the manifest stays as it was.
- What the game does is asked of the game: the page runs `play/game/ui/sound.js` apart from itself (with a make-believe window) and uses its `KIN` (what is borrowed),
  `measure` (how loud a file is played), and `most` (how long an effect may last). When that file cannot be read, the page still works and says less.
- A file of the designer's own is read by the browser and sent as samples (`POST /api/sound/put`, 16 bits, 48000 a second, at most 12 minutes). `Core/SoundFinish.cs` cuts the silence at both ends and brings it to
  the level of its kind: an effect to -15.5 dB in its loudest 20 ms as the ear hears it, ambience to -27 LUFS, music to -20 LUFS, no peak above -1.5 dBFS. `Core/OpusFile.cs`
  writes it, with 96 kbit/s for one channel of an effect and 48 for one of the others. Five minutes of music take some ten seconds.
- The marks come from the game's settings: `POST /api/sound/mark` with `{ "key", "mark": "out" | "review" | "", "note"? }`, `Content-Type: application/json`, from a page of the program's own address
  (`/repo/play/game/index.html`); `LocalOnly` refuses every other. The game reads `/repo/sound/marks.json` when it starts; while there is no such file, the answer is `{}`. It streams its music, so sound files are also sent in parts
  (`Web.Send`): without that a browser knows neither the length of a piece nor how to go to a place in it. A mark goes with its recording when that is removed or replaced.
- `TakeOver` puts a computer of 0.7.0 in order at the first start: a recording that had been taken out goes from `sound/takes` back to `picked`, switched off; what was generated leaves `picked`. What was
  generated and still lies in `takes`, `takes/removed`, or `incoming` is counted, and one button erases it (`sound/clear-generated`). `sound/takes/voices` is never looked at.
- Tests: `tests/Tests/SoundTests.cs`, `tests/e2e/sounds.test.js` (short tones made by the test).

## The voices

`Core/Voices.cs` (files, choosing, keeping) and `Core/Voices.Making.cs` (the line of jobs and the talk with ComfyUI) are the page **Voices**
(`page/voices.html`, `voices.js`, `voices.css`). `Core/VoiceSound.cs` is the arithmetic on the samples, `Core/Flac.cs` reads what ComfyUI
writes, and `Core/OpusFile.cs` writes what the game plays. No other program is needed.

- What is spoken, by whom, and how stands in `design/voices/lines.json`. The program only reads it. `node design/voices/lines.js` writes it from the
  game's data and the cast (`design/voices/cast/*.json`), and so does the game's build (`play/game/data/build.js`). `lines.js --check` fails when it is
  out of date (`play/game/voice.test.js` runs that), `--gaps` names every speaker without a voice and every line without a direction. A line is known by its
  mark, which is made from its text: a line whose words change is a new line, and the old recording is offered for removal.
- The box is `VoxCPM2_TTS` for a clip of a voice (from the description) and `VoxCPM2_Clone` for a line (from the clip, with the direction). The boxes and their
  inputs were read in version 0.3.1 of the add-on. An input a later version adds takes the value the box offers itself. The words of the clip are not given
  to the model: with them it goes on in the manner of the clip and hears the direction less.
- A recording as it came is `sound/takes/voices/<speaker>/<mark>-<take>.flac` without what ComfyUI writes beside the sound, and `.opus` is the same
  finished: rumble off, silence cut, pauses of more than 0.6 seconds shortened, `lower` and `room` of the cast, and -18 LUFS with no peak above -1.5 dBFS. The
  numbers are those of the approved samples. `takes.json` beside them holds what was measured and answered.
- Every recording is in the game as soon as it is made (`Voices.Use`); what an earlier version had left waiting is taken in at the start (`Voices.Adopt`). The voice the program
  made is the default voice (`chosen.json`, `"by": "program"`) until the designer sets another (`"by": "you"`). Only the first is made again when its words change.
- What the game uses is copied to `sound/voices/<speaker>/<mark>.opus` (one channel, 32 kbit/s), noted in `made.json` beside it, and listed in `sound/voices/manifest.js`,
  which has a line for each speaker so that git can join two computers' work. If both changed the same line, git keeps both (`merge=union` in `.gitattributes`): the browser takes
  the later one, and the next start puts the list right. A list that only still names recordings of lines no longer said is left alone (`Voices.Serves`), so a computer on which the
  game is only played never changes it. The default voice goes to `design/voices/chosen/<speaker>.flac` and `chosen.json`.
- `VoiceSound.Measure` finds a cut end, distortion, silence, a length that does not fit the words, something said twice, and a pitch far from that of the
  clip. A doubtful line is made again by itself, twice at most, and the best is used. There is no speech recogniser: the simple ones for Windows are further programs with models of their own.
- **Remove the voice and all lines** (`Core/Voices.Removing.cs`, `POST /api/voice-remove`, back with `voice-bring-back`) moves a speaker's takes, lines, and default voice to
  `sound/takes/voices-removed/<speaker>`, the last removal of each speaker. `chosen.json` then says `"by": "nobody"`, when it was, and the highest numbers
  given out, until there is a new voice: another computer that has takes of its own puts them aside too, and no number is given out twice.
- While voices are made, `Studio.HeldBack` keeps the pictures in the program's own line.
- `setup/` puts the add-on and the model into ComfyUI (`Set Up Voices.cmd`, `Set-Up-Voices.ps1`, `look.py`); `voices.json` names one version of each, and the
  sum of every file of the model. Only packages that are missing are installed, and no package that is there may change.
- Tests: `tests/Tests/VoiceTests.cs`, `tests/e2e/voices.test.js`, `tests/e2e/setup.test.js`, all against stand-ins (`tests/fake-voice.js`). The add-on and the model
  themselves have not been run by any test.

## Local only

The server listens on `127.0.0.1` alone. `Hosting/LocalOnly.cs` refuses every request whose `Host` is not that
address or `localhost` with the program's port, whose `Origin` is another site, or which a browser marks as coming
from another site. The buttons are `POST` requests with a JSON body, which a page of another site cannot send without
asking first. `/repo/...` serves the repository read only, without names that begin with a dot, so that
`/repo/play/game/index.html` opens the game beside the pictures.

## Build, test, publish

The .NET 10 SDK is needed, and for the tests Node, Playwright with Chromium, PowerShell 7 (`pwsh`) and Python 3.
Nothing is built inside the repository: pass a folder outside it as the artifacts path.

```
dotnet build art/studio/src --artifacts-path <folder outside the repository>
dotnet test  art/studio/tests/Tests --artifacts-path <folder outside the repository>

node --test art/studio/tests/e2e/workflow.test.js     the same job as the trial script
node --test art/studio/tests/e2e/studio.test.js       the page in a browser, against the stand-in
node --test art/studio/tests/e2e/spare.test.js        spare pictures, in a browser
node --test art/studio/tests/e2e/search.test.js       the search field, in a browser
node art/studio/tests/e2e/sounds.test.js              the page of the sounds, in a browser
node art/studio/tests/e2e/voices.test.js              the page of the voices, in a browser
node art/studio/tests/e2e/setup.test.js               setting up ComfyUI for the voices, against a make-believe one
node --test art/studio/tests/e2e/busy.test.js         a ComfyUI that answers late, and one that falls silent
node --test art/studio/tests/e2e/upgrade.test.js      a folder made by version 0.1.0 (needs STUDIO_OLD)
node --test art/studio/tests/e2e/upgrade-0.2.0.test.js  a folder made by version 0.2.0 (needs STUDIO_OLD_020)
node --test art/studio/tests/e2e/delivery.test.js     the start file and the app folder
```

`upgrade.test.js` lets the real program of version 0.1.0 make a folder, opens it with the program under test, and
sees that nothing changes until the designer does something, what the first change touches, and that "Make them
again" turns its JPEGs into pictures without loss. It needs `STUDIO_OLD=<the program of 0.1.0>` (publish commit
f993a62 with `publish.py --try linux-x64`) and is skipped without it. The unit tests cover the same ground with a
frozen copy of the 0.1.0 writer (`Tests/Old010.cs`). `upgrade-0.2.0.test.js` does the same with the program of version 0.2.0
(`STUDIO_OLD_020`, published in the same way from commit 59151dc), and then lets
0.2.0 open the folder again with a spare and a given picture in it.

The e2e tests build the program themselves into the system's temporary folder, or run the program that `STUDIO_EXE`
names. They work on a temporary copy of `art/studio/data` and `play/game` and never write into the repository.
`SHOTS=<folder>` makes the browser tests save screenshots (`studio.test.js` at 1920 by 1080, `search.test.js` at
1600 by 900). To run all of them, name the files (`node --test --test-concurrency=1 art/studio/tests/e2e/*.test.js`):
Node 22 does not take the folder.

Two checks of `studio.test.js` count the pictures of the real list that have no prompt yet, so they hold while prompts
are still being written for new cards.

To run the program from source:

```
dotnet run --project art/studio/src --artifacts-path <folder outside the repository> -- --repo <repository> --data <a folder>
```

Further options: `--port <number>`, `--no-browser`, `--comfy <address>`. Without `--data` the program uses its usual
folder for its notes. For tests: `--pace-ms`, `--stall-seconds`, `--answer-seconds`, `--away-seconds`,
`--status-seconds`, `--late-ms` (the patience with ComfyUI, see "Slow is not away").

**Publishing** a change the designer should get:

1. raise `art/studio/src/version.txt`
2. `python3 art/studio/tools/publish.py`
3. commit the source and `art/studio/app` together

`publish.py --check` says whether `app` was built from the source as it is; the build's name is the version and a
mark of the source, and the start file copies each build to a folder of that name. The build carries no folder
names, no commit and no date, so publishing the same files twice gives the same program byte for byte, and `app`
changes in git only when the program does.

The published program is trimmed. The project turns the trim analyzer on and treats its warnings as errors, so code
that would not survive trimming fails an ordinary build. This is why all JSON goes through `JsonNode` and the helper
`Core/J.cs`, never through reflection. To see that a change still works when trimmed, publish for Linux and run the
browser test against it:

```
python3 art/studio/tools/publish.py --try linux-x64 --out <folder outside the repository>
STUDIO_EXE=<that folder>/GravitasArtStudio node --test art/studio/tests/e2e/studio.test.js
```

The program for Windows itself has not been run by any test: there was no Windows where it was built.

## The picture library

`SixLabors.ImageSharp` 3.1.12 reads the painted PNG (and the JPEGs of version 0.1.0) and writes the PNG for the
game. It is under the Six Labors Split License: free under
Apache 2.0 for open source work and for an individual or a company with less than one million US dollars of yearly
revenue; above that a commercial licence is needed. Later versions ask for a licence key at build time, which is why
the version is held at 3.1.12. NuGet lists advisories against it; `src/KnownAdvisories.props` names each one
and why it does not concern a program that decodes only the PNG files its own ComfyUI painted. Read that file again
before raising the version.

## The Opus library

`Concentus` 2.2.3 (BSD licence) writes the recordings for the game. It is Opus in C# alone; its search for a library of the system is turned off, so the
same recording gives the same file on every computer. The file around it is written by `Core/OpusFile.cs`.

## The stand-ins for ComfyUI

- `tests/fake-comfy.js` is a small web server that answers as ComfyUI does (`/system_stats`, `/object_info`,
  `/prompt`, `/queue`, `/history`, `/view`) and paints a blurred coloured shape at the size that was asked for. Modes:
  `ok`, `refuse`, `execerror`, `drop`, `slow`, `stall`. Under `/test/...` a test can read what was sent, change the
  mode, add a frame to a picture, and put a job of "someone else" into the queue. `lateMs` (or `LATE_MS`) makes every
  answer late by that much while a job runs, `firstMs` (`FIRST_MS`) makes the first job slower than the rest, and
  `silent` leaves every question without an answer.
- `tests/fake-voice.js` gives it the boxes of the voices: it answers with sound that has the length, the pitch, and the pauses of speech, and spoils a recording
  when a test asks for it (cut, said twice, silent, too short, too long, distorted).
- `tests/Tests/FakeComfy.cs` is the same idea inside the unit tests, as an `HttpMessageHandler`, so the painting logic
  is tested without a network.
