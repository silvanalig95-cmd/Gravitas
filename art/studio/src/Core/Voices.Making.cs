using System.Globalization;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// The making of the voices: the waiting line, and its way through ComfyUI. The boxes are those of the add-on ComfyUI-VoxCPM (VoxCPM2_TTS makes a
/// voice from a description, VoxCPM2_Clone speaks a line in the voice of a clip) and ComfyUI's own LoadAudio and SaveAudio.
/// </summary>
public sealed partial class Voices
{
    /// <summary>A line takes ComfyUI a second or two, so it is always given a few at once and never waits for the program.</summary>
    private const int AtOnce = 4, FailuresToRest = 4, Attempts = 3;
    private const string ModelFolder = "VoxCPM2";
    private static readonly string[] Boxes = ["VoxCPM2_TTS", "VoxCPM2_Clone", "LoadAudio", "SaveAudio"];

    private sealed class Job
    {
        public required string Id { get; init; }
        /// <summary>The mark of the line; null for a clip of the voice.</summary>
        public required string? Mark { get; init; }
        public required int Take { get; init; }
        /// <summary>How long it will about last when it is spoken.</summary>
        public required double Seconds { get; init; }
        /// <summary>The program asked for it because the take before was doubtful: the second attempt, or for a line the third.</summary>
        public int Attempt { get; init; } = 1;
        /// <summary>One of several clips the designer asked for, to choose from.</summary>
        public bool Asked { get; init; }
        public string? PromptId { get; set; }
        public DateTime Handed { get; set; }
        public DateTime? RunningSince { get; set; }
        public int Misses { get; set; }
        public int Sendings { get; set; }
        public bool Unanswered { get; set; }
        /// <summary>The speaker's voice and lines were removed while ComfyUI had this in hand: what comes of it is not wanted any more.</summary>
        public bool Dropped { get; set; }
        public JsonObject Record { get; set; } = [];
        public string ErrorKey => Mark == null ? Id : Id + "/" + Mark;
        public string Prefix => $"gravitas-voices/{Id.Replace('/', '-')}/{Mark ?? "voice"}-{Take}";
    }

    /// <summary>ComfyUI as last seen. State: looking, away, notready, or ready. Setup: what the window for setting up would add (addon or model), or empty.</summary>
    private sealed record ComfyNow(string State, string Address = "", string Version = "", string Device = "", string Setup = "")
    {
        public IReadOnlyList<string> Problems { get; init; } = [];
        public IReadOnlyDictionary<string, JsonNode?> Info { get; init; } = new Dictionary<string, JsonNode?>();
        public bool There => State is "ready" or "notready";
    }

    private readonly List<Job> line = [], resting = [];
    private readonly Dictionary<string, string> errors = new(StringComparer.Ordinal);
    private readonly HashSet<string> uploaded = new(StringComparer.Ordinal);
    private readonly SemaphoreSlim wake = new(0, 1);
    private readonly string clientId = Guid.NewGuid().ToString("N");
    /// <summary>What was measured: seconds of work, for how many seconds of speech, and on how many recordings.</summary>
    private (double Work, double Speech, double Count) timed;
    private ComfyNow comfyNow = new("looking");
    private string? notice;
    private DateTime asked = DateTime.MinValue, looked = DateTime.MinValue, lastArrival, noted;
    private int failuresInRow, round, missed, done, madeAgain;
    private bool lookAgain, unnoted;
    private CancellationTokenSource? ending;
    private Task? rounds;

    /// <summary>Something of the voices is being made, or will be as soon as ComfyUI is free. The pictures wait meanwhile.</summary>
    public bool Busy { get { lock (gate) return comfyNow.State == "ready" && line.Count > 0; } }

    /// <summary>How long the work of one second of speech takes on this computer. Null until five recordings were timed.</summary>
    private double? Pace => timed.Count >= 5 && timed.Speech > 0 ? timed.Work / timed.Speech : null;

    // ------------------------------------------------------------------ into the line

    /// <summary>
    /// Puts what is missing into the line. What: "voices" (one clip for each speaker who has none, which is the voice from then on), "lines", "seldom" (the lines that are seldom
    /// heard), "all" (voices and lines), or "trial" (the few lines of the trial, with the voices they need). For one speaker, a group, or everybody.
    /// Mixed: everything that waits is put into a random order, the voices before the lines.
    /// </summary>
    public Said Make(string what, string? group, string? id, bool mixed = false)
    {
        lock (gate)
        {
            Refresh();
            int clips = 0, lines = 0, wordless = 0, voiceless = 0;
            var waits = line.Select(j => j.Id + "/" + j.Mark).ToHashSet(StringComparer.Ordinal);
            ILookup<string, string>? only = what == "trial" ? trial.ToLookup(t => t.Id, t => t.Mark, StringComparer.Ordinal) : null;
            foreach (Speaker s in speakers.Where(s => only != null ? only.Contains(s.Id) : !string.IsNullOrEmpty(id) ? s.Id == id : string.IsNullOrEmpty(group) || s.Group == group))
            {
                Have h = HaveOf(s.Id);
                Reference? r = ReferenceOf(s);
                bool coming = waits.Contains(s.Id + "/");
                // the work may have been stopped between a clip and the next: what was made is enough
                if ((r == null || Outdated(s, r)) && !coming) { ChooseByMeasure(s); r = ReferenceOf(s); }
                if (Outdated(s, r)) r = null;
                if (r == null && !coming)
                {
                    if (WordsOf(s).Description.Length == 0) { wordless++; continue; }
                    if (what is "voices" or "all" or "trial") { clips += AddClips(s, first: false, 1); coming = true; }
                }
                if (what == "voices") continue;
                if (r == null && !coming) { voiceless++; continue; }
                foreach (Line l in s.Lines)
                    if ((only != null ? only[s.Id].Contains(l.Mark) : l.Seldom == (what == "seldom")) && Lacks(h, l, r) && !waits.Contains(s.Id + "/" + l.Mark)) { line.Add(NewJob(s, l)); lines++; }
            }
            string rest = (voiceless > 0 ? $" {People(voiceless)} {(voiceless == 1 ? "has" : "have")} no voice yet: make the voices first." : "") + (wordless > 0 ? $" {People(wordless)} {(wordless == 1 ? "has" : "have")} no description of a voice yet." : "");
            int order = mixed ? Mix() : 0;
            if (clips + lines == 0 && order > 1) { Begin(0); return new Said(true, $"Nothing new is missing. The {order:#,0} recordings that wait are in random order now, voices first." + rest); }
            if (clips + lines == 0) return new Said(rest.Length == 0, (waits.Count > 0 ? "What is missing waits to be made already." : what == "voices" ? "Everybody here has a voice." : "Nothing is missing here.") + rest);
            Begin(clips + lines);
            string put = string.Join(" and ", new[] { clips > 0 ? clips == 1 ? "1 voice" : $"{clips} voices" : "", lines > 0 ? Lines(lines) : "" }.Where(p => p.Length > 0));
            return new Said(true, $"{put} will be made{(mixed ? ", in random order, the voices first" : "")}.{rest}");
        }
    }

    private static string People(int n) => n == 1 ? "1 speaker" : $"{n} speakers";

    /// <summary>Four new clips for a voice, before everything else that waits.</summary>
    public Said Clips(string id)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s)) return new Said(false, "This speaker is not in the list.");
            if (WordsOf(s).Description.Length == 0) return new Said(false, "There is no description of this voice yet. Write one first.");
            if (line.Any(j => j.Id == id && j.Mark == null)) return new Said(false, "Clips of this voice wait to be made already.");
            Begin(AddClips(s, first: true, ClipsAtATime));
            return new Said(true, $"{ClipsAtATime} clips of “{s.Name}” come next.");
        }
    }

    /// <summary>The voice the program made is refused, and every other clip there is: one new clip comes next, and it is the voice from then on.</summary>
    public Said Another(string id)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s)) return new Said(false, "This speaker is not in the list.");
            if (ReferenceOf(s) is { ByYou: true }) return new Said(false, "This voice was set by you. Make four new clips, and set another.");
            if (WordsOf(s).Description.Length == 0) return new Said(false, "There is no description of this voice yet. Write one first.");
            if (line.Any(j => j.Id == id && j.Mark == null)) return new Said(false, "A new voice of this speaker waits to be made already.");
            foreach (Take c in HaveOf(id).Clips.Values) c.Record["no"] = true;
            Unsettle(s);
            SaveTakes(id);
            Begin(AddClips(s, first: true, 1));
            return new Said(true, $"Another voice of “{s.Name}” comes next.");
        }
    }

    /// <summary>Another recording of a line, before everything else that waits.</summary>
    public Said Again(string id, string mark)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s) || !s.ByMark.TryGetValue(mark, out Line? l)) return new Said(false, "This line is no longer in the list.");
            if (ReferenceOf(s) == null && !line.Any(j => j.Id == id && j.Mark == null)) return new Said(false, $"“{s.Name}” has no voice yet. Make the voice first.");
            if (line.Any(j => j.Id == id && j.Mark == mark && j.PromptId == null)) return new Said(false, "This line waits already.");
            line.Insert(line.FindLastIndex(j => j.PromptId != null) + 1, NewJob(s, l));
            Begin(1);
            return new Said(true, "Another recording comes next.");
        }
    }

    /// <summary>Everything that waits, in random order, but the voices before the lines. Returns how much waits.</summary>
    private int Mix()
    {
        List<Job> wait = line.Where(j => j.PromptId == null).ToList();
        line.RemoveAll(j => j.PromptId == null);
        line.AddRange(wait.OrderBy(j => j.Mark == null ? 0 : 1).ThenBy(_ => Random.Shared.Next()));
        return wait.Count;
    }

    private int AddClips(Speaker s, bool first, int count, int attempt = 1)
    {
        int top = Math.Max(Math.Max(HaveOf(s.Id).Clips.Keys.LastOrDefault(), HighestOf(s.Id, "last")), line.Where(j => j.Id == s.Id && j.Mark == null).Select(j => j.Take).DefaultIfEmpty().Max()), n = Math.Max(0, Math.Min(count, MostTakes - top));
        double seconds = WordsIn(WordsOf(s).Sample) * .4 + .5;
        line.InsertRange(first ? line.FindLastIndex(j => j.PromptId != null) + 1 : line.Count, Enumerable.Range(1, n).Select(i => new Job { Id = s.Id, Mark = null, Take = top + i, Seconds = seconds, Asked = count > 1, Attempt = attempt }));
        errors.Remove(s.Id);
        return n;
    }

    /// <summary>Numbers are never used twice: with the same number the same recording would come again.</summary>
    private Job NewJob(Speaker s, Line l, int attempt = 1)
    {
        int top = Math.Max(HaveOf(s.Id).Takes.TryGetValue(l.Mark, out SortedDictionary<int, Take>? of) ? of.Keys.Last() : 0, Math.Max(HaveOf(s.Id).Kept.GetValueOrDefault(l.Mark)?.N ?? 0, HighestOf(s.Id, "lines")));
        foreach (Job j in line) if (j.Mark == l.Mark && j.Id == s.Id) top = Math.Max(top, j.Take);
        errors.Remove(s.Id + "/" + l.Mark);
        return new Job { Id = s.Id, Mark = l.Mark, Take = Math.Min(MostTakes, top + 1), Seconds = l.Seconds, Attempt = attempt };
    }

    private void Begin(int added)
    {
        if (line.Count <= added) done = madeAgain = 0;
        notice = null;
        failuresInRow = 0;
        resting.Clear();
        Note();
        Wake();
    }

    /// <summary>Empties the line. What ComfyUI is making is finished and kept.</summary>
    public Said Stop()
    {
        lock (gate)
        {
            int waited = line.RemoveAll(j => j.PromptId == null) + resting.Count;
            resting.Clear();
            notice = null;
            Note();
            return new Said(true, waited == 0 ? "Nothing was waiting." : $"{waited:#,0} {(waited == 1 ? "recording" : "recordings")} will not be made now. What is missing can be made at any time.");
        }
    }

    /// <summary>Goes on with what waited when the program was closed, or when the work was halted.</summary>
    public Said GoOn()
    {
        lock (gate)
        {
            Refresh();
            var waits = line.Select(j => j.ErrorKey).ToHashSet(StringComparer.Ordinal);
            List<Job> back = resting.Where(j => !waits.Contains(j.ErrorKey)).ToList();
            line.AddRange(back);
            Begin(back.Count);
            return new Said(back.Count > 0, back.Count > 0 ? $"{back.Count:#,0} {(back.Count == 1 ? "recording" : "recordings")} will be made after all." : "Nothing was waiting.");
        }
    }

    public Said CheckAgain()
    {
        lock (gate) { lookAgain = true; uploaded.Clear(); }
        Wake();
        return new Said(true, "Looking for ComfyUI again.");
    }

    // ------------------------------------------------------------------ what outlives the program

    private string LineNotes => Path.Combine(own.Folder, "voices-line.json");
    private string TimeNotes => Path.Combine(own.Folder, "voices-times.json");

    /// <summary>Notes what waits, so that a line of a whole night is not lost when the program or the computer ends.</summary>
    private void Note()
    {
        unnoted = false;
        noted = DateTime.UtcNow;
        var all = new JsonArray();
        foreach (Job j in line.Concat(resting)) all.Put(j.Asked ? new JsonArray(j.Id, j.Mark, j.Take, 1) : new JsonArray(j.Id, j.Mark, j.Take));
        OwnFolder.Try(() => { if (all.Count > 0) J.WriteFile(LineNotes, J.Text(all)); else File.Delete(LineNotes); });
        OwnFolder.Try(() => J.WriteFile(TimeNotes, J.Text(new JsonObject { ["work"] = Math.Round(timed.Work, 2), ["speech"] = Math.Round(timed.Speech, 2), ["count"] = Math.Round(timed.Count, 1) })));
    }

    private void Recall()
    {
        JsonNode? t = J.ReadFile(TimeNotes);
        timed = (t.Num("work", 0), t.Num("speech", 0), t.Num("count", 0));
        if (J.ReadFile(LineNotes) is not JsonArray all) return;
        foreach (JsonNode? j in all)
        {
            if (j is not JsonArray { Count: 3 or 4 } row || J.AsText(row[0]) is not { } id || !byId.TryGetValue(id, out Speaker? s) || J.AsWhole(row[2]) is not { } take) continue;
            string? mark = J.AsText(row[1]);
            if (mark == null)
            {
                // Up to 0.7.2 four clips were made for everybody. One is enough, unless the designer asked for several.
                bool several = row.Count == 4;
                if (HaveOf(id).Clips.ContainsKey((int)take) || (!several && (HaveOf(id).Clips.Values.Any(c => !c.No) || resting.Any(r => r.Id == id && r.Mark == null)))) continue;
                resting.Add(new Job { Id = id, Mark = null, Take = (int)take, Seconds = WordsIn(WordsOf(s).Sample) * .4 + .5, Asked = several });
            }
            else if (s.ByMark.TryGetValue(mark, out Line? l) && HaveOf(id).Takes.GetValueOrDefault(mark)?.ContainsKey((int)take) != true) resting.Add(new Job { Id = id, Mark = mark, Take = (int)take, Seconds = l.Seconds });
        }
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
        lock (gate) Note();
    }

    private void Wake()
    {
        try { wake.Release(); }
        catch (SemaphoreFullException) { }
    }

    private async Task Rounds(CancellationToken end)
    {
        TimeSpan pace = TimeSpan.FromMilliseconds(Math.Max(20, tuning.PaceMs / 3));
        while (!end.IsCancellationRequested)
        {
            try { await Round(); }
            catch (Exception e) when (e is not OperationCanceledException) { own.Log("A round of the voices failed: " + e); }
            bool busy;
            lock (gate)
            {
                busy = line.Count > 0;
                if (unnoted && (!busy || DateTime.UtcNow - noted > TimeSpan.FromSeconds(15))) Note();
            }
            try { await wake.WaitAsync(busy ? pace : pace * 9, end); }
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
        // ComfyUI is asked about itself only while somebody looks at the page or something waits.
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
            else break;   // they are made one after the other: the next is not done either
            while (await HandOver(c)) { }
        }
        lock (gate) handed = line.Where(j => j.PromptId != null).ToList();
        if (handed.Count > 0 && round % 3 == 0)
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
                if (job.Sendings >= 2) Fail(job, "ComfyUI dropped this recording twice without making it. Look at ComfyUI's own window for the reason.");
                else { job.PromptId = null; job.RunningSince = null; job.Misses = 0; uploaded.Clear(); }
            }
        }
    }

    /// <summary>A recording has come: it is listened to by measure, finished, and put where the page finds it.</summary>
    private void Arrived(Job job, byte[] sent)
    {
        DateTime now = DateTime.UtcNow;
        Speaker? s;
        Line? l = null;
        VoiceSound.Heard? like = null;
        string text;
        lock (gate)
        {
            bool known = byId.TryGetValue(job.Id, out s) && (job.Mark == null || s.ByMark.TryGetValue(job.Mark, out l));
            if (!known) { line.Remove(job); return; }
            if (l != null && ReferenceOf(s!) is { } r) like = HeardIn(r);
            text = l?.Text ?? job.Record.Str("sample") ?? "";
        }
        // The arithmetic takes a moment, so nothing waits for it.
        byte[] flac = Flac.Bare(sent);
        if (Flac.Read(flac) is not { } pcm) { lock (gate) Fail(job, "What ComfyUI sent could not be read as a sound."); return; }
        VoiceSound.Heard heard = VoiceSound.Measure(pcm, text, like);
        double[] finished = VoiceSound.Finish(pcm, s!.Room, s.Lower);
        byte[] opus = OpusFile.Write(finished, BitsPerSecond);

        lock (gate)
        {
            // Two or more come close together, so each is timed from the one before. The first after a pause also loads the model: it is not counted.
            if (job.Handed < lastArrival && now - lastArrival < TimeSpan.FromMinutes(5))
            {
                double keep = timed.Count >= 300 ? .99 : 1;
                timed = (timed.Work * keep + (now - lastArrival).TotalSeconds, timed.Speech * keep + job.Seconds, timed.Count * keep + 1);
            }
            lastArrival = now;
            line.Remove(job);
            if (job.Dropped) return;
            failuresInRow = 0;
            done++;
            unnoted = true;
            errors.Remove(job.ErrorKey);
            Have h = HaveOf(job.Id);
            string mark = job.Mark ?? "voice", name = $"{mark}-{job.Take}";
            JsonObject record = job.Record;
            record["seconds"] = Math.Round((double)finished.Length / VoiceSound.Rate, 2);
            (record["pitch"], record["letters"], record["hiss"]) = (heard.Pitch, heard.Letters, heard.Hiss);
            List<string> found = [.. heard.Doubts];
            if (job.Mark == null && WrongSex(s, heard.Pitch) is { } wrong) found.Insert(0, wrong);
            if (found.Count > 0) { var doubts = new JsonArray(); foreach (string d in found) doubts.Put(d); record["doubts"] = doubts; }
            if (job.Mark == null) record["clip"] = MarkOf(flac);
            string file = Path.Combine(TakesOf(job.Id), name + ".opus");
            J.WriteFile(Path.Combine(TakesOf(job.Id), name + ".flac"), flac);
            J.WriteFile(file, opus);
            h.Records[name] = record;
            Put(h, mark, new Take(job.Take, File.GetLastWriteTimeUtc(file).Ticks, record));
            SaveTakes(job.Id);
            if (job.Mark == null && found.Count > 0 && !job.Asked && job.Attempt == 1 && ReferenceOf(s) is not { ByYou: true }) { AddClips(s, first: true, 1, attempt: 2); madeAgain++; }   // a voice that came out wrong is made once more by itself
            else if (job.Mark == null) { if (!line.Any(j => j.Id == job.Id && j.Mark == null) && ReferenceOf(s) is not { ByYou: true }) ChooseByMeasure(s); }
            else
            {
                Use(s, l!, job);
                // About one in ten comes out wrong. A doubtful one is made again by itself, twice at most, and the best of them is used.
                if (heard.Doubts.Count > 0 && job.Attempt < Attempts)
                {
                    line.Insert(line.FindLastIndex(j => j.PromptId != null) + 1, NewJob(s, l!, job.Attempt + 1));
                    madeAgain++;
                }
            }
        }
    }

    /// <summary>
    /// A recording is in the game as soon as it is made: nobody has to listen to it first. One the program made because the one before was doubtful takes
    /// its place only when it is no worse; one the designer asked for always does.
    /// </summary>
    private void Use(Speaker s, Line l, Job job)
    {
        Have h = HaveOf(s.Id);
        // made with a voice that has been replaced meanwhile: the line is missing, and will be made with the new one
        if (ReferenceOf(s) is not { } r || h.Takes[l.Mark][job.Take] is not { } take || take.Clip != r.Mark) return;
        if (job.Attempt > 1 && h.Kept.TryGetValue(l.Mark, out Kept? k) && k.Clip == r.Mark && h.Takes[l.Mark].GetValueOrDefault(k.N) is { } before && before.Doubts.Count < take.Doubts.Count) return;
        if (!KeepOne(s, l, job.Take)) return;
        SaveTakes(s.Id);
        SaveKept(s);
    }

    /// <summary>
    /// A man's voice lies between 70 and 170 Hz and a woman's between 150 and 260, old ones closer together. Only what is far outside is called wrong. A
    /// speaker for whom this says nothing (a child, a thing that was never human) has no sex in the list.
    /// </summary>
    private static string? WrongSex(Speaker s, double pitch) => pitch <= 0 ? null : s.Sex == "man" && pitch > 185 ? "Sounds like a woman or a child: the voice is very high." : s.Sex == "woman" && pitch < 125 ? "Sounds like a man: the voice is very low." : null;

    private void Fail(Job job, string why)
    {
        if (job.Dropped) return;
        line.Remove(job);
        errors[job.ErrorKey] = why;
        unnoted = true;
        own.Log($"Voices: {job.Prefix} could not be made: {why}");
        if (job.Mark == null && !line.Any(j => j.Id == job.Id && j.Mark == null) && byId.TryGetValue(job.Id, out Speaker? s) && ReferenceOf(s) == null) ChooseByMeasure(s);
        if (++failuresInRow < FailuresToRest || line.Count == 0) return;
        resting.AddRange(line.Where(j => j.PromptId == null));
        line.RemoveAll(j => j.PromptId == null);
        notice = $"{FailuresToRest} recordings in a row could not be made, so the work was halted. The last reason: {why}";
        failuresInRow = 0;
        Note();
    }

    private async Task<bool> HandOver(ComfyNow c)
    {
        Job? job;
        JsonObject graph;
        Reference? r = null;
        byte[]? clip = null;
        string there = "";
        lock (gate)
        {
            if (line.Count(j => j.PromptId != null) >= AtOnce) return false;
            var clips = line.Where(j => j.Mark == null).Select(j => j.Id).ToHashSet(StringComparer.Ordinal);
            // A line whose voice is still being made waits for it, and does not hold up the rest.
            job = line.FirstOrDefault(j => j.PromptId == null && (j.Mark == null || !clips.Contains(j.Id) || !byId.TryGetValue(j.Id, out Speaker? x) || (ReferenceOf(x) is { } have && !Outdated(x, have))));
            if (job == null) return false;
            if (!byId.TryGetValue(job.Id, out Speaker? s)) { line.Remove(job); return true; }
            job.Record = new JsonObject { ["seed"] = SeedOf(job), ["made"] = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ", CultureInfo.InvariantCulture) };
            if (job.Mark == null)
            {
                (string description, string sample) = WordsOf(s);
                if (description.Length == 0) { line.Remove(job); return true; }
                (job.Record["voice"], job.Record["sample"]) = (description, sample);
                graph = VoiceGraph(c, description, sample, SeedOf(job), job.Prefix);
            }
            else
            {
                if (!s.ByMark.TryGetValue(job.Mark, out Line? l)) { line.Remove(job); return true; }
                r = ReferenceOf(s);
                if (r == null) { Fail(job, "There is no clip of this voice. Make the voice first."); return line.Count > 0; }
                string direction = DirectionOf(s, l);
                (job.Record["clip"], job.Record["direction"]) = (r.Mark, direction);
                there = $"{s.Id.Replace('/', '-')}-{r.Mark}.flac";
                if (!uploaded.Contains(c.Address + " " + there)) clip = File.ReadAllBytes(r.File);
                graph = LineGraph(c, "gravitas-voices/" + there, direction, l.Text, SeedOf(job), job.Prefix);
            }
        }
        if (clip != null)
        {
            Comfy.Answer put = await comfy.Upload(c.Address, there, "gravitas-voices", clip, tuning.SendSeconds);
            lock (gate)
            {
                if (put.Status == 0) return false;
                if (!put.Ok) { if (line.Contains(job)) Fail(job, $"ComfyUI did not take the clip of the voice (answer {put.Status}): {Comfy.ErrorOf(put.Text)}"); return line.Count > 0; }
                uploaded.Add(c.Address + " " + there);
            }
        }
        if (job.Unanswered)
        {
            // It was sent before and no answer came. If it is in ComfyUI's queue all the same, it is not sent twice.
            (Comfy.QueueNow? queue, _) = await comfy.QueueIds(c.Address, tuning.AnswerSeconds);
            if (queue == null) return false;
            lock (gate)
            {
                job.Unanswered = false;
                if (queue.ByPrefix.TryGetValue(job.Prefix, out string? known)) { job.PromptId = known; job.Handed = DateTime.UtcNow; return true; }
            }
        }
        (string? id, string? refusal, bool noAnswer) = await comfy.Queue(c.Address, graph, clientId, tuning.SendSeconds);
        lock (gate)
        {
            if (noAnswer) { job.Unanswered = true; return false; }
            if (id == null)
            {
                // The clip may have been removed from ComfyUI's input folder: it is sent once more.
                if (r != null && clip == null && uploaded.Remove(c.Address + " " + there)) return true;
                if (line.Contains(job)) Fail(job, "ComfyUI refused the job: " + refusal);
                return line.Count > 0;
            }
            (job.PromptId, job.Handed) = (id, DateTime.UtcNow);
            job.Sendings++;
            if (job.Dropped) return true;
            // The line was emptied while it was on its way: it is made all the same, and kept.
            if (!line.Contains(job)) line.Insert(0, job);
            return true;
        }
    }

    /// <summary>A number made of who speaks, which line it is, and which take: another take has another, and the same take always the same.</summary>
    private static long SeedOf(Job job)
    {
        uint h = 2166136261;
        foreach (char c in job.Id + "/" + (job.Mark ?? "voice")) h = (h ^ c) * 16777619;
        return h % 2_000_000_000 + job.Take;
    }

    // ------------------------------------------------------------------ the workflows

    private static JsonArray From(string box, int output) => new(box, output);

    /// <summary>
    /// A box with its inputs. An input this version of the add-on asks for and the program does not know is filled with the value the box offers
    /// by itself, so that a newer add-on with one more switch still works.
    /// </summary>
    private static JsonObject Box(ComfyNow c, string kind, JsonObject inputs)
    {
        // A value the box does not offer (another card has another device) gives way to the one it takes by itself.
        foreach ((string name, JsonNode? value) in inputs.ToList())
            if (value is JsonValue && Comfy.Choices(c.Info.GetValueOrDefault(kind), name) is { Count: > 0 } offered && !offered.Contains(Comfy.Scalar(value)) && kind != "LoadAudio") inputs[name] = offered[0];
        if (c.Info.GetValueOrDefault(kind).At("input").At("required") is JsonObject asks)
            foreach ((string name, JsonNode? spec) in asks)
                if (!inputs.ContainsKey(name) && spec is JsonArray { Count: > 0 } a)
                {
                    if (a.Count > 1 && a[1].At("default") is { } usual) inputs[name] = usual.DeepClone();
                    else if (Comfy.Choices(c.Info[kind], name) is { Count: > 0 } choices) inputs[name] = choices[0];
                }
        return new JsonObject { ["class_type"] = kind, ["inputs"] = inputs };
    }

    /// <summary>What both boxes ask for. The text is left as it is written (no normalising: that would need further packages), and no more is made than a very slow voice would need.</summary>
    private static JsonObject Common(string manner, string text, long seed) => new()
    {
        ["model_name"] = ModelFolder, ["lora_name"] = "None", ["voice_description"] = manner, ["text"] = Flat(text), ["cfg_value"] = 2.0, ["inference_timesteps"] = 10,
        ["max_tokens"] = Math.Clamp((int)Math.Ceiling((WordsIn(text) * .4 + .5) * 3.5 * 6.25), 64, 4096), ["normalize_text"] = false, ["seed"] = seed, ["force_offload"] = false,
        ["dtype"] = "auto", ["device"] = "cuda", ["torch_compile"] = false,
    };

    private static JsonObject VoiceGraph(ComfyNow c, string description, string sample, long seed, string prefix) => new()
    {
        ["1"] = Box(c, "VoxCPM2_TTS", Common(Flat(description), sample, seed)),
        ["2"] = Box(c, "SaveAudio", new JsonObject { ["audio"] = From("1", 0), ["filename_prefix"] = prefix }),
    };

    private static JsonObject LineGraph(ComfyNow c, string clip, string direction, string text, long seed, string prefix)
    {
        JsonObject inputs = Common(Flat(direction), text, seed);
        inputs["reference_audio"] = From("1", 0);
        // The words of the clip are left out on purpose: with them the model goes on in the manner of the clip and hears the direction less.
        inputs["prompt_text"] = "";
        (inputs["enable_denoiser"], inputs["enable_asr"], inputs["retry_max_attempts"], inputs["retry_threshold"]) = (false, false, 3, 6.0);
        return new JsonObject
        {
            ["1"] = Box(c, "LoadAudio", new JsonObject { ["audio"] = clip }),
            ["2"] = Box(c, "VoxCPM2_Clone", inputs),
            ["3"] = Box(c, "SaveAudio", new JsonObject { ["audio"] = From("2", 0), ["filename_prefix"] = prefix }),
        };
    }

    // ------------------------------------------------------------------ ComfyUI: is it there, and does it have what the voices need

    private async Task<ComfyNow> Look()
    {
        var addresses = new List<string>();
        foreach (string? a in tuning.Comfy != null ? new[] { tuning.Comfy } : [comfyNow.Address, own.ComfyAddress, "http://127.0.0.1:8188", "http://127.0.0.1:8000"])
            if (a?.Trim().TrimEnd('/') is { Length: > 0 } address && !addresses.Contains(address)) addresses.Add(address);
        string found = "";
        JsonNode? stats = null;
        foreach (string address in addresses)
            if ((stats = await comfy.Stats(address, Math.Min(6, tuning.AnswerSeconds))) != null) { found = address; break; }

        ComfyNow next;
        // While ComfyUI loads the model or works on a recording, it may not answer for a while. That is not being away.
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
            var info = new Dictionary<string, JsonNode?>(StringComparer.Ordinal);
            bool silent = false;
            foreach (string box in Boxes)
            {
                (info[box], bool none) = await comfy.NodeInfo(found, box);
                if (none) { silent = true; break; }
            }
            // The add-on tells ComfyUI of its folder models\tts, so ComfyUI can say which files lie there.
            Comfy.Answer files = silent ? new Comfy.Answer(false, 0, "") : await comfy.Get(found + "/models/tts", tuning.AnswerSeconds);
            if (silent || files.Status == 0) next = comfyNow.There ? comfyNow : new ComfyNow("away");
            else
            {
                var problems = new List<string>();
                string setup = "";
                if (info["VoxCPM2_TTS"] == null || info["VoxCPM2_Clone"] == null)
                {
                    setup = "addon";
                    problems.Add("ComfyUI cannot make voices yet: the add-on ComfyUI-VoxCPM is not installed, or ComfyUI was not started again after it was installed.");
                }
                else if (files.Ok && J.Parse(files.Text) is JsonArray names && !names.Any(n => Comfy.Scalar(n).Replace('\\', '/').EndsWith("VoxCPM2/model.safetensors", StringComparison.OrdinalIgnoreCase)))
                {
                    setup = "model";
                    problems.Add(@"The model of the voices is not in ComfyUI yet (ComfyUI\models\tts\VoxCPM\VoxCPM2).");
                }
                if (info["LoadAudio"] == null || info["SaveAudio"] == null) problems.Add("This ComfyUI has no boxes to load and save sounds. Update ComfyUI.");
                next = new ComfyNow(problems.Count == 0 ? "ready" : "notready", found, stats.At("system").Str("comfyui_version") ?? "", device, setup) { Problems = problems, Info = info };
            }
        }
        lock (gate)
        {
            if (next.State != comfyNow.State) own.Log($"The voices: ComfyUI is {next.State} {next.Address} {string.Join(" | ", next.Problems)}");
            if (next.State == "away") uploaded.Clear();
            comfyNow = next;
            looked = DateTime.UtcNow;
            lookAgain = false;
        }
        return next;
    }
}
