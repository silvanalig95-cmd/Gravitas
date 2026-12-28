using System.Text.Json.Nodes;
using static Gravitas.ArtStudio.Tests.SpareMoveTests;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// The buttons for spare pictures, asked as the page asks them: set aside, give, note, remove, undo; what is offered
/// and what is not; the suggestions; and that nothing that is painted from now on does away with a given picture.
/// </summary>
public class SpareTests
{
    /// <summary>The program over the filled repository of <see cref="SpareMoveTests"/>, without ComfyUI: strike 11 (12 to choose from), guard 21, sworn 31 to 33, lamp 41.</summary>
    private sealed class Desk : IAsyncDisposable
    {
        public TestRepo Repo { get; } = NewRepo();
        public Studio Studio { get; private set; }

        public Desk(bool filled = true)
        {
            if (filled) Filled(Repo);
            Studio = New();
        }

        public Studio New() => Studio = new Studio(Repo.Root, Repo.NewOwnFolder(), new Tuning(Comfy: "http://127.0.0.1:9"), "test");
        public JsonObject State() => JsonNode.Parse(Studio.StateJson())!.AsObject();
        public JsonObject Row(string id) => State()["assets"]![id]!.AsObject();
        public JsonObject Asset(string id) => JsonNode.Parse(Studio.AssetJson(id)!)!.AsObject();
        public JsonObject Shelf() => JsonNode.Parse(Studio.SparesJson())!.AsObject();
        public string[] Keys() => Shelf()["spares"]!.AsArray().Select(s => (string)s!["key"]!).Order(StringComparer.Ordinal).ToArray();
        public JsonObject Spare(string key) => JsonNode.Parse(Studio.SpareJson(key)!)!.AsObject();
        public long[] Seeds(string id) => Asset(id)["pictures"]!.AsArray().Select(p => (long)p!["seed"]!).ToArray();
        public Said Ok(Said said) { Assert.True(said.Ok, said.Message); return said; }

        public async ValueTask DisposeAsync()
        {
            await Studio.DisposeAsync();
            Repo.Dispose();
        }
    }

    private const string StrikeSpare = "card/card/strike__11", GuardSpare = "card/card/guard__21";

    [Fact]
    public async Task A_card_whose_picture_is_set_aside_is_missing_one_again()
    {
        await using var desk = new Desk();
        Said said = desk.Ok(desk.Studio.SetAside(Strike, 0, null, null));
        Assert.Equal("The picture is a spare picture now. Strike has no picture now, and the game shows its placeholder.", said.Message);
        Assert.Equal(1, said.Move);
        Assert.Equal("missing", (string)desk.Row(Strike)["s"]!);
        Assert.Equal([StrikeSpare], desk.Keys());
        JsonNode state = desk.State()["spare"]!;
        Assert.Equal(1, (int)state["count"]!);
        Assert.Equal(new FileInfo(desk.Repo.Layout.SpareFile(StrikeSpare)).Length, (long)state["bytes"]!);
        Assert.DoesNotContain("strike", SeveralPicturesTests.ManifestText(desk.Repo));

        desk.Ok(desk.Studio.Undo(said.Move));
        Assert.Equal([11], desk.Seeds(Strike));
        Assert.Empty(desk.Keys());
        Assert.False(desk.Studio.Undo(said.Move).Ok);
        // The designer has seen the picture, so it is not "new" when it comes back.
        Assert.Null(desk.Row(Strike)["n"]);
    }

    [Fact]
    public async Task Another_picture_to_choose_from_can_take_its_place_in_the_same_step()
    {
        await using var desk = new Desk();
        Assert.False(desk.Studio.SetAside(Strike, 0, null, 99).Ok);
        Assert.Equal([11], desk.Seeds(Strike));
        Said said = desk.Ok(desk.Studio.SetAside(Strike, 0, null, 12));
        Assert.EndsWith("The one you chose is in its place.", said.Message);
        Assert.Equal([12], desk.Seeds(Strike));
        Assert.Equal([StrikeSpare], desk.Keys());
        Assert.Empty(desk.Asset(Strike)["candidates"]!.AsArray());
        desk.Ok(desk.Studio.Undo(said.Move));
        Assert.Equal([11], desk.Seeds(Strike));
        Assert.Equal(12, (long)desk.Asset(Strike)["candidates"]![0]!["seed"]!);
    }

    [Fact]
    public async Task A_picture_to_choose_from_can_be_set_aside_and_given_away()
    {
        await using var desk = new Desk();
        desk.Ok(desk.Studio.SetAside(Strike, 0, 12, null));
        Assert.Equal(["card/card/strike__12"], desk.Keys());
        Assert.Equal([11], desk.Seeds(Strike));
        desk.Ok(desk.Studio.Undo(1));
        Said said = desk.Ok(desk.Studio.Give("", Strike, 0, 12, "card/unwritten", 0, false));
        Assert.Equal("Unwritten has this picture now.", said.Message);
        Assert.Equal([12], desk.Seeds("card/unwritten"));
        Assert.Equal([11], desk.Seeds(Strike));
        Assert.Equal("Strike", (string)desk.Row("card/unwritten")["g"]!);
    }

    [Fact]
    public async Task When_the_main_picture_of_several_leaves_the_next_one_takes_its_place()
    {
        await using var desk = new Desk();
        Said said = desk.Ok(desk.Studio.SetAside(Sworn, 1, null, null));
        Assert.EndsWith("The Sworn has 2 pictures left. The next one is now its main picture.", said.Message);
        Assert.Equal([32, 33], desk.Seeds(Sworn));
        desk.Ok(desk.Studio.Undo(said.Move));
        Assert.Equal([31, 32, 33], desk.Seeds(Sworn));
        desk.Ok(desk.Studio.SetAside(Sworn, 2, null, null));
        Assert.Equal([31, 33], desk.Seeds(Sworn));
    }

    [Fact]
    public async Task A_card_that_has_a_picture_is_not_given_another_without_a_word_on_the_old_one()
    {
        await using var desk = new Desk();
        desk.Ok(desk.Studio.SetAside(Strike, 0, null, null));
        Said no = desk.Studio.Give(StrikeSpare, "", 0, null, Guard, 0, false);
        Assert.False(no.Ok);
        Assert.Contains("Guard has a picture already", no.Message);
        Assert.Equal([21], desk.Seeds(Guard));

        Said given = desk.Ok(desk.Studio.Give(StrikeSpare, "", 0, null, Guard, 1, oldToRemoved: false));
        Assert.Equal("Guard has this picture now. The one it had is a spare picture now.", given.Message);
        Assert.Equal([11], desk.Seeds(Guard));
        Assert.Equal([GuardSpare], desk.Keys());
        desk.Ok(desk.Studio.Undo(given.Move));
        Assert.Equal([21], desk.Seeds(Guard));
        Assert.Equal([StrikeSpare], desk.Keys());

        given = desk.Ok(desk.Studio.Give(StrikeSpare, "", 0, null, Guard, 1, oldToRemoved: true));
        Assert.EndsWith("The one it had is in the removed folder.", given.Message);
        Assert.Empty(desk.Keys());
        Assert.True(File.Exists(desk.Repo.Layout.RemovedFile(Guard, "21", ".final.png")));
        desk.Ok(desk.Studio.Undo(given.Move));
        Assert.Equal([21], desk.Seeds(Guard));
        Assert.Empty(Directory.GetFiles(desk.Repo.Layout.Removed, "*", SearchOption.AllDirectories));
    }

    [Fact]
    public async Task A_thing_that_may_have_several_takes_a_spare_as_a_further_picture_up_to_the_most_it_may_have()
    {
        await using var desk = new Desk();
        desk.Ok(desk.Studio.SetAside(Strike, 0, null, null));
        Said said = desk.Ok(desk.Studio.Give(StrikeSpare, "", 0, null, Lamp, 0, false));   // a card's picture for a piece of gear: the same shape
        Assert.Equal("Lamp has this picture now. It has 2 pictures now.", said.Message);
        Assert.Equal([41, 11], desk.Seeds(Lamp));
        desk.Ok(desk.Studio.Give("", Guard, 0, null, Lamp, 0, false));
        Said full = desk.Studio.Give("", Strike, 0, 12, Lamp, 0, false);
        Assert.False(full.Ok);
        Assert.Contains("that is the most it may have", full.Message);
        desk.Ok(desk.Studio.Give("", Strike, 0, 12, Lamp, 2, false));
        Assert.Equal([41, 12, 21], desk.Seeds(Lamp));
        Assert.Equal([StrikeSpare], desk.Keys());
        Whole(desk.Repo);
    }

    [Fact]
    public async Task Only_things_whose_pictures_have_the_same_shape_are_offered()
    {
        await using var desk = new Desk();
        desk.Ok(desk.Studio.SetAside(Strike, 0, null, null));
        JsonNode give = JsonNode.Parse(desk.Studio.GiveJson(StrikeSpare, "", 0, null)!)!;
        Assert.Equal(["card", "item"], give["classes"]!.AsArray().Select(c => (string)c!));
        Assert.Equal("Not offered: characters and enemies and places. Their pictures have another shape.", (string)give["not"]!);
        Said no = desk.Studio.Give(StrikeSpare, "", 0, null, "place/market-town", 0, false);
        Assert.Equal((false, "Market town cannot take this picture: its pictures have another shape."), (no.Ok, no.Message));
        Assert.Null(desk.Studio.GiveJson("card/card/strike__99", "", 0, null));
        Assert.Null(desk.Studio.GiveJson("", Axe, 0, null));
        foreach (Said bad in new[] { desk.Studio.Give(StrikeSpare, "", 0, null, "card/none", 0, false), desk.Studio.Give("x", "", 0, null, Axe, 0, false), desk.Studio.Give("", Guard, 0, null, Guard, 0, false),
                     desk.Studio.SetAside("card/unwritten", 0, null, null), desk.Studio.SetAside("card/none", 0, null, null), desk.Studio.RemoveSpare("x"), desk.Studio.NoteSpare("x", "", null, null), desk.Studio.Undo(77) })
            Assert.False(bad.Ok);
    }

    [Fact]
    public async Task A_square_card_of_the_first_version_can_go_to_a_wider_card_and_to_square_gear()
    {
        await using var desk = new Desk();
        // Since these pictures were painted, a card has become wider than high, as it has in the game.
        JsonNode style = JsonNode.Parse(Draw.Text(desk.Repo.Layout.StyleFile))!;
        style["classes"]!["card"]!["paint"] = J.PairOf(256, 192);
        style["classes"]!["card"]!["keep"] = J.PairOf(128, 96);
        File.WriteAllText(desk.Repo.Layout.StyleFile, style.ToJsonString());
        Assert.Equal(1, (int)desk.Row(Strike)["sh"]!);
        desk.Ok(desk.Studio.SetAside(Strike, 0, null, null));
        Assert.Equal([128, 128], desk.Spare(StrikeSpare)["w"] is { } w ? [(int)w, (int)desk.Spare(StrikeSpare)["h"]!] : []);
        desk.Ok(desk.Studio.Give(StrikeSpare, "", 0, null, "card/unwritten", 0, false));
        JsonNode picture = desk.Asset("card/unwritten")["pictures"]![0]!;
        Assert.Equal((128, 96), ((int)picture["w"]!, (int)picture["h"]!));   // cut from its original to the shape a card has now
        Assert.False((bool)picture["oldShape"]!);
        Assert.False((bool)picture["canRemake"]!);
    }

    [Fact]
    public async Task A_given_picture_is_never_marked_or_painted_over_because_its_prompt_is_another()
    {
        await using var desk = new Desk();
        desk.Ok(desk.Studio.Give("", Strike, 0, null, Guard, 1, false));
        Assert.Null(desk.Row(Guard)["pc"]);
        Assert.Null(desk.Row(Guard)["x"]);
        JsonNode picture = desk.Asset(Guard)["pictures"]![0]!;
        Assert.False((bool)picture["promptChanged"]!);
        Assert.Equal("Strike", (string)picture["paintedFor"]!);
        desk.Studio.PaintChanged("cards-common");
        Assert.Equal([11], desk.Seeds(Guard));
        // "Keep the whole picture" on and off again leaves the picture as it was cut for its new thing.
        string before = Draw.Hash(File.ReadAllBytes(desk.Repo.Layout.FinalFile(Guard)));
        desk.Ok(desk.Studio.KeepWhole(Guard, true));
        desk.Ok(desk.Studio.KeepWhole(Guard, false));
        Assert.Equal(before, Draw.Hash(File.ReadAllBytes(desk.Repo.Layout.FinalFile(Guard))));
        // Replaced by another choice, it is kept to choose from, and still not said to have an older prompt.
        desk.Ok(desk.Studio.Give("", Strike, 0, 12, "card/unwritten", 0, false));
        Whole(desk.Repo);
    }

    [Fact]
    public void A_picture_that_arrives_for_a_card_that_was_given_one_meanwhile_is_kept_to_choose_from()
    {
        using TestRepo repo = NewRepo();
        Library library = Filled(repo);
        library.Transfer([new Step(Place.Game(Strike, 1), Place.Spare(StrikeSpare))], repo.Data, "", 0);
        library.Transfer([new Step(Place.Game(Guard, 1), Place.Game(Strike, 1))], repo.Data, "", 0);
        Assert.Contains(11L, library.SeedsUsed(Strike));        // the painting on the shelf is still strike's: its seed is not used again
        Assert.Contains(21L, library.SeedsUsed(Guard));         // and so is the one another card has now
        Assert.Equal(0, library.Arrive(repo.Asset(Strike), repo.ClassOf(Strike), repo.Style.Trim, 13, 1, Draw.Painted(repo.ClassOf(Strike), 13), RecordFor(Strike, 13)));
        Assert.Contains(13L, library.Of(Strike).Candidates);
        Assert.Equal(21, (long)JsonNode.Parse(Draw.Text(repo.Layout.Records))!["pictures"]![Strike]!["seed"]!);
    }

    [Fact]
    public async Task Notes_the_wish_for_a_card_and_the_assistants_suggestions_live_in_the_list_and_survive_a_move_and_its_undoing()
    {
        await using var desk = new Desk();
        desk.Ok(desk.Studio.SetAside(Strike, 0, null, null));
        Assert.Contains("your assistant can read", desk.Ok(desk.Studio.NoteSpare(StrikeSpare, "  a blade in the rain\r\nat night ", true, "a card for the rain")).Message);
        JsonObject file = JsonNode.Parse(Draw.Text(desk.Repo.Layout.SpareList))!.AsObject(), entry = file["spares"]![StrikeSpare]!.AsObject();
        Assert.Equal(("a blade in the rain\nat night", true, "a card for the rain"), ((string)entry["note"]!, (bool)entry["makeCard"]!, (string)entry["makeCardNote"]!));
        // The assistant writes into the file while the program runs.
        entry["suggestions"] = JsonNode.Parse("""
            [ { "id": "card/unwritten", "why": "It rains there." }, { "newCard": "Rain on Iron", "does": "Deal 4 twice.", "why": "The blade shines." },
              { "id": "card/none", "why": "?" }, { "id": "place/market-town", "why": "wide" }, { "why": "no thing" }, 7 ]
            """);
        File.WriteAllText(desk.Repo.Layout.SpareList, file.ToJsonString());
        desk.New();
        JsonObject spare = desk.Spare(StrikeSpare);
        JsonArray told = spare["suggestions"]!.AsArray();
        Assert.Equal(4, told.Count);
        Assert.Equal(("card/unwritten", "It rains there."), ((string)told[0]!["id"]!, (string)told[0]!["why"]!));
        Assert.Equal(("Rain on Iron", "Deal 4 twice."), ((string)told[1]!["newCard"]!, (string)told[1]!["does"]!));
        Assert.NotNull(told[2]!["not"]);
        Assert.NotNull(told[3]!["not"]);
        // The thing it names shows it too, before anything the program found itself.
        JsonNode offered = desk.Asset("card/unwritten")["spares"]![0]!;
        Assert.Equal((StrikeSpare, "It rains there."), ((string)offered["key"]!, (string)offered["told"]!));

        Said given = desk.Ok(desk.Studio.Give(StrikeSpare, "", 0, null, "card/unwritten", 0, false));
        Assert.Empty(desk.Keys());
        desk.Ok(desk.Studio.Undo(given.Move));
        JsonObject again = JsonNode.Parse(Draw.Text(desk.Repo.Layout.SpareList))!["spares"]![StrikeSpare]!.AsObject();
        Assert.True(JsonNode.DeepEquals(entry, again), again.ToJsonString());
    }

    [Fact]
    public async Task The_last_moves_are_listed_with_whether_they_can_be_undone()
    {
        await using var desk = new Desk();
        desk.Ok(desk.Studio.SetAside(Strike, 0, null, null));
        desk.Ok(desk.Studio.Give("", Guard, 0, null, Strike, 0, false));
        JsonArray moves = desk.Shelf()["moves"]!.AsArray();
        Assert.Equal(["Strike got a picture that was painted for Guard", "Strike: a picture was set aside as spare"], moves.Select(m => (string)m!["said"]!));
        Assert.Null(moves[0]!["not"]);
        Assert.Equal("Strike has another picture in that place now, so this cannot be undone. Set that one aside first.", (string)moves[1]!["not"]!);
        Assert.Equal((false, (string)moves[1]!["not"]!), (desk.Studio.Undo(1) is var no && no.Ok, no.Message));
        desk.New();   // the moves are remembered when the program is started again
        desk.Ok(desk.Studio.Undo(2));
        desk.Ok(desk.Studio.Undo(1));
        Assert.Equal([11, 21], desk.Seeds(Strike).Concat(desk.Seeds(Guard)));
    }

    [Fact]
    public async Task A_spare_nobody_wants_goes_to_the_removed_folder_and_comes_back()
    {
        await using var desk = new Desk();
        desk.Ok(desk.Studio.SetAside(Strike, 0, null, null));
        desk.Ok(desk.Studio.NoteSpare(StrikeSpare, "not good", null, null));
        Said said = desk.Ok(desk.Studio.RemoveSpare(StrikeSpare));
        Assert.Empty(desk.Keys());
        Assert.True(File.Exists(desk.Repo.Layout.RemovedFile(Strike, "11", ".png")));
        desk.Ok(desk.Studio.Undo(said.Move));
        Assert.Equal("not good", (string)desk.Spare(StrikeSpare)["note"]!);
    }

    [Fact]
    public async Task Opening_a_folder_without_spares_writes_nothing_of_them()
    {
        await using var desk = new Desk();
        SortedDictionary<string, string> before = Everything(desk.Repo);
        desk.New();
        foreach (string text in new[] { desk.Studio.StateJson(), desk.Studio.SparesJson(), desk.Studio.AssetJson(Axe)! }) Assert.NotEmpty(text);
        Assert.Equal(before, Everything(desk.Repo));
        Assert.False(Directory.Exists(desk.Repo.Layout.Spare));
        Assert.Null(desk.Asset(Axe)["spares"]!.AsArray().FirstOrDefault());
    }
}
