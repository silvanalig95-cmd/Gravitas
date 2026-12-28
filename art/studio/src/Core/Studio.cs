using System.Globalization;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>What the program answers to a button: whether it was done, and a sentence for the designer.</summary>
public sealed record Said(bool Ok, string Message);

/// <summary>How a run of the program is tuned. The tests shorten the times; the designer never sees these.</summary>
public sealed record Tuning(string? Comfy = null, int PaceMs = 1000, double? StallSeconds = null);

/// <summary>
/// The Studio: the pictures the game needs, what there is of them, and the waiting line of pictures to paint. The page
/// asks it what to show and tells it which button was pressed; Studio.Painting.cs hands the jobs to ComfyUI.
/// One lock guards everything; nothing waits for ComfyUI while it is held.
/// </summary>
public sealed partial class Studio : IAsyncDisposable
{
    private readonly Lock gate = new();
    private readonly Layout layout;
    private readonly StudioData data;
    private readonly Library library;
    private readonly OwnFolder own;
    private readonly Tuning tuning;
    private readonly Comfy comfy;
    private readonly string build;
    private readonly Dictionary<string, long> looked = new(StringComparer.Ordinal);
    private int changes = 1;

    public Studio(string repo, OwnFolder own, Tuning tuning, string build, HttpClient? http = null)
    {
        layout = new Layout(repo);
        this.own = own;
        this.tuning = tuning;
        this.build = build;
        comfy = new Comfy(http ?? new HttpClient { Timeout = Timeout.InfiniteTimeSpan });
        data = new StudioData(layout);
        data.Refresh();
        library = new Library(layout, data.Knows);
        library.Look(now: true);
        if (J.ReadFile(own.SeenFile) is JsonObject seen)
            foreach ((string id, JsonNode? t) in seen) if (J.AsWhole(t) is { } n) looked[id] = n;
        TakeBackHandedJobs();
    }

    public Layout Layout => layout;

    /// <summary>Reads the data files and the folders again where they changed.</summary>
    private void Refresh(bool now = false)
    {
        if (data.Refresh()) changes++;
        int before = library.Version;
        library.Look(now);
        if (library.Version != before) changes++;
    }

    private string? ProblemOf(Asset asset) => PromptText.Problem(data.ClassOf(asset), data.Prompt(asset.Id));

    // ------------------------------------------------------------------ what the page shows

    /// <summary>The list of pictures and their groups: what changes only when the data files change.</summary>
    public string AssetsJson()
    {
        lock (gate)
        {
            Refresh();
            var groups = new JsonArray();
            foreach (Group g in data.Groups)
            {
                var ids = new JsonArray();
                foreach (Asset a in g.Assets) ids.Put(a.Id);
                groups.Put(new JsonObject { ["id"] = g.Id, ["label"] = g.Label, ["class"] = g.Class, ["ids"] = ids });
            }
            var assets = new JsonObject();
            foreach (Asset a in data.Assets) assets[a.Id] = new JsonObject { ["name"] = a.Name, ["class"] = a.Class, ["group"] = a.Group };
            var classes = new JsonObject();
            if (data.Style != null)
                foreach (PictureClass c in data.Style.Classes.Values)
                    classes[c.Id] = new JsonObject { ["label"] = c.Label, ["paint"] = J.PairOf(c.PaintW, c.PaintH), ["keep"] = J.PairOf(c.KeepW, c.KeepH) };
            return J.Text(new JsonObject { ["version"] = data.Version, ["build"] = build, ["repo"] = layout.Repo, ["groups"] = groups, ["assets"] = assets, ["classes"] = classes });
        }
    }

    /// <summary>Everything that moves: ComfyUI, the waiting line, and where each picture stands.</summary>
    public string StateJson()
    {
        lock (gate)
        {
            Refresh();
            IReadOnlyDictionary<string, Library.Files> files = library.Look();
            var assets = new JsonObject();
            foreach (Asset a in data.Assets)
            {
                Library.Files? f = files.GetValueOrDefault(a.Id);
                List<Job> jobs = line.Where(j => j.AssetId == a.Id).ToList();
                var row = new JsonObject();
                if (f?.Final is { } final)
                {
                    row["s"] = "finished";
                    row["t"] = final.T;
                    if (looked.GetValueOrDefault(a.Id, -1) != final.T) row["n"] = 1;
                    if (jobs.Count > 0) row["b"] = jobs.Count;
                    if (jobs.Any(j => j.Painting)) row["p"] = 1;
                    if (library.RecordOf(a.Id) is { } record)
                    {
                        (int w, int h) = J.Pair(record.At("original")) ?? (0, 0);
                        Cut cut = Cut.FromJson(record.At("cut"));
                        if (Frames.Words(cut, w, h) is { Length: > 0 } words) row["cut"] = words;
                        if (Frames.Much(cut, w, h)) row["look"] = 1;
                        if (record.Flag("whole")) row["whole"] = 1;
                    }
                }
                else if (jobs.Any(j => j.Painting)) row["s"] = "painting";
                else if (jobs.Count > 0) row["s"] = "waiting";
                else if (ProblemOf(a) != null) row["s"] = "noprompt";
                else row["s"] = "missing";
                if (f is { Candidates.Count: > 0 }) row["c"] = f.Candidates.Count;
                if (errors.TryGetValue(a.Id, out string? why)) row["e"] = why;
                if (jobs.Any(j => j.Slow)) row["slow"] = 1;
                assets[a.Id] = row;
            }

            var problems = new JsonArray();
            foreach (string p in data.Problems) problems.Put(p);
            return J.Text(new JsonObject
            {
                ["v"] = changes,
                ["data"] = data.Version,
                ["problems"] = problems,
                ["comfy"] = ComfyJson(),
                ["line"] = LineJson(),
                ["assets"] = assets,
            });
        }
    }

    /// <summary>One picture in full: its texts, its prompt as it is sent, what there is of it, and what the game says about the thing.</summary>
    public string? AssetJson(string id)
    {
        lock (gate)
        {
            Refresh();
            if (data.Find(id) is not { } asset) return null;
            PictureClass? cls = data.ClassOf(asset);
            PromptEntry? prompt = data.Prompt(id);
            Library.Files files = library.Of(id);
            var o = new JsonObject
            {
                ["id"] = id,
                ["name"] = asset.Name,
                ["class"] = asset.Class,
                ["classLabel"] = cls?.Label ?? asset.Class,
                ["group"] = asset.Group,
                ["facts"] = asset.Facts?.DeepClone(),
                ["needsSetting"] = cls?.NeedsSetting ?? true,
                ["prompt"] = new JsonObject { ["subject"] = prompt?.Subject ?? "", ["setting"] = prompt?.Setting ?? "", ["mood"] = prompt?.Mood ?? "", ["from"] = prompt?.From },
                ["written"] = data.FilePrompt(id) is { } written && prompt?.From == StudioData.Edited
                    ? new JsonObject { ["subject"] = written.Subject ?? "", ["setting"] = written.Setting ?? "", ["mood"] = written.Mood ?? "", ["from"] = written.From }
                    : null,
                ["problem"] = PromptText.Problem(cls, prompt),
                ["full"] = cls != null && prompt != null && data.Style != null ? PromptText.Build(data.Style, cls, prompt) : null,
                ["error"] = errors.GetValueOrDefault(id),
                ["removed"] = files.Removed.Count,
            };
            if (cls != null)
            {
                o["paint"] = J.PairOf(cls.PaintW, cls.PaintH);
                o["keep"] = J.PairOf(cls.KeepW, cls.KeepH);
            }
            if (files.Final is { } final)
            {
                JsonObject? record = library.RecordOf(id);
                (int w, int h) = J.Pair(record.At("original")) ?? (0, 0);
                Cut cut = Cut.FromJson(record.At("cut"));
                o["final"] = new JsonObject
                {
                    ["t"] = final.T, ["w"] = final.W, ["h"] = final.H,
                    ["seed"] = record.At("seed")?.DeepClone(),
                    ["painted"] = record.Str("painted"),
                    ["hasOriginal"] = files.Original,
                    ["original"] = record.At("original")?.DeepClone(),
                    ["kept"] = record.At("kept")?.DeepClone(),
                    ["cut"] = Frames.Words(cut, w, h),
                    ["look"] = Frames.Much(cut, w, h),
                    ["whole"] = record.Flag("whole"),
                    ["promptChanged"] = o["full"] != null && record.Str("prompt") is { } then && then != J.AsText(o["full"]),
                };
            }
            var candidates = new JsonArray();
            foreach (long seed in files.Candidates)
                candidates.Put(new JsonObject { ["seed"] = seed, ["painted"] = library.LocalRecordOf(id, seed).Str("painted") });
            o["candidates"] = candidates;
            var jobs = new JsonArray();
            foreach (Job j in line.Where(j => j.AssetId == id))
                jobs.Put(new JsonObject { ["seed"] = j.Seed, ["candidate"] = j.Candidate, ["state"] = j.Painting ? "painting" : "waiting" });
            o["jobs"] = jobs;
            return J.Text(o);
        }
    }

    /// <summary>The prompt as it would be sent with the texts given, for the page to show while the designer writes.</summary>
    public string PreviewJson(string id, string subject, string setting, string mood)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls || data.Style is not { } style) return "{}";
            var entry = new PromptEntry(subject.Trim(), cls.NeedsSetting ? setting.Trim() : null, mood.Trim(), StudioData.Edited);
            return J.Text(new JsonObject { ["full"] = PromptText.Build(style, cls, entry), ["problem"] = PromptText.Problem(cls, entry) });
        }
    }

    /// <summary>The path of a picture file for the page, or null when the id is not one of the list. Kind: final, original, candidate.</summary>
    public string? PictureFile(string kind, string id, long seed = 0)
    {
        lock (gate)
        {
            if (!data.Knows(id)) return null;
            return kind switch
            {
                "final" => layout.FinalFile(id),
                "original" => layout.OriginalFile(id),
                "candidate" => layout.CandidateFile(id, seed),
                _ => null,
            };
        }
    }

    // ------------------------------------------------------------------ the buttons

    /// <summary>"Paint everything that is missing", for all pictures or for one group.</summary>
    public Said PaintMissing(string? group)
    {
        lock (gate)
        {
            Refresh(now: true);
            int added = 0, noPrompt = 0;
            foreach (Asset asset in data.Assets.Where(a => group == null || a.Group == group))
            {
                // A job that was withdrawn from ComfyUI and is only waited for does not count as on its way.
                if (library.Of(asset.Id).Final != null || line.Any(j => j.AssetId == asset.Id && !j.Candidate && !(j.Quiet && j.RunningSince == null))) continue;
                if (ProblemOf(asset) != null) { noPrompt++; continue; }
                line.Add(new Job { AssetId = asset.Id, Seed = NextSeed(asset.Id) });
                errors.Remove(asset.Id);
                added++;
            }
            BeginAnew();
            string without = noPrompt == 0 ? "" : noPrompt == 1 ? " 1 missing picture has no prompt yet and was left out." : $" {noPrompt} missing pictures have no prompt yet and were left out.";
            return new Said(true, (added == 0 ? "Nothing was added to the waiting line." : added == 1 ? "1 picture was added to the waiting line." : $"{added} pictures were added to the waiting line.") + without);
        }
    }

    /// <summary>"Paint": one missing picture, before everything that waits.</summary>
    public Said Paint(string id)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (data.Find(id) is not { } asset) return Unknown;
            if (ProblemOf(asset) is { } problem) return new Said(false, problem);
            if (line.Any(j => j.AssetId == id && !j.Candidate)) return new Said(true, "This picture is in the waiting line already.");
            AddFirst(new Job { AssetId = id, Seed = NextSeed(id) });
            BeginAnew();
            return new Said(true, "The picture was put at the head of the waiting line.");
        }
    }

    /// <summary>
    /// "Delete and paint again": the picture goes to the removed folder, and a new one with a seed the asset has not
    /// used is put at the head of the waiting line. When it arrives it takes the same place.
    /// </summary>
    public Said Repaint(string id)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (data.Find(id) is not { } asset) return Unknown;
            if (ProblemOf(asset) is { } problem) return new Said(false, problem + " Nothing was deleted.");
            library.Delete(asset);
            line.RemoveAll(j => j.AssetId == id && !j.Candidate && j.PromptId == null);
            if (!line.Any(j => j.AssetId == id && !j.Candidate)) AddFirst(new Job { AssetId = id, Seed = NextSeed(id) });
            BeginAnew();
            return new Said(true, "The picture was moved to the removed folder. A new one is at the head of the waiting line.");
        }
    }

    /// <summary>"Paint two more to choose from": candidates that are kept beside the picture.</summary>
    public Said More(string id, int count)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (data.Find(id) is not { } asset) return Unknown;
            if (ProblemOf(asset) is { } problem) return new Said(false, problem);
            for (int i = 0; i < Math.Clamp(count, 1, 6); i++) AddFirst(new Job { AssetId = id, Seed = NextSeed(id), Candidate = true });
            BeginAnew();
            return new Said(true, "They are at the head of the waiting line and will appear beside the picture.");
        }
    }

    /// <summary>"Use this one": a candidate becomes the picture of the game.</summary>
    public Said Use(string id, long seed)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls) return Unknown;
            if (!library.Look(now: true).GetValueOrDefault(id, new Library.Files()).Candidates.Contains(seed)) return new Said(false, "That picture is no longer there to choose.");
            return Files(() => library.Use(asset, cls, data.Style?.Trim, seed), "This is now the picture the game uses. The one before is kept beside it.");
        }
    }

    public Said RemoveCandidate(string id, long seed)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset) return Unknown;
            return Files(() => library.RemoveCandidate(asset, seed), "The picture was moved to the removed folder.");
        }
    }

    /// <summary>"Delete": back to missing, so the game shows its placeholder again.</summary>
    public Said Delete(string id)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset) return Unknown;
            return Files(() => library.Delete(asset), "The picture was moved to the removed folder. The game shows its placeholder again.");
        }
    }

    /// <summary>"Keep the whole picture" and its reverse: the picture of the game is made again from its original.</summary>
    public Said KeepWhole(string id, bool whole)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls) return Unknown;
            bool done = false;
            Said said = Files(() => done = library.Rebuild(asset, cls, data.Style?.Trim, whole),
                whole ? "The picture of the game was made again from the whole original." : "The picture of the game was made again, with the frame cut off where one was found.");
            return !said.Ok || done ? said : new Said(false, "The original of this picture is not on this computer, so the picture cannot be made again. Paint it again instead.");
        }
    }

    /// <summary>"Save" and "Save and paint again": the designer's change to a prompt.</summary>
    public Said SavePrompt(string id, string subject, string setting, string mood, bool paintAgain)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset) return Unknown;
            Said saved = Files(() => data.SaveEdit(asset, subject, setting, mood), "The prompt was saved.");
            if (!saved.Ok) return saved;
            data.Refresh();
            if (!paintAgain) return saved;
            Said painted = library.Look(now: true).GetValueOrDefault(id)?.Final != null ? Repaint(id) : Paint(id);
            return new Said(painted.Ok, "The prompt was saved. " + painted.Message);
        }
    }

    /// <summary>Notes that the designer has looked at pictures: one, a group, or all.</summary>
    public Said Looked(IEnumerable<string>? ids, string? group)
    {
        lock (gate)
        {
            IReadOnlyDictionary<string, Library.Files> files = library.Look();
            IEnumerable<string> which = ids ?? data.Assets.Where(a => group == null || a.Group == group).Select(a => a.Id);
            bool any = false;
            foreach (string id in which)
            {
                if (files.GetValueOrDefault(id)?.Final is not { } final || looked.GetValueOrDefault(id, -1) == final.T) continue;
                looked[id] = final.T;
                any = true;
            }
            if (any)
            {
                var seen = new JsonObject();
                foreach ((string id, long t) in looked.OrderBy(p => p.Key, StringComparer.Ordinal)) seen[id] = t;
                OwnFolder.Try(() => J.WriteFile(own.SeenFile, J.Text(seen)));
                changes++;
            }
            return new Said(true, "");
        }
    }

    /// <summary>The address of ComfyUI, named by the designer. Empty: the usual addresses are tried again.</summary>
    public Said NameComfy(string address)
    {
        address = address.Trim().TrimEnd('/');
        if (address.Length > 0 && !(Uri.TryCreate(address, UriKind.Absolute, out Uri? uri) && uri.Scheme is "http" or "https"))
            return new Said(false, "An address looks like this: http://127.0.0.1:8188. It is what the browser shows when ComfyUI is open.");
        lock (gate)
        {
            own.ComfyAddress = address;
            own.SaveSettings();
            lookAgain = true;
            changes++;
        }
        Wake();
        return new Said(true, address.Length > 0 ? "The program looks for ComfyUI at that address now." : "The program looks for ComfyUI at its usual addresses now.");
    }

    public Said CheckAgain()
    {
        lock (gate) lookAgain = true;
        Wake();
        return new Said(true, "The program asks ComfyUI again.");
    }

    public Said ClearFailures()
    {
        lock (gate)
        {
            failures.Clear();
            notice = null;
            changes++;
        }
        return new Said(true, "");
    }

    private static readonly Said Unknown = new(false, "This picture is not in the list of pictures any more. Load the page again.");

    /// <summary>A change to the files. If Windows refuses it (a file is open elsewhere, the disk is full), the designer is told so in plain words.</summary>
    private Said Files(Action change, string done)
    {
        try
        {
            change();
            changes++;
            return new Said(true, done);
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException or SixLabors.ImageSharp.ImageFormatException)
        {
            own.Log("A change to the files failed: " + e.Message);
            changes++;
            return new Said(false, "That could not be done, because a file could not be read, written or moved: " + e.Message);
        }
    }

    /// <summary>The next seed of an asset: the first one that neither its files nor its records nor the waiting line have used.</summary>
    private long NextSeed(string id)
    {
        HashSet<long> used = library.SeedsUsed(id);
        used.UnionWith(line.Where(j => j.AssetId == id).Select(j => j.Seed));
        return Seeds.Next(id, used);
    }

    private static string Stamp(DateTime utc) => utc.ToString("yyyy-MM-dd'T'HH:mm:ss'Z'", CultureInfo.InvariantCulture);
}
