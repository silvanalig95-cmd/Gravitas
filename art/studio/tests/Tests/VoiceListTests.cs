namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// The list of recordings the game reads (sound/voices/manifest.js). Every start of the program looks at it, also on a computer on which
/// the game is only played: there it must stay as it came with the sync, as long as it serves, or the next sync ends in a conflict.
/// </summary>
public class VoiceListTests
{
    private const string Head = "window.GRAVITAS_VOICES = {\"v\":1,\"speakers\":{\n";

    /// <summary>A repository with two speakers. Said now: a1 and b2 by the crone, c3 by the wight. Recorded: those, and "old1", which the crone no longer says.</summary>
    private static TestRepo Repo(string list)
    {
        var repo = new TestRepo();
        string At(params string[] parts) { string p = Path.Combine([repo.Root, .. parts]); Directory.CreateDirectory(Path.GetDirectoryName(p)!); return p; }
        File.WriteAllText(At("design", "voices", "lines.json"), """
            { "speakers": [ { "id": "hero/crone", "name": "The Crone", "lines": [["a1","start","One.",""],["b2","start","Two.",""]] }, { "id": "foe/wight", "name": "The Wight", "lines": [["c3","start","Three.",""]] } ] }
            """);
        foreach (string file in new[] { "hero/crone/a1", "hero/crone/b2", "hero/crone/old1", "foe/wight/c3" }) File.WriteAllBytes(At(["sound", "voices", .. (file + ".opus").Split('/')]), [1, 2, 3]);
        File.WriteAllText(At("sound", "voices", "hero", "crone", "made.json"), """{ "a1": { "take": 1, "seconds": 1.5 }, "b2": { "take": 1, "seconds": 2 }, "old1": { "take": 1, "seconds": 3 } }""");
        File.WriteAllText(At("sound", "voices", "foe", "wight", "made.json"), """{ "c3": { "take": 1, "seconds": 2.25 } }""");
        File.WriteAllText(At("sound", "voices", "manifest.js"), list);
        return repo;
    }

    private static async Task<string> AfterAStart(string list, Action<string>? before = null)
    {
        using TestRepo repo = Repo(list);
        before?.Invoke(repo.Root);
        await using (new Voices(repo.Root, repo.NewOwnFolder(), new Tuning())) { }
        return File.ReadAllText(Path.Combine(repo.Root, "sound", "voices", "manifest.js"));
    }

    private const string Right = Head + "\"hero/crone\":{\"a1\":1.5,\"b2\":2},\n\"foe/wight\":{\"c3\":2.25},\n}};\n";
    private const string WithOld = Head + "\"hero/crone\":{\"a1\":1.5,\"b2\":2,\"old1\":3},\n\"foe/wight\":{\"c3\":2.25},\n}};\n";

    [Fact]
    public async Task The_right_list_stays() => Assert.Equal(Right, await AfterAStart(Right));

    [Fact]
    public async Task A_list_that_still_names_a_line_no_longer_said_stays() => Assert.Equal(WithOld, await AfterAStart(WithOld));

    [Fact]
    public async Task Line_ends_of_Windows_are_no_change()
    {
        string windows = WithOld.Replace("\n", "\r\n");
        Assert.Equal(windows, await AfterAStart(windows));
    }

    [Fact]
    public async Task A_recording_whose_file_is_gone_leaves_the_list() =>
        Assert.Equal(Right, await AfterAStart(WithOld, root => File.Delete(Path.Combine(root, "sound", "voices", "hero", "crone", "old1.opus"))));

    [Theory]
    [InlineData(Head + "\"hero/crone\":{\"a1\":1.5},\n\"foe/wight\":{\"c3\":2.25},\n}};\n")]                                                        // one is missing
    [InlineData(Head + "\"hero/crone\":{\"a1\":1.5,\"b2\":2,\"old1\":3},\n}};\n")]                                                                  // a speaker is missing
    [InlineData(Head + "\"hero/crone\":{\"a1\":9,\"b2\":2},\n\"foe/wight\":{\"c3\":2.25},\n}};\n")]                                                 // another length
    [InlineData(Head + "\"hero/crone\":{\"a1\":1.5},\n\"hero/crone\":{\"a1\":1.5,\"b2\":2},\n\"foe/wight\":{\"c3\":2.25},\n}};\n")]                 // both sides of a sync
    [InlineData(Head + "<<<<<<< HEAD\n\"hero/crone\":{\"a1\":1.5},\n=======\n\"hero/crone\":{\"a1\":1.5,\"b2\":2},\n>>>>>>> origin\n}};\n")]       // a conflict left open
    [InlineData(Head + "\"hero/crone\":{\"a1\":1.5,\"b2\":2},\n\"foe/wight\":{\"c3\":2.25},\n\"../x\":{\"y\":1},\n}};\n")]                          // what nobody wrote
    [InlineData("")]
    public async Task Any_other_list_is_written_anew(string list) => Assert.Equal(Right, await AfterAStart(list));
}
