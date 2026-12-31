using System.Globalization;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// The waiting line, and the round that works through it. The program holds the line itself and gives ComfyUI at
/// most two jobs at a time, so that "Stop painting" takes effect at once. It follows every job it handed over (in
/// ComfyUI's queue and among its finished jobs), takes the picture in when it is done, and says in plain words when
/// ComfyUI refuses a job, fails at it, drops it or takes far too long. The only thing it ever changes in ComfyUI is
/// its queue: it adds jobs, and takes its own waiting jobs out again when painting is stopped.
///
/// Being slow is not being away. While ComfyUI loads the model or paints, it can take many seconds to answer a
/// question, and the first picture after it starts takes far longer than the rest. So a late answer, or one that does
/// not come, is never a failure of a picture and never by itself the news that ComfyUI is gone:
/// <list type="bullet">
/// <item>While a job of this program is in ComfyUI, ComfyUI counts as away only when nothing at all has answered for
/// a clear span (a minute): neither the question about itself nor the questions about the jobs.</item>
/// <item>While no job of this program is in ComfyUI, three questions in a row without an answer mean it is away.</item>
/// <item>A question that got no answer is asked again at the next round. The line goes on as soon as it is answered.</item>
/// </list>
/// </summary>
public sealed partial class Studio
{
    /// <summary>ComfyUI holds at most this many of the program's jobs: the one it paints and the next.</summary>
    private const int AtOnce = 2;

    /// <summary>After this many failures in a row painting stops, so that the rest of the line is not wasted.</summary>
    private const int FailuresToStop = 3;

    /// <summary>While no job of the program is in ComfyUI, this many questions in a row without an answer mean that it is away.</summary>
    private const int MissesToBeAway = 3;

    /// <summary>A picture ComfyUI has painted and that cannot be fetched is asked for this many times before that counts as a failure.</summary>
    private const int FetchTries = 5;

    private sealed class Job
    {
        public required string AssetId { get; init; }
        public required long Seed { get; init; }

        /// <summary>
        /// The place the picture was asked for: 1 is the main picture of its asset, 2 and up a further picture, and 0
        /// a candidate that is kept beside the pictures to choose from.
        /// </summary>
        public int Slot { get; init; } = 1;

        public bool Candidate => Slot == 0;

        /// <summary>Asked for by a button on one picture: it goes before everything that only waits.</summary>
        public bool First { get; set; }

        /// <summary>The number ComfyUI gave the job. Null while it waits in the program's own line.</summary>
        public string? PromptId { get; set; }
        public DateTime HandedAt { get; set; }
        public DateTime? RunningSince { get; set; }
        public int Misses { get; set; }
        public int Tries { get; set; }
        public bool Slow { get; set; }

        /// <summary>The job was sent and ComfyUI's answer did not come. Before it is sent again, ComfyUI's queue is searched for it.</summary>
        public bool Unanswered { get; set; }

        /// <summary>How often the finished picture could not be fetched.</summary>
        public int Fetches { get; set; }

        /// <summary>Painting was stopped, or the program was closed, after the job was handed over: if ComfyUI still finishes it the picture is kept, and if it does not, nothing is said.</summary>
        public bool Quiet { get; set; }

        /// <summary>What it was handed over with, for the records.</summary>
        public JsonObject Record { get; set; } = new();

        public bool Handed => PromptId != null;
        public bool Painting => Handed && RunningSince != null;

        /// <summary>On its way to becoming a picture of the game. A job that was withdrawn from ComfyUI and is only waited for is not.</summary>
        public bool OnItsWay => !Candidate && !(Quiet && RunningSince == null);
    }

    /// <summary>What is known about ComfyUI at the moment. Since: when it last answered, for the state "away".</summary>
    private sealed record ComfyNow(string State, string Address, string Version, string Device, IReadOnlyList<string> Tried, IReadOnlyList<string> Problems,
        PaintModel? Model = null, Readiness? Ready = null, string StyleKey = "", DateTime? Since = null)
    {
        public const string Looking = "looking", Away = "away", NotReady = "notready", IsReady = "ready";
        public bool There => State is NotReady or IsReady;
    }

    private readonly List<Job> line = [];
    private readonly Dictionary<string, string> errors = new(StringComparer.Ordinal);
    private readonly List<(string Id, string Why)> failures = [];
    private readonly List<string> toWithdraw = [];
    private readonly List<string> toFind = [];
    private readonly List<double> durations = [];
    private readonly SemaphoreSlim wake = new(0, 1);
    private readonly string clientId = Guid.NewGuid().ToString("N");
    private ComfyNow comfyNow = new(ComfyNow.Looking, "", "", "", [], []);
    private DateTime comfyPrepared = DateTime.MinValue, lastArrival = DateTime.MinValue, missMark;
    private bool lookAgain, busyWithOthers;
    private string? notice;
    private int failuresInRow, round, missesInRow, arrivalsSinceFound;
    private double? firstTook;
    private CancellationTokenSource? ending;
    private Task? rounds;

    /// <summary>Says that something else has ComfyUI for now: the pictures then wait in the program's own line. The voices set it.</summary>
    public Func<bool>? HeldBack { get; set; }

    /// <summary>ComfyUI has pictures of this program at the moment.</summary>
    public bool HasPicturesInComfy { get { lock (gate) return line.Any(j => j.Handed); } }

    private TimeSpan Pace => TimeSpan.FromMilliseconds(Math.Max(20, tuning.PaceMs));
    private TimeSpan StallAfter => TimeSpan.FromSeconds(tuning.StallSeconds ?? own.StallMinutes * 60);

    /// <summary>An answer that takes longer than this counts as late, and the page says for a while that ComfyUI answers slowly.</summary>
    private TimeSpan LateAfter => TimeSpan.FromMilliseconds(Math.Max(1, tuning.LateMs));
    private TimeSpan LateHold => LateAfter * 5;

    /// <summary>While a job of the program is in ComfyUI: with no answer at all for this long, ComfyUI counts as away.</summary>
    private TimeSpan AwayAfter => TimeSpan.FromSeconds(tuning.AwaySeconds);

    /// <summary>How long a question about ComfyUI or about a job may take: long while ComfyUI paints for the program, shorter while it does not.</summary>
    private double Patience(bool painting) => painting ? tuning.AnswerSeconds : Math.Min(tuning.AnswerSeconds, 6);

    /// <summary>Begins the rounds. They go on until the program ends.</summary>
    public void Start()
    {
        ending = new CancellationTokenSource();
        rounds = Task.Run(() => Rounds(ending.Token));
    }

    public async ValueTask DisposeAsync()
    {
        await EndMaking();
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
        while (!end.IsCancellationRequested)
        {
            try { await Round(); }
            catch (Exception e) when (e is not OperationCanceledException)
            {
                // A fault in one round must not end the painting: it is noted, and the next round begins.
                own.Log("A round failed: " + e);
            }
            bool busy;
            lock (gate) busy = line.Count > 0 || toWithdraw.Count > 0 || toFind.Count > 0;
            try { await wake.WaitAsync(busy ? Pace : Pace * 3, end); }
            catch (OperationCanceledException) { return; }
        }
    }

    // ------------------------------------------------------------------ the buttons of the line

    /// <summary>
    /// "Stop painting": the waiting line is emptied, and the program's jobs that still wait inside ComfyUI are taken
    /// out of its queue. The picture ComfyUI is painting at that moment is finished by ComfyUI, and kept.
    /// </summary>
    public Said Stop()
    {
        int waited;
        lock (gate) waited = StopLocked(null);
        Wake();
        return new Said(true, waited == 0 ? "Nothing was waiting." : waited == 1 ? "Painting was stopped. 1 picture was taken out of the waiting line." : $"Painting was stopped. {waited} pictures were taken out of the waiting line.");
    }

    private int StopLocked(string? why)
    {
        // A job whose sending was never answered may be in ComfyUI's queue all the same: it is looked for there and taken out.
        foreach (Job job in line.Where(j => !j.Handed && j.Unanswered)) toFind.Add(Layout.ComfyPrefix(job.AssetId, job.Seed));
        int waited = line.RemoveAll(j => !j.Handed);
        foreach (Job job in line.Where(j => !j.Quiet))
        {
            // Only a job that still waits inside ComfyUI leaves its queue; the one it paints is finished and kept.
            job.Quiet = true;
            if (job.RunningSince != null) continue;
            toWithdraw.Add(job.PromptId!);
            waited++;
        }
        notice = why;
        failuresInRow = 0;
        changes++;
        SaveLine();
        return waited;
    }

    /// <summary>A button asked for something to be painted: what stopped the line before is no longer shown.</summary>
    private void BeginAnew()
    {
        notice = null;
        failuresInRow = 0;
        changes++;
        Wake();
    }

    /// <summary>Puts a job before everything that only waits, behind the jobs that were put first before it.</summary>
    private void AddFirst(Job job)
    {
        job.First = true;
        line.Insert(line.FindLastIndex(j => j.Handed || j.First) + 1, job);
        errors.Remove(job.AssetId);
    }

    // ------------------------------------------------------------------ one round

    private async Task Round()
    {
        round++;
        DateTime now = DateTime.UtcNow;

        // 1. Is ComfyUI there, and does it have what the workflow needs?
        ComfyNow c = comfyNow;
        bool again, painting;
        string styleKey;
        lock (gate)
        {
            again = lookAgain;
            lookAgain = false;
            styleKey = StyleKey(data.Style);
            painting = line.Any(j => j.Handed);
        }
        bool stale = c.State == ComfyNow.NotReady && now - comfyPrepared > TimeSpan.FromSeconds(20);
        bool prepare = again || stale || !c.There || c.StyleKey != styleKey;
        // While the questions about its jobs are answered, ComfyUI is plainly there, and it is not asked about itself as well.
        if (prepare || now - comfy.Beat().LastAnswer > TimeSpan.FromSeconds(tuning.StatusSeconds)) c = await LookForComfy(prepare, painting);
        if (!c.There) return;
        double patience = Patience(painting);

        // 2. Painting was stopped: the program's own jobs leave ComfyUI's queue.
        List<string> find;
        lock (gate) find = [.. toFind];
        if (find.Count > 0)
        {
            (Comfy.QueueNow? queue, bool none) = await comfy.QueueIds(c.Address, patience);
            if (queue == null)
            {
                if (none && Missed()) return;
            }
            else
            {
                lock (gate)
                {
                    foreach (string prefix in find)
                    {
                        toFind.Remove(prefix);
                        if (queue.ByPrefix.TryGetValue(prefix, out string? id) && queue.Waiting.Contains(id)) toWithdraw.Add(id);
                    }
                }
            }
        }
        List<string> withdraw;
        lock (gate) { withdraw = [.. toWithdraw]; toWithdraw.Clear(); }
        if (withdraw.Count > 0)
        {
            (bool ok, bool none) = await comfy.Withdraw(c.Address, withdraw, patience);
            if (none)
            {
                // ComfyUI did not answer, so the jobs may still wait in its queue: it is asked again at the next round.
                lock (gate) toWithdraw.AddRange(withdraw);
                Missed();
                return;
            }
            if (!ok) own.Log("ComfyUI did not take the waiting jobs out of its queue when asked.");
        }

        // 3. Has a job finished?
        List<Job> handed;
        lock (gate) handed = line.Where(j => j.Handed).ToList();
        foreach (Job job in handed)
        {
            Comfy.Outcome outcome = await comfy.Collect(c.Address, job.PromptId!, patience);
            if (outcome.NoAnswer)
            {
                // No answer is not a failure of the picture. The question is asked again at the next round.
                Missed();
                return;
            }
            if (outcome.Picture != null) Arrived(job, outcome.Picture);
            else if (outcome.Failure != null) lock (gate) Fail(job, outcome.Failure);
            else if (outcome.Again != null)
            {
                lock (gate)
                {
                    if (++job.Fetches >= FetchTries) Fail(job, $"{outcome.Again} The program asked for it {FetchTries} times.");
                    else own.Log($"{job.AssetId} (seed {job.Seed}): {outcome.Again} It is asked for again.");
                }
            }
        }

        // 4. Where do the others stand in ComfyUI's queue?
        lock (gate) handed = line.Where(j => j.Handed).ToList();
        if (handed.Count > 0 && (round % 2 == 0 || handed.Any(j => j.Quiet)))
        {
            (Comfy.QueueNow? queue, bool none) = await comfy.QueueIds(c.Address, patience);
            if (queue != null) lock (gate) Watch(queue);
            else if (none)
            {
                Missed();
                return;
            }
        }
        else if (handed.Count == 0) busyWithOthers = false;

        // 5. Hand over the next jobs.
        while (await HandOver(c)) { }
    }

    /// <summary>
    /// A question to ComfyUI got no answer. Decides whether ComfyUI now counts as away, and says so. While a job of
    /// the program is in ComfyUI that takes a clear span without any answer; otherwise three misses in a row.
    /// </summary>
    private bool Missed()
    {
        lock (gate)
        {
            ComfyNow c = comfyNow;
            if (!c.There) return true;
            DateTime now = DateTime.UtcNow, heard = comfy.Beat().LastAnswer;
            if (heard != missMark)
            {
                // There was an answer since the last miss: the count begins anew.
                missMark = heard;
                missesInRow = 0;
            }
            missesInRow++;
            changes++;
            bool painting = line.Any(j => j.Handed);
            if (painting ? now - heard <= AwayAfter : missesInRow < MissesToBeAway) return false;
            own.Log($"ComfyUI stopped answering at {c.Address}. Its last answer came at {heard.ToLocalTime().ToString("HH:mm:ss", CultureInfo.InvariantCulture)}.");
            comfyNow = c with { State = ComfyNow.Away, Tried = [c.Address], Problems = [], Since = heard };
            return true;
        }
    }

    private void Watch(Comfy.QueueNow queue)
    {
        DateTime now = DateTime.UtcNow;
        bool mineRuns = false;
        // The first picture after ComfyUI starts takes far longer than the rest, because the model is loaded for it.
        TimeSpan limit = arrivalsSinceFound == 0 ? StallAfter * 2 : StallAfter;
        foreach (Job job in line.Where(j => j.Handed).ToList())
        {
            if (queue.Running.Contains(job.PromptId!))
            {
                mineRuns = true;
                job.Misses = 0;
                if (job.RunningSince == null) { job.RunningSince = now; changes++; }
                if (!job.Slow && now - job.RunningSince > limit)
                {
                    job.Slow = true;
                    string minutes = limit.TotalMinutes >= 1 ? $"{limit.TotalMinutes:0} minutes" : $"{limit.TotalSeconds:0} seconds";
                    errors[job.AssetId] = $"ComfyUI has been painting this picture for more than {minutes} and has not finished. That is far longer than usual. Look at ComfyUI's own window for the reason; being out of video memory is the usual one. The program waits, and goes on with the next picture as soon as ComfyUI does. \"Stop painting\" ends the wait.";
                    own.Log($"{job.AssetId} (seed {job.Seed}) has been painted for more than {minutes}.");
                    changes++;
                }
            }
            else if (queue.Waiting.Contains(job.PromptId!)) job.Misses = 0;
            else if (++job.Misses >= (job.Quiet ? 2 : 3)) Dropped(job);
        }
        bool others = !mineRuns && queue.Running.Count > 0 && line.Any(j => j.Handed);
        if (others != busyWithOthers) { busyWithOthers = others; changes++; }
    }

    /// <summary>A job that is neither in ComfyUI's queue nor among its finished jobs.</summary>
    private void Dropped(Job job)
    {
        if (job.Quiet)
        {
            line.Remove(job);
            if (job.Slow) errors.Remove(job.AssetId);
            changes++;
            SaveLine();
        }
        else if (job.Tries == 0)
        {
            // Once, the job is handed over again: ComfyUI may have been started anew.
            job.Tries = 1;
            job.PromptId = null;
            job.RunningSince = null;
            job.Misses = 0;
            if (job.Slow) errors.Remove(job.AssetId);
            job.Slow = false;
            own.Log($"ComfyUI dropped {job.AssetId} (seed {job.Seed}); it is handed over once more.");
            changes++;
            SaveLine();
        }
        else Fail(job, "ComfyUI dropped the job twice: it was neither in its queue nor among its finished jobs. Was its queue cleared, or was ComfyUI started anew?");
    }

    private void Arrived(Job job, byte[] png)
    {
        lock (gate)
        {
            if (!line.Remove(job)) return;
            SaveLine();
            changes++;
            if (data.Find(job.AssetId) is not { } asset || data.ClassOf(asset) is not { } cls)
            {
                own.Log($"A picture came for {job.AssetId}, which is not in the list of pictures any more. It stays in ComfyUI's output folder.");
                return;
            }
            try
            {
                DateTime now = DateTime.UtcNow;
                job.Record["painted"] = Stamp(now);
                // A job that an earlier version handed over names no asset in its note: it was painted for this one.
                if (job.Record["for"] == null) job.Record["for"] = job.AssetId;
                int took = library.Arrive(asset, cls, data.Style?.Trim, job.Seed, job.Slot, png, job.Record);
                errors.Remove(asset.Id);
                failuresInRow = 0;
                DateTime from = job.HandedAt > lastArrival ? job.HandedAt : lastArrival;
                lastArrival = now;
                double seconds = (now - from).TotalSeconds;
                if (arrivalsSinceFound++ == 0)
                {
                    // The first picture after ComfyUI was found: the model is loaded for it. It is told apart and does not count for the estimate.
                    firstTook = seconds;
                }
                else
                {
                    durations.Add(seconds);
                    if (durations.Count > 10) durations.RemoveAt(0);
                    own.AverageSeconds = Usual(durations);
                    own.SaveSettings();
                }
                own.Log($"{asset.Id} (seed {job.Seed}) arrived after {seconds:0} seconds and is {(took == 0 ? "kept as a candidate" : took == 1 ? "the picture of the game" : "picture " + took + " of the game")}.");
            }
            catch (Exception e)
            {
                // Whatever goes wrong with one picture (a file that cannot be written, a picture that does not read) is told on that picture.
                Fail(job, "The picture came from ComfyUI and could not be taken in: " + e.Message);
            }
        }
    }

    /// <summary>How long a picture usually takes: the middle one of the last times measured, so that one slow picture does not move it.</summary>
    private static double Usual(List<double> seconds)
    {
        List<double> sorted = [.. seconds.Order()];
        int half = sorted.Count / 2;
        return sorted.Count % 2 == 1 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
    }

    /// <summary>Notes that a picture could not be painted, on the asset and for the top of the page. After three in a row painting stops.</summary>
    private void Fail(Job job, string why)
    {
        line.Remove(job);
        SaveLine();
        changes++;
        if (job.Quiet) return;
        errors[job.AssetId] = why;
        failures.RemoveAll(f => f.Id == job.AssetId);
        failures.Add((job.AssetId, why));
        if (failures.Count > 30) failures.RemoveAt(0);
        own.Log($"{job.AssetId} (seed {job.Seed}) could not be painted: {why}");
        if (++failuresInRow >= FailuresToStop && line.Count > 0)
            StopLocked($"{FailuresToStop} pictures in a row could not be painted, so painting was stopped and the waiting line was emptied. The reasons are listed here. When the cause is mended, press \"Paint everything that is missing\".");
    }

    /// <summary>Hands the next waiting job to ComfyUI. Says whether there may be another to hand over.</summary>
    private async Task<bool> HandOver(ComfyNow c)
    {
        Job? job;
        JsonObject graph;
        string prefix;
        bool unanswered;
        lock (gate)
        {
            if (c.State != ComfyNow.IsReady || c.Model == null || c.Ready == null || data.Style is not { } style) return false;
            if (line.Count(j => j.Handed) >= AtOnce) return false;
            if (HeldBack?.Invoke() == true) return false;   // voices are being made first
            job = line.FirstOrDefault(j => !j.Handed);
            if (job == null) return false;
            Asset? asset = data.Find(job.AssetId);
            PictureClass? cls = asset == null ? null : data.ClassOf(asset);
            PromptEntry? prompt = data.Prompt(job.AssetId);
            if (asset == null || cls == null || PromptText.Problem(cls, prompt) is not null)
            {
                Fail(job, asset == null ? "The picture is not in the list of pictures any more." : PromptText.Problem(cls, prompt)!);
                return true;
            }
            if (!job.Candidate && !job.Unanswered && library.Of(asset.Id).Pictures.ContainsKey(job.Slot))
            {
                line.Remove(job);   // the picture came some other way in the meantime
                changes++;
                return true;
            }
            string text = PromptText.Build(style, cls, prompt!);
            prefix = Layout.ComfyPrefix(asset.Id, job.Seed);
            unanswered = job.Unanswered;
            // The style strength is the one that holds now: the designer's choice on the page, or else that of style.json.
            Lora lora = style.Lora with { Strength = data.Strength ?? style.Lora.Strength };
            graph = Workflow.Build(c.Model, c.Ready, lora, text, job.Seed, cls.PaintW, cls.PaintH, prefix);
            var files = new JsonObject();
            foreach ((string slot, string file) in c.Ready.Chosen) files[slot] = file;
            if (!unanswered)
            {
                job.Record = new JsonObject
                {
                    ["seed"] = job.Seed,
                    ["prompt"] = text,
                    ["subject"] = prompt!.Subject,
                    ["setting"] = string.IsNullOrEmpty(prompt.Setting) ? null : prompt.Setting,
                    ["mood"] = prompt.Mood,
                    ["model"] = c.Model.Id,
                    ["files"] = files,
                    ["lora"] = c.Ready.LoraFile,
                    ["loraStrength"] = lora.Strength.DeepClone(),
                    ["settings"] = c.Model.Settings.DeepClone(),
                    ["paint"] = J.PairOf(cls.PaintW, cls.PaintH),
                };
                // The kind of picture, where the prompt names one: it chose the frame sentence of the prompt above.
                if (!string.IsNullOrEmpty(prompt.Shot)) job.Record["shot"] = prompt.Shot;
                // The asset the picture was painted for. With its seed this names the painting for good, wherever its
                // files lie later and whatever asset comes to use it.
                job.Record["for"] = job.AssetId;
            }
        }

        if (unanswered)
        {
            // The job was sent before and no answer came. If ComfyUI took it all the same, it is in its queue under
            // the file name of its picture: then it is that job, and it is not sent a second time.
            (Comfy.QueueNow? queue, bool none) = await comfy.QueueIds(c.Address, Patience(painting: true));
            if (queue == null)
            {
                if (none) Missed();
                return false;
            }
            lock (gate)
            {
                job.Unanswered = false;
                if (queue.ByPrefix.TryGetValue(prefix, out string? there))
                {
                    if (!line.Contains(job))
                    {
                        toWithdraw.Add(there);
                        return false;
                    }
                    job.PromptId = there;
                    job.HandedAt = DateTime.UtcNow;
                    own.Log($"{job.AssetId} (seed {job.Seed}) was found in ComfyUI's queue: the sending had worked, only the answer had not come.");
                    changes++;
                    SaveLine();
                    return true;
                }
            }
        }

        (string? id, string? refusal, bool noAnswer) = await comfy.Queue(c.Address, graph, clientId, tuning.SendSeconds);
        lock (gate)
        {
            bool still = line.Contains(job);
            if (noAnswer)
            {
                // The job stays in the line. Whether ComfyUI took it is found out before it is sent again.
                if (still) job.Unanswered = true;
                else toFind.Add(prefix);
                Missed();
                return false;
            }
            if (id == null)
            {
                if (still) Fail(job, "ComfyUI refused the job: " + refusal);
                return line.Count > 0;
            }
            if (!still)
            {
                toWithdraw.Add(id);   // painting was stopped while the job was on its way
                Wake();
                return false;
            }
            job.PromptId = id;
            job.HandedAt = DateTime.UtcNow;
            changes++;
            SaveLine();
            return true;
        }
    }

    // ------------------------------------------------------------------ ComfyUI

    /// <summary>
    /// Finds ComfyUI: at the address it was last found, the address the designer named, then the two usual ones. When
    /// it is asked for, it also checks that ComfyUI has every box and file the workflow needs. Once ComfyUI is found
    /// it is asked at its own address only, and a question it does not answer is a miss (see <see cref="Missed"/>),
    /// not at once the news that it is gone.
    /// </summary>
    private async Task<ComfyNow> LookForComfy(bool prepare, bool painting)
    {
        ComfyNow before = comfyNow;
        var addresses = new List<string>();
        void Add(string? address)
        {
            address = address?.Trim().TrimEnd('/');
            if (!string.IsNullOrEmpty(address) && !addresses.Contains(address)) addresses.Add(address);
        }
        string named;
        lock (gate) named = own.ComfyAddress;

        string? found = null;
        JsonNode? stats = null;
        if (before.There && (tuning.Comfy != null || named.Length == 0 || named == before.Address))
        {
            stats = await comfy.Stats(before.Address, Patience(painting));
            if (stats == null)
            {
                Missed();
                return comfyNow;
            }
            found = before.Address;
        }
        else
        {
            if (tuning.Comfy != null) Add(tuning.Comfy);
            else
            {
                Add(named);
                Add("http://127.0.0.1:8188");
                Add("http://127.0.0.1:8000");
            }
            foreach (string address in addresses)
            {
                stats = await comfy.Stats(address);
                if (stats != null) { found = address; break; }
            }
        }

        DateTime now = DateTime.UtcNow;
        ComfyNow next;
        DateTime heard = comfy.Beat().LastAnswer;
        if (found == null) next = new ComfyNow(ComfyNow.Away, "", "", "", addresses, [], Since: before.Since ?? (heard == default ? null : heard));
        else
        {
            bool anew = !before.There || before.Address != found;
            if (anew)
            {
                comfy.Follow(found);
                lock (gate)
                {
                    arrivalsSinceFound = 0;
                    missesInRow = 0;
                }
            }
            string device = "";
            if (stats.At("devices") is JsonArray { Count: > 0 } devices)
            {
                device = devices[0].Str("name") ?? "";
                if (J.AsNumber(devices[0].At("vram_total")) is double memory && memory > 0) device += string.Create(CultureInfo.InvariantCulture, $", {memory / (1024.0 * 1024 * 1024):0.#} GB of video memory");
            }
            string version = stats.At("system").Str("comfyui_version") ?? "";
            if (!prepare && !anew) next = before with { Version = version, Device = device };
            else
            {
                Style? style;
                lock (gate) style = data.Style;
                string key = StyleKey(style);
                PaintModel? model = style == null ? null : PaintModel.Load(style.Model);
                comfyPrepared = now;
                if (style == null) next = new ComfyNow(ComfyNow.NotReady, found, version, device, [], ["The style of the pictures (art/studio/data/style.json) could not be read, so nothing can be painted."], StyleKey: key);
                else if (model == null) next = new ComfyNow(ComfyNow.NotReady, found, version, device, [], [$"style.json names the model '{style.Model}', and this program carries no workflow for it. The program has to be built anew with one."], StyleKey: key);
                else if (await Workflow.Prepare(comfy, found, model, style.Lora) is not { } ready)
                {
                    // It answered about itself and then not about its boxes. What was known before is kept, and it is asked again.
                    if (!anew)
                    {
                        Missed();
                        return comfyNow;
                    }
                    next = new ComfyNow(ComfyNow.Away, "", "", "", [found], [], Since: comfy.Beat().LastAnswer);
                }
                else next = new ComfyNow(ready.Problems.Count == 0 ? ComfyNow.IsReady : ComfyNow.NotReady, found, version, device, [], ready.Problems, model, ready, key);
            }
        }
        lock (gate)
        {
            if (next.State != before.State || next.Address != before.Address || !next.Problems.SequenceEqual(before.Problems))
            {
                own.Log(next.State switch
                {
                    ComfyNow.Away => "ComfyUI does not answer. Tried: " + string.Join(", ", next.Tried),
                    ComfyNow.IsReady => $"ComfyUI {next.Version} answers at {next.Address} and has everything. {next.Device}",
                    _ => $"ComfyUI {next.Version} answers at {next.Address}. Missing: " + string.Join(" | ", next.Problems),
                });
                changes++;
            }
            comfyNow = next;
        }
        return next;
    }

    /// <summary>What of the style ComfyUI has to be asked about: the model and the LoRA file.</summary>
    private static string StyleKey(Style? style) => style == null ? "" : style.Model + "|" + style.Lora.Name;

    /// <summary>
    /// What the page shows about ComfyUI. While ComfyUI is there, "late" says that its answers come slowly or that
    /// the last question got none: the page then shows an amber dot and keeps what was last known on show. "busy"
    /// says that a job of the program is in ComfyUI. "since" is when ComfyUI last answered, once it counts as away.
    /// </summary>
    private JsonObject ComfyJson()
    {
        ComfyNow c = comfyNow;
        var tried = new JsonArray();
        foreach (string address in c.Tried) tried.Put(address);
        var problems = new JsonArray();
        foreach (string problem in c.Problems) problems.Put(problem);
        DateTime now = DateTime.UtcNow;
        Comfy.Pulse beat = comfy.Beat();
        bool waiting = beat.AskingSince is { } asked && now - asked > LateAfter;
        bool late = c.There && (waiting || now - beat.LastLate < LateHold);
        double silent = c.There && late ? (now - beat.LastAnswer).TotalSeconds : 0;
        return new JsonObject
        {
            ["state"] = c.State, ["address"] = c.Address, ["version"] = c.Version, ["device"] = c.Device,
            ["tried"] = tried, ["problems"] = problems, ["named"] = own.ComfyAddress,
            ["model"] = c.Model?.Label, ["lora"] = data.Style?.Lora.Name,
            ["late"] = late,
            ["busy"] = c.There && line.Any(j => j.Handed),
            // In steps of five seconds, so that the page is not drawn anew every second for it.
            ["silent"] = silent >= 10 ? (int)(silent / 5) * 5 : 0,
            ["since"] = c.State == ComfyNow.Away && c.Since is { } since ? Stamp(since) : null,
        };
    }

    /// <summary>
    /// What the page shows about the painting. "now" is worked out here, together with the state of ComfyUI and under
    /// the same lock, so that the two boxes of the page can never contradict each other: while ComfyUI counts as away
    /// nothing is said to be painted.
    /// <code>
    /// painting   ComfyUI is painting a picture of the program ("name" says which)
    /// about      pictures wait, ComfyUI is ready, and it has not begun yet
    /// others     pictures wait behind work that did not come from the program
    /// waiting    pictures wait until ComfyUI answers and has what it needs
    /// idle       nothing waits
    /// </code>
    /// </summary>
    private JsonObject LineJson()
    {
        ComfyNow c = comfyNow;
        var handed = new JsonArray();
        foreach (Job job in line.Where(j => j.Handed))
            handed.Put(new JsonObject
            {
                ["id"] = job.AssetId, ["name"] = data.Find(job.AssetId)?.Name ?? job.AssetId,
                ["running"] = c.There && job.RunningSince != null, ["quiet"] = job.Quiet, ["slow"] = job.Slow, ["candidate"] = job.Candidate,
            });
        var failed = new JsonArray();
        foreach ((string id, string why) in failures)
            failed.Put(new JsonObject { ["id"] = id, ["name"] = data.Find(id)?.Name ?? id, ["why"] = why });
        int waiting = line.Count(j => !j.Handed), active = line.Count(j => !j.Quiet);
        Job? running = c.There ? line.FirstOrDefault(j => j.Painting) : null;
        int inLine = waiting + line.Count(j => j.Handed && !j.Quiet);
        string now = running != null ? "painting" : inLine == 0 ? "idle" : c.State != ComfyNow.IsReady ? "waiting" : HeldBack?.Invoke() == true ? "voices" : busyWithOthers ? "others" : "about";
        // The usual time of a picture: measured in this run without the first picture, or else as it was last measured.
        double usual = durations.Count > 0 ? Usual(durations) : own.AverageSeconds;
        return new JsonObject
        {
            ["now"] = now,
            ["name"] = running == null ? null : data.Find(running.AssetId)?.Name ?? running.AssetId,
            ["handed"] = handed,
            ["waiting"] = waiting,
            ["average"] = usual > 0 ? JsonValue.Create(Math.Round(usual, 1)) : null,
            ["left"] = usual > 0 && active > 0 ? JsonValue.Create(Math.Round(active * usual)) : null,
            // The first picture after ComfyUI was found, while it is the only one measured: it is slower than the rest.
            ["first"] = usual > 0 || firstTook is not { } first ? null : JsonValue.Create(Math.Round(first)),
            ["warming"] = c.There && arrivalsSinceFound == 0 && line.Any(j => j.Handed),
            ["others"] = busyWithOthers,
            ["notice"] = notice,
            ["failures"] = failed,
        };
    }

    // ------------------------------------------------------------------ what outlives a restart

    /// <summary>
    /// The jobs ComfyUI holds are noted in the program's own folder, so that a picture ComfyUI finishes after the
    /// program was closed is still taken in at the next start. The jobs that only waited are not kept: "Paint
    /// everything that is missing" makes that line again.
    /// </summary>
    private void SaveLine()
    {
        var handed = new JsonArray();
        foreach (Job job in line.Where(j => j.Handed))
            handed.Put(new JsonObject { ["asset"] = job.AssetId, ["seed"] = job.Seed, ["candidate"] = job.Candidate, ["slot"] = job.Slot, ["promptId"] = job.PromptId, ["record"] = job.Record.DeepClone() });
        OwnFolder.Try(() => J.WriteFile(own.LineFile, J.Text(new JsonObject { ["handed"] = handed }, indented: true) + "\n"));
    }

    /// <summary>A note written before a thing could have several pictures names no place: it is a candidate, or else the one picture.</summary>
    private void TakeBackHandedJobs()
    {
        if (J.ReadFile(own.LineFile).At("handed") is not JsonArray handed) return;
        foreach (JsonNode? row in handed)
        {
            if (row.Str("asset") is not { } id || !data.Knows(id) || J.AsWhole(row.At("seed")) is not { } seed || row.Str("promptId") is not { Length: > 0 } promptId) continue;
            int slot = row.Flag("candidate") ? 0 : J.AsWhole(row.At("slot")) is { } named and >= 0 and <= Layout.MostPictures ? (int)named : 1;
            line.Add(new Job
            {
                AssetId = id, Seed = seed, Slot = slot, PromptId = promptId, HandedAt = DateTime.UtcNow, Quiet = true,
                Record = row.At("record")?.DeepClone() as JsonObject ?? new JsonObject { ["seed"] = seed },
            });
        }
    }
}
