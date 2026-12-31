using System.Globalization;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio;

/// <summary>
/// What earlier versions left on a computer. Until 0.7.0 the page had ComfyUI generate sounds. The game no longer uses them: they lie in sound/takes, and the page offers to
/// remove them for good. sound/takes/voices belongs to the page Voices and is never looked at here.
/// </summary>
public sealed partial class Sounds
{
    /// <summary>As a file is called in the folder of the takes, and with a number behind it where the name was taken.</summary>
    [GeneratedRegex(@"^([a-z0-9]+(?:-[a-z0-9]+)*__(0|[1-9][0-9]{0,2}))(-[0-9a-z]+)?\z")]
    private static partial Regex OldShape();

    private string Incoming => Path.Combine(folder, "incoming");
    private string WordsFile => Path.Combine(folder, "words.json");

    private static bool ByPeople(JsonNode? record) => record.Str("way") is Recorded or Own;
    private static bool WasGenerated(JsonNode? record) => !ByPeople(record) && (J.AsWhole(record.At("take")) ?? 0) <= LastGenerated;

    /// <summary>Notes with its record what lies in the folder of the takes.</summary>
    private void NoteTake(string name, JsonObject record)
    {
        JsonObject all = J.ReadFile(TakesFile) as JsonObject ?? [];
        all[name] = record.DeepClone();
        J.WriteFile(TakesFile, J.Text(all, indented: true) + "\n");
    }

    /// <summary>
    /// The first start after an earlier version. A generated sound that is still among the recordings of the game leaves them. A recording that was taken out in an
    /// earlier version, and lies in sound/takes since, goes back to the others, switched off.
    /// </summary>
    private void TakeOver()
    {
        // While the records cannot be read, nobody knows what was generated.
        if (picks.Broken || list.Count == 0) return;
        int left = 0, back = 0;
        try
        {
            if (Directory.Exists(Picked))
                foreach (string file in Directory.GetFiles(Picked).Where(f => Path.GetExtension(f) is ".flac" or ".opus").ToList())
                {
                    string name = Path.GetFileNameWithoutExtension(file);
                    if (NumberedShape().Match(name) is not { Success: true } m || int.Parse(m.Groups[2].ValueSpan, CultureInfo.InvariantCulture) > LastGenerated || ByPeople(RecordIn(picks.All, name))) continue;
                    string to = Path.Combine(Takes, Path.GetFileName(file));
                    if (File.Exists(to)) File.Delete(file);
                    else { Directory.CreateDirectory(Takes); File.Move(file, to); }
                    if (RecordIn(picks.All, name) is { } r) NoteTake(name, r);
                    records.Remove(name);
                    left++;
                }
            if (Directory.Exists(Takes) && J.ReadFile(TakesFile) is JsonObject notes)
                foreach (string file in Directory.GetFiles(Takes).Where(f => Path.GetExtension(f) is ".flac" or ".opus").ToList())
                {
                    string name = Path.GetFileNameWithoutExtension(file);
                    if (NumberedShape().Match(name) is not { Success: true } m || !byId.ContainsKey(m.Groups[1].Value) || notes[name] is not JsonObject r || !ByPeople(r)) continue;
                    if (FileIn(Picked, name) == null)
                    {
                        File.Move(file, Path.Combine(Picked, Path.GetFileName(file)));
                        records[name] = (JsonObject)r.DeepClone();
                        records[name]["off"] = true;
                        back++;
                    }
                    // the sync brought it back in the meantime: one of the two is enough
                    else if (File.ReadAllBytes(file).AsSpan().SequenceEqual(File.ReadAllBytes(FileIn(Picked, name)!))) File.Delete(file);
                    else continue;
                    notes.Remove(name);
                    J.WriteFile(TakesFile, J.Text(notes, indented: true) + "\n");
                }
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { own.Log("What an earlier version left could not be put in order: " + e.Message); }
        bool stale = picks.All.Any(p => (p.Value as JsonArray ?? []).Any(WasGenerated));
        if (left + back > 0 || stale) SavePicks();
        if (left + back > 0) own.Log($"Sounds: {left} generated ones were taken out of the game, and {back} recordings that were taken out earlier are back, switched off.");
    }

    private static JsonObject? RecordIn(JsonObject all, string name)
    {
        int cut = name.LastIndexOf("__", StringComparison.Ordinal);
        long n = long.Parse(name[(cut + 2)..], CultureInfo.InvariantCulture);
        return (all.At(name[..cut]) as JsonArray)?.OfType<JsonObject>().FirstOrDefault(r => (J.AsWhole(r.At("take")) ?? 0) == n);
    }

    /// <summary>
    /// The generated sounds that still lie on this computer, and how large they are together. What people recorded is not among them, wherever it lies; neither is a file
    /// with the number of a recording that has no record.
    /// </summary>
    private (List<string> Files, long Bytes) Generated()
    {
        var files = new List<string>();
        long bytes = 0;
        JsonNode? notes = J.ReadFile(TakesFile);
        if (notes == null && File.Exists(TakesFile)) return (files, 0);   // it is there and does not read: nothing is offered
        foreach (string where in new[] { Takes, Removed, Incoming, Path.Combine(Incoming, "removed") })
        {
            if (!Directory.Exists(where)) continue;
            foreach (FileInfo file in new DirectoryInfo(where).EnumerateFiles())
            {
                if (file.Extension is not (".flac" or ".opus") || OldShape().Match(Path.GetFileNameWithoutExtension(file.Name)) is not { Success: true } m) continue;
                JsonNode? r = notes.At(Path.GetFileNameWithoutExtension(file.Name)) ?? notes.At(m.Groups[1].Value);
                if (ByPeople(r) || (r == null && int.Parse(m.Groups[2].ValueSpan, CultureInfo.InvariantCulture) > LastGenerated)) continue;
                files.Add(file.FullName);
                bytes += file.Length;
            }
        }
        return (files, bytes);
    }

    /// <summary>Erases the generated sounds, their records, and the words that were written for them.</summary>
    public Said ClearGenerated()
    {
        lock (gate)
        {
            Refresh();
            int gone = 0, left = 0;
            foreach (string file in Generated().Files)
            {
                try { File.Delete(file); gone++; }
                catch (Exception e) when (e is IOException or UnauthorizedAccessException) { left++; }
            }
            try
            {
                if (left == 0)
                {
                    if (J.ReadFile(TakesFile) is JsonObject notes)
                    {
                        foreach (string key in notes.Where(p => !ByPeople(p.Value)).Select(p => p.Key).ToList()) notes.Remove(key);
                        if (notes.Count > 0) J.WriteFile(TakesFile, J.Text(notes, indented: true) + "\n"); else File.Delete(TakesFile);
                    }
                    File.Delete(WordsFile);
                    if (Directory.Exists(Incoming)) File.Delete(Path.Combine(Incoming, "takes.json"));
                }
                foreach (string d in new[] { Path.Combine(Incoming, "removed"), Incoming, Removed }) if (Directory.Exists(d) && !Directory.EnumerateFileSystemEntries(d).Any()) Directory.Delete(d);
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException) { own.Log("What belonged to the generated sounds could not be cleared: " + e.Message); }
            own.Log($"Generated sounds removed for good: {gone}. Still there, because another program holds them: {left}.");
            string many = gone == 1 ? "1 generated sound was" : $"{gone} generated sounds were";
            return new Said(left == 0, left == 0 ? $"{many} removed for good." : $"{many} removed for good. {left} could not be removed, because another program holds them open. Close it and try again.");
        }
    }
}
