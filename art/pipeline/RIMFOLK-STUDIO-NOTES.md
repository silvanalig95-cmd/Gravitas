# Rimfolk Studio: how it works, and what Gravitas should take from it

These notes are for whoever builds the picture pipeline of Gravitas. They describe Rimfolk Studio as its repository shows it (version 0.37.0, read on 28 December 2026), say what worked and what hurt by the evidence in that repository, and end with a recommendation.

Rimfolk Studio's repository is private. Nothing of its game content (lists, style texts, word files) is copied here; only its mechanics and conventions are described. Paths on the designer's machine are named by what they are ("the kit folder", "ComfyUI's output folder").

Sources inside the Rimfolk Studio repository: `CLAUDE.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/GUIDE.md`, `docs/TODO.md`, `kit/README.md`, `planning/README.md`, the kit scripts, `lists/`, `tools/publish.py`, and the parts of `src/Core` and `src/App` named below. Not read: the ComfyUI set-up guide, which lives in the mod's own repository, and most of the Razor pages beyond their names.

## 1. What it is

One Windows program with pages in the browser, plus a folder of scripts that do the work.

| Part | Where | What it is |
|---|---|---|
| The program | `src/Core` (logic, no web), `src/App` (server and pages) | .NET 10, Blazor Server, listening on `127.0.0.1:8780` (it may take any port up to 8799). Local only: a middleware refuses anything that does not come from the machine itself. |
| The built program | `app/` | A self-contained win-x64 build, committed to the repository (about 100 MB; the runtime version is pinned in `Directory.Build.props`). |
| The start file | `Start Rimfolk Studio.cmd` | Copies `app/` to a folder under the user's local application data, named after the build, and starts the program from there. A newer build asks an older running one to stop (`/api/stop`). |
| The kit | `kit/` | PowerShell scripts (5.1-compatible, ASCII, LF) and `.cmd` starters (CRLF). Each script also works alone, by double click, without the program. |
| The lists | `lists/` | Batch lists (CSV) and style files (`style-*.json`). |
| The planners | `planning/` | Python scripts that write the lists from the game's catalogue and word files. They run in the repository (by Claude Code), not on the designer's machine. |
| Tools | `tools/` | `publish.py` (builds `app/`), a script that copies the mod's rule code into `src/Mod`, a check of the start file. |
| Tests | `tests/` | xUnit tests, browser tests (Playwright, `tests/e2e/studio.test.js`), a made-up kit (`tests/demo_kit.py`), and a stand-in for ComfyUI. Run by GitHub Actions on Linux and Windows. |
| The guide | `docs/GUIDE.md` | One long guide for the player, updated with every change (a binding rule). `docs/TODO.md` holds every wish, entered before it is built. |

Delivery to the designer: the repository is synced with GitHub Desktop, then the start file is double-clicked. Nothing is installed. A release is: raise `version.txt`, run `python3 tools/publish.py` (it names the build by the version and a hash of the sources), update the guide, commit.

The program keeps its own data (settings, an index in SQLite, logs, thumbnails, task records) in a folder under the user's local application data. The index can always be rebuilt, because:

## 2. The principles it is built on

1. **The player's files are the truth.** The program's index is made from the files and can be thrown away. No picture is "done" because a database says so.
2. **Read before write.** Scans read names, sizes and dates only and never open a picture. Every write is started by a button, and is shown before it happens.
3. **Nothing is destroyed.** Removal goes to the Recycle Bin; a picture deleted for good is noted in `deleted.csv`, so that it is not copied in again.
4. **The scripts stay usable without the program.** A step in the program is the kit's script, run by the program with the script's questions answered up front (`src/Core/Tasks/TaskPlans.cs`). The program reads the script's progress from its lines (`[12/240]`).
5. **Tasks wait only for tasks that share something** (`Holds` in the task runner): painting and copying can run side by side, two paint jobs cannot.
6. **The designer's corrections win** over anything a model or a rule says.

## 3. The data

### 3.1 The kit folder (on the designer's machine)

```
<kit folder>\
  batches\<list>.csv            the batch lists
  batches\style-<name>.json     the styles
  rimfolk-workflow-api.json     the painting workflow, exported from ComfyUI (people and creatures)
  rimfolk-backgrounds-workflow-api.json, rimfolk-check-workflow-api.json, ... one per kind of work
  library\<batch>\*.png         the pictures that were taken in
  library\records.xml           what the game reads
  library\checked.csv, corrections.csv, deleted.csv
  logs\<batch>-<style>-<stamp>.csv
  training\                     pictures set aside for training a LoRA
  *.ps1, *.cmd                  the scripts
```

### 3.2 A batch list

A CSV. The first columns are `name, subject, pose, count, seed`; after them come columns that describe the row (for the game and for the planners). The kind of list is told by its columns: a `creature` column means creatures, a `place` column means backdrops, otherwise people.

Two rules matter more than the format:

- **A row's name never changes once it is listed**, because the pictures carry it.
- A list whose name ends in `-test` is always painted whole; other lists can be painted "only missing".

### 3.3 A style file

```json
{
  "label": "what the designer sees",
  "style": "the words before the subject",
  "frame": "the words after it: view, background",
  "style_end": "closing words",
  "negative": "",
  "width": 1024, "height": 1280, "count": 1,
  "guidance": 3.5, "steps": 28, "sampler_name": "euler", "scheduler": "simple",
  "loras": [ { "name": "<file>.safetensors", "strength": 0.7 } ],
  "cut": false,
  "for": "creatures",
  "workflow": "optional: another workflow file"
}
```

The prompt is `style + subject + pose + frame + style_end`, joined by spaces. A style is separate from the rows: a new style repaints old rows without touching the list. One style file has one frame and one size, so each kind of picture (people, creatures, backdrops) has its own style file.

### 3.4 The workflow convention

The designer builds or opens a workflow in ComfyUI, writes `%PROMPT%` into the prompt box (`%NEGATIVE%` is optional), and saves it with **Workflow > Export (API)** into the kit folder. The script fills the exported JSON:

- `%PROMPT%` and `%NEGATIVE%` in any text input;
- `seed` / `noise_seed` on any box that has one;
- `width` / `height` on boxes whose kind contains `Latent`;
- `filename_prefix` on Save boxes (with `_cut` added for the Save that follows a background remover);
- `steps, cfg, sampler_name, scheduler, guidance, denoise` on any box that has an input of that name;
- LoRAs onto the `LoraLoader` boxes in the order of their numbers; a box the style does not need is set to strength 0.

A file that was saved instead of exported is recognised (it has a `nodes` key) and refused with a message that says what to do.

Because the workflow is the designer's own export, the tool never has to know the boxes of a model. A new model is a new export.

## 4. A job, from list to queue

`kit/Run-PortraitBatch.ps1 -Batch <list> -Style <style> [-Workflow] [-Server] [-Folder] [-OnlyMissing] [-Output]`:

1. reads the list and the style, builds each prompt;
2. fills the workflow (section 3.4), and bypasses the background remover for a style with `"cut": false`;
3. sends each job with `POST /prompt` and the body `{ "prompt": <workflow>, "client_id": <id> }`;
4. names the output `Rimfolk/<list>/<name>_<style>_<yyMMdd-HHmmss>_<NN>`, to which ComfyUI adds its counter;
5. takes the seed from the row (plus the number of the picture) or at random;
6. writes one line per job into `logs\<list>-<style>-<stamp>.csv`: `name, n, seed, file, prompt, negative, prompt_id`;
7. queues everything and ends. It does not wait.

The program then follows the queue through the `prompt_id`s in the logs.

### The ComfyUI calls it uses

| Call | For |
|---|---|
| `GET /system_stats` | Is ComfyUI there; version, graphics card, memory |
| `POST /prompt` | Queue a job. A refusal carries `error.message` and `node_errors`, which are turned into a sentence |
| `GET /prompt` | How many jobs remain (`exec_info.queue_remaining`) |
| `GET /queue` | `queue_running` and `queue_pending`, each entry `[number, id, ...]` |
| `POST /queue` with `{"delete":[ids]}` | Take waiting jobs out. This is the only thing the program ever changes in ComfyUI |
| `GET /history/<id>` | Has the job finished; `status.status_str`, the `execution_error` message, the saved `outputs.images` |
| `GET /view?filename=&subfolder=&type=` | Fetch a picture |
| `POST /upload/image` | Send a picture in (for checking, depth maps, variants) |

Addresses are tried in this order: the one named, the one the kit remembers, `http://127.0.0.1:8000` (the ComfyUI desktop program), `http://127.0.0.1:8188`. The monitor asks every 8 seconds, every 2 while ComfyUI is busy.

Scripts that need the result (checking, variants, depth) wait for it: they poll `/history/<id>` twice a second and `/queue` every 5 seconds, give up on a picture after 15 minutes, and call a job "dropped" when it is in neither place three times running.

## 5. Names

`src/Core/Kit/PictureNames.cs` holds the whole convention:

```
<row>_<style>_[<yyMMdd-HHmmss>_]<NN>[_cut]_<counter>_.png
<picture>_depth.png          a depth map of a picture
<picture>_v-<word>[-N].png   a variant of a picture
```

Anything outside `A-Z a-z 0-9 _ -` in a name becomes `_`. Since `_` separates the parts, row and style names use hyphens.

## 6. Taking pictures in, reviewing, accepting

**Taking in** (`kit/Copy-ToLibrary.ps1`, which lives in ComfyUI's output folder): copies each batch folder into `library\<batch>`; for people only the cut-out files; skips a file that is already there (compared by SHA-256); gives a copy name on a clash; skips a file that does not end with the PNG's closing piece (still being written); skips what `deleted.csv` names; never copies folders named `style-test*`. Then it rewrites `records.xml`. Pictures made by hand are taken in by a separate step.

**Checking** (`kit/Check-Pictures.ps1`): a vision model in ComfyUI answers 22 questions per picture; the answers are kept in `checked.csv`, and the outcome (`yes / ask / hold / no`) in `corrections.csv`.

**Review** (a page of the program): Keep, Leave out, or Keep as the model saw it. Tabs for what is held back, left out by the check, left out by the designer, kept. Mass actions with "take that back", which never touch what the designer decided by hand.

## 7. How "what is still left" is known

There is no list of done things. It is worked out from the files each time:

- a row **is painted** when a file whose name starts with `<row>_<style>` exists in the library, in any folder;
- a row **waits** when such a file lies in ComfyUI's output folder and has not been taken in;
- a row **is to paint** when neither is so (`RowsToPaint` in the analysis).

The Paint page shows one square per row (in the game, not in the game, waiting in the output, none) and a table of lists by styles. The Lists page shows the rounds of a list, and a Problems page collects what does not fit.

## 8. Models and machine, as far as the repository shows

| | What the repository shows | Certainty |
|---|---|---|
| Painting model | FLUX.1 dev: every style has guidance 3.5, 28 steps, euler / simple, 1024 x 1280 or 1024 x 1024, an empty negative; the to-do list says the model "takes no negative prompt" | Read from the style files |
| Style | A style LoRA of the designer's own, trained locally with FluxGym from 47 pictures, used at 0.7, and a second LoRA at a negative strength against same-looking faces | Read |
| Variants | FLUX.1 Kontext dev ("about 12 GB", about 30 seconds a variant) | Read |
| Cut-outs | BiRefNet (general), from the RMBG pack of custom boxes | Read |
| Checking | A Qwen vision model through ComfyUI's text box | Read |
| ComfyUI | Probably the desktop program (port 8000 is tried before 8188) | Inferred |
| Graphics card | Not named anywhere. Training FLUX LoRAs locally suggests 16 GB or more | **Assumption** |
| Machines | The program runs on one PC; the kit folder is shared with a laptop through a cloud drive | Read |

## 9. What worked well

By the guide, the to-do list and the instructions in the repository:

- **Files as the truth.** The index was rebuilt many times without loss; a lost database never cost a picture.
- **The row's name in the file name.** It survived every reorganisation: any picture can be traced to its row and style from its name alone.
- **Styles apart from rows.** A new style, or a new model, repainted old lists without touching them.
- **The designer's own exported workflow with two placeholders.** New models (a new FLUX, an edit model) came in as a new export, with no change to the tool's knowledge of ComfyUI.
- **`-test` lists and style tests** that never mix into the library.
- **Stopping and going on.** "Only missing" made a run safe to stop; more could be queued while painting.
- **Contact sheets** for judging many pictures at once.
- **Show before you write**, the Recycle Bin, and one button to replace scripts and lists from the repository.

## 10. What was painful

- **Two repositories.** The game, its file formats and the catalogue live with the mod; the program, kit and lists live here. Changes that cross the line need hand-carried texts between two chats, and a script that copies the mod's rule code byte for byte into `src/Mod`.
- **A program wrapped around scripts.** Every question a script asks must be answered in advance by the program; script and program versions drifted apart; a mix-up of `%PROMPT%` and `%NEGATIVE%` shipped once.
- **Where files must lie.** New lists did not show on the Paint page until they were copied into `batches\`; a folder named one level off was not found; lists that were out of date once lost folders their records.
- **Long tasks that fail late.** A check stopped after 33 minutes lost its comparison, because its results were written only at the end.
- **No sight of progress inside a job** that a script queued: only "in the queue" or "done".
- **Committed binaries.** About 100 MB of built program in the repository, rebuilt for every release.
- **Pages that grew.** The Paint overview became crowded; the variants window was called "extremely confusing".
- **Model faults the tool cannot fix.** Women's faces stay pretty without a negative prompt; non-human kinds look too human; the vision model miscounts limbs.
- **A large surface that only this game needs:** `records.xml`, the game's saves, people and kinds, variants, the 22 questions of the check. Counted in lines of C# and Razor: `src/Mod` (the mod's rule code, copied in) has about 9,200, `src/Core` about 12,200, of which People, Records, Review, Saves and Formats (about 3,600) serve only this game, and `src/App` about 9,000. The kit scripts add about 6,400 lines of PowerShell.

## 11. Recommendation

**Write a smaller Gravitas tool that keeps Rimfolk Studio's conventions. Do not make Rimfolk Studio serve two projects, and do not fork it.**

### Option A: Rimfolk Studio serves a second project through configuration

What it would take, in Rimfolk Studio's repository:

- a notion of "project" in `src/Core/Scan/StudioSettings.cs` and `src/App/StudioPaths.cs` (today: one kit folder, one output folder, one RimWorld folder);
- `src/Core/Kit/BatchList.cs` and everything that tells kinds apart by columns (people, creatures, backdrops) would need Gravitas' classes (card, figure, item, place, background, follower, event), against the binding rule that kinds are told apart everywhere;
- `src/Core/Kit/Workflows.cs` (the fixed file names `rimfolk-*-workflow-api.json`), `Kit/PictureNames.cs`, `Tasks/TaskPlans.cs`, the analysis (`RowsToPaint` and its kin), and the pages Home, Step, Lists, Pictures, Picture, Problems, each of which assumes the game;
- `kit/Run-PortraitBatch.ps1` (the fixed output prefix `Rimfolk/`, one frame and one size per style) and `kit/Copy-ToLibrary.ps1` (the cut-out rule, the call that writes `records.xml`);
- switching off, per project, everything Gravitas has no use for: records, saves, the check's questions, variants, `src/Mod`;
- the tests, the guide (which must follow every change), and a new 100 MB build for each step.

Cost: large. Several weeks of sessions, across perhaps fifty files, in a tool that is in daily use for another game, so every change risks that game's work. Afterwards each Gravitas wish waits on Rimfolk Studio's release cycle. Gain: one program, and its queue view, task runner and picture browser for free.

### Option B: a fork

Copy the repository, delete what Gravitas does not need, rename. Cost: medium to large at the start (strip `src/Mod` and about a third of `src/Core`, rework kinds into classes on every page of `src/App`), and then two programs that drift apart, each fix made twice. It also inherits the .NET build, the committed binaries and the Windows-only runtime for a game that is plain JavaScript in a browser. Gain: the fastest way to pages that look like the ones the designer knows.

### Option C: a small Gravitas kit with the same conventions (recommended)

Gravitas needs less than Rimfolk does: no cut-outs, no records file, no saves, no kinds of people, and its pictures go into a folder and a manifest (`art/manifest.json`) that a browser game reads. What it does need is exactly the part of Rimfolk Studio that lives in the kit scripts and the conventions:

| Keep from Rimfolk Studio | In Gravitas |
|---|---|
| Lists apart from styles | `art/pipeline/assets/list/assets.json` and `.csv` (written by `assets/build-list.js` from the game's data); a style file per chosen style |
| A row's name never changes and is in the file name | the asset id (`card-shove`, `figure-deserter`, `ground-hamlet`), hyphens only, `_` between the parts |
| The designer's exported workflow with `%PROMPT%` / `%NEGATIVE%` | the same, one workflow file per model (`style-search/workflows/`) |
| State worked out from files | painted = a file with the id exists in the library; accepted = it lies in the game's art folder; the status fields of the list are a note the tool refreshes, not the truth |
| "Only missing", stop and go on | already in `style-search/Run-StyleSearch.ps1` (a run of the same name paints only what is not there) |
| `-test` lists and style tests kept apart | the style search writes to its own folder and ComfyUI prefix (`Gravitas/style-search/...`) |
| Contact sheets | already there, with each picture shown at the game's size in the game's frame |
| Clear refusals | already there: the script checks each model's files and boxes against ComfyUI before it queues anything |
| Nothing to install, `.cmd` to start | PowerShell 5.1 scripts with `.cmd` starters; the list builder needs node, and can run in the repository instead of on the designer's machine (as Rimfolk's planners do) |

What would be written, in `art/pipeline/`:

1. `kit/Run-Paint.ps1`: `Run-StyleSearch.ps1` with the jobs taken from the asset list instead of `subjects.json`, the frame and size taken from the asset's class, and a count per asset. About two thirds of it exists already (building jobs, filling workflows, queueing, waiting, fetching, logging, going on after a stop, the failure messages).
2. `kit/Take-In.ps1`: copies accepted pictures into the game's art folder at the size the game keeps, and rewrites the manifest. It follows `Copy-ToLibrary.ps1`: skip what is identical, skip half-written files, never overwrite without saying so.
3. `kit/Review.ps1` or a page: sheets per class with Keep / Again / Leave out. The simplest form writes a `review.csv` that the designer fills by clicking; a small local page is the second step, and should then be plain JavaScript like the game, not .NET.
4. A "what is left" report: one HTML page, one square per asset, by class, built from the files.

Cost: small to medium. Two to four working sessions for 1, 2 and 4, each testable in the repository against a stand-in for ComfyUI (as was done for the style search). No build, no binaries, one repository, one chat.

What is given up: the live queue page, the task runner, the picture browser with search, the vision-model check, variants. None of them is needed to paint and accept a few hundred pictures in one style; each can be added when it is missed.

What decides it: Rimfolk Studio's value for Gravitas is its conventions, and they fit in a few scripts. Much of its program is about another game, and the rest is a shell around those scripts.
