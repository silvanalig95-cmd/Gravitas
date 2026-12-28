using System.Text.Json.Nodes;
using Run = Gravitas.ArtStudio.Tests.StudioTests.Run;
using static Gravitas.ArtStudio.Tests.SeveralPicturesTests;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// The kind of picture of a prompt (its "shot"), the style strength as a setting, and pictures that were painted from
/// a prompt that has changed since. The tests' style gives the card class three kinds of picture: "close", "alone"
/// (whose frame sentence takes no setting) and "wide".
/// </summary>
public class ShotStrengthAndChangedTests
{
    private const string Sworn = "hero/sworn", Town = "place/market-town", Strike = "card/strike", Guard = "card/guard";
    private static readonly string Tail = $"{TestRepo.World} {TestRepo.Edge}";

    private static JsonObject GraphOf(Run run, string id, long seed) => run.Comfy.Snapshot().Single(j => j.Prefix == Layout.ComfyPrefix(id, seed)).Graph!;

    // ------------------------------------------------------------------ A. the kind of picture

    [Fact]
    public void The_frame_of_a_prompt_is_that_of_its_shot_when_the_class_has_it_and_the_class_frame_otherwise()
    {
        using var repo = new TestRepo();
        PictureClass card = repo.ClassOf(Strike), place = repo.ClassOf(Town);
        PromptEntry With(string? shot) => new("a sword that cuts", "over churned mud", "Sudden.", "a.json", shot);

        Assert.Equal(["close", "alone", "wide"], card.Shots.Select(s => s.Id));
        Assert.Equal(["Close detail", "A thing by itself", "A wide scene"], card.Shots.Select(s => s.Label));
        // no shot: the frame of the class, as before there were shots
        Assert.Equal($"{TestRepo.Trigger} A close view of a sword that cuts, over churned mud. It is large. Sudden. {Tail}", PromptText.Build(repo.Style, card, With(null)));
        Assert.Equal(PromptText.Build(repo.Style, card, With(null)), PromptText.Build(repo.Style, card, With("")));
        // a shot the class has: its frame; everything else stays as it is
        Assert.Equal($"{TestRepo.Trigger} A close detail: a sword that cuts, over churned mud. Nothing else is in view. Sudden. {Tail}", PromptText.Build(repo.Style, card, With("close")));
        Assert.Equal($"{TestRepo.Trigger} A wide scene of a sword that cuts, over churned mud, seen from far off. Sudden. {Tail}", PromptText.Build(repo.Style, card, With("wide")));
        Assert.Equal($"{TestRepo.Trigger} One thing by itself: a sword that cuts. Sudden. {Tail}", PromptText.Build(repo.Style, card, With("alone")));
        // a shot the class does not have: the frame of the class, and a line that says so
        Assert.Equal(PromptText.Build(repo.Style, card, With(null)), PromptText.Build(repo.Style, card, With("from-above")));
        Assert.Equal("This prompt names the kind of picture \"from-above\", which style.json does not have for this class. The usual frame sentence of the class is used.", PromptText.ShotNote(card, With("from-above")));
        Assert.Equal("This prompt names the kind of picture \"close\", and style.json has no kinds of picture for this class. The usual frame sentence of the class is used.", PromptText.ShotNote(place, With("close")));
        Assert.Null(PromptText.ShotNote(card, With("close")));
        Assert.Null(PromptText.ShotNote(card, With(null)));

        // the setting is needed where the chosen frame takes one, and only there
        var bare = new PromptEntry("a sword", null, "Sudden.", "a.json", "alone");
        Assert.Null(PromptText.Problem(card, bare));
        Assert.Contains("the setting is missing", PromptText.Problem(card, bare with { Shot = "close" }));
        Assert.Contains("the setting is missing", PromptText.Problem(card, bare with { Shot = null }));
        Assert.Contains("the setting is missing", PromptText.Problem(card, bare with { Shot = "from-above" }));
    }

    [Fact]
    public void A_prompt_file_may_name_the_shot_of_a_prompt()
    {
        using var repo = new TestRepo();
        File.WriteAllText(Path.Combine(repo.Layout.PromptsFolder, "b.json"), """
            { "card/guard": { "subject": "a shield held high", "setting": "in a barley field", "mood": "Stubborn.", "shot": "wide" } }
            """);
        repo.Data.Refresh();
        Assert.Equal("wide", repo.Data.Prompt(Guard)!.Shot);
        Assert.Null(repo.Data.Prompt(Strike)!.Shot);                      // a prompt without a shot keeps working
        Assert.StartsWith($"{TestRepo.Trigger} A wide scene of a shield held high, in a barley field, seen from far off.", PromptText.Build(repo.Style, repo.ClassOf(Guard), repo.Data.Prompt(Guard)!));
    }

    [Fact]
    public async Task What_else_a_prompt_carries_in_its_file_is_kept_when_the_designer_changes_it()
    {
        await using var run = new Run();
        await run.UntilReady();
        // As the card prompts are written: a note for the whole file first, then for each card its plan (shot, who,
        // light) and its three texts.
        File.WriteAllText(Path.Combine(run.Repo.Layout.PromptsFolder, "b.json"), """
            { "_thread": { "school": "The common cards", "things": "a wooden shield, painted rust-red" },
              "card/guard": { "shot": "wide", "who": "nobody", "light": "storm", "subject": "a shield held high", "setting": "in a barley field", "mood": "Stubborn." } }
            """);
        await run.Until(() => (string?)run.Detail(Guard)["prompt"]!["shot"] == "wide", "the prompt file to be read");
        Assert.Empty(run.State()["problems"]!.AsArray());                 // "_thread" is a note, not a prompt and not a fault
        Assert.Null(run.State()["assets"]!["_thread"]);
        string before = (string)run.Detail(Guard)["full"]!;
        Assert.DoesNotContain("storm", before);                           // the plan is no part of what is sent
        Assert.DoesNotContain("nobody", before);

        // The designer changes a text and the kind of picture: the plan goes into prompts-edited.json as it was.
        Assert.True(run.Studio.SavePrompt(Guard, "a shield held low", "in a barley field", "Stubborn.", paintAgain: false, shot: "close").Ok);
        JsonObject edited = JsonNode.Parse(Draw.Text(run.Repo.Layout.EditedPrompts))!.AsObject();
        Assert.Equal("{\"subject\":\"a shield held low\",\"setting\":\"in a barley field\",\"mood\":\"Stubborn.\",\"shot\":\"close\",\"who\":\"nobody\",\"light\":\"storm\"}", edited[Guard]!.ToJsonString());
        Assert.Null(edited["_thread"]);

        // Changed once more, and after a restart: still there.
        await run.Restart(emptyOwnFolder: true);
        Assert.True(run.Studio.SavePrompt(Guard, "a shield held lower", "in a barley field", "Stubborn.", paintAgain: false).Ok);
        edited = JsonNode.Parse(Draw.Text(run.Repo.Layout.EditedPrompts))!.AsObject();
        Assert.Equal(("a shield held lower", "close", "nobody", "storm"), ((string)edited[Guard]!["subject"]!, (string)edited[Guard]!["shot"]!, (string)edited[Guard]!["who"]!, (string)edited[Guard]!["light"]!));

        // Put back to what the file says: the entry leaves prompts-edited.json, and the file itself was never written to.
        Assert.True(run.Studio.SavePrompt(Guard, "a shield held high", "in a barley field", "Stubborn.", paintAgain: false, shot: "wide").Ok);
        Assert.Null(JsonNode.Parse(Draw.Text(run.Repo.Layout.EditedPrompts))![Guard]);
        Assert.Contains("\"who\": \"nobody\", \"light\": \"storm\"", Draw.Text(Path.Combine(run.Repo.Layout.PromptsFolder, "b.json")));
    }

    [Fact]
    public async Task The_kind_of_picture_is_chosen_on_the_page_saved_recorded_and_put_back()
    {
        await using var run = new Run();
        await run.UntilReady();
        PictureClass card = run.Repo.ClassOf(Strike);

        // the page: the kinds of picture the class has, by their labels; a class without them offers none
        JsonObject detail = run.Detail(Strike);
        Assert.Equal([("close", "Close detail", true), ("alone", "A thing by itself", false), ("wide", "A wide scene", true)],
            detail["shots"]!.AsArray().Select(s => ((string)s!["id"]!, (string)s["label"]!, (bool)s["setting"]!)));
        Assert.Equal("", (string)detail["prompt"]!["shot"]!);
        Assert.Null(run.Detail(Sworn)["shots"]);

        // the whole prompt follows the choice while the designer chooses
        JsonObject shown = JsonNode.Parse(run.Studio.PreviewJson(Strike, "a sword that cuts", "over churned mud", "Sudden.", "close"))!.AsObject();
        Assert.Equal($"{TestRepo.Trigger} A close detail: a sword that cuts, over churned mud. Nothing else is in view. Sudden. {Tail}", (string)shown["full"]!);
        Assert.Null(shown["shotNote"]);

        // saved: prompts-edited.json gains "shot", and the picture is painted with that frame
        Assert.True(run.Studio.SavePrompt(Strike, "a sword that cuts", "over churned mud", "Sudden.", paintAgain: true, shot: "close").Ok);
        JsonObject edited = JsonNode.Parse(Draw.Text(run.Repo.Layout.EditedPrompts))!.AsObject();
        Assert.Equal("{\"subject\":\"a sword that cuts\",\"setting\":\"over churned mud\",\"mood\":\"Sudden.\",\"shot\":\"close\"}", edited[Strike]!.ToJsonString());
        await run.Until(() => run.StateOf(Strike) == "finished", "the picture of the card");
        long first = Seeds.First(Strike);
        string sent = (string)GraphOf(run, Strike, first)["4"]!["inputs"]!["text"]!;
        Assert.Equal($"{TestRepo.Trigger} A close detail: a sword that cuts, over churned mud. Nothing else is in view. Sudden. {Tail}", sent);
        // recorded with the picture
        JsonObject record = Records(run.Repo)[Strike]!.AsObject();
        Assert.Equal(("close", sent), ((string)record["shot"]!, (string)record["prompt"]!));
        Assert.Equal("close", (string)run.Detail(Strike)["final"]!["shot"]!);
        Assert.Equal(("close", "edited"), ((string)run.Detail(Strike)["prompt"]!["shot"]!, (string)run.Detail(Strike)["prompt"]!["from"]!));
        Assert.Equal("", (string)run.Detail(Strike)["written"]!["shot"]!);                    // what the file says, for "Put back"

        // a kind of picture without a setting: the text of the setting is kept, and it is not sent
        Assert.True(run.Studio.SavePrompt(Strike, "a sword that cuts", "over churned mud", "Sudden.", paintAgain: false, shot: "alone").Ok);
        Assert.Equal("over churned mud", (string)run.Detail(Strike)["prompt"]!["setting"]!);
        Assert.Equal($"{TestRepo.Trigger} One thing by itself: a sword that cuts. Sudden. {Tail}", (string)run.Detail(Strike)["full"]!);
        Assert.True((bool)run.Detail(Strike)["needsSetting"]!);                                // the field stays on the page

        // put back: the texts and the kind of picture of the file again, and the entry leaves prompts-edited.json
        Assert.True(run.Studio.SavePrompt(Strike, "a sword that cuts", "over churned mud", "Sudden.", paintAgain: false, shot: "").Ok);
        Assert.Null(JsonNode.Parse(Draw.Text(run.Repo.Layout.EditedPrompts))![Strike]);
        Assert.Equal(("", "a.json"), ((string)run.Detail(Strike)["prompt"]!["shot"]!, (string)run.Detail(Strike)["prompt"]!["from"]!));

        // a save that does not name the kind of picture leaves it as it is (an older page, or a class without the choice)
        run.Studio.SavePrompt(Guard, "a shield held high", "in a barley field", "Stubborn.", paintAgain: false, shot: "wide");
        run.Studio.SavePrompt(Guard, "a shield held low", "in a barley field", "Stubborn.", paintAgain: false);
        Assert.Equal(("a shield held low", "wide"), ((string)run.Detail(Guard)["prompt"]!["subject"]!, (string)run.Detail(Guard)["prompt"]!["shot"]!));

        // a prompt without a shot is recorded without one
        run.Studio.Paint(Sworn);
        await run.Until(() => run.StateOf(Sworn) == "finished", "the figure");
        Assert.Null(Records(run.Repo)[Sworn]!["shot"]);
    }

    [Fact]
    public async Task A_shot_the_class_does_not_have_is_painted_with_the_class_frame_and_the_page_says_so()
    {
        await using var run = new Run();
        await run.UntilReady();
        File.WriteAllText(Path.Combine(run.Repo.Layout.PromptsFolder, "b.json"), """
            { "card/guard": { "subject": "a shield held high", "setting": "in a barley field", "mood": "Stubborn.", "shot": "from-above" } }
            """);
        await run.Until(() => (string?)run.Detail(Guard)["prompt"]!["shot"] == "from-above", "the prompt file to be read");

        JsonObject detail = run.Detail(Guard);
        Assert.Equal("This prompt names the kind of picture \"from-above\", which style.json does not have for this class. The usual frame sentence of the class is used.", (string)detail["shotNote"]!);
        Assert.Equal($"{TestRepo.Trigger} A close view of a shield held high, in a barley field. It is large. Stubborn. {Tail}", (string)detail["full"]!);
        Assert.Null(detail["problem"]);                                   // it can be painted all the same

        run.Studio.Paint(Guard);
        await run.Until(() => run.StateOf(Guard) == "finished", "the picture of the card");
        Assert.Equal((string)detail["full"]!, (string)GraphOf(run, Guard, Seeds.First(Guard))["4"]!["inputs"]!["text"]!);
        Assert.Equal("from-above", (string)Records(run.Repo)[Guard]!["shot"]!);               // the record says what the prompt named
        Assert.Null(run.Row(Guard)["x"]);                                 // and the picture was painted from the prompt as it is
    }

    // ------------------------------------------------------------------ B. the style strength

    [Fact]
    public async Task The_style_strength_is_a_setting_that_holds_for_every_picture_painted_from_then_on()
    {
        await using var run = new Run();
        await run.UntilReady();
        long first = Seeds.First(Strike);

        // as style.json says, until the designer chooses; the choices are those five
        JsonObject strength = run.State()["strength"]!.AsObject();
        Assert.Equal((1.0, 1.0, "[1,0.9,0.8,0.7,0.6]"), ((double)strength["now"]!, (double)strength["usual"]!, strength["choices"]!.ToJsonString()));
        Assert.False(File.Exists(run.Repo.Layout.SettingsFile));
        run.Studio.Paint(Strike);
        await run.Until(() => run.StateOf(Strike) == "finished", "the picture at strength 1");
        await run.UntilIdle();
        Assert.Equal("1", GraphOf(run, Strike, first)["lora-1"]!["inputs"]!["strength_model"]!.ToJsonString());   // style.json's own number, as it is written there
        Assert.Equal(1.0, (double)Records(run.Repo)[Strike]!["loraStrength"]!);

        // set to 0.8: kept beside the prompts, where the sync takes it along
        Said said = run.Studio.SetStrength(0.8);
        Assert.True(said.Ok);
        Assert.Equal("Style strength is now 0.8. It holds for every picture that is sent to ComfyUI from now on. The pictures there are already stay as they are.", said.Message);
        JsonObject settings = JsonNode.Parse(Draw.Text(run.Repo.Layout.SettingsFile))!.AsObject();
        Assert.Equal(["_note", "loraStrength"], settings.Select(p => p.Key));
        Assert.Equal(0.8, (double)settings["loraStrength"]!);
        Assert.Equal(0.8, (double)run.State()["strength"]!["now"]!);
        // the picture there is stays as it is, and is told apart
        Assert.Equal(1.0, (double)Records(run.Repo)[Strike]!["loraStrength"]!);
        Assert.Equal(1, (int)run.Row(Strike)["o"]!);                      // "painted at another strength than the current one"
        JsonObject picture = run.Detail(Strike)["final"]!.AsObject();
        Assert.Equal((1.0, true), ((double)picture["strength"]!, (bool)picture["otherStrength"]!));
        Assert.Null(run.Row(Strike)["x"]);                                // the strength is no part of the prompt

        // "Paint two more to choose from" uses the setting of the moment: candidates at 0.8 beside a picture made at 1.0
        Assert.True(run.Studio.More(Strike, 2).Ok);
        await run.Until(() => run.Row(Strike)["c"] is { } c && (int)c == 2, "two to choose from");
        await run.UntilIdle();
        foreach (long seed in new[] { first + 1, first + 2 })
            Assert.Equal("0.8", GraphOf(run, Strike, seed)["lora-1"]!["inputs"]!["strength_model"]!.ToJsonString());
        Assert.Equal([(first + 1, 0.8, false), (first + 2, 0.8, false)], run.Detail(Strike)["candidates"]!.AsArray().Select(c => ((long)c!["seed"]!, (double)c["strength"]!, (bool)c["otherStrength"]!)));

        // one of them is used: its strength goes with it into the record
        Assert.True(run.Studio.Use(Strike, first + 1).Ok);
        Assert.Equal(0.8, (double)Records(run.Repo)[Strike]!["loraStrength"]!);
        Assert.Null(run.Row(Strike)["o"]);
        Assert.Equal([(first, 1.0, true), (first + 2, 0.8, false)], run.Detail(Strike)["candidates"]!.AsArray().Select(c => ((long)c!["seed"]!, (double)c["strength"]!, (bool)c["otherStrength"]!)));

        // a restart, and another computer after the sync, read the setting from the file
        await run.Restart(emptyOwnFolder: true);
        Assert.Equal(0.8, (double)run.State()["strength"]!["now"]!);

        // back to the strength of style.json: its own number is sent again, so the workflow is the proven one to the letter
        await run.UntilReady();
        Assert.True(run.Studio.SetStrength(1.0).Ok);
        Assert.Equal(1, (int)JsonNode.Parse(Draw.Text(run.Repo.Layout.SettingsFile))!["loraStrength"]!);
        run.Studio.Paint(Guard);
        await run.Until(() => run.StateOf(Guard) == "finished", "a picture at strength 1 again");
        Assert.Equal("1", GraphOf(run, Guard, Seeds.First(Guard))["lora-1"]!["inputs"]!["strength_model"]!.ToJsonString());
        Assert.Equal(1, (int)run.Row(Strike)["o"]!);                      // now the picture made at 0.8 is the other one

        // other numbers are not offered and not taken
        Said no = run.Studio.SetStrength(0.5);
        Assert.Equal((false, "The style strength can be set to 1.0, 0.9, 0.8, 0.7 or 0.6."), (no.Ok, no.Message));
        Assert.Equal(1.0, (double)run.State()["strength"]!["now"]!);
    }

    // ------------------------------------------------------------------ C. painted from an older prompt

    [Fact]
    public async Task A_picture_whose_prompt_has_changed_since_says_so_and_a_group_paints_these_again()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.PaintMissing(null);
        await run.UntilIdle();
        long strike = Seeds.First(Strike), guard = Seeds.First(Guard);
        Assert.All(run.State()["assets"]!.AsObject(), p => Assert.Null(p.Value!["x"]));
        Assert.Equal("Nothing was added to the waiting line: no picture of this group was painted from an older prompt or in an older shape.", run.Studio.PaintChanged("cards-common").Message);
        byte[] guardPicture = File.ReadAllBytes(run.Repo.Layout.FinalFile(Guard)), strikePicture = File.ReadAllBytes(run.Repo.Layout.FinalFile(Strike));

        // The prompts of two cards arrive rewritten with the sync: one in its text, one in its kind of picture only.
        File.WriteAllText(Path.Combine(run.Repo.Layout.PromptsFolder, "b.json"), """
            { "card/strike": { "subject": "a gauntlet closing on a hilt", "setting": "over churned mud", "mood": "Sudden.", "shot": "close" },
              "card/guard": { "subject": "a shield held high", "setting": "in a barley field", "mood": "Stubborn.", "shot": "wide" } }
            """);
        await run.Until(() => run.Row(Strike)["x"] != null && run.Row(Guard)["x"] != null, "the two cards to count as painted from an older prompt");

        Assert.Equal((1, 1), ((int)run.Row(Strike)["x"]!, (int)run.Row(Strike)["pc"]!));
        Assert.Null(run.Row("card/tr_oathbound")["x"]);                   // its prompt is as it was
        Assert.Null(run.Row(Sworn)["x"]);
        Assert.True((bool)run.Detail(Guard)["final"]!["promptChanged"]!);
        Assert.False((bool)run.Detail("card/tr_oathbound")["final"]!["promptChanged"]!);
        Assert.Equal("finished", run.StateOf(Strike));                    // it is still the picture of the game until it is replaced

        // "Paint these again (2)": each old picture goes to the removed folder, as with "Delete and paint again"
        run.Comfy.Hold = true;
        Said said = run.Studio.PaintChanged("cards-common");
        Assert.True(said.Ok);
        Assert.Equal("2 pictures were moved to the removed folder. New ones from the prompts as they are now are in the waiting line.", said.Message);
        Assert.Equal(strikePicture, File.ReadAllBytes(Path.Combine(run.Repo.Layout.Removed, "card", $"strike__{strike}.final.png")));
        Assert.Equal(guardPicture, File.ReadAllBytes(Path.Combine(run.Repo.Layout.Removed, "card", $"guard__{guard}.final.png")));
        Assert.True(File.Exists(Path.Combine(run.Repo.Layout.Removed, "card", $"strike__{strike}.png")));
        Assert.Contains(run.StateOf(Strike), new[] { "waiting", "painting" });
        Assert.StartsWith("Nothing was added", run.Studio.PaintChanged("cards-common").Message);   // pressed twice, nothing is asked for twice
        run.Comfy.Hold = false;
        await run.UntilIdle();

        // painted from the prompts as they are now, with seeds not used before
        Assert.Equal($"{TestRepo.Trigger} A close detail: a gauntlet closing on a hilt, over churned mud. Nothing else is in view. Sudden. {Tail}", (string)Records(run.Repo)[Strike]!["prompt"]!);
        Assert.Equal((strike + 1, "close"), ((long)Records(run.Repo)[Strike]!["seed"]!, (string)Records(run.Repo)[Strike]!["shot"]!));
        Assert.Equal((guard + 1, "wide"), ((long)Records(run.Repo)[Guard]!["seed"]!, (string)Records(run.Repo)[Guard]!["shot"]!));
        Assert.Equal(7, run.Comfy.Received.Count);                        // five at first, and these two
        Assert.All(run.State()["assets"]!.AsObject(), p => Assert.Null(p.Value!["x"]));
        // A card that has no picture yet simply paints from the new prompt: nothing about it was ever "changed".
        Assert.Equal("oathbound, unchanged", "oathbound, " + (run.Row("card/tr_oathbound")["x"] == null ? "unchanged" : "changed"));
    }

    [Fact]
    public async Task For_a_thing_with_several_pictures_the_mark_is_on_each_picture()
    {
        await using Run run = await WithPictures(2);
        long first = Seeds.First(Sworn);

        // The prompt changes, and a third picture is painted from the new one.
        Assert.True(run.Studio.SavePrompt(Sworn, "a tired knight with a split shield", "on a grey road", "Worn and steady.", paintAgain: false).Ok);
        Assert.Equal((2, 2), ((int)run.Row(Sworn)["x"]!, (int)run.Row(Sworn)["pc"]!));
        Assert.True(run.Studio.Another(Sworn).Ok);
        await run.Until(() => Count(run, Sworn) == 3, "the third picture");
        await run.UntilIdle();

        Assert.Equal(2, (int)run.Row(Sworn)["x"]!);                       // two of its three pictures
        Assert.Equal([(1, true), (2, true), (3, false)], run.Detail(Sworn)["pictures"]!.AsArray().Select(p => ((int)p!["n"]!, (bool)p["promptChanged"]!)));
        byte[] third = File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, 3));

        // "Paint these again" replaces those two, each in its own place; the third is not touched
        Assert.Equal("2 pictures were moved to the removed folder. New ones from the prompts as they are now are in the waiting line.", run.Studio.PaintChanged("characters").Message);
        await run.Until(() => Count(run, Sworn) == 3 && run.Row(Sworn)["x"] == null, "the two pictures to be replaced");
        await run.UntilIdle();
        Assert.Equal([first + 3, first + 4, first + 2], SeedsOf(run, Sworn));
        Assert.Equal(third, File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, 3)));
        Assert.All(run.Detail(Sworn)["pictures"]!.AsArray(), p => Assert.False((bool)p!["promptChanged"]!));
    }

    [Fact]
    public async Task A_picture_whose_prompt_cannot_be_sent_is_not_counted_among_those_to_paint_again()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.Paint(Strike);
        await run.Until(() => run.StateOf(Strike) == "finished", "the picture of the card");
        await run.UntilIdle();

        // The prompt loses its mood: it cannot be sent as it is, so the picture stays, unmarked, until the prompt is whole.
        File.WriteAllText(Path.Combine(run.Repo.Layout.PromptsFolder, "b.json"), """
            { "card/strike": { "subject": "a sword that falls", "setting": "over churned mud", "mood": "" } }
            """);
        await run.Until(() => run.Detail(Strike)["problem"] != null, "the prompt to count as not complete");
        Assert.Null(run.Row(Strike)["x"]);
        Assert.StartsWith("Nothing was added", run.Studio.PaintChanged("cards-common").Message);
        Assert.Equal("finished", run.StateOf(Strike));
    }
}
