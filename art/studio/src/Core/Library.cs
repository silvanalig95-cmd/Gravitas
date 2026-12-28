using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// The pictures, as files. The files are the truth: a picture is finished because art/final/&lt;id&gt;.jpg exists, and
/// everything this class knows is read from the folders, so the program comes up right with nothing of its own.
/// Nothing is ever erased: what is deleted or replaced is moved to art/originals/removed/.
/// After every change art/final/manifest.js (for the game) and art/final/records.json are written again.
/// </summary>
public sealed class Library(Layout layout, Func<string, bool> known)
{
    /// <summary>A finished picture: its size, and a number that changes when the picture is replaced.</summary>
    public sealed record FinalInfo(long T, int W, int H);

    /// <summary>What the folders hold for one asset.</summary>
    public sealed class Files
    {
        public FinalInfo? Final { get; set; }
        public bool Original { get; set; }
        public SortedSet<long> Candidates { get; } = [];
        public SortedSet<long> Removed { get; } = [];
    }

    private static readonly Files Nothing = new();
    private readonly Lock gate = new();
    private readonly Dictionary<string, (long Size, long Ticks, FinalInfo Info)> seen = new(StringComparer.Ordinal);
    private Dictionary<string, Files> files = new(StringComparer.Ordinal);
    private JsonObject? records, localRecords;
    private DateTime looked = DateTime.MinValue;

    /// <summary>Rises whenever the folders were found changed.</summary>
    public int Version { get; private set; }

    /// <summary>What the folders hold, looked at again if the last look is older than two seconds (or when asked to).</summary>
    public IReadOnlyDictionary<string, Files> Look(bool now = false)
    {
        lock (gate)
        {
            if (now || DateTime.UtcNow - looked > TimeSpan.FromSeconds(2)) Scan();
            return files;
        }
    }

    public Files Of(string id) => Look().GetValueOrDefault(id, Nothing);

    /// <summary>What the finished picture of an asset was painted with, or null.</summary>
    public JsonObject? RecordOf(string id)
    {
        lock (gate) return Records()[id] as JsonObject;
    }

    /// <summary>What an original was painted with (a candidate, or one that was removed), or null.</summary>
    public JsonObject? LocalRecordOf(string id, long seed)
    {
        lock (gate) return LocalRecords().At(id).At(Name(seed)) as JsonObject;
    }

    /// <summary>Every seed an asset has used: the records and the names of the files remember them.</summary>
    public HashSet<long> SeedsUsed(string id)
    {
        lock (gate)
        {
            var used = new HashSet<long>();
            if (J.AsWhole(Records()[id].At("seed")) is { } now) used.Add(now);
            if (LocalRecords().At(id) is JsonObject mine)
                foreach ((string seed, _) in mine) if (long.TryParse(seed, NumberStyles.None, CultureInfo.InvariantCulture, out long n)) used.Add(n);
            Files f = Look().GetValueOrDefault(id, Nothing);
            used.UnionWith(f.Candidates);
            used.UnionWith(f.Removed);
            return used;
        }
    }

    // ------------------------------------------------------------------ the changes

    /// <summary>
    /// Takes in a picture that ComfyUI painted. It becomes the finished picture of its asset when the asset has none
    /// and it was not asked for as a candidate; otherwise it is kept beside it as a candidate. Says which it became.
    /// </summary>
    public bool Arrive(Asset asset, PictureClass cls, TrimSettings? trim, long seed, bool candidate, byte[] png, JsonObject record)
    {
        lock (gate)
        {
            LocalRecords()[asset.Id] ??= new JsonObject();
            LocalRecords()[asset.Id]![Name(seed)] = record.DeepClone();
            bool becomesFinal = !candidate && !File.Exists(layout.FinalFile(asset.Id));
            if (!becomesFinal)
            {
                J.WriteFile(layout.CandidateFile(asset.Id, seed), png);
                SaveLocalRecords();
                Scan();
                return false;
            }
            // The picture is made first: if the original does not read as a picture, nothing has been touched yet.
            Pictures.Made made = Pictures.MakeFinal(png, cls, trim);
            // An original without its picture is left over from a picture someone deleted by hand: it is put away.
            PutAway(layout.OriginalFile(asset.Id), asset.Id, SeedName(asset.Id));
            J.WriteFile(layout.OriginalFile(asset.Id), png);
            Finish(asset, cls, made, (JsonObject)record.DeepClone(), whole: false);
            SaveLocalRecords();
            Scan();
            return true;
        }
    }

    /// <summary>Back to missing: the picture and its original are moved to the removed folder.</summary>
    public void Delete(Asset asset)
    {
        lock (gate)
        {
            string seed = SeedName(asset.Id);
            PutAway(layout.OriginalFile(asset.Id), asset.Id, seed);
            PutAway(layout.FinalFile(asset.Id), asset.Id, seed);
            Records().Remove(asset.Id);
            Scan();
        }
    }

    /// <summary>
    /// Makes a candidate the finished picture. The picture it replaces becomes a candidate in its turn, so the choice
    /// can be taken back; if its original is not on this computer, the picture goes to the removed folder.
    /// </summary>
    public void Use(Asset asset, PictureClass cls, TrimSettings? trim, long seed)
    {
        lock (gate)
        {
            string candidate = layout.CandidateFile(asset.Id, seed);
            if (!File.Exists(candidate)) throw new FileNotFoundException("That picture is no longer there to choose.", candidate);
            Pictures.Made made = Pictures.MakeFinal(File.ReadAllBytes(candidate), cls, trim);
            string original = layout.OriginalFile(asset.Id), final = layout.FinalFile(asset.Id);
            long? before = J.AsWhole(Records()[asset.Id].At("seed"));
            if (File.Exists(original) && before is { } old && old != seed && !File.Exists(layout.CandidateFile(asset.Id, old)))
            {
                // The JPEG is made from the original, so with the original kept nothing is lost when it is replaced.
                if (RecordOf(asset.Id) is { } was)
                {
                    LocalRecords()[asset.Id] ??= new JsonObject();
                    LocalRecords()[asset.Id]![Name(old)] = was.DeepClone();
                }
                File.Move(original, layout.CandidateFile(asset.Id, old));
            }
            else
            {
                string name = SeedName(asset.Id);
                PutAway(original, asset.Id, name);
                PutAway(final, asset.Id, name);
            }
            File.Move(candidate, original);
            JsonObject record = LocalRecordOf(asset.Id, seed)?.DeepClone() as JsonObject ?? new JsonObject { ["seed"] = seed };
            Finish(asset, cls, made, record, whole: false);
            SaveLocalRecords();
            Scan();
        }
    }

    public void RemoveCandidate(Asset asset, long seed)
    {
        lock (gate)
        {
            PutAway(layout.CandidateFile(asset.Id, seed), asset.Id, Name(seed));
            Scan();
        }
    }

    /// <summary>
    /// Makes the finished picture again from its original, with the frame trimming off (the whole picture is kept) or
    /// on. Says false when the original is not on this computer.
    /// </summary>
    public bool Rebuild(Asset asset, PictureClass cls, TrimSettings? trim, bool whole)
    {
        lock (gate)
        {
            string original = layout.OriginalFile(asset.Id);
            if (!File.Exists(original) || !File.Exists(layout.FinalFile(asset.Id))) return false;
            JsonObject record = RecordOf(asset.Id)?.DeepClone() as JsonObject ?? new JsonObject();
            Finish(asset, cls, Pictures.MakeFinal(File.ReadAllBytes(original), cls, whole ? null : trim), record, whole);
            Scan();
            return true;
        }
    }

    /// <summary>Writes the JPEG of the game and notes in the record what was cut from the original to make it.</summary>
    private void Finish(Asset asset, PictureClass cls, Pictures.Made made, JsonObject record, bool whole)
    {
        J.WriteFile(layout.FinalFile(asset.Id), made.Jpeg);
        record["keep"] = J.PairOf(cls.KeepW, cls.KeepH);
        record["original"] = J.PairOf(made.OriginalW, made.OriginalH);
        record["whole"] = whole;
        record["cut"] = made.Cut.ToJson();
        record["kept"] = new JsonArray(made.Kept.X, made.Kept.Y, made.Kept.W, made.Kept.H);
        Records()[asset.Id] = record;
    }

    /// <summary>Moves a file to the removed folder, under a name that holds its asset and its seed. Never over another file.</summary>
    private void PutAway(string file, string id, string seed)
    {
        if (!File.Exists(file)) return;
        string extension = Path.GetExtension(file), target = layout.RemovedFile(id, seed, extension);
        for (int n = 2; File.Exists(target); n++) target = layout.RemovedFile(id, seed + "-" + n, extension);
        Directory.CreateDirectory(Path.GetDirectoryName(target)!);
        File.Move(file, target);
    }

    private static string Name(long seed) => seed.ToString(CultureInfo.InvariantCulture);

    /// <summary>The seed of the finished picture for a file name, or a word with the time when no record knows it.</summary>
    private string SeedName(string id) =>
        J.AsWhole(Records()[id].At("seed")) is { } seed ? Name(seed) : "unknown-" + DateTime.UtcNow.ToString("yyMMdd-HHmmss", CultureInfo.InvariantCulture);

    // ------------------------------------------------------------------ reading the folders

    private void Scan()
    {
        looked = DateTime.UtcNow;
        var found = new Dictionary<string, Files>(StringComparer.Ordinal);
        Files At(string id) => found.TryGetValue(id, out Files? f) ? f : found[id] = new Files();

        foreach ((string kind, string file) in Under(layout.Final, "*.jpg"))
        {
            string id = kind + "/" + Path.GetFileNameWithoutExtension(file);
            if (Layout.IsId(id) && InfoOf(file) is { } info) At(id).Final = info;
        }
        foreach ((string kind, string file) in Under(layout.Originals, "*.png"))
        {
            if (kind == "removed" || Layout.ReadName(kind, Path.GetFileNameWithoutExtension(file), known) is not { } name) continue;
            if (name.Seed == null) At(name.Id).Original = true;
            else if (long.TryParse(name.Seed, NumberStyles.None, CultureInfo.InvariantCulture, out long seed)) At(name.Id).Candidates.Add(seed);
        }
        foreach ((string kind, string file) in Under(layout.Removed, "*"))
        {
            if (Layout.ReadName(kind, Path.GetFileNameWithoutExtension(file), known) is not { Seed: { } text } name) continue;
            if (long.TryParse(text, NumberStyles.None, CultureInfo.InvariantCulture, out long seed)) At(name.Id).Removed.Add(seed);
        }

        string picture = string.Join('\n', found.OrderBy(p => p.Key, StringComparer.Ordinal).Select(p =>
            $"{p.Key}|{p.Value.Final?.T}|{p.Value.Original}|{string.Join(',', p.Value.Candidates)}|{p.Value.Removed.Count}"));
        if (picture != lastPicture)
        {
            lastPicture = picture;
            Version++;
        }
        files = found;
        WriteManifest();
        SaveRecords();
    }

    private string lastPicture = "";

    /// <summary>Every file of a pattern in the folders one level below a folder, with the name of its folder.</summary>
    private static IEnumerable<(string Kind, string File)> Under(string folder, string pattern)
    {
        if (!Directory.Exists(folder)) yield break;
        foreach (string kind in Directory.GetDirectories(folder))
            foreach (string file in Directory.GetFiles(kind, pattern))
                yield return (Path.GetFileName(kind), file);
    }

    /// <summary>
    /// The size of a finished picture and its number. The number is made from the content of the file, so it changes
    /// when the picture is replaced, and it is the same on every computer.
    /// </summary>
    private FinalInfo? InfoOf(string file)
    {
        try
        {
            var info = new FileInfo(file);
            if (seen.TryGetValue(file, out var was) && was.Size == info.Length && was.Ticks == info.LastWriteTimeUtc.Ticks) return was.Info;
            if (Pictures.JpegSize(file) is not { } size) return null;
            byte[] hash = SHA256.HashData(File.ReadAllBytes(file));
            long t = 0;
            for (int i = 0; i < 6; i++) t = (t << 8) | hash[i];
            var made = new FinalInfo(t, size.W, size.H);
            seen[file] = (info.Length, info.LastWriteTimeUtc.Ticks, made);
            return made;
        }
        catch (IOException) { return null; }
        catch (UnauthorizedAccessException) { return null; }
    }

    // ------------------------------------------------------------------ the files for the game and for later

    /// <summary>The text of manifest.js: one line of JavaScript that says which finished pictures there are.</summary>
    public static string ManifestText(IEnumerable<KeyValuePair<string, FinalInfo>> finals)
    {
        var pictures = new JsonObject();
        foreach ((string id, FinalInfo info) in finals.OrderBy(p => p.Key, StringComparer.Ordinal))
            pictures[id] = new JsonObject { ["file"] = id + ".jpg", ["w"] = info.W, ["h"] = info.H, ["t"] = info.T };
        return "window.GRAVITAS_FINAL = " + J.Text(new JsonObject { ["v"] = 1, ["pictures"] = pictures }) + ";\n";
    }

    private void WriteManifest()
    {
        var finals = files.Where(p => p.Value.Final != null).Select(p => KeyValuePair.Create(p.Key, p.Value.Final!)).ToList();
        bool there = File.Exists(layout.Manifest);
        if (finals.Count == 0 && !there) return;   // nothing finished yet, and nothing to correct
        string text = ManifestText(finals);
        if (there && ReadText(layout.Manifest) == text) return;
        J.WriteFile(layout.Manifest, text);
    }

    private (long, long) recordsStamp, localStamp;

    /// <summary>
    /// The records as the file holds them. A file that changed without this program (a sync brought another one) is
    /// read again: the file wins over what the program remembers.
    /// </summary>
    private JsonObject Records()
    {
        if (records == null || Stamp(layout.Records) != recordsStamp)
        {
            records = ReadRecords(layout.Records);
            recordsStamp = Stamp(layout.Records);
        }
        return records;
    }

    private JsonObject LocalRecords()
    {
        if (localRecords == null || Stamp(layout.LocalRecords) != localStamp)
        {
            localRecords = ReadRecords(layout.LocalRecords);
            localStamp = Stamp(layout.LocalRecords);
        }
        return localRecords;
    }

    private static (long, long) Stamp(string file)
    {
        var info = new FileInfo(file);
        return info.Exists ? (info.Length, info.LastWriteTimeUtc.Ticks) : (-1, 0);
    }

    private JsonObject ReadRecords(string file)
    {
        if (!File.Exists(file)) return new JsonObject();
        if (J.ReadFile(file).At("pictures") is JsonObject pictures) return (JsonObject)pictures.DeepClone();
        // A file that does not read is not written over: it is put away, and the records begin anew.
        string away = Path.Combine(layout.Removed, Path.GetFileNameWithoutExtension(file) + "-unreadable-" + DateTime.UtcNow.ToString("yyMMdd-HHmmss", CultureInfo.InvariantCulture) + ".json");
        Directory.CreateDirectory(layout.Removed);
        File.Move(file, away, overwrite: true);
        return new JsonObject();
    }

    /// <summary>records.json holds a record for each finished picture, and for no other.</summary>
    private void SaveRecords()
    {
        JsonObject all = Records();
        foreach (string id in all.Select(p => p.Key).Where(id => !Layout.IsId(id) || !File.Exists(layout.FinalFile(id))).ToList()) all.Remove(id);
        bool there = File.Exists(layout.Records);
        if (all.Count == 0 && !there) return;
        string text = RecordsText("What each finished picture was painted with, so that it can be painted again. Written by Gravitas Art Studio; not to be edited by hand.", all);
        if (there && ReadText(layout.Records) == text) return;
        J.WriteFile(layout.Records, text);
        recordsStamp = Stamp(layout.Records);
    }

    private void SaveLocalRecords()
    {
        JsonObject all = LocalRecords();
        J.WriteFile(layout.LocalRecords, RecordsText("What every original in this folder was painted with, by asset and seed. Written by Gravitas Art Studio.", all));
        localStamp = Stamp(layout.LocalRecords);
    }

    private static string RecordsText(string note, JsonObject pictures)
    {
        var sorted = new JsonObject();
        foreach ((string id, JsonNode? record) in pictures.OrderBy(p => p.Key, StringComparer.Ordinal)) sorted[id] = record?.DeepClone();
        return J.Text(new JsonObject { ["v"] = 1, ["note"] = note, ["pictures"] = sorted }, indented: true) + "\n";
    }

    private static string? ReadText(string file)
    {
        try { return File.ReadAllText(file, Encoding.UTF8).Replace("\r\n", "\n"); }
        catch (IOException) { return null; }
    }
}
