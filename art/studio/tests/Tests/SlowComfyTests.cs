using System.Diagnostics;
using System.Text.Json.Nodes;
using Run = Gravitas.ArtStudio.Tests.StudioTests.Run;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// Being slow is not being away. With a real model ComfyUI answers late while it paints, and the first picture after
/// it starts takes far longer than the rest. None of that may turn the ComfyUI box red, stop the line, count as a
/// failure, or have a picture sent twice. And the two boxes of the page never contradict each other.
/// </summary>
public class SlowComfyTests
{
    private const string Strike = "card/strike", Guard = "card/guard";

    /// <summary>
    /// The rule the page rests on: while ComfyUI does not count as ready and there, nothing says that a picture is
    /// being painted: not the painting box, not a job, not a tile.
    /// </summary>
    internal static void BoxesAgree(JsonObject state)
    {
        JsonObject comfy = state["comfy"]!.AsObject(), line = state["line"]!.AsObject();
        string its = (string)comfy["state"]!;
        if (its is "ready" or "notready") return;
        string text = state.ToJsonString();
        Assert.False((string)line["now"]! == "painting", "The painting box says painting while ComfyUI counts as " + its + ": " + text);
        Assert.Null(line["name"]);
        Assert.False((bool)line["warming"]!, "The painting box says the model is being loaded while ComfyUI counts as " + its + ": " + text);
        Assert.DoesNotContain(line["handed"]!.AsArray(), h => (bool)h!["running"]!);
        Assert.DoesNotContain(state["assets"]!.AsObject(), p => (string)p.Value!["s"]! == "painting" || p.Value["p"] != null);
        Assert.False((bool)comfy["busy"]!);
        Assert.False((bool)comfy["late"]!);
    }

    /// <summary>Looks at the state again and again until a condition holds, and checks every look. Says what was seen.</summary>
    private static async Task<List<JsonObject>> Watch(Run run, Func<JsonObject, bool> until, string what, double seconds = 20)
    {
        var seen = new List<JsonObject>();
        DateTime end = DateTime.UtcNow.AddSeconds(seconds);
        while (true)
        {
            JsonObject state = run.State();
            BoxesAgree(state);
            seen.Add(state);
            if (until(state)) return seen;
            if (DateTime.UtcNow > end) throw new TimeoutException($"Waited {seconds} seconds for: {what}. The state: {state.ToJsonString()}");
            await Task.Delay(10);
        }
    }

    private static string StateOf(JsonObject state) => (string)state["comfy"]!["state"]!;
    private static bool Idle(JsonObject state) => (int)state["line"]!["waiting"]! == 0 && state["line"]!["handed"]!.AsArray().Count == 0;
    private static int Finished(JsonObject state) => state["assets"]!.AsObject().Count(p => (string)p.Value!["s"]! == "finished");

    // ------------------------------------------------------------------ late answers

    [Fact]
    public async Task While_it_paints_late_answers_keep_the_box_amber_and_the_line_at_its_pace()
    {
        // Every answer comes 150 ms late while a picture is painted; an answer later than 40 ms counts as late.
        await using var run = new Run(tuning: new Tuning(LateMs: 40, AnswerSeconds: 5, AwaySeconds: 20, StatusSeconds: 0.3));
        run.Comfy.Milliseconds = 700;
        run.Comfy.LateMs = 150;
        await run.UntilReady();
        JsonObject before = run.State()["comfy"]!.AsObject();
        Assert.False((bool)before["late"]!);

        var clock = Stopwatch.StartNew();
        run.Studio.PaintMissing(null);
        List<JsonObject> seen = await Watch(run, s => Idle(s) && Finished(s) == 5, "five pictures from a ComfyUI that answers late");
        clock.Stop();

        // never away, never "not ready": slow is not away
        Assert.All(seen, s => Assert.Equal("ready", StateOf(s)));
        // amber, with the words for it: late and busy together
        Assert.Contains(seen, s => (bool)s["comfy"]!["late"]! && (bool)s["comfy"]!["busy"]!);
        // what was last known stays on show all the while
        Assert.All(seen, s => Assert.Equal(((string)before["version"]!, (string)before["device"]!, (string)before["model"]!, (string)before["lora"]!, (string)before["address"]!),
            ((string)s["comfy"]!["version"]!, (string)s["comfy"]!["device"]!, (string)s["comfy"]!["model"]!, (string)s["comfy"]!["lora"]!, (string)s["comfy"]!["address"]!)));
        Assert.All(seen, s => Assert.Null(s["comfy"]!["since"]));
        // no failure was counted, nothing stopped the line, and no picture was sent twice
        Assert.All(seen, s => Assert.Empty(s["line"]!["failures"]!.AsArray()));
        Assert.All(seen, s => Assert.Null(s["line"]!["notice"]));
        Assert.All(seen, s => Assert.DoesNotContain(s["assets"]!.AsObject(), p => p.Value!["e"] != null || p.Value["slow"] != null));
        Assert.Equal(5, run.Comfy.Received.Count);
        // the line kept its pace: the next picture was handed over while the one before was painted, and the whole
        // took about as long as five pictures take (0.7 seconds each), not five waits for a quiet moment
        Assert.Equal(2, run.Comfy.MostAtOnce);
        Assert.InRange(clock.Elapsed.TotalSeconds, 3.0, 7.5);
        // while the answers about its jobs came, ComfyUI was not asked about itself as well
        Assert.True(run.Comfy.Asked.GetValueOrDefault("system_stats") <= 8, $"ComfyUI was asked about itself {run.Comfy.Asked.GetValueOrDefault("system_stats")} times.");
    }

    [Fact]
    public async Task An_answer_that_comes_later_than_the_limit_is_no_failure_of_the_picture()
    {
        // While the picture is painted every answer takes 0.7 seconds, and the program waits 0.25 seconds for one:
        // not one question about the job is answered until the picture is done.
        await using var run = new Run(tuning: new Tuning(LateMs: 40, AnswerSeconds: 0.25, AwaySeconds: 30, StatusSeconds: 0.2));
        run.Comfy.Milliseconds = 1500;
        run.Comfy.LateMs = 700;
        await run.UntilReady();

        run.Studio.Paint(Strike);
        List<JsonObject> seen = await Watch(run, s => Idle(s) && Finished(s) == 1, "a picture from a ComfyUI whose answers come too late");

        Assert.All(seen, s => Assert.Equal("ready", StateOf(s)));
        Assert.Contains(seen, s => (bool)s["comfy"]!["late"]! && (bool)s["comfy"]!["busy"]!);
        Assert.All(seen, s => Assert.Empty(s["line"]!["failures"]!.AsArray()));
        Assert.All(seen, s => Assert.Null(s["line"]!["notice"]));
        Assert.Null(run.Row(Strike)["e"]);
        Assert.Single(run.Comfy.Received);                                // asked for once, though many questions went unanswered
        Assert.True(run.Comfy.Asked.GetValueOrDefault("history") >= 3);

        // and the line goes on: many unanswered questions in a row are not "three failures in a row"
        run.Studio.Paint(Guard);
        await Watch(run, s => Idle(s) && Finished(s) == 2, "the next picture");
        Assert.Equal(2, run.Comfy.Received.Count);
    }

    // ------------------------------------------------------------------ away

    [Fact]
    public async Task Only_a_clear_span_without_any_answer_turns_the_box_red_and_then_it_says_since_when()
    {
        await using var run = new Run(tuning: new Tuning(LateMs: 40, AnswerSeconds: 0.2, AwaySeconds: 1.5, StatusSeconds: 0.2));
        run.Comfy.Hold = true;
        await run.UntilReady();
        run.Studio.Paint(Strike);
        await Watch(run, s => (string)s["line"]!["now"]! == "painting", "the picture to be painted");

        // ComfyUI falls silent: no question is answered and none is refused.
        DateTime silentFrom = DateTime.UtcNow;
        run.Comfy.Silent = true;
        List<JsonObject> seen = await Watch(run, s => StateOf(s) == "away", "ComfyUI to count as away");
        double took = (DateTime.UtcNow - silentFrom).TotalSeconds;

        // amber first, for the whole span; red only after it
        Assert.InRange(took, 1.4, 4.0);
        List<JsonObject> amber = seen.Where(s => StateOf(s) == "ready" && (bool)s["comfy"]!["late"]!).ToList();
        Assert.True(amber.Count > 10, $"Only {amber.Count} looks showed the amber state before the red one.");
        Assert.All(amber, s => Assert.True((bool)s["comfy"]!["busy"]!));
        Assert.All(amber, s => Assert.Equal("painting", (string)s["line"]!["now"]!));          // the two boxes agree: slow, and painting
        // red: with the moment of the last answer, and the painting box no longer says painting
        JsonObject away = seen[^1];
        DateTime since = DateTime.Parse((string)away["comfy"]!["since"]!, null, System.Globalization.DateTimeStyles.RoundtripKind);
        Assert.InRange((since - silentFrom).TotalSeconds, -1.5, 0.5);
        Assert.Equal(("waiting", "waiting"), ((string)away["line"]!["now"]!, (string)away["assets"]![Strike]!["s"]!));
        Assert.Equal("0.50.0-test", (string)away["comfy"]!["version"]!);                       // what was known is still said: "it answered before at ..."
        // silence is no failure of the picture, and the picture is not given up
        Assert.Empty(away["line"]!["failures"]!.AsArray());
        Assert.Single(away["line"]!["handed"]!.AsArray());
        await Task.Delay(400);
        BoxesAgree(run.State());

        // ComfyUI answers again: it is found by itself, the picture it went on painting arrives, and it was sent only once
        run.Comfy.Silent = false;
        run.Comfy.Hold = false;
        List<JsonObject> back = await Watch(run, s => Idle(s) && Finished(s) == 1, "the picture after ComfyUI answered again");
        Assert.Equal("ready", StateOf(back[^1]));
        Assert.Null(back[^1]["comfy"]!["since"]);
        Assert.Single(run.Comfy.Received);
        Assert.Empty(back[^1]["line"]!["failures"]!.AsArray());
    }

    [Fact]
    public async Task While_nothing_is_painted_one_or_two_missed_answers_are_not_away_and_three_in_a_row_are()
    {
        await using var run = new Run(tuning: new Tuning(LateMs: 500, AnswerSeconds: 1, AwaySeconds: 60, StatusSeconds: 0.05));
        await run.UntilReady();

        // two questions are refused, and the third is answered
        int asked = run.Comfy.Asked.Values.Sum();
        run.Comfy.RefuseNext = 2;
        List<JsonObject> seen = await Watch(run, _ => run.Comfy.Refused == 2 && run.Comfy.Asked.Values.Sum() >= asked + 5, "two refused questions and answers after them");
        Assert.All(seen, s => Assert.Equal("ready", StateOf(s)));
        Assert.Contains(seen, s => (bool)s["comfy"]!["late"]! && !(bool)s["comfy"]!["busy"]!);   // "did not answer just now", not "is busy painting"

        // nothing answers any more: after three misses in a row it counts as away, and says since when
        run.Comfy.Down = true;
        seen = await Watch(run, s => StateOf(s) == "away", "ComfyUI to count as away");
        Assert.NotNull(seen[^1]["comfy"]!["since"]);
        Assert.Equal("idle", (string)seen[^1]["line"]!["now"]!);

        // and it is found again by itself
        run.Comfy.Down = false;
        await Watch(run, s => StateOf(s) == "ready", "ComfyUI to be found again");
    }

    [Fact]
    public async Task The_two_boxes_agree_through_every_change_of_state()
    {
        // ready, painting, slow, away while a picture waits inside, back, painting again, away while idle, back
        await using var run = new Run(tuning: new Tuning(LateMs: 30, AnswerSeconds: 0.2, AwaySeconds: 0.8, StatusSeconds: 0.1));
        run.Comfy.Milliseconds = 250;
        run.Comfy.LateMs = 60;
        await Watch(run, s => StateOf(s) == "ready", "ComfyUI to be ready");
        run.Studio.PaintMissing(null);
        await Watch(run, s => Finished(s) >= 1, "the first picture");

        run.Comfy.Down = true;                                            // ComfyUI is closed in the middle of the work
        List<JsonObject> seen = await Watch(run, s => StateOf(s) == "away", "ComfyUI to count as away");
        Assert.Equal("waiting", (string)seen[^1]["line"]!["now"]!);
        Assert.True((int)seen[^1]["line"]!["waiting"]! + seen[^1]["line"]!["handed"]!.AsArray().Count > 0);
        for (int i = 0; i < 30; i++) { BoxesAgree(run.State()); await Task.Delay(10); }

        run.Comfy.Down = false;
        await Watch(run, s => Idle(s) && Finished(s) == 5, "the rest of the pictures after ComfyUI came back");

        run.Comfy.Down = true;
        await Watch(run, s => StateOf(s) == "away", "ComfyUI to count as away while nothing is painted");
        run.Studio.Paint("card/tr_oathbound");                            // asked for while ComfyUI is away: it waits
        await Task.Delay(100);
        for (int i = 0; i < 20; i++) { BoxesAgree(run.State()); await Task.Delay(10); }
        run.Comfy.Down = false;
        await Watch(run, s => Idle(s), "the line to be empty again");
    }

    // ------------------------------------------------------------------ the first picture

    [Fact]
    public async Task The_first_picture_is_slower_and_the_estimate_leaves_it_out()
    {
        await using var run = new Run();
        run.Comfy.FirstMilliseconds = 1500;                               // ComfyUI loads the model for the first picture
        run.Comfy.Milliseconds = 250;
        await run.UntilReady();
        Assert.Null(run.Line()["average"]);

        run.Studio.PaintMissing(null);
        List<JsonObject> seen = await Watch(run, s => Idle(s) && Finished(s) == 5, "five pictures, the first of them slow");

        // while the first is painted the page can say that it is the slow one
        Assert.Contains(seen, s => (bool)s["line"]!["warming"]! && Finished(s) == 0);
        Assert.All(seen.Where(s => Finished(s) >= 1), s => Assert.False((bool)s["line"]!["warming"]!));
        // after the first and before the second there is no usual time yet: the time of the first is given as what it is
        List<JsonObject> afterFirst = seen.Where(s => Finished(s) == 1 && s["line"]!["first"] != null).ToList();
        Assert.NotEmpty(afterFirst);
        Assert.All(afterFirst, s => Assert.Null(s["line"]!["average"]));
        Assert.All(afterFirst, s => Assert.Null(s["line"]!["left"]));     // no time left is promised from the slow one
        Assert.InRange((double)afterFirst[0]["line"]!["first"]!, 1, 3);
        // the usual time of a picture is that of the others
        JsonObject line = seen[^1]["line"]!.AsObject();
        Assert.InRange((double)line["average"]!, 0.1, 0.9);
        Assert.Null(line["first"]);
        Assert.InRange(run.Own.AverageSeconds, 0.1, 0.9);
        // and that is what is kept for the next start of the program
        await run.Restart(emptyOwnFolder: false);
        Assert.InRange((double)run.Line()["average"]!, 0.1, 0.9);
    }

    [Fact]
    public async Task The_warning_that_a_picture_takes_far_too_long_waits_twice_as_long_for_the_first_one()
    {
        await using var run = new Run(stallSeconds: 0.7);
        run.Comfy.Hold = true;
        await run.UntilReady();

        run.Studio.Paint(Strike);
        await run.Until(() => run.Line()["handed"]!.AsArray().Any(h => (bool)h!["running"]!), "the first picture to be painted");
        var clock = Stopwatch.StartNew();
        await run.Until(() => run.Row(Strike)["slow"] != null, "the warning for the first picture");
        Assert.InRange(clock.Elapsed.TotalSeconds, 1.25, 3.0);            // twice 0.7 seconds
        run.Comfy.Hold = false;
        await run.Until(() => run.StateOf(Strike) == "finished", "the first picture");
        await run.UntilIdle();

        run.Comfy.Hold = true;
        run.Studio.Paint(Guard);
        await run.Until(() => run.Line()["handed"]!.AsArray().Any(h => (bool)h!["running"]!), "the second picture to be painted");
        clock.Restart();
        await run.Until(() => run.Row(Guard)["slow"] != null, "the warning for the second picture");
        Assert.InRange(clock.Elapsed.TotalSeconds, 0.55, 1.3);            // 0.7 seconds
        run.Comfy.Hold = false;
        await run.UntilIdle();
    }

    // ------------------------------------------------------------------ nothing is sent twice, nothing is given up early

    [Fact]
    public async Task A_sending_that_got_no_answer_is_looked_for_in_the_queue_of_ComfyUI_and_not_sent_again()
    {
        await using var run = new Run(tuning: new Tuning(AnswerSeconds: 0.3, AwaySeconds: 30, SendSeconds: 0.5));
        await run.UntilReady();
        run.Comfy.SwallowNext = 1;                                        // ComfyUI takes the job, and its answer never comes

        run.Studio.Paint(Strike);
        List<JsonObject> seen = await Watch(run, s => Idle(s) && Finished(s) == 1, "the picture whose sending was not answered");

        Assert.Single(run.Comfy.Received);
        Assert.All(seen, s => Assert.Empty(s["line"]!["failures"]!.AsArray()));
        Assert.All(seen, s => Assert.Equal("ready", StateOf(s)));
        Assert.Equal(Seeds.First(Strike), (long)run.Detail(Strike)["final"]!["seed"]!);
    }

    [Fact]
    public async Task A_finished_picture_that_cannot_be_fetched_at_once_is_asked_for_again()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Comfy.ViewFailsNext = 2;
        run.Studio.Paint(Strike);
        await Watch(run, s => Idle(s) && Finished(s) == 1, "the picture that was fetched at the third try");
        Assert.Empty(run.Line()["failures"]!.AsArray());
        Assert.Single(run.Comfy.Received);

        // five times in vain is a failure, said in plain words, and the line goes on with the next picture
        run.Comfy.ViewFailsNext = 5;
        run.Studio.Paint(Guard);
        await Watch(run, s => s["line"]!["failures"]!.AsArray().Count == 1, "the picture that could not be fetched to count as failed");
        Assert.Equal(0, run.Comfy.ViewFailsNext);
        run.Studio.Paint("card/tr_oathbound");
        await Watch(run, s => Idle(s) && Finished(s) == 2, "the next picture after the one that could not be fetched");
        JsonObject failure = run.Line()["failures"]!.AsArray().Single()!.AsObject();
        Assert.Equal(Guard, (string)failure["id"]!);
        Assert.EndsWith("The program asked for it 5 times.", (string)failure["why"]!);
        Assert.Equal("missing", run.StateOf(Guard));
    }
}
