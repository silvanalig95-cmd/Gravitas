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
  it is ready to paint. An amber dot with "ComfyUI is busy painting and answers slowly. That is normal." means just
  that: while it paints, ComfyUI takes its time to answer, and the program waits for it. A red dot appears only when
  ComfyUI has not answered at all for a minute, and the box then says since when. If something is missing, the page
  says what and where to put it.
- **Painting** (top right) says what is being painted now, how many pictures wait, and about how long that will take.
  The first picture after ComfyUI starts is much slower than the rest, because ComfyUI loads the model for it. The
  page says so, and shows the time left from the second picture on. Below the buttons are the **style strength** (see
  "The style strength") and how much room the finished pictures take on the disk.
- **The search field** (at the very top, and it stays there when you scroll) finds a picture by its name in all
  groups at once (see "Find a picture by its name").
- **The list on the left** holds the groups: Characters, Enemies, Followers, Gear, Places and Fight grounds, then the
  cards by school under **Cards, by school**, and under **People, scenes, and screens** the people you meet, the events,
  the sites and the screens. Each line shows how many of its pictures are finished.
- **All pictures** shows every group with four counts: finished, missing, waiting, no prompt yet.
- **Spare pictures** is the shelf for pictures that do not suit their card but may suit another (see "Spare pictures").

## Paint the first pictures

1. Click a small group first, for example **Characters**, and press **Paint the missing ones of this group**.
2. The tiles say "waiting", then "being painted", and then show the picture. A new picture carries the mark "new".
3. When you have seen that it works, press **Paint everything that is missing** at the top. The program gives ComfyUI
   one picture after the other. You can go on looking at pictures in the meantime.

**Paint the missing ones in random order** does the same, and then puts everything that waits into random order: a
card, a place, an enemy, a piece of gear, as chance has it. So every group fills up bit by bit, and you need not wait
for one group to be finished before the next begins. If pictures wait already, the button mixes those as well. A
picture you asked for with a button of its own (on its tile or its page) keeps its place at the front.

**Stop painting** empties the waiting line at once. ComfyUI finishes the one picture it has begun, and that picture is
kept. Work in ComfyUI that did not come from this program is never touched.

You can close the program at any time. Nothing is lost except the waiting line, and **Paint everything that is
missing** builds that again.

## Look at the pictures

Click a tile to open the picture. The left and right arrow keys go to the picture before and the next one, so a whole
group is looked through quickly. Escape goes back to the group.

An open picture shows:

- the picture large, as it was painted;
- **As the game shows it**: the picture at the size and shape the game uses (on a card also the dark foot where the words
  lie, and the two corner marks), with what the game says about the card,
  the figure or the place beside it;
- **The prompt**: the three texts the picture was painted from, and below them the whole prompt as it is sent to
  ComfyUI.

The filter above the tiles shows all pictures of a group, the missing ones, the finished ones, or the ones that are
**new since I last looked**. A picture counts as looked at once you have opened it. **Mark all as looked at** does that
for the whole group. Three more filters appear where they find something: **With one picture only**, **Prompt changed
since painted** and **Painted at another strength**. They are explained in the sections below.

## Find a picture by its name

To paint one card again, you need not know its school. Click the field **Search all pictures by name** at the top of
the page, or press **/** or **Ctrl+K**, and type a part of the name. The page shows what it finds while you type, from
all groups at once: cards, characters, enemies, gear, followers, places, events and the rest.

- A part of a word is enough, and capitals, accents and apostrophes do not matter: "heads" finds the enemy The
  Headsman and every card of the school The Headsman's Trade.
- A picture is also found by its id ("card/hew"), by the name of its group, and by the name of its file as GitHub
  Desktop shows it ("art\final\card\hew.png"). Several words narrow the search: "evil hex" finds the card Hex of the
  school The Evil Eye.
- Pictures with the words in their own name come first, then those found by their id, then those found by their group.

Each line shows the picture if it is painted, its name and id, its group, and where it stands: finished, missing,
waiting, being painted or no prompt yet, and below that what its tile would say, for example "2 pictures to choose
from" or "the prompt has changed since this was painted".

- **Click a line** to open the picture, or choose one with the **arrow keys** and press **Enter**. There you replace it
  as always (see "Replace a picture"). **Before** and **Next** go through what was found, and **Back to the search**
  returns to the list.
- **Paint two more to choose from** on the line of a finished picture paints two new ones beside the one it has,
  without opening it. Nothing is replaced: open the picture later to choose. A missing picture has **Paint** there.
  **Delete and paint again** is only in the open picture, because it replaces a picture at once and you should see
  which one.
- **Escape** or **Clear** ends the search and shows what the page showed before. Clicking a group ends it too.

When more than 60 pictures are found, the first 60 are shown; type more of the name, or press **show them all**. From an
open picture, **Search** beside "Back" (or **/**) leads to the field.

## Replace a picture

- **Delete and paint again**: one click. The picture goes to the removed folder, and a new one is painted with another
  seed and takes its place. Use this when a picture has too many fingers, or when you simply do not like it.
- **Paint two more to choose from**: two more pictures appear beside the current one. **Use this one** makes one of
  them the picture of the game. The one it replaces stays beside it, so you can change your mind.
- **Keep this one**: the picture is good as it is. The new ones beside it go to the removed folder, its older prompt or
  shape is no longer pointed out, and painting the whole group again leaves it alone. The button is there when a picture
  has new ones beside it, or an older prompt or shape. **Take the mark back** below the picture undoes the mark.
- **Delete**: the picture goes to the removed folder and the tile says "missing" again. The game then shows its
  placeholder in that place.
- **Paint**: on a missing picture, paints it.

Nothing you delete is erased. It is moved to the folder `art\originals\removed`, with its seed in the name.

## Several pictures of one thing

A character, an enemy, a follower, a piece of gear, a place and a fight ground may each have up to six pictures in the
game. A card has exactly one, so that a card is always recognised by its picture; on a card nothing in this section
applies, and the page shows none of it.

- The first picture of a thing is its **main picture**. The game shows the main picture wherever it shows one picture
  only, for example in a list.
- Where a thing has several pictures, the game shows one of them. Which one is fixed for a whole run, so a thing looks
  the same from the start of a run to its end, and can look different in the next run.
- An open thing shows the row **In the game** above the large picture: every picture it has, the main one first and
  marked. Click one to see it large. The buttons below then act on that picture, and the seed, the day, the frame
  note and **Keep the whole picture** are its own.
- **Paint another picture of this** paints one more and keeps the ones there are. When a thing has six, the page says
  so and paints nothing: take one out of the game first.
- **Delete and paint again** replaces only the picture shown large.
- **Remove from the game** moves only the picture shown large to the removed folder. If it was the main picture, the
  next one becomes the main picture. When the last one is removed, the game shows its placeholder again.
- **Make this the main picture** lets the picture shown large and the main picture change places.
- A picture to choose from has two buttons: **Use this one** puts it in the place of the picture shown large, and
  **Add to the game as another picture** keeps every picture there is and adds this one.
- In a group, a tile with more than one picture carries a small mark, for example "3 pictures". The counts keep
  counting things, not pictures: a follower with three pictures is one finished follower.
- **Paint one more picture of each** on a group paints one further picture for every thing of the group that has a
  picture already. Before it starts, the page says how many pictures that is and about how long it takes.
- The filter **With one picture only** shows the things that have exactly one picture so far.

## Spare pictures

A picture can be good and still be wrong for its card. Set it aside, and give it to another card later. This works for
every kind of picture: cards, figures, followers, gear, places and fight grounds.

1. **Set it aside.** Open the picture and press **Set aside as spare** under it. If there are pictures to choose from,
   the page asks whether one of them is to take its place. If none does, the tile says "missing" again. A picture to
   choose from can be set aside in the same way.
2. **Find it again.** **Spare pictures** in the list on the left holds them all, each with what it was painted for.
   Show one kind only, or only those with a note, with a suggestion, or with the wish for a card.
3. **Write a note.** Open a spare and write what is on it. The note counts when the program looks for a card that fits.
4. **Give it away.** Press **Give it to another card**, type a part of the name, and choose. Things without a picture
   stand first. If the card has a picture already, the page shows both and asks whether the old one becomes a spare or
   goes to the removed folder. A thing that may have several pictures can also take it as a further one.

The same button stands under every picture that is in use, so a picture can go straight from one card to another.

**What it could fit.** An open spare names up to six things it could fit, each with the reason. The program cannot see
the picture. It compares words: what the picture was painted from, and your note, against names, prompts and rules. Take
it as a hint. The other way round, a card without a picture shows the spares that could fit it.

**A card for the picture.** Turn on **Make a card for this picture** and write a line about it. Your notes and wishes
are in the file `art\spare\spares.json`, which goes to GitHub with the next sync. Your coding assistant can read them
there, name a card that fits or design a new one, and write that into the same file. After you have synced again, the
page shows it under **Suggested by your assistant**.

**Taking it back.** The message after each move has an **Undo** button, and the last moves are listed at the bottom of
**Spare pictures**. A move can be undone as long as no other picture has taken the place. The list of moves is kept on
this computer only.

- A picture goes only to things whose pictures have the same shape: a card's picture not to a place, for example. The
  page says which kinds it does not offer.
- When the painted original is on this computer, the picture is cut from it anew for its new place. When it is not, the
  picture goes as it is.
- A picture that was given to a card is not counted under **Prompt changed since painted**, although the card's prompt
  is another one.

## Change a prompt

Change any of the three texts of an open picture. The whole prompt below follows what you type.

A card also has a **Kind of picture** above its three texts: very close, one thing in its place, one person from the
waist up, two small figures far off, a place with nobody there, and so on. It chooses the sentence the subject and the
setting are set into, so the same subject is seen in another way. It is saved, put back and recorded with the texts.

- **Save** keeps the change.
- **Save and paint again** keeps the change and paints the picture with it. If there is a picture already, it goes to
  the removed folder and the new one takes its place, as with **Delete and paint again**.
- **Put back the one that was written for it** takes your change away again.

Your changes are kept in the file `art\studio\data\prompts-edited.json`. It is sent to GitHub with the next sync, so
the changes are not lost and can be taken over into the prompt files.

## When a prompt has changed since a picture was painted

Prompts change: you change one on the page, or better ones arrive with a sync. A picture that was painted from the
older prompt stays in the game, and its tile and its page say "the prompt has changed since this was painted". The
filter **Prompt changed since painted** shows these pictures of a group. It means that a better prompt is there, not
that the picture is bad.

**Paint these again** on the group paints one new picture for each of them from the prompt as it is now. Before it
starts, the page says how many that is and about how long it takes, and asks what becomes of the pictures you have:

- **They stay in the game** (already chosen): the new pictures are laid beside them as pictures to choose from.
  Nothing changes in the game until you take one. A picture that already has a new one waiting is left out.
- **They are replaced**: each old picture goes to the removed folder, and the new one takes its place.

A picture you like as it is can be left out for good: open it and press **Keep this one**. It is then marked as good,
and neither a changed prompt nor a new shape lists it any more. **Take the mark back** undoes this.

## Which pictures have others behind them

A tile with new pictures waiting says **+2 to choose** (or however many there are) in its corner, and the group says how
many of its pictures have some. The filter **With pictures to choose from** shows only these. Open one to compare them:
**Use this one** takes a new picture, **Keep this one** keeps the present one and moves the others to the removed folder.

**Paint a new one of each to choose from** on a group paints one more for every finished picture in it, and leaves all
of them in the game.

## Which view a prompt uses

Every prompt already names the view it was written for: from above, over the shoulder, a detail, a crowd, and so on. You
need not choose anything. To try another view, open the picture's prompt and change **Kind of picture**; the view the
prompt was written for has **(recommended for this picture)** beside it.

## The style strength

**Style strength** in the Painting box says how strongly the style is laid over a picture: 1.0, 0.9, 0.8, 0.7 or 0.6.
Lower can give cleaner hands and weapons, and less of the look. The strength you choose holds for every picture that
is sent to ComfyUI from then on; the pictures there are already stay as they are. An open picture says the strength
it was painted at, and so does each picture to choose from. The filter **Painted at another strength** shows the
pictures of a group that were painted at another strength than the one set now. The choice is kept in
`art\studio\data\settings.json` and goes to GitHub with the next sync.

To compare two strengths on a few cards before you paint a whole group:

1. Set the strength to 1.0, open each of the cards and press **Paint two more to choose from**. Wait until the
   waiting line is empty, because a picture is painted at the strength that is set when its turn comes.
2. Set the strength to 0.8 and press **Paint two more to choose from** on the same cards again.
3. Each open card now shows its pictures side by side, each with its strength and its seed. **Use this one** takes the
   one you like, and **Remove** clears the others. A seed is never used twice for the same card, so judge the two
   strengths over several pictures rather than by one pair.

## The sounds

**Sounds**, at the top beside **Pictures**, shows every sound of the game: the fight, cards and sheets, the road, the ambience, and the music. People recorded and
composed them. ComfyUI is not needed for this page. Every change is saved at once, and the game has it when its page is loaded again. Sync afterwards, so that your other
computer has it too.

**Listening.** Press the round button of a recording, or the space key for the row under the pointer. One plays at a time, as loud as the game plays it. A long one has a line
under it: a click on it goes to that place. **As in the game** plays all recordings of an effect by turns, each a little different.

**Each recording** has

- a **switch**: off means that it stays here and the game does not play it;
- a slider for its **loudness**, from 12 dB quieter to 6 dB louder than the others of its kind. A double click sets it back to 0;
- **Replace**, to put a file of your own in its place, and **Remove**. Removing asks once. Nothing is erased: the file moves to `sound/takes/removed` on this computer.

**Each sound** has **Put in a file**, for one more recording, and **No sound here**: it then stays silent on purpose. A sound without a recording says what the game plays instead.

**A file of your own.** Press **Put in a file**, or drop the file on the sound. Most kinds work: wav, flac, mp3, ogg, opus, m4a. The program cuts the silence at both ends and makes it as loud
as the others. The page asks for a name, the author, and the licence. The repository is public, so put in only what is free to share. An effect should end within about
1.2 seconds; a longer one is shown in yellow. The ends of fights, bells, and horns may be longer.

**Music** has a box for each place: the title screen, the road, ordinary fights, great fights, the Gauntlet, and death. Tick where a piece may be played; several are possible. A piece
that is ticked nowhere is not played.

**Marked while playing.** In the game's settings you can flag the ambience or the piece that is playing for removal, or mark it for review. The page lists these under **Marked while playing**, where you
remove them, switch them off, or take the mark away. The game no longer plays what is flagged for removal. This works when you play the game through the Studio ("Play the game" at the top right, or `Play Gravitas.cmd`).

**Generated sounds of earlier versions.** If some still lie on this computer, a line at the top says how many. The game does not use them, and **Remove them for good** erases them.

## The voices

**Voices**, at the top beside **Sounds**, gives everybody who speaks in the game a voice, and records what they say.
Every voice is made by a machine from a description in words. No real person is recorded or imitated.

**Once, before the first voice:** press **Set up the voices** in the box **ComfyUI** (or double-click
`art\studio\setup\Set Up Voices.cmd`). A black window opens with a small menu. It finds your ComfyUI, says what is missing,
and looks at the free space and the graphics card first. Press Enter for **1, Set up what is missing**: it puts an add-on
and a model (5 GB to download) into ComfyUI. If the download is cut off, start it again; it goes on where it stopped.
Then close ComfyUI, start it again, and choose **2, Try it**: you hear one sentence, and the window says whether everything
works. The model needs a graphics card with 8 GB of memory.

**First the trial.** Press **Make the trial**: 20 lines by eleven speakers, loud and quiet. Nobody has heard yet whether the
voices do what the directions say, so listen to these before you make anything else.

**Then everything.** **Make everything in random order** makes the missing voices first and then all lines, mixed, so that
every speaker fills up bit by bit. **You need not listen to anything or confirm anything:** the one voice made for a speaker is
their default voice, and every line is in the game as soon as it is made. It can run over a night: whatever is made stays
made, and if the program or the computer stops, a line at the top says how many still wait, with **Go on**. After the first
five recordings the page says how long the rest will take, measured on your own graphics card. Lines that are heard only
after many fights with the same enemy are left for last, with a button of their own.

**What comes out wrong is made again by itself.** The program measures every recording. A voice that is cut off, distorted, or of
the wrong sex is made once more. A line that ends too early, is distorted, is much too long or too short for its words, or
says something twice is made again up to twice, and the best of them is used. If none is good, the line is in the game all
the same and is marked **doubtful**. The program does not understand words: a wrong word is only found by listening.

**If a voice does not suit somebody,** press **Make another** on the page of that speaker, or **Set as default** at one of the
clips below it. To choose from several, press **Make four new clips**, or change the description and press **Save and make
four clips**. **Hear the new voices** in a group plays them one after another: K confirms a voice, N has another made, D
deletes the clip. When a voice changes, the lines of that speaker count as missing, and the game keeps the old ones until
the new ones are made. A voice you set or confirmed is never replaced by itself. If an update changes the description of one
you have not, that voice and its lines are made again with what is missing.

**To start a character over,** type the name into the field at the top of the list on the left (Enter opens the first one
found) and press **Remove the voice and all lines**. Voice and lines are out of the game at once, count as missing, and
are made anew with what is missing, in another voice. The description stays; change it first if the voice was wrong
because of it. Nothing is erased: **Bring back the removed voice** on the same page undoes the last removal. After a
sync the other computer leaves the removed voice out as well.

**If a line does not suit you,** press **Make again** beside it: the new recording takes the place of the old one. **Take out**
removes it from the game, and it counts as missing. **Hear the doubtful lines** in a group and **Listen through** on the page of
a speaker play one line after another: K leaves it as it is, N has another made, Space halts, and the arrow keys go back
and forth.

**Change the direction** below a line says how it is spoken: "whispered, bending down". It holds for this line alone.

While voices are made, pictures wait: ComfyUI would otherwise load the models by turns. Only what the game uses is sent with the sync. All other recordings stay on the computer that made them, in
`sound/takes/voices`. ComfyUI keeps a copy of each in its own folder `output\gravitas-voices`, which you can delete at any
time.

In the game, **Sound levels** (the S key, the button in the corner, or the menu) has a level and a switch for the voices.

## Frames the painter adds

The model sometimes paints a frame or an empty margin around a picture. When a picture arrives, the program looks for
such a frame and cuts it off before it makes the picture for the game; the painted original stays as it is. A tile then
says, for example, "frame cut: 6% left and right", and the large picture shows the cut part shaded. If more than 12% of
the width or the height was cut, the tile says "much was cut off: have a look". If the program cut something that
belongs to the picture, turn on **Keep the whole picture** below it: the picture for the game is then made again from
the whole original, and turning the switch off cuts the frame again.

When the program left a piece of a frame, or cut too much, press **Set the edges by hand** below the picture. The
painted original opens large with a box over it: what is inside the box is what the game gets, and beside it you see
the picture as the game shows it. Pull a side or a corner, or move the whole box; the box keeps the shape this kind of
picture has. **Use this part** makes the picture for the game again from the original, without painting. The tile then
says "edges set by hand", and the same part is used whenever the picture is made again. **Let the program find the frame
again** takes your edges back. The painted original has to be on this computer for this.

## Pictures without loss, and pictures from the first version

Every finished picture is saved without loss, as a PNG: what the game shows is exactly what was painted, cut and
brought to size. The pictures are also kept larger than in the first version: a card at 768 by 576, a figure at 768 by
1152, a place at 1536 by 640, gear and followers at 512 by 512.

That costs room. Measured on real paintings, a card takes about 0.7 MB, a figure about 1.5 MB, a place about 1.7 MB
and a gear or follower picture about 0.4 MB. All 384 pictures of the first batch together come to about 315 MB, where
the first version's smaller JPEG files came to about 36 MB. That is also what GitHub Desktop sends. The Painting box
says how much the finished pictures take at the moment.

The pictures of the first version stay valid: the program lists them and the game shows them as before. For those
whose painted original is still on this computer, the page shows a line at the top: "N finished pictures can be made
sharper from their originals", with how much room they take now and will take then, and the button **Make them
again**. It paints nothing. Each picture is cut as before, from its original, and saved again without loss at the
larger size; this takes about a second for each. An open picture has the same as **Make it again**.

- A picture whose original is not on this computer, because it was painted on another one, is left as it is. The page
  says so.
- A picture that was painted in a shape its class no longer has, for example a square card now that cards are four
  wide to three high, keeps its shape. It is marked "painted in the old shape", and the game cuts it to fit. If its
  prompt is still the same, it needs no new painting: it is listed under **Painted in the old shape**, and **Paint
  these again** leaves it alone. **Paint the old shapes again** paints those anew in the new shape, if you want that.
  It asks the same question as **Paint these again**, and by default the old pictures stay in the game. The new picture
  will not look like the old one.
- If you mean to paint a picture again anyway, do that instead of making it again: a newly painted picture is saved
  without loss from the start.

## See the pictures in the game

**Play the game with these pictures** at the top opens the game from this computer, beside the pictures. The game shows
a finished picture where there is one and its placeholder everywhere else.

## Send the pictures to GitHub

1. Open **GitHub Desktop**. It lists the new and the changed files in `art\final` and, when you have set pictures aside
   or given them away, in `art\spare`. Leave them all ticked: a picture that moved is in both.
2. Write a short summary, press the blue **Commit to ...** button (it names the branch you are on; stay on the
   branch you started the program from), then **Push origin**.

From then on the pictures are part of the game. The same steps are on the page under **How the pictures reach the
game**.

## Where the files are

| Folder or file | What it holds | Sent to GitHub |
| --- | --- | --- |
| `art\final` | The finished pictures the game uses, for example `art\final\card\strike.png`. A further picture of a thing has a number: `art\final\enemy\footpad.2.png` | yes |
| `art\final\manifest.js` | The list of finished pictures, which the game reads | yes |
| `art\final\records.json` | For each finished picture: seed, prompt, kind of picture, style strength, model, LoRA and the day it was painted | yes |
| `art\spare` | The spare pictures, for example `art\spare\card\card\strike__4142638860.png`: painted for Strike, with its seed | yes |
| `art\spare\spares.json` | The list of the spare pictures: what each was painted with, your notes and wishes, and your assistant's suggestions | yes |
| `art\originals` | The painted originals at full size, the pictures to choose from, and the list of the last moves | no |
| `art\originals\removed` | Every picture that was deleted or replaced: its original, and the picture the game had (`...final.png`) | no |
| `art\studio\data\prompts-edited.json` | The prompts you changed on the page | yes |
| `art\studio\data\settings.json` | The style strength you chose | yes |
| `sound\picked`, `sound\music` | The recordings and the pieces of music, and for each folder `manifest.js`, the list the game reads | yes |
| `sound\picks.json`, `sound\settings.json`, `sound\marks.json` | Who made each recording, what you switched off or made louder, and what you marked | yes |
| `sound\takes\removed` | The recordings and pieces you removed | no |
| `sound\voices` | The recorded lines the game plays, and `manifest.js`, the list of them | yes |
| `design\voices\chosen` | The default voice of each speaker, from which the lines are made | yes |
| `design\voices\changes.json` | The descriptions and directions you changed on the page | yes |
| `sound\takes\voices` | All clips and recordings as they were made, those the game does not use as well | no |
| `%LOCALAPPDATA%\GravitasArtStudio` | The program's own notes: the waiting line, the address of ComfyUI, a log | no |

The program's own notes can be deleted at any time. The program then reads everything again from the folders above.

## When something does not work

**"ComfyUI is busy painting and answers slowly. That is normal."** Nothing is wrong. While ComfyUI paints, it takes
longer to answer. The program waits, and the pictures go on.

**"ComfyUI does not answer."** or **"ComfyUI has not answered since 14:05."** Start ComfyUI and wait until its window
is ready. The page finds it by itself within a few seconds, and the pictures that wait are painted then. If ComfyUI
runs at an address of its own, press **ComfyUI is at another address** and type the address the browser shows when
ComfyUI is open.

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

**"The list of spare pictures ... does not read as JSON."** The file `art\spare\spares.json` was changed by hand or by
a sync in a way the program cannot read. Nothing is lost: the pictures are there, and the program writes nothing over the
file. Ask your assistant to repair it. Until then no spare picture can be moved.

**A tile says "no prompt yet".** No prompt has been written for that picture. Write one on the page, or wait for it to
arrive with the next sync.

If something else goes wrong, the file `%LOCALAPPDATA%\GravitasArtStudio\log.txt` says what the program did. Send that
file along when you ask about it.
