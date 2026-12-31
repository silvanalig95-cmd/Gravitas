using System.Globalization;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio;

/// <summary>
/// The sounds of the game: which there are, their directions, their takes, which takes the game uses, and the line of takes to make.
/// ComfyUI makes them: Stable Audio 3 the effects and the ambience, ACE Music V1 Flash the music, with voices and without. A direction (way) is one
/// idea of a sound with words of its own. The game may use several takes of a sound; it plays them by turns.
/// The files are the truth here as well:
/// <code>
/// sound/sounds.json                       every sound and its directions, and the models (committed; only read)
/// sound/words.json                        words and lengths the designer changed, and directions of their own (committed)
/// sound/takes/&lt;id&gt;__&lt;take&gt;.flac|.opus      the takes (they stay on this computer)
/// sound/takes/takes.json                  of which direction each take is, and with which words it was made (stays on this computer)
/// sound/takes/removed/                    takes that were deleted: moved here, never erased (stay on this computer)
/// sound/picked/&lt;id&gt;__&lt;take&gt;.flac|.opus     the takes the game uses (committed)
/// sound/picked/manifest.js                which sounds there are, for the game (committed; written anew at every start where it is not right)
/// sound/picks.json                        of which direction each of them is, and its words (committed)
/// </code>
/// The list can set whole groups aside ("aside"): they are neither shown nor made, their models are not asked for, and the game is not told
/// of them. What was chosen of them, and its records, stay where they are.
/// A take whose record says way "recorded" was recorded by people, not made here: it came with the repository, has a name, its authors, and a licence, and a number
/// from 101 on. A sound that has one in use lacks nothing.
/// ComfyUI does one thing at a time. While takes wait here the pictures are held back (see <see cref="Busy"/>), so
/// that ComfyUI does not load the picture model and the sound model by turns.
/// </summary>
public sealed partial class Sounds : IAsyncDisposable
{
    private const int AtOnce = 2, FailuresToStop = 3, MostTakes = 999, MostAtATime = 12, MostLetters = 3000;

    /// <summary>The boxes of ComfyUI every sound is saved with, and those each kind of model needs besides.</summary>
    private static readonly string[] Common = ["CheckpointLoaderSimple", "KSampler", "VAEDecodeAudio", "SaveAudio", "SaveAudioOpus"];
    private static readonly Dictionary<string, string[]> BoxesOf = new(StringComparer.Ordinal)
    {
        ["stable"] = ["CLIPLoader", "CLIPTextEncode", "EmptyLatentAudio"],
        ["ace"] = ["TextEncodeAceMusicFlash", "EmptyAceMusicFlashLatentAudio", "ConditioningZeroOut"],
    };

    /// <summary>What a piece of music is told besides its words: beats a minute, key, metre, language ("zxx" where nothing is sung), and whether the model writes a score first.</summary>
    private sealed record Plan(int Bpm, string Key, string Time, string Language, bool Score);
    private sealed record Way(string Id, string Name, string Model, double Seconds, string Prompt, string Lyrics, Plan? Plan, bool Own = false);
    private sealed record Sound(string Id, string Group, string Name, string Model, double Seconds, int Takes, bool Trial, long Seed, IReadOnlyList<Way> Ways);
    private sealed record Voice(string Id, string Name, string For, string Kind, string File, string Url, double Gigabytes, int Steps, double Cfg, double Most, string Needs, bool Optional);
    private sealed record Missing(string What, string Url, string Folder, string For, double Gigabytes, string? Update);

    private sealed class Job
    {
        public required string Id { get; init; }
        public required string Way { get; init; }
        public required int Take { get; init; }
        public string? PromptId { get; set; }
        public DateTime? RunningSince { get; set; }
        public int Misses { get; set; }
        public int Sendings { get; set; }
        public bool Unanswered { get; set; }
        public JsonObject Record { get; set; } = new();
        public string Prefix => $"Gravitas/sound/{Id}__{Take}";
    }

    private sealed record ComfyNow(string State, string Address = "", string Version = "", string Device = "", string? Encoder = null, bool Old = false)
    {
        /// <summary>The models that can be used now, and the names of their files.</summary>
        public IReadOnlyDictionary<string, string> Files { get; init; } = new Dictionary<string, string>();
        public IReadOnlyList<Missing> Missing { get; init; } = [];
        public IReadOnlyList<string> Problems { get; init; } = [];
        public bool There => State is "ready" or "notready";
    }

    private readonly Lock gate = new();
    private readonly string folder;
    private readonly OwnFolder own;
    private readonly Tuning tuning;
    private readonly Comfy comfy;
    private readonly List<Sound> list = [];
    private readonly Dictionary<string, Sound> byId = new(StringComparer.Ordinal);
    /// <summary>The sounds of groups that are set aside.</summary>
    private readonly HashSet<string> aside = new(StringComparer.Ordinal);
    private readonly Dictionary<string, Voice> voices = new(StringComparer.Ordinal);
    /// <summary>By "sound/direction": what the designer changed, and the directions they wrote themselves.</summary>
    private readonly SortedDictionary<string, JsonObject> words = new(StringComparer.Ordinal);
    private readonly Dictionary<string, JsonObject> takes = new(StringComparer.Ordinal), picks = new(StringComparer.Ordinal);
    private readonly List<Job> line = [];
    private readonly Dictionary<string, string> errors = new(StringComparer.Ordinal);
    private readonly Dictionary<string, (double Seconds, int Count)> took = new(StringComparer.Ordinal);
    private readonly SemaphoreSlim wake = new(0, 1);
    private readonly string clientId = Guid.NewGuid().ToString("N");
    private Missing? encoder;
    private string? notice, listFault;
    private DateTime listRead, wordsRead, takesRead, picksRead, asked = DateTime.MinValue, looked = DateTime.MinValue, lastArrival;
    private ComfyNow comfyNow = new("looking");
    private int failuresInRow, round, missed;
    private bool lookAgain;
    private CancellationTokenSource? ending;
    private Task? rounds;

    public Sounds(string repo, OwnFolder own, Tuning tuning, HttpClient? http = null)
    {
        folder = Path.Combine(Path.GetFullPath(repo), "sound");
        this.own = own;
        this.tuning = tuning;
        comfy = new Comfy(http ?? new HttpClient { Timeout = Timeout.InfiniteTimeSpan });
        lock (gate)
        {
            TakeOver();
            Refresh();
            // A sync that ended in a conflict can leave a list the game cannot read. The files in picked/ say what is right.
            if (list.Count > 0) WriteManifest();
        }
    }

    /// <summary>Takes are being made or wait, and ComfyUI can make them: the pictures wait until they are done. A take whose model is missing holds nothing up.</summary>
    public bool Busy { get { lock (gate) return comfyNow.State == "ready" && line.Any(j => j.PromptId != null || Can(j.Id, j.Way)); } }

    private bool Can(string id, string way) => byId.TryGetValue(id, out Sound? s) && WayOf(s, way) is { } w && comfyNow.Files.ContainsKey(w.Model);

    /// <summary>The number of takes that are still to come.</summary>
    public int Waiting { get { lock (gate) return line.Count; } }

    // ------------------------------------------------------------------ files

    private string ListFile => Path.Combine(folder, "sounds.json");
    private string WordsFile => Path.Combine(folder, "words.json");
    private string TakesFile => Path.Combine(Incoming, "takes.json");
    private string PicksFile => Path.Combine(folder, "picks.json");
    private string ManifestFile => Path.Combine(folder, "picked", "manifest.js");
    private string Incoming => Path.Combine(folder, "takes");
    private string Removed => Path.Combine(Incoming, "removed");
    private string Picked => Path.Combine(folder, "picked");
    private static bool There(string file) => new FileInfo(file) is { Exists: true, Length: > 0 };

    /// <summary>What goes on for minutes is kept in a small file (Opus at 192 kbit/s), an effect in a lossless one.</summary>
    private static bool Small(Sound s) => s.Group is "ambience" or "music";

    [GeneratedRegex(@"^([a-z0-9]+(?:-[a-z0-9]+)*)__(0|[1-9][0-9]{0,2})\z")]
    private static partial Regex TakeShape();

    [GeneratedRegex(@"^[a-z0-9]+(?:-[a-z0-9]+)*\z")]
    private static partial Regex IdShape();

    private static bool Changed(string file, ref DateTime read)
    {
        DateTime now = File.Exists(file) ? File.GetLastWriteTimeUtc(file) : DateTime.MinValue.AddTicks(1);
        if (now == read) return false;
        read = now;
        return true;
    }

    /// <summary>
    /// Until version 0.6.3 the takes lay in sound/incoming, which was synced for a while. A sync that brings their removal from the repository
    /// would delete them on the computer that made them. So they move to a folder that was never synced, and for git they are gone. What lies
    /// there already stays: the same sound is not kept twice, and another sound under the same number gets a number of its own.
    /// </summary>
    private void TakeOver()
    {
        string old = Path.Combine(folder, "incoming"), oldRecords = Path.Combine(old, "takes.json");
        if (!Directory.Exists(old)) return;
        var before = new Dictionary<string, JsonObject>(StringComparer.Ordinal);
        ReadRecords(oldRecords, before);
        ReadRecords(TakesFile, takes);
        int moved = 0, left = 0;
        foreach ((string from, string to) in new[] { (old, Incoming), (Path.Combine(old, "removed"), Removed) })
        {
            if (!Directory.Exists(from)) continue;
            foreach (string file in Directory.GetFiles(from).Where(f => Path.GetExtension(f) is ".flac" or ".opus").ToList())
            {
                string name = Path.GetFileNameWithoutExtension(file), key = name;
                try
                {
                    List<string> here = new[] { Incoming, Removed }.Where(Directory.Exists).SelectMany(d => Directory.GetFiles(d, name + ".*")).ToList();
                    if (here.Any(f => Same(f, file))) { File.Delete(file); continue; }
                    if (here.Count > 0 && TakeShape().Match(name) is { Success: true } m) key = $"{m.Groups[1].Value}__{Highest(m.Groups[1].Value, old, Path.Combine(old, "removed")) + 1}";
                    else if (here.Count > 0) key = $"{name}-{Guid.NewGuid().ToString("N")[..6]}";
                    Directory.CreateDirectory(to);
                    File.Move(file, Path.Combine(to, key + Path.GetExtension(file)));
                    if (before.TryGetValue(name, out JsonObject? r)) takes.TryAdd(key, r);
                    moved++;
                }
                catch (Exception e) when (e is IOException or UnauthorizedAccessException) { left++; }
            }
        }
        if (moved > 0) SaveTakes();
        if (moved + left > 0) own.Log($"The takes moved from sound/incoming to sound/takes: {moved}. Still there, because they could not be moved: {left}.");
        try
        {
            if (left == 0) File.Delete(oldRecords);
            foreach (string d in new[] { Path.Combine(old, "removed"), old })
                if (Directory.Exists(d) && !Directory.EnumerateFileSystemEntries(d).Any()) Directory.Delete(d);
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { own.Log("The folder sound/incoming could not be cleared: " + e.Message); }
    }

    private static bool Same(string a, string b) => new FileInfo(a).Length == new FileInfo(b).Length && File.ReadAllBytes(a).AsSpan().SequenceEqual(File.ReadAllBytes(b));

    /// <summary>The highest number a take of this sound has, whether the sound is in the list or not.</summary>
    private int Highest(string id, params string[] besides) => new[] { Incoming, Removed, Picked }.Concat(besides).Where(Directory.Exists).SelectMany(d => Directory.GetFiles(d, id + "__*"))
        .Select(f => TakeShape().Match(Path.GetFileNameWithoutExtension(f))).Where(m => m.Success && m.Groups[1].Value == id)
        .Select(m => int.Parse(m.Groups[2].ValueSpan, CultureInfo.InvariantCulture)).DefaultIfEmpty(0).Max();

    /// <summary>Reads the lists again where they changed: a sync may have brought new words.</summary>
    private void Refresh()
    {
        if (Changed(ListFile, ref listRead)) ReadList();
        if (Changed(WordsFile, ref wordsRead))
        {
            words.Clear();
            if (J.ReadFile(WordsFile) is JsonObject all)
                foreach ((string key, JsonNode? w) in all)
                    if (w is JsonObject o)
                        // Before there were directions, a sound had one set of words. What the designer wrote then is a direction of theirs now.
                        words[key.Contains('/') ? key : key + "/own1"] = (JsonObject)o.DeepClone();
        }
        if (Changed(TakesFile, ref takesRead)) ReadRecords(TakesFile, takes);
        if (Changed(PicksFile, ref picksRead)) ReadPicks();
        Adopt();
    }

    /// <summary>The records of the takes in use, by "sound__take". Earlier each sound had one, by its own name.</summary>
    private void ReadPicks()
    {
        picks.Clear();
        if (J.ReadFile(PicksFile) is not JsonObject all) return;
        foreach ((string id, JsonNode? r) in all)
            foreach (JsonNode? one in r is JsonArray many ? many : (IEnumerable<JsonNode?>)[r])
                if (one is JsonObject o) picks[$"{id}__{J.AsWhole(o.At("take")) ?? 0}"] = (JsonObject)o.DeepClone();
    }

    /// <summary>
    /// A sound the game used before it could use several lies in picked/&lt;id&gt;.flac. It gets the number of its take: the record says it, or
    /// the take with the same content is it. 0: no take is known to be it.
    /// </summary>
    private void Adopt()
    {
        if (!Directory.Exists(Picked)) return;
        bool any = false;
        foreach (Sound s in list)
        {
            string old = Path.Combine(Picked, s.Id + ".flac");
            if (!There(old)) continue;
            string head = s.Id + "__";
            int take = picks.Keys.Where(k => k.StartsWith(head, StringComparison.Ordinal)).Select(k => int.Parse(k[head.Length..], CultureInfo.InvariantCulture)).FirstOrDefault(-1);
            if (take < 0)
            {
                byte[] sound = File.ReadAllBytes(old);
                take = 0;
                foreach (int n in TakesOf(s.Id).Keys)
                    if (FileOf(s.Id, n) is { } file && new FileInfo(file).Length == sound.Length && File.ReadAllBytes(file).AsSpan().SequenceEqual(sound)) { take = n; break; }
                picks[head + take] = RecordOf(s.Id, take);
            }
            File.Move(old, Path.Combine(Picked, $"{head}{take}.flac"), overwrite: true);
            any = true;
        }
        if (any) SavePicks();
    }

    private static void ReadRecords(string file, Dictionary<string, JsonObject> into)
    {
        into.Clear();
        if (J.ReadFile(file) is JsonObject all)
            foreach ((string key, JsonNode? r) in all) if (r is JsonObject o) into[key] = (JsonObject)o.DeepClone();
    }

    private void ReadList()
    {
        list.Clear();
        byId.Clear();
        aside.Clear();
        voices.Clear();
        listFault = null;
        JsonNode? all = J.ReadFile(ListFile);
        if (all == null)
        {
            listFault = "The list of sounds (sound/sounds.json) is not there or could not be read. Sync the repository again.";
            return;
        }
        JsonNode? text = all.At("text_encoder");
        encoder = text.Str("file") is { } name ? new Missing(name, text.Str("url") ?? "", @"ComfyUI\models\text_encoders", text.Str("for") ?? "All effects", text.Num("gb", 0), null) : null;
        if (all.At("models") is JsonObject models)
            foreach ((string id, JsonNode? m) in models)
                if (BoxesOf.ContainsKey(m.Str("kind") ?? ""))
                    voices[id] = new Voice(id, m.Str("name") ?? id, m.Str("for") ?? "", m.Str("kind")!, m.Str("file") ?? "", m.Str("url") ?? "", m.Num("gb", 0), (int)m.Num("steps", 8), m.Num("cfg", 1), m.Num("most", 120), m.Str("needs") ?? "", m.Flag("optional"));
        if (all.At("sounds") is not JsonArray sounds) return;
        HashSet<string> away = (all.At("aside") as JsonArray ?? []).Select(g => g?.ToString() ?? "").ToHashSet(StringComparer.Ordinal);
        foreach (JsonNode? s in sounds)
        {
            string id = s.Str("id") ?? "";
            if (away.Contains(s.Str("group") ?? "")) { aside.Add(id); continue; }
            if (!IdShape().IsMatch(id) || byId.ContainsKey(id) || !voices.ContainsKey(s.Str("model") ?? "")) continue;
            var ways = new List<Way>();
            foreach (JsonNode? w in s.At("ways") as JsonArray ?? [])
            {
                string model = w.Str("model") ?? s.Str("model")!, way = w.Str("id") ?? "";
                if (!IdShape().IsMatch(way) || !voices.ContainsKey(model) || ways.Any(x => x.Id == way)) continue;
                JsonNode? plan = w.At("plan");
                ways.Add(new Way(way, w.Str("name") ?? way, model, w.Num("seconds", s.Num("seconds", 3)), w.Str("prompt") ?? "", w.Str("lyrics") ?? "",
                    plan is JsonObject ? new Plan((int)plan.Num("bpm", 80), plan.Str("key") ?? "D minor", plan.Str("time") ?? "4", plan.Str("language") ?? "la", plan.Flag("score")) : null));
            }
            if (ways.Count == 0) continue;
            var sound = new Sound(id, s.Str("group") ?? "", s.Str("name") ?? id, s.Str("model")!, s.Num("seconds", 3), (int)Math.Clamp(s.Num("takes", 2), 1, MostAtATime),
                s.Flag("trial"), J.AsWhole(s.At("seed")) ?? 1, ways);
            list.Add(sound);
            byId[id] = sound;
        }
        // A model that nothing in the list is made with is not asked for, unless the list offers it for directions of the designer's own.
        foreach (string id in voices.Values.Where(v => !v.Optional && !list.Any(s => s.Ways.Any(w => w.Model == v.Id))).Select(v => v.Id).ToList()) voices.Remove(id);
    }

    /// <summary>The directions of a sound as they are now: those of the list with what the designer changed, then the designer's own.</summary>
    private List<Way> WaysOf(Sound s)
    {
        var all = new List<Way>();
        foreach (Way w in s.Ways)
            all.Add(words.TryGetValue($"{s.Id}/{w.Id}", out JsonObject? c)
                ? w with { Prompt = c.Str("prompt") ?? w.Prompt, Lyrics = c.Str("lyrics") ?? w.Lyrics, Seconds = J.AsNumber(c.At("seconds")) ?? w.Seconds } : w);
        string head = s.Id + "/";
        foreach ((string key, JsonObject c) in words)
        {
            if (!key.StartsWith(head, StringComparison.Ordinal) || !IdShape().IsMatch(key[head.Length..]) || all.Any(w => w.Id == key[head.Length..])) continue;
            string model = c.Str("model") is { } m && voices.ContainsKey(m) ? m : s.Model;
            all.Add(new Way(key[head.Length..], c.Str("name") ?? "Your own words", model, J.AsNumber(c.At("seconds")) ?? s.Seconds, c.Str("prompt") ?? s.Ways[0].Prompt, c.Str("lyrics") ?? "",
                voices[model].Kind == "ace" ? s.Ways.FirstOrDefault(w => w.Plan != null)?.Plan ?? new Plan(80, "D minor", "4", "la", false) : null, Own: true));
        }
        return all;
    }

    private Way? WayOf(Sound s, string way) => WaysOf(s).Find(w => w.Id == way);

    /// <summary>The takes there are, by sound: their numbers, and when each was made.</summary>
    private Dictionary<string, SortedDictionary<int, long>> TakesThere(string? under = null)
    {
        var found = new Dictionary<string, SortedDictionary<int, long>>(StringComparer.Ordinal);
        var where = new DirectoryInfo(under ?? Incoming);
        if (!where.Exists) return found;
        foreach (FileInfo file in where.EnumerateFiles())
        {
            if (file.Extension is not (".flac" or ".opus") || file.Length == 0) continue;
            Match m = TakeShape().Match(Path.GetFileNameWithoutExtension(file.Name));
            if (!m.Success || !byId.ContainsKey(m.Groups[1].Value)) continue;
            if (!found.TryGetValue(m.Groups[1].Value, out SortedDictionary<int, long>? of)) found[m.Groups[1].Value] = of = [];
            of[int.Parse(m.Groups[2].ValueSpan, CultureInfo.InvariantCulture)] = file.LastWriteTimeUtc.Ticks;
        }
        return found;
    }

    private SortedDictionary<int, long> TakesOf(string id, string? under = null) => TakesThere(under).GetValueOrDefault(id) ?? [];

    private static string? FileIn(string where, string id, int take)
    {
        foreach (string kind in new[] { ".flac", ".opus" })
            if (Path.Combine(where, $"{id}__{take}{kind}") is var file && There(file)) return file;
        return null;
    }

    /// <summary>A take that people recorded. It belongs to no direction, and says by whom it is.</summary>
    private const string Recorded = "recorded";
    private bool IsRecorded(string id, int take) => Record($"{id}__{take}").Str("way") == Recorded;

    /// <summary>The game uses a recording for this sound, so nothing has to be made for it.</summary>
    private bool HasRecording(string id, Dictionary<string, SortedDictionary<int, long>> used) => used.TryGetValue(id, out SortedDictionary<int, long>? of) && of.Keys.Any(n => IsRecorded(id, n));

    private JsonObject RecordOf(string id, int take)
    {
        JsonObject r = takes.TryGetValue($"{id}__{take}", out JsonObject? known) ? (JsonObject)known.DeepClone() : [];
        r["take"] = take;
        return r;
    }

    /// <summary>The model that made a take, where it is another one than the direction asks for now; otherwise null.</summary>
    private Voice? OtherVoice(JsonObject? r, Way w) => r.Str("model") is { Length: > 0 } file && file != voices[w.Model].File ? voices.Values.FirstOrDefault(v => v.File == file) : null;

    /// <summary>With what a take was made. Of one that was made on another computer only the record of the choice is here.</summary>
    private JsonObject? Record(string key) => takes.GetValueOrDefault(key) ?? picks.GetValueOrDefault(key);

    /// <summary>
    /// How many takes of a direction were ever made with its model. The deleted ones count, because one that was no good is not missing, and so
    /// do those in use that were made on another computer.
    /// </summary>
    private int Made(string id, Way way, params Dictionary<string, SortedDictionary<int, long>>[] where) =>
        where.SelectMany(w => w.GetValueOrDefault(id)?.Keys ?? Enumerable.Empty<int>()).Distinct().Count(n => Record($"{id}__{n}") is { } r && r.Str("way") == way.Id && OtherVoice(r, way) == null) + line.Count(j => j.Id == id && j.Way == way.Id);

    private void SaveRecords(string file, IEnumerable<KeyValuePair<string, JsonObject>> records, ref DateTime read)
    {
        var all = new JsonObject();
        foreach ((string key, JsonObject r) in records) all[key] = r.DeepClone();
        J.WriteFile(file, J.Text(all, indented: true) + "\n");
        read = File.GetLastWriteTimeUtc(file);
    }

    private void SaveTakes() => SaveRecords(TakesFile, takes.OrderBy(p => p.Key, StringComparer.Ordinal), ref takesRead);

    /// <summary>Notes the takes in use, and tells the game which sounds there are.</summary>
    private void SavePicks()
    {
        Dictionary<string, SortedDictionary<int, long>> used = TakesThere(Picked);
        var all = new JsonObject();
        foreach (Sound s in list)
        {
            if (!used.TryGetValue(s.Id, out SortedDictionary<int, long>? of)) continue;
            var many = new JsonArray();
            foreach (int take in of.Keys) many.Put(picks.TryGetValue($"{s.Id}__{take}", out JsonObject? r) ? r.DeepClone() : RecordOf(s.Id, take));
            all[s.Id] = many;
        }
        // what was chosen of a sound that is set aside stays on record
        foreach (IGrouping<string, KeyValuePair<string, JsonObject>> of in picks.GroupBy(p => p.Key[..p.Key.LastIndexOf("__", StringComparison.Ordinal)]).Where(g => aside.Contains(g.Key)))
        {
            var many = new JsonArray();
            foreach ((_, JsonObject r) in of) many.Put(r.DeepClone());
            all[of.Key] = many;
        }
        J.WriteFile(PicksFile, J.Text(all, indented: true) + "\n");
        picksRead = File.GetLastWriteTimeUtc(PicksFile);
        WriteManifest();
    }

    private static string Plain(string list) => list.ReplaceLineEndings("").Replace(",}};", "}};");

    private void WriteManifest()
    {
        Dictionary<string, SortedDictionary<int, long>> used = TakesThere(Picked);
        // Each sound has a line of its own, so that two computers can choose for different sounds and git can join it.
        var lines = new List<string>();
        foreach (Sound s in list)
        {
            if (!used.TryGetValue(s.Id, out SortedDictionary<int, long>? of)) continue;
            var files = new JsonArray();
            foreach (int take in of.Keys)
                if (FileIn(Picked, s.Id, take) is { } file) files.Put(new JsonObject { ["file"] = Path.GetFileName(file), ["size"] = new FileInfo(file).Length, ["take"] = take });
            lines.Add($"\"{s.Id}\":{J.Text(new JsonObject { ["group"] = s.Group, ["files"] = files })}");
        }
        string text = "window.GRAVITAS_SOUNDS = {\"v\":2,\"sounds\":{\n" + string.Concat(lines.Select(l => l + ",\n")) + "}};\n";
        bool was = File.Exists(ManifestFile);
        // A file that says the same in other lines is left alone: a change nobody made would stand in the way of the next sync.
        if (was ? Plain(File.ReadAllText(ManifestFile)) == Plain(text) : lines.Count == 0) return;
        J.WriteFile(ManifestFile, text);
    }

    /// <summary>The file of a take. One that is gone from the takes and still used by the game is found there. Null when there is none.</summary>
    public string? FileOf(string id, int take)
    {
        lock (gate) return !byId.ContainsKey(id) || take is < 0 or > MostTakes ? null : FileIn(Incoming, id, take) ?? FileIn(Picked, id, take);
    }

    // ------------------------------------------------------------------ what the page shows

    public string StateJson(bool painting = false)
    {
        lock (gate)
        {
            asked = DateTime.UtcNow;
            if (asked - looked > TimeSpan.FromSeconds(tuning.StatusSeconds)) Wake();
            Refresh();
            WriteManifest();
            Dictionary<string, SortedDictionary<int, long>> there = TakesThere(), used = TakesThere(Picked), gone = TakesThere(Removed);
            var sounds = new JsonArray();
            foreach (Sound s in list)
            {
                there.TryGetValue(s.Id, out SortedDictionary<int, long>? of);
                used.TryGetValue(s.Id, out SortedDictionary<int, long>? inUse);
                var all = new SortedDictionary<int, long>(of ?? []);
                foreach ((int take, long t) in inUse ?? []) all.TryAdd(take, t);
                List<Way> directions = WaysOf(s);
                var ways = new JsonArray();
                var made = directions.ToDictionary(w => w.Id, _ => new JsonArray(), StringComparer.Ordinal);
                JsonArray old = [], recordings = [];
                foreach ((int take, long t) in all)
                {
                    JsonObject? r = Record($"{s.Id}__{take}");
                    if (r.Str("way") == Recorded)
                    {
                        recordings.Put(new JsonObject
                        {
                            ["n"] = take, ["t"] = t.ToString(CultureInfo.InvariantCulture), ["use"] = inUse?.ContainsKey(take) == true, ["name"] = r.Str("name") ?? $"Take {take}",
                            ["authors"] = r.Str("by"), ["licence"] = r.Str("licence"), ["of"] = r.Str("prompt"),
                        });
                        continue;
                    }
                    Way? way = directions.Find(w => w.Id == r.Str("way"));
                    string? with = r.Str("prompt");
                    bool other = with != null && (way == null || with != way.Prompt || (r.Str("lyrics") ?? "") != way.Lyrics);
                    (way == null ? old : made[way.Id]).Put(new JsonObject
                    {
                        ["n"] = take, ["t"] = t.ToString(CultureInfo.InvariantCulture), ["use"] = inUse?.ContainsKey(take) == true, ["before"] = other ? with : null, ["by"] = way == null ? null : OtherVoice(r, way)?.Name,
                    });
                }
                int lacking = 0;
                bool recorded = HasRecording(s.Id, used);
                foreach (Way w in directions)
                {
                    Way? listed = s.Ways.FirstOrDefault(x => x.Id == w.Id);
                    int lacks = recorded ? 0 : Math.Max(0, s.Takes - Made(s.Id, w, there, gone, used));
                    lacking += lacks;
                    ways.Put(new JsonObject
                    {
                        ["id"] = w.Id, ["name"] = w.Name, ["model"] = w.Model, ["prompt"] = w.Prompt, ["lyrics"] = w.Plan != null ? w.Lyrics : null, ["seconds"] = w.Seconds, ["own"] = w.Own,
                        ["changed"] = listed != null && listed != w, ["made"] = made[w.Id], ["lacks"] = lacks, ["waiting"] = line.Count(j => j.Id == s.Id && j.Way == w.Id),
                        ["now"] = line.Any(j => j.Id == s.Id && j.Way == w.Id && j.RunningSince != null), ["error"] = errors.GetValueOrDefault($"{s.Id}/{w.Id}"),
                    });
                }
                sounds.Put(new JsonObject
                {
                    ["id"] = s.Id, ["group"] = s.Group, ["name"] = s.Name, ["model"] = s.Model, ["trial"] = s.Trial, ["takes"] = s.Takes, ["seconds"] = s.Seconds,
                    ["used"] = inUse?.Count ?? 0, ["made"] = all.Count, ["lacks"] = lacking, ["recordings"] = recordings, ["ways"] = ways, ["old"] = old,
                });
            }
            var models = new JsonObject();
            foreach (Voice v in voices.Values) models[v.Id] = new JsonObject { ["name"] = v.Name, ["sung"] = v.Kind == "ace", ["most"] = v.Most, ["there"] = comfyNow.Files.ContainsKey(v.Id) };
            var missing = new JsonArray();
            foreach (Missing m in comfyNow.Missing) missing.Put(new JsonObject { ["file"] = m.What, ["url"] = m.Url, ["folder"] = m.Folder, ["for"] = m.For, ["gb"] = m.Gigabytes, ["update"] = m.Update });
            var problems = new JsonArray();
            foreach (string p in comfyNow.Problems) problems.Put(p);
            Job? now = line.FirstOrDefault(j => j.RunningSince != null);
            double left = 0;
            bool known = line.Count > 0;
            foreach (Job j in line)
                if (byId.TryGetValue(j.Id, out Sound? s) && WayOf(s, j.Way) is { } w && took.TryGetValue(w.Model, out (double Seconds, int Count) t)) left += t.Seconds / t.Count;
                else known = false;
            return J.Text(new JsonObject
            {
                ["fault"] = listFault,
                ["comfy"] = new JsonObject
                {
                    ["state"] = comfyNow.State, ["address"] = comfyNow.Address, ["version"] = comfyNow.Version, ["device"] = comfyNow.Device,
                    ["old"] = comfyNow.Old, ["missing"] = missing, ["problems"] = problems,
                },
                ["line"] = new JsonObject
                {
                    ["count"] = line.Count, ["now"] = now == null || !byId.TryGetValue(now.Id, out Sound? being) ? null : $"{being.Name} ({WayOf(being, now.Way)?.Name})", ["take"] = now?.Take ?? 0,
                    ["since"] = now?.RunningSince is { } began ? Math.Round((DateTime.UtcNow - began).TotalSeconds) : 0,
                    ["left"] = known ? Math.Round(left) : null, ["painting"] = painting && now == null, ["notice"] = notice,
                },
                ["models"] = models,
                ["sounds"] = sounds,
            });
        }
    }

    // ------------------------------------------------------------------ the buttons

    private static string Count(int n) => n == 1 ? "1 take" : $"{n} takes";

    /// <summary>
    /// Puts takes into the line until each direction of the choice (the trial, a group, a sound, or all) has as many as the list asks for.
    /// Takes that were deleted count: they are not made again by this button. A sound with a recording in use is left out.
    /// </summary>
    public Said Make(string? group, bool trial, string? id = null)
    {
        lock (gate)
        {
            Refresh();
            Dictionary<string, SortedDictionary<int, long>> there = TakesThere(), gone = TakesThere(Removed), used = TakesThere(Picked);
            int added = 0;
            var left = new SortedSet<string>(StringComparer.Ordinal);
            List<string> order = [.. voices.Keys];
            // One model after the other: ComfyUI loads each of them once.
            foreach ((Sound s, Way w) in list.Where(s => trial ? s.Trial : !string.IsNullOrEmpty(id) ? s.Id == id : string.IsNullOrEmpty(group) || s.Group == group)
                .Where(s => !HasRecording(s.Id, used)).SelectMany(s => WaysOf(s).Select(w => (s, w))).OrderBy(x => order.IndexOf(x.w.Model)).ToList())
            {
                int lacks = s.Takes - Made(s.Id, w, there, gone, used);
                if (lacks <= 0) continue;
                if (comfyNow.State == "ready" && !comfyNow.Files.ContainsKey(w.Model)) { left.Add(voices[w.Model].Name); continue; }
                added += Add(s, w.Id, lacks, there, gone);
            }
            string rest = left.Count == 0 ? "" : $" What needs the {string.Join(" or the ", left.Select(n => n.ToLowerInvariant()))} was left out, because that file is missing.";
            if (added == 0 && left.Count > 0) return new Said(false, "Nothing was put into the line." + rest);
            if (added == 0) return new Said(true, line.Count > 0 ? "These takes wait in the line already." : "Nothing is missing here: every sound has a recording in the game, or its takes.");
            Begin();
            return new Said(true, Count(added) + (added == 1 ? " was" : " were") + " put into the line." + rest);
        }
    }

    public Said More(string id, string way, int count)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Sound? s) || WayOf(s, way) is not { } w) return new Said(false, "This direction is not in the list.");
            if (comfyNow.State == "ready" && !comfyNow.Files.ContainsKey(w.Model)) return new Said(false, $"The model for this is missing: {voices[w.Model].File}. The box about ComfyUI says where to get it.");
            int added = Add(s, w.Id, Math.Clamp(count, 1, MostAtATime), TakesThere(), TakesThere(Removed), first: true);
            if (added == 0) return new Said(false, $"“{s.Name}” has {MostTakes} takes. Delete some of them first.");
            Begin();
            return new Said(true, $"{Count(added)} of “{s.Name}” ({w.Name}) {(added == 1 ? "comes" : "come")} next.");
        }
    }

    /// <summary>
    /// The numbers of deleted takes are not used again: their seed would give the same sound again. The numbers of recordings are stepped over and do not
    /// count: the next recording that comes with the repository takes the number after them.
    /// </summary>
    private int Add(Sound s, string way, int count, Dictionary<string, SortedDictionary<int, long>> there, Dictionary<string, SortedDictionary<int, long>> gone, bool first = false)
    {
        if (count <= 0) return 0;
        var taken = new[] { there, gone, TakesThere(Picked) }.SelectMany(where => where.GetValueOrDefault(s.Id)?.Keys ?? Enumerable.Empty<int>()).ToHashSet();
        int top = taken.Where(n => !IsRecorded(s.Id, n)).Concat(line.Where(j => j.Id == s.Id).Select(j => j.Take)).DefaultIfEmpty(0).Max();
        int at = first ? line.FindLastIndex(j => j.PromptId != null) + 1 : line.Count, added = 0;
        while (added < count)
        {
            do top++; while (taken.Contains(top));
            if (top > MostTakes) break;
            line.Insert(at + added++, new Job { Id = s.Id, Way = way, Take = top });
        }
        if (added > 0) errors.Remove($"{s.Id}/{way}");
        return added;
    }

    private void Begin()
    {
        notice = null;
        failuresInRow = 0;
        Wake();
    }

    /// <summary>Empties the line. A take ComfyUI is making is finished and kept.</summary>
    public Said Stop()
    {
        lock (gate)
        {
            int waited = line.RemoveAll(j => j.PromptId == null);
            notice = null;
            return new Said(true, waited == 0 ? "Nothing was waiting." : Count(waited) + (waited == 1 ? " was" : " were") + " taken out of the line.");
        }
    }

    /// <summary>The game uses this take as well from now on, by turns with the others in use. The file is copied, so the take stays where it is.</summary>
    public Said Pick(string id, int take)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Sound? s) || take is < 1 or > MostTakes || FileIn(Incoming, id, take) is not { } file) return new Said(false, "That take is no longer there.");
            J.WriteFile(Path.Combine(Picked, Path.GetFileName(file)), File.ReadAllBytes(file));
            picks[$"{id}__{take}"] = RecordOf(id, take);
            SavePicks();
            int n = TakesOf(id, Picked).Count;
            return new Said(true, n == 1 ? $"The game now uses take {take} of “{s.Name}”." : $"The game now plays {n} takes of “{s.Name}” by turns.");
        }
    }

    public Said Unpick(string id, int take)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Sound? s) || take is < 0 or > MostTakes || FileIn(Picked, id, take) is not { } file) return new Said(false, "The game does not use that take.");
            string key = $"{id}__{take}";
            // When the take itself is not here, its sound is kept with the deleted ones, and with it what it was made with. A recording goes to the takes:
            // it cannot be made again, and stays on the page to be put back.
            if (FileIn(Incoming, id, take) != null) File.Delete(file);
            else if (IsRecorded(id, take))
            {
                Directory.CreateDirectory(Incoming);
                File.Move(file, Path.Combine(Incoming, Path.GetFileName(file)), overwrite: true);
                if (picks.TryGetValue(key, out JsonObject? r)) { takes[key] = (JsonObject)r.DeepClone(); SaveTakes(); }
            }
            else
            {
                Aside(file);
                if (picks.TryGetValue(key, out JsonObject? r) && takes.TryAdd(key, r)) SaveTakes();
            }
            picks.Remove(key);
            SavePicks();
            int n = TakesOf(id, Picked).Count;
            return new Said(true, n == 0 ? $"The game no longer has a sound for “{s.Name}”." : $"Taken out. The game uses {(n == 1 ? "1 other take" : $"{n} other takes")} of “{s.Name}”.");
        }
    }

    public Said Remove(string id, int take)
    {
        lock (gate)
        {
            if (!byId.TryGetValue(id, out Sound? s) || take is < 1 or > MostTakes || FileIn(Incoming, id, take) is not { } file) return new Said(false, "That take is no longer there.");
            Aside(file);
            return new Said(true, $"Take {take} of “{s.Name}” was deleted. It lies in sound/takes/removed.");
        }
    }

    private void Aside(string file)
    {
        string name = Path.GetFileNameWithoutExtension(file), kind = Path.GetExtension(file), to = Path.Combine(Removed, name + kind);
        Directory.CreateDirectory(Removed);
        for (int i = 2; File.Exists(to); i++) to = Path.Combine(Removed, $"{name}-{i}{kind}");
        File.Move(file, to);
    }

    /// <summary>
    /// Other words or another length for a direction. Empty words bring back those of the list, and take away a direction of the designer's
    /// own. The direction "new" is one more of the designer's own.
    /// </summary>
    public Said Words(string id, string way, string prompt, string? lyrics, double? seconds, string? name, string? model, bool make)
    {
        string said;
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Sound? s)) return new Said(false, "This sound is not in the list.");
            prompt = prompt.ReplaceLineEndings(" ").Trim();
            lyrics = lyrics?.ReplaceLineEndings("\n").Trim();
            if (prompt.Length > 1000 || lyrics?.Length > MostLetters) return new Said(false, "That is too long. A few short phrases work best.");
            Way? listed = s.Ways.FirstOrDefault(w => w.Id == way), was = way == "new" ? null : WayOf(s, way);
            if (way == "new")
            {
                if (prompt.Length == 0) return new Said(false, "Write the words for the new direction first.");
                int n = 1;
                while (words.ContainsKey($"{id}/own{n}") || takes.Values.Concat(picks.Values).Any(r => r.Str("way") == $"own{n}")) n++;
                way = $"own{n}";
            }
            else if (was == null) return new Said(false, "This direction is no longer there.");
            string with = listed != null ? listed.Model : model != null && voices.ContainsKey(model) ? model : was?.Model ?? s.Model;
            double length = Math.Round(Math.Clamp(seconds ?? was?.Seconds ?? s.Seconds, 1, voices[with].Most), 1);
            var o = new JsonObject();
            if (listed != null)
            {
                if (prompt.Length > 0)
                {
                    if (prompt != listed.Prompt) o["prompt"] = prompt;
                    if (lyrics != null && lyrics != listed.Lyrics) o["lyrics"] = lyrics;
                    if (length != listed.Seconds) o["seconds"] = length;
                }
            }
            else if (prompt.Length > 0)
            {
                name = name?.ReplaceLineEndings(" ").Trim();
                o["name"] = name is { Length: > 0 and <= 60 } ? name : was?.Name ?? "Your own words";
                o["model"] = with;
                o["prompt"] = prompt;
                if (voices[with].Kind == "ace") o["lyrics"] = lyrics ?? was?.Lyrics ?? "";
                o["seconds"] = length;
            }
            if (o.Count > 0) words[$"{id}/{way}"] = o; else words.Remove($"{id}/{way}");
            var all = new JsonObject();
            foreach ((string key, JsonObject w) in words) all[key] = w.DeepClone();
            if (all.Count > 0 || File.Exists(WordsFile))
            {
                J.WriteFile(WordsFile, J.Text(all, indented: true) + "\n");
                wordsRead = File.GetLastWriteTimeUtc(WordsFile);
            }
            if (WayOf(s, way) == null) return new Said(true, "The direction was taken away. Its takes are kept below as earlier ones.");
            said = was == null ? $"“{s.Name}” has one more direction." : "The words are saved.";
            if (!make) return new Said(true, said);
        }
        Said more = More(id, way, byId[id].Takes);
        return more with { Message = said + " " + more.Message };
    }

    public Said CheckAgain()
    {
        lock (gate) lookAgain = true;
        Wake();
        return new Said(true, "Looking for ComfyUI again.");
    }

    // ------------------------------------------------------------------ the rounds

    public void Start()
    {
        ending = new CancellationTokenSource();
        rounds = Task.Run(() => Rounds(ending.Token));
    }

    public async ValueTask DisposeAsync()
    {
        if (ending == null || rounds == null) return;
        await ending.CancelAsync();
        try { await rounds; }
        catch (OperationCanceledException) { }
        ending.Dispose();
    }

    private void Wake()
    {
        try { wake.Release(); }
        catch (SemaphoreFullException) { }
    }

    private async Task Rounds(CancellationToken end)
    {
        TimeSpan pace = TimeSpan.FromMilliseconds(Math.Max(20, tuning.PaceMs / 2));
        while (!end.IsCancellationRequested)
        {
            try { await Round(); }
            catch (Exception e) when (e is not OperationCanceledException) { own.Log("A round of the sounds failed: " + e); }
            bool busy;
            lock (gate) busy = line.Count > 0;
            try { await wake.WaitAsync(busy ? pace : pace * 6, end); }
            catch (OperationCanceledException) { return; }
        }
    }

    private async Task Round()
    {
        round++;
        DateTime now = DateTime.UtcNow;
        bool work, watched, again;
        lock (gate)
        {
            work = line.Count > 0;
            watched = now - asked < TimeSpan.FromSeconds(20);
            again = lookAgain;
        }
        // ComfyUI is asked about itself only while somebody looks at the page or a take waits.
        if (!work && !watched && !again) return;
        ComfyNow c = comfyNow;
        TimeSpan old = TimeSpan.FromSeconds(c.State == "ready" ? tuning.StatusSeconds * 6 : tuning.StatusSeconds);
        if (again || c.State == "looking" || now - looked > old) c = await Look();
        if (!work || c.State != "ready") return;

        List<Job> handed;
        lock (gate) handed = line.Where(j => j.PromptId != null).ToList();
        foreach (Job job in handed)
        {
            Comfy.Outcome outcome = await comfy.Collect(c.Address, job.PromptId!, tuning.AnswerSeconds, sound: true);
            if (outcome.NoAnswer)
            {
                // Slow is not away: it is asked again. Only a clear span without an answer sends the program looking anew.
                if (++missed >= 3) { missed = 0; looked = DateTime.MinValue; }
                return;
            }
            missed = 0;
            if (outcome.Picture != null) Arrived(job, outcome.Picture);
            else if (outcome.Failure != null) lock (gate) Fail(job, outcome.Failure);
        }
        lock (gate) handed = line.Where(j => j.PromptId != null).ToList();
        if (handed.Count > 0 && round % 2 == 0)
        {
            (Comfy.QueueNow? queue, _) = await comfy.QueueIds(c.Address, tuning.AnswerSeconds);
            if (queue != null) lock (gate) Watch(queue);
        }
        while (await HandOver(c)) { }
    }

    private void Watch(Comfy.QueueNow queue)
    {
        foreach (Job job in line.Where(j => j.PromptId != null).ToList())
        {
            if (queue.Running.Contains(job.PromptId!)) { job.Misses = 0; job.RunningSince ??= DateTime.UtcNow; }
            else if (queue.Waiting.Contains(job.PromptId!)) job.Misses = 0;
            else if (++job.Misses >= 4)
            {
                // Neither in the queue nor among the finished jobs: ComfyUI was started anew, or its queue was emptied.
                if (job.Sendings >= 2) Fail(job, "ComfyUI dropped this take twice without making it. Look at ComfyUI's own window for the reason.");
                else { job.PromptId = null; job.RunningSince = null; job.Misses = 0; }
            }
        }
    }

    private void Arrived(Job job, byte[] flac)
    {
        lock (gate)
        {
            DateTime now = DateTime.UtcNow;
            line.Remove(job);
            failuresInRow = 0;
            errors.Remove($"{job.Id}/{job.Way}");
            if (!byId.TryGetValue(job.Id, out Sound? s)) return;
            J.WriteFile(Path.Combine(Incoming, $"{job.Id}__{job.Take}{(flac.AsSpan().StartsWith("OggS"u8) ? ".opus" : ".flac")}"), flac);
            takes[$"{job.Id}__{job.Take}"] = job.Record;
            SaveTakes();
            // The first take after a model is loaded takes far longer, so the time is counted from the second on.
            if (now - lastArrival < TimeSpan.FromMinutes(5) && job.RunningSince is { } began)
            {
                string model = WayOf(s, job.Way)?.Model ?? s.Model;
                (double seconds, int count) = took.GetValueOrDefault(model);
                double one = Math.Max(0.2, (now - (began > lastArrival ? began : lastArrival)).TotalSeconds);
                took[model] = count >= 20 ? (seconds * 0.95 + one, count) : (seconds + one, count + 1);
            }
            lastArrival = now;
        }
    }

    private void Fail(Job job, string why)
    {
        line.Remove(job);
        errors[$"{job.Id}/{job.Way}"] = why;
        own.Log($"Sound {job.Id}, take {job.Take}, could not be made: {why}");
        if (++failuresInRow < FailuresToStop || line.Count == 0) return;
        int waited = line.RemoveAll(j => j.PromptId == null);
        notice = $"{FailuresToStop} takes in a row could not be made, so the line was emptied ({Count(waited)}). The last reason: {why}";
        failuresInRow = 0;
    }

    private async Task<bool> HandOver(ComfyNow c)
    {
        Job? job;
        JsonObject graph;
        bool unanswered;
        lock (gate)
        {
            if (line.Count(j => j.PromptId != null) >= AtOnce) return false;
            // What a missing model would be needed for stays in the line and does not hold up the rest.
            job = line.FirstOrDefault(j => j.PromptId == null && (!byId.TryGetValue(j.Id, out Sound? x) || WayOf(x, j.Way) is not { } y || c.Files.ContainsKey(y.Model)));
            if (job == null) return false;
            if (!byId.TryGetValue(job.Id, out Sound? s) || WayOf(s, job.Way) is not { } w) { line.Remove(job); return true; }
            Voice voice = voices[w.Model];
            long seed = s.Seed + job.Take;
            graph = Graph(c.Files[w.Model], c.Encoder ?? "", voice, w, seed, job.Prefix, Small(s));
            job.Record = new JsonObject
            {
                ["way"] = w.Id, ["name"] = w.Name, ["prompt"] = w.Prompt, ["seconds"] = w.Seconds, ["seed"] = seed, ["model"] = voice.File, ["steps"] = voice.Steps, ["cfg"] = voice.Cfg,
                ["made"] = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ", CultureInfo.InvariantCulture),
            };
            if (w.Plan is { } p)
            {
                job.Record["lyrics"] = w.Lyrics;
                job.Record["plan"] = new JsonObject { ["bpm"] = p.Bpm, ["key"] = p.Key, ["time"] = p.Time, ["language"] = p.Language, ["score"] = p.Score };
            }
            unanswered = job.Unanswered;
        }
        if (unanswered)
        {
            // It was sent before and no answer came. If it is in ComfyUI's queue all the same, it is not sent twice.
            (Comfy.QueueNow? queue, _) = await comfy.QueueIds(c.Address, tuning.AnswerSeconds);
            if (queue == null) return false;
            lock (gate)
            {
                job.Unanswered = false;
                if (queue.ByPrefix.TryGetValue(job.Prefix, out string? there)) { job.PromptId = there; return true; }
            }
        }
        (string? id, string? refusal, bool noAnswer) = await comfy.Queue(c.Address, graph, clientId, tuning.SendSeconds);
        lock (gate)
        {
            if (noAnswer) { job.Unanswered = true; return false; }
            if (id == null) { if (line.Contains(job)) Fail(job, "ComfyUI refused the job: " + refusal); return line.Count > 0; }
            job.PromptId = id;
            job.Sendings++;
            // The line was emptied while the take was on its way: it is made all the same, and kept.
            if (!line.Contains(job)) line.Insert(0, job);
            return true;
        }
    }

    /// <summary>
    /// The workflow of a sound, box by box, as ComfyUI's own templates for Stable Audio 3 and ACE Music V1 Flash have it. At cfg 1 words that say
    /// what is not wanted have no effect, so there are none.
    /// </summary>
    private static JsonObject Graph(string checkpoint, string encoder, Voice voice, Way w, long seed, string prefix, bool small)
    {
        static JsonArray From(string box, int output) => new(box, output);
        static JsonObject Box(string kind, JsonObject inputs) => new() { ["class_type"] = kind, ["inputs"] = inputs };
        var graph = new JsonObject { ["1"] = Box("CheckpointLoaderSimple", new JsonObject { ["ckpt_name"] = checkpoint }) };
        if (voice.Kind == "ace")
        {
            Plan p = w.Plan ?? new Plan(80, "D minor", "4", "la", false);
            graph["3"] = Box("TextEncodeAceMusicFlash", new JsonObject
            {
                ["clip"] = From("1", 1), ["caption"] = w.Prompt, ["lyrics"] = w.Lyrics, ["duration"] = w.Seconds, ["seed"] = seed, ["use_abc"] = p.Score,
                ["plan_mode"] = "use supplied plan",
                // YAML. A quoted text of JSON is one of YAML as well. The length is put in by ComfyUI.
                ["plan_mode.plan"] = $"bpm: {p.Bpm}\ncaption: {J.Quote(w.Prompt)}\nduration: 0\nkeyscale: {p.Key}\nlanguage: {p.Language}\ntimesignature: {p.Time}",
                ["abc"] = "", ["loop_depth"] = 2,
                ["music_temperature"] = 1.0, ["music_top_k"] = 100, ["music_top_p"] = 0.95, ["music_repetition_penalty"] = 1.2, ["music_penalty_window"] = 50,
                ["abc_temperature"] = 0.7, ["abc_top_k"] = 30, ["abc_top_p"] = 0.9, ["abc_repetition_penalty"] = 1.005, ["abc_penalty_window"] = 100,
            });
            graph["4"] = Box("ConditioningZeroOut", new JsonObject { ["conditioning"] = From("3", 0) });
            graph["5"] = Box("EmptyAceMusicFlashLatentAudio", new JsonObject { ["seconds"] = From("3", 1), ["batch_size"] = 1 });
        }
        else
        {
            graph["2"] = Box("CLIPLoader", new JsonObject { ["clip_name"] = encoder, ["type"] = "stable_audio", ["device"] = "default" });
            graph["3"] = Box("CLIPTextEncode", new JsonObject { ["clip"] = From("2", 0), ["text"] = w.Prompt });
            graph["4"] = Box("CLIPTextEncode", new JsonObject { ["clip"] = From("2", 0), ["text"] = "" });
            graph["5"] = Box("EmptyLatentAudio", new JsonObject { ["seconds"] = w.Seconds, ["batch_size"] = 1 });
        }
        graph["6"] = Box("KSampler", new JsonObject
        {
            ["model"] = From("1", 0), ["positive"] = From("3", 0), ["negative"] = From("4", 0), ["latent_image"] = From("5", 0),
            ["seed"] = seed, ["steps"] = voice.Steps, ["cfg"] = voice.Cfg, ["sampler_name"] = voice.Kind == "ace" ? "ab3" : "lcm", ["scheduler"] = "simple", ["denoise"] = 1.0,
        });
        graph["7"] = Box("VAEDecodeAudio", new JsonObject { ["samples"] = From("6", 0), ["vae"] = From("1", 2) });
        var save = new JsonObject { ["audio"] = From("7", 0), ["filename_prefix"] = prefix };
        if (small) save["quality"] = "192k";
        graph["8"] = Box(small ? "SaveAudioOpus" : "SaveAudio", save);
        return graph;
    }

    // ------------------------------------------------------------------ ComfyUI: is it there, and does it have what the sounds need

    private async Task<ComfyNow> Look()
    {
        var addresses = new List<string>();
        foreach (string? a in tuning.Comfy != null ? new[] { tuning.Comfy } : [comfyNow.Address, own.ComfyAddress, "http://127.0.0.1:8188", "http://127.0.0.1:8000"])
            if (a?.Trim().TrimEnd('/') is { Length: > 0 } address && !addresses.Contains(address)) addresses.Add(address);
        string found = "";
        JsonNode? stats = null;
        foreach (string address in addresses)
            if ((stats = await comfy.Stats(address, tuning.AnswerSeconds < 6 ? tuning.AnswerSeconds : 6)) != null) { found = address; break; }

        ComfyNow next;
        // While ComfyUI loads a model or works on a take, it may not answer for a while. That is not being away.
        bool handed;
        lock (gate) handed = line.Any(j => j.PromptId != null);
        if (stats != null && found != comfyNow.Address) comfy.Follow(found);
        if (stats == null && comfyNow.There && handed && DateTime.UtcNow - comfy.Beat().LastAnswer < TimeSpan.FromSeconds(tuning.AwaySeconds)) next = comfyNow;
        else if (stats == null) next = new ComfyNow("away");
        else
        {
            string device = stats.At("devices") is JsonArray { Count: > 0 } devices ? devices[0].Str("name") ?? "" : "";
            if (stats.At("devices") is JsonArray { Count: > 0 } d && J.AsNumber(d[0].At("vram_total")) is double memory && memory > 0)
                device += string.Create(CultureInfo.InvariantCulture, $", {memory / (1024.0 * 1024 * 1024):0.#} GB of video memory");
            string version = stats.At("system").Str("comfyui_version") ?? "";
            var info = new Dictionary<string, JsonNode?>(StringComparer.Ordinal);
            bool silent = false;
            foreach (string box in Common.Concat(BoxesOf.Values.SelectMany(b => b)))
            {
                (info[box], bool none) = await comfy.NodeInfo(found, box);
                if (none) { silent = true; break; }
            }
            if (silent) next = comfyNow.There ? comfyNow : new ComfyNow("away");
            else
            {
                List<Voice> all;
                Missing? words;
                lock (gate) { all = [.. voices.Values]; words = encoder; }
                var problems = new List<string>();
                var missing = new List<Missing>();
                var files = new Dictionary<string, string>(StringComparer.Ordinal);
                List<string> boxes = Common.Concat(BoxesOf["stable"]).Where(b => info[b] == null).ToList();
                if (boxes.Count > 0) problems.Add($"This ComfyUI has no box named {string.Join(", ", boxes)}. Update ComfyUI.");
                else if (Comfy.Choices(info["CLIPLoader"], "type") is { } types && !types.Contains("stable_audio")) problems.Add("This ComfyUI does not know Stable Audio. Update ComfyUI.");
                string? text = words == null ? null : Comfy.FindChoice(Comfy.Choices(info["CLIPLoader"], "clip_name"), words.What);
                foreach (Voice v in all)
                {
                    string? file = Comfy.FindChoice(Comfy.Choices(info["CheckpointLoaderSimple"], "ckpt_name"), v.File);
                    bool knows = Common.Concat(BoxesOf[v.Kind]).All(b => info[b] != null);
                    if (file != null && knows && (v.Kind != "stable" || text != null)) files[v.Id] = file;
                    string? update = knows || v.Needs.Length == 0 ? null : $"needs ComfyUI {v.Needs} or newer: update it first";
                    if ((file == null || update != null) && !v.Optional) missing.Add(new Missing(v.File, file == null ? v.Url + "?download=true" : "", @"ComfyUI\models\checkpoints", v.For, v.Gigabytes, update));
                }
                if (text == null && words != null) missing.Insert(0, words with { Url = words.Url + "?download=true" });
                bool ready = problems.Count == 0 && files.Count > 0;
                next = new ComfyNow(ready ? "ready" : "notready", found, version, device, text, IsOld(version)) { Files = files, Missing = missing, Problems = problems };
            }
        }
        lock (gate)
        {
            if (next.State != comfyNow.State) own.Log($"The sounds: ComfyUI is {next.State} {next.Address} {string.Join(" | ", next.Problems.Concat(next.Missing.Select(m => "missing " + m.What)))}");
            comfyNow = next;
            looked = DateTime.UtcNow;
            lookAgain = false;
        }
        return next;
    }

    /// <summary>Stable Audio 3 came with ComfyUI 0.22.0.</summary>
    private static bool IsOld(string version) => Version.TryParse(version.Split('-', '+')[0], out Version? v) && v < new Version(0, 22, 0);
}
