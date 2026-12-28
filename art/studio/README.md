# Gravitas Art Studio: how it is built

For the next developer. The designer's own guide is [GUIDE.md](GUIDE.md).

Gravitas Art Studio is one program for Windows that serves one page on `127.0.0.1`. With it the designer has ComfyUI,
on their own computer, paint every picture of the game, looks at the pictures, replaces the ones that are not good,
and gets them into the game by syncing the repository. The designer installs nothing: the program is published with
the .NET runtime inside, committed to `art/studio/app`, and started by `Start Gravitas Art Studio.cmd` in the
repository's root.

It is small on purpose: one web server (Kestrel, one handler, no framework above it), one page of plain HTML, CSS and
JavaScript, no database. About 3,100 lines of C# and 900 lines of page.

## Where things are

| Path | What it is |
| --- | --- |
| `Start Gravitas Art Studio.cmd` (repository root) | What the designer double-clicks. Copies `app` to `%LOCALAPPDATA%\GravitasArtStudio\program\<build>` and starts it from there with `--repo <the folder of the .cmd>`, so the repository's files are never in use during a sync. CRLF, ASCII. |
| `art/studio/app/` | The published program: `GravitasArtStudio.exe` (one file, self-contained, trimmed, win-x64), `build.txt`, `version.txt`. Written only by `tools/publish.py`. |
| `art/studio/src/` | The program. `Core/` is everything that does not know about HTTP, `Hosting/` the web server and the start, `page/` the page, `workflow/` the ComfyUI workflow and the model's files. |
| `art/studio/tests/Tests/` | Unit tests (xunit). |
| `art/studio/tests/e2e/` | Tests that run the real program: against the trial script, in a browser, and of the delivery. |
| `art/studio/tests/fake-comfy.js` | A stand-in for ComfyUI (Node, no packages). |
| `art/studio/tools/publish.py` | Builds `app`. |
| `art/studio/data/` | The list of pictures, the style and the prompts. Not written by the program, except `prompts-edited.json`. |

## The files are the truth

The program keeps no database. What it knows, it reads from the repository each time it needs it, so it comes up
right with its own folder empty.

```
art/final/<id>.jpg                     the picture the game uses             committed
art/final/manifest.js                  which pictures there are, for the game  committed
art/final/records.json                 what each was painted with            committed
art/originals/<id>.png                 the painted original of the final     ignored by git
art/originals/<id>__<seed>.png         a further picture to choose from      ignored
art/originals/removed/<id>__<seed>.*   whatever was deleted or replaced      ignored
art/originals/records.json             what every original was painted with  ignored
art/studio/data/prompts-edited.json    prompts changed on the page           committed
```

An id is `<kind>/<the game's id>`, as in `assets.json`: `card/strike` is `art/final/card/strike.jpg`. That naming is
the whole contract with the game (`Core/Layout.cs`).

**manifest.js** is one line of JavaScript, rewritten whenever a final picture is added, replaced or removed, and only
when its text would change. The keys are quoted, so the part after `=` is also JSON. `t` is a number made from the
bytes of the JPEG (the first six bytes of its SHA-256), so it changes exactly when the picture does and is the same on
every computer; the game can put it behind the file's address to get past the browser's cache.

```js
window.GRAVITAS_FINAL = {"v":1,"pictures":{"card/strike":{"file":"card/strike.jpg","w":512,"h":512,"t":89176472755467},"hero/sworn":{"file":"hero/sworn.jpg","w":512,"h":768,"t":18507227908791}}};
```

The pictures are sorted by id. `file` is relative to `art/final`. With no finished picture and no manifest, none is
written.

**records.json** holds, for each finished picture, what is needed to paint it again and what was done to it:

```json
{
  "v": 1,
  "note": "What each finished picture was painted with, ...",
  "pictures": {
    "hero/sworn": {
      "seed": 1186135805,
      "prompt": "dark_fantasy_illustration A full-length view of ...",
      "subject": "...", "setting": "...", "mood": "...",
      "model": "flux1-dev",
      "files": { "unet_name": "flux1-dev-fp8.safetensors", "clip_name1": "...", "clip_name2": "clip_l.safetensors", "vae_name": "ae.safetensors" },
      "lora": "dark_fantasy_illustration_Flux-000031.safetensors",
      "loraStrength": 1,
      "settings": { "steps": 28, "cfg": 1, "guidance": 3.5, "sampler_name": "euler", "scheduler": "simple" },
      "paint": [768, 1152],
      "painted": "2026-12-28T18:38:04Z",
      "keep": [512, 768],
      "original": [768, 1152],
      "whole": false,
      "cut": { "left": 42, "right": 42, "top": 0, "bottom": 0 },
      "kept": [42, 63, 684, 1026]
    }
  }
}
```

`whole` is the switch "Keep the whole picture"; `cut` is the frame that was cut from the original, in pixels; `kept`
is the part of the original (x, y, width, height) that became the picture. `art/originals/records.json` has the same
records for every original, by id and then by seed.

**Nothing is destroyed.** Every delete and every replacement is a move into `art/originals/removed/`, with the seed in
the name (`Core/Library.cs`). A name that is taken there gets `-2`, `-3` and so on.

**The program's own folder** is `%LOCALAPPDATA%\GravitasArtStudio`: `settings.json` (the address of ComfyUI if the
designer named one, the measured seconds per picture, `stallMinutes`), `line.json` (the jobs ComfyUI holds, so a
restart can still collect them), `seen.json` (which pictures were looked at), `log.txt`, `running.json` (the copy that
runs), and `program\<build>\` (the copies the start file makes; the program removes the older ones).

## How a picture is painted

- **The prompt** (`Core/PromptText.cs`) is built exactly as `model()` in `art/studio/data/check-prompts.js` builds it:
  the LoRA's trigger, the class's frame with the subject and the setting put in, the mood, the world and the edge
  sentence, joined by single spaces. A unit test compares the two for every prompt of the repository. An entry in
  `prompts-edited.json` wins over the prompt files.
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
  in a row stop the line. A job that runs longer than `stallMinutes` (ten) is reported as taking far longer than
  usual; the program waits for it and does not interrupt.
- **Taking a picture in** (`Core/Pictures.cs`, `Core/Frames.cs`): the PNG is saved as the original; the frame search
  runs on it; the part that is kept is cropped to the keep shape around its centre and scaled with Lanczos to the
  keep size; the JPEG is written with quality 88 and without metadata; the manifest and the records are rewritten.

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
node --test art/studio/tests/e2e/delivery.test.js     the start file and the app folder
```

The e2e tests build the program themselves into the system's temporary folder, or run the program that `STUDIO_EXE`
names. They work on a temporary copy of `art/studio/data` and `play/game` and never write into the repository.
`SHOTS=<folder>` makes the browser test save screenshots at 1920 by 1080.

To run the program from source:

```
dotnet run --project art/studio/src --artifacts-path <folder outside the repository> -- --repo <repository> --data <a folder>
```

Further options: `--port <number>`, `--no-browser`, `--comfy <address>`. Without `--data` the program uses its usual
folder for its notes.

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

`SixLabors.ImageSharp` 3.1.12 reads the PNG and writes the JPEG. It is under the Six Labors Split License: free under
Apache 2.0 for open source work and for an individual or a company with less than one million US dollars of yearly
revenue; above that a commercial licence is needed. Later versions ask for a licence key at build time, which is why
the version is held at 3.1.12. NuGet lists advisories against it; `src/KnownAdvisories.props` names each one
and why it does not concern a program that decodes only the PNG files its own ComfyUI painted. Read that file again
before raising the version.

## The stand-ins for ComfyUI

- `tests/fake-comfy.js` is a small web server that answers as ComfyUI does (`/system_stats`, `/object_info`,
  `/prompt`, `/queue`, `/history`, `/view`) and paints a blurred coloured shape at the size that was asked for. Modes:
  `ok`, `refuse`, `execerror`, `drop`, `slow`, `stall`. Under `/test/...` a test can read what was sent, change the
  mode, add a frame to a picture, and put a job of "someone else" into the queue.
- `tests/Tests/FakeComfy.cs` is the same idea inside the unit tests, as an `HttpMessageHandler`, so the painting logic
  is tested without a network.
