using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// Moves of pictures between the game, the pictures to choose from, the shelf of spares and the removed folder: what
/// lies where afterwards, that a move survives being stopped at any moment, and that it can be undone.
/// </summary>
public class SpareMoveTests
{
    internal const string Strike = "card/strike", Guard = "card/guard", Sworn = "hero/sworn", Axe = "gear/axe", Lamp = "gear/lamp";

    /// <summary>The small repository of the tests with two pieces of gear more: a class painted in the same shape as a card, with several pictures.</summary>
    internal static TestRepo NewRepo()
    {
        var repo = new TestRepo();
        JsonNode assets = JsonNode.Parse(Draw.Text(repo.Layout.AssetsFile))!, style = JsonNode.Parse(Draw.Text(repo.Layout.StyleFile))!;
        foreach ((string id, string name) in new[] { (Axe, "Axe"), (Lamp, "Lamp") })
            assets["assets"]!.AsArray().Add((JsonNode)new JsonObject { ["id"] = id, ["class"] = "item", ["group"] = "gear", ["name"] = name, ["facts"] = new JsonObject() });
        style["classes"]!["item"] = JsonNode.Parse("""{ "label": "Gear", "paint": [256, 256], "keep": [64, 64], "inset": 0, "variants": 3, "frame": "A thing: {subject}." }""");
        File.WriteAllText(repo.Layout.AssetsFile, assets.ToJsonString());
        File.WriteAllText(repo.Layout.StyleFile, style.ToJsonString());
        repo.Data.Refresh();
        return repo;
    }

    internal static JsonObject RecordFor(string id, long seed)
    {
        JsonObject record = Draw.Record(seed, "the prompt of " + id);
        record["for"] = id;
        record["subject"] = "the subject of " + id;
        return record;
    }

    private static void Paint(TestRepo repo, Library library, string id, long seed, int number) =>
        Assert.Equal(number, library.Arrive(repo.Asset(id), repo.ClassOf(id), repo.Style.Trim, seed, number, Draw.Painted(repo.ClassOf(id), (int)seed), RecordFor(id, seed)));

    /// <summary>strike: 11 in the game, 12 to choose from. guard: 21. sworn: 31, 32, 33. lamp: 41.</summary>
    internal static Library Filled(TestRepo repo)
    {
        Library library = repo.NewLibrary();
        Paint(repo, library, Strike, 11, 1);
        Paint(repo, library, Strike, 12, 0);
        Paint(repo, library, Guard, 21, 1);
        for (int n = 1; n <= 3; n++) Paint(repo, library, Sworn, 30 + n, n);
        Paint(repo, library, Lamp, 41, 1);
        return library;
    }

    internal static JsonObject Shelf(TestRepo repo) => JsonNode.Parse(Draw.Text(repo.Layout.SpareList))!["spares"]!.AsObject();

    /// <summary>Everything in the three folders, with the times of a move left out: two runs of one move are then alike to the letter.</summary>
    internal static SortedDictionary<string, string> Everything(TestRepo repo, bool moves = true)
    {
        var all = new SortedDictionary<string, string>(StringComparer.Ordinal);
        foreach (string folder in new[] { repo.Layout.Final, repo.Layout.Originals, repo.Layout.Spare })
        {
            if (!Directory.Exists(folder)) continue;
            foreach (string file in Directory.GetFiles(folder, "*", SearchOption.AllDirectories))
            {
                string name = Path.GetRelativePath(repo.Root, file).Replace('\\', '/');
                if (!moves && file == repo.Layout.Moves) continue;
                all[name] = Path.GetExtension(file) is ".json" or ".js"
                    ? Regex.Replace(Draw.Text(file), @"""(when|setAside)"": ""[^""]*""", "\"$1\": \"\"")
                    : Draw.Hash(File.ReadAllBytes(file));
            }
        }
        return all;
    }

    /// <summary>The manifest names files that are there, and every picture of the game has its record.</summary>
    internal static void Whole(TestRepo repo)
    {
        JsonObject manifest = SeveralPicturesTests.Manifest(repo), records = SeveralPicturesTests.Records(repo);
        var named = new List<string>();
        foreach ((string id, JsonNode? entry) in manifest)
            foreach (JsonNode? one in new[] { entry }.Concat(entry!["more"]?.AsArray() ?? []))
                named.Add((string)one!["file"]!);
        Assert.All(named, f => Assert.True(File.Exists(Path.Combine(repo.Layout.Final, f)), f));
        Assert.Equal(named.Order(StringComparer.Ordinal), Directory.GetFiles(repo.Layout.Final, "*.*", SearchOption.AllDirectories)
            .Where(f => f.EndsWith(".png", StringComparison.Ordinal) || f.EndsWith(".jpg", StringComparison.Ordinal))
            .Select(f => Path.GetRelativePath(repo.Layout.Final, f).Replace('\\', '/')).Order(StringComparer.Ordinal));
        Assert.Equal(named.Select(f => Path.ChangeExtension(f, null)).Order(StringComparer.Ordinal), records.Select(p => p.Key).Order(StringComparer.Ordinal));
        if (File.Exists(repo.Layout.SpareList))
            Assert.All(Shelf(repo), p => Assert.True(File.Exists(Path.Combine(repo.Layout.Spare, (string)p.Value!["file"]!)), p.Key));
    }

    private const string StrikeSpare = "card/card/strike__11", GuardSpare = "card/card/guard__21", SwornSpare = "figure/hero/sworn__31", LampSpare = "item/gear/lamp__41";

    // ------------------------------------------------------------------ the names

    [Fact]
    public void A_spare_is_named_by_its_class_the_thing_it_was_painted_for_and_its_seed()
    {
        Assert.Equal(StrikeSpare, Layout.SpareKey("card", Strike, "11"));
        Assert.Equal(("card", Strike, "11"), Layout.ReadSpareKey(StrikeSpare));
        Assert.Equal(("card", "card/tr__odd", "11-2"), Layout.ReadSpareKey("card/card/tr__odd__11-2"));
        Assert.Equal(("figure", "hero/sworn", "unknown-261228-101500"), Layout.ReadSpareKey("figure/hero/sworn__unknown-261228-101500"));
        foreach (string no in new[] { "", "card/strike__11", "card/card/strike", "card/card/../x__1", "card/card/strike__", "card/card/strike__11.png", "../card/strike__11", "card/card/strike__11\n", "card\\card\\strike__11" })
            Assert.Null(Layout.ReadSpareKey(no));
        var layout = new Layout(Path.Combine(Path.GetTempPath(), "x"));
        Assert.EndsWith(Path.Combine("art", "spare", "card", "card", "strike__11.png"), layout.SpareFile(StrikeSpare));
        Assert.EndsWith(Path.Combine("art", "originals", "spare", "card", "card", "strike__11.png"), layout.SpareOriginalFile(StrikeSpare));
        Assert.Throws<ArgumentException>(() => layout.SpareFile("card/../../x__1"));
    }

    // ------------------------------------------------------------------ what lies where

    [Fact]
    public void Setting_aside_moves_the_picture_its_original_and_its_record_to_the_shelf()
    {
        using TestRepo repo = NewRepo();
        Library library = Filled(repo);
        byte[] kept = File.ReadAllBytes(repo.Layout.FinalFile(Strike)), original = File.ReadAllBytes(repo.Layout.OriginalFile(Strike));
        JsonObject record = library.RecordOf(Strike)!;
        int move = library.Transfer([new Step(Place.Game(Strike, 1), Place.Spare(StrikeSpare))], repo.Data, "Strike: set aside");

        Assert.Equal(1, move);
        Assert.Equal(kept, File.ReadAllBytes(repo.Layout.SpareFile(StrikeSpare)));
        Assert.Equal(original, File.ReadAllBytes(repo.Layout.SpareOriginalFile(StrikeSpare)));
        Assert.False(File.Exists(repo.Layout.FinalFile(Strike)));
        Assert.False(File.Exists(repo.Layout.OriginalFile(Strike)));
        Assert.Null(library.RecordOf(Strike));
        JsonObject entry = Shelf(repo)[StrikeSpare]!.AsObject();
        Assert.Equal(["file", "for", "name", "class", "size", "setAside", "from", "note", "makeCard", "makeCardNote", "suggestions", "record"], entry.Select(p => p.Key));
        Assert.Equal("card/card/strike__11.png", (string)entry["file"]!);
        Assert.Equal((Strike, "Strike", "card", Strike), ((string)entry["for"]!, (string)entry["name"]!, (string)entry["class"]!, (string)entry["from"]!));
        Assert.Equal([128, 128], entry["size"]!.AsArray().Select(n => (int)n!));
        Assert.True(JsonNode.DeepEquals(record, entry["record"]));
        Assert.Contains(11, library.SeedsUsed(Strike));   // the seed is not painted a second time
        Assert.False(Directory.Exists(repo.Layout.Moving));
        Whole(repo);
    }

    [Fact]
    public void The_list_is_written_as_JSON_stringify_writes_it_and_keeps_what_others_wrote()
    {
        using TestRepo repo = NewRepo();
        Library library = Filled(repo);
        library.Transfer([new Step(Place.Game(Strike, 1), Place.Spare(StrikeSpare))], repo.Data, "one");
        JsonNode file = JsonNode.Parse(Draw.Text(repo.Layout.SpareList))!;
        file["madeUp"] = "kept";
        file["spares"]![StrikeSpare]!["suggestions"]!.AsArray().Add((JsonNode)new JsonObject { ["id"] = Guard, ["why"] = "a shield “held” high", ["mine"] = 1.50 });
        file["spares"]![StrikeSpare]!["own"] = new JsonObject { ["x"] = 1 };
        File.WriteAllText(repo.Layout.SpareList, file.ToJsonString());

        library.Transfer([new Step(Place.Game(Guard, 1), Place.Spare(GuardSpare))], repo.Data, "two");
        library.NoteSpare(StrikeSpare, "Strike", "a note", true, null);
        string text = Draw.Text(repo.Layout.SpareList);
        Assert.StartsWith("{\n  \"v\": 1,\n  \"note\": \"Spare pictures", text);
        Assert.EndsWith("  }\n}\n", text);
        Assert.DoesNotContain("\r", text);
        JsonObject read = JsonNode.Parse(text)!.AsObject();
        Assert.Equal("kept", (string)read["madeUp"]!);
        Assert.Equal([GuardSpare, StrikeSpare], read["spares"]!.AsObject().Select(p => p.Key));
        JsonNode entry = read["spares"]![StrikeSpare]!;
        Assert.Contains("\"why\": \"a shield “held” high\",\n          \"mine\": 1.5", text);
        Assert.Equal(1, (int)entry["own"]!["x"]!);
        Assert.Equal(("a note", true), ((string)entry["note"]!, (bool)entry["makeCard"]!));
    }

    [Fact]
    public void A_picture_given_to_another_class_is_cut_from_its_original_and_keeps_what_it_was_painted_for()
    {
        using TestRepo repo = NewRepo();
        Library library = Filled(repo);
        library.Transfer([new Step(Place.Game(Strike, 1), Place.Spare(StrikeSpare))], repo.Data, "one");
        library.Transfer([new Step(Place.Spare(StrikeSpare), Place.Game(Lamp, 2))], repo.Data, "two");
        Library.FinalInfo info = library.Of(Lamp).Pictures[2];
        Assert.Equal((64, 64), (info.W, info.H));   // gear keeps 64, a card 128
        Assert.Equal(Pictures.MakeFinal(File.ReadAllBytes(repo.Layout.OriginalFile(Lamp, 2)), repo.ClassOf(Lamp), null, default(Cut), fit: true).Png, File.ReadAllBytes(repo.Layout.FinalFile(Lamp, 2)));
        Assert.Equal(Strike, (string)library.RecordOf(Lamp, 2)!["for"]!);
        Assert.Equal([64, 64], library.RecordOf(Lamp, 2)!["keep"]!.AsArray().Select(n => (int)n!));
        Assert.Empty(library.Spares);
        Assert.Contains(11, library.SeedsUsed(Strike));
        Whole(repo);
        // Set aside again, it is a spare card picture at the size of a card.
        library.Transfer([new Step(Place.Game(Lamp, 2), Place.Spare(StrikeSpare))], repo.Data, "three");
        Assert.Equal((128, 128), (library.Spares[StrikeSpare].Info.W, library.Spares[StrikeSpare].Info.H));
        Assert.Equal(Lamp, (string)Shelf(repo)[StrikeSpare]!["from"]!);
    }

    [Fact]
    public void Without_its_original_a_picture_moves_to_the_byte_as_it_is()
    {
        using TestRepo repo = NewRepo();
        Library library = Filled(repo);
        File.Delete(repo.Layout.OriginalFile(Strike));
        byte[] kept = File.ReadAllBytes(repo.Layout.FinalFile(Strike));
        library.Transfer([new Step(Place.Game(Strike, 1), Place.Spare(StrikeSpare))], repo.Data, "one");
        library.Transfer([new Step(Place.Spare(StrikeSpare), Place.Game(Axe, 1))], repo.Data, "two");
        Assert.Equal(kept, File.ReadAllBytes(repo.Layout.FinalFile(Axe)));
        Assert.False(File.Exists(repo.Layout.OriginalFile(Axe)));
    }

    [Fact]
    public void A_JPEG_of_the_first_version_becomes_a_PNG_where_its_original_is_there_and_stays_one_where_it_is_not()
    {
        foreach (bool original in new[] { true, false })
        {
            using TestRepo repo = NewRepo();
            byte[] painted = Draw.Painted(repo.ClassOf(Strike), 5), jpeg = Draw.OldJpeg(painted, 100, 100);
            J.WriteFile(repo.Layout.FinalFile(Strike, jpeg: true), jpeg);
            if (original) J.WriteFile(repo.Layout.OriginalFile(Strike), painted);
            JsonObject record = Draw.Record(11);   // the first version did not note what a picture was painted for
            record["original"] = J.PairOf(256, 256);
            record["cut"] = new JsonArray(0, 0, 0, 0);
            J.WriteFile(repo.Layout.Records, new JsonObject { ["v"] = 1, ["pictures"] = new JsonObject { [Strike] = record } }.ToJsonString());

            Library library = repo.NewLibrary();
            library.Transfer([new Step(Place.Game(Strike, 1), Place.Spare(StrikeSpare))], repo.Data, "one");
            Assert.Equal(original, File.Exists(repo.Layout.SpareFile(StrikeSpare)));
            Assert.Equal(!original, File.Exists(repo.Layout.SpareFile(StrikeSpare, jpeg: true)));
            if (!original) Assert.Equal(jpeg, File.ReadAllBytes(repo.Layout.SpareFile(StrikeSpare, jpeg: true)));
            Assert.Equal(StrikeSpare + (original ? ".png" : ".jpg"), (string)Shelf(repo)[StrikeSpare]!["file"]!);
            Assert.Equal(Strike, (string)Shelf(repo)[StrikeSpare]!["record"]!["for"]!);
            Assert.False(File.Exists(repo.Layout.FinalFile(Strike, jpeg: true)));

            library.Transfer([new Step(Place.Spare(StrikeSpare), Place.Game(Guard, 1))], repo.Data, "two");
            Assert.Equal(!original, library.Of(Guard).Final!.Jpeg);
            Whole(repo);
        }
    }

    // ------------------------------------------------------------------ stopped at any moment

    /// <summary>The kinds of move the page makes, each with what must have happened before.</summary>
    public static TheoryData<string> Moves => ["aside", "aside with another in its place", "aside, the next one becomes main", "a candidate aside", "given, the old one spare", "given, the old one removed",
        "given from the game to another class", "removed", "undone"];

    private static (List<Step> Steps, int Undoes) Begin(string kind, Library library, TestRepo repo)
    {
        Step aside = new(Place.Game(Strike, 1), Place.Spare(StrikeSpare));
        switch (kind)
        {
            case "aside": return ([aside], 0);
            case "aside with another in its place": return ([aside, new Step(Place.Choice(Strike, 12), Place.Game(Strike, 1))], 0);
            case "aside, the next one becomes main": return ([new Step(Place.Game(Sworn, 1), Place.Spare(SwornSpare)), new Step(Place.Game(Sworn, 2), Place.Game(Sworn, 1))], 0);
            case "a candidate aside": return ([new Step(Place.Choice(Strike, 12), Place.Spare("card/card/strike__12"))], 0);
            case "given from the game to another class": return ([new Step(Place.Game(Strike, 1), Place.Game(Lamp, 1)), new Step(Place.Game(Lamp, 1), Place.Spare(LampSpare))], 0);
        }
        library.Transfer([aside], repo.Data, "before");
        library.NoteSpare(StrikeSpare, "Strike", "keep this note", true, "a new card");
        Step given = new(Place.Spare(StrikeSpare), Place.Game(Guard, 1));
        switch (kind)
        {
            case "given, the old one spare": return ([given, new Step(Place.Game(Guard, 1), Place.Spare(GuardSpare))], 0);
            case "given, the old one removed": return ([given, new Step(Place.Game(Guard, 1), library.FreeRemoved(Guard, 21))], 0);
            case "removed": return ([new Step(Place.Spare(StrikeSpare), library.FreeRemoved(Strike, 11))], 0);
        }
        int move = library.Transfer([given, new Step(Place.Game(Guard, 1), library.FreeRemoved(Guard, 21))], repo.Data, "to be undone");
        return (library.Back(library.MovesMade[0]), move);
    }

    /// <summary>The program is ended at this moment: nothing after it is done, not even the clearing up.</summary>
    private sealed class Ended : Exception;

    [Theory, MemberData(nameof(Moves))]
    public void A_move_that_is_stopped_at_any_moment_has_either_not_happened_or_is_finished(string kind)
    {
        // Once without a stop: the moments there are, and how it ends.
        var moments = new List<string>();
        SortedDictionary<string, string> before, after;
        using (TestRepo repo = NewRepo())
        {
            Library library = Filled(repo);
            (List<Step> steps, int undoes) = Begin(kind, library, repo);
            before = Everything(repo);
            library.Between = moments.Add;
            library.Transfer(steps, repo.Data, kind, undoes);
            after = Everything(repo);
            Whole(repo);
        }
        Assert.NotEqual(before, after);
        Assert.Contains("before the note", moments);
        Assert.True(moments.Count >= 7, string.Join(", ", moments));

        for (int stop = 0; stop < moments.Count; stop++)
        {
            using TestRepo repo = NewRepo();
            Library library = Filled(repo);
            (List<Step> steps, int undoes) = Begin(kind, library, repo);
            HashSet<string> paintings = Originals(repo);
            int at = 0;
            library.Between = _ => { if (at++ == stop) throw new Ended(); };
            Assert.Throws<Ended>(() => library.Transfer(steps, repo.Data, kind, undoes));
            // At this very moment every painting is still there, and the lists name nothing that is missing.
            Assert.Superset(paintings, Originals(repo));
            JsonObject manifest = SeveralPicturesTests.Manifest(repo);
            Assert.All(manifest, p => Assert.True(File.Exists(Path.Combine(repo.Layout.Final, (string)p.Value!["file"]!)), $"{moments[stop]}: {p.Key}"));

            Library again = repo.NewLibrary();   // the program is started again
            again.Look(now: true);
            bool begun = moments.IndexOf("before the note") < stop;
            SortedDictionary<string, string> now = Everything(repo);
            // Copies of a move that was not begun yet are thrown away at the next move, not before; nothing reads them.
            if (!begun) foreach (string file in now.Keys.Where(k => k.StartsWith("art/originals/moving/", StringComparison.Ordinal)).ToList()) now.Remove(file);
            Assert.Equal(begun ? after : before, now);
            Assert.Null(again.Unfinished);
            Whole(repo);
        }
    }

    private static HashSet<string> Originals(TestRepo repo) => Directory.GetFiles(repo.Layout.Originals, "*", SearchOption.AllDirectories)
        .Where(f => f.EndsWith(".png", StringComparison.Ordinal) && !f.EndsWith(".final.png", StringComparison.Ordinal)).Select(f => Draw.Hash(File.ReadAllBytes(f))).ToHashSet();

    [Fact]
    public void A_move_whose_file_is_in_use_is_finished_as_soon_as_it_is_free()
    {
        using TestRepo repo = NewRepo();
        Library library = Filled(repo);
        library.Between = m => { if (m.StartsWith("before removing", StringComparison.Ordinal)) throw new IOException("The file is being used by another process."); };
        Step aside = new(Place.Game(Strike, 1), Place.Spare(StrikeSpare));
        Assert.Throws<UnfinishedMoveException>(() => library.Transfer([aside], repo.Data, "one"));
        Assert.Contains("Nothing is lost", library.Unfinished);
        // While it hangs, no other change is begun, and a picture that arrives is kept to choose from.
        Assert.Throws<IOException>(() => library.Transfer([new Step(Place.Game(Guard, 1), Place.Spare(GuardSpare))], repo.Data, "two"));
        Assert.Equal(0, library.Arrive(repo.Asset(Axe), repo.ClassOf(Axe), null, 51, 1, Draw.Painted(repo.ClassOf(Axe)), RecordFor(Axe, 51)));
        library.Between = null;
        library.Look(now: true);
        Assert.Null(library.Unfinished);
        Assert.False(library.Of(Strike).Pictures.ContainsKey(1));
        Assert.Single(library.Spares);
        Assert.Single(library.MovesMade);
        Whole(repo);
    }

    // ------------------------------------------------------------------ undone

    [Theory, MemberData(nameof(Moves))]
    public void Every_move_can_be_undone_and_leaves_everything_as_it_was(string kind)
    {
        if (kind == "undone") return;
        using TestRepo repo = NewRepo();
        Library library = Filled(repo);
        (List<Step> steps, _) = Begin(kind, library, repo);
        SortedDictionary<string, string> before = Everything(repo, moves: false);
        int number = library.Transfer(steps, repo.Data, kind);
        JsonObject move = library.MovesMade[0];
        Assert.Equal((Library.Hindrance.None, null), library.HinderedBy(move));
        library.Transfer(library.Back(move), repo.Data, "", number);
        SortedDictionary<string, string> now = Everything(repo, moves: false);
        // The records beside the originals may know more afterwards: how the picture was cut for the game. Nothing else differs.
        foreach (SortedDictionary<string, string> all in new[] { before, now }) all.Remove("art/originals/records.json");
        // An empty shelf keeps its list file.
        if (!before.ContainsKey("art/spare/spares.json") && library.Spares.Count == 0) now.Remove("art/spare/spares.json");
        Assert.Equal(before, now);
        Assert.DoesNotContain(library.MovesMade, m => (int)m["n"]! == number);
        Whole(repo);
    }

    [Fact]
    public void A_move_cannot_be_undone_once_something_has_taken_the_place()
    {
        using TestRepo repo = NewRepo();
        Library library = Filled(repo);
        library.Transfer([new Step(Place.Game(Strike, 1), Place.Spare(StrikeSpare))], repo.Data, "one");
        JsonObject move = library.MovesMade[0];
        Paint(repo, library, Strike, 13, 1);
        Assert.Equal((Library.Hindrance.Taken, Place.Game(Strike, 1)), library.HinderedBy(move));
        Assert.Throws<IOException>(() => library.Transfer(library.Back(move), repo.Data, "", 1));
        library.Transfer([new Step(Place.Spare(StrikeSpare), Place.Game(Axe, 1))], repo.Data, "two");
        Assert.Equal((Library.Hindrance.Gone, Place.Spare(StrikeSpare)), library.HinderedBy(move));
        // The later one can be undone, and then the first one waits for its place only.
        library.Transfer(library.Back(library.MovesMade[0]), repo.Data, "", 2);
        Assert.Equal(Library.Hindrance.Taken, library.HinderedBy(library.MovesMade[0]).What);
    }

    // ------------------------------------------------------------------ the list file, when others write it

    [Fact]
    public void A_list_that_does_not_read_is_never_written_over()
    {
        using TestRepo repo = NewRepo();
        Library library = Filled(repo);
        library.Transfer([new Step(Place.Game(Strike, 1), Place.Spare(StrikeSpare))], repo.Data, "one");
        string whole = Draw.Text(repo.Layout.SpareList), torn = "<<<<<<< HEAD\n" + whole;
        File.WriteAllText(repo.Layout.SpareList, torn);
        SortedDictionary<string, string> before = Everything(repo);
        library.Look(now: true);
        Assert.Contains("does not read", library.ShelfProblem);
        Assert.Single(library.Spares);   // the pictures are shown all the same
        Assert.Throws<IOException>(() => library.Transfer([new Step(Place.Game(Guard, 1), Place.Spare(GuardSpare))], repo.Data, "two"));
        Assert.Throws<IOException>(() => library.NoteSpare(StrikeSpare, "Strike", "x", null, null));
        Assert.Equal(before, Everything(repo));
        File.WriteAllText(repo.Layout.SpareList, whole);
        library.Look(now: true);
        Assert.Null(library.ShelfProblem);
        library.NoteSpare(StrikeSpare, "Strike", "x", null, null);
        Assert.Equal("x", (string)Shelf(repo)[StrikeSpare]!["note"]!);
    }

    [Fact]
    public void A_spare_without_an_entry_is_shown_and_can_be_given()
    {
        using TestRepo repo = NewRepo();
        Library library = Filled(repo);
        J.WriteFile(repo.Layout.SpareFile(GuardSpare), File.ReadAllBytes(repo.Layout.FinalFile(Guard)));
        J.WriteFile(Path.Combine(repo.Layout.Spare, "card", "card", "holiday photo.png"), File.ReadAllBytes(repo.Layout.FinalFile(Guard)));
        library.Look(now: true);
        Assert.Equal([GuardSpare], library.Spares.Keys);
        library.Transfer([new Step(Place.Spare(GuardSpare), Place.Game(Axe, 1))], repo.Data, "one");
        JsonObject record = library.RecordOf(Axe)!;
        Assert.Equal((Guard, 21L), ((string)record["for"]!, (long)record["seed"]!));
    }
}
