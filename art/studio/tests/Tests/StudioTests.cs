using System.Text.Json.Nodes;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.PixelFormats;

namespace Gravitas.ArtStudio.Tests;

/// <summary>The waiting line and the painting, against the stand-in for ComfyUI inside the test.</summary>
public class StudioTests
{
    /// <summary>One run of the program without its web server: a repository of its own, the stand-in, and the Studio.</summary>
    internal sealed class Run : IAsyncDisposable
    {
        public TestRepo Repo { get; } = new();
        public FakeComfy Comfy { get; } = new();
        public OwnFolder Own { get; private set; }
        public Studio Studio { get; private set; }
        private readonly Tuning tuning;

        /// <param name="tuning">How patient the program is with ComfyUI; the address and the short rounds of the tests are set in any case.</param>
        public Run(double? stallSeconds = null, bool start = true, Tuning? tuning = null)
        {
            this.tuning = (tuning ?? new Tuning()) with { Comfy = FakeComfy.Address, PaceMs = 20, StallSeconds = stallSeconds ?? tuning?.StallSeconds };
            Own = Repo.NewOwnFolder();
            Studio = Make();
            if (start) Studio.Start();
        }

        private Studio Make() => new(Repo.Root, Own, tuning, "test", Comfy.Client());

        /// <summary>Closes the program and starts it again; with <paramref name="emptyOwnFolder"/>, as on a computer that never ran it.</summary>
        public async Task Restart(bool emptyOwnFolder)
        {
            await Studio.DisposeAsync();
            if (emptyOwnFolder) Own = Repo.NewOwnFolder(); else Own = new OwnFolder(Own.Folder);
            Studio = Make();
            Studio.Start();
        }

        public JsonObject State() => JsonNode.Parse(Studio.StateJson())!.AsObject();
        public JsonObject Row(string id) => State()["assets"]![id]!.AsObject();
        public string StateOf(string id) => (string)Row(id)["s"]!;
        public JsonObject Line() => State()["line"]!.AsObject();
        public JsonObject Detail(string id) => JsonNode.Parse(Studio.AssetJson(id)!)!.AsObject();
        public string[] Finished() => State()["assets"]!.AsObject().Where(p => (string)p.Value!["s"]! == "finished").Select(p => p.Key).ToArray();

        public async Task Until(Func<bool> met, string what, double seconds = 15)
        {
            DateTime end = DateTime.UtcNow.AddSeconds(seconds);
            while (!met())
            {
                if (DateTime.UtcNow > end) throw new TimeoutException($"Waited {seconds} seconds for: {what}. The state: {Studio.StateJson()}");
                await Task.Delay(15);
            }
        }

        public Task UntilReady() => Until(() => (string)State()["comfy"]!["state"]! == "ready", "ComfyUI to be ready");
        public Task UntilIdle() => Until(() => (int)Line()["waiting"]! == 0 && Line()["handed"]!.AsArray().Count == 0, "the waiting line to be empty");

        public async ValueTask DisposeAsync()
        {
            await Studio.DisposeAsync();
            Repo.Dispose();
        }
    }

    private static readonly string[] AllWithPrompt = ["card/guard", "card/strike", "card/tr_oathbound", "hero/sworn", "place/market-town"];

    [Fact]
    public async Task Paints_everything_that_is_missing_with_at_most_two_jobs_inside_ComfyUI()
    {
        await using var run = new Run();
        await run.UntilReady();

        Said said = run.Studio.PaintMissing(null);
        Assert.True(said.Ok);
        Assert.Equal("5 pictures were added to the waiting line. 1 missing picture has no prompt yet and was left out.", said.Message);
        await run.UntilIdle();

        Assert.Equal(AllWithPrompt, run.Finished().Order());
        Assert.Equal("noprompt", run.StateOf("card/unwritten"));
        Assert.InRange(run.Comfy.MostAtOnce, 1, 2);
        Assert.Equal(5, run.Comfy.Received.Count);

        // What was sent for the knight: the prompt as it is built, the first seed of the id, the paint size of its class, its file name.
        PictureClass figure = run.Repo.ClassOf("hero/sworn");
        long seed = Seeds.First("hero/sworn");
        JsonObject graph = run.Comfy.Snapshot().Single(j => j.Prefix == $"Gravitas/studio/hero/sworn__{seed}").Graph!;
        string prompt = PromptText.Build(run.Repo.Style, figure, run.Repo.Data.Prompt("hero/sworn")!);
        Assert.Equal(prompt, (string)graph["4"]!["inputs"]!["text"]!);
        Assert.Equal(seed, (long)graph["8"]!["inputs"]!["seed"]!);
        Assert.Equal((figure.PaintW, figure.PaintH), ((int)graph["7"]!["inputs"]!["width"]!, (int)graph["7"]!["inputs"]!["height"]!));
        Assert.Equal(TestRepo.LoraFile, (string)graph["lora-1"]!["inputs"]!["lora_name"]!);

        // The record says what it was painted with, so it can be painted again.
        JsonObject record = JsonNode.Parse(File.ReadAllText(run.Repo.Layout.Records))!["pictures"]!["hero/sworn"]!.AsObject();
        Assert.Equal(seed, (long)record["seed"]!);
        Assert.Equal(prompt, (string)record["prompt"]!);
        Assert.Equal("a tired knight", (string)record["subject"]!);
        Assert.Equal("flux1-dev", (string)record["model"]!);
        Assert.Equal(TestRepo.LoraFile, (string)record["lora"]!);
        Assert.Equal("flux1-dev-fp8.safetensors", (string)record["files"]!["unet_name"]!);
        Assert.Equal(28, (int)record["settings"]!["steps"]!);
        Assert.Equal($"[{figure.PaintW},{figure.PaintH}]", record["paint"]!.ToJsonString());
        Assert.Equal($"[{figure.KeepW},{figure.KeepH}]", record["keep"]!.ToJsonString());
        Assert.Matches(@"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$", (string)record["painted"]!);

        // Pressing the button again adds nothing: nothing is missing that could be painted.
        Assert.StartsWith("Nothing was added", run.Studio.PaintMissing(null).Message);
    }

    /// <summary>The things ComfyUI was asked to paint, in the order it was asked.</summary>
    private static string[] Asked(Run run) => run.Comfy.Snapshot().Where(j => !j.Foreign)
        .Select(j => j.Prefix["Gravitas/studio/".Length..j.Prefix.LastIndexOf("__", StringComparison.Ordinal)]).ToArray();

    [Fact]
    public async Task Paints_the_missing_ones_in_random_order_when_asked_to()
    {
        // The order without the button, to compare with.
        string[] plain;
        await using (var first = new Run())
        {
            await first.UntilReady();
            first.Studio.PaintMissing(null);
            await first.UntilIdle();
            plain = Asked(first);
            Assert.Equal(AllWithPrompt, plain.Order());
        }

        await using var run = new Run();
        await run.UntilReady();
        run.Studio.Chance = _ => 0;                                       // a fixed "chance": the first of the line goes to its end
        Said said = run.Studio.PaintMissing(null, mixed: true);
        Assert.True(said.Ok);
        Assert.Equal("5 pictures were added to the waiting line. The 5 pictures that wait are now in random order. 1 missing picture has no prompt yet and was left out.", said.Message);
        await run.UntilIdle();

        Assert.Equal(AllWithPrompt, run.Finished().Order());              // the same pictures are painted,
        Assert.Equal([.. plain[1..], plain[0]], Asked(run));              // in another order
        Assert.Equal(5, run.Comfy.Received.Count);
    }

    [Fact]
    public async Task Random_order_mixes_what_waits_already_and_leaves_what_ComfyUI_has()
    {
        string[] plain;
        await using (var first = new Run())
        {
            await first.UntilReady();
            first.Studio.PaintMissing(null);
            await first.UntilIdle();
            plain = Asked(first);
        }

        await using var run = new Run();
        await run.UntilReady();
        run.Comfy.Hold = true;
        run.Studio.PaintMissing(null);
        await run.Until(() => run.Comfy.Snapshot().Count(j => !j.Foreign && j.State is "running" or "pending") == 2, "two jobs inside ComfyUI");
        Assert.Equal(3, (int)run.Line()["waiting"]!);

        // Everything missing is in the line already, so nothing is added: the three that only wait are mixed.
        run.Studio.Chance = _ => 0;
        Said said = run.Studio.PaintMissing(null, mixed: true);
        Assert.Equal("Nothing was added to the waiting line. The 3 pictures that wait are now in random order. 1 missing picture has no prompt yet and was left out.", said.Message);
        Assert.Equal(3, (int)run.Line()["waiting"]!);

        run.Comfy.Hold = false;
        await run.UntilIdle();
        Assert.Equal(AllWithPrompt, run.Finished().Order());
        Assert.Equal([plain[0], plain[1], plain[3], plain[4], plain[2]], Asked(run));
        Assert.Equal(5, run.Comfy.Received.Count);                        // no picture was asked for twice
    }

    [Fact]
    public async Task Stop_empties_the_line_and_withdraws_only_its_own_waiting_jobs()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Comfy.Hold = true;
        run.Studio.PaintMissing(null);
        await run.Until(() => run.Comfy.Snapshot().Count(j => !j.Foreign && j.State is "running" or "pending") == 2 && run.Line()["handed"]!.AsArray().Any(h => (bool)h!["running"]!), "two jobs inside ComfyUI, one of them being painted");
        FakeComfy.Job foreign = run.Comfy.AddForeign();
        FakeComfy.Job painting = run.Comfy.Snapshot().Single(j => j.State == "running"), waiting = run.Comfy.Snapshot().Single(j => j.State == "pending" && !j.Foreign);
        Assert.Equal(3, (int)run.Line()["waiting"]!);

        Said said = run.Studio.Stop();
        Assert.Equal("Painting was stopped. 4 pictures were taken out of the waiting line.", said.Message);
        await run.Until(() => run.Comfy.AskedToWithdraw.Count > 0, "the waiting job to be withdrawn");

        Assert.Equal([waiting.Id], run.Comfy.AskedToWithdraw);          // its own waiting job, and nothing else
        Assert.Equal("pending", foreign.State);                          // someone else's job stays where it is
        Assert.Equal("running", painting.State);                         // the picture being painted is not broken off
        Assert.Empty(run.Comfy.OtherChanges);                            // no clearing of the queue, no interrupt
        Assert.Equal(0, (int)run.Line()["waiting"]!);

        // ComfyUI finishes the picture it had begun, and it is kept.
        run.Comfy.Hold = false;
        await run.Until(() => run.Finished().Length == 1, "the picture that was being painted to arrive");
        await run.UntilIdle();
        Assert.Single(run.Finished());
        Assert.Equal(2, run.Comfy.Received.Count);                       // nothing more was handed over after the stop
    }

    [Fact]
    public async Task A_job_ComfyUI_refuses_is_told_on_the_picture_and_the_next_one_is_painted()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Comfy.RefuseFor = "card/strike";

        run.Studio.PaintMissing("cards-common");
        await run.UntilIdle();

        Assert.Equal(["card/guard", "card/tr_oathbound"], run.Finished().Order());
        Assert.Equal("missing", run.StateOf("card/strike"));
        string why = (string)run.Row("card/strike")["e"]!;
        Assert.StartsWith("ComfyUI refused the job: ", why);
        Assert.Contains("UNETLoader", why);
        JsonArray failures = run.Line()["failures"]!.AsArray();
        Assert.Equal(("card/strike", "Strike"), ((string)failures.Single()!["id"]!, (string)failures.Single()!["name"]!));
        Assert.Null(run.Line()["notice"]);

        // When the cause is gone, painting it again clears the note.
        run.Comfy.RefuseFor = null;
        Assert.True(run.Studio.Paint("card/strike").Ok);
        await run.Until(() => run.StateOf("card/strike") == "finished", "the picture to be painted after all");
        Assert.Null(run.Row("card/strike")["e"]);
    }

    [Fact]
    public async Task An_error_while_painting_is_told_in_plain_words_and_the_next_one_is_painted()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Comfy.FailFor = "card/guard";

        run.Studio.PaintMissing("cards-common");
        await run.UntilIdle();

        Assert.Equal(["card/strike", "card/tr_oathbound"], run.Finished().Order());
        Assert.Equal("ComfyUI could not paint the picture: its box 'KSampler' failed with: CUDA out of memory (test)", (string)run.Row("card/guard")["e"]!);
        Assert.False(File.Exists(run.Repo.Layout.FinalFile("card/guard")));
    }

    [Fact]
    public async Task Three_failures_in_a_row_stop_the_painting()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Comfy.RefuseFor = "Gravitas/";

        run.Studio.PaintMissing(null);
        await run.UntilIdle();

        Assert.Equal(3, run.Line()["failures"]!.AsArray().Count);
        Assert.Contains("3 pictures in a row could not be painted", (string)run.Line()["notice"]!);
        Assert.Equal(3, run.Comfy.Received.Count);                       // the rest of the line was not wasted on it
        Assert.Empty(run.Finished());

        run.Studio.ClearFailures();
        Assert.Empty(run.Line()["failures"]!.AsArray());
        Assert.Null(run.Line()["notice"]);
    }

    [Fact]
    public async Task A_picture_that_takes_far_too_long_is_said_so_and_painting_goes_on_when_it_ends()
    {
        await using var run = new Run(stallSeconds: 0.3);
        await run.UntilReady();
        run.Comfy.Hold = true;

        run.Studio.PaintMissing("cards-common");
        await run.Until(() => run.Row("card/strike")["e"] != null, "the picture to be marked as taking too long");

        Assert.Contains("far longer than usual", (string)run.Row("card/strike")["e"]!);
        Assert.Contains("\"Stop painting\" ends the wait", (string)run.Row("card/strike")["e"]!);
        Assert.True((bool)run.Line()["handed"]!.AsArray().Single(h => (string)h!["id"]! == "card/strike")!["slow"]!);
        Assert.Empty(run.Comfy.AskedToWithdraw);                         // the program does not break ComfyUI off by itself
        Assert.Empty(run.Comfy.OtherChanges);

        run.Comfy.Hold = false;
        await run.UntilIdle();
        Assert.Equal(["card/guard", "card/strike", "card/tr_oathbound"], run.Finished().Order());
        Assert.Null(run.Row("card/strike")["e"]);
    }

    [Fact]
    public async Task A_job_ComfyUI_drops_is_handed_over_once_more_and_then_given_up()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Comfy.DropNext = 1;
        run.Studio.Paint("card/strike");
        await run.Until(() => run.StateOf("card/strike") == "finished", "the dropped picture to be painted at the second try");
        Assert.Equal(2, run.Comfy.Received.Count);
        Assert.Equal(Seeds.First("card/strike"), (long)run.Detail("card/strike")["final"]!["seed"]!);

        run.Comfy.DropNext = 2;
        run.Studio.Paint("card/guard");
        await run.UntilIdle();
        Assert.Equal("missing", run.StateOf("card/guard"));
        Assert.StartsWith("ComfyUI dropped the job twice", (string)run.Row("card/guard")["e"]!);
    }

    [Fact]
    public async Task Delete_and_paint_again_takes_a_new_seed_and_the_same_place()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.Paint("card/strike");
        await run.Until(() => run.StateOf("card/strike") == "finished", "the first picture");
        long first = Seeds.First("card/strike"), t = (long)run.Row("card/strike")["t"]!;
        byte[] original = File.ReadAllBytes(run.Repo.Layout.OriginalFile("card/strike")), jpg = File.ReadAllBytes(run.Repo.Layout.FinalFile("card/strike"));

        run.Comfy.Hold = true;
        Said said = run.Studio.Repaint("card/strike");
        Assert.True(said.Ok);
        Assert.NotEqual("finished", run.StateOf("card/strike"));         // at once: the game falls back to its placeholder
        Assert.Equal(original, File.ReadAllBytes(Path.Combine(run.Repo.Layout.Removed, "card", $"strike__{first}.png")));
        Assert.Equal(jpg, File.ReadAllBytes(Path.Combine(run.Repo.Layout.Removed, "card", $"strike__{first}.final.png")));
        run.Comfy.Hold = false;
        await run.Until(() => run.StateOf("card/strike") == "finished", "the new picture");

        Assert.Equal(first + 1, (long)run.Detail("card/strike")["final"]!["seed"]!);
        Assert.NotEqual(t, (long)run.Row("card/strike")["t"]!);
        Assert.True(File.Exists(run.Repo.Layout.FinalFile("card/strike")));
        Assert.Equal(1, (int)run.Detail("card/strike")["removed"]!);

        // Once more: the seed after that, never one that was used.
        run.Studio.Repaint("card/strike");
        await run.Until(() => run.StateOf("card/strike") == "finished" && (long)run.Detail("card/strike")["final"]!["seed"]! == first + 2, "the third picture with the third seed");
    }

    [Fact]
    public async Task Two_more_to_choose_from_stay_beside_the_picture_until_one_is_used()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.Paint("card/strike");
        await run.Until(() => run.StateOf("card/strike") == "finished", "the first picture");
        long first = Seeds.First("card/strike"), t = (long)run.Row("card/strike")["t"]!;

        Assert.True(run.Studio.More("card/strike", 2).Ok);
        await run.Until(() => run.Row("card/strike")["c"] is { } c && (int)c == 2, "two candidates");
        await run.UntilIdle();

        Assert.Equal(t, (long)run.Row("card/strike")["t"]!);             // the picture of the game did not change
        Assert.Equal([first + 1, first + 2], run.Detail("card/strike")["candidates"]!.AsArray().Select(c => (long)c!["seed"]!));

        Assert.True(run.Studio.Use("card/strike", first + 2).Ok);
        Assert.Equal(first + 2, (long)run.Detail("card/strike")["final"]!["seed"]!);
        Assert.NotEqual(t, (long)run.Row("card/strike")["t"]!);
        Assert.Equal([first, first + 1], run.Detail("card/strike")["candidates"]!.AsArray().Select(c => (long)c!["seed"]!));

        Assert.True(run.Studio.RemoveCandidate("card/strike", first + 1).Ok);
        Assert.True(File.Exists(Path.Combine(run.Repo.Layout.Removed, "card", $"strike__{first + 1}.png")));
        Assert.False(run.Studio.Use("card/strike", first + 1).Ok);       // it is no longer there to choose

        // "Delete": back to missing, the candidate stays to choose from.
        Assert.True(run.Studio.Delete("card/strike").Ok);
        Assert.Equal("missing", run.StateOf("card/strike"));
        Assert.Equal(1, (int)run.Row("card/strike")["c"]!);
        Assert.False(File.Exists(run.Repo.Layout.FinalFile("card/strike")));
    }

    [Fact]
    public async Task A_picture_without_a_prompt_cannot_be_painted_and_says_so()
    {
        await using var run = new Run();
        await run.UntilReady();
        Said said = run.Studio.Paint("card/unwritten");
        Assert.False(said.Ok);
        Assert.Equal("No prompt has been written for this picture yet.", said.Message);
        Assert.Equal("No prompt has been written for this picture yet.", (string)run.Detail("card/unwritten")["problem"]!);
        Assert.False(run.Studio.More("card/unwritten", 2).Ok);
        Assert.Empty(run.Comfy.Received);
        Assert.False(run.Studio.Paint("card/nobody").Ok);
    }

    [Fact]
    public async Task Save_and_paint_again_keeps_the_change_and_paints_with_it()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.Paint("card/strike");
        await run.Until(() => run.StateOf("card/strike") == "finished", "the first picture");
        long first = Seeds.First("card/strike");

        Said said = run.Studio.SavePrompt("card/strike", "a sword that falls like a hammer", "over churned mud", "Sudden.", paintAgain: true);
        Assert.True(said.Ok);
        await run.Until(() => run.StateOf("card/strike") == "finished" && (long)run.Detail("card/strike")["final"]!["seed"]! == first + 1, "the picture painted again");

        string sent = (string)run.Comfy.Received[^1]["prompt"]!["4"]!["inputs"]!["text"]!;
        Assert.Contains("a sword that falls like a hammer", sent);
        Assert.Equal(sent, (string)run.Detail("card/strike")["full"]!);
        Assert.Equal("edited", (string)run.Detail("card/strike")["prompt"]!["from"]!);
        Assert.Equal("a sword that cuts", (string)run.Detail("card/strike")["written"]!["subject"]!);
        Assert.Contains("a sword that falls like a hammer", File.ReadAllText(run.Repo.Layout.EditedPrompts));
        Assert.True(File.Exists(Path.Combine(run.Repo.Layout.Removed, "card", $"strike__{first}.png")));

        // Only "Save": the picture stays, and the page says that the prompt has changed since.
        Assert.True(run.Studio.SavePrompt("card/strike", "a sword that rests", "over churned mud", "Sudden.", paintAgain: false).Ok);
        Assert.Equal("finished", run.StateOf("card/strike"));
        Assert.True((bool)run.Detail("card/strike")["final"]!["promptChanged"]!);
        Assert.Contains("a sword that rests", run.Studio.PreviewJson("card/strike", "a sword that rests", "over churned mud", "Sudden."));
    }

    [Fact]
    public async Task A_frame_is_cut_and_the_tile_says_so_and_the_switch_keeps_the_whole_picture()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Comfy.Paint = job =>
        {
            // A dark picture with a pale margin left and right: 8% of the width each, which is much.
            Image<Rgb24> image = Draw.Grain(job.W, job.H, 3, low: 20, high: 90);
            int margin = job.W * 8 / 100;
            Draw.Fill(image, 0, 0, margin, job.H, new Rgb24(236, 230, 216));
            Draw.Fill(image, job.W - margin, 0, job.W, job.H, new Rgb24(236, 230, 216));
            return Draw.Png(image);
        };
        run.Studio.Paint("card/strike");
        await run.Until(() => run.StateOf("card/strike") == "finished", "the picture");

        Assert.Equal("frame cut: 9% left and right", (string)run.Row("card/strike")["cut"]!);
        Assert.Equal(1, (int)run.Row("card/strike")["look"]!);          // more than 12% of the width is gone: worth a look
        Assert.Null(run.Row("card/strike")["whole"]);
        long t = (long)run.Row("card/strike")["t"]!;

        Assert.True(run.Studio.KeepWhole("card/strike", true).Ok);
        Assert.Null(run.Row("card/strike")["cut"]);
        Assert.Equal(1, (int)run.Row("card/strike")["whole"]!);
        Assert.NotEqual(t, (long)run.Row("card/strike")["t"]!);
        Assert.True((bool)JsonNode.Parse(File.ReadAllText(run.Repo.Layout.Records))!["pictures"]!["card/strike"]!["whole"]!);

        Assert.True(run.Studio.KeepWhole("card/strike", false).Ok);
        Assert.Equal("frame cut: 9% left and right", (string)run.Row("card/strike")["cut"]!);
        Assert.Equal(t, (long)run.Row("card/strike")["t"]!);
    }

    [Fact]
    public async Task A_restart_on_a_computer_that_never_ran_the_program_shows_the_same()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.PaintMissing("cards-common");
        await run.UntilIdle();
        run.Studio.More("card/guard", 1);
        await run.Until(() => run.Row("card/guard")["c"] != null, "a candidate");
        run.Studio.Delete("card/tr_oathbound");
        JsonObject Rows() { var rows = run.State()["assets"]!.AsObject(); foreach (var row in rows) row.Value!.AsObject().Remove("n"); return rows; }
        string before = Rows().ToJsonString(), manifest = File.ReadAllText(run.Repo.Layout.Manifest);

        await run.Restart(emptyOwnFolder: true);

        Assert.Equal(before, Rows().ToJsonString());
        Assert.Equal(manifest, File.ReadAllText(run.Repo.Layout.Manifest));
        Assert.Equal(0, (int)run.Line()["waiting"]!);
        // What the program does not know on that computer is only what the designer has looked at: every picture counts as new.
        Assert.Equal(1, (int)run.Row("card/strike")["n"]!);
        // The next seed is still one that was never used.
        await run.UntilReady();
        run.Studio.Paint("card/tr_oathbound");
        await run.Until(() => run.StateOf("card/tr_oathbound") == "finished", "the deleted picture painted again");
        Assert.Equal(Seeds.First("card/tr_oathbound") + 1, (long)run.Detail("card/tr_oathbound")["final"]!["seed"]!);
    }

    [Fact]
    public async Task Closing_the_program_loses_only_the_waiting_line()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Comfy.Hold = true;
        run.Studio.PaintMissing(null);
        await run.Until(() => run.Line()["handed"]!.AsArray().Count == 2, "two jobs handed to ComfyUI");
        string[] handed = run.Line()["handed"]!.AsArray().Select(h => (string)h!["id"]!).ToArray();

        await run.Restart(emptyOwnFolder: false);
        Assert.Equal(0, (int)run.Line()["waiting"]!);                    // the line itself is gone
        run.Comfy.Hold = false;

        // What ComfyUI already held is still taken in when it is done.
        await run.Until(() => run.Finished().Length == 2, "the two pictures ComfyUI held to arrive after the restart");
        Assert.Equal(handed.Order(), run.Finished().Order());
        await run.UntilIdle();
        Assert.Equal(2, run.Comfy.Received.Count);

        // "Paint everything that is missing" makes the line again.
        Assert.StartsWith("3 pictures were added", run.Studio.PaintMissing(null).Message);
        await run.UntilIdle();
        Assert.Equal(AllWithPrompt, run.Finished().Order());
    }

    [Fact]
    public async Task While_ComfyUI_does_not_answer_the_pictures_wait_and_are_painted_when_it_does()
    {
        await using var run = new Run(start: false);
        run.Comfy.Down = true;
        run.Studio.Start();
        await run.Until(() => (string)run.State()["comfy"]!["state"]! == "away", "the page to say that ComfyUI does not answer");
        Assert.Equal([FakeComfy.Address], run.State()["comfy"]!["tried"]!.AsArray().Select(a => (string)a!));

        Assert.True(run.Studio.PaintMissing("cards-common").Ok);
        Assert.Equal(3, (int)run.Line()["waiting"]!);
        await Task.Delay(150);
        Assert.Empty(run.Comfy.Received);

        run.Comfy.Down = false;
        await run.UntilIdle();
        Assert.Equal(3, run.Finished().Length);
    }

    [Fact]
    public async Task A_missing_LoRA_or_model_is_said_in_plain_words_and_nothing_is_sent()
    {
        await using var run = new Run(start: false);
        run.Comfy.Loras.Clear();
        run.Comfy.HasModel = false;
        run.Studio.Start();
        await run.Until(() => (string)run.State()["comfy"]!["state"]! == "notready", "the page to say what is not there");

        string[] problems = run.State()["comfy"]!["problems"]!.AsArray().Select(p => (string)p!).ToArray();
        Assert.Contains(problems, p => p.Contains(TestRepo.LoraFile) && p.Contains("loras"));
        Assert.Contains(problems, p => p.Contains("FLUX.1 dev"));
        run.Studio.PaintMissing("cards-common");
        await Task.Delay(150);
        Assert.Empty(run.Comfy.Received);
        Assert.Equal(3, (int)run.Line()["waiting"]!);

        // The files are put in place, and "Check again" is pressed: the line goes on.
        run.Comfy.Loras.Add(TestRepo.LoraFile.ToUpperInvariant());      // Windows does not mind the capitals of a file name
        run.Comfy.HasModel = true;
        run.Studio.CheckAgain();
        await run.UntilIdle();
        Assert.Equal(3, run.Finished().Length);
        Assert.Equal(TestRepo.LoraFile.ToUpperInvariant(), (string)run.Comfy.Received[0]["prompt"]!["lora-1"]!["inputs"]!["lora_name"]!);
    }

    [Fact]
    public async Task What_the_designer_has_looked_at_is_remembered_on_this_computer()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.PaintMissing("cards-common");
        await run.UntilIdle();
        Assert.All(run.Finished(), id => Assert.Equal(1, (int)run.Row(id)["n"]!));

        run.Studio.Looked(["card/strike"], null);
        Assert.Null(run.Row("card/strike")["n"]);
        Assert.Equal(1, (int)run.Row("card/guard")["n"]!);

        await run.Restart(emptyOwnFolder: false);
        Assert.Null(run.Row("card/strike")["n"]);
        run.Studio.Looked(null, "cards-common");
        Assert.All(run.Finished(), id => Assert.Null(run.Row(id)["n"]));

        // A picture that is replaced is new again.
        await run.UntilReady();
        run.Studio.Repaint("card/strike");
        await run.Until(() => run.StateOf("card/strike") == "finished", "the replaced picture");
        Assert.Equal(1, (int)run.Row("card/strike")["n"]!);
    }

    [Fact]
    public async Task The_address_of_ComfyUI_must_look_like_one()
    {
        await using var run = new Run(start: false);
        Assert.False(run.Studio.NameComfy("somewhere").Ok);
        Assert.True(run.Studio.NameComfy("http://127.0.0.1:8000/").Ok);
        Assert.Equal("http://127.0.0.1:8000", new OwnFolder(run.Own.Folder).ComfyAddress);
        Assert.True(run.Studio.NameComfy("").Ok);
    }
}
