using System.Globalization;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio;

/// <summary>
/// The sounds of the game: which there are, their takes, which take the game uses, and the line of takes to make.
/// ComfyUI makes them with Stable Audio 3. The files are the truth here as well:
/// <code>
/// sound/sounds.json                     every sound: model, length, number of takes, words, seed (committed; only read)
/// sound/words.json                      words and lengths the designer changed on the page (committed)
/// sound/incoming/&lt;id&gt;__&lt;take&gt;.flac      the takes (they stay on this computer)
/// sound/incoming/takes.json             with which words each take was made (stays on this computer)
/// sound/incoming/removed/               takes that were deleted: moved here, never erased
/// sound/picked/&lt;id&gt;.flac                the take the game uses (committed)
/// sound/picked/manifest.js              which sounds there are, for the game (committed)
/// sound/picks.json                      which take each of them is, and its words (committed)
/// </code>
/// The takes carry the same names as those of sound/Make-Sounds.ps1, so each finds what the other made.
/// ComfyUI does one thing at a time. While takes wait here the pictures are held back (see <see cref="Busy"/>), so
/// that ComfyUI does not load the picture model and the sound model by turns.
/// </summary>
public sealed partial class Sounds : IAsyncDisposable
{
    private const int AtOnce = 2, FailuresToStop = 3, MostTakes = 99, MostAtATime = 12;

    /// <summary>Where ComfyUI's own copy of the three files lies. No account is needed there.</summary>
    private const string Source = "https://huggingface.co/Comfy-Org/stable-audio-3/resolve/main/";

    /// <summary>The boxes of ComfyUI a sound is made with.</summary>
    private static readonly string[] Boxes = ["CheckpointLoaderSimple", "CLIPLoader", "CLIPTextEncode", "EmptyLatentAudio", "KSampler", "VAEDecodeAudio", "SaveAudio"];

    private sealed record Sound(string Id, string Group, string Name, string Model, double Seconds, int Takes, bool Trial, string Prompt, long Seed);
    private sealed record Voice(string Id, string File, int Steps, double Cfg);
    private sealed record Missing(string What, string Url, string Folder);

    private sealed class Job
    {
        public required string Id { get; init; }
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
    private readonly Dictionary<string, Voice> voices = new(StringComparer.Ordinal);
    private readonly Dictionary<string, (string? Prompt, double? Seconds)> words = new(StringComparer.Ordinal);
    private readonly Dictionary<string, JsonObject> takes = new(StringComparer.Ordinal), picks = new(StringComparer.Ordinal);
    private readonly List<Job> line = [];
    private readonly Dictionary<string, string> errors = new(StringComparer.Ordinal);
    private readonly Dictionary<string, (double Seconds, int Count)> took = new(StringComparer.Ordinal);
    private readonly SemaphoreSlim wake = new(0, 1);
    private readonly string clientId = Guid.NewGuid().ToString("N");
    private string encoderFile = "";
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
        lock (gate) Refresh();
    }

    /// <summary>Takes are being made or wait, and ComfyUI can make them: the pictures wait until they are done. A take whose model is missing holds nothing up.</summary>
    public bool Busy { get { lock (gate) return comfyNow.State == "ready" && line.Any(j => j.PromptId != null || Can(j.Id)); } }

    private bool Can(string id) => byId.TryGetValue(id, out Sound? s) && comfyNow.Files.ContainsKey(s.Model);

    /// <summary>The number of takes that are still to come.</summary>
    public int Waiting { get { lock (gate) return line.Count; } }

    // ------------------------------------------------------------------ files

    private string ListFile => Path.Combine(folder, "sounds.json");
    private string WordsFile => Path.Combine(folder, "words.json");
    private string TakesFile => Path.Combine(folder, "incoming", "takes.json");
    private string PicksFile => Path.Combine(folder, "picks.json");
    private string ManifestFile => Path.Combine(folder, "picked", "manifest.js");
    private string TakeFile(string id, int take) => Path.Combine(folder, "incoming", $"{id}__{take}.flac");
    private string PickedFile(string id) => Path.Combine(folder, "picked", id + ".flac");
    private static bool There(string file) => new FileInfo(file) is { Exists: true, Length: > 0 };

    [GeneratedRegex(@"^([a-z0-9]+(?:-[a-z0-9]+)*)__([1-9][0-9]?)\z")]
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

    /// <summary>Reads the lists again where they changed: a sync may have brought new words.</summary>
    private void Refresh()
    {
        if (Changed(ListFile, ref listRead)) ReadList();
        if (Changed(WordsFile, ref wordsRead))
        {
            words.Clear();
            if (J.ReadFile(WordsFile) is JsonObject all)
                foreach ((string id, JsonNode? w) in all) words[id] = (w.Str("prompt"), J.AsNumber(w.At("seconds")));
        }
        if (Changed(TakesFile, ref takesRead)) ReadRecords(TakesFile, takes);
        if (Changed(PicksFile, ref picksRead)) ReadRecords(PicksFile, picks);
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
        voices.Clear();
        listFault = null;
        JsonNode? all = J.ReadFile(ListFile);
        if (all == null)
        {
            listFault = "The list of sounds (sound/sounds.json) is not there or could not be read. Sync the repository again.";
            return;
        }
        encoderFile = all.Str("text_encoder") ?? "";
        if (all.At("models") is JsonObject models)
            foreach ((string id, JsonNode? m) in models) voices[id] = new Voice(id, m.Str("file") ?? "", (int)m.Num("steps", 8), m.Num("cfg", 1));
        if (all.At("sounds") is not JsonArray sounds) return;
        foreach (JsonNode? s in sounds)
        {
            string id = s.Str("id") ?? "";
            if (!IdShape().IsMatch(id) || byId.ContainsKey(id) || !voices.ContainsKey(s.Str("model") ?? "")) continue;
            var sound = new Sound(id, s.Str("group") ?? "", s.Str("name") ?? id, s.Str("model")!, s.Num("seconds", 3), (int)Math.Clamp(s.Num("takes", 2), 1, MostAtATime),
                s.Flag("trial"), s.Str("prompt") ?? "", J.AsWhole(s.At("seed")) ?? 1);
            list.Add(sound);
            byId[id] = sound;
        }
    }

    private (string Prompt, double Seconds) WordsOf(Sound s) =>
        words.TryGetValue(s.Id, out (string? Prompt, double? Seconds) w) ? (w.Prompt ?? s.Prompt, w.Seconds ?? s.Seconds) : (s.Prompt, s.Seconds);

    /// <summary>The takes there are, by sound.</summary>
    private Dictionary<string, SortedDictionary<int, long>> TakesThere(string under = "incoming")
    {
        var found = new Dictionary<string, SortedDictionary<int, long>>(StringComparer.Ordinal);
        var where = new DirectoryInfo(Path.Combine(folder, under));
        if (!where.Exists) return found;
        foreach (FileInfo file in where.EnumerateFiles("*.flac"))
        {
            Match m = TakeShape().Match(Path.GetFileNameWithoutExtension(file.Name));
            if (!m.Success || file.Length == 0 || !byId.ContainsKey(m.Groups[1].Value)) continue;
            if (!found.TryGetValue(m.Groups[1].Value, out SortedDictionary<int, long>? of)) found[m.Groups[1].Value] = of = [];
            of[int.Parse(m.Groups[2].ValueSpan, CultureInfo.InvariantCulture)] = file.LastWriteTimeUtc.Ticks;
        }
        return found;
    }

    /// <summary>
    /// Which take the game uses. The record says it. Where a sound was picked without one (by the script), the take
    /// with the same content is it. 0: a sound is there, and no take is known to be it.
    /// </summary>
    private int? PickOf(string id, SortedDictionary<int, long>? there)
    {
        string picked = PickedFile(id);
        if (!There(picked)) return null;
        if (picks.TryGetValue(id, out JsonObject? r)) return (int)(J.AsWhole(r.At("take")) ?? 0);
        if (there == null) return 0;
        long size = new FileInfo(picked).Length;
        foreach (int take in there.Keys)
            if (new FileInfo(TakeFile(id, take)).Length == size && File.ReadAllBytes(TakeFile(id, take)).AsSpan().SequenceEqual(File.ReadAllBytes(picked)))
            {
                picks[id] = RecordOf(id, take);
                SavePicks();
                return take;
            }
        return 0;
    }

    private JsonObject RecordOf(string id, int take)
    {
        JsonObject r = takes.TryGetValue($"{id}__{take}", out JsonObject? known) ? (JsonObject)known.DeepClone() : [];
        r["take"] = take;
        return r;
    }

    private void SaveRecords(string file, IEnumerable<KeyValuePair<string, JsonObject>> records, ref DateTime read)
    {
        var all = new JsonObject();
        foreach ((string key, JsonObject r) in records) all[key] = r.DeepClone();
        J.WriteFile(file, J.Text(all, indented: true) + "\n");
        read = File.GetLastWriteTimeUtc(file);
    }

    private void SaveTakes() => SaveRecords(TakesFile, takes.OrderBy(p => p.Key, StringComparer.Ordinal), ref takesRead);

    /// <summary>Notes the picks, and tells the game which sounds there are.</summary>
    private void SavePicks()
    {
        SaveRecords(PicksFile, list.Where(s => picks.ContainsKey(s.Id)).Select(s => KeyValuePair.Create(s.Id, picks[s.Id])), ref picksRead);
        WriteManifest();
    }

    private void WriteManifest()
    {
        var there = new JsonObject();
        foreach (Sound s in list)
            if (new FileInfo(PickedFile(s.Id)) is { Exists: true, Length: > 0 } file)
                there[s.Id] = new JsonObject { ["file"] = s.Id + ".flac", ["group"] = s.Group, ["size"] = file.Length, ["take"] = picks.TryGetValue(s.Id, out JsonObject? r) ? J.AsWhole(r.At("take")) ?? 0 : 0 };
        string text = "window.GRAVITAS_SOUNDS = " + J.Text(new JsonObject { ["v"] = 1, ["sounds"] = there }) + ";\n";
        bool was = File.Exists(ManifestFile);
        if (was ? File.ReadAllText(ManifestFile).ReplaceLineEndings("\n") == text : there.Count == 0) return;
        J.WriteFile(ManifestFile, text);
    }

    /// <summary>The file of a take, or with take 0 the sound the game uses. Null when there is none.</summary>
    public string? FileOf(string id, int take)
    {
        lock (gate)
        {
            if (!byId.ContainsKey(id) || take is < 0 or > MostTakes) return null;
            string file = take == 0 ? PickedFile(id) : TakeFile(id, take);
            return There(file) ? file : null;
        }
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
            Dictionary<string, SortedDictionary<int, long>> there = TakesThere();
            var sounds = new JsonArray();
            foreach (Sound s in list)
            {
                (string prompt, double seconds) = WordsOf(s);
                there.TryGetValue(s.Id, out SortedDictionary<int, long>? of);
                var made = new JsonArray();
                foreach ((int take, long t) in of ?? [])
                {
                    string? with = takes.TryGetValue($"{s.Id}__{take}", out JsonObject? r) ? r.Str("prompt") : null;
                    made.Put(new JsonObject { ["n"] = take, ["t"] = t.ToString(CultureInfo.InvariantCulture), ["before"] = with != null && with != prompt ? with : null });
                }
                var o = new JsonObject
                {
                    ["id"] = s.Id, ["group"] = s.Group, ["name"] = s.Name, ["model"] = s.Model, ["trial"] = s.Trial, ["takes"] = s.Takes,
                    ["prompt"] = prompt, ["seconds"] = seconds, ["changed"] = prompt != s.Prompt || seconds != s.Seconds, ["made"] = made, ["waiting"] = line.Count(j => j.Id == s.Id),
                    ["now"] = line.Any(j => j.Id == s.Id && j.RunningSince != null), ["error"] = errors.GetValueOrDefault(s.Id),
                };
                if (PickOf(s.Id, of) is { } pick)
                {
                    o["pick"] = pick;
                    o["pickT"] = File.GetLastWriteTimeUtc(PickedFile(s.Id)).Ticks.ToString(CultureInfo.InvariantCulture);
                }
                sounds.Put(o);
            }
            var missing = new JsonArray();
            foreach (Missing m in comfyNow.Missing) missing.Put(new JsonObject { ["file"] = m.What, ["url"] = m.Url, ["folder"] = m.Folder });
            var problems = new JsonArray();
            foreach (string p in comfyNow.Problems) problems.Put(p);
            Job? now = line.FirstOrDefault(j => j.RunningSince != null);
            double left = 0;
            bool known = line.Count > 0;
            foreach (Job j in line)
                if (byId.TryGetValue(j.Id, out Sound? s) && took.TryGetValue(s.Model, out (double Seconds, int Count) t)) left += t.Seconds / t.Count;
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
                    ["count"] = line.Count, ["now"] = now == null ? null : byId.GetValueOrDefault(now.Id)?.Name, ["take"] = now?.Take ?? 0,
                    ["since"] = now?.RunningSince is { } began ? Math.Round((DateTime.UtcNow - began).TotalSeconds) : 0,
                    ["left"] = known ? Math.Round(left) : null, ["painting"] = painting && now == null, ["notice"] = notice,
                },
                ["sounds"] = sounds,
            });
        }
    }

    // ------------------------------------------------------------------ the buttons

    private static string Count(int n) => n == 1 ? "1 take" : $"{n} takes";

    /// <summary>Puts takes into the line until each sound of the choice has as many as the list asks for. A sound that is picked needs no more.</summary>
    public Said Make(string? group, bool trial)
    {
        lock (gate)
        {
            Refresh();
            Dictionary<string, SortedDictionary<int, long>> there = TakesThere();
            int added = 0, left = 0;
            // The effects first, then the large model: ComfyUI loads each model once.
            foreach (Sound s in list.Where(s => trial ? s.Trial : string.IsNullOrEmpty(group) || s.Group == group).OrderBy(s => s.Model == "sfx" ? 0 : 1))
            {
                if (There(PickedFile(s.Id))) continue;
                if (comfyNow.State == "ready" && !Can(s.Id)) { left++; continue; }
                int have = (there.TryGetValue(s.Id, out SortedDictionary<int, long>? of) ? of.Count : 0) + line.Count(j => j.Id == s.Id);
                added += Add(s, s.Takes - have, there);
            }
            string rest = left == 0 ? "" : $" {left} {(left == 1 ? "sound was" : "sounds were")} left out, because the model for {(left == 1 ? "it" : "them")} is missing.";
            if (added == 0 && left > 0) return new Said(false, "Nothing was put into the line." + rest);
            if (added == 0) return new Said(true, line.Count > 0 ? "These takes wait in the line already." : "Nothing is missing here: every sound has its takes, or is picked.");
            Begin();
            return new Said(true, Count(added) + (added == 1 ? " was" : " were") + " put into the line." + rest);
        }
    }

    public Said More(string id, int count)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Sound? s)) return new Said(false, "This sound is not in the list.");
            if (comfyNow.State == "ready" && !Can(id)) return new Said(false, $"The model for “{s.Name}” is missing: {voices[s.Model].File}. The box about ComfyUI says where to get it.");
            int added = Add(s, Math.Clamp(count, 1, MostAtATime), TakesThere(), first: true);
            if (added == 0) return new Said(false, $"“{s.Name}” has {MostTakes} takes. Delete some of them first.");
            Begin();
            return new Said(true, $"{Count(added)} of “{s.Name}” {(added == 1 ? "comes" : "come")} next.");
        }
    }

    /// <summary>The numbers of deleted takes are not used again: their seed would give the same sound again.</summary>
    private int Add(Sound s, int count, Dictionary<string, SortedDictionary<int, long>> there, bool first = false)
    {
        if (count <= 0) return 0;
        int top = 0;
        if (there.TryGetValue(s.Id, out SortedDictionary<int, long>? of) && of.Count > 0) top = of.Keys.Last();
        if (TakesThere(Path.Combine("incoming", "removed")).TryGetValue(s.Id, out SortedDictionary<int, long>? gone) && gone.Count > 0) top = Math.Max(top, gone.Keys.Last());
        foreach (Job j in line.Where(j => j.Id == s.Id)) top = Math.Max(top, j.Take);
        int at = first ? line.FindLastIndex(j => j.PromptId != null) + 1 : line.Count, added = 0;
        while (added < count && top < MostTakes) line.Insert(at + added++, new Job { Id = s.Id, Take = ++top });
        if (added > 0) errors.Remove(s.Id);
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

    /// <summary>The game uses this take from now on. The file is copied, so the take stays where it is.</summary>
    public Said Pick(string id, int take)
    {
        lock (gate)
        {
            if (!byId.TryGetValue(id, out Sound? s) || take < 1 || FileOf(id, take) is not { } file) return new Said(false, "That take is no longer there.");
            J.WriteFile(PickedFile(id), File.ReadAllBytes(file));
            picks[id] = RecordOf(id, take);
            SavePicks();
            return new Said(true, $"The game now uses take {take} of “{s.Name}”.");
        }
    }

    public Said Unpick(string id)
    {
        lock (gate)
        {
            if (!byId.TryGetValue(id, out Sound? s) || !There(PickedFile(id))) return new Said(false, "The game has no sound here.");
            // When no take holds the same sound, it is kept with the deleted takes.
            int take = PickOf(id, TakesThere().GetValueOrDefault(id)) ?? 0;
            if (take > 0 && There(TakeFile(id, take))) File.Delete(PickedFile(id));
            else Aside(PickedFile(id), id, take);
            picks.Remove(id);
            SavePicks();
            return new Said(true, $"The game no longer has a sound for “{s.Name}”.");
        }
    }

    public Said Remove(string id, int take)
    {
        lock (gate)
        {
            if (!byId.TryGetValue(id, out Sound? s) || take < 1 || FileOf(id, take) is not { } file) return new Said(false, "That take is no longer there.");
            Aside(file, id, take);
            return new Said(true, $"Take {take} of “{s.Name}” was deleted. It lies in sound/incoming/removed.");
        }
    }

    private void Aside(string file, string id, int take)
    {
        string removed = Path.Combine(folder, "incoming", "removed"), to = Path.Combine(removed, take > 0 ? $"{id}__{take}.flac" : $"{id}__picked.flac");
        Directory.CreateDirectory(removed);
        for (int i = 2; File.Exists(to); i++) to = Path.Combine(removed, $"{id}__{take}-{i}.flac");
        File.Move(file, to);
    }

    /// <summary>Other words or another length for a sound. Empty words bring back those of the list.</summary>
    public Said Words(string id, string prompt, double? seconds, bool make)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Sound? s)) return new Said(false, "This sound is not in the list.");
            prompt = prompt.ReplaceLineEndings(" ").Trim();
            if (prompt.Length > 1000) return new Said(false, "That is too long. A few short phrases work best.");
            double most = s.Model == "sfx" ? 120 : 360;
            double length = Math.Round(Math.Clamp(seconds ?? s.Seconds, 1, most), 1);
            if (prompt.Length == 0) { prompt = s.Prompt; length = s.Seconds; }
            if (prompt == s.Prompt && length == s.Seconds) words.Remove(id);
            else words[id] = (prompt == s.Prompt ? null : prompt, length == s.Seconds ? null : length);
            var all = new JsonObject();
            foreach (Sound one in list)
                if (words.TryGetValue(one.Id, out (string? Prompt, double? Seconds) w))
                {
                    var o = new JsonObject();
                    if (w.Prompt != null) o["prompt"] = w.Prompt;
                    if (w.Seconds != null) o["seconds"] = w.Seconds;
                    all[one.Id] = o;
                }
            if (all.Count > 0 || File.Exists(WordsFile))
            {
                J.WriteFile(WordsFile, J.Text(all, indented: true) + "\n");
                wordsRead = File.GetLastWriteTimeUtc(WordsFile);
            }
            if (!make) return new Said(true, $"The words of “{s.Name}” are saved.");
        }
        Said more = More(id, byId[id].Takes);
        return more with { Message = "The words are saved. " + more.Message };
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
            errors.Remove(job.Id);
            if (!byId.TryGetValue(job.Id, out Sound? s)) return;
            J.WriteFile(TakeFile(job.Id, job.Take), flac);
            takes[$"{job.Id}__{job.Take}"] = job.Record;
            SaveTakes();
            // The first take after a model is loaded takes far longer, so the time is counted from the second on.
            if (now - lastArrival < TimeSpan.FromMinutes(5) && job.RunningSince is { } began)
            {
                (double seconds, int count) = took.GetValueOrDefault(s.Model);
                double one = Math.Max(0.2, (now - (began > lastArrival ? began : lastArrival)).TotalSeconds);
                took[s.Model] = count >= 20 ? (seconds * 0.95 + one, count) : (seconds + one, count + 1);
            }
            lastArrival = now;
        }
    }

    private void Fail(Job job, string why)
    {
        line.Remove(job);
        errors[job.Id] = why;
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
            job = line.FirstOrDefault(j => j.PromptId == null && (!byId.TryGetValue(j.Id, out Sound? x) || c.Files.ContainsKey(x.Model)));
            if (job == null) return false;
            if (!byId.TryGetValue(job.Id, out Sound? s) || c.Encoder == null) { line.Remove(job); return true; }
            Voice voice = voices[s.Model];
            (string prompt, double seconds) = WordsOf(s);
            long seed = s.Seed + job.Take;
            graph = Graph(c.Files[s.Model], c.Encoder, voice, prompt, seconds, seed, job.Prefix);
            job.Record = new JsonObject
            {
                ["prompt"] = prompt, ["seconds"] = seconds, ["seed"] = seed, ["model"] = voice.File, ["steps"] = voice.Steps, ["cfg"] = voice.Cfg,
                ["made"] = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ", CultureInfo.InvariantCulture),
            };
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
    /// The workflow of a sound, box by box, as ComfyUI's own template for Stable Audio 3 has it. At cfg 1 words that say
    /// what is not wanted have no effect, so there are none.
    /// </summary>
    private static JsonObject Graph(string checkpoint, string encoder, Voice voice, string prompt, double seconds, long seed, string prefix)
    {
        static JsonArray From(string box, int output) => new(box, output);
        static JsonObject Box(string kind, JsonObject inputs) => new() { ["class_type"] = kind, ["inputs"] = inputs };
        return new JsonObject
        {
            ["1"] = Box("CheckpointLoaderSimple", new JsonObject { ["ckpt_name"] = checkpoint }),
            ["2"] = Box("CLIPLoader", new JsonObject { ["clip_name"] = encoder, ["type"] = "stable_audio", ["device"] = "default" }),
            ["3"] = Box("CLIPTextEncode", new JsonObject { ["clip"] = From("2", 0), ["text"] = prompt }),
            ["4"] = Box("CLIPTextEncode", new JsonObject { ["clip"] = From("2", 0), ["text"] = "" }),
            ["5"] = Box("EmptyLatentAudio", new JsonObject { ["seconds"] = seconds, ["batch_size"] = 1 }),
            ["6"] = Box("KSampler", new JsonObject
            {
                ["model"] = From("1", 0), ["positive"] = From("3", 0), ["negative"] = From("4", 0), ["latent_image"] = From("5", 0),
                ["seed"] = seed, ["steps"] = voice.Steps, ["cfg"] = voice.Cfg, ["sampler_name"] = "lcm", ["scheduler"] = "simple", ["denoise"] = 1.0,
            }),
            ["7"] = Box("VAEDecodeAudio", new JsonObject { ["samples"] = From("6", 0), ["vae"] = From("1", 2) }),
            ["8"] = Box("SaveAudio", new JsonObject { ["audio"] = From("7", 0), ["filename_prefix"] = prefix }),
        };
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
            foreach (string box in Boxes)
            {
                (info[box], bool none) = await comfy.NodeInfo(found, box);
                if (none) { silent = true; break; }
            }
            if (silent) next = comfyNow.There ? comfyNow : new ComfyNow("away");
            else
            {
                List<Voice> all;
                string encoder;
                lock (gate) { all = [.. voices.Values]; encoder = encoderFile; }
                var problems = new List<string>();
                var missing = new List<Missing>();
                var files = new Dictionary<string, string>(StringComparer.Ordinal);
                List<string> boxes = Boxes.Where(b => info[b] == null).ToList();
                if (boxes.Count > 0) problems.Add($"This ComfyUI has no box named {string.Join(", ", boxes)}. Update ComfyUI.");
                else if (Comfy.Choices(info["CLIPLoader"], "type") is { } types && !types.Contains("stable_audio")) problems.Add("This ComfyUI does not know Stable Audio. Update ComfyUI.");
                foreach (Voice v in all)
                    if (Comfy.FindChoice(Comfy.Choices(info["CheckpointLoaderSimple"], "ckpt_name"), v.File) is { } file) files[v.Id] = file;
                    else missing.Add(new Missing(v.File, Source + "checkpoints/" + v.File + "?download=true", @"ComfyUI\models\checkpoints"));
                string? text = Comfy.FindChoice(Comfy.Choices(info["CLIPLoader"], "clip_name"), encoder);
                if (text == null) missing.Add(new Missing(encoder, Source + "text_encoders/" + encoder + "?download=true", @"ComfyUI\models\text_encoders"));
                bool ready = problems.Count == 0 && text != null && files.Count > 0;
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
