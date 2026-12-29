using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Run = Gravitas.ArtStudio.Tests.StudioTests.Run;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// A thing may have several pictures in the game, except a card, which has exactly one. In the tests' style a figure
/// may have 3 and a place 6; a card names no number and so has one.
/// </summary>
public class SeveralPicturesTests
{
    private const string Sworn = "hero/sworn", Town = "place/market-town", Strike = "card/strike";

    internal static string ManifestText(TestRepo repo) => Draw.Text(repo.Layout.Manifest);
    internal static JsonObject Manifest(TestRepo repo) =>
        JsonNode.Parse(Regex.Match(ManifestText(repo), @"\Awindow\.GRAVITAS_FINAL = (\{.*\});\n\z").Groups[1].Value)!["pictures"]!.AsObject();
    internal static JsonObject Records(TestRepo repo) => JsonNode.Parse(Draw.Text(repo.Layout.Records))!["pictures"]!.AsObject();
    internal static int Count(Run run, string id) => run.Row(id)["k"] is { } k ? (int)k : run.StateOf(id) == "finished" ? 1 : 0;
    internal static long[] SeedsOf(Run run, string id) => run.Detail(id)["pictures"]!.AsArray().Select(p => (long)p!["seed"]!).ToArray();

    /// <summary>A thing with as many pictures as asked for, painted one after the other.</summary>
    internal static async Task<Run> WithPictures(int count, string id = Sworn)
    {
        var run = new Run();
        await run.UntilReady();
        Assert.True(run.Studio.Paint(id).Ok);
        await run.Until(() => run.StateOf(id) == "finished", "the first picture");
        for (int n = 2; n <= count; n++)
        {
            Assert.True(run.Studio.Another(id).Ok);
            int want = n;
            await run.Until(() => Count(run, id) == want, $"picture {want}");
        }
        await run.UntilIdle();
        return run;
    }

    // ------------------------------------------------------------------ the names

    [Fact]
    public void The_first_picture_keeps_its_name_and_a_further_one_carries_its_number()
    {
        var layout = new Layout(Path.Combine(Path.GetTempPath(), "x"));
        Assert.Equal("foe/footpad", Layout.Key("foe/footpad"));
        Assert.Equal("foe/footpad", Layout.Key("foe/footpad", 1));
        Assert.Equal("foe/footpad.2", Layout.Key("foe/footpad", 2));
        Assert.Equal("foe/footpad.12", Layout.Key("foe/footpad", 12));
        Assert.EndsWith(Path.Combine("art", "final", "foe", "footpad.png"), layout.FinalFile("foe/footpad"));
        Assert.EndsWith(Path.Combine("art", "final", "foe", "footpad.3.png"), layout.FinalFile("foe/footpad", 3));
        Assert.EndsWith(Path.Combine("art", "final", "foe", "footpad.3.jpg"), layout.FinalFile("foe/footpad", 3, jpeg: true));
        Assert.Equal("foe/footpad.png", Layout.FinalName("foe/footpad"));
        Assert.Equal("foe/footpad.2.png", Layout.FinalName("foe/footpad", 2));
        Assert.Equal("foe/footpad.2.jpg", Layout.FinalName("foe/footpad", 2, jpeg: true));
        Assert.EndsWith(Path.Combine("art", "originals", "foe", "footpad.png"), layout.OriginalFile("foe/footpad"));
        Assert.EndsWith(Path.Combine("art", "originals", "foe", "footpad.2.png"), layout.OriginalFile("foe/footpad", 2));
        Assert.EndsWith(Path.Combine("art", "originals", "foe", "footpad__77.png"), layout.CandidateFile("foe/footpad", 77));
        Assert.EndsWith(Path.Combine("art", "originals", "removed", "foe", "footpad__77.final.png"), layout.RemovedFile("foe/footpad", "77", Layout.RemovedFinalPng));
        foreach (int no in new[] { 0, -1, 100 }) Assert.Throws<ArgumentException>(() => Layout.Key("foe/footpad", no));
    }

    [Theory]
    [InlineData("foe/footpad", "foe/footpad", 1)]
    [InlineData("foe/footpad.2", "foe/footpad", 2)]
    [InlineData("foe/footpad.99", "foe/footpad", 99)]
    [InlineData("card/tr_oath-bound.3", "card/tr_oath-bound", 3)]
    [InlineData("foe/footpad.1", null, 0)]       // the first picture carries no number
    [InlineData("foe/footpad.0", null, 0)]
    [InlineData("foe/footpad.02", null, 0)]      // a number is written in one way only
    [InlineData("foe/footpad.100", null, 0)]
    [InlineData("foe/footpad.2.3", null, 0)]
    [InlineData("foe/footpad.x", null, 0)]
    [InlineData("footpad.2", null, 0)]
    public void The_name_of_a_picture_is_read_back(string key, string? id, int number) =>
        Assert.Equal(id == null ? null : (id, number), Layout.ReadKey(key));

    [Fact]
    public void A_file_among_the_originals_is_the_original_of_a_picture_or_one_to_choose_from()
    {
        var known = new HashSet<string> { "foe/footpad" };
        Assert.Equal(("foe/footpad", null, 1), Layout.ReadName("foe", "footpad", known.Contains));
        Assert.Equal(("foe/footpad", null, 2), Layout.ReadName("foe", "footpad.2", known.Contains));
        Assert.Equal(("foe/footpad", "77", 0), Layout.ReadName("foe", "footpad__77", known.Contains));
        Assert.Null(Layout.ReadName("foe", "footpad.1", known.Contains));
        Assert.Null(Layout.ReadName("foe", "nobody.2", known.Contains));
    }

    // ------------------------------------------------------------------ the manifest

    [Fact]
    public void The_manifest_lists_further_pictures_under_more_by_their_number()
    {
        string text = Library.ManifestOf([
            ("foe/footpad", [KeyValuePair.Create(3, new Library.FinalInfo(33, 768, 1152)), KeyValuePair.Create(1, new Library.FinalInfo(11, 768, 1152)), KeyValuePair.Create(2, new Library.FinalInfo(22, 512, 768, Jpeg: true))]),
            ("card/strike", [KeyValuePair.Create(1, new Library.FinalInfo(5, 768, 576))]),
        ]);
        Assert.Equal("window.GRAVITAS_FINAL = {\"v\":1,\"pictures\":{"
            + "\"card/strike\":{\"file\":\"card/strike.png\",\"w\":768,\"h\":576,\"t\":5},"
            + "\"foe/footpad\":{\"file\":\"foe/footpad.png\",\"w\":768,\"h\":1152,\"t\":11,\"more\":["
            + "{\"file\":\"foe/footpad.2.jpg\",\"w\":512,\"h\":768,\"t\":22},{\"file\":\"foe/footpad.3.png\",\"w\":768,\"h\":1152,\"t\":33}]}}};\n", text);
    }

    [Fact]
    public void While_the_first_picture_is_away_the_lowest_number_is_the_main_one()
    {
        // "Delete and paint again" on the main picture of a thing with several: until the new one arrives, the game is
        // given the next one as its main picture, so a list or a small tile is never empty.
        string text = Library.ManifestOf([("foe/footpad", [KeyValuePair.Create(3, new Library.FinalInfo(33, 512, 768)), KeyValuePair.Create(2, new Library.FinalInfo(22, 512, 768))])]);
        Assert.Equal("window.GRAVITAS_FINAL = {\"v\":1,\"pictures\":{\"foe/footpad\":{\"file\":\"foe/footpad.2.png\",\"w\":512,\"h\":768,\"t\":22,\"more\":[{\"file\":\"foe/footpad.3.png\",\"w\":512,\"h\":768,\"t\":33}]}}};\n", text);
    }

    [Fact]
    public void Without_further_pictures_the_manifest_of_a_folder_of_the_first_version_is_to_the_letter_what_that_version_wrote()
    {
        (string Id, int W, int H, long T)[] pictures = [("hero/sworn", 512, 768, 254502709843271), ("card/strike", 512, 512, 5929492461470), ("card/guard", 512, 512, 42), ("follower/hound-keeper", 384, 384, 7), ("follower/hound", 384, 384, 50710176045699)];
        string now = Library.ManifestOf(pictures.Select(p => (p.Id, (IEnumerable<KeyValuePair<int, Library.FinalInfo>>)[KeyValuePair.Create(1, new Library.FinalInfo(p.T, p.W, p.H, Jpeg: true))])));
        Assert.Equal(Old010.Manifest(pictures), now);
        Assert.Equal(Old010.Manifest(pictures), Library.ManifestText(pictures.ToDictionary(p => p.Id, p => new Library.FinalInfo(p.T, p.W, p.H, Jpeg: true))));
        Assert.DoesNotContain("more", now);
    }

    [Fact]
    public async Task A_thing_with_three_pictures_is_one_finished_thing_and_the_game_is_told_all_three()
    {
        await using Run run = await WithPictures(3);
        long first = Seeds.First(Sworn);
        PictureClass figure = run.Repo.ClassOf(Sworn);

        // the files: the main picture under the plain name, the further ones with their number; the originals likewise
        Assert.Equal(["final/hero/sworn.2.png", "final/hero/sworn.3.png", "final/hero/sworn.png", "originals/hero/sworn.2.png", "originals/hero/sworn.3.png", "originals/hero/sworn.png"],
            run.Repo.FilesUnder(Path.Combine(run.Repo.Root, "art")).Keys.Select(f => f["art/".Length..]).Where(f => f.Contains("/hero/")).Order(StringComparer.Ordinal));
        // the game: the main picture as ever, the others under "more"
        JsonObject entry = Manifest(run.Repo)[Sworn]!.AsObject();
        Assert.Equal(["file", "w", "h", "t", "more"], entry.Select(p => p.Key));
        Assert.Equal("hero/sworn.png", (string)entry["file"]!);
        Assert.Equal(["hero/sworn.2.png", "hero/sworn.3.png"], entry["more"]!.AsArray().Select(m => (string)m!["file"]!));
        Assert.All(entry["more"]!.AsArray(), m => Assert.Equal((figure.KeepW, figure.KeepH), ((int)m!["w"]!, (int)m["h"]!)));
        Assert.Equal(3, entry["more"]!.AsArray().Select(m => (long)m!["t"]!).Append((long)entry["t"]!).Distinct().Count());
        // the records: one for each picture, under the name of its file, the main one first
        Assert.Equal([Sworn, Sworn + ".2", Sworn + ".3"], Records(run.Repo).Select(p => p.Key));
        Assert.Equal([first, first + 1, first + 2], Records(run.Repo).Select(p => (long)p.Value!["seed"]!));
        // the page: one finished thing with three pictures
        Assert.Equal("finished", run.StateOf(Sworn));
        Assert.Equal(3, (int)run.Row(Sworn)["k"]!);
        Assert.Equal([Sworn], run.Finished());
        JsonObject detail = run.Detail(Sworn);
        Assert.Equal(3, (int)detail["variants"]!);
        Assert.Equal([(1, true, "hero/sworn.png"), (2, false, "hero/sworn.2.png"), (3, false, "hero/sworn.3.png")],
            detail["pictures"]!.AsArray().Select(p => ((int)p!["n"]!, (bool)p["main"]!, (string)p["file"]!)));
        Assert.Equal(first, (long)detail["final"]!["seed"]!);
        Assert.All(detail["pictures"]!.AsArray(), p => Assert.True((bool)p!["hasOriginal"]!));
        // each picture can be fetched by its number; without a number it is the main one
        Assert.Equal(run.Repo.Layout.FinalFile(Sworn, 2), run.Studio.PictureFile("final", Sworn, number: 2));
        Assert.Equal(run.Repo.Layout.FinalFile(Sworn), run.Studio.PictureFile("final", Sworn));
        Assert.Equal(run.Repo.Layout.OriginalFile(Sworn, 3), run.Studio.PictureFile("original", Sworn, number: 3));
    }

    // ------------------------------------------------------------------ the limit, and the card

    [Fact]
    public async Task Another_picture_is_refused_in_plain_words_when_the_thing_has_as_many_as_it_may_have()
    {
        await using Run run = await WithPictures(2);
        run.Comfy.Hold = true;
        Assert.Equal("Another picture of it is at the head of the waiting line. The ones it has are kept.", run.Studio.Another(Sworn).Message);
        // two in the game and one on the way make three: no fourth is begun
        Said early = run.Studio.Another(Sworn);
        Assert.False(early.Ok);
        Assert.Equal("The Sworn has 2 pictures in the game, and 1 more is on the way. That makes 3, the most it may have.", early.Message);
        run.Comfy.Hold = false;
        await run.Until(() => Count(run, Sworn) == 3, "the third picture");
        await run.UntilIdle();

        int sent = run.Comfy.Received.Count;
        Said said = run.Studio.Another(Sworn);
        Assert.False(said.Ok);
        Assert.Equal("The Sworn has 3 pictures in the game, and that is the most it may have. Take one out of the game first.", said.Message);
        Assert.Equal(0, (int)run.Line()["waiting"]!);
        Assert.Null(run.Row(Sworn)["r"]);                                 // "Paint one more picture of each" passes it by as well
        Assert.StartsWith("Nothing was added to the waiting line", run.Studio.PaintMore("characters").Message);
        await Task.Delay(100);
        Assert.Equal(sent, run.Comfy.Received.Count);

        // one is taken out: there is room again
        Assert.True(run.Studio.Delete(Sworn, 2).Ok);
        Assert.True(run.Studio.Another(Sworn).Ok);
        await run.Until(() => Count(run, Sworn) == 3, "the picture that fills the gap");
    }

    [Fact]
    public async Task A_card_has_exactly_one_picture_and_says_so()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.Paint(Strike);
        await run.Until(() => run.StateOf(Strike) == "finished", "the picture of the card");
        run.Studio.More(Strike, 1);
        await run.Until(() => run.Row(Strike)["c"] != null, "one to choose from");
        await run.UntilIdle();
        Dictionary<string, string> before = run.Repo.FilesUnder(Path.Combine(run.Repo.Root, "art", "final"));
        int sent = run.Comfy.Received.Count;
        const string only = "A card has exactly one picture in the game, so it cannot get a further one. \"Delete and paint again\" or \"Use this one\" replaces the picture it has.";

        Said another = run.Studio.Another(Strike), add = run.Studio.Add(Strike, Seeds.First(Strike) + 1), main = run.Studio.MakeMain(Strike, 2);
        Assert.Equal((false, only), (another.Ok, another.Message));
        Assert.Equal((false, only), (add.Ok, add.Message));
        Assert.False(main.Ok);
        Assert.Equal("A card has exactly one picture in the game, and that one is its main picture.", main.Message);
        Assert.StartsWith("Nothing was added to the waiting line", run.Studio.PaintMore("cards-common").Message);
        Assert.Equal(1, (int)run.Detail(Strike)["variants"]!);
        Assert.Null(run.Row(Strike)["k"]);
        Assert.Null(run.Row(Strike)["r"]);
        await Task.Delay(100);
        Assert.Equal(sent, run.Comfy.Received.Count);
        Assert.Equal(before, run.Repo.FilesUnder(Path.Combine(run.Repo.Root, "art", "final")));

        // Even a picture that arrives for a second place of a card does not take one: it is kept to choose from.
        Library library = run.Repo.NewLibrary();
        PictureClass card = run.Repo.ClassOf(Strike);
        Assert.Equal(0, library.Arrive(run.Repo.Asset(Strike), card, run.Repo.Style.Trim, 900, 2, Draw.Painted(card, 9), Draw.Record(900)));
        Assert.False(File.Exists(run.Repo.Layout.FinalFile(Strike, 2)));
        Assert.Contains(900L, library.Of(Strike).Candidates);
        Assert.DoesNotContain("more", ManifestText(run.Repo));
    }

    [Fact]
    public void A_class_that_names_no_number_has_one_picture_and_the_number_is_read_from_style_json()
    {
        using var repo = new TestRepo();
        Assert.Equal((1, false), (repo.ClassOf(Strike).Variants, repo.ClassOf(Strike).Several));
        Assert.Equal((3, true), (repo.ClassOf(Sworn).Variants, repo.ClassOf(Sworn).Several));
        Assert.Equal(6, repo.ClassOf(Town).Variants);

        // the real style.json: a card has one, every other class several
        var data = new StudioData(new Layout(TestRepo.RealRepo));
        data.Refresh();
        JsonNode style = JsonNode.Parse(File.ReadAllText(Path.Combine(TestRepo.RealRepo, "art", "studio", "data", "style.json")))!;
        Assert.Equal(1, data.Style!.Classes["card"].Variants);
        foreach ((string id, JsonNode? cls) in style["classes"]!.AsObject())
        {
            Assert.Equal((int)cls!["variants"]!, data.Style.Classes[id].Variants);
            Assert.Equal(id != "card", data.Style.Classes[id].Several);
        }
    }

    // ------------------------------------------------------------------ a number is a name

    [Fact]
    public async Task Removing_a_further_picture_leaves_the_others_as_they_are_and_the_next_new_one_takes_the_gap()
    {
        await using Run run = await WithPictures(3);
        long first = Seeds.First(Sworn);
        byte[] one = File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn)), three = File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, 3));
        byte[] two = File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, 2)), twoPng = File.ReadAllBytes(run.Repo.Layout.OriginalFile(Sworn, 2));

        Said said = run.Studio.Delete(Sworn, 2);
        Assert.True(said.Ok);
        Assert.Equal("The picture was moved to the removed folder. The Sworn has 2 pictures left in the game.", said.Message);
        Assert.False(File.Exists(run.Repo.Layout.FinalFile(Sworn, 2)));
        Assert.False(File.Exists(run.Repo.Layout.OriginalFile(Sworn, 2)));
        Assert.Equal(one, File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn)));              // 1 and 3 are not renamed
        Assert.Equal(three, File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, 3)));
        // nothing is erased: the picture of the game and its original lie in the removed folder, told apart by their endings
        Assert.Equal(two, File.ReadAllBytes(Path.Combine(run.Repo.Layout.Removed, "hero", $"sworn__{first + 1}.final.png")));
        Assert.Equal(twoPng, File.ReadAllBytes(Path.Combine(run.Repo.Layout.Removed, "hero", $"sworn__{first + 1}.png")));
        Assert.Equal(1, (int)run.Detail(Sworn)["removed"]!);
        Assert.Equal(["hero/sworn.3.png"], Manifest(run.Repo)[Sworn]!["more"]!.AsArray().Select(m => (string)m!["file"]!));
        Assert.Equal([Sworn, Sworn + ".3"], Records(run.Repo).Select(p => p.Key));
        Assert.Equal([1, 3], run.Detail(Sworn)["pictures"]!.AsArray().Select(p => (int)p!["n"]!));
        Assert.Equal(2, (int)run.Row(Sworn)["k"]!);

        // the next new picture takes the lowest number that is free, with a seed that was never used
        Assert.True(run.Studio.Another(Sworn).Ok);
        await run.Until(() => Count(run, Sworn) == 3, "the picture that takes number 2");
        Assert.Equal([first, first + 3, first + 2], SeedsOf(run, Sworn));
        Assert.Equal(three, File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, 3)));
    }

    [Fact]
    public async Task Removing_the_main_picture_makes_the_next_one_the_main_picture()
    {
        await using Run run = await WithPictures(3);
        long first = Seeds.First(Sworn);
        byte[] two = File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, 2)), twoPng = File.ReadAllBytes(run.Repo.Layout.OriginalFile(Sworn, 2));
        byte[] three = File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, 3));

        Said said = run.Studio.Delete(Sworn);
        Assert.Equal("The picture was moved to the removed folder. The Sworn has 2 pictures left in the game. The next one is now its main picture.", said.Message);
        Assert.Equal(two, File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn)));               // number 2 took the name of the main picture
        Assert.Equal(twoPng, File.ReadAllBytes(run.Repo.Layout.OriginalFile(Sworn)));
        Assert.False(File.Exists(run.Repo.Layout.FinalFile(Sworn, 2)));
        Assert.False(File.Exists(run.Repo.Layout.OriginalFile(Sworn, 2)));
        Assert.Equal(three, File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, 3)));          // number 3 stays number 3
        Assert.Equal([(Sworn, first + 1), (Sworn + ".3", first + 2)], Records(run.Repo).Select(p => (p.Key, (long)p.Value!["seed"]!)));
        JsonObject entry = Manifest(run.Repo)[Sworn]!.AsObject();
        Assert.Equal(("hero/sworn.png", Old010.T(two)), ((string)entry["file"]!, (long)entry["t"]!));
        Assert.Equal(["hero/sworn.3.png"], entry["more"]!.AsArray().Select(m => (string)m!["file"]!));
        Assert.True(File.Exists(Path.Combine(run.Repo.Layout.Removed, "hero", $"sworn__{first}.final.png")));

        // down to the last one, and then to none: the game falls back to its placeholder
        Assert.Equal("The picture was moved to the removed folder. The Sworn has 1 picture left in the game. The next one is now its main picture.", run.Studio.Delete(Sworn).Message);
        Assert.Equal(three, File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn)));
        Assert.Null(Manifest(run.Repo)[Sworn]!["more"]);
        Assert.Equal("The picture was moved to the removed folder. The game shows its placeholder again.", run.Studio.Delete(Sworn).Message);
        Assert.Equal("missing", run.StateOf(Sworn));
        Assert.Null(Manifest(run.Repo)[Sworn]);
        Assert.Equal(3, (int)run.Detail(Sworn)["removed"]!);
    }

    // ------------------------------------------------------------------ the swap

    [Fact]
    public async Task Make_this_the_main_picture_swaps_two_pictures_their_originals_and_their_records_and_nothing_else()
    {
        await using Run run = await WithPictures(3);
        long first = Seeds.First(Sworn);
        Layout at = run.Repo.Layout;
        byte[] one = File.ReadAllBytes(at.FinalFile(Sworn)), three = File.ReadAllBytes(at.FinalFile(Sworn, 3)), two = File.ReadAllBytes(at.FinalFile(Sworn, 2));
        byte[] onePng = File.ReadAllBytes(at.OriginalFile(Sworn)), threePng = File.ReadAllBytes(at.OriginalFile(Sworn, 3));
        string oneRecord = Records(run.Repo)[Sworn]!.ToJsonString(), threeRecord = Records(run.Repo)[Sworn + ".3"]!.ToJsonString(), twoRecord = Records(run.Repo)[Sworn + ".2"]!.ToJsonString();
        run.Studio.Looked([Sworn], null);
        Assert.Null(run.Row(Sworn)["n"]);

        Said said = run.Studio.MakeMain(Sworn, 3);
        Assert.True(said.Ok);
        Assert.Equal("This is now the main picture. It changed places with the one that was the main picture before.", said.Message);
        Assert.Equal(three, File.ReadAllBytes(at.FinalFile(Sworn)));
        Assert.Equal(one, File.ReadAllBytes(at.FinalFile(Sworn, 3)));
        Assert.Equal(threePng, File.ReadAllBytes(at.OriginalFile(Sworn)));
        Assert.Equal(onePng, File.ReadAllBytes(at.OriginalFile(Sworn, 3)));
        Assert.Equal(two, File.ReadAllBytes(at.FinalFile(Sworn, 2)));                          // the third one is not touched
        Assert.Equal(threeRecord, Records(run.Repo)[Sworn]!.ToJsonString());
        Assert.Equal(oneRecord, Records(run.Repo)[Sworn + ".3"]!.ToJsonString());
        Assert.Equal(twoRecord, Records(run.Repo)[Sworn + ".2"]!.ToJsonString());
        Assert.Equal([Sworn, Sworn + ".2", Sworn + ".3"], Records(run.Repo).Select(p => p.Key));
        JsonObject entry = Manifest(run.Repo)[Sworn]!.AsObject();
        Assert.Equal(Old010.T(three), (long)entry["t"]!);                                      // the game is told: what was number 3 is the main picture
        Assert.Equal([Old010.T(two), Old010.T(one)], entry["more"]!.AsArray().Select(m => (long)m!["t"]!));
        Assert.Equal([first + 2, first + 1, first], SeedsOf(run, Sworn));
        Assert.Null(run.Row(Sworn)["n"]);                                                     // pictures that only changed places are not new
        // no file is left over from the swap, and nothing went to the removed folder
        Assert.Equal(6, run.Repo.FilesUnder(Path.Combine(run.Repo.Root, "art")).Keys.Count(f => f.Contains("/hero/")));
        Assert.False(Directory.Exists(at.Removed));

        Assert.Equal("This is the main picture already.", run.Studio.MakeMain(Sworn, 1).Message);
        Assert.False(run.Studio.MakeMain(Sworn, 5).Ok);
        Assert.Equal("That picture is no longer there.", run.Studio.MakeMain(Sworn, 5).Message);
    }

    // ------------------------------------------------------------------ one picture of several

    [Fact]
    public async Task Delete_and_paint_again_replaces_only_the_picture_it_is_pressed_on()
    {
        await using Run run = await WithPictures(3);
        long first = Seeds.First(Sworn);
        Layout at = run.Repo.Layout;
        byte[] one = File.ReadAllBytes(at.FinalFile(Sworn)), two = File.ReadAllBytes(at.FinalFile(Sworn, 2)), three = File.ReadAllBytes(at.FinalFile(Sworn, 3));

        run.Comfy.Hold = true;
        Said said = run.Studio.Repaint(Sworn, 2);
        Assert.Equal("The picture was moved to the removed folder. A new one is at the head of the waiting line.", said.Message);
        Assert.Equal("finished", run.StateOf(Sworn));                                         // the thing still has pictures
        Assert.Equal([1, 3], run.Detail(Sworn)["pictures"]!.AsArray().Select(p => (int)p!["n"]!));
        Assert.Equal(2, run.Detail(Sworn)["jobs"]!.AsArray().Select(j => (int)j!["slot"]!).Single());
        Assert.Equal(two, File.ReadAllBytes(Path.Combine(at.Removed, "hero", $"sworn__{first + 1}.final.png")));
        run.Comfy.Hold = false;
        await run.Until(() => Count(run, Sworn) == 3, "the new picture in the same place");
        await run.UntilIdle();

        Assert.Equal([first, first + 3, first + 2], SeedsOf(run, Sworn));                     // a seed not used before, in the same place
        Assert.Equal(one, File.ReadAllBytes(at.FinalFile(Sworn)));
        Assert.Equal(three, File.ReadAllBytes(at.FinalFile(Sworn, 3)));
        Assert.NotEqual(two, File.ReadAllBytes(at.FinalFile(Sworn, 2)));

        // on the main picture: until the new one arrives the next one is shown as the main picture, and no file is renamed
        run.Comfy.Hold = true;
        Assert.True(run.Studio.Repaint(Sworn).Ok);
        Assert.Equal("hero/sworn.2.png", (string)Manifest(run.Repo)[Sworn]!["file"]!);
        Assert.Equal([(2, true), (3, false)], run.Detail(Sworn)["pictures"]!.AsArray().Select(p => ((int)p!["n"]!, (bool)p["main"]!)));
        Assert.Equal(three, File.ReadAllBytes(at.FinalFile(Sworn, 3)));
        run.Comfy.Hold = false;
        await run.Until(() => Count(run, Sworn) == 3, "the new main picture");
        Assert.Equal("hero/sworn.png", (string)Manifest(run.Repo)[Sworn]!["file"]!);
        Assert.Equal([first + 4, first + 3, first + 2], SeedsOf(run, Sworn));
    }

    [Fact]
    public async Task Use_this_one_replaces_the_picture_shown_large_and_add_keeps_them_all()
    {
        await using Run run = await WithPictures(2, Town);                                    // a place may have six
        long first = Seeds.First(Town);
        Assert.True(run.Studio.More(Town, 2).Ok);
        await run.Until(() => run.Row(Town)["c"] is { } c && (int)c == 2, "two to choose from");
        await run.UntilIdle();
        Assert.Equal([first, first + 1], SeedsOf(run, Town));
        byte[] one = File.ReadAllBytes(run.Repo.Layout.FinalFile(Town));

        // "Use this one" while picture 2 is shown large: it takes that place, and the one that was there is kept to choose from
        Said used = run.Studio.Use(Town, first + 2, 2);
        Assert.Equal("This picture is now in the game, in the place of the one that was shown large. That one is kept beside it to choose from.", used.Message);
        Assert.Equal([first, first + 2], SeedsOf(run, Town));
        Assert.Equal([first + 1, first + 3], run.Detail(Town)["candidates"]!.AsArray().Select(c => (long)c!["seed"]!));
        Assert.Equal(one, File.ReadAllBytes(run.Repo.Layout.FinalFile(Town)));

        // "Add to the game as another picture": the ones there are stay, and this one takes the lowest free number
        Said added = run.Studio.Add(Town, first + 3);
        Assert.True(added.Ok);
        Assert.Equal("The picture was added to the game. Market town now has 3 pictures in the game.", added.Message);
        Assert.Equal([first, first + 2, first + 3], SeedsOf(run, Town));
        Assert.Equal([first + 1], run.Detail(Town)["candidates"]!.AsArray().Select(c => (long)c!["seed"]!));
        Assert.True(File.Exists(run.Repo.Layout.FinalFile(Town, 3)));
        Assert.True(File.Exists(run.Repo.Layout.OriginalFile(Town, 3)));
        Assert.False(File.Exists(run.Repo.Layout.CandidateFile(Town, first + 3)));
        Assert.Equal(["place/market-town.2.png", "place/market-town.3.png"], Manifest(run.Repo)[Town]!["more"]!.AsArray().Select(m => (string)m!["file"]!));
        Assert.False(run.Studio.Add(Town, first + 3).Ok);                                     // it is no longer there to choose
    }

    // ------------------------------------------------------------------ a whole group

    [Fact]
    public async Task A_group_is_painted_again_beside_the_pictures_it_has_and_a_picture_marked_as_good_is_left_alone()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.PaintMissing("cards-common");
        await run.UntilIdle();
        Dictionary<string, string> Final() => run.Repo.FilesUnder(Path.Combine(run.Repo.Root, "art", "final"));
        Dictionary<string, string> before = Final();
        int cards = run.Repo.Data.Assets.Count(a => a.Group == "cards-common" && run.StateOf(a.Id) == "finished");
        Assert.True(cards >= 2);

        // the prompt of one card changes: a new picture lies beside the old one, which stays in the game
        Assert.True(run.Studio.SavePrompt(Strike, "a sword raised over a fallen banner", "over churned mud", "Sudden.", paintAgain: false).Ok);
        Assert.Equal(1, (int)run.Row(Strike)["pc"]!);
        Assert.Equal("1 picture was added to the waiting line. It will lie beside the one there is, and nothing is replaced.", run.Studio.PaintChanged("cards-common", beside: true).Message);
        await run.Until(() => run.Row(Strike)["c"] != null, "the new one beside it");
        await run.UntilIdle();
        Assert.Equal(before, Final());
        // pressed again, it adds none: there is one from the prompt as it is now
        Assert.Equal("Nothing was added to the waiting line. 1 has a new one to choose from already, or on its way, and was left out.", run.Studio.PaintChanged("cards-common", beside: true).Message);

        // "Keep this one": the marks are gone, the other one is put away, and the list for the game is as it was
        string manifest = File.ReadAllText(run.Repo.Layout.Manifest);
        Assert.Equal("This picture is marked as good, and painting the group again leaves it alone. The other one was moved to the removed folder.", run.Studio.KeepThis(Strike, true).Message);
        Assert.Null(run.Row(Strike)["pc"]);
        Assert.Null(run.Row(Strike)["x"]);
        Assert.Null(run.Row(Strike)["c"]);
        Assert.Equal(1, (int)run.Row(Strike)["fine"]!);
        Assert.Equal(manifest, File.ReadAllText(run.Repo.Layout.Manifest));
        Assert.Contains("\"fine\": true", File.ReadAllText(run.Repo.Layout.Records));

        // a new one of each: all but the one that is marked
        Said each = run.Studio.PaintEach("cards-common");
        Assert.StartsWith(cards == 2 ? "1 picture was added" : $"{cards - 1} pictures were added", each.Message);
        await run.UntilIdle();
        Assert.Null(run.Row(Strike)["c"]);

        // the mark is taken back, and the older prompt is pointed out again; a new painting has no mark
        Assert.True(run.Studio.KeepThis(Strike, false).Ok);
        Assert.Equal(1, (int)run.Row(Strike)["pc"]!);
        Assert.True(run.Studio.KeepThis(Strike, true).Ok);
        Assert.True(run.Studio.Repaint(Strike).Ok);
        await run.Until(() => run.StateOf(Strike) == "finished", "the new painting");
        await run.UntilIdle();
        Assert.Null(run.Row(Strike)["fine"]);
        Assert.False(run.Studio.KeepThis("card/nothing", true).Ok);
    }

    [Fact]
    public async Task Paint_one_more_picture_of_each_adds_one_to_every_thing_that_has_a_picture_and_may_have_more()
    {
        await using var run = new Run();
        await run.UntilReady();
        // nothing is painted yet: the button is for things that have a picture
        Assert.Equal("Nothing was added to the waiting line: no thing of this group can get a further picture at the moment.", run.Studio.PaintMore("places").Message);
        run.Studio.PaintMissing(null);
        await run.UntilIdle();
        Assert.Equal(1, (int)run.Row(Town)["r"]!);
        Assert.Equal(1, (int)run.Row(Sworn)["r"]!);
        Assert.Null(run.Row(Strike)["r"]);                                                    // a card never

        Said said = run.Studio.PaintMore("places");
        Assert.Equal("1 picture was added to the waiting line. The pictures there are already are kept.", said.Message);
        await run.Until(() => Count(run, Town) == 2, "the second picture of the place");
        await run.UntilIdle();
        Assert.Null(run.Row(Sworn)["k"]);                                                     // only the group that was asked for
        Assert.Equal(5, run.Finished().Length);                                               // the counts still count things

        // pressed again and again, it stops at the most a thing may have: what is on its way is counted
        run.Comfy.Hold = true;
        Assert.StartsWith("1 picture was added", run.Studio.PaintMore("characters").Message);
        Assert.StartsWith("1 picture was added", run.Studio.PaintMore("characters").Message);
        Assert.StartsWith("Nothing was added", run.Studio.PaintMore("characters").Message);   // two on the way and one there: three, the most
        run.Comfy.Hold = false;
        await run.Until(() => Count(run, Sworn) == 3, "the figure to have three");
        await run.UntilIdle();
        // "Stop painting" holds for these as for any picture
        run.Comfy.Hold = true;
        run.Studio.PaintMore("places");
        run.Studio.PaintMore("places");
        run.Studio.PaintMore("places");
        await run.Until(() => run.Line()["handed"]!.AsArray().Count == 2 && run.Line()["handed"]!.AsArray().Count(h => (bool)h!["running"]!) == 1, "two jobs inside ComfyUI, one of them being painted");
        // the one that waited in the program's line, and the one that waited inside ComfyUI behind the picture being painted
        Assert.Equal("Painting was stopped. 2 pictures were taken out of the waiting line.", run.Studio.Stop().Message);
        run.Comfy.Hold = false;
        await run.UntilIdle();
    }

    [Fact]
    public async Task A_restart_with_nothing_but_the_files_shows_the_same_pictures_in_the_same_places()
    {
        await using Run run = await WithPictures(3);
        run.Studio.Delete(Sworn, 2);
        run.Studio.More(Sworn, 1);
        await run.Until(() => run.Row(Sworn)["c"] != null, "one to choose from");
        await run.UntilIdle();
        run.Studio.Looked(null, null);
        string detail = run.Detail(Sworn).ToJsonString(), manifest = ManifestText(run.Repo), records = Draw.Text(run.Repo.Layout.Records);
        JsonObject row = run.Row(Sworn);

        await run.Restart(emptyOwnFolder: true);
        JsonObject again = run.Row(Sworn);
        again.Remove("n");                                                                    // on a computer that never ran it, every picture is new
        Assert.Equal(row.ToJsonString(), again.ToJsonString());
        Assert.Equal(detail, run.Detail(Sworn).ToJsonString());
        Assert.Equal(manifest, ManifestText(run.Repo));
        Assert.Equal(records, Draw.Text(run.Repo.Layout.Records));
    }

    // ------------------------------------------------------------------ what version 0.1.0 wrote

    /// <summary>Every file of the repository's art folder and of the program's own folder, but its log and the note that it runs.</summary>
    internal static Dictionary<string, string> Everything(Run run)
    {
        Dictionary<string, string> found = run.Repo.FilesUnder(Path.Combine(run.Repo.Root, "art"));
        foreach (string file in Directory.GetFiles(run.Own.Folder, "*", SearchOption.AllDirectories))
            if (Path.GetFileName(file) is not ("log.txt" or "running.json")) found["own/" + Path.GetRelativePath(run.Own.Folder, file).Replace('\\', '/')] = Draw.Hash(File.ReadAllBytes(file));
        return found;
    }

    /// <summary>A folder of the first version, opened by the program as it is now. With <paramref name="job"/>, ComfyUI still holds the picture that version had asked for.</summary>
    internal static async Task<(Run Run, Old010 Old)> OpenOldFolder(bool job = true)
    {
        var run = new Run(start: false);
        Old010 old = Old010.Write(run.Repo, run.Own);
        if (job)
        {
            // ComfyUI still holds the job that was sent before the program was closed, and has not finished it.
            PictureClass place = run.Repo.ClassOf(Town);
            run.Comfy.Hold = true;
            run.Comfy.Jobs.Add(new FakeComfy.Job { Id = Old010.JobId, Prefix = Layout.ComfyPrefix(Town, Old010.PlaceSeed), W = place.PaintW, H = place.PaintH, State = "running", Started = DateTime.UtcNow });
        }
        else File.Delete(run.Own.LineFile);
        await run.Restart(emptyOwnFolder: false);
        return (run, old);
    }

    [Fact]
    public async Task A_folder_the_first_version_made_is_shown_as_it_was_and_no_file_changes()
    {
        (Run run, Old010 old) = await OpenOldFolder();
        await using Run _ = run;
        Dictionary<string, string> before = Everything(run);
        Assert.Contains("own/line.json", before.Keys);
        Assert.Contains("art/studio/data/prompts-edited.json", before.Keys);
        Assert.Contains("art/final/card/strike.jpg", before.Keys);

        await run.UntilReady();
        await run.Until(() => run.Line()["handed"]!.AsArray().Count == 1 && run.StateOf(Town) == "painting", "the job of the first version to be watched again");
        await Task.Delay(2300);                                                               // rounds, and a second look at the folders
        JsonObject state = run.State();

        // the same state as the first version showed
        Assert.Equal(["card/guard", Strike, Sworn], run.Finished().Order(StringComparer.Ordinal));
        Assert.Equal(Old010.T(old.StrikeJpg), (long)run.Row(Strike)["t"]!);
        Assert.Equal(Old010.T(old.SwornJpg), (long)run.Row(Sworn)["t"]!);
        Assert.Null(run.Row(Strike)["n"]);                                                    // looked at with the first version
        Assert.Null(run.Row(Sworn)["n"]);
        Assert.Equal(1, (int)run.Row("card/guard")["n"]!);                                    // never looked at
        Assert.Equal(1, (int)run.Row(Strike)["c"]!);
        Assert.Equal(1, (int)run.Row(Sworn)["c"]!);
        Assert.All(state["assets"]!.AsObject(), p => Assert.Null(p.Value!["k"]));             // no thing has several pictures
        Assert.All(state["assets"]!.AsObject(), p => Assert.Null(p.Value!["x"]));             // every picture was painted from its prompt as it is
        Assert.Equal("missing", run.StateOf("card/tr_oathbound"));
        Assert.Equal(12.5, (double)run.Line()["average"]!);                                   // the time a picture took, as measured before

        JsonObject strike = run.Detail(Strike), sworn = run.Detail(Sworn), guard = run.Detail("card/guard");
        Assert.Equal((12L, true, 1), ((long)strike["final"]!["seed"]!, (bool)strike["final"]!["hasOriginal"]!, (int)strike["removed"]!));
        Assert.Equal("2026-12-01T10:20:30Z", (string)strike["final"]!["painted"]!);
        Assert.Equal("card/strike.jpg", (string)strike["final"]!["file"]!);                   // listed under the name it has
        Assert.Equal([13L], strike["candidates"]!.AsArray().Select(c => (long)c!["seed"]!));
        Assert.Equal((33L, 1), ((long)sworn["final"]!["seed"]!, (int)sworn["removed"]!));
        Assert.Equal([31L], sworn["candidates"]!.AsArray().Select(c => (long)c!["seed"]!));
        Assert.Equal([(1, true, "hero/sworn.jpg")], sworn["pictures"]!.AsArray().Select(p => ((int)p!["n"]!, (bool)p["main"]!, (string)p["file"]!)));
        Assert.Equal((21L, false), ((long)guard["final"]!["seed"]!, (bool)guard["final"]!["hasOriginal"]!));
        Assert.Equal(("a hand on a hilt, seen in the rain", "edited"), ((string)run.Detail("card/tr_oathbound")["prompt"]!["subject"]!, (string)run.Detail("card/tr_oathbound")["prompt"]!["from"]!));
        Assert.Equal(run.Repo.Layout.FinalFile(Strike, jpeg: true), run.Studio.PictureFile("final", Strike));

        // and not one file is other than it was
        Assert.Equal(before, Everything(run));
        Assert.Equal(old.ManifestText, ManifestText(run.Repo));
        Assert.Equal(old.RecordsText, Draw.Text(run.Repo.Layout.Records));

        // the picture the first version had asked for arrives, and takes the one place a picture had then
        run.Comfy.Hold = false;
        await run.Until(() => run.StateOf(Town) == "finished", "the picture of the place");
        Assert.Equal(Old010.PlaceSeed, (long)run.Detail(Town)["final"]!["seed"]!);
        Assert.True(File.Exists(run.Repo.Layout.FinalFile(Town)));
        Assert.Empty(run.Comfy.Received);                                                     // and it was not sent a second time
    }

    [Fact]
    public async Task The_first_change_made_to_a_folder_of_the_first_version_touches_only_what_it_is_about()
    {
        (Run run, Old010 old) = await OpenOldFolder();
        await using Run _ = run;
        await run.UntilReady();
        PictureClass figure = run.Repo.ClassOf(Sworn);

        // A picture to choose from that the first version painted becomes a further picture of its thing.
        Said said = run.Studio.Add(Sworn, 31);
        Assert.True(said.Ok, said.Message);
        Assert.Equal("The picture was added to the game. The Sworn now has 2 pictures in the game.", said.Message);
        byte[] second = File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, 2));

        // manifest.js: the entry of that thing gains "more"; every other letter of the file is as it was
        string more = $",\"more\":[{{\"file\":\"hero/sworn.2.png\",\"w\":{figure.KeepW},\"h\":{figure.KeepH},\"t\":{Old010.T(second)}}}]";
        Assert.Contains(more, ManifestText(run.Repo));
        Assert.Equal(old.ManifestText, ManifestText(run.Repo).Replace(more, ""));
        // records.json: the three records stand as they stood, letter for letter, and the new one follows its main picture
        string records = Draw.Text(run.Repo.Layout.Records);
        foreach (string block in old.RecordBlocks.Values) Assert.Contains(block, records);
        Assert.Equal(["card/guard", Strike, Sworn, Sworn + ".2"], Records(run.Repo).Select(p => p.Key));
        Assert.Equal(31, (long)Records(run.Repo)[Sworn + ".2"]!["seed"]!);
        Assert.Equal("png", (string)Records(run.Repo)[Sworn + ".2"]!["saved"]!);
        Assert.Null(Records(run.Repo)[Sworn]!["saved"]);                                       // the main picture is still the JPEG it was
        Assert.StartsWith(old.RecordsText[..old.RecordsText.LastIndexOf("\n  }\n}\n", StringComparison.Ordinal)], records);
        // the files: the one to choose from became the original of picture 2
        Assert.True(File.Exists(run.Repo.Layout.OriginalFile(Sworn, 2)));
        Assert.False(File.Exists(run.Repo.Layout.CandidateFile(Sworn, 31)));
        Assert.Equal(old.SwornJpg, File.ReadAllBytes(run.Repo.Layout.FinalFile(Sworn, jpeg: true)));
        Assert.Equal(old.StrikeJpg, File.ReadAllBytes(run.Repo.Layout.FinalFile(Strike, jpeg: true)));
        Assert.Equal([33L, 31L], SeedsOf(run, Sworn));

        // A card of the first version stays a card: its picture to choose from can be used, and cannot be added.
        Assert.False(run.Studio.Add(Strike, 13).Ok);
        Assert.True(run.Studio.Use(Strike, 13).Ok);
        Assert.Equal(13, (long)run.Detail(Strike)["final"]!["seed"]!);
        Assert.Equal([12L], run.Detail(Strike)["candidates"]!.AsArray().Select(c => (long)c!["seed"]!));
        // the new picture of the card is a PNG, and the JPEG it replaces does not stay beside it
        Assert.True(File.Exists(run.Repo.Layout.FinalFile(Strike)));
        Assert.False(File.Exists(run.Repo.Layout.FinalFile(Strike, jpeg: true)));
        Assert.Equal("card/strike.png", (string)Manifest(run.Repo)[Strike]!["file"]!);
    }
}
