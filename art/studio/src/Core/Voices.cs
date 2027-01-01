using System.Diagnostics;
using System.Globalization;
using System.Security.Cryptography;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio;

/// <summary>
/// The spoken lines of the game: who speaks, in which voice, what of it is recorded, and which recordings the game uses. ComfyUI makes them with
/// VoxCPM2 (Voices.Making.cs). A voice is made from a description in words, one clip for each speaker; that clip is the reference from then on, until the designer sets another. A
/// line is made from that clip, a direction (the manner), and its text.
/// The files are the truth here as well:
/// <code>
/// design/voices/lines.json                     who says what, with which direction (committed; written by design/voices/lines.js, only read here)
/// design/voices/changes.json                   descriptions and directions the designer changed on the page (committed)
/// design/voices/chosen/&lt;speaker&gt;.flac         the chosen clip of each voice (committed)
/// design/voices/chosen.json                    with which words it was made, and when it was chosen (committed)
/// sound/takes/voices/&lt;speaker&gt;/              every clip (voice-&lt;n&gt;) and every recording (&lt;mark&gt;-&lt;n&gt;): .flac as it was made, .opus finished
/// sound/takes/voices/&lt;speaker&gt;/takes.json    what each was made with, and what was found in it (both stay on this computer)
/// sound/voices/&lt;speaker&gt;/&lt;mark&gt;.opus        the recordings the game uses (committed)
/// sound/voices/&lt;speaker&gt;/made.json          of which take each is, with which clip and direction (committed)
/// sound/voices/manifest.js                     which there are and how long each lasts, for the game (committed)
/// </code>
/// </summary>
public sealed partial class Voices : IAsyncDisposable
{
    private const int ClipsAtATime = 4, MostTakes = 999, BitsPerSecond = 32_000;
    private const string PlainSample = "The road was long, and the rain did not stop until evening. We made a small fire, and for a while nobody spoke.";

    private sealed record Line(string Mark, string Occasion, string Text, string Direction, bool Seldom)
    {
        /// <summary>How long it will about last: 0.4 seconds a word, as measured on the samples, and what surrounds it.</summary>
        public double Seconds { get; } = WordsIn(Text) * .4 + .5;
    }

    private sealed record Speaker(string Id, string Group, string Name, string Kind, string Pic, string Look, string Voice, string Sex, string Sample, string Room, double Lower, IReadOnlyList<Line> Lines)
    {
        public Dictionary<string, Line> ByMark { get; } = Lines.ToDictionary(l => l.Mark, StringComparer.Ordinal);
    }

    /// <summary>A clip of a voice or a recording of a line. Clip: for a recording, the mark of the voice it was made with.</summary>
    private sealed record Take(int N, long T, JsonObject Record)
    {
        public string Clip => Record.Str("clip") ?? "";
        public bool No => Record.Flag("no");
        public double Seconds => Record.Num("seconds", 0);
        public IReadOnlyList<string> Doubts => (Record.At("doubts") as JsonArray)?.Select(J.AsText).OfType<string>().ToList() ?? [];
    }

    private sealed record Kept(int N, string Clip, string Direction, double Seconds, long T);

    /// <summary>What there is of a speaker.</summary>
    private sealed class Have
    {
        public JsonObject Records { get; set; } = [];
        public SortedDictionary<int, Take> Clips { get; } = [];
        public Dictionary<string, SortedDictionary<int, Take>> Takes { get; } = new(StringComparer.Ordinal);
        public Dictionary<string, Kept> Kept { get; } = new(StringComparer.Ordinal);
        /// <summary>Recordings of lines that are no longer said.</summary>
        public List<string> Old { get; } = [];
    }

    /// <summary>The clip a speaker's lines are made from. Mark: made of its content, so that another clip has another. ByYou: the designer chose it, or kept a line made with it; else the program picked it.</summary>
    private sealed record Reference(string File, string Mark, bool ByYou, int N, string Description, string Sample);

    private readonly Lock gate = new();
    private readonly string repo, takesFolder, keptFolder, design;
    private readonly OwnFolder own;
    private readonly Tuning tuning;
    private readonly Comfy comfy;
    private readonly List<Speaker> speakers = [];
    private readonly Dictionary<string, Speaker> byId = new(StringComparer.Ordinal);
    /// <summary>The few lines that are recorded first, to hear whether the voices do what the directions say. The list names them.</summary>
    private readonly List<(string Id, string Mark)> trial = [];
    private readonly Dictionary<string, Have> have = new(StringComparer.Ordinal);
    private readonly Dictionary<string, Reference?> references = new(StringComparer.Ordinal);
    private readonly Dictionary<string, VoiceSound.Heard> heardIn = new(StringComparer.Ordinal);
    private readonly Dictionary<string, string> occasions = new(StringComparer.Ordinal), pictures = new(StringComparer.Ordinal);
    private JsonObject changes = [], chosen = [];
    private string? listFault;
    private DateTime listRead, changesRead, chosenRead, manifestRead;

    public Voices(string repo, OwnFolder own, Tuning tuning, HttpClient? http = null)
    {
        this.repo = Path.GetFullPath(repo);
        takesFolder = Path.Combine(this.repo, "sound", "takes", "voices");
        keptFolder = Path.Combine(this.repo, "sound", "voices");
        design = Path.Combine(this.repo, "design", "voices");
        this.own = own;
        this.tuning = tuning;
        comfy = new Comfy(http ?? new HttpClient { Timeout = Timeout.InfiniteTimeSpan });
        lock (gate)
        {
            Refresh();
            // A sync that ended in a conflict can leave a list the game cannot read. The files say what is right.
            if (speakers.Count > 0) WriteManifest();
            Recall();
            // Up to 0.7.3 a recording waited until somebody had listened to it. What waited is in the game now.
            int waited = speakers.Sum(Adopt);
            if (waited > 0) own.Log($"{waited} recordings that waited to be heard are in the game now.");
        }
    }

    // ------------------------------------------------------------------ files

    private string ListFile => Path.Combine(design, "lines.json");
    private string ChangesFile => Path.Combine(design, "changes.json");
    private string ChosenList => Path.Combine(design, "chosen.json");
    private string ManifestFile => Path.Combine(keptFolder, "manifest.js");
    private string ChosenFile(string id) => Path.Combine(design, "chosen", Under(id) + ".flac");
    private string TakesOf(string id) => Path.Combine(takesFolder, Under(id));
    private string KeptOf(string id) => Path.Combine(keptFolder, Under(id));
    private static string Under(string id) => id.Replace('/', Path.DirectorySeparatorChar);
    private static bool There(string file) => new FileInfo(file) is { Exists: true, Length: > 0 };
    private static int WordsIn(string text) => text.Split([' ', '—'], StringSplitOptions.RemoveEmptyEntries).Length;
    private static string MarkOf(byte[] file) => Convert.ToHexStringLower(SHA256.HashData(file))[..8];
    private static string Today => DateTime.Now.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    [GeneratedRegex(@"^[a-z]+/[a-z0-9]+(?:-[a-z0-9]+)*\z")]
    private static partial Regex IdShape();

    [GeneratedRegex(@"^(voice|[0-9a-z]{1,7})-([1-9][0-9]{0,2})\z")]
    private static partial Regex TakeShape();

    private static bool Changed(string file, ref DateTime read)
    {
        DateTime now = File.Exists(file) ? File.GetLastWriteTimeUtc(file) : DateTime.MinValue.AddTicks(1);
        if (now == read) return false;
        read = now;
        return true;
    }

    /// <summary>Reads again what a sync, or a build of the game, may have changed.</summary>
    private void Refresh()
    {
        bool list = Changed(ListFile, ref listRead);
        if (list) ReadList();
        if (Changed(ChangesFile, ref changesRead)) changes = J.ReadFile(ChangesFile) as JsonObject ?? [];
        bool voices = Changed(ChosenList, ref chosenRead);
        if (voices) { chosen = J.ReadFile(ChosenList) as JsonObject ?? []; references.Clear(); }
        if (Changed(ManifestFile, ref manifestRead) || list) foreach (Speaker s in speakers) ReadKept(s, HaveOf(s.Id));
        if (list || voices) HonourRemovals();
    }

    private void ReadList()
    {
        speakers.Clear();
        byId.Clear();
        occasions.Clear();
        trial.Clear();
        pictures.Clear();
        have.Clear();
        references.Clear();
        listFault = null;
        JsonNode? all = J.ReadFile(ListFile);
        if (all.At("speakers") is not JsonArray list)
        {
            listFault = "The list of spoken lines (design/voices/lines.json) is not there or could not be read. Sync the repository again.";
            return;
        }
        if (all.At("occasions") is JsonObject names) foreach ((string occasion, JsonNode? name) in names) occasions[occasion] = J.AsText(name) ?? occasion;
        foreach (JsonNode? s in list)
        {
            string id = s.Str("id") ?? "";
            if (!IdShape().IsMatch(id) || byId.ContainsKey(id)) continue;
            var lines = new List<Line>();
            foreach (JsonNode? l in s.At("lines") as JsonArray ?? [])
                if (l is JsonArray { Count: >= 4 } row && J.AsText(row[0]) is { Length: > 0 } mark && lines.All(x => x.Mark != mark) && J.AsText(row[2]) is { Length: > 0 } text)
                    lines.Add(new Line(mark, J.AsText(row[1]) ?? "", text, J.AsText(row[3]) ?? "", row.Count > 4));
            var speaker = new Speaker(id, s.Str("group") ?? "people", s.Str("name") ?? id, s.Str("kind") ?? "living", s.Str("pic") ?? "", s.Str("look") ?? "", s.Str("voice") ?? "", s.Str("sex") ?? "", s.Str("sample") ?? "",
                s.Str("room") ?? "", s.Num("lower", 0), lines);
            speakers.Add(speaker);
            byId[id] = speaker;
            ReadTakes(speaker, have[id] = new Have());
            // when its painting was made, so that the browser keeps the picture until there is another
            if (Path.Combine(repo, "art", "final", Under(speaker.Pic) + ".png") is var picture && speaker.Pic.Length > 0 && File.Exists(picture)) pictures[id] = File.GetLastWriteTimeUtc(picture).Ticks.ToString(CultureInfo.InvariantCulture);
        }
        foreach (JsonNode? t in all.At("trial") as JsonArray ?? [])
            if (t is JsonArray { Count: 2 } pair && J.AsText(pair[0]) is { } id && J.AsText(pair[1]) is { } mark && byId.TryGetValue(id, out Speaker? s) && s.ByMark.ContainsKey(mark)) trial.Add((id, mark));
    }

    private Have HaveOf(string id) => have.TryGetValue(id, out Have? h) ? h : have[id] = new Have();

    private void ReadTakes(Speaker s, Have h)
    {
        var where = new DirectoryInfo(TakesOf(s.Id));
        if (!where.Exists) return;
        h.Records = J.ReadFile(Path.Combine(where.FullName, "takes.json")) as JsonObject ?? [];
        foreach (FileInfo file in where.EnumerateFiles("*.opus"))
            if (file.Length > 0 && TakeShape().Match(Path.GetFileNameWithoutExtension(file.Name)) is { Success: true } m)
                Put(h, m.Groups[1].Value, new Take(int.Parse(m.Groups[2].ValueSpan, CultureInfo.InvariantCulture), file.LastWriteTimeUtc.Ticks, h.Records.At(m.Value) as JsonObject ?? []));
    }

    private static void Put(Have h, string mark, Take take)
    {
        if (mark == "voice") h.Clips[take.N] = take;
        else (h.Takes.TryGetValue(mark, out SortedDictionary<int, Take>? of) ? of : h.Takes[mark] = [])[take.N] = take;
    }

    private void ReadKept(Speaker s, Have h)
    {
        h.Kept.Clear();
        h.Old.Clear();
        var where = new DirectoryInfo(KeptOf(s.Id));
        if (!where.Exists) return;
        JsonNode? made = J.ReadFile(Path.Combine(where.FullName, "made.json"));
        foreach (FileInfo file in where.EnumerateFiles("*.opus"))
        {
            string mark = Path.GetFileNameWithoutExtension(file.Name);
            if (file.Length == 0) continue;
            if (!s.ByMark.ContainsKey(mark)) { h.Old.Add(mark); continue; }
            JsonNode? r = made.At(mark);
            h.Kept[mark] = new Kept((int)r.Num("take", 0), r.Str("clip") ?? "", r.Str("direction") ?? "", r.Num("seconds", s.ByMark[mark].Seconds), file.LastWriteTimeUtc.Ticks);
        }
    }

    private void SaveTakes(string id) => J.WriteFile(Path.Combine(TakesOf(id), "takes.json"), OneALine(HaveOf(id).Records));

    /// <summary>A list with one entry on each line, so that git can join what two computers added.</summary>
    private static string OneALine(IEnumerable<KeyValuePair<string, JsonNode?>> all) =>
        "{\n" + string.Join(",\n", all.OrderBy(p => p.Key, StringComparer.Ordinal).Select(p => J.Quote(p.Key) + ":" + (p.Value == null ? "null" : J.Text(p.Value)))) + "\n}\n";

    private void SaveKept(Speaker s)
    {
        var made = new JsonObject();
        foreach ((string mark, Kept k) in HaveOf(s.Id).Kept) made[mark] = new JsonObject { ["take"] = k.N, ["clip"] = k.Clip, ["seconds"] = k.Seconds, ["direction"] = k.Direction };
        string file = Path.Combine(KeptOf(s.Id), "made.json");
        if (made.Count > 0) J.WriteFile(file, OneALine(made)); else if (File.Exists(file)) File.Delete(file);
        WriteManifest();
    }

    private static string Plain(string list) => list.ReplaceLineEndings("").Replace(",}};", "}};");

    /// <summary>
    /// Whether the list that is there serves the game as well as the right one would. It may still name recordings of lines that are
    /// no longer said, as long as their files are there: the game never asks for them. Otherwise a computer on which the game is
    /// only played would write the list anew whenever a line was reworded, and its next sync would clash with the one that makes the recordings.
    /// </summary>
    private bool Serves(string listed, string right)
    {
        if (Plain(listed) == Plain(right)) return true;
        try
        {
            if (Listed(listed) is not { } now || Listed(right) is not { } should) return false;
            foreach ((string id, JsonNode? of) in now)
            {
                if (!IdShape().IsMatch(id) || of is not JsonObject marks) return false;
                foreach ((string mark, JsonNode? seconds) in marks)
                    if (should.At(id).At(mark) is { } said ? J.AsNumber(said) != J.AsNumber(seconds) : !mark.All(char.IsAsciiLetterOrDigit) || !There(Path.Combine(KeptOf(id), mark + ".opus"))) return false;
            }
            return should.All(s => s.Value is JsonObject of && of.All(m => now.At(s.Key).At(m.Key) != null));
        }
        catch (ArgumentException) { return false; }   // a speaker stands there twice, as after a sync that kept both sides
    }

    private static JsonObject? Listed(string list)
    {
        const string before = "window.GRAVITAS_VOICES = ";
        string text = Plain(list).Trim();
        return text.StartsWith(before, StringComparison.Ordinal) && text.EndsWith(';') ? J.Parse(text[before.Length..^1]).At("speakers") as JsonObject : null;
    }

    /// <summary>Tells the game which recordings there are: for each speaker, on one line, the marks and how many seconds each lasts.</summary>
    private void WriteManifest()
    {
        var lines = new List<string>();
        foreach (Speaker s in speakers)
        {
            Dictionary<string, Kept> of = HaveOf(s.Id).Kept;
            if (of.Count == 0) continue;
            var one = new JsonObject();
            foreach ((string mark, Kept k) in of.OrderBy(p => p.Key, StringComparer.Ordinal)) one[mark] = Math.Round(k.Seconds, 2);
            lines.Add($"{J.Quote(s.Id)}:{J.Text(one)}");
        }
        string text = "window.GRAVITAS_VOICES = {\"v\":1,\"speakers\":{\n" + string.Concat(lines.Select(l => l + ",\n")) + "}};\n";
        bool was = File.Exists(ManifestFile);
        // A file that serves as well is left alone: a change nobody made would stand in the way of the next sync.
        if (was ? !Serves(File.ReadAllText(ManifestFile), text) : lines.Count > 0) J.WriteFile(ManifestFile, text);
        Changed(ManifestFile, ref manifestRead);
    }

    // ------------------------------------------------------------------ the voices

    /// <summary>The words a voice is made from: those of the list, or what the designer wrote instead.</summary>
    private (string Description, string Sample) WordsOf(Speaker s)
    {
        JsonNode? c = changes.At("voices").At(s.Id);
        return (c.Str("voice") ?? s.Voice, c.Str("sample") ?? (s.Sample.Length > 0 ? s.Sample : PlainSample));
    }

    private string DirectionOf(Speaker s, Line l) => changes.At("lines").At(s.Id).Str(l.Mark) ?? l.Direction;

    /// <summary>The clip the lines are made from: the one the designer chose, else the one the program did. Null when there is none.</summary>
    private Reference? ReferenceOf(Speaker s)
    {
        if (references.TryGetValue(s.Id, out Reference? known)) return known;
        Reference? found = null;
        JsonNode? of = chosen.At(s.Id);
        string file = ChosenFile(s.Id);
        if (There(file) && of.Str("by") != Nobody) found = new Reference(file, MarkOf(File.ReadAllBytes(file)), of.Str("by") != "program", (int)of.Num("take", 0), of.Str("voice") ?? "", of.Str("sample") ?? "");
        else if (J.AsWhole(HaveOf(s.Id).Records.At("chosen")) is { } n && HaveOf(s.Id).Clips.TryGetValue((int)n, out Take? clip) && Path.Combine(TakesOf(s.Id), $"voice-{n}.flac") is var mine && There(mine))
            found = new Reference(mine, MarkOf(File.ReadAllBytes(mine)), false, clip.N, clip.Record.Str("voice") ?? "", clip.Record.Str("sample") ?? "");
        return references[s.Id] = found;
    }

    /// <summary>A voice the program made and nobody set, whose description has been changed since: it is made again with what is missing.</summary>
    private bool Outdated(Speaker s, Reference? r) => r is { ByYou: false } && (r.Description, r.Sample) != WordsOf(s);

    /// <summary>What was heard in the reference: how fast and how high this voice speaks.</summary>
    private VoiceSound.Heard? HeardIn(Reference r)
    {
        if (heardIn.TryGetValue(r.Mark, out VoiceSound.Heard? known)) return known;
        return Flac.Read(File.ReadAllBytes(r.File)) is { } pcm ? heardIn[r.Mark] = VoiceSound.Measure(pcm, r.Sample.Length > 0 ? r.Sample : PlainSample, null) : null;
    }

    /// <summary>The clip becomes the voice: it is copied to where it is synced, so that every computer makes the lines in the same voice.</summary>
    private void Settle(Speaker s, int n, bool byYou = true)
    {
        byte[] clip = File.ReadAllBytes(Path.Combine(TakesOf(s.Id), $"voice-{n}.flac"));
        J.WriteFile(ChosenFile(s.Id), clip);
        JsonNode? made = HaveOf(s.Id).Clips.GetValueOrDefault(n)?.Record;
        chosen[s.Id] = new JsonObject { ["clip"] = MarkOf(clip), ["by"] = byYou ? "you" : "program", ["take"] = n, ["voice"] = made.Str("voice") ?? "", ["sample"] = made.Str("sample") ?? "", ["day"] = Today };
        J.WriteFile(ChosenList, OneALine(chosen));
        Changed(ChosenList, ref chosenRead);
        references.Remove(s.Id);
    }

    /// <summary>There is no voice any more: the one the program picked was refused or deleted.</summary>
    private void Unsettle(Speaker s)
    {
        HaveOf(s.Id).Records.Remove("chosen");
        File.Delete(ChosenFile(s.Id));
        if (chosen.Remove(s.Id)) J.WriteFile(ChosenList, OneALine(chosen));
        Changed(ChosenList, ref chosenRead);
        references.Remove(s.Id);
    }

    /// <summary>
    /// What was made with the voice as it is now and is not in the game yet goes into it, the best of each line. What the designer turned down stays out,
    /// and so does everything made with a voice that is about to be replaced. Returns how many lines it were.
    /// </summary>
    private int Adopt(Speaker s)
    {
        if (ReferenceOf(s) is not { } r || Outdated(s, r)) return 0;
        Have h = HaveOf(s.Id);
        if (!r.ByYou && !There(ChosenFile(s.Id)) && h.Clips.ContainsKey(r.N)) { Settle(s, r.N, byYou: false); r = ReferenceOf(s)!; }
        int n = s.Lines.Count(l => !InGame(h, l, r) && ToHear(h, l, r) is { } take && KeepOne(s, l, take.N));
        if (n > 0) { SaveTakes(s.Id); SaveKept(s); }
        return n;
    }

    /// <summary>
    /// The voice of a speaker for whom the designer has set none: it stays the clip it is. If there is none yet, or its words were changed, it is the best
    /// by what can be measured (VoiceSound.Penalty) of those made with the words as they are now and not refused.
    /// </summary>
    private void ChooseByMeasure(Speaker s)
    {
        if (ReferenceOf(s) is { } r && !Outdated(s, r) && There(ChosenFile(s.Id))) return;
        Have h = HaveOf(s.Id);
        (string description, string sample) = WordsOf(s);
        List<Take> of = h.Clips.Values.Where(c => !c.No && c.Record.Str("voice") == description && c.Record.Str("sample") == sample).ToList();
        if (of.Count == 0) return;
        List<VoiceSound.Heard> all = of.Select(HeardOf).ToList();
        int n = J.AsWhole(h.Records.At("chosen")) is { } now && of.Any(c => c.N == now) ? (int)now : of.Zip(all).MinBy(p => VoiceSound.Penalty(p.Second, all)).First.N;
        h.Records["chosen"] = n;
        SaveTakes(s.Id);
        Settle(s, n, byYou: false);
        Adopt(s);
    }

    private static VoiceSound.Heard HeardOf(Take t) => new(t.Seconds, t.Record.Num("pitch", 0), t.Record.Num("letters", 0), t.Record.Num("hiss", 0), t.Doubts);

    // ------------------------------------------------------------------ where a line stands

    /// <summary>The take that could go into the game when it has none of this line: made with the voice as it is now and not turned down. Of several the one with the fewest doubts, then the newest.</summary>
    private static Take? ToHear(Have h, Line l, Reference? r)
    {
        if (r == null || !h.Takes.TryGetValue(l.Mark, out SortedDictionary<int, Take>? of) || (h.Kept.TryGetValue(l.Mark, out Kept? k) && k.Clip == r.Mark)) return null;
        return of.Values.Where(t => !t.No && t.Clip == r.Mark).OrderBy(t => t.Doubts.Count).ThenByDescending(t => t.N).FirstOrDefault();
    }

    /// <summary>The voice as it is meant to be now: null as long as there is none, or the one there is waits to be replaced because its words were changed.</summary>
    private Reference? NowOf(Speaker s) => ReferenceOf(s) is { } r && !Outdated(s, r) ? r : null;

    /// <summary>The game has this line in the voice as it is now. A line in an earlier voice stays in the game until there is another, but it counts as missing.</summary>
    private static bool InGame(Have h, Line l, Reference? r) => h.Kept.TryGetValue(l.Mark, out Kept? k) && (k.Clip == r?.Mark || k.Clip.Length == 0);

    /// <summary>What the measures found in the recording the game has. Known only on the computer that made it.</summary>
    private static IReadOnlyList<string> DoubtsOfKept(Have h, Line l) =>
        h.Kept.TryGetValue(l.Mark, out Kept? k) && h.Takes.GetValueOrDefault(l.Mark)?.GetValueOrDefault(k.N) is { } t && t.Clip == k.Clip ? t.Doubts : [];

    private static bool Lacks(Have h, Line l, Reference? r) => !InGame(h, l, r) && ToHear(h, l, r) == null;

    // ------------------------------------------------------------------ what the page shows

    public string StateJson(bool painting = false)
    {
        lock (gate)
        {
            asked = DateTime.UtcNow;
            if (asked - looked > TimeSpan.FromSeconds(tuning.StatusSeconds)) Wake();
            Refresh();
            var waits = line.Where(j => j.Mark != null).ToLookup(j => j.Id);
            var clips = line.Where(j => j.Mark == null).ToLookup(j => j.Id);
            var all = new JsonArray();
            int old = 0;
            foreach (Speaker s in speakers)
            {
                Have h = HaveOf(s.Id);
                Reference? r = ReferenceOf(s);
                int kept = 0, hear = 0, doubt = 0, lacks = 0, seldom = 0;
                double secs = 0;
                Reference? meant = NowOf(s);
                old += h.Old.Count;
                foreach (Line l in s.Lines)
                {
                    if (InGame(h, l, meant)) { kept++; if (DoubtsOfKept(h, l).Count > 0) doubt++; }
                    if (ToHear(h, l, meant) is { } t) { hear++; if (t.Doubts.Count > 0) doubt++; }
                    else if (!InGame(h, l, meant)) { if (l.Seldom) seldom++; else { lacks++; secs += l.Seconds; } }
                }
                var one = new JsonObject
                {
                    ["id"] = s.Id, ["group"] = s.Group, ["name"] = s.Name, ["pic"] = PictureOf(s), ["voice"] = r is { ByYou: true } ? "you" : Outdated(s, r) ? "old" : r != null ? "measure" : WordsOf(s).Description.Length > 0 ? "none" : "nowords",
                    ["lines"] = s.Lines.Count, ["kept"] = kept, ["hear"] = hear, ["doubt"] = doubt, ["lacks"] = lacks, ["seldom"] = seldom, ["seconds"] = Math.Round(secs), ["waits"] = waits[s.Id].Count(), ["clips"] = clips[s.Id].Count(),
                };
                if (r == null || Outdated(s, r)) one["clipSeconds"] = Math.Round(WordsIn(WordsOf(s).Sample) * .4 + .5);
                if (line.Any(j => j.Id == s.Id && j.RunningSince != null)) one["now"] = true;
                if (errors.TryGetValue(s.Id, out string? error)) one["error"] = error;
                all.Put(one);
            }
            var problems = new JsonArray();
            foreach (string p in comfyNow.Problems) problems.Put(p);
            Job? now = line.FirstOrDefault(j => j.RunningSince != null);
            string? being = now == null || !byId.TryGetValue(now.Id, out Speaker? who) ? null : who.Name + (now.Mark == null ? $", clip {now.Take} of the voice" : who.ByMark.TryGetValue(now.Mark, out Line? saying) ? $": “{saying.Text}”" : "");
            return J.Text(new JsonObject
            {
                ["fault"] = listFault,
                ["comfy"] = new JsonObject { ["state"] = comfyNow.State, ["address"] = comfyNow.Address, ["version"] = comfyNow.Version, ["device"] = comfyNow.Device, ["setup"] = comfyNow.Setup, ["problems"] = problems },
                ["line"] = new JsonObject
                {
                    ["count"] = line.Count, ["lines"] = line.Count(j => j.Mark != null), ["now"] = being, ["since"] = now?.RunningSince is { } began ? Math.Round((DateTime.UtcNow - began).TotalSeconds) : 0,
                    ["left"] = line.Count > 0 && Pace is { } p1 ? Math.Round(line.Sum(j => j.Seconds) * p1) : null, ["done"] = done, ["again"] = madeAgain,
                    ["others"] = now != null || line.Count == 0 ? null : painting ? "picture" : null, ["notice"] = notice, ["resting"] = resting.Count,
                },
                // how long the work of one second of speech takes here, as measured so far; null until it was
                ["pace"] = Pace is { } p2 ? Math.Round(p2, 3) : null, ["measured"] = (int)timed.Count, ["old"] = old, ["trial"] = TrialCounts(), ["speakers"] = all,
            });
        }
    }

    /// <summary>The address of the painting; null when there is none.</summary>
    private string? PictureOf(Speaker s) => pictures.TryGetValue(s.Id, out string? t) ? $"/picture?kind=final&id={s.Pic}&t={t}" : null;

    private JsonObject TrialCounts()
    {
        int kept = 0, hear = 0, doubt = 0;
        foreach ((string id, string mark) in trial)
        {
            Speaker s = byId[id];
            if (InGame(HaveOf(id), s.ByMark[mark], NowOf(s))) { kept++; if (DoubtsOfKept(HaveOf(id), s.ByMark[mark]).Count > 0) doubt++; }
            if (ToHear(HaveOf(id), s.ByMark[mark], NowOf(s)) is { } t) { hear++; if (t.Doubts.Count > 0) doubt++; }
        }
        var ids = trial.Select(t => t.Id).ToHashSet(StringComparer.Ordinal);
        return new JsonObject { ["lines"] = trial.Count, ["speakers"] = ids.Count, ["kept"] = kept, ["hear"] = hear, ["doubt"] = doubt, ["voiceless"] = ids.Count(id => ReferenceOf(byId[id]) == null), ["waits"] = line.Count(j => j.Mark == null ? ids.Contains(j.Id) : trial.Contains((j.Id, j.Mark))) };
    }

    private JsonObject LineOf(Speaker s, Have h, Reference? r, Line l)
    {
        Take? take = ToHear(h, l, r);
        bool inGame = InGame(h, l, r);
        h.Kept.TryGetValue(l.Mark, out Kept? kept);
        string direction = DirectionOf(s, l);
        h.Takes.TryGetValue(l.Mark, out SortedDictionary<int, Take>? of);
        Job? job = line.Find(j => j.Id == s.Id && j.Mark == l.Mark);
        var one = new JsonObject
        {
            ["who"] = s.Id, ["m"] = l.Mark, ["occ"] = occasions.GetValueOrDefault(l.Occasion, l.Occasion), ["text"] = l.Text, ["dir"] = direction,
            ["state"] = take != null ? "hear" : inGame ? "kept" : "lacks", ["kept"] = kept != null, ["made"] = of?.Count ?? 0,
        };
        if (l.Seldom) one["seldom"] = true;
        if (direction != l.Direction) one["dir0"] = l.Direction;
        // What can be played: the take that waits, else what the game has, else the last one that was turned down or made with another voice.
        Take? last = take ?? (kept != null ? null : of?.Values.LastOrDefault());
        if (last != null)
        {
            (one["n"], one["t"], one["seconds"]) = (last.N, last.T.ToString(CultureInfo.InvariantCulture), last.Seconds);
            if (last.Doubts.Count > 0) { var doubts = new JsonArray(); foreach (string d in last.Doubts) doubts.Put(d); one["doubts"] = doubts; }
            if (last.Record.Str("direction") is { } with && with != direction) one["before"] = with;
            if (take == null) one["why"] = last.No ? "no" : "voice";
        }
        else if (kept != null)
        {
            (one["n"], one["t"], one["seconds"]) = (0, kept.T.ToString(CultureInfo.InvariantCulture), kept.Seconds);
            if (kept.Direction.Length > 0 && kept.Direction != direction) one["before"] = kept.Direction;
            if (!inGame) one["why"] = "voice";
            if (DoubtsOfKept(h, l) is { Count: > 0 } found) { var doubts = new JsonArray(); foreach (string d in found) doubts.Put(d); one["doubts"] = doubts; }
        }
        if (job != null) one["waits"] = job.RunningSince != null ? "now" : "line";
        if (errors.TryGetValue(s.Id + "/" + l.Mark, out string? error)) one["error"] = error;
        return one;
    }

    /// <summary>The lines of the trial, each with its speaker.</summary>
    private string TrialJson()
    {
        var lines = new JsonArray();
        foreach ((string id, string mark) in trial)
        {
            Speaker s = byId[id];
            JsonObject one = LineOf(s, HaveOf(id), NowOf(s), s.ByMark[mark]);
            (one["name"], one["pic"]) = (s.Name, PictureOf(s));
            lines.Put(one);
        }
        int voiceless = trial.Select(t => t.Id).Distinct().Count(id => ReferenceOf(byId[id]) == null);
        return J.Text(new JsonObject { ["id"] = "trial", ["name"] = "The trial", ["voiceless"] = voiceless, ["clipsWait"] = line.Count(j => j.Mark == null && trial.Any(t => t.Id == j.Id)), ["lines"] = lines });
    }

    /// <summary>One speaker with all their lines, or with "trial" the lines of the trial. Null when there is no such speaker.</summary>
    public string? SpeakerJson(string id)
    {
        lock (gate)
        {
            Refresh();
            if (id == "trial" && trial.Count > 0) return TrialJson();
            if (!byId.TryGetValue(id, out Speaker? s)) return null;
            Have h = HaveOf(id);
            Reference? r = ReferenceOf(s);
            (string description, string sample) = WordsOf(s);
            var clips = new JsonArray();
            foreach (Take c in h.Clips.Values.OrderByDescending(c => c.N).Take(12))
            {
                var doubts = new JsonArray();
                foreach (string d in c.Doubts) doubts.Put(d);
                clips.Put(new JsonObject
                {
                    ["n"] = c.N, ["t"] = c.T.ToString(CultureInfo.InvariantCulture), ["use"] = r != null && c.Record.Str("clip") == r.Mark, ["seconds"] = c.Seconds, ["doubts"] = doubts,
                    ["before"] = c.Record.Str("voice") != description || c.Record.Str("sample") != sample ? c.Record.Str("voice") : null,
                });
            }
            var lines = new JsonArray();
            foreach (Line l in s.Lines) lines.Put(LineOf(s, h, NowOf(s), l));
            return J.Text(new JsonObject
            {
                ["id"] = id, ["name"] = s.Name, ["group"] = s.Group, ["kind"] = s.Kind, ["pic"] = PictureOf(s), ["look"] = s.Look, ["room"] = s.Room, ["lower"] = s.Lower,
                ["voice"] = description, ["voice0"] = description != s.Voice || changes.At("voices").At(id) != null ? s.Voice : null, ["sample"] = sample,
                ["ref"] = r == null ? null : new JsonObject { ["t"] = r.Mark, ["you"] = r.ByYou, ["n"] = r.N, ["here"] = h.Clips.Values.Any(c => c.Record.Str("clip") == r.Mark), ["voice"] = r.Description, ["differs"] = r.Description.Length > 0 && r.Description != description },
                ["clips"] = clips, ["clipsWait"] = line.Count(j => j.Id == id && j.Mark == null), ["error"] = errors.GetValueOrDefault(id), ["aside"] = AsideLines(id), ["lines"] = lines,
            });
        }
    }

    /// <summary>
    /// A file to play. Mark "voice": a clip of the voice (n 0: the chosen one), finished as its lines are. Else a recording of a line (n 0: what the
    /// game has). Null when there is none.
    /// </summary>
    public string? FileOf(string id, string mark, int n)
    {
        lock (gate)
        {
            if (!byId.TryGetValue(id, out Speaker? s) || n is < 0 or > MostTakes) return null;
            if (mark == "voice" && n == 0)
            {
                if (ReferenceOf(s) is not { } r) return null;
                string listen = Path.Combine(TakesOf(id), $"chosen-{r.Mark}.opus");
                if (!There(listen) && Flac.Read(File.ReadAllBytes(r.File)) is { } pcm) J.WriteFile(listen, OpusFile.Write(VoiceSound.Finish(pcm, s.Room, s.Lower), BitsPerSecond));
                return There(listen) ? listen : null;
            }
            if (mark != "voice" && !s.ByMark.ContainsKey(mark)) return null;
            string file = n == 0 ? Path.Combine(KeptOf(id), mark + ".opus") : Path.Combine(TakesOf(id), $"{mark}-{n}.opus");
            return There(file) ? file : null;
        }
    }

    // ------------------------------------------------------------------ the buttons

    private static string Lines(int n) => n == 1 ? "1 line" : $"{n:#,0} lines";

    /// <summary>
    /// This recording is the one the game uses from now on. With it the voice is settled as well: a line that is kept was heard, and so was its voice.
    /// </summary>
    public Said Keep(string id, string mark, int n)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s) || !s.ByMark.TryGetValue(mark, out Line? l)) return new Said(false, "This line is no longer in the list.");
            if (!KeepOne(s, l, n)) return new Said(false, "That recording is no longer there.");
            if (ReferenceOf(s) is { ByYou: false } r && HaveOf(id).Clips.ContainsKey(r.N) && r.Mark == HaveOf(id).Kept[mark].Clip) Settle(s, r.N);
            SaveTakes(id);
            SaveKept(s);
            return new Said(true, "Kept. The game uses it.");
        }
    }

    private bool KeepOne(Speaker s, Line l, int n)
    {
        Have h = HaveOf(s.Id);
        string file = Path.Combine(TakesOf(s.Id), $"{l.Mark}-{n}.opus");
        if (h.Takes.GetValueOrDefault(l.Mark)?.GetValueOrDefault(n) is not { } take || !There(file)) return false;
        J.WriteFile(Path.Combine(KeptOf(s.Id), l.Mark + ".opus"), File.ReadAllBytes(file));
        take.Record.Remove("no");
        h.Kept[l.Mark] = new Kept(n, take.Clip, take.Record.Str("direction") ?? "", take.Seconds, take.T);
        return true;
    }

    /// <summary>Not this one. The recording stays on this computer; the line counts as missing, so "Make the missing ones" makes another.</summary>
    public Said No(string id, string mark, int n)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s) || !s.ByMark.TryGetValue(mark, out Line? l)) return new Said(false, "This line is no longer in the list.");
            Have h = HaveOf(id);
            bool was = h.Kept.TryGetValue(mark, out Kept? kept) && (n == 0 || n == kept.N);
            if (was)
            {
                h.Kept.Remove(mark);
                File.Delete(Path.Combine(KeptOf(id), mark + ".opus"));
                SaveKept(s);
            }
            // Taken out of the game, a line is missing, whatever other attempts lie here.
            if (was) foreach (Take t in h.Takes.GetValueOrDefault(l.Mark)?.Values.ToList() ?? []) t.Record["no"] = true;
            else if (h.Takes.GetValueOrDefault(l.Mark)?.GetValueOrDefault(n) is { } take) take.Record["no"] = true;
            else return new Said(false, "That recording is no longer there.");
            SaveTakes(id);
            return new Said(true, was ? "Taken out of the game. The line is missing again." : "Not this one. The line is missing again.");
        }
    }

    /// <summary>The lines of a speaker, or with "trial" those of the trial; null when there is no such speaker.</summary>
    private (string Name, List<(Speaker Who, Line Line)> Lines)? LinesOf(string id) =>
        id == "trial" ? ("The trial", trial.Select(t => (byId[t.Id], byId[t.Id].ByMark[t.Mark])).ToList())
        : byId.TryGetValue(id, out Speaker? s) ? (s.Name, s.Lines.Select(l => (s, l)).ToList()) : null;

    /// <summary>Keeps every recording that waits here and has no doubt; when only doubtful ones wait, those.</summary>
    public Said KeepAll(string id)
    {
        lock (gate)
        {
            Refresh();
            if (LinesOf(id) is not { } here) return new Said(false, "This speaker is not in the list.");
            List<(Speaker Who, Line Line, Take Take)> wait = [.. here.Lines.Select(p => (p.Who, p.Line, Take: ToHear(HaveOf(p.Who.Id), p.Line, ReferenceOf(p.Who))!)).Where(p => p.Take != null)];
            List<(Speaker Who, Line Line, Take Take)> good = wait.Where(p => p.Take.Doubts.Count == 0).ToList();
            if (wait.Count == 0) return new Said(false, "Nothing waits to be heard here.");
            if (good.Count == 0) good = wait;
            int kept = good.Count(p => KeepOne(p.Who, p.Line, p.Take.N)), left = wait.Count - good.Count;
            foreach (Speaker s in good.Select(p => p.Who).Distinct()) { SaveTakes(s.Id); SaveKept(s); }
            return new Said(true, $"{Lines(kept)} of “{here.Name}” kept." + (left > 0 ? $" {Lines(left)} with a doubt {(left == 1 ? "stays" : "stay")} to be heard." : ""));
        }
    }

    public Said None(string id)
    {
        lock (gate)
        {
            Refresh();
            if (LinesOf(id) is not { } here) return new Said(false, "This speaker is not in the list.");
            int n = 0;
            foreach ((Speaker s, Line l) in here.Lines)
            {
                Take? any = ToHear(HaveOf(s.Id), l, ReferenceOf(s));
                if (any != null) n++;
                while (ToHear(HaveOf(s.Id), l, ReferenceOf(s)) is { } t) t.Record["no"] = true;
            }
            if (n == 0) return new Said(false, "Nothing waits to be heard here.");
            foreach (string who in here.Lines.Select(p => p.Who.Id).Distinct()) SaveTakes(who);
            return new Said(true, $"{Lines(n)} of “{here.Name}” turned down. What was in the game before stays there.");
        }
    }

    /// <summary>This clip is the voice from now on.</summary>
    public Said Choose(string id, int n)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s) || !HaveOf(id).Clips.ContainsKey(n) || !There(Path.Combine(TakesOf(id), $"voice-{n}.flac"))) return new Said(false, "That clip is no longer there.");
            string? before = ReferenceOf(s)?.Mark;
            Settle(s, n);
            HaveOf(id).Clips[n].Record.Remove("no");
            HaveOf(id).Records["chosen"] = n;
            SaveTakes(id);
            Adopt(s);
            Have h = HaveOf(id);
            int with = before == null || before == ReferenceOf(s)!.Mark ? 0 : s.Lines.Count(l => !InGame(h, l, ReferenceOf(s)) && (h.Kept.ContainsKey(l.Mark) || h.Takes.GetValueOrDefault(l.Mark)?.Values.Any(t => t.Clip == before) == true));
            return new Said(true, $"Clip {n} is the default voice of “{s.Name}” now." + (with > 0 ? $" {Lines(with)} made with the earlier voice {(with == 1 ? "counts" : "count")} as missing." : ""));
        }
    }

    /// <summary>
    /// A clip the designer does not like is deleted, or, with others, every clip but the default voice. A default voice the designer set stays; one the
    /// program picked may go, and then the next best by measure is picked.
    /// </summary>
    public Said Drop(string id, int n, bool others)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s)) return new Said(false, "This speaker is not in the list.");
            Have h = HaveOf(id);
            Reference? r = ReferenceOf(s);
            bool Default(Take c) => r != null && c.Record.Str("clip") == r.Mark;
            if (others && r is not { ByYou: true }) return new Said(false, "Set a default voice first.");
            List<Take> go = h.Clips.Values.Where(c => others ? !Default(c) : c.N == n).ToList();
            if (go.Count == 0) return new Said(false, others ? "There are no other clips." : "That clip is no longer there.");
            if (!others && Default(go[0]) && r!.ByYou) return new Said(false, "This is the default voice. Set another clip as the default first.");
            // the number decides how a clip sounds: it is not given out again, or the deleted clip would come back
            h.Records["last"] = Math.Max((int)h.Records.Num("last", 0), h.Clips.Keys.Last());
            int gone = 0;
            foreach (Take c in go)
            {
                try
                {
                    foreach (string end in (string[])[".flac", ".opus"]) File.Delete(Path.Combine(TakesOf(id), $"voice-{c.N}{end}"));
                }
                catch (Exception e) when (e is IOException or UnauthorizedAccessException) { continue; }
                h.Clips.Remove(c.N);
                h.Records.Remove($"voice-{c.N}");
                gone++;
            }
            bool picked = r is { ByYou: false } && !h.Clips.Values.Any(Default);
            if (picked) Unsettle(s);
            references.Remove(id);
            SaveTakes(id);
            if (picked) ChooseByMeasure(s);
            if (gone < go.Count) return new Said(false, "A clip could not be deleted, because another program has it open. Try again in a moment.");
            return new Said(true, (others ? gone == 1 ? "The other clip was deleted." : $"The {gone} other clips were deleted." : $"Clip {n} was deleted.")
                + (!picked ? "" : ReferenceOf(s) is { } now ? $" The program picked clip {now.N} instead." : " There is no voice now: make a new one."));
        }
    }

    /// <summary>Another description of a voice, or another sentence for its clips. Empty: back to that of the list.</summary>
    public Said Words(string id, string description, string? sample, bool make)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s)) return new Said(false, "This speaker is not in the list.");
            description = Flat(description);
            sample = Flat(sample ?? "");
            if (description.Length > 600 || sample.Length > 400) return new Said(false, "That is too long. One sentence that says who speaks and how is best.");
            var o = new JsonObject();
            if (description.Length > 0)
            {
                if (description != s.Voice) o["voice"] = description;
                if (sample.Length > 0 && sample != s.Sample) o["sample"] = sample;
            }
            Change("voices", null, id, o.Count > 0 ? o : null);
            if (!make) return new Said(true, "The description is saved.");
        }
        Said more = Clips(id);
        return more with { Message = "The description is saved. " + more.Message };
    }

    /// <summary>Another direction for a line. Empty: back to that of the list.</summary>
    public Said Direct(string id, string mark, string direction, bool make)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s) || !s.ByMark.TryGetValue(mark, out Line? l)) return new Said(false, "This line is no longer in the list.");
            direction = Flat(direction);
            if (direction.Length > 200) return new Said(false, "That is too long. A few words that say how the line is spoken are best.");
            Change("lines", id, mark, direction.Length == 0 || direction == l.Direction ? null : JsonValue.Create(direction));
            if (!make) return new Said(true, "The direction is saved.");
        }
        Said more = Again(id, mark);
        return more with { Message = "The direction is saved. " + more.Message };
    }

    /// <summary>One line, and no parentheses: the model reads a direction between them, and the add-on puts them round it.</summary>
    internal static string Flat(string text) => Commas().Replace(Brackets().Replace(Gaps().Replace(text, " "), ", "), m => m.Groups[1].Value.Length > 0 ? m.Groups[1].Value : ", ").Trim(' ', ',');

    [GeneratedRegex(@"\s+")]
    private static partial Regex Gaps();
    [GeneratedRegex(@" ?[()] ?")]
    private static partial Regex Brackets();
    /// <summary>What the parentheses leave behind: a comma after a comma, or before the end of a sentence.</summary>
    [GeneratedRegex(@" ?,(?: ?,)* ?([.!?;:])| ?,(?: ?,)+ ?")]
    private static partial Regex Commas();

    private void Change(string kind, string? under, string key, JsonNode? value)
    {
        if (changes.At(kind) is not JsonObject all) changes[kind] = all = [];
        JsonObject into = all;
        if (under != null) { if (all.At(under) is not JsonObject mine) all[under] = mine = []; into = mine; }
        if (value != null) into[key] = value; else into.Remove(key);
        if (under != null && into.Count == 0) all.Remove(under);
        if (all.Count == 0) changes.Remove(kind);
        if (changes.Count > 0 || File.Exists(ChangesFile)) J.WriteFile(ChangesFile, J.Text(changes, indented: true) + "\n");
        Changed(ChangesFile, ref changesRead);
    }

    /// <summary>Removes the recordings of lines that are no longer said. The takes stay on this computer.</summary>
    public Said Tidy()
    {
        lock (gate)
        {
            Refresh();
            int n = 0;
            foreach (Speaker s in speakers)
            {
                foreach (string mark in HaveOf(s.Id).Old) { File.Delete(Path.Combine(KeptOf(s.Id), mark + ".opus")); n++; }
                if (HaveOf(s.Id).Old.Count == 0) continue;
                HaveOf(s.Id).Old.Clear();
                SaveKept(s);
            }
            return new Said(true, n == 0 ? "There are none." : $"{n:#,0} recordings of lines that are no longer said were removed from the game.");
        }
    }

    /// <summary>Opens the window that sets up ComfyUI for the voices.</summary>
    public Said SetUp()
    {
        string file = Path.Combine(repo, "art", "studio", "setup", "Set Up Voices.cmd");
        if (!File.Exists(file)) return new Said(false, "The file for setting up is missing: art/studio/setup/Set Up Voices.cmd. Sync the repository again.");
        if (!OperatingSystem.IsWindows()) return new Said(false, "This works on Windows only. The file is art/studio/setup/Set Up Voices.cmd.");
        try
        {
            Process.Start(new ProcessStartInfo(file) { UseShellExecute = true, WorkingDirectory = Path.GetDirectoryName(file) });
            return new Said(true, "A window has opened. Go on there, then come back.");
        }
        catch (Exception e) when (e is System.ComponentModel.Win32Exception or InvalidOperationException) { return new Said(false, $"The window could not be opened ({e.Message}). Double-click art\\studio\\setup\\Set Up Voices.cmd yourself."); }
    }
}
