using System.Globalization;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// The waiting line, and the round that works through it. The program holds the line itself and gives ComfyUI at
/// most two jobs at a time, so that "Stop painting" takes effect at once. It follows every job it handed over (in
/// ComfyUI's queue and among its finished jobs), takes the picture in when it is done, and says in plain words when
/// ComfyUI refuses a job, fails at it, drops it or takes far too long. The only thing it ever changes in ComfyUI is
/// its queue: it adds jobs, and takes its own waiting jobs out again when painting is stopped.
/// </summary>
public sealed partial class Studio
{
    /// <summary>ComfyUI holds at most this many of the program's jobs: the one it paints and the next.</summary>
    private const int AtOnce = 2;

    /// <summary>After this many failures in a row painting stops, so that the rest of the line is not wasted.</summary>
    private const int FailuresToStop = 3;

    private sealed class Job
    {
        public required string AssetId { get; init; }
        public required long Seed { get; init; }

        /// <summary>Asked for as a further picture to choose from, not as the picture of the game.</summary>
        public bool Candidate { get; init; }

        /// <summary>Asked for by a button on one picture: it goes before everything that only waits.</summary>
        public bool First { get; set; }

        /// <summary>The number ComfyUI gave the job. Null while it waits in the program's own line.</summary>
        public string? PromptId { get; set; }
        public DateTime HandedAt { get; set; }
        public DateTime? RunningSince { get; set; }
        public int Misses { get; set; }
        public int Tries { get; set; }
        public bool Slow { get; set; }

        /// <summary>Painting was stopped, or the program was closed, after the job was handed over: if ComfyUI still finishes it the picture is kept, and if it does not, nothing is said.</summary>
        public bool Quiet { get; set; }

        /// <summary>What it was handed over with, for the records.</summary>
        public JsonObject Record { get; set; } = new();

        public bool Handed => PromptId != null;
        public bool Painting => Handed && RunningSince != null;
    }

    /// <summary>What is known about ComfyUI at the moment.</summary>
    private sealed record ComfyNow(string State, string Address, string Version, string Device, IReadOnlyList<string> Tried, IReadOnlyList<string> Problems,
        PaintModel? Model = null, Readiness? Ready = null, string StyleKey = "")
    {
        public const string Looking = "looking", Away = "away", NotReady = "notready", IsReady = "ready";
        public bool There => State is NotReady or IsReady;
    }

    private readonly List<Job> line = [];
    private readonly Dictionary<string, string> errors = new(StringComparer.Ordinal);
    private readonly List<(string Id, string Why)> failures = [];
    private readonly List<string> toWithdraw = [];
    private readonly List<double> durations = [];
    private readonly SemaphoreSlim wake = new(0, 1);
    private readonly string clientId = Guid.NewGuid().ToString("N");
    private ComfyNow comfyNow = new(ComfyNow.Looking, "", "", "", [], []);
    private DateTime comfySeen = DateTime.MinValue, comfyPrepared = DateTime.MinValue, lastArrival = DateTime.MinValue;
    private bool lookAgain, busyWithOthers;
    private string? notice;
    private int failuresInRow, round;
    private CancellationTokenSource? ending;
    private Task? rounds;

    private TimeSpan Pace => TimeSpan.FromMilliseconds(Math.Max(20, tuning.PaceMs));
    private TimeSpan StallAfter => TimeSpan.FromSeconds(tuning.StallSeconds ?? own.StallMinutes * 60);

    /// <summary>Begins the rounds. They go on until the program ends.</summary>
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
        while (!end.IsCancellationRequested)
        {
            try { await Round(); }
            catch (Exception e) when (e is not OperationCanceledException)
            {
                // A fault in one round must not end the painting: it is noted, and the next round begins.
                own.Log("A round failed: " + e);
            }
            bool busy;
            lock (gate) busy = line.Count > 0 || toWithdraw.Count > 0;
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
        bool again;
        lock (gate) { again = lookAgain; lookAgain = false; }
        bool stale = c.State == ComfyNow.NotReady && now - comfyPrepared > TimeSpan.FromSeconds(20);
        string styleKey;
        lock (gate) styleKey = StyleKey(data.Style);
        if (again || stale || !c.There || c.StyleKey != styleKey || now - comfySeen > TimeSpan.FromSeconds(5))
            c = await LookForComfy(prepare: again || stale || !c.There || c.StyleKey != styleKey);
        if (!c.There) return;

        // 2. Painting was stopped: the program's own jobs leave ComfyUI's queue.
        List<string> withdraw;
        lock (gate) { withdraw = [.. toWithdraw]; toWithdraw.Clear(); }
        if (withdraw.Count > 0 && !await comfy.Withdraw(c.Address, withdraw)) own.Log("ComfyUI did not take the waiting jobs out of its queue when asked.");

        // 3. Has a job finished?
        List<Job> handed;
        lock (gate) handed = line.Where(j => j.Handed).ToList();
        foreach (Job job in handed)
        {
            Comfy.Outcome outcome = await comfy.Collect(c.Address, job.PromptId!);
            if (outcome.NoAnswer) { ComfyWentAway(); return; }
            if (outcome.Picture != null) Arrived(job, outcome.Picture);
            else if (outcome.Failure != null) lock (gate) Fail(job, outcome.Failure);
        }

        // 4. Where do the others stand in ComfyUI's queue?
        lock (gate) handed = line.Where(j => j.Handed).ToList();
        if (handed.Count > 0 && (round % 2 == 0 || handed.Any(j => j.Quiet)) && await comfy.QueueIds(c.Address) is { } queue)
        {
            lock (gate) Watch(queue);
        }
        else if (handed.Count == 0) busyWithOthers = false;

        // 5. Hand over the next jobs.
        while (await HandOver(c)) { }
    }

    private void Watch(Comfy.QueueNow queue)
    {
        DateTime now = DateTime.UtcNow;
        bool mineRuns = false;
        foreach (Job job in line.Where(j => j.Handed).ToList())
        {
            if (queue.Running.Contains(job.PromptId!))
            {
                mineRuns = true;
                job.Misses = 0;
                if (job.RunningSince == null) { job.RunningSince = now; changes++; }
                if (!job.Slow && now - job.RunningSince > StallAfter)
                {
                    job.Slow = true;
                    string minutes = StallAfter.TotalMinutes >= 1 ? $"{StallAfter.TotalMinutes:0} minutes" : $"{StallAfter.TotalSeconds:0} seconds";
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
                bool final = library.Arrive(asset, cls, data.Style?.Trim, job.Seed, job.Candidate, png, job.Record);
                errors.Remove(asset.Id);
                failuresInRow = 0;
                DateTime from = job.HandedAt > lastArrival ? job.HandedAt : lastArrival;
                lastArrival = now;
                durations.Add((now - from).TotalSeconds);
                if (durations.Count > 10) durations.RemoveAt(0);
                own.AverageSeconds = durations.Average();
                own.SaveSettings();
                own.Log($"{asset.Id} (seed {job.Seed}) arrived and is {(final ? "the picture of the game" : "kept as a candidate")}.");
            }
            catch (Exception e)
            {
                // Whatever goes wrong with one picture (a file that cannot be written, a picture that does not read) is told on that picture.
                Fail(job, "The picture came from ComfyUI and could not be taken in: " + e.Message);
            }
        }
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
        lock (gate)
        {
            if (c.State != ComfyNow.IsReady || c.Model == null || c.Ready == null || data.Style is not { } style) return false;
            if (line.Count(j => j.Handed) >= AtOnce) return false;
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
            if (!job.Candidate && library.Of(asset.Id).Final != null)
            {
                line.Remove(job);   // the picture came some other way in the meantime
                changes++;
                return true;
            }
            string text = PromptText.Build(style, cls, prompt!);
            graph = Workflow.Build(c.Model, c.Ready, style.Lora, text, job.Seed, cls.PaintW, cls.PaintH, Layout.ComfyPrefix(asset.Id, job.Seed));
            var files = new JsonObject();
            foreach ((string slot, string file) in c.Ready.Chosen) files[slot] = file;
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
                ["loraStrength"] = style.Lora.Strength.DeepClone(),
                ["settings"] = c.Model.Settings.DeepClone(),
                ["paint"] = J.PairOf(cls.PaintW, cls.PaintH),
            };
        }

        (string? id, string? refusal, bool noAnswer) = await comfy.Queue(c.Address, graph, clientId);
        lock (gate)
        {
            if (noAnswer) { ComfyWentAway(); return false; }
            bool still = line.Contains(job);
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

    private void ComfyWentAway()
    {
        lock (gate)
        {
            if (comfyNow.There) own.Log($"ComfyUI stopped answering at {comfyNow.Address}.");
            comfyNow = comfyNow with { State = ComfyNow.Away, Tried = [comfyNow.Address], Problems = [] };
            changes++;
        }
    }

    /// <summary>
    /// Finds ComfyUI: at the address it was last found, the address the designer named, then the two usual ones. When
    /// it is asked for, it also checks that ComfyUI has every box and file the workflow needs.
    /// </summary>
    private async Task<ComfyNow> LookForComfy(bool prepare)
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
        if (tuning.Comfy != null) Add(tuning.Comfy);
        else
        {
            if (before.There && (named.Length == 0 || named == before.Address)) Add(before.Address);
            Add(named);
            Add("http://127.0.0.1:8188");
            Add("http://127.0.0.1:8000");
        }

        string? found = null;
        JsonNode? stats = null;
        foreach (string address in addresses)
        {
            stats = await comfy.Stats(address);
            if (stats != null) { found = address; break; }
        }
        DateTime now = DateTime.UtcNow;
        ComfyNow next;
        if (found == null) next = new ComfyNow(ComfyNow.Away, "", "", "", addresses, []);
        else
        {
            comfySeen = now;
            string device = "";
            if (stats.At("devices") is JsonArray { Count: > 0 } devices)
            {
                device = devices[0].Str("name") ?? "";
                if (J.AsNumber(devices[0].At("vram_total")) is double memory && memory > 0) device += string.Create(CultureInfo.InvariantCulture, $", {memory / (1024.0 * 1024 * 1024):0.#} GB of video memory");
            }
            string version = stats.At("system").Str("comfyui_version") ?? "";
            if (!prepare && before.There && before.Address == found) next = before with { Version = version, Device = device };
            else
            {
                Style? style;
                lock (gate) style = data.Style;
                string key = StyleKey(style);
                PaintModel? model = style == null ? null : PaintModel.Load(style.Model);
                comfyPrepared = now;
                if (style == null) next = new ComfyNow(ComfyNow.NotReady, found, version, device, [], ["The style of the pictures (art/studio/data/style.json) could not be read, so nothing can be painted."], StyleKey: key);
                else if (model == null) next = new ComfyNow(ComfyNow.NotReady, found, version, device, [], [$"style.json names the model '{style.Model}', and this program carries no workflow for it. The program has to be built anew with one."], StyleKey: key);
                else if (await Workflow.Prepare(comfy, found, model, style.Lora) is not { } ready) next = new ComfyNow(ComfyNow.Away, "", "", "", [found], []);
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

    private JsonObject ComfyJson()
    {
        ComfyNow c = comfyNow;
        var tried = new JsonArray();
        foreach (string address in c.Tried) tried.Put(address);
        var problems = new JsonArray();
        foreach (string problem in c.Problems) problems.Put(problem);
        return new JsonObject
        {
            ["state"] = c.State, ["address"] = c.Address, ["version"] = c.Version, ["device"] = c.Device,
            ["tried"] = tried, ["problems"] = problems, ["named"] = own.ComfyAddress,
            ["model"] = c.Model?.Label, ["lora"] = data.Style?.Lora.Name,
        };
    }

    private JsonObject LineJson()
    {
        var handed = new JsonArray();
        foreach (Job job in line.Where(j => j.Handed))
            handed.Put(new JsonObject
            {
                ["id"] = job.AssetId, ["name"] = data.Find(job.AssetId)?.Name ?? job.AssetId,
                ["running"] = job.RunningSince != null, ["quiet"] = job.Quiet, ["slow"] = job.Slow, ["candidate"] = job.Candidate,
            });
        var failed = new JsonArray();
        foreach ((string id, string why) in failures)
            failed.Put(new JsonObject { ["id"] = id, ["name"] = data.Find(id)?.Name ?? id, ["why"] = why });
        int waiting = line.Count(j => !j.Handed), active = line.Count(j => !j.Quiet);
        double average = durations.Count > 0 ? durations.Average() : own.AverageSeconds;
        return new JsonObject
        {
            ["handed"] = handed,
            ["waiting"] = waiting,
            ["average"] = average > 0 ? JsonValue.Create(Math.Round(average, 1)) : null,
            ["left"] = average > 0 && active > 0 ? JsonValue.Create(Math.Round(active * average)) : null,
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
            handed.Put(new JsonObject { ["asset"] = job.AssetId, ["seed"] = job.Seed, ["candidate"] = job.Candidate, ["promptId"] = job.PromptId, ["record"] = job.Record.DeepClone() });
        OwnFolder.Try(() => J.WriteFile(own.LineFile, J.Text(new JsonObject { ["handed"] = handed }, indented: true) + "\n"));
    }

    private void TakeBackHandedJobs()
    {
        if (J.ReadFile(own.LineFile).At("handed") is not JsonArray handed) return;
        foreach (JsonNode? row in handed)
        {
            if (row.Str("asset") is not { } id || !data.Knows(id) || J.AsWhole(row.At("seed")) is not { } seed || row.Str("promptId") is not { Length: > 0 } promptId) continue;
            line.Add(new Job
            {
                AssetId = id, Seed = seed, Candidate = row.Flag("candidate"), PromptId = promptId, HandedAt = DateTime.UtcNow, Quiet = true,
                Record = row.At("record")?.DeepClone() as JsonObject ?? new JsonObject { ["seed"] = seed },
            });
        }
    }
}
