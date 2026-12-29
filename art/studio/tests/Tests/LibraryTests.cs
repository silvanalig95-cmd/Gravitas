using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio.Tests;

/// <summary>The files are the truth: what arrives, what is replaced and what is deleted, and what the game is told.</summary>
public class LibraryTests
{
    private static JsonObject Manifest(TestRepo repo)
    {
        string text = Draw.Text(repo.Layout.Manifest);
        Match m = Regex.Match(text, @"\Awindow\.GRAVITAS_FINAL = (\{.*\});\n\z");
        Assert.True(m.Success, "manifest.js is one line: window.GRAVITAS_FINAL = { ... };  It was: " + text);
        return JsonNode.Parse(m.Groups[1].Value)!.AsObject();
    }

    /// <summary>records.json is { "v": 1, "note": "...", "pictures": { "<id>": { ... } } }.</summary>
    private static JsonObject Records(TestRepo repo)
    {
        JsonObject file = JsonNode.Parse(Draw.Text(repo.Layout.Records))!.AsObject();
        Assert.Equal(1, (int)file["v"]!);
        Assert.Equal(["v", "note", "pictures"], file.Select(p => p.Key));
        return file["pictures"]!.AsObject();
    }

    [Fact]
    public void The_manifest_is_one_line_of_JavaScript_in_this_exact_shape()
    {
        // A picture is a PNG; one the first version saved is listed under the name it has, as a JPEG.
        string text = Library.ManifestText(new Dictionary<string, Library.FinalInfo>
        {
            ["card/strike"] = new(1234567890123, 768, 576),
            ["card/guard"] = new(42, 512, 512, Jpeg: true),
            ["hero/sworn"] = new(7, 768, 1152),
        });
        Assert.Equal("window.GRAVITAS_FINAL = {\"v\":1,\"pictures\":{"
            + "\"card/guard\":{\"file\":\"card/guard.jpg\",\"w\":512,\"h\":512,\"t\":42},"
            + "\"card/strike\":{\"file\":\"card/strike.png\",\"w\":768,\"h\":576,\"t\":1234567890123},"
            + "\"hero/sworn\":{\"file\":\"hero/sworn.png\",\"w\":768,\"h\":1152,\"t\":7}}};\n", text);
        Assert.Equal("window.GRAVITAS_FINAL = {\"v\":1,\"pictures\":{}};\n", Library.ManifestText([]));
    }

    [Fact]
    public void With_no_picture_at_all_nothing_is_written()
    {
        using var repo = new TestRepo();
        Library library = repo.NewLibrary();
        Assert.Empty(library.Look(now: true));
        Assert.False(Directory.Exists(repo.Layout.Final));
        Assert.False(Directory.Exists(repo.Layout.Originals));
    }

    [Fact]
    public void A_picture_that_arrives_is_kept_as_original_and_as_the_picture_of_the_game()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike"), sworn = repo.Asset("hero/sworn");
        Library library = repo.NewLibrary();
        byte[] png = Draw.Painted(repo.ClassOf(strike.Id), 1);

        bool isFinal = library.Arrive(strike, repo.ClassOf(strike.Id), repo.Style.Trim, 11, candidate: false, png, Draw.Record(11, "the whole prompt"));
        library.Arrive(sworn, repo.ClassOf(sworn.Id), repo.Style.Trim, 22, candidate: false, Draw.Painted(repo.ClassOf(sworn.Id), 2), Draw.Record(22));

        Assert.True(isFinal);
        Assert.Equal(png, File.ReadAllBytes(repo.Layout.OriginalFile(strike.Id)));                 // the original, untouched
        Assert.Equal((128, 128), Pictures.SizeOf(repo.Layout.FinalFile(strike.Id)));             // the keep size of its class
        Assert.Equal((128, 192), Pictures.SizeOf(repo.Layout.FinalFile(sworn.Id)));

        JsonObject pictures = Manifest(repo)["pictures"]!.AsObject();
        Assert.Equal(1, (int)Manifest(repo)["v"]!);
        Assert.Equal(["card/strike", "hero/sworn"], pictures.Select(p => p.Key));
        Assert.Equal("card/strike.png", (string)pictures["card/strike"]!["file"]!);
        Assert.Equal((128, 128), ((int)pictures["card/strike"]!["w"]!, (int)pictures["card/strike"]!["h"]!));
        Assert.Equal((128, 192), ((int)pictures["hero/sworn"]!["w"]!, (int)pictures["hero/sworn"]!["h"]!));
        Assert.True((long)pictures["card/strike"]!["t"]! > 0);
        Assert.True((long)pictures["card/strike"]!["t"]! < 9007199254740992, "t must be a number JavaScript holds exactly");

        JsonObject record = Records(repo)["card/strike"]!.AsObject();
        Assert.Equal(11, (long)record["seed"]!);
        Assert.Equal("the whole prompt", (string)record["prompt"]!);
        Assert.Equal("flux1-dev", (string)record["model"]!);
        Assert.Equal(TestRepo.LoraFile, (string)record["lora"]!);
        Assert.Equal("2026-01-02T03:04:05Z", (string)record["painted"]!);
        Assert.Equal("[128,128]", record["keep"]!.ToJsonString());
        Assert.Equal("[256,256]", record["original"]!.ToJsonString());
        Assert.False((bool)record["whole"]!);
        Assert.Equal("{\"left\":0,\"right\":0,\"top\":0,\"bottom\":0}", record["cut"]!.ToJsonString());
        Assert.Equal("[0,0,256,256]", record["kept"]!.ToJsonString());
    }

    [Fact]
    public void The_number_of_a_picture_changes_when_the_picture_is_replaced_and_only_then()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Library library = repo.NewLibrary();
        library.Arrive(strike, cls, repo.Style.Trim, 11, false, Draw.Painted(cls, 1), Draw.Record(11));
        long first = (long)Manifest(repo)["pictures"]!["card/strike"]!["t"]!;
        string text = Draw.Text(repo.Layout.Manifest);

        // Looking again, or another program reading the same files, gives the same number and leaves the file alone.
        DateTime written = File.GetLastWriteTimeUtc(repo.Layout.Manifest);
        repo.NewLibrary().Look(now: true);
        Assert.Equal(text, Draw.Text(repo.Layout.Manifest));
        Assert.Equal(written, File.GetLastWriteTimeUtc(repo.Layout.Manifest));

        library.Delete(strike);
        Assert.Empty(Manifest(repo)["pictures"]!.AsObject());
        library.Arrive(strike, cls, repo.Style.Trim, 12, false, Draw.Painted(cls, 2), Draw.Record(12));
        Assert.NotEqual(first, (long)Manifest(repo)["pictures"]!["card/strike"]!["t"]!);
    }

    [Fact]
    public void Deleting_moves_the_picture_and_its_original_to_the_removed_folder()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Library library = repo.NewLibrary();
        library.Arrive(strike, cls, repo.Style.Trim, 11, false, Draw.Painted(cls, 1), Draw.Record(11));
        byte[] png = File.ReadAllBytes(repo.Layout.OriginalFile(strike.Id)), jpg = File.ReadAllBytes(repo.Layout.FinalFile(strike.Id));

        library.Delete(strike);

        Assert.False(File.Exists(repo.Layout.FinalFile(strike.Id)));
        Assert.False(File.Exists(repo.Layout.OriginalFile(strike.Id)));
        Assert.Equal(png, File.ReadAllBytes(Path.Combine(repo.Layout.Removed, "card", "strike__11.png")));
        Assert.Equal(jpg, File.ReadAllBytes(Path.Combine(repo.Layout.Removed, "card", "strike__11.final.png")));
        Assert.Null(library.Of(strike.Id).Final);
        Assert.Empty(Manifest(repo)["pictures"]!.AsObject());
        Assert.Empty(Records(repo));
        Assert.Contains(11L, library.SeedsUsed(strike.Id));
    }

    [Fact]
    public void Delete_and_paint_again_puts_the_new_picture_in_the_same_place()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Library library = repo.NewLibrary();
        byte[] old = Draw.Painted(cls, 1), fresh = Draw.Painted(cls, 2);
        library.Arrive(strike, cls, repo.Style.Trim, 11, false, old, Draw.Record(11));

        library.Delete(strike);
        Assert.True(library.Arrive(strike, cls, repo.Style.Trim, 12, false, fresh, Draw.Record(12)));

        Assert.Equal(fresh, File.ReadAllBytes(repo.Layout.OriginalFile(strike.Id)));
        Assert.Equal(old, File.ReadAllBytes(Path.Combine(repo.Layout.Removed, "card", "strike__11.png")));
        Assert.Equal(12, (long)Records(repo)["card/strike"]!["seed"]!);
        Assert.Equal(["card/strike"], Manifest(repo)["pictures"]!.AsObject().Select(p => p.Key));
    }

    [Fact]
    public void A_picture_asked_for_as_a_candidate_stays_a_candidate()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Library library = repo.NewLibrary();
        byte[] first = Draw.Painted(cls, 1), second = Draw.Painted(cls, 2), third = Draw.Painted(cls, 3);
        library.Arrive(strike, cls, repo.Style.Trim, 11, false, first, Draw.Record(11));
        byte[] jpg = File.ReadAllBytes(repo.Layout.FinalFile(strike.Id));

        Assert.False(library.Arrive(strike, cls, repo.Style.Trim, 12, candidate: true, second, Draw.Record(12)));
        // A picture that was not asked for as a candidate does not push a finished one aside either.
        Assert.False(library.Arrive(strike, cls, repo.Style.Trim, 13, candidate: false, third, Draw.Record(13)));

        Assert.Equal(jpg, File.ReadAllBytes(repo.Layout.FinalFile(strike.Id)));
        Assert.Equal(first, File.ReadAllBytes(repo.Layout.OriginalFile(strike.Id)));
        Assert.Equal(second, File.ReadAllBytes(repo.Layout.CandidateFile(strike.Id, 12)));
        Assert.Equal(third, File.ReadAllBytes(repo.Layout.CandidateFile(strike.Id, 13)));
        Assert.Equal([12L, 13L], library.Of(strike.Id).Candidates);
        Assert.Equal(11, (long)Records(repo)["card/strike"]!["seed"]!);

        // A candidate for a picture that is missing does not become the picture by itself.
        Asset guard = repo.Asset("card/guard");
        Assert.False(library.Arrive(guard, cls, repo.Style.Trim, 5, candidate: true, Draw.Painted(cls, 4), Draw.Record(5)));
        Assert.Null(library.Of(guard.Id).Final);
        Assert.Equal([5L], library.Of(guard.Id).Candidates);
    }

    [Fact]
    public void Use_this_one_makes_a_candidate_the_picture_and_keeps_the_one_before()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Library library = repo.NewLibrary();
        byte[] first = Draw.Painted(cls, 1), second = Draw.Painted(cls, 2);
        library.Arrive(strike, cls, repo.Style.Trim, 11, false, first, Draw.Record(11, "prompt one"));
        library.Arrive(strike, cls, repo.Style.Trim, 12, true, second, Draw.Record(12, "prompt two"));
        long before = library.Of(strike.Id).Final!.T;

        library.Use(strike, cls, repo.Style.Trim, 12);

        Assert.Equal(second, File.ReadAllBytes(repo.Layout.OriginalFile(strike.Id)));
        Assert.Equal(first, File.ReadAllBytes(repo.Layout.CandidateFile(strike.Id, 11)));       // the one before, to choose again
        Assert.Equal([11L], library.Of(strike.Id).Candidates);
        Assert.NotEqual(before, library.Of(strike.Id).Final!.T);
        Assert.Equal((12, "prompt two"), ((long)Records(repo)["card/strike"]!["seed"]!, (string)Records(repo)["card/strike"]!["prompt"]!));

        // And back again: the choice can be taken back, with the record of the first.
        library.Use(strike, cls, repo.Style.Trim, 11);
        Assert.Equal(first, File.ReadAllBytes(repo.Layout.OriginalFile(strike.Id)));
        Assert.Equal(before, library.Of(strike.Id).Final!.T);
        Assert.Equal((11, "prompt one"), ((long)Records(repo)["card/strike"]!["seed"]!, (string)Records(repo)["card/strike"]!["prompt"]!));
        Assert.Equal([12L], library.Of(strike.Id).Candidates);
    }

    [Fact]
    public void Nothing_that_was_painted_is_ever_erased()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Library library = repo.NewLibrary();
        var painted = new List<byte[]>();
        byte[] Next() { painted.Add(Draw.Painted(cls, painted.Count + 1)); return painted[^1]; }

        library.Arrive(strike, cls, repo.Style.Trim, 11, false, Next(), Draw.Record(11));
        library.Delete(strike);                                                             // delete
        library.Arrive(strike, cls, repo.Style.Trim, 12, false, Next(), Draw.Record(12));   // and paint again
        library.Arrive(strike, cls, repo.Style.Trim, 13, true, Next(), Draw.Record(13));    // two more to choose from
        library.Arrive(strike, cls, repo.Style.Trim, 14, true, Next(), Draw.Record(14));
        library.Use(strike, cls, repo.Style.Trim, 13);                                      // use this one
        library.RemoveCandidate(strike, 14);
        library.Delete(strike);
        library.Arrive(strike, cls, repo.Style.Trim, 15, false, Next(), Draw.Record(15));
        library.Delete(strike);
        // The same seed deleted a second time (the records were lost in between) does not overwrite the first.
        library.Arrive(strike, cls, repo.Style.Trim, 15, false, Next(), Draw.Record(15));
        library.Delete(strike);

        var onDisk = repo.FilesUnder(repo.Layout.Originals).Values.ToHashSet();
        Assert.All(painted, png => Assert.Contains(Draw.Hash(png), onDisk));
        Assert.True(File.Exists(Path.Combine(repo.Layout.Removed, "card", "strike__15.png")));
        Assert.True(File.Exists(Path.Combine(repo.Layout.Removed, "card", "strike__15-2.png")));
        Assert.True(File.Exists(Path.Combine(repo.Layout.Removed, "card", "strike__14.png")));
    }

    [Fact]
    public void An_original_that_does_not_read_as_a_picture_changes_nothing()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Library library = repo.NewLibrary();
        library.Arrive(strike, cls, repo.Style.Trim, 11, false, Draw.Painted(cls, 1), Draw.Record(11));
        library.Delete(strike);
        var before = repo.FilesUnder(Path.Combine(repo.Root, "art"));

        Assert.ThrowsAny<Exception>(() => library.Arrive(strike, cls, repo.Style.Trim, 12, false, "not a picture"u8.ToArray(), Draw.Record(12)));

        Assert.Equal(before.Where(p => !p.Key.EndsWith("originals/records.json")), repo.FilesUnder(Path.Combine(repo.Root, "art")).Where(p => !p.Key.EndsWith("originals/records.json")));
        Assert.Null(repo.NewLibrary().Of(strike.Id).Final);
    }

    [Fact]
    public void A_program_that_starts_with_nothing_but_the_files_knows_the_same()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike"), guard = repo.Asset("card/guard"), sworn = repo.Asset("hero/sworn");
        PictureClass card = repo.ClassOf(strike.Id), figure = repo.ClassOf(sworn.Id);
        Library library = repo.NewLibrary();
        library.Arrive(strike, card, repo.Style.Trim, 11, false, Draw.Painted(card, 1), Draw.Record(11));
        library.Arrive(strike, card, repo.Style.Trim, 12, true, Draw.Painted(card, 2), Draw.Record(12));
        library.Arrive(guard, card, repo.Style.Trim, 21, false, Draw.Painted(card, 3), Draw.Record(21));
        library.Delete(guard);
        library.Arrive(sworn, figure, repo.Style.Trim, 31, false, Draw.Painted(figure, 4), Draw.Record(31));
        string manifest = Draw.Text(repo.Layout.Manifest), records = Draw.Text(repo.Layout.Records);

        Library fresh = repo.NewLibrary();
        var files = fresh.Look(now: true);

        Assert.Equal(library.Of(strike.Id).Final, files[strike.Id].Final);
        Assert.True(files[strike.Id].Original);
        Assert.Equal([12L], files[strike.Id].Candidates);
        Assert.Null(files[guard.Id].Final);
        Assert.Equal([21L], files[guard.Id].Removed);
        Assert.Equal((128, 192), (files[sworn.Id].Final!.W, files[sworn.Id].Final!.H));
        Assert.Equal(manifest, Draw.Text(repo.Layout.Manifest));
        Assert.Equal(records, Draw.Text(repo.Layout.Records));

        // Even with the manifest and the records gone, the pictures in the folder are the truth: the manifest is written anew.
        File.Delete(repo.Layout.Manifest);
        File.Delete(repo.Layout.Records);
        repo.NewLibrary().Look(now: true);
        Assert.Equal(manifest, Draw.Text(repo.Layout.Manifest));
    }

    [Fact]
    public void A_picture_that_came_with_the_sync_without_its_original_is_finished_all_the_same()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Library there = repo.NewLibrary();
        there.Arrive(strike, cls, repo.Style.Trim, 11, false, Draw.Painted(cls, 1), Draw.Record(11));
        Directory.Delete(repo.Layout.Originals, recursive: true);       // the other computer has only what is committed

        Library here = repo.NewLibrary();
        Assert.NotNull(here.Of(strike.Id).Final);
        Assert.False(here.Of(strike.Id).Original);
        Assert.Contains(11L, here.SeedsUsed(strike.Id));               // the committed record remembers the seed
        Assert.False(here.Rebuild(strike, cls, repo.Style.Trim, whole: true));

        // Deleting it there still destroys nothing: the picture goes to the removed folder.
        byte[] jpg = File.ReadAllBytes(repo.Layout.FinalFile(strike.Id));
        here.Delete(strike);
        Assert.Equal(jpg, File.ReadAllBytes(Path.Combine(repo.Layout.Removed, "card", "strike__11.final.png")));
    }

    [Fact]
    public void A_picture_file_that_is_no_picture_of_the_list_is_left_alone()
    {
        using var repo = new TestRepo();
        Directory.CreateDirectory(Path.Combine(repo.Layout.Originals, "card"));
        File.WriteAllBytes(Path.Combine(repo.Layout.Originals, "card", "stranger__5.png"), [1, 2, 3]);
        Library library = repo.NewLibrary();
        Assert.Empty(library.Look(now: true));
        Assert.True(File.Exists(Path.Combine(repo.Layout.Originals, "card", "stranger__5.png")));
    }
}
