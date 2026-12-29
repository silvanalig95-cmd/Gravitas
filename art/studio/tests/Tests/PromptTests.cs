using System.Diagnostics;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio.Tests;

public class PromptTests
{
    [Fact]
    public void A_prompt_is_the_trigger_the_frame_the_mood_the_world_and_the_edge()
    {
        using var repo = new TestRepo();
        string built = PromptText.Build(repo.Style, repo.ClassOf("card/strike"), repo.Data.Prompt("card/strike")!);
        Assert.Equal($"{TestRepo.Trigger} A close view of a sword that cuts, over churned mud. It is large. Sudden. {TestRepo.World} {TestRepo.Edge}", built);
    }

    [Fact]
    public void A_class_without_a_setting_in_its_frame_takes_none()
    {
        using var repo = new TestRepo();
        string built = PromptText.Build(repo.Style, repo.ClassOf("place/market-town"), repo.Data.Prompt("place/market-town")!);
        Assert.Equal($"{TestRepo.Trigger} A wide view of a quiet place: a market square under a low grey sky. Busy and wary. {TestRepo.World} {TestRepo.Edge}", built);
        Assert.Null(PromptText.Problem(repo.ClassOf("place/market-town"), repo.Data.Prompt("place/market-town")));
    }

    /// <summary>
    /// The proof that the program sends what the prompt writers checked: for every prompt in the real repository, the
    /// text the program builds is the text "node check-prompts.js --show" prints.
    /// </summary>
    [Fact]
    public void Every_written_prompt_is_built_as_check_prompts_js_builds_it()
    {
        string dataFolder = Path.Combine(TestRepo.RealRepo, "art", "studio", "data");
        var start = new ProcessStartInfo("node") { RedirectStandardOutput = true, RedirectStandardError = true, WorkingDirectory = dataFolder };
        start.ArgumentList.Add(Path.Combine(dataFolder, "check-prompts.js"));
        start.ArgumentList.Add("--show");
        using Process node = Process.Start(start)!;
        string shown = node.StandardOutput.ReadToEnd();
        node.WaitForExit();

        // The checker ends with one line that counts what it printed. Without that line its output was cut off, and
        // the comparison would cover only the prompts that came through before.
        Match closing = Regex.Match(shown.TrimEnd(), @"\n(\d+) prompts written, (\d+) missing, \d+ faults\.$");
        Assert.True(closing.Success, $"The output of check-prompts.js --show does not end with its closing line, so it is not whole. It has {shown.Length} characters and ends: {shown[Math.Max(0, shown.Length - 200)..]}");
        int said = int.Parse(closing.Groups[1].Value), saidMissing = int.Parse(closing.Groups[2].Value);

        // "  <id>  [<w>x<h>]" and on the next line, after four spaces, the prompt.
        var expected = new Dictionary<string, (string Size, string Prompt)>();
        string[] lines = shown.Split('\n');
        for (int i = 0; i + 1 < lines.Length; i++)
            if (Regex.Match(lines[i], @"^  (\S+)  \[(\d+x\d+)\]$") is { Success: true } m && lines[i + 1].StartsWith("    ", StringComparison.Ordinal))
                expected[m.Groups[1].Value] = (m.Groups[2].Value, lines[i + 1][4..]);
        // every prompt the checker says it printed was read here: none was lost on the way
        Assert.Equal(said, expected.Count);

        var data = new StudioData(new Layout(TestRepo.RealRepo));
        data.Refresh();
        Assert.Empty(data.Problems);
        // the checker and the program read the same list of pictures and the same prompt files
        Assert.Equal(data.Assets.Count, said + saidMissing);
        List<Asset> written = data.Assets.Where(a => data.FilePrompt(a.Id) != null).ToList();
        Assert.Equal(said, written.Count);
        Assert.True(written.Count >= 5, $"Only {written.Count} prompts are written; the comparison needs several.");

        int compared = 0, perShot = 0;
        var classes = new HashSet<string>(StringComparer.Ordinal);
        foreach (Asset asset in written)
        {
            Assert.True(expected.TryGetValue(asset.Id, out var want), $"check-prompts.js --show did not print the prompt of {asset.Id}.");
            PictureClass cls = data.ClassOf(asset)!;
            PromptEntry prompt = data.FilePrompt(asset.Id)!;
            Assert.Equal(want.Size, $"{cls.PaintW}x{cls.PaintH}");
            // A prompt that lacks a text cannot be sent by the program; the checker prints it with the gap and calls it a fault.
            if (PromptText.Problem(cls, prompt) != null) continue;
            Assert.Equal(want.Prompt, PromptText.Build(data.Style!, cls, prompt));
            compared++;
            classes.Add(asset.Class);
            if (prompt.Shot != null && cls.Shots.Any(s => s.Id == prompt.Shot)) perShot++;
        }
        // Every prompt that is written and whole was compared: all of the list, when all of it is written.
        Assert.Equal(written.Count(a => PromptText.Problem(data.ClassOf(a), data.FilePrompt(a.Id)) == null), compared);
        Assert.True(compared >= written.Count - 5, $"Only {compared} of {written.Count} written prompts are whole enough to be compared.");
        // The comparison reaches every class that has prompts, the cards among them, and prompts that name a kind of picture.
        Assert.Equal(written.Select(a => a.Class).Distinct().Order(StringComparer.Ordinal), classes.Order(StringComparer.Ordinal));
        if (written.Any(a => data.FilePrompt(a.Id)!.Shot != null)) Assert.True(perShot > 0, "No prompt with a kind of picture was compared.");
    }

    [Fact]
    public void The_sizes_of_a_class_are_those_of_style_json()
    {
        var data = new StudioData(new Layout(TestRepo.RealRepo));
        data.Refresh();
        JsonNode style = JsonNode.Parse(File.ReadAllText(Path.Combine(TestRepo.RealRepo, "art", "studio", "data", "style.json")))!;
        foreach ((string id, JsonNode? cls) in style["classes"]!.AsObject())
        {
            PictureClass read = data.Style!.Classes[id];
            Assert.Equal(((int)cls!["paint"]![0]!, (int)cls["paint"]![1]!), (read.PaintW, read.PaintH));
            Assert.Equal(((int)cls["keep"]![0]!, (int)cls["keep"]![1]!), (read.KeepW, read.KeepH));
            Assert.Equal((double)cls["inset"]!, read.Inset);
        }
        Assert.Equal((double)style["trim"]!["search"]!, data.Style!.Trim!.Search);
        Assert.Equal((int)style["trim"]!["extra"]!, data.Style.Trim.Extra);
    }

    [Theory]
    [InlineData("a {subject} b {subject}", "{subject}", "X", "a X b {subject}")]            // the first place only
    [InlineData("a {subject} b", "{subject}", "cost $$5", "a cost $5 b")]
    [InlineData("a {subject} b", "{subject}", "<$&>", "a <{subject}> b")]
    [InlineData("a {subject} b", "{subject}", "<$`>", "a <a > b")]
    [InlineData("a {subject} b", "{subject}", "<$'>", "a < b> b")]
    [InlineData("a {subject} b", "{subject}", "5$ and $1", "a 5$ and $1 b")]
    [InlineData("no place for it", "{setting}", "X", "no place for it")]
    public void Texts_are_set_in_as_JavaScript_replace_sets_them_in(string text, string search, string replacement, string expected) =>
        Assert.Equal(expected, PromptText.JsReplace(text, search, replacement));

    [Fact]
    public void A_picture_without_a_prompt_says_so()
    {
        using var repo = new TestRepo();
        Assert.Null(repo.Data.Prompt("card/unwritten"));
        Assert.Equal("No prompt has been written for this picture yet.", PromptText.Problem(repo.ClassOf("card/unwritten"), repo.Data.Prompt("card/unwritten")));
        Assert.Contains("the setting is missing", PromptText.Problem(repo.ClassOf("card/strike"), new PromptEntry("a sword", " ", "Sudden.", "a.json")));
        Assert.Contains("the subject and the mood are missing", PromptText.Problem(repo.ClassOf("place/market-town"), new PromptEntry("", null, null, "a.json")));
    }

    [Fact]
    public void A_change_on_the_page_wins_and_is_kept_in_prompts_edited_json()
    {
        using var repo = new TestRepo();
        repo.Data.SaveEdit(repo.Asset("card/strike"), "a sword that falls", "over churned mud", "Sudden.");
        repo.Data.Refresh();

        PromptEntry now = repo.Data.Prompt("card/strike")!;
        Assert.Equal(("a sword that falls", StudioData.Edited), (now.Subject, now.From));
        Assert.Equal("a sword that cuts", repo.Data.FilePrompt("card/strike")!.Subject);

        // The file has the shape of a prompt file, so it can be read by the same means.
        JsonObject file = JsonNode.Parse(File.ReadAllText(repo.Layout.EditedPrompts))!.AsObject();
        Assert.Equal("a sword that falls", (string)file["card/strike"]!["subject"]!);
        Assert.Equal("over churned mud", (string)file["card/strike"]!["setting"]!);
        Assert.Equal("Sudden.", (string)file["card/strike"]!["mood"]!);
        Assert.All(file.Select(p => p.Key), key => Assert.True(key.StartsWith('_') || key == "card/strike"));

        // A second program on the same files reads the change.
        var other = new StudioData(repo.Layout);
        other.Refresh();
        Assert.Equal("a sword that falls", other.Prompt("card/strike")!.Subject);

        // Putting the written text back takes the entry out again.
        repo.Data.SaveEdit(repo.Asset("card/strike"), "a sword that cuts", "over churned mud", "Sudden.");
        repo.Data.Refresh();
        Assert.Equal("a.json", repo.Data.Prompt("card/strike")!.From);
        Assert.Null(JsonNode.Parse(File.ReadAllText(repo.Layout.EditedPrompts))!["card/strike"]);
    }

    [Fact]
    public void A_prompt_can_be_written_on_the_page_for_a_picture_that_has_none()
    {
        using var repo = new TestRepo();
        repo.Data.SaveEdit(repo.Asset("card/unwritten"), "a thing", "in a place", "Calm.");
        repo.Data.Refresh();
        Assert.Null(PromptText.Problem(repo.ClassOf("card/unwritten"), repo.Data.Prompt("card/unwritten")));
    }

    [Fact]
    public void A_prompt_file_that_is_half_written_keeps_the_prompts_it_had()
    {
        using var repo = new TestRepo();
        string file = Path.Combine(repo.Layout.PromptsFolder, "a.json");
        string whole = File.ReadAllText(file);
        File.WriteAllText(file, whole[..(whole.Length / 2)]);
        repo.Data.Refresh();
        Assert.Equal("a sword that cuts", repo.Data.Prompt("card/strike")!.Subject);
        Assert.Contains(repo.Data.Problems, p => p.Contains("a.json"));

        File.WriteAllText(file, whole.Replace("a sword that cuts", "a sword that bites"));
        repo.Data.Refresh();
        Assert.Equal("a sword that bites", repo.Data.Prompt("card/strike")!.Subject);
        Assert.Empty(repo.Data.Problems);
    }

    [Fact]
    public void A_later_prompt_file_wins_and_names_that_begin_with_an_underscore_are_notes()
    {
        using var repo = new TestRepo();
        File.WriteAllText(Path.Combine(repo.Layout.PromptsFolder, "b.json"), """{ "_about": { "subject": "x" }, "card/guard": { "subject": "a wall of shields", "setting": "at a ford", "mood": "Grim." } }""");
        repo.Data.Refresh();
        Assert.Equal(("a wall of shields", "b.json"), (repo.Data.Prompt("card/guard")!.Subject, repo.Data.Prompt("card/guard")!.From));
        Assert.Null(repo.Data.Prompt("_about"));
    }
}
