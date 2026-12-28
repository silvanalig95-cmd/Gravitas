# Gravitas Art Studio: the guide

Gravitas Art Studio is a program for your own computer. It shows every picture the game needs, has ComfyUI paint the
ones that are missing, lets you look at each one and replace the ones you do not like, and puts every finished picture
where the game finds it. You never name or move a file.

It needs nothing installed. It works on this computer only: it opens one page in your browser, and no other computer
can reach that page.

## What you need

- ComfyUI on this computer, set up as it was for the style trials: FLUX.1 dev and the LoRA
  `dark_fantasy_illustration_Flux-000031.safetensors`.
- The Gravitas repository, synced with GitHub Desktop.

## Start

1. Start ComfyUI and wait until its own window is ready.
2. Open the repository's folder and double-click **Start Gravitas Art Studio.cmd**.
3. A black window opens and says that the program is running. Your browser opens the page. Leave the black window
   open while you work. To end the program, close that window.

The first start of each new version takes a few seconds longer, because the program is copied to this computer's own
folder for program data. That keeps the repository's files free, so you can sync with GitHub Desktop while the program
runs.

If you start the file a second time while the program runs, it only opens the page again.

## The page

- **ComfyUI** (top left) says whether ComfyUI answers and whether the model and the LoRA are there. A green dot means
  it is ready to paint. If something is missing, the page says what and where to put it.
- **Painting** (top right) says what is being painted now, how many pictures wait, and about how long that will take.
  The time is measured from the pictures already painted, so it appears after the first one.
- **The list on the left** holds the groups: Characters, Enemies, Followers, Gear, Places, Fight grounds, and the cards
  by school. Each line shows how many of its pictures are finished.
- **All pictures** shows every group with four counts: finished, missing, waiting, no prompt yet.

## Paint the first pictures

1. Click a small group first, for example **Characters**, and press **Paint the missing ones of this group**.
2. The tiles say "waiting", then "being painted", and then show the picture. A new picture carries the mark "new".
3. When you have seen that it works, press **Paint everything that is missing** at the top. The program gives ComfyUI
   one picture after the other. You can go on looking at pictures in the meantime.

**Stop painting** empties the waiting line at once. ComfyUI finishes the one picture it has begun, and that picture is
kept. Work in ComfyUI that did not come from this program is never touched.

You can close the program at any time. Nothing is lost except the waiting line, and **Paint everything that is
missing** builds that again.

## Look at the pictures

Click a tile to open the picture. The left and right arrow keys go to the picture before and the next one, so a whole
group is looked through quickly. Escape goes back to the group.

An open picture shows:

- the picture large, as it was painted;
- **As the game shows it**: the picture at the size and shape the game uses, with what the game says about the card,
  the figure or the place beside it;
- **The prompt**: the three texts the picture was painted from, and below them the whole prompt as it is sent to
  ComfyUI.

The filter above the tiles shows all pictures of a group, the missing ones, the finished ones, or the ones that are
**new since I last looked**. A picture counts as looked at once you have opened it. **Mark all as looked at** does that
for the whole group.

## Replace a picture

- **Delete and paint again**: one click. The picture goes to the removed folder, and a new one is painted with another
  seed and takes its place. Use this when a picture has too many fingers, or when you simply do not like it.
- **Paint two more to choose from**: two more pictures appear beside the current one. **Use this one** makes one of
  them the picture of the game. The one it replaces stays beside it, so you can change your mind.
- **Delete**: the picture goes to the removed folder and the tile says "missing" again. The game then shows its
  placeholder in that place.
- **Paint**: on a missing picture, paints it.

Nothing you delete is erased. It is moved to the folder `art\originals\removed`, with its seed in the name.

## Change a prompt

Change any of the three texts of an open picture. The whole prompt below follows what you type.

- **Save** keeps the change.
- **Save and paint again** keeps the change and paints the picture with it. If there is a picture already, it goes to
  the removed folder and the new one takes its place, as with **Delete and paint again**.
- **Put back the one that was written for it** takes your change away again.

Your changes are kept in the file `art\studio\data\prompts-edited.json`. It is sent to GitHub with the next sync, so
the changes are not lost and can be taken over into the prompt files.

## Frames the painter adds

The model sometimes paints a frame or an empty margin around a picture. When a picture arrives, the program looks for
such a frame and cuts it off before it makes the picture for the game; the painted original stays as it is. A tile then
says, for example, "frame cut: 6% left and right", and the large picture shows the cut part shaded. If more than 12% of
the width or the height was cut, the tile says "much was cut off: have a look". If the program cut something that
belongs to the picture, turn on **Keep the whole picture** below it: the picture for the game is then made again from
the whole original, and turning the switch off cuts the frame again.

## See the pictures in the game

**Play the game with these pictures** at the top opens the game from this computer, beside the pictures. The game shows
a finished picture where there is one and its placeholder everywhere else.

## Send the pictures to GitHub

1. Open **GitHub Desktop**. It lists the new and the changed files in `art\final`.
2. Write a short summary, press the blue **Commit to ...** button (it names the branch you are on; stay on the
   branch you started the program from), then **Push origin**.

From then on the pictures are part of the game. The same steps are on the page under **How the pictures reach the
game**.

## Where the files are

| Folder or file | What it holds | Sent to GitHub |
| --- | --- | --- |
| `art\final` | The finished pictures the game uses, for example `art\final\card\strike.jpg` | yes |
| `art\final\manifest.js` | The list of finished pictures, which the game reads | yes |
| `art\final\records.json` | For each finished picture: seed, prompt, model, LoRA and the day it was painted | yes |
| `art\originals` | The painted originals at full size, and the pictures to choose from | no |
| `art\originals\removed` | Every picture that was deleted or replaced | no |
| `art\studio\data\prompts-edited.json` | The prompts you changed on the page | yes |
| `%LOCALAPPDATA%\GravitasArtStudio` | The program's own notes: the waiting line, the address of ComfyUI, a log | no |

The program's own notes can be deleted at any time. The program then reads everything again from the folders above.

## When something does not work

**"ComfyUI does not answer."** Start ComfyUI and wait until its window is ready. The page finds it by itself within a
few seconds. If ComfyUI runs at an address of its own, press **ComfyUI is at another address** and type the address
the browser shows when ComfyUI is open.

**"ComfyUI answers, but it cannot paint the pictures yet."** The page lists what is not there, for example the LoRA
file, and the folder it belongs in. Put the file there, then press **Check again**.

**"A picture could not be painted."** The red band at the top names the picture and gives ComfyUI's reason. The program
went on with the next picture. Open the picture and press **Paint** to try it again. After three failures in a row the
program stops painting and says so, because the cause is then usually the same for every picture.

**"... takes far longer than usual."** ComfyUI has been painting one picture for more than ten minutes. Look at
ComfyUI's own window for the reason; being out of video memory is the usual one. The program waits and goes on as soon
as ComfyUI does. **Stop painting** ends the wait.

**"The program does not answer."** The black window was closed. Start the program again with the start file. The page
goes on by itself.

**The start file says that the program was not found.** Sync the repository with GitHub Desktop, then start the file
again.

**A tile says "no prompt yet".** No prompt has been written for that picture. Write one on the page, or wait for it to
arrive with the next sync.

If something else goes wrong, the file `%LOCALAPPDATA%\GravitasArtStudio\log.txt` says what the program did. Send that
file along when you ask about it.
