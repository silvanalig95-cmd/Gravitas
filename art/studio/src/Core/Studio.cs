using System.Globalization;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>What the program answers to a button: whether it was done, and a sentence for the designer.</summary>
/// <param name="Move">The number of the move of a picture that was made, by which the page can undo it. 0 when none was.</param>
public sealed record Said(bool Ok, string Message, int Move = 0);

/// <summary>How a run of the program is tuned. The tests shorten the times; the designer never sees these.</summary>
/// <param name="Comfy">The one address of ComfyUI, instead of the usual ones.</param>
/// <param name="PaceMs">The length of a round.</param>
/// <param name="StallSeconds">When a picture counts as taking far too long.</param>
/// <param name="AnswerSeconds">How long ComfyUI may take to answer a question while it paints for the program.</param>
/// <param name="AwaySeconds">While it paints for the program: with no answer at all for this long, ComfyUI counts as away.</param>
/// <param name="LateMs">An answer that takes longer than this counts as late.</param>
/// <param name="StatusSeconds">With no answer for this long, ComfyUI is asked about itself.</param>
/// <param name="SendSeconds">How long ComfyUI may take to answer when a job is sent to it.</param>
public sealed record Tuning(string? Comfy = null, int PaceMs = 1000, double? StallSeconds = null,
    double AnswerSeconds = 20, double AwaySeconds = 60, int LateMs = 3000, double StatusSeconds = 5, double SendSeconds = 60);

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
    private readonly HashSet<(string Id, long T)> lookedAt = [];
    private int changes = 1;

    public Studio(string repo, OwnFolder own, Tuning tuning, string build, HttpClient? http = null)
    {
        layout = new Layout(repo);
        this.own = own;
        this.tuning = tuning;
        this.build = build;
        comfy = new Comfy(http ?? new HttpClient { Timeout = Timeout.InfiniteTimeSpan }) { LateAfter = TimeSpan.FromMilliseconds(Math.Max(1, tuning.LateMs)) };
        data = new StudioData(layout);
        data.Refresh();
        library = new Library(layout, data.Knows);
        library.Look(now: true);
        if (J.ReadFile(own.SeenFile) is JsonObject seen)
            foreach ((string key, JsonNode? t) in seen) if (J.AsWhole(t) is { } n) looked[key] = n;
        NoteLooked();
        TakeBackHandedJobs();
    }

    /// <summary>
    /// Which pictures the designer has looked at. The note (seen.json) names each picture as its file is named, with
    /// the number of its content; a picture counts as looked at by that number, so two pictures that change places
    /// ("Make this the main picture") are not new again.
    /// </summary>
    private void NoteLooked()
    {
        lookedAt.Clear();
        foreach ((string key, long t) in looked) if (Layout.ReadKey(key) is { } k) lookedAt.Add((k.Id, t));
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
                    classes[c.Id] = new JsonObject { ["label"] = c.Label, ["paint"] = J.PairOf(c.PaintW, c.PaintH), ["keep"] = J.PairOf(c.KeepW, c.KeepH), ["variants"] = c.Variants };
            return J.Text(new JsonObject { ["version"] = data.Version, ["build"] = build, ["repo"] = layout.Repo, ["groups"] = groups, ["assets"] = assets, ["classes"] = classes });
        }
    }

    /// <summary>
    /// Everything that moves: ComfyUI, the waiting line, and where each asset stands. A row counts the asset, not its
    /// pictures: it is finished when it has at least one picture.
    /// <code>
    /// s      finished, painting, waiting, missing, noprompt
    /// t      the number of the main picture's content (it changes when the picture does)
    /// k      how many pictures the asset has in the game, when more than one
    /// n      a picture of it has not been looked at yet
    /// b, p   jobs of it in the line; one of them is being painted
    /// r      "Paint one more picture of each" reaches it: it has a picture, may have more, and has a prompt
    /// c      pictures to choose from
    /// x      how many of its pictures should be painted again: the prompt has changed since, or the class has another shape now
    /// xs     how many of those are marked for the shape alone: their prompt is as it was when they were painted
    /// pc     how many of its pictures were painted from a prompt that has changed since
    /// sh     one of its pictures was painted in the old shape of its class
    /// m      how many of its pictures can be made again from their originals: without loss, at the size the class keeps now
    /// mo     how many would need that and cannot get it here, because their originals are not on this computer
    /// g      its main picture was painted for another thing and given to this one: the name of that thing
    /// o      a picture of it was painted at another style strength than the one that holds now
    /// cut, look, whole, e, slow   notes for its tile
    /// </code>
    /// </summary>
    public string StateJson()
    {
        lock (gate)
        {
            Refresh();
            IReadOnlyDictionary<string, Library.Files> files = library.Look();
            // While ComfyUI counts as away, nothing is said to be painted: not at the top of the page and not on a tile.
            bool live = comfyNow.There;
            var assets = new JsonObject();
            long diskNow = 0, remakeNow = 0, remakeThen = 0;
            int diskPictures = 0, remakeRepaint = 0;
            foreach (Asset a in data.Assets)
            {
                Library.Files? f = files.GetValueOrDefault(a.Id);
                List<Job> jobs = line.Where(j => j.AssetId == a.Id).ToList();
                bool painting = live && jobs.Any(j => j.Painting);
                var row = new JsonObject();
                if (f?.Final is { } final)
                {
                    row["s"] = "finished";
                    row["t"] = final.T;
                    if (f.Pictures.Count > 1) row["k"] = f.Pictures.Count;
                    if (PaintedForName(library.RecordOf(a.Id, f.Main), a.Id) is { } paintedFor) row["g"] = paintedFor;
                    if (f.Pictures.Values.Any(p => !lookedAt.Contains((a.Id, p.T)))) row["n"] = 1;
                    if (jobs.Count > 0) row["b"] = jobs.Count;
                    if (painting) row["p"] = 1;
                    if (library.RecordOf(a.Id, f.Main) is { } record)
                    {
                        (int w, int h) = J.Pair(record.At("original")) ?? (0, 0);
                        Cut cut = Cut.FromJson(record.At("cut"));
                        bool hand = record.Flag("hand");
                        if ((hand ? Frames.ByHand : Frames.Words(cut, w, h)) is { Length: > 0 } words) row["cut"] = words;
                        if (!hand && Frames.Much(cut, w, h)) row["look"] = 1;
                        if (record.Flag("whole")) row["whole"] = 1;
                        if (record.Flag("fine")) row["fine"] = 1;
                    }
                    if (RoomFor(a, f) > 0) row["r"] = 1;
                    List<(int Number, Standing Is)> stand = StandingOf(a, f);
                    if (ProblemOf(a) == null && stand.Count(p => p.Is.Repaint) is > 0 and int again) row["x"] = again;
                    if (ProblemOf(a) == null && stand.Count(p => p.Is.ShapeOnly) is > 0 and int shaped) row["xs"] = shaped;
                    if (stand.Count(p => p.Is.PromptChanged) is > 0 and int older) row["pc"] = older;
                    if (stand.Any(p => p.Is.OldShape)) row["sh"] = 1;
                    if (stand.Count(p => p.Is.CanRemake) is > 0 and int sharper) row["m"] = sharper;
                    foreach ((int n, Standing its) in stand.Where(p => p.Is.CanRemake))
                    {
                        remakeNow += f.Pictures[n].Bytes;
                        remakeThen += its.BytesThen;
                        if (its.Repaint && ProblemOf(a) == null) remakeRepaint++;
                    }
                    if (stand.Count(p => p.Is.Stale && !p.Is.HasOriginal) is > 0 and int not) row["mo"] = not;
                    // o: a picture of it was painted at another style strength than the one set now; ov: at which (the first such picture)
                    if (f.Pictures.Keys.Select(n => library.RecordOf(a.Id, n)).FirstOrDefault(OtherStrength) is { } other)
                    {
                        row["o"] = 1;
                        row["ov"] = other.At("loraStrength")?.DeepClone();
                    }
                }
                else if (painting) row["s"] = "painting";
                else if (jobs.Count > 0) row["s"] = "waiting";
                else if (ProblemOf(a) != null) row["s"] = "noprompt";
                else row["s"] = "missing";
                if (f != null)
                    foreach ((int n, Library.FinalInfo info) in f.Pictures)
                    {
                        diskPictures++;
                        diskNow += info.Bytes;
                    }
                if (f is { Candidates.Count: > 0 }) row["c"] = f.Candidates.Count;
                if (jobs.Count(j => j.Candidate) is > 0 and int beside) row["cj"] = beside;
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
                ["strength"] = StrengthJson(),
                // What the finished pictures take on the disk, and what making again would change:
                // pictures, bytes        every picture of the game there is, and the size of their files together
                // remakeNow, remakeThen  the files that can be made again, as they are and (estimated) as they will be
                // remakeRepaint          how many of those are also marked to be painted again (older prompt, old shape)
                // making                 pictures still to be made again by a run that is under way
                // said                   what the last such run did
                ["disk"] = new JsonObject
                {
                    ["pictures"] = diskPictures, ["bytes"] = diskNow, ["remakeNow"] = remakeNow, ["remakeThen"] = remakeThen, ["remakeRepaint"] = remakeRepaint,
                    ["making"] = makingLeft, ["said"] = madeSaid,
                },
                ["spare"] = SpareStateJson(),
                ["assets"] = assets,
            });
        }
    }

    /// <summary>
    /// One asset in full: its texts, its prompt as it is sent, what there is of it, and what the game says about the
    /// thing. "pictures" lists its pictures in the game, the main one first; "final" is the main one again, as the
    /// page read it before an asset could have several.
    /// </summary>
    public string? AssetJson(string id)
    {
        lock (gate)
        {
            Refresh();
            if (data.Find(id) is not { } asset) return null;
            PictureClass? cls = data.ClassOf(asset);
            PromptEntry? prompt = data.Prompt(id);
            Library.Files files = library.Of(id);
            string? full = cls != null && prompt != null && data.Style != null ? PromptText.Build(data.Style, cls, prompt) : null;
            var o = new JsonObject
            {
                ["id"] = id,
                ["name"] = asset.Name,
                ["class"] = asset.Class,
                ["classLabel"] = cls?.Label ?? asset.Class,
                ["group"] = asset.Group,
                ["facts"] = asset.Facts?.DeepClone(),
                // The setting is shown where a kind of picture of the class takes one; it is sent where the chosen kind does.
                ["needsSetting"] = cls?.TakesSetting ?? true,
                ["prompt"] = new JsonObject { ["subject"] = prompt?.Subject ?? "", ["setting"] = prompt?.Setting ?? "", ["mood"] = prompt?.Mood ?? "", ["shot"] = prompt?.Shot ?? "", ["from"] = prompt?.From },
                ["written"] = data.FilePrompt(id) is { } written && prompt?.From == StudioData.Edited
                    ? new JsonObject { ["subject"] = written.Subject ?? "", ["setting"] = written.Setting ?? "", ["mood"] = written.Mood ?? "", ["shot"] = written.Shot ?? "", ["from"] = written.From }
                    : null,
                ["problem"] = PromptText.Problem(cls, prompt),
                ["shotNote"] = PromptText.ShotNote(cls, prompt),
                ["full"] = full,
                ["error"] = errors.GetValueOrDefault(id),
                ["removed"] = files.Removed.Count,
                // How many pictures a thing of this class may have in the game. 1: exactly one, as a card.
                ["variants"] = cls?.Variants ?? 1,
            };
            if (cls != null)
            {
                o["paint"] = J.PairOf(cls.PaintW, cls.PaintH);
                o["keep"] = J.PairOf(cls.KeepW, cls.KeepH);
                // The kinds of picture of the class, for the choice beside the three texts. "setting": its frame sentence takes one.
                if (cls.Shots.Count > 0)
                {
                    var shots = new JsonArray();
                    foreach (Shot shot in cls.Shots)
                        shots.Put(new JsonObject { ["id"] = shot.Id, ["label"] = shot.Label, ["setting"] = shot.Frame.Contains("{setting}", StringComparison.Ordinal) });
                    o["shots"] = shots;
                    o["usualSetting"] = cls.NeedsSetting;
                }
            }
            if (files.Final is { } final) o["final"] = PictureJson(id, files.Main, final, files, full);
            var pictures = new JsonArray();
            foreach ((int number, Library.FinalInfo info) in files.Pictures) pictures.Put(PictureJson(id, number, info, files, full));
            o["pictures"] = pictures;
            var candidates = new JsonArray();
            foreach (long seed in files.Candidates)
            {
                JsonObject? made = library.LocalRecordOf(id, seed);
                candidates.Put(new JsonObject
                {
                    ["seed"] = seed,
                    ["painted"] = made.Str("painted"),
                    ["strength"] = made.At("loraStrength")?.DeepClone(),
                    ["otherStrength"] = OtherStrength(made),
                    ["promptChanged"] = full != null && !Library.PaintedForAnother(made, id) && made.Str("prompt") is { } then && then != full,
                    ["paintedFor"] = PaintedForName(made, id),
                });
            }
            o["candidates"] = candidates;
            var jobs = new JsonArray();
            bool live = comfyNow.There;
            foreach (Job j in line.Where(j => j.AssetId == id))
                jobs.Put(new JsonObject { ["seed"] = j.Seed, ["candidate"] = j.Candidate, ["slot"] = j.Slot, ["state"] = live && j.Painting ? "painting" : "waiting" });
            o["jobs"] = jobs;
            // A thing without a picture is shown the spare pictures that could suit it.
            if (files.Final == null) AddSparesFor(asset, o);
            return J.Text(o);
        }
    }

    /// <summary>One picture of the game: its number, its file, and what its record says about how it was made.</summary>
    private JsonObject PictureJson(string id, int number, Library.FinalInfo info, Library.Files files, string? full)
    {
        JsonObject? record = library.RecordOf(id, number);
        Asset? asset = data.Find(id);
        Standing stands = asset != null && data.ClassOf(asset) is { } cls ? StandingOf(asset, cls, files, number, full) : default;
        (int w, int h) = J.Pair(record.At("original")) ?? (0, 0);
        Cut cut = Cut.FromJson(record.At("cut"));
        return new JsonObject
        {
            ["n"] = number,
            ["main"] = number == files.Main,
            ["file"] = Layout.FinalName(id, number, info.Jpeg),
            ["bytes"] = info.Bytes,
            ["t"] = info.T, ["w"] = info.W, ["h"] = info.H,
            ["seed"] = record.At("seed")?.DeepClone(),
            ["painted"] = record.Str("painted"),
            ["hasOriginal"] = files.Originals.Contains(number),
            ["original"] = record.At("original")?.DeepClone(),
            ["kept"] = record.At("kept")?.DeepClone(),
            ["cut"] = record.Flag("hand") ? Frames.ByHand : Frames.Words(cut, w, h),
            ["look"] = !record.Flag("hand") && Frames.Much(cut, w, h),
            ["whole"] = record.Flag("whole"),
            // The designer set its edges on the picture itself; and the shape such a part has to have.
            ["hand"] = record.Flag("hand"),
            ["shape"] = stands.W > 0 ? J.PairOf(stands.W, stands.H) : null,
            ["fine"] = record.Flag("fine"),
            // It was painted for another thing and given to this one: the name of that thing.
            ["paintedFor"] = PaintedForName(record, id),
            ["promptChanged"] = stands.PromptChanged,
            // Painted in a shape its class no longer has: it keeps its shape, and the game cuts it to fit.
            ["oldShape"] = stands.OldShape,
            // It can be made again from its original: without loss, at the size its class keeps now.
            ["canRemake"] = stands.CanRemake,
            // About how large its file will be then (estimated from the size of the original's file).
            ["bytesThen"] = stands.CanRemake ? stands.BytesThen : null,
            ["sizeThen"] = stands.CanRemake ? J.PairOf(stands.W, stands.H) : null,
            // It would need that, and its original is not on this computer.
            ["noOriginalToRemake"] = stands.Stale && !stands.HasOriginal,
            ["jpeg"] = info.Jpeg,
            ["shot"] = record.Str("shot"),
            ["strength"] = record.At("loraStrength")?.DeepClone(),
            ["otherStrength"] = OtherStrength(record),
        };
    }

    /// <summary>How one picture of the game stands against the rules as they are now.</summary>
    /// <param name="PromptChanged">The prompt as it would be sent now is not the prompt in the picture's record.</param>
    /// <param name="OldShape">It was painted in a shape its class no longer paints (a square card, when cards are wider now).</param>
    /// <param name="Stale">It is a JPEG of the first version, or has another size than its class keeps now.</param>
    /// <param name="HasOriginal">Its painted original is on this computer.</param>
    /// <param name="BytesThen">About the size of its file once it is made again; 0 when it cannot be.</param>
    /// <param name="W">The width it has once it is made again.</param>
    /// <param name="H">The height it has then.</param>
    private readonly record struct Standing(bool PromptChanged, bool OldShape, bool Stale, bool HasOriginal, long BytesThen, int W, int H)
    {
        /// <summary>It should be painted again: only a new painting has the new prompt or the new shape.</summary>
        public bool Repaint => PromptChanged || OldShape;
        /// <summary>Its prompt is as it was; only the shape of its class has changed. The game cuts it to fit, so it needs no new painting.</summary>
        public bool ShapeOnly => OldShape && !PromptChanged;

        /// <summary>It can be made again from its original, without painting.</summary>
        public bool CanRemake => Stale && HasOriginal;
    }

    /// <summary>
    /// <see cref="Standing"/> for one picture. "full" is the prompt as it would be sent now (the three texts and the
    /// kind of picture, set into the frame sentence), or null when it cannot be sent. A picture without a record is not
    /// said to have a changed prompt; its shape and size are then judged by the picture itself. Nor is a picture whose
    /// record says it was painted for another asset ("for"): its prompt is by design not the prompt of this one, and it
    /// was cut to the shape of this class when it was given to it, so it never counts as painted in an old shape.
    /// The size of the file to come is estimated from the file of the original: measured on real paintings, a PNG of
    /// the kept picture takes as many bytes for each pixel as the PNG of its original does (between 0.93 and 1.08 times).
    /// </summary>
    private Standing StandingOf(Asset asset, PictureClass cls, Library.Files files, int number, string? full)
    {
        if (!files.Pictures.TryGetValue(number, out Library.FinalInfo? info)) return default;
        JsonObject? record = library.RecordOf(asset.Id, number);
        // A picture the designer marked as good is not asked to be painted again, whatever its prompt or its shape.
        bool own = !Library.PaintedForAnother(record, asset.Id), fine = record.Flag("fine");
        bool promptChanged = own && !fine && full != null && record.Str("prompt") is { } then && then != full;
        bool hasOriginal = files.Originals.Contains(number);
        bool oldShape, rightSize;
        (int W, int H) painted, kept;
        if (J.Pair(record.At("original")) is { A: > 0, B: > 0 } original)
        {
            painted = (original.A, original.B);
            oldShape = own && !Pictures.SameShape(painted.W, painted.H, cls.PaintW, cls.PaintH);
            kept = own ? Pictures.KeepSize(cls, painted.W, painted.H) : (cls.KeepW, cls.KeepH);
            // A given picture whose original is elsewhere was moved as it was: at its own size, and that is right for it.
            rightSize = (info.W, info.H) == kept || !own && !hasOriginal;
        }
        else
        {
            bool other = !Pictures.SameShape(info.W, info.H, cls.KeepW, cls.KeepH);
            oldShape = own && other;
            painted = other ? (info.W, info.H) : (cls.PaintW, cls.PaintH);
            kept = own ? Pictures.KeepSize(cls, painted.W, painted.H) : (cls.KeepW, cls.KeepH);
            // Whether the size is right can only be said with the original at hand; without it the picture stays as it is.
            rightSize = !hasOriginal || (info.W, info.H) == kept;
        }
        bool stale = info.Jpeg || !rightSize;
        long bytesThen = stale && hasOriginal && files.OriginalBytes.TryGetValue(number, out long bytes)
            ? (long)(bytes * ((double)kept.W * kept.H / ((double)painted.W * painted.H))) : 0;
        return new Standing(promptChanged, oldShape && !fine, stale, hasOriginal, bytesThen, kept.W, kept.H);
    }

    /// <summary><see cref="Standing"/> for every picture of an asset, by its number.</summary>
    private List<(int Number, Standing Is)> StandingOf(Asset asset, Library.Files files)
    {
        var all = new List<(int, Standing)>();
        if (files.Pictures.Count == 0 || data.ClassOf(asset) is not { } cls) return all;
        string? full = data.Style is { } style && data.Prompt(asset.Id) is { } prompt && PromptText.Problem(cls, prompt) == null ? PromptText.Build(style, cls, prompt) : null;
        foreach (int number in files.Pictures.Keys) all.Add((number, StandingOf(asset, cls, files, number, full)));
        return all;
    }

    /// <summary>
    /// The pictures of an asset that were painted from a prompt that has changed since; with <paramref name="shapes"/>,
    /// those whose prompt is as it was and that are in a shape the class no longer has. The two never overlap.
    /// An asset whose prompt cannot be sent has none: it could not be painted again.
    /// </summary>
    private List<int> Changed(Asset asset, Library.Files files, bool shapes) =>
        ProblemOf(asset) != null ? [] : StandingOf(asset, files).Where(p => shapes ? p.Is.ShapeOnly : p.Is.PromptChanged).Select(p => p.Number).ToList();

    /// <summary>A picture's record names another style strength than the one that holds now.</summary>
    private bool OtherStrength(JsonObject? record) =>
        J.AsNumber(record.At("loraStrength")) is { } then && J.AsNumber(data.Strength) is { } now && Math.Abs(then - now) > 0.0001;

    /// <summary>The style strength for the page: the one that holds now, that of style.json, and the ones to choose from.</summary>
    private JsonObject StrengthJson()
    {
        double usual = J.AsNumber(data.Style?.Lora.Strength) ?? 1;
        var choices = new JsonArray();
        foreach (double choice in StudioData.Strengths.Append(usual).Distinct().OrderByDescending(v => v)) choices.Put(choice);
        return new JsonObject { ["now"] = J.AsNumber(data.Strength) ?? usual, ["usual"] = usual, ["choices"] = choices };
    }

    /// <summary>The prompt as it would be sent with the texts given, for the page to show while the designer writes.</summary>
    public string PreviewJson(string id, string subject, string setting, string mood, string? shot = null)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls || data.Style is not { } style) return "{}";
            shot ??= data.Prompt(id)?.Shot;   // not named by the page: the kind of picture stays as it is
            shot = string.IsNullOrWhiteSpace(shot) ? null : shot.Trim();
            var entry = new PromptEntry(subject.Trim(), cls.TakesSetting ? setting.Trim() : null, mood.Trim(), StudioData.Edited, shot);
            return J.Text(new JsonObject { ["full"] = PromptText.Build(style, cls, entry), ["problem"] = PromptText.Problem(cls, entry), ["shotNote"] = PromptText.ShotNote(cls, entry) });
        }
    }

    /// <summary>
    /// The path of a picture file for the page, or null when the id is not one of the list. Kind: final, original,
    /// candidate. Number: which picture of the asset; without one, its main picture.
    /// </summary>
    public string? PictureFile(string kind, string id, long seed = 0, int number = 0)
    {
        lock (gate)
        {
            if (!data.Knows(id) || number > Layout.MostPictures) return null;
            if (number <= 0) number = Math.Max(1, library.Of(id).Main);
            return kind switch
            {
                "final" => library.FinalPath(id, number),
                "original" => layout.OriginalFile(id, number),
                "candidate" => layout.CandidateFile(id, seed),
                _ => null,
            };
        }
    }

    // ------------------------------------------------------------------ how many pictures a thing may have

    /// <summary>The numbers that are taken for an asset: by its pictures in the game, and by jobs on their way to become one.</summary>
    private SortedSet<int> Taken(string id, Library.Files? files)
    {
        var taken = new SortedSet<int>();
        if (files != null) taken.UnionWith(files.Pictures.Keys);
        foreach (Job job in line) if (job.AssetId == id && job.OnItsWay) taken.Add(job.Slot);
        return taken;
    }

    /// <summary>A number is a name, not a place in a row: the next new picture takes the lowest number that is free.</summary>
    private static int LowestFree(SortedSet<int> taken)
    {
        int number = 1;
        while (taken.Contains(number)) number++;
        return number;
    }

    /// <summary>
    /// How many further pictures "Paint one more picture of each" would add to this asset: 1 when it has a picture,
    /// its class allows several, it has a prompt, and with what is on its way it stays below the most it may have.
    /// </summary>
    private int RoomFor(Asset asset, Library.Files? files)
    {
        if (files == null || files.Pictures.Count == 0 || data.ClassOf(asset) is not { Several: true } cls || ProblemOf(asset) != null) return 0;
        return Taken(asset.Id, files).Count < cls.Variants ? 1 : 0;
    }

    private static Said OnlyOne(Asset asset) => new(false,
        (asset.Class == "card" ? "A card" : "A thing of this kind") + " has exactly one picture in the game, so it cannot get a further one. \"Delete and paint again\" or \"Use this one\" replaces the picture it has.");

    private static Said AtLimit(Asset asset, PictureClass cls, int pictures, int taken) => new(false, pictures >= cls.Variants
        ? $"{asset.Name} has {pictures} pictures in the game, and that is the most it may have. Take one out of the game first."
        : $"{asset.Name} has {(pictures == 1 ? "1 picture" : pictures + " pictures")} in the game, and {(taken - pictures == 1 ? "1 more is" : (taken - pictures) + " more are")} on the way. That makes {cls.Variants}, the most it may have.");

    // ------------------------------------------------------------------ the buttons

    /// <summary>
    /// "Paint everything that is missing", for all pictures or for one group. With <paramref name="mixed"/> everything
    /// that waits is put into a random order afterwards, so all groups fill up side by side.
    /// </summary>
    public Said PaintMissing(string? group, bool mixed = false)
    {
        lock (gate)
        {
            Refresh(now: true);
            int added = 0, noPrompt = 0;
            foreach (Asset asset in data.Assets.Where(a => group == null || a.Group == group))
            {
                // A job that was withdrawn from ComfyUI and is only waited for does not count as on its way.
                if (library.Of(asset.Id).Final != null || line.Any(j => j.AssetId == asset.Id && j.OnItsWay)) continue;
                if (ProblemOf(asset) != null) { noPrompt++; continue; }
                line.Add(new Job { AssetId = asset.Id, Seed = NextSeed(asset.Id), Slot = 1 });
                errors.Remove(asset.Id);
                added++;
            }
            int mixedNow = mixed ? Mix() : 0;
            BeginAnew();
            string without = noPrompt == 0 ? "" : noPrompt == 1 ? " 1 missing picture has no prompt yet and was left out." : $" {noPrompt} missing pictures have no prompt yet and were left out.";
            string order = mixedNow > 1 ? $" The {mixedNow} pictures that wait are now in random order." : "";
            return new Said(true, (added == 0 ? "Nothing was added to the waiting line." : added == 1 ? "1 picture was added to the waiting line." : $"{added} pictures were added to the waiting line.") + order + without);
        }
    }

    /// <summary>Where the random order comes from: a number from 0 up to, and not including, the one given. The tests put a fixed one here.</summary>
    internal Func<int, int> Chance { get; set; } = Random.Shared.Next;

    /// <summary>
    /// Puts everything that only waits into a random order. What ComfyUI has already, and what a button on one picture
    /// put first, keeps its place. Several waiting pictures of one thing keep their order among themselves.
    /// Returns how many jobs were mixed.
    /// </summary>
    private int Mix()
    {
        List<int> places = [];
        for (int i = 0; i < line.Count; i++) if (!line[i].Handed && !line[i].First) places.Add(i);
        List<Job> before = places.Select(i => line[i]).ToList(), jobs = [.. before];
        for (int i = jobs.Count - 1; i > 0; i--)
        {
            int j = Chance(i + 1);
            (jobs[i], jobs[j]) = (jobs[j], jobs[i]);
        }
        foreach (IGrouping<string, Job> same in before.GroupBy(j => j.AssetId).Where(g => g.Count() > 1))
        {
            List<int> theirs = Enumerable.Range(0, jobs.Count).Where(k => jobs[k].AssetId == same.Key).ToList();
            int n = 0;
            foreach (Job job in same) jobs[theirs[n++]] = job;
        }
        for (int k = 0; k < places.Count; k++) line[places[k]] = jobs[k];
        return jobs.Count;
    }

    /// <summary>
    /// "Paint one more picture of each", for one group: every thing of it that has a picture and may have more gets
    /// one further picture, behind everything that waits already. The pictures it has are kept.
    /// </summary>
    public Said PaintMore(string? group)
    {
        lock (gate)
        {
            Refresh(now: true);
            int added = 0;
            foreach (Asset asset in data.Assets.Where(a => group == null || a.Group == group))
            {
                Library.Files files = library.Of(asset.Id);
                if (RoomFor(asset, files) == 0) continue;
                line.Add(new Job { AssetId = asset.Id, Seed = NextSeed(asset.Id), Slot = LowestFree(Taken(asset.Id, files)) });
                errors.Remove(asset.Id);
                added++;
            }
            BeginAnew();
            return new Said(true, added == 0 ? "Nothing was added to the waiting line: no thing of this group can get a further picture at the moment."
                : added == 1 ? "1 picture was added to the waiting line. The pictures there are already are kept."
                : $"{added} pictures were added to the waiting line, one for each thing. The pictures there are already are kept.");
        }
    }

    /// <summary>
    /// "Paint these again", for one group: every picture of it that was painted from a prompt that has changed since
    /// goes to the removed folder, and a new one from the prompt as it is now joins the waiting line. It takes the
    /// same place. Pictures whose prompt is as it was are not touched, whatever their shape.
    /// "Paint the old shapes again" is the same with <paramref name="shapes"/>, for the pictures whose prompt is as it was
    /// and that are in a shape their class no longer has. The game cuts those to fit, so nobody has to paint them again.
    /// </summary>
    public Said PaintChanged(string? group, bool shapes = false, bool beside = false)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (beside) return PaintBeside(data.Assets.Where(a => (group == null || a.Group == group) && Changed(a, library.Of(a.Id), shapes).Count > 0).ToList());
            int added = 0, failed = 0;
            foreach (Asset asset in data.Assets.Where(a => group == null || a.Group == group))
            {
                Library.Files files = library.Of(asset.Id);
                foreach (int number in Changed(asset, files, shapes))
                {
                    int place = number;
                    if (!Files(() => library.Delete(asset, place, promote: false), "").Ok) { failed++; continue; }
                    line.RemoveAll(j => j.AssetId == asset.Id && j.Slot == place && j.PromptId == null);
                    if (!line.Any(j => j.AssetId == asset.Id && j.Slot == place)) line.Add(new Job { AssetId = asset.Id, Seed = NextSeed(asset.Id), Slot = place });
                    errors.Remove(asset.Id);
                    added++;
                }
            }
            BeginAnew();
            string not = failed == 0 ? "" : failed == 1 ? " 1 picture could not be moved and was left as it is." : $" {failed} pictures could not be moved and were left as they are.";
            return new Said(failed == 0, (added == 0 ? shapes ? "Nothing was added to the waiting line: no picture of this group is in an older shape with its prompt as it was." : "Nothing was added to the waiting line: no picture of this group was painted from an older prompt."
                : added == 1 ? "1 picture was moved to the removed folder. A new one from the prompt as it is now is in the waiting line."
                : $"{added} pictures were moved to the removed folder. New ones from the prompts as they are now are in the waiting line.") + not);
        }
    }

    /// <summary>
    /// "Paint a new one of each to choose from", for one group: every finished thing of it gets one new picture beside the
    /// ones it has. Nothing is replaced. Pictures marked as good are left alone.
    /// </summary>
    public Said PaintEach(string? group)
    {
        lock (gate)
        {
            Refresh(now: true);
            return PaintBeside(data.Assets.Where(a => (group == null || a.Group == group) && CanGetBeside(a)).ToList());
        }
    }

    /// <summary>A finished thing whose prompt can be sent, and whose main picture is not marked as good.</summary>
    private bool CanGetBeside(Asset asset) =>
        library.Of(asset.Id) is { Pictures.Count: > 0 } files && ProblemOf(asset) == null && !library.RecordOf(asset.Id, files.Main).Flag("fine");

    /// <summary>
    /// One new picture for each of these things, to choose from, behind everything that waits already. A thing that has
    /// one from the prompt as it is now, or one on its way, gets no further one: the button can be pressed twice.
    /// </summary>
    private Said PaintBeside(List<Asset> things)
    {
        int added = 0, had = 0;
        foreach (Asset asset in things)
        {
            if (line.Any(j => j.AssetId == asset.Id && j.Candidate) || HasNewCandidate(asset)) { had++; continue; }
            line.Add(new Job { AssetId = asset.Id, Seed = NextSeed(asset.Id), Slot = 0 });
            errors.Remove(asset.Id);
            added++;
        }
        BeginAnew();
        string also = had == 0 ? "" : had == 1 ? " 1 has a new one to choose from already, or on its way, and was left out." : $" {had} have a new one to choose from already, or on its way, and were left out.";
        return new Said(true, (added == 0 ? "Nothing was added to the waiting line." : added == 1 ? "1 picture was added to the waiting line. It will lie beside the one there is, and nothing is replaced."
            : $"{added} pictures were added to the waiting line. They will lie beside the ones there are, and nothing is replaced.") + also);
    }

    /// <summary>One of the pictures to choose from was painted from the prompt as it is now, in the shape the class paints now.</summary>
    private bool HasNewCandidate(Asset asset)
    {
        Library.Files files = library.Of(asset.Id);
        if (files.Candidates.Count == 0 || data.ClassOf(asset) is not { } cls || data.Style is not { } style || data.Prompt(asset.Id) is not { } prompt) return false;
        string full = PromptText.Build(style, cls, prompt);
        return files.Candidates.Select(seed => library.LocalRecordOf(asset.Id, seed)).Any(made => made.Str("prompt") == full
            && (J.Pair(made.At("original")) is not { A: > 0, B: > 0 } size || Pictures.SameShape(size.A, size.B, cls.PaintW, cls.PaintH)));
    }

    private int makingLeft;                    // pictures still to be made again by the run that is under way
    private string? madeSaid;                  // what the last such run did, for the top of the page
    private Task? making;
    private readonly CancellationTokenSource makingEnds = new();

    private static string Megabytes(long bytes) =>
        bytes >= 10_000_000 ? (bytes / 1e6).ToString("0", CultureInfo.InvariantCulture) + " MB"
        : bytes >= 100_000 ? (bytes / 1e6).ToString("0.0", CultureInfo.InvariantCulture) + " MB"
        : Math.Max(1, (long)Math.Round(bytes / 1e3)).ToString(CultureInfo.InvariantCulture) + " KB";

    /// <summary>
    /// "Make them again" and, for one open picture, "Make it again": finished pictures are made again from their
    /// painted originals, without painting: with the same frame cut, at the size their class keeps now, and as a PNG,
    /// which loses nothing. With an id it is one picture (without a number, the main one), and it is done at once.
    /// Otherwise it is every picture of all groups that it can be done for: that takes about a second for each, so it
    /// goes on by itself while the page shows how many are left. Nothing goes to the removed folder, since the
    /// painting is the same. A picture whose original is not on this computer is left as it is, and that is said.
    /// </summary>
    public Said Remake(string? id = null, int number = 0)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (id != null)
            {
                if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls) return Unknown;
                Library.Files files = library.Of(id);
                if (number <= 0) number = Math.Max(1, files.Main);
                if (!files.Pictures.TryGetValue(number, out Library.FinalInfo? before)) return new Said(false, "That picture is no longer there.");
                if (!files.Originals.Contains(number))
                    return new Said(false, "The painted original of this picture is not on this computer, so it cannot be made again here. It was painted on another computer, or its original was taken away. The picture stays as it is.");
                Said said = Files(() => library.Remake(asset, cls, data.Style?.Trim, number), "");
                if (!said.Ok) return said;
                if (StillLooked(id, number, before.T)) SaveSeen();
                long now = library.Of(id).Pictures.TryGetValue(number, out Library.FinalInfo? after) ? after.Bytes : 0;
                own.Log($"{id} was made again from its original.");
                return new Said(true, $"The picture was made again from its original. Nothing was painted, and nothing went to the removed folder. Its file took {Megabytes(before.Bytes)} before and takes {Megabytes(now)} now.");
            }

            if (makingLeft > 0) return new Said(false, makingLeft == 1 ? "Pictures are being made again already. 1 is left." : $"Pictures are being made again already. {makingLeft} are left.");
            var todo = new List<(Asset Asset, PictureClass Class, int Number)>();
            int away = 0;
            foreach (Asset asset in data.Assets)
            {
                if (data.ClassOf(asset) is not { } cls) continue;
                foreach ((int n, Standing stands) in StandingOf(asset, library.Of(asset.Id)))
                {
                    if (stands.CanRemake) todo.Add((asset, cls, n));
                    else if (stands.Stale) away++;
                }
            }
            string left = away == 0 ? "" : away == 1 ? " 1 picture is left as it is: its original is not on this computer." : $" {away} pictures are left as they are: their originals are not on this computer.";
            if (todo.Count == 0) return new Said(away == 0, "No picture was made again." + (away == 0 ? " Every finished picture is saved without loss already, at the size the game keeps." : left));
            makingLeft = todo.Count;
            madeSaid = null;
            changes++;
            making = Task.Run(() => RemakeAll(todo, away, makingEnds.Token));
            return new Said(true, (todo.Count == 1 ? "1 picture is being made again from its original." : $"{todo.Count} pictures are being made again from their originals.")
                + " This takes about a second for each. Nothing is painted. The top of the page says how many are left." + left);
        }
    }

    /// <summary>One picture at a time, and the lock is let go between two, so that the page and the painting go on meanwhile.</summary>
    private async Task RemakeAll(List<(Asset Asset, PictureClass Class, int Number)> todo, int away, CancellationToken ending)
    {
        int made = 0, failed = 0;
        long before = 0, after = 0;
        string? firstFailure = null;
        bool seenToSave = false;
        foreach ((Asset asset, PictureClass cls, int n) in todo)
        {
            if (ending.IsCancellationRequested) break;
            lock (gate)
            {
                Library.Files files = library.Of(asset.Id);
                // What was to be done may have been done or undone meanwhile: the picture was replaced, or taken out of the game.
                if (StandingOf(asset, files).FirstOrDefault(p => p.Number == n).Is.CanRemake)
                {
                    long was = files.Pictures[n].Bytes, wasT = files.Pictures[n].T;
                    bool done = false;
                    Said said = Files(() => done = library.Remake(asset, cls, data.Style?.Trim, n), "");
                    if (said.Ok && done)
                    {
                        made++;
                        // noted down now and then, and at the end: closing the program in between loses little
                        if (StillLooked(asset.Id, n, wasT) && (seenToSave = true) && made % 20 == 0) { SaveSeen(); seenToSave = false; }
                        before += was;
                        after += library.Of(asset.Id).Pictures.TryGetValue(n, out Library.FinalInfo? now) ? now.Bytes : 0;
                    }
                    else if (!said.Ok)
                    {
                        failed++;
                        firstFailure ??= $"{asset.Name}: {said.Message}";
                    }
                }
                makingLeft--;
                changes++;
            }
            try { await Task.Delay(5, ending); }
            catch (OperationCanceledException) { break; }
        }
        lock (gate)
        {
            makingLeft = 0;
            if (seenToSave) SaveSeen();
            string text = made == 0 ? "No picture was made again."
                : (made == 1 ? "1 picture was made again from its original." : $"{made} pictures were made again from their originals.")
                  + $" Their files took {Megabytes(before)} before and take {Megabytes(after)} now. Nothing was painted, and nothing went to the removed folder.";
            if (away > 0) text += away == 1 ? " 1 picture was left as it is: its original is not on this computer." : $" {away} pictures were left as they are: their originals are not on this computer.";
            if (failed > 0) text += (failed == 1 ? " 1 picture could not be made again. " : $" {failed} pictures could not be made again. ") + firstFailure;
            madeSaid = text;
            own.Log(text);
            changes++;
        }
    }

    /// <summary>Lets a run of "Make them again" come to its end at the picture it is at. For the end of the program.</summary>
    private async Task EndMaking()
    {
        await makingEnds.CancelAsync();
        if (making is { } run)
        {
            try { await run; }
            catch (OperationCanceledException) { }
        }
    }

    /// <summary>
    /// "Style strength": how strongly the style LoRA is applied to every picture that is sent to ComfyUI from now on.
    /// It is kept in settings.json beside the prompts. Pictures that are painted already stay as they are.
    /// </summary>
    public Said SetStrength(double value)
    {
        lock (gate)
        {
            Refresh();
            double usual = J.AsNumber(data.Style?.Lora.Strength) ?? 1;
            if (!StudioData.Strengths.Append(usual).Any(choice => Math.Abs(choice - value) < 0.0001))
                return new Said(false, "The style strength can be set to 1.0, 0.9, 0.8, 0.7 or 0.6.");
            Said saved = Files(() => data.SaveStrength(value), "");
            if (!saved.Ok) return saved;
            data.Refresh();
            own.Log("Style strength set to " + Strength(value) + ".");
            return new Said(true, $"Style strength is now {Strength(value)}. It holds for every picture that is sent to ComfyUI from now on. The pictures there are already stay as they are.");
        }
    }

    private static string Strength(double value) => value.ToString("0.0#", CultureInfo.InvariantCulture);

    /// <summary>"Paint": one missing picture, before everything that waits.</summary>
    public Said Paint(string id)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (data.Find(id) is not { } asset) return Unknown;
            if (ProblemOf(asset) is { } problem) return new Said(false, problem);
            if (line.Any(j => j.AssetId == id && !j.Candidate)) return new Said(true, "This picture is in the waiting line already.");
            AddFirst(new Job { AssetId = id, Seed = NextSeed(id), Slot = 1 });
            BeginAnew();
            return new Said(true, "The picture was put at the head of the waiting line.");
        }
    }

    /// <summary>
    /// "Delete and paint again": one picture goes to the removed folder, and a new one with a seed the asset has not
    /// used is put at the head of the waiting line. When it arrives it takes the same place. The other pictures of
    /// the asset are not touched. Without a number it is the main picture.
    /// </summary>
    public Said Repaint(string id, int number = 0)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (data.Find(id) is not { } asset) return Unknown;
            if (ProblemOf(asset) is { } problem) return new Said(false, problem + " Nothing was deleted.");
            Library.Files files = library.Of(id);
            if (number <= 0) number = Math.Max(1, files.Main);
            if (files.Pictures.Count > 0 && !files.Pictures.ContainsKey(number)) return new Said(false, "That picture is no longer there. Nothing was deleted.");
            int place = number;
            Said moved = Files(() => library.Delete(asset, place, promote: false), "");
            if (!moved.Ok) return moved;
            line.RemoveAll(j => j.AssetId == id && j.Slot == place && j.PromptId == null);
            if (!line.Any(j => j.AssetId == id && j.Slot == place)) AddFirst(new Job { AssetId = id, Seed = NextSeed(id), Slot = place });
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
            for (int i = 0; i < Math.Clamp(count, 1, 6); i++) AddFirst(new Job { AssetId = id, Seed = NextSeed(id), Slot = 0 });
            BeginAnew();
            return new Said(true, "They are at the head of the waiting line and will appear beside the picture.");
        }
    }

    /// <summary>
    /// "Paint another picture of this": one further picture with a new seed; the ones the thing has are kept. Refused
    /// for a class that has exactly one picture (a card), and when the thing has as many as it may have.
    /// </summary>
    public Said Another(string id)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls) return Unknown;
            if (!cls.Several) return OnlyOne(asset);
            if (ProblemOf(asset) is { } problem) return new Said(false, problem);
            Library.Files files = library.Of(id);
            SortedSet<int> taken = Taken(id, files);
            if (taken.Count >= cls.Variants) return AtLimit(asset, cls, files.Pictures.Count, taken.Count);
            AddFirst(new Job { AssetId = id, Seed = NextSeed(id), Slot = LowestFree(taken) });
            BeginAnew();
            return new Said(true, taken.Count == 0 ? "The picture was put at the head of the waiting line."
                : "Another picture of it is at the head of the waiting line. The ones it has are kept.");
        }
    }

    /// <summary>
    /// "Use this one": a candidate takes the place of a picture of the game (the one shown large; without a number,
    /// the main picture). The picture it replaces is kept beside it to choose from.
    /// </summary>
    public Said Use(string id, long seed, int number = 0)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls) return Unknown;
            Library.Files files = library.Look(now: true).GetValueOrDefault(id, new Library.Files());
            if (!files.Candidates.Contains(seed)) return new Said(false, "That picture is no longer there to choose.");
            // The place that is named holds a picture, or one is being painted again for it. Otherwise it is the main picture's.
            bool named = number >= 1 && number <= Math.Max(1, cls.Variants)
                && (files.Pictures.ContainsKey(number) || line.Any(j => j.AssetId == id && j.Slot == number && j.OnItsWay));
            if (!named) number = Math.Max(1, files.Main);
            if (files.Pictures.Count == 0) number = 1;   // the first picture a thing gets is its main picture
            int place = number;
            return Files(() => library.Use(asset, cls, data.Style?.Trim, seed, place),
                files.Pictures.Count > 1 ? "This picture is now in the game, in the place of the one that was shown large. That one is kept beside it to choose from."
                : files.Pictures.Count == 1 ? "This is now the picture the game uses. The one before is kept beside it."
                : "This is now the picture the game uses.");
        }
    }

    /// <summary>
    /// "Add to the game as another picture": a candidate becomes a further picture of the thing, and the pictures it
    /// has are kept. Refused as <see cref="Another"/> is.
    /// </summary>
    public Said Add(string id, long seed)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls) return Unknown;
            if (!cls.Several) return OnlyOne(asset);
            Library.Files files = library.Look(now: true).GetValueOrDefault(id, new Library.Files());
            if (!files.Candidates.Contains(seed)) return new Said(false, "That picture is no longer there to choose.");
            SortedSet<int> taken = Taken(id, files);
            if (taken.Count >= cls.Variants) return AtLimit(asset, cls, files.Pictures.Count, taken.Count);
            // The first picture a thing gets is its main picture.
            int place = files.Pictures.Count == 0 ? 1 : LowestFree(taken);
            int then = files.Pictures.Count + 1;
            return Files(() => library.Use(asset, cls, data.Style?.Trim, seed, place),
                then == 1 ? "This is now the picture the game uses." : $"The picture was added to the game. {asset.Name} now has {then} pictures in the game.");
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

    /// <summary>
    /// "Delete", and for a thing with several pictures "Remove from the game": one picture goes to the removed folder
    /// (without a number, the main one). When it was the last one, the game shows its placeholder again; when it was
    /// the main one of several, the next one becomes the main picture.
    /// </summary>
    public Said Delete(string id, int number = 0)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset) return Unknown;
            Library.Files files = library.Look(now: true).GetValueOrDefault(id, new Library.Files());
            if (number <= 0) number = Math.Max(1, files.Main);
            if (files.Pictures.Count > 0 && !files.Pictures.ContainsKey(number)) return new Said(false, "That picture is no longer there.");
            int place = number, left = Math.Max(0, files.Pictures.Count - 1);
            bool wasMain = number == files.Main;
            return Files(() => library.Delete(asset, place, promote: true), "The picture was moved to the removed folder. " + (left == 0
                ? "The game shows its placeholder again."
                : $"{asset.Name} has {(left == 1 ? "1 picture" : left + " pictures")} left in the game." + (wasMain ? " The next one is now its main picture." : "")));
        }
    }

    /// <summary>
    /// "Make this the main picture": the picture changes places with the main one. The main picture is what a list
    /// or a small tile of the game shows, and what a game shows that knows of one picture only.
    /// </summary>
    public Said MakeMain(string id, int number)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls) return Unknown;
            if (!cls.Several) return new Said(false, (asset.Class == "card" ? "A card" : "A thing of this kind") + " has exactly one picture in the game, and that one is its main picture.");
            Library.Files files = library.Look(now: true).GetValueOrDefault(id, new Library.Files());
            if (!files.Pictures.ContainsKey(number)) return new Said(false, "That picture is no longer there.");
            if (number == 1) return new Said(true, "This is the main picture already.");
            return Files(() => library.MakeMain(asset, number), files.Pictures.ContainsKey(1)
                ? "This is now the main picture. It changed places with the one that was the main picture before."
                : "This is now the main picture.");
        }
    }

    /// <summary>
    /// "Keep this one": the picture of the game is good as it is (without a number, the main one). It is no longer said
    /// to have an older prompt or an old shape, and painting a whole group again leaves it alone. The pictures to choose
    /// from beside it go to the removed folder, and those on their way are taken out of the line. With
    /// <paramref name="fine"/> false the mark is taken back, and nothing else changes.
    /// </summary>
    public Said KeepThis(string id, bool fine, int number = 0)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset) return Unknown;
            Library.Files files = library.Look(now: true).GetValueOrDefault(id, new Library.Files());
            if (number <= 0) number = Math.Max(1, files.Main);
            int place = number, gone = 0;
            bool done = false;
            Said said = Files(() => done = library.MarkFine(asset, place, fine), "");
            if (!said.Ok) return said;
            if (!done) return new Said(false, "There is no picture in this place to keep.");
            if (!fine) return new Said(true, "The mark was taken back.");
            line.RemoveAll(j => j.AssetId == id && j.Candidate && j.PromptId == null);
            foreach (long seed in files.Candidates.ToList())
                if (Files(() => library.RemoveCandidate(asset, seed), "").Ok) gone++;
            return new Said(true, "This picture is marked as good, and painting the group again leaves it alone."
                + (gone == 0 ? "" : gone == 1 ? " The other one was moved to the removed folder." : $" The {gone} others were moved to the removed folder."));
        }
    }

    /// <summary>"Keep the whole picture" and its reverse: a picture of the game is made again from its original. Without a number it is the main picture.</summary>
    public Said KeepWhole(string id, bool whole, int number = 0)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls) return Unknown;
            if (number <= 0) number = Math.Max(1, library.Look(now: true).GetValueOrDefault(id, new Library.Files()).Main);
            int place = number;
            bool done = false;
            Said said = Files(() => done = library.Rebuild(asset, cls, data.Style?.Trim, whole, place),
                whole ? "The picture of the game was made again from the whole original." : "The picture of the game was made again, with the frame cut off where one was found.");
            return !said.Ok || done ? said : new Said(false, "The original of this picture is not on this computer, so the picture cannot be made again. Paint it again instead.");
        }
    }

    /// <summary>"Set the edges by hand": a picture of the game is made again from the part of its original that the designer chose. Without a number it is the main picture.</summary>
    public Said CutByHand(string id, Box box, int number = 0)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset || data.ClassOf(asset) is not { } cls) return Unknown;
            if (box.W < Frames.LeastByHand || box.H < Frames.LeastByHand) return new Said(false, $"This part is too small. It needs at least {Frames.LeastByHand} by {Frames.LeastByHand} pixels of the original.");
            if (number <= 0) number = Math.Max(1, library.Look(now: true).GetValueOrDefault(id, new Library.Files()).Main);
            int place = number;
            bool done = false;
            Said said = Files(() => done = library.CutByHand(asset, cls, box, place), "The picture of the game was made again with the edges you set.");
            return !said.Ok || done ? said : new Said(false, "The original of this picture is not on this computer, so the picture cannot be made again. Paint it again instead.");
        }
    }

    /// <summary>
    /// "Save" and "Save and paint again": the designer's change to a prompt. Painting again replaces the picture that
    /// is shown large (without a number, the main one), or paints the first one when there is none.
    /// </summary>
    public Said SavePrompt(string id, string subject, string setting, string mood, bool paintAgain, int number = 0, string? shot = null)
    {
        lock (gate)
        {
            if (data.Find(id) is not { } asset) return Unknown;
            shot ??= data.Prompt(id)?.Shot;   // not named by the page: the kind of picture stays as it is
            Said saved = Files(() => data.SaveEdit(asset, subject, setting, mood, shot), "The prompt was saved.");
            if (!saved.Ok) return saved;
            data.Refresh();
            if (!paintAgain) return saved;
            Said painted = library.Look(now: true).GetValueOrDefault(id)?.Final != null ? Repaint(id, number) : Paint(id);
            return new Said(painted.Ok, "The prompt was saved. " + painted.Message);
        }
    }

    /// <summary>Notes that the designer has looked at pictures: those of one asset, of a group, or all.</summary>
    public Said Looked(IEnumerable<string>? ids, string? group)
    {
        lock (gate)
        {
            IReadOnlyDictionary<string, Library.Files> files = library.Look();
            IEnumerable<string> which = ids ?? data.Assets.Where(a => group == null || a.Group == group).Select(a => a.Id);
            bool any = false;
            foreach (string id in which)
            {
                if (!Layout.IsId(id) || files.GetValueOrDefault(id) is not { } f) continue;
                foreach ((int number, Library.FinalInfo info) in f.Pictures)
                {
                    if (lookedAt.Contains((id, info.T))) continue;
                    looked[Layout.Key(id, number)] = info.T;
                    lookedAt.Add((id, info.T));
                    any = true;
                }
            }
            if (any)
            {
                SaveSeen();
                changes++;
            }
            return new Said(true, "");
        }
    }

    private void SaveSeen()
    {
        var seen = new JsonObject();
        foreach ((string key, long t) in looked.OrderBy(p => p.Key, StringComparer.Ordinal)) seen[key] = t;
        OwnFolder.Try(() => J.WriteFile(own.SeenFile, J.Text(seen)));
    }

    /// <summary>
    /// A picture that was made again from its original is the same painting in another file: if the designer had
    /// looked at it, it is not new again. Says whether there is something to note down.
    /// </summary>
    private bool StillLooked(string id, int number, long was)
    {
        if (!lookedAt.Contains((id, was)) || !library.Of(id).Pictures.TryGetValue(number, out Library.FinalInfo? now)) return false;
        looked[Layout.Key(id, number)] = now.T;
        lookedAt.Add((id, now.T));
        return true;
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
        catch (UnfinishedMoveException e)
        {
            own.Log("A move is not finished yet: " + e.InnerException?.Message);
            changes++;
            return new Said(false, e.Message);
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
