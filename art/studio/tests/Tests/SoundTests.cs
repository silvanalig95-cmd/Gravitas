using System.Text.Json.Nodes;
using Concentus;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// The sounds of the game: the lists two computers may both change, what the game is told, what the buttons do to the files, what earlier versions left, and the
/// arithmetic on a file of the designer's own. The page itself is tested in e2e/sounds.test.js.
/// </summary>
public sealed class SoundTests : IDisposable
{
    private readonly string root = Path.Combine(Path.GetTempPath(), "gravitas-art-studio-tests", Guid.NewGuid().ToString("N"));
    private readonly OwnFolder own;
    private static readonly byte[] Any = [.. "OggS and so on"u8];

    public SoundTests()
    {
        own = new OwnFolder(Path.Combine(root, "own"));
        Text("sounds.json", """
            { "version": 3, "about": "for the tests", "sounds": [
              { "id": "sword", "group": "fight", "name": "A sword cuts", "where": "Hits with a sword." },
              { "id": "axe", "group": "fight", "name": "An axe falls", "where": "Hits with an axe." },
              { "id": "bell", "group": "road", "name": "A town bell", "where": "You arrive in a town.", "most": 2.6 },
              { "id": "amb-heath", "group": "ambience", "name": "Heath", "where": "Open land." }
            ] }
            """);
        Text("picks.json", """
            { "sword": [ { "way": "recorded", "name": "One", "by": "A", "licence": "CC0 1.0", "seconds": 0.5, "take": 101, "kept": "as it is" },
                         { "way": "recorded", "name": "Two", "by": "B", "licence": "CC BY 4.0", "seconds": 0.6, "take": 102, "off": true } ],
              "amb-heath": [ { "way": "recorded", "name": "Wind", "seconds": 60, "take": 101, "gain": -3 } ] }
            """);
        foreach (string f in new[] { "picked/sword__101.flac", "picked/sword__102.flac", "picked/amb-heath__101.opus", "music/dark.opus", "music/light.opus" }) Bytes(f);
        Text("music/music.json", """
            { "version": 1, "pieces": [
              { "id": "dark", "file": "dark.opus", "title": "Dark woods", "by": "C", "licence": "CC BY 4.0", "licence_url": "x", "page": "y", "credit": "z", "seconds": 120, "moods": [ "road", "death" ] },
              { "id": "light", "file": "light.opus", "title": "Light", "by": "D", "licence": "CC0 1.0", "seconds": 90, "moods": [], "gain": 2 }
            ] }
            """);
    }

    public void Dispose() { try { Directory.Delete(root, true); } catch (IOException) { } }

    private string At(string file) => Path.Combine(root, "sound", file);
    private void Text(string file, string text) { Directory.CreateDirectory(Path.GetDirectoryName(At(file))!); File.WriteAllText(At(file), text); }
    private void Bytes(string file, byte[]? bytes = null) { Directory.CreateDirectory(Path.GetDirectoryName(At(file))!); File.WriteAllBytes(At(file), bytes ?? Any); }
    private JsonNode Json(string file) => JsonNode.Parse(File.ReadAllText(At(file)))!;
    private bool There(string file) => File.Exists(At(file));
    private Sounds Start() => new(root, own);
    private JsonNode Manifest => Told("picked/manifest.js", "window.GRAVITAS_SOUNDS = ").At("sounds")!;
    private JsonArray Pieces => (JsonArray)Told("music/manifest.js", "window.GRAVITAS_MUSIC = ").At("pieces")!;
    private JsonNode Told(string file, string name)
    {
        string text = File.ReadAllText(At(file));
        Assert.StartsWith(name, text);
        return JsonNode.Parse(text[name.Length..].Trim().TrimEnd(';'), documentOptions: new() { AllowTrailingCommas = true })!;
    }

    /// <summary>A tone with silence around it, as the page sends it: 16 bits, two channels.</summary>
    private static byte[] Tone(double seconds, double before = .2, double after = .3, double height = .2, bool wide = false)
    {
        int rate = SoundFinish.Rate, n = (int)((before + seconds + after) * rate);
        var bytes = new byte[n * 4];
        for (int i = 0; i < n; i++)
        {
            double t = (double)i / rate - before, v = t < 0 || t > seconds ? 0 : height * Math.Sin(2 * Math.PI * 660 * t);
            BitConverter.TryWriteBytes(bytes.AsSpan(i * 4), (short)Math.Round(v * 32767));
            BitConverter.TryWriteBytes(bytes.AsSpan(i * 4 + 2), (short)Math.Round((wide ? v * .5 : v) * 32767));
        }
        return bytes;
    }

    private static readonly Origin Mine = new("My clang", "Me", "CC0 1.0", "https://example.org/clang");

    [Fact]
    public void A_list_for_the_game_that_says_the_same_is_left_as_it_is()
    {
        Start();
        foreach (string file in new[] { "picked/manifest.js", "music/manifest.js" })
        {
            string remarked = "// who wrote this\n" + File.ReadAllText(At(file)).Replace(",\n}};", "\n}};").Replace(",\n]};", "\n]};");
            Text(file, remarked);
            Start();
            Assert.Equal(remarked, File.ReadAllText(At(file)));
            Text(file, "// who wrote this\n// and nothing else\n");
            Start();
            Assert.StartsWith("window.GRAVITAS_", File.ReadAllText(At(file)));
        }
    }

    [Fact]
    public void The_game_is_told_what_is_on_and_how_loud()
    {
        Start();
        Assert.Equal(["sword", "amb-heath"], ((JsonObject)Manifest).Select(p => p.Key));
        Assert.Equal("""[{"file":"sword__101.flac","size":14,"take":101}]""", J.Text(Manifest.At("sword").At("files")!));
        Assert.Equal(-3, Manifest.At("amb-heath").At("files")!.AsArray()[0].Num("gain", 0));
        Assert.Equal("""{"id":"dark","file":"dark.opus","title":"Dark woods","by":"C","seconds":120,"moods":["road","death"]}""", J.Text(Assert.Single(Pieces)!));
        Assert.Contains("\n\"sword\":{", File.ReadAllText(At("picked/manifest.js")));
        Assert.Contains("\n{\"id\":\"dark\",", File.ReadAllText(At("music/manifest.js")));
    }

    [Fact]
    public void A_switch_a_loudness_and_silence_are_saved_and_what_else_stands_there_stays()
    {
        Sounds s = Start();
        Assert.True(s.Switch("sword__101", false).Ok);
        Assert.True(s.Gain("sword__102", -99).Ok);
        Assert.True(s.Switch("sword__102", true).Ok);
        Assert.Equal("as it is", Json("picks.json").At("sword")!.AsArray()[0].Str("kept"));
        Assert.True(Json("picks.json").At("sword")!.AsArray()[0].Flag("off"));
        Assert.Equal("""{"file":"sword__102.flac","size":14,"take":102,"gain":-12}""", J.Text(Assert.Single(Manifest.At("sword").At("files")!.AsArray())!));
        s.Gain("sword__102", .1);
        Assert.Null(Json("picks.json").At("sword")!.AsArray()[1].At("gain"));

        Assert.True(s.Silent("sword", true).Ok);
        Assert.Equal("""{"group":"fight","files":[],"silent":true}""", J.Text(Manifest.At("sword")!));
        Assert.Equal("""{"silent":["sword"]}""", J.Text(Json("settings.json")));
        s.Silent("sword", false);
        Assert.Null(Manifest.At("sword").At("silent"));

        Assert.True(s.Places("music/light", ["death", "nowhere", "title"]).Ok);
        Assert.True(s.Switch("music/dark", false).Ok);
        Assert.Equal("""[{"id":"light","file":"light.opus","title":"Light","by":"D","seconds":90,"moods":["title","death"],"gain":2}]""", J.Text(Pieces));
        Assert.False(s.Switch("sword__103", true).Ok);
        Assert.False(s.Places("sword__101", []).Ok);
    }

    [Fact]
    public void A_mark_is_kept_until_it_is_taken_away_or_its_recording_leaves()
    {
        Sounds s = Start();
        Assert.True(s.Mark("sword__101", "out", "too\n loud").Ok);
        Assert.True(s.Mark("music/dark", "review", null).Ok);
        Assert.Equal(["music/dark", "sword__101"], ((JsonObject)Json("marks.json")).Select(p => p.Key));
        Assert.Equal("too loud", Json("marks.json").At("sword__101").Str("note"));
        s.Mark("sword__101", "review", null);
        Assert.Equal("too loud", Json("marks.json").At("sword__101").Str("note"));
        foreach (string key in new[] { "", "sword", "sword__7", "music/", "music/../dark", "../sword__101" }) Assert.False(s.Mark(key, "out", null).Ok);
        Assert.False(s.Mark("sword__101", "maybe", null).Ok);
        Assert.True(s.Mark("music/dark", "", null).Ok);
        Assert.True(s.Remove("sword__101").Ok);
        Assert.Equal("{}", J.Text(Json("marks.json")));
        Assert.True(There("takes/removed/sword__101.flac") && !There("picked/sword__101.flac"));
        Assert.Equal("One", Json("takes/takes.json").At("sword__101").Str("name"));
        Assert.Equal(102, Assert.Single(Json("picks.json").At("sword")!.AsArray()).Num("take", 0));
    }

    [Fact]
    public void A_file_of_ones_own_is_cut_and_written_and_may_take_the_place_of_another()
    {
        Sounds s = Start();
        s.Mark("sword__101", "out", null);
        Said said = s.Put("sword", "sword__101", Mine, Tone(.5), 2);
        Assert.True(said.Ok, said.Message);
        JsonNode r = Json("picks.json").At("sword")!.AsArray()[1]!;
        Assert.Equal("""["own","My clang","Me","CC0 1.0","https://example.org/clang"]""", J.Text(new JsonArray(r.Str("way"), r.Str("name"), r.Str("by"), r.Str("licence"), r.Str("link"))));
        Assert.InRange(r.Num("seconds", 0), .5, .56);
        Assert.InRange(r.Num("take", 0), 501, 999);
        Assert.Equal("OggS"u8.ToArray(), File.ReadAllBytes(At($"picked/sword__{r.Num("take", 0)}.opus"))[..4]);
        Assert.True(There("takes/removed/sword__101.flac"));
        Assert.Equal("{}", J.Text(Json("marks.json")));

        Assert.True(s.Put("music", "", Mine with { Name = "Über die Heide" }, Tone(2), 2).Ok);
        Assert.Equal(["dark", "light", "uber-die-heide"], Json("music/music.json").At("pieces")!.AsArray().Select(p => p.Str("id")));
        Assert.True(s.Put("music", "music/dark", Mine with { Name = "Dark" }, Tone(2), 2).Ok);
        JsonNode dark = Json("music/music.json").At("pieces")!.AsArray()[0]!;
        Assert.Equal("dark-2", dark.Str("id"));
        Assert.Equal("""["road","death"]""", J.Text(dark.At("moods")!));
        Assert.True(There("takes/removed/dark.opus") && !There("music/dark.opus") && There("music/dark-2.opus"));

        // the title becomes the name of a file: nothing Windows does not allow, and no name it keeps for itself
        foreach ((string title, string id) in new[] { ("AUX", "aux-piece"), ("\"A/B\\C\": <what?>*|", "a-b-c-what"), ("???", "piece"), ("../../x", "x") })
        {
            Assert.True(s.Put("music", "", Mine with { Name = title }, Tone(1), 2).Ok);
            Assert.True(There($"music/{id}.opus"), title);
        }

        Assert.False(s.Put("sword", "", Mine, new byte[96000], 2).Ok);
        Assert.False(s.Put("nothing", "", Mine, Tone(1), 2).Ok);
        Assert.False(s.Put("axe", "sword__102", Mine, Tone(1), 2).Ok);
        Assert.Equal("", (s.Put("axe", "", new Origin("", "", "", "javascript:x"), Tone(.3), 2).Ok ? Json("picks.json").At("axe")!.AsArray()[0].Str("link") : "x") ?? "");
        Assert.False(s.Describe("sword__102", Mine).Ok);
    }

    [Fact]
    public void What_earlier_versions_generated_is_counted_and_removed_and_nothing_else()
    {
        foreach (string f in new[] { "takes/sword__1.flac", "takes/sword__2.flac", "takes/removed/axe__4.flac", "takes/removed/axe__4-2.flac", "incoming/bell__a.flac", "incoming/bell__3.flac", "takes/mus-title__1.opus", "picked/axe__7.flac", "words.json",
            // what must stay: the voices, a recording that was removed, one without a record, a file of another kind
            "takes/voices/hero/crone/voice-1.flac", "takes/voices/sword__1.flac", "takes/removed/sword__104.flac", "takes/removed/sword__900.opus", "takes/notes.txt" }) Bytes(f);
        Bytes("takes/sword__103.flac");
        Text("takes/takes.json", """{ "sword__1": { "way": "a", "take": 1 }, "sword__103": { "way": "recorded", "name": "Three", "take": 103 }, "sword__104": { "way": "recorded", "take": 104 }, "gone__9": { "way": "b" } }""");
        JsonObject picks = (JsonObject)Json("picks.json");
        picks["axe"] = new JsonArray(new JsonObject { ["way"] = "b", ["take"] = 7 });
        Text("picks.json", J.Text(picks));

        Sounds s = Start();
        // the first start: a recording that was taken out is back, switched off, and what was generated is no longer in the game
        Assert.True(There("picked/sword__103.flac") && !There("takes/sword__103.flac") && !There("picked/axe__7.flac"));
        JsonNode back = Json("picks.json").At("sword")!.AsArray()[2]!;
        Assert.True(back.Str("name") == "Three" && back.Flag("off"));
        Assert.Null(Json("picks.json").At("axe"));
        Assert.Null(Manifest.At("axe"));
        JsonNode state = JsonNode.Parse(s.StateJson())!;
        Assert.Equal(7, state.At("old").Num("count", 0));
        Assert.Equal(7 * Any.Length, state.At("old").Num("bytes", 0));

        Assert.True(s.ClearGenerated().Ok);
        Assert.Equal(0, JsonNode.Parse(s.StateJson())!.At("old").Num("count", 9));
        foreach (string f in new[] { "takes/voices/hero/crone/voice-1.flac", "takes/voices/sword__1.flac", "takes/removed/sword__104.flac", "takes/removed/sword__900.opus", "takes/notes.txt", "picked/sword__101.flac", "picked/sword__103.flac", "incoming/bell__a.flac" }) Assert.True(There(f), f);
        foreach (string f in new[] { "takes/sword__1.flac", "takes/sword__2.flac", "takes/removed/axe__4.flac", "takes/removed/axe__4-2.flac", "incoming/bell__3.flac", "takes/mus-title__1.opus", "takes/axe__7.flac", "words.json" }) Assert.False(There(f), f);
        Assert.Equal(["sword__104"], ((JsonObject)Json("takes/takes.json")).Select(p => p.Key));

        // the second start changes nothing more
        string before = File.ReadAllText(At("picks.json"));
        Start();
        Assert.Equal(before, File.ReadAllText(At("picks.json")));
    }

    [Fact]
    public void While_the_notes_of_the_takes_cannot_be_read_nothing_is_offered_for_removal()
    {
        Bytes("takes/sword__1.flac");
        Text("takes/takes.json", "{ this is no list");
        Sounds s = Start();
        Assert.Equal(0, JsonNode.Parse(s.StateJson())!.At("old").Num("count", 9));
        s.ClearGenerated();
        Assert.True(There("takes/sword__1.flac"));
    }

    [Fact]
    public void Two_versions_that_a_sync_left_are_joined()
    {
        Text("picks.json", """
            {
              "sword": [
            <<<<<<< HEAD
                { "way": "recorded", "name": "One", "take": 101, "off": true },
            =======
                { "way": "recorded", "name": "One", "take": 101, "gain": 3 },
            >>>>>>> 1234567
                { "way": "recorded", "name": "Two", "take": 102 }
              ]
            }
            """);
        Text("marks.json", "{\n<<<<<<< HEAD\n  \"sword__101\": { \"mark\": \"out\", \"at\": \"x\" }\n=======\n  \"sword__102\": { \"mark\": \"review\", \"at\": \"y\" }\n>>>>>>> 1234567\n}\n");
        Text("picked/manifest.js", "<<<<<<< HEAD\nwindow.GRAVITAS_SOUNDS = {};\n=======\n>>>>>>> 1\n");
        Sounds s = Start();
        JsonArray sword = Json("picks.json").At("sword")!.AsArray();
        Assert.Equal(2, sword.Count);
        Assert.True(sword[0].Flag("off"));
        Assert.Equal(2, ((JsonObject)Json("marks.json")).Count);
        Assert.Equal("sword__102.flac", Assert.Single(Manifest.At("sword").At("files")!.AsArray()).Str("file"));
        Assert.Contains("sound/picks.json", JsonNode.Parse(s.StateJson())!.Str("joined"));
    }

    [Fact]
    public void A_list_that_cannot_be_read_is_not_written_over()
    {
        Start();
        string told = File.ReadAllText(At("picked/manifest.js"));
        Text("picks.json", "{ \"sword\": [ {");
        Sounds s = Start();
        Assert.Equal(told, File.ReadAllText(At("picked/manifest.js")));
        Assert.False(s.Switch("sword__101", false).Ok);
        Assert.False(s.Put("sword", "", Mine, Tone(.3), 2).Ok);
        Assert.Equal("{ \"sword\": [ {", File.ReadAllText(At("picks.json")));
        Assert.Contains("picks.json", J.Text(JsonNode.Parse(s.StateJson())!.At("notes")!));
        // the music does not depend on it
        Assert.True(s.Switch("music/dark", false).Ok);
    }

    [Theory, InlineData(SoundKind.Effect, -15.5), InlineData(SoundKind.Ambience, -27), InlineData(SoundKind.Music, -20)]
    public void A_sound_is_cut_at_both_ends_and_made_as_loud_as_its_kind(SoundKind kind, double level)
    {
        foreach (double height in new[] { .02, .9 })
        {
            float[][] x = SoundFinish.Read(Tone(3, before: 1, after: 2, height: height), 2);
            Assert.Single(x);   // both channels say the same
            float[][] y = SoundFinish.Finish(x, kind)!;
            Assert.InRange((double)y[0].Length / SoundFinish.Rate, 3, 3.2);
            Assert.InRange(SoundFinish.LoudnessOf(y, kind), level - .6, level + .6);
            Assert.True(y[0].Max(Math.Abs) <= .8415);
        }
        Assert.Null(SoundFinish.Finish(SoundFinish.Read(new byte[400000], 2), kind));
    }

    [Fact]
    public void Two_channels_are_written_as_two()
    {
        float[][] x = SoundFinish.Finish(SoundFinish.Read(Tone(1, wide: true), 2), SoundKind.Ambience)!;
        Assert.Equal(2, x.Length);
        byte[] file = OpusFile.Write(x, 96000);
        Assert.Equal(2, file[file.AsSpan().IndexOf("OpusHead"u8) + 9]);
    }

    /// <summary>The words of the list, and what the game says about the length of a few sounds: play/game/ui/sound.js, only read.</summary>
    [Fact]
    public void The_real_list_says_where_each_sound_is_heard()
    {
        JsonArray all = J.ReadFile(Path.Combine(TestRepo.RealRepo, "sound", "sounds.json")).At("sounds")!.AsArray();
        Assert.Equal(87, all.Count);
        Assert.Equal(87, all.Select(s => s.Str("id")).Distinct().Count());
        Assert.All(all, s => Assert.True(s.Str("where") is { Length: > 8 and < 90 } && s.Str("name") is { Length: > 2 } && s.Str("group") is "fight" or "table" or "road" or "ambience", s.Str("id")));
        string game = File.ReadAllText(Path.Combine(TestRepo.RealRepo, "play", "game", "ui", "sound.js"));
        foreach (JsonNode? s in all) if (s.At("most") is { } most) Assert.Matches($@"MOST = \{{[^}}]*'?{s.Str("id")}'?: {J.AsNumber(most)}[,\s}}]", game);
    }
}
