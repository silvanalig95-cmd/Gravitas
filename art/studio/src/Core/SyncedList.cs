using System.Text.Json;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// A list in the repository that two computers may both change. git joins what they did, and where it cannot, it leaves both versions in the file, with
/// marks between them. Such a file is still read: the two versions are joined here, so that nothing either computer noted is lost.
/// </summary>
internal sealed class SyncedList(string path)
{
    private static readonly JsonDocumentOptions Lenient = new() { AllowTrailingCommas = true, AllowDuplicateProperties = false };
    private DateTime read = DateTime.MinValue;

    public string Path => path;
    public JsonObject All { get; private set; } = [];
    public bool There { get; private set; }
    /// <summary>The file cannot be read, not even as two versions. Nothing is written over it then.</summary>
    public bool Broken { get; private set; }
    /// <summary>The last reading found two versions and joined them.</summary>
    public bool WasTwo { get; private set; }

    /// <summary>Reads the file again when it has changed. True when it was read.</summary>
    public bool Refresh()
    {
        bool there = File.Exists(path);
        DateTime now = there ? File.GetLastWriteTimeUtc(path) : DateTime.MinValue.AddTicks(1);
        if (now == read) return false;
        string text;
        try { text = there ? File.ReadAllText(path) : "{}"; }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return false; }   // another program holds it: the next look reads it
        read = now;
        There = there;
        JsonObject? one = Parse(text), two = one == null ? Joined(text) : null;
        WasTwo = two != null;
        Broken = one == null && two == null;
        All = one ?? two ?? [];
        return true;
    }

    public void Save(JsonObject all)
    {
        J.WriteFile(path, J.Text(all, indented: true) + "\n");
        All = all;
        There = true;
        WasTwo = false;
        read = File.GetLastWriteTimeUtc(path);
    }

    private static JsonObject? Parse(string text)
    {
        try { return JsonNode.Parse(text, documentOptions: Lenient) as JsonObject; }
        catch (JsonException) { return null; }
    }

    /// <summary>Whether a file holds what git leaves where it could not join two versions.</summary>
    public static bool HasMarks(string text) => text.Split('\n').Any(l => l.StartsWith("<<<<<<<", StringComparison.Ordinal));

    /// <summary>The two versions of a file with conflict marks, joined. Null when there are no marks, or a version does not read.</summary>
    internal static JsonObject? Joined(string text)
    {
        if (!HasMarks(text)) return null;
        var sides = new[] { new List<string>(), new List<string>() };
        int side = -1;   // -1: in both; 0: this computer's; 1: the other's; 2: what both began from
        foreach (string line in text.ReplaceLineEndings("\n").Split('\n'))
        {
            if (line.StartsWith("<<<<<<<", StringComparison.Ordinal)) side = 0;
            else if (side >= 0 && line.StartsWith("|||||||", StringComparison.Ordinal)) side = 2;
            else if (side >= 0 && line.StartsWith("=======", StringComparison.Ordinal)) side = 1;
            else if (side >= 0 && line.StartsWith(">>>>>>>", StringComparison.Ordinal)) side = -1;
            else if (side < 0) { sides[0].Add(line); sides[1].Add(line); }
            else if (side < 2) sides[side].Add(line);
        }
        return Parse(string.Join('\n', sides[0])) is { } mine && Parse(string.Join('\n', sides[1])) is { } theirs ? (JsonObject)Join(mine, theirs)! : null;
    }

    /// <summary>What stands in only one version is kept. Where both say something else about the same thing, this computer's version holds.</summary>
    private static JsonNode? Join(JsonNode? mine, JsonNode? theirs)
    {
        if (mine is JsonObject a && theirs is JsonObject b)
        {
            var all = new JsonObject();
            foreach ((string key, JsonNode? v) in a) all[key] = b.ContainsKey(key) ? Join(v, b[key]) : v?.DeepClone();
            foreach ((string key, JsonNode? v) in b) if (!a.ContainsKey(key)) all[key] = v?.DeepClone();
            return all;
        }
        if (mine is JsonArray x && theirs is JsonArray y)
        {
            var all = new JsonArray();
            foreach (JsonNode? v in x) all.Put(y.FirstOrDefault(o => NameOf(o) == NameOf(v)) is { } same ? Join(v, same) : v?.DeepClone());
            foreach (JsonNode? v in y) if (!x.Any(o => NameOf(o) == NameOf(v))) all.Put(v?.DeepClone());
            return all;
        }
        return mine?.DeepClone();
    }

    /// <summary>What an entry of a list is known by: its number, its id, or itself.</summary>
    private static string NameOf(JsonNode? entry) => (entry.At("take") ?? entry.At("id") ?? entry)?.ToJsonString() ?? "";
}
