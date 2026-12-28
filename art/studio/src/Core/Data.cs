using System.Text;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>One picture the game needs. Its id is "&lt;kind&gt;/&lt;the game's id&gt;" and names its file.</summary>
public sealed record Asset(string Id, string Class, string Group, string Name, JsonNode? Facts);

/// <summary>A class of pictures: how it is asked for, the size ComfyUI paints and the size the game keeps. All of it comes from style.json.</summary>
public sealed record PictureClass(string Id, string Label, int PaintW, int PaintH, int KeepW, int KeepH, string Frame, double Inset)
{
    public bool NeedsSetting => Frame.Contains("{setting}", StringComparison.Ordinal);
}

/// <summary>The style LoRA. Its strength is kept as it is written, so that it is sent as it is written.</summary>
public sealed record Lora(string Name, JsonNode Strength, string Trigger, string Page);

/// <summary>The numbers of the frame trimming (style.json, "trim"). Core/Frames.cs says what each means.</summary>
public sealed record TrimSettings(double Search, double Flat, double Same, int Min, double Step, double Share, double PairShare, int Extra);

public sealed record Style(string Model, Lora Lora, string World, string Edge, IReadOnlyDictionary<string, PictureClass> Classes, TrimSettings? Trim);

/// <summary>The three texts of a picture. From says where they stand: the name of a prompt file, or "edited".</summary>
public sealed record PromptEntry(string? Subject, string? Setting, string? Mood, string From);

public sealed record Group(string Id, string Label, string Class, IReadOnlyList<Asset> Assets);

/// <summary>
/// What art/studio/data holds: the list of pictures, the style, and the prompts. Other people write these files while
/// the program runs, so they are read again whenever one of them has changed. A prompt file that does not read (it
/// is half written, or has a comma too many) keeps the prompts it had the last time it did.
/// </summary>
public sealed class StudioData(Layout layout)
{
    public const string Edited = "edited";
    private static readonly UTF8Encoding Utf8 = new(false);

    private string seenFiles = "";
    private readonly Dictionary<string, JsonObject> lastGood = new(StringComparer.Ordinal);
    private Dictionary<string, Asset> byId = new(StringComparer.Ordinal);
    private Dictionary<string, PromptEntry> fromFiles = new(StringComparer.Ordinal);
    private Dictionary<string, PromptEntry> edited = new(StringComparer.Ordinal);

    public IReadOnlyList<Asset> Assets { get; private set; } = [];
    public IReadOnlyList<Group> Groups { get; private set; } = [];
    public Style? Style { get; private set; }

    /// <summary>What is wrong with the files, in plain words. Empty when all is well.</summary>
    public IReadOnlyList<string> Problems { get; private set; } = [];

    /// <summary>Rises whenever the files were read again.</summary>
    public int Version { get; private set; }

    public Asset? Find(string id) => byId.GetValueOrDefault(id);
    public bool Knows(string id) => byId.ContainsKey(id);
    public PictureClass? ClassOf(Asset asset) => Style?.Classes.GetValueOrDefault(asset.Class);

    /// <summary>The prompt of a picture: what the designer changed on the page wins over the prompt files.</summary>
    public PromptEntry? Prompt(string id) => edited.GetValueOrDefault(id) ?? fromFiles.GetValueOrDefault(id);
    public PromptEntry? FilePrompt(string id) => fromFiles.GetValueOrDefault(id);

    /// <summary>Reads the files again if one of them changed. Says whether it did.</summary>
    public bool Refresh()
    {
        string now = FilesNow();
        if (now == seenFiles && Version > 0) return false;
        seenFiles = now;
        Version++;
        var problems = new List<string>();
        ReadAssets(problems);
        Style = ReadStyle(problems);
        fromFiles = ReadPromptFiles(problems);
        edited = ReadPrompts(layout.EditedPrompts, "prompts-edited.json", Edited, problems) ?? new(StringComparer.Ordinal);
        Problems = problems;
        return true;
    }

    private IEnumerable<string> PromptFiles() =>
        Directory.Exists(layout.PromptsFolder)
            ? Directory.GetFiles(layout.PromptsFolder, "*.json").OrderBy(Path.GetFileName, StringComparer.Ordinal)
            : [];

    private string FilesNow()
    {
        var text = new StringBuilder();
        foreach (string file in new[] { layout.AssetsFile, layout.StyleFile, layout.EditedPrompts }.Concat(PromptFiles()))
        {
            var info = new FileInfo(file);
            text.Append(file).Append('|').Append(info.Exists ? info.Length : -1).Append('|').Append(info.Exists ? info.LastWriteTimeUtc.Ticks : 0).Append('\n');
        }
        return text.ToString();
    }

    private void ReadAssets(List<string> problems)
    {
        var list = new List<Asset>();
        var ids = new Dictionary<string, Asset>(StringComparer.Ordinal);
        if (!File.Exists(layout.AssetsFile))
            problems.Add($"The list of pictures was not found: {layout.AssetsFile}. Sync the repository with GitHub Desktop, then start the program again.");
        else if (J.ReadFile(layout.AssetsFile).At("assets") is not JsonArray rows)
            problems.Add("The list of pictures (art/studio/data/assets.json) does not read as JSON, so no pictures are shown. The file comes with the repository: sync again, or ask for it to be written anew.");
        else
        {
            foreach (JsonNode? row in rows)
            {
                string? id = row.Str("id"), cls = row.Str("class"), group = row.Str("group");
                if (id == null || cls == null || group == null || !Layout.IsId(id) || ids.ContainsKey(id))
                {
                    problems.Add($"An entry of assets.json was left out, because its id cannot name a file or stands twice: {id ?? "(no id)"}.");
                    continue;
                }
                var asset = new Asset(id, cls, group, row.Str("name") ?? id, row.At("facts")?.DeepClone());
                list.Add(asset);
                ids[id] = asset;
            }
        }
        Assets = list;
        byId = ids;
        Groups = list.GroupBy(a => a.Group).Select(g => new Group(g.Key, GroupLabel(g.Key, g.ToList()), g.First().Class, g.ToList())).ToList();
    }

    /// <summary>The name of a group as the page shows it. The groups of cards are named after their school.</summary>
    private static string GroupLabel(string id, List<Asset> assets) => id switch
    {
        "characters" => "Characters",
        "enemies" => "Enemies",
        "followers" => "Followers",
        "gear" => "Gear",
        "places" => "Places",
        "grounds" => "Fight grounds",
        "cards-common" => "Cards: common",
        "cards-bound" => "Cards: bound to gear and followers",
        _ when id.StartsWith("cards-", StringComparison.Ordinal) =>
            "Cards: " + (assets.Select(a => a.Facts.Str("school")).Distinct().ToList() is [{ Length: > 0 } school] ? school : id["cards-".Length..]),
        _ => char.ToUpperInvariant(id[0]) + id[1..],
    };

    private Style? ReadStyle(List<string> problems)
    {
        if (!File.Exists(layout.StyleFile))
        {
            problems.Add($"The style of the pictures was not found: {layout.StyleFile}. Nothing can be painted without it.");
            return null;
        }
        JsonNode? file = J.ReadFile(layout.StyleFile);
        JsonNode? lora = file.At("lora");
        if (file.At("classes") is not JsonObject classRows || lora.Str("name") is not { } loraName || lora.At("strength") is not { } strength)
        {
            problems.Add("The style of the pictures (art/studio/data/style.json) does not read, or names no LoRA or no classes. Nothing can be painted until it does.");
            return null;
        }
        var classes = new Dictionary<string, PictureClass>(StringComparer.Ordinal);
        foreach ((string id, JsonNode? row) in classRows)
        {
            if (J.Pair(row.At("paint")) is not { } paint || J.Pair(row.At("keep")) is not { } keep || row.Str("frame") is not { } frame
                || paint.A < 16 || paint.B < 16 || keep.A < 16 || keep.B < 16)
            {
                problems.Add($"The class '{id}' of style.json has no frame, or no size to paint or to keep. Its pictures cannot be painted.");
                continue;
            }
            classes[id] = new PictureClass(id, row.Str("label") ?? id, paint.A, paint.B, keep.A, keep.B, frame, Math.Clamp(row.Num("inset", 0), 0, 0.4));
        }
        TrimSettings? trim = null;
        if (file.At("trim") is JsonObject t)
            trim = new TrimSettings(t.Num("search", .14), t.Num("flat", 5), t.Num("same", 5), (int)t.Num("min", 6), t.Num("step", 2.5), t.Num("share", .6), t.Num("pairShare", .35), (int)t.Num("extra", 4));
        return new Style(file.Str("model") ?? "", new Lora(loraName, strength.DeepClone(), lora.Str("trigger") ?? "", lora.Str("page") ?? ""),
            file.Str("world") ?? "", file.Str("edge") ?? "", classes, trim);
    }

    /// <summary>The prompt files in the order of their names; a later file wins, as in check-prompts.js.</summary>
    private Dictionary<string, PromptEntry> ReadPromptFiles(List<string> problems)
    {
        var all = new Dictionary<string, PromptEntry>(StringComparer.Ordinal);
        foreach (string file in PromptFiles())
        {
            string name = Path.GetFileName(file);
            if (ReadPrompts(file, "prompts/" + name, name, problems) is not { } entries) continue;
            foreach ((string id, PromptEntry entry) in entries) all[id] = entry;
        }
        return all;
    }

    private Dictionary<string, PromptEntry>? ReadPrompts(string file, string shown, string from, List<string> problems)
    {
        if (!File.Exists(file)) return null;
        JsonObject? rows = null;
        try { rows = J.Parse(File.ReadAllText(file, Utf8)) as JsonObject; }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
        if (rows != null) lastGood[file] = rows;
        else if (lastGood.TryGetValue(file, out rows))
            problems.Add($"The file {shown} does not read as JSON at the moment (it may be half written). Its prompts are used as they were when it last did.");
        else
        {
            problems.Add($"The file {shown} does not read as JSON, so its prompts are not used. A comma too many or a missing quotation mark is the usual cause.");
            return null;
        }
        var entries = new Dictionary<string, PromptEntry>(StringComparer.Ordinal);
        foreach ((string id, JsonNode? row) in rows)
        {
            if (id.StartsWith('_') || row is not JsonObject) continue;
            entries[id] = new PromptEntry(row.Str("subject"), row.Str("setting"), row.Str("mood"), from);
        }
        return entries;
    }

    /// <summary>
    /// Keeps a prompt the designer changed on the page: it is written to prompts-edited.json, which is committed, so
    /// the change reaches whoever writes the prompt files. A text set back to what the prompt files say leaves no entry.
    /// </summary>
    public void SaveEdit(Asset asset, string subject, string setting, string mood)
    {
        bool needsSetting = ClassOf(asset)?.NeedsSetting ?? true;
        var entry = new PromptEntry(subject.Trim(), needsSetting ? setting.Trim() : null, mood.Trim(), Edited);
        PromptEntry? file = fromFiles.GetValueOrDefault(asset.Id);
        bool same = file != null && file.Subject == entry.Subject && file.Mood == entry.Mood && (file.Setting ?? "") == (entry.Setting ?? "");
        if (same) edited.Remove(asset.Id);
        else edited[asset.Id] = entry;

        var rows = new JsonObject
        {
            ["_note"] = "Prompts changed on the page of Gravitas Art Studio. An entry here wins over the files in prompts/. Same shape as those files.",
        };
        foreach ((string id, PromptEntry e) in edited.OrderBy(p => p.Key, StringComparer.Ordinal))
        {
            var row = new JsonObject { ["subject"] = e.Subject };
            if (!string.IsNullOrEmpty(e.Setting)) row["setting"] = e.Setting;
            row["mood"] = e.Mood;
            rows[id] = row;
        }
        if (edited.Count == 0 && !File.Exists(layout.EditedPrompts)) return;
        J.WriteFile(layout.EditedPrompts, J.Text(rows, indented: true) + "\n");
        seenFiles = "";   // read again at the next look
    }
}
