using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// The pictures, as files. The files are the truth: a thing has a picture because art/final/&lt;id&gt;.png exists (and
/// further ones because art/final/&lt;id&gt;.2.png and so on exist), and everything this class knows is read from the
/// folders, so the program comes up right with nothing of its own.
/// A picture the first version saved lies there as &lt;id&gt;.jpg and counts just the same, until it is made again as a
/// PNG; the two never lie side by side, and the PNG is the picture where an interrupted step left both.
/// Nothing is ever erased: what is deleted or replaced is moved to art/originals/removed/. (The one file that is
/// taken away for good is such a JPEG at the moment its picture is written as a PNG: it is the same picture.)
/// After every change art/final/manifest.js (for the game) and art/final/records.json are written again, and only
/// when their text has changed: a folder that is merely opened is not touched.
/// </summary>
public sealed partial class Library(Layout layout, Func<string, bool> known)
{
    /// <summary>
    /// A finished picture: its size, and a number that changes when the picture is replaced. <paramref name="Jpeg"/>
    /// says it is a JPEG of the first version; <paramref name="Bytes"/> is the size of its file.
    /// </summary>
    public sealed record FinalInfo(long T, int W, int H, bool Jpeg = false, long Bytes = 0);

    /// <summary>What the folders hold for one asset.</summary>
    public sealed class Files
    {
        /// <summary>The pictures of the game, by their number. Number 1 is the main one.</summary>
        public SortedDictionary<int, FinalInfo> Pictures { get; } = new();

        /// <summary>The numbers whose painted original is on this computer.</summary>
        public SortedSet<int> Originals { get; } = [];

        /// <summary>The size of the file of each of those originals.</summary>
        public Dictionary<int, long> OriginalBytes { get; } = new();
        public SortedSet<long> Candidates { get; } = [];
        public SortedSet<long> Removed { get; } = [];

        /// <summary>
        /// The number of the main picture: 1, or the lowest there is while number 1 is away (it is being painted
        /// again, or its file was taken away by hand). 0 when the asset has no picture.
        /// </summary>
        public int Main => Pictures.Count == 0 ? 0 : Pictures.Keys.First();

        /// <summary>The main picture, or null when the asset has none.</summary>
        public FinalInfo? Final => Pictures.Count == 0 ? null : Pictures.Values.First();

        /// <summary>Whether the painted original of the main picture is on this computer.</summary>
        public bool Original => Originals.Contains(Main);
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

    /// <summary>The file a picture of the game lies in at this moment: its PNG, or the JPEG the first version saved. Null when there is none.</summary>
    public string? FinalPath(string id, int number = 1)
    {
        string png = layout.FinalFile(id, number);
        if (File.Exists(png)) return png;
        string jpeg = layout.FinalFile(id, number, jpeg: true);
        return File.Exists(jpeg) ? jpeg : null;
    }

    private bool Has(string id, int number) => FinalPath(id, number) != null;

    /// <summary>What a picture of the game was painted with, or null.</summary>
    public JsonObject? RecordOf(string id, int number = 1)
    {
        lock (gate) return Records()[Layout.Key(id, number)] as JsonObject;
    }

    /// <summary>What an original was painted with (a candidate, or one that was removed), or null.</summary>
    public JsonObject? LocalRecordOf(string id, long seed)
    {
        lock (gate) return LocalRecords().At(id).At(Name(seed)) as JsonObject;
    }

    /// <summary>Every seed an asset has used, for all its pictures: the records and the names of the files remember them.</summary>
    public HashSet<long> SeedsUsed(string id)
    {
        lock (gate)
        {
            var used = new HashSet<long>();
            Files f = Look().GetValueOrDefault(id, Nothing);
            foreach (int number in f.Pictures.Keys.Append(1))
                if (J.AsWhole(Records()[Layout.Key(id, number)].At("seed")) is { } now) used.Add(now);
            if (LocalRecords().At(id) is JsonObject mine)
                foreach ((string seed, _) in mine) if (long.TryParse(seed, NumberStyles.None, CultureInfo.InvariantCulture, out long n)) used.Add(n);
            used.UnionWith(f.Candidates);
            used.UnionWith(f.Removed);
            // Pictures painted for this asset that lie elsewhere now: on the shelf of spares, or in the game as another thing's picture.
            foreach (SpareInfo spare in spares.Values)
                if (spare.For == id && long.TryParse(spare.Seed, NumberStyles.None, CultureInfo.InvariantCulture, out long n)) used.Add(n);
            foreach ((_, JsonNode? record) in Records())
                if (record.Str("for") == id && J.AsWhole(record.At("seed")) is { } given) used.Add(given);
            return used;
        }
    }

    // ------------------------------------------------------------------ the changes

    /// <summary>
    /// Takes in a picture that ComfyUI painted. It was asked for as picture <paramref name="number"/> of its asset (1 is
    /// the main picture), or with number 0 as a candidate. It takes that place when the place is free; otherwise, and
    /// as a candidate, it is kept beside the pictures to choose from. Says the number it took, or 0 for a candidate.
    /// </summary>
    public int Arrive(Asset asset, PictureClass cls, TrimSettings? trim, long seed, int number, byte[] png, JsonObject record)
    {
        lock (gate)
        {
            // A painted picture is never turned away: while a move is not finished yet, it is kept to choose from.
            if (!Settle()) number = 0;
            LocalRecords()[asset.Id] ??= new JsonObject();
            LocalRecords()[asset.Id]![Name(seed)] = record.DeepClone();
            // The first picture a thing gets is always its main picture, whatever place was asked for.
            if (number > 1 && !NumbersOf(asset.Id).Any()) number = 1;
            bool takesPlace = number >= 1 && number <= Math.Max(1, cls.Variants) && !Has(asset.Id, number);
            if (!takesPlace)
            {
                J.WriteFile(layout.CandidateFile(asset.Id, seed), png);
                SaveLocalRecords();
                Scan();
                return 0;
            }
            // The picture is made first: if the original does not read as a picture, nothing has been touched yet.
            Pictures.Made made = Pictures.MakeFinal(png, cls, trim);
            // An original without its picture is left over from a picture someone deleted by hand: it is put away.
            PutAway(layout.OriginalFile(asset.Id, number), asset.Id, SeedName(asset.Id, number));
            J.WriteFile(layout.OriginalFile(asset.Id, number), png);
            Finish(asset, cls, made, (JsonObject)record.DeepClone(), whole: false, number);
            SaveLocalRecords();
            Scan();
            return number;
        }
    }

    /// <summary>
    /// Takes one picture out of the game: it and its original are moved to the removed folder. The other pictures of
    /// the asset stay as they are, with one exception: when the main picture is removed and <paramref name="promote"/>
    /// is set, the next one takes its place (and its name), so that the asset has a main picture again. Says whether
    /// that happened.
    /// </summary>
    public bool Delete(Asset asset, int number = 1, bool promote = true)
    {
        lock (gate)
        {
            MustSettle();
            string id = asset.Id, seed = SeedName(id, number);
            KeepRecord(id, number);
            PutAway(layout.OriginalFile(id, number), id, seed);
            PutAwayFinal(id, number, seed);
            Records().Remove(Layout.Key(id, number));
            bool promoted = false;
            if (promote && number == 1 && NumbersOf(id).FirstOrDefault() is var next and > 1)
            {
                Move(id, next, 1);
                promoted = true;
            }
            Scan();
            return promoted;
        }
    }

    /// <summary>
    /// Puts a candidate in the place of picture <paramref name="number"/>. The picture it replaces becomes a candidate
    /// in its turn, so the choice can be taken back; if its original is not on this computer, the picture goes to the
    /// removed folder. When the place is free, the candidate simply becomes that picture: this is how a candidate is
    /// added to the game as another picture.
    /// </summary>
    public void Use(Asset asset, PictureClass cls, TrimSettings? trim, long seed, int number = 1)
    {
        lock (gate)
        {
            MustSettle();
            string id = asset.Id, candidate = layout.CandidateFile(id, seed);
            if (!File.Exists(candidate)) throw new FileNotFoundException("That picture is no longer there to choose.", candidate);
            // Edges the designer had set by hand on it, when it was in the game before, hold again.
            JsonObject? own = LocalRecordOf(id, seed);
            bool hand = own.Flag("hand") && own.At("cut") != null;
            Pictures.Made made = Pictures.MakeFinal(File.ReadAllBytes(candidate), cls, trim, hand ? Cut.FromJson(own.At("cut")) : null, PaintedForAnother(own, id), hand);
            string original = layout.OriginalFile(id, number);
            long? before = J.AsWhole(Records()[Layout.Key(id, number)].At("seed"));
            if (File.Exists(original) && before is { } old && old != seed && !File.Exists(layout.CandidateFile(id, old)))
            {
                // The picture of the game is made from the original, so with the original kept nothing is lost when it is replaced.
                if (RecordOf(id, number) is { } was)
                {
                    LocalRecords()[id] ??= new JsonObject();
                    LocalRecords()[id]![Name(old)] = was.DeepClone();
                }
                File.Move(original, layout.CandidateFile(id, old));
            }
            else
            {
                string name = SeedName(id, number);
                KeepRecord(id, number);
                PutAway(original, id, name);
                PutAwayFinal(id, number, name);
            }
            File.Move(candidate, original);
            JsonObject record = LocalRecordOf(id, seed)?.DeepClone() as JsonObject ?? new JsonObject { ["seed"] = seed };
            Finish(asset, cls, made, record, whole: false, number);
            SaveLocalRecords();
            Scan();
        }
    }

    public void RemoveCandidate(Asset asset, long seed)
    {
        lock (gate)
        {
            MustSettle();
            PutAway(layout.CandidateFile(asset.Id, seed), asset.Id, Name(seed));
            Scan();
        }
    }

    /// <summary>
    /// "Make this the main picture": picture <paramref name="number"/> and the main picture change places, with their
    /// originals and their records. This is the only time a picture of the game gets another name. When the place of
    /// the main picture is empty, the picture only moves there.
    /// </summary>
    public void MakeMain(Asset asset, int number)
    {
        lock (gate)
        {
            MustSettle();
            string id = asset.Id;
            if (number < 2 || !Has(id, number)) throw new FileNotFoundException("That picture is no longer there.", layout.FinalFile(id, number));
            if (!Has(id, 1)) Move(id, number, 1);
            else
            {
                // A picture keeps its kind of file when it changes places: a JPEG of the first version stays one.
                string main = FinalPath(id, 1)!, further = FinalPath(id, number)!;
                bool mainJpeg = IsJpeg(main), furtherJpeg = IsJpeg(further);
                string between = main + "." + Guid.NewGuid().ToString("N")[..8] + ".writing";
                File.Move(main, between);
                File.Move(further, layout.FinalFile(id, 1, furtherJpeg));
                File.Move(between, layout.FinalFile(id, number, mainJpeg));
                foreach (string file in new[] { main, further }) seen.Remove(file);
                Swap(layout.OriginalFile(id, 1), layout.OriginalFile(id, number));
                JsonObject all = Records();
                string mainKey = Layout.Key(id, 1), otherKey = Layout.Key(id, number);
                JsonNode? wasMain = all[mainKey], wasOther = all[otherKey];
                all.Remove(mainKey);
                all.Remove(otherKey);
                if (wasOther != null) all[mainKey] = wasOther;
                if (wasMain != null) all[otherKey] = wasMain;
            }
            Scan();
        }
    }

    /// <summary>
    /// Makes a picture of the game again from its original, with the frame trimming off (the whole picture is kept)
    /// or on. Says false when the original is not on this computer.
    /// </summary>
    public bool Rebuild(Asset asset, PictureClass cls, TrimSettings? trim, bool whole, int number = 1)
    {
        lock (gate)
        {
            MustSettle();
            string original = layout.OriginalFile(asset.Id, number);
            if (!File.Exists(original) || !Has(asset.Id, number)) return false;
            JsonObject record = RecordOf(asset.Id, number)?.DeepClone() as JsonObject ?? new JsonObject();
            record.Remove("hand");   // the program cuts again: what the designer had set by hand is over
            Finish(asset, cls, Pictures.MakeFinal(File.ReadAllBytes(original), cls, whole ? null : trim, fit: PaintedForAnother(record, asset.Id)), record, whole, number);
            Scan();
            return true;
        }
    }

    /// <summary>
    /// Makes a picture of the game again from its original with the part the designer chose on it. The box is in pixels
    /// of the original. It is brought inside the picture, and to the shape the game keeps, around its centre. The
    /// record says "hand": the same part is taken whenever the picture is made again, until the program is told to look
    /// for the frame itself (<see cref="Rebuild"/>) or another painting takes the place. Says false when the original is
    /// not on this computer or the box is too small to be a picture.
    /// </summary>
    public bool CutByHand(Asset asset, PictureClass cls, Box box, int number = 1)
    {
        lock (gate)
        {
            MustSettle();
            string original = layout.OriginalFile(asset.Id, number);
            if (!File.Exists(original) || !Has(asset.Id, number) || Pictures.SizeOf(original) is not { } size) return false;
            int left = Math.Clamp(box.X, 0, size.W), top = Math.Clamp(box.Y, 0, size.H);
            int right = Math.Clamp(box.X + box.W, 0, size.W), bottom = Math.Clamp(box.Y + box.H, 0, size.H);
            if (right - left < Frames.LeastByHand || bottom - top < Frames.LeastByHand) return false;
            JsonObject record = RecordOf(asset.Id, number)?.DeepClone() as JsonObject ?? new JsonObject();
            record["hand"] = true;
            var cut = new Cut(left, size.W - right, top, size.H - bottom);
            Finish(asset, cls, Pictures.MakeFinal(File.ReadAllBytes(original), cls, null, cut, PaintedForAnother(record, asset.Id), byHand: true), record, whole: false, number);
            Scan();
            return true;
        }
    }

    /// <summary>
    /// Notes in a picture's record that the designer finds it good as it is ("fine"), or takes that note back. The note
    /// goes with the record, so it is synced, and it is gone when another picture takes the place. False when there is
    /// no such picture. A picture laid there by hand gets a record for it.
    /// </summary>
    public bool MarkFine(Asset asset, int number, bool fine)
    {
        lock (gate)
        {
            MustSettle();
            if (!Has(asset.Id, number)) return false;
            JsonObject record = RecordOf(asset.Id, number)?.DeepClone() as JsonObject ?? new JsonObject();
            if (record.Flag("fine") == fine) return true;
            if (fine) record["fine"] = true;
            else record.Remove("fine");
            Records()[Layout.Key(asset.Id, number)] = record;
            Scan();
            return true;
        }
    }

    /// <summary>
    /// Makes a picture of the game again from its original, without painting: with the same frame cut as the first
    /// time, at the size its class keeps now, and saved as pictures are saved now (a PNG, which loses nothing). Only
    /// the picture's file and its record change, and a JPEG of the first version is gone when its PNG is written;
    /// nothing goes to the removed folder, since the painting is the same. Says false when the original is not on
    /// this computer.
    /// </summary>
    public bool Remake(Asset asset, PictureClass cls, TrimSettings? trim, int number = 1)
    {
        lock (gate)
        {
            MustSettle();
            string original = layout.OriginalFile(asset.Id, number);
            if (!File.Exists(original) || !Has(asset.Id, number)) return false;
            JsonObject record = RecordOf(asset.Id, number)?.DeepClone() as JsonObject ?? new JsonObject();
            bool whole = record.Flag("whole");
            // The cut that was found then is used again. A record that knows none (a picture laid there by hand) is looked at anew.
            Cut? same = whole ? default(Cut) : record.At("cut") != null ? Cut.FromJson(record.At("cut")) : null;
            Finish(asset, cls, Pictures.MakeFinal(File.ReadAllBytes(original), cls, whole ? null : trim, same, PaintedForAnother(record, asset.Id), record.Flag("hand")), record, whole, number);
            Scan();
            return true;
        }
    }

    /// <summary>
    /// Writes the picture of the game and notes in the record what was cut from the original to make it. A JPEG the
    /// first version saved in this place is taken away in the same step: the two never lie side by side, and the list
    /// for the game is written after both.
    /// </summary>
    private void Finish(Asset asset, PictureClass cls, Pictures.Made made, JsonObject record, bool whole, int number)
    {
        string file = layout.FinalFile(asset.Id, number), before = layout.FinalFile(asset.Id, number, jpeg: true);
        J.WriteFile(file, made.Png);
        if (File.Exists(before)) File.Delete(before);
        seen.Remove(file);
        seen.Remove(before);
        Note(record, made, whole);
        Records()[Layout.Key(asset.Id, number)] = record;
    }

    /// <summary>Notes in a record what was cut from the original to make its picture, and how the picture was saved.</summary>
    private static void Note(JsonObject record, Pictures.Made made, bool whole)
    {
        record["keep"] = J.PairOf(made.W, made.H);
        record["original"] = J.PairOf(made.OriginalW, made.OriginalH);
        record["whole"] = whole;
        record["cut"] = made.Cut.ToJson();
        record["kept"] = new JsonArray(made.Kept.X, made.Kept.Y, made.Kept.W, made.Kept.H);
        // How the picture was saved. A record without this note is of a JPEG of the first version.
        record["saved"] = Pictures.SavedPng;
    }

    /// <summary>
    /// A picture whose record names another thing it was painted for: it was given to this one. Its prompt is not the
    /// prompt of this thing, by design, and it is cut to the shape of this thing's class.
    /// </summary>
    public static bool PaintedForAnother(JsonNode? record, string id) => record.Str("for") is { Length: > 0 } paintedFor && paintedFor != id;

    /// <summary>
    /// Moves a picture of the game to the removed folder. A PNG gets the ending ".final.png" there, so that it is not
    /// taken for the painted original, which lies beside it as ".png"; a JPEG of the first version keeps ".jpg".
    /// </summary>
    private void PutAwayFinal(string id, int number, string seed)
    {
        PutAway(layout.FinalFile(id, number), id, seed, Layout.RemovedFinalPng);
        PutAway(layout.FinalFile(id, number, jpeg: true), id, seed);
    }

    private static bool IsJpeg(string file) => file.EndsWith(".jpg", StringComparison.OrdinalIgnoreCase);

    /// <summary>Moves a file to the removed folder, under a name that holds its asset and its seed. Never over another file.</summary>
    private void PutAway(string file, string id, string seed, string? ending = null)
    {
        if (!File.Exists(file)) return;
        string extension = ending ?? Path.GetExtension(file), target = layout.RemovedFile(id, seed, extension);
        for (int n = 2; File.Exists(target); n++) target = layout.RemovedFile(id, seed + "-" + n, extension);
        Directory.CreateDirectory(Path.GetDirectoryName(target)!);
        File.Move(file, target);
        seen.Remove(file);
    }

    /// <summary>
    /// Before a picture leaves the game, what it was painted with is noted beside the originals too (if it is not
    /// there already), so that a picture in the removed folder can still be made again.
    /// </summary>
    private void KeepRecord(string id, int number)
    {
        if (Records()[Layout.Key(id, number)] is not JsonObject record || J.AsWhole(record.At("seed")) is not { } seed) return;
        if (LocalRecords().At(id).At(Name(seed)) != null) return;
        LocalRecords()[id] ??= new JsonObject();
        LocalRecords()[id]![Name(seed)] = record.DeepClone();
        SaveLocalRecords();
    }

    /// <summary>The numbers of the pictures an asset has in the game at this moment, lowest first, as the folder says.</summary>
    private IEnumerable<int> NumbersOf(string id)
    {
        for (int number = 1; number <= Layout.MostPictures; number++)
            if (Has(id, number)) yield return number;
    }

    /// <summary>A picture takes a number that is free: its file, its original and its record move together.</summary>
    private void Move(string id, int from, int to)
    {
        PutAway(layout.OriginalFile(id, to), id, SeedName(id, to));   // an original left over without its picture
        string file = FinalPath(id, from)!, target = layout.FinalFile(id, to, IsJpeg(file));
        File.Move(file, target);
        if (File.Exists(layout.OriginalFile(id, from))) File.Move(layout.OriginalFile(id, from), layout.OriginalFile(id, to));
        seen.Remove(file);
        seen.Remove(target);
        JsonObject all = Records();
        JsonNode? record = all[Layout.Key(id, from)];
        all.Remove(Layout.Key(id, from));
        all.Remove(Layout.Key(id, to));
        if (record != null) all[Layout.Key(id, to)] = record;
    }

    /// <summary>Two files change places. Either may be missing: then the other one only moves.</summary>
    private void Swap(string a, string b)
    {
        bool hasA = File.Exists(a), hasB = File.Exists(b);
        if (hasA && hasB)
        {
            // Through a third name that no other file has. Its ending is one the folders are never read for.
            string between = a + "." + Guid.NewGuid().ToString("N")[..8] + ".writing";
            File.Move(a, between);
            File.Move(b, a);
            File.Move(between, b);
        }
        else if (hasA) File.Move(a, b);
        else if (hasB) File.Move(b, a);
        seen.Remove(a);
        seen.Remove(b);
    }

    private static string Name(long seed) => seed.ToString(CultureInfo.InvariantCulture);

    /// <summary>The seed of a picture of the game for a file name, or a word with the time when no record knows it.</summary>
    private string SeedName(string id, int number) =>
        J.AsWhole(Records()[Layout.Key(id, number)].At("seed")) is { } seed ? Name(seed) : "unknown-" + DateTime.UtcNow.ToString("yyMMdd-HHmmss", CultureInfo.InvariantCulture);

    // ------------------------------------------------------------------ reading the folders

    private void Scan()
    {
        Settle();
        ReadFolders([]);
    }

    /// <summary>
    /// Reads the folders and writes the lists for the game again where they changed. "leaving" names files that are
    /// about to go, at the end of a move: they are passed over, so that the lists are right before the files go.
    /// </summary>
    private void ReadFolders(HashSet<string> leaving)
    {
        looked = DateTime.UtcNow;
        var found = new Dictionary<string, Files>(StringComparer.Ordinal);
        Files At(string id) => found.TryGetValue(id, out Files? f) ? f : found[id] = new Files();

        foreach ((string kind, string file) in Under(layout.Final, "*.png").Where(f => !leaving.Contains(f.File)))
        {
            // "footpad" is the main picture of foe/footpad, "footpad.2" its second. Any other name is not the program's.
            if (Layout.ReadKey(kind + "/" + Path.GetFileNameWithoutExtension(file)) is { } key && InfoOf(file, jpeg: false) is { } info) At(key.Id).Pictures[key.Number] = info;
        }
        foreach ((string kind, string file) in Under(layout.Final, "*.jpg").Where(f => !leaving.Contains(f.File)))
        {
            // A picture the first version saved. It counts as any other, until it is made again.
            if (Layout.ReadKey(kind + "/" + Path.GetFileNameWithoutExtension(file)) is not { } key) continue;
            if (At(key.Id).Pictures.ContainsKey(key.Number))
            {
                // Its PNG is there as well: a step was interrupted between writing the one and taking away the other.
                // The PNG is the picture, and the two do not stay side by side.
                try { File.Delete(file); } catch (IOException) { } catch (UnauthorizedAccessException) { }
                seen.Remove(file);
            }
            else if (InfoOf(file, jpeg: true) is { } info) At(key.Id).Pictures[key.Number] = info;
        }
        foreach ((string kind, string file) in Under(layout.Originals, "*.png").Where(f => !leaving.Contains(f.File)))
        {
            if (kind == "removed" || Layout.ReadName(kind, Path.GetFileNameWithoutExtension(file), known) is not { } name) continue;
            if (name.Seed == null)
            {
                At(name.Id).Originals.Add(name.Number);
                try { At(name.Id).OriginalBytes[name.Number] = new FileInfo(file).Length; } catch (IOException) { }
            }
            else if (long.TryParse(name.Seed, NumberStyles.None, CultureInfo.InvariantCulture, out long seed)) At(name.Id).Candidates.Add(seed);
        }
        foreach ((string kind, string file) in Under(layout.Removed, "*"))
        {
            // "strike__11.png" is a painted original, "strike__11.final.png" and "strike__11.jpg" the picture the game had.
            string stem = Path.GetFileNameWithoutExtension(file);
            if (file.EndsWith(Layout.RemovedFinalPng, StringComparison.OrdinalIgnoreCase)) stem = Path.GetFileNameWithoutExtension(stem);
            if (Layout.ReadName(kind, stem, known) is not { Seed: { } text } name) continue;
            if (long.TryParse(text, NumberStyles.None, CultureInfo.InvariantCulture, out long seed)) At(name.Id).Removed.Add(seed);
        }

        ReadShelf(leaving);
        string picture = ShelfPicture() + string.Join('\n', found.OrderBy(p => p.Key, StringComparer.Ordinal).Select(p =>
            $"{p.Key}|{string.Join(',', p.Value.Pictures.Select(q => q.Key + ":" + q.Value.T))}|{string.Join(',', p.Value.Originals)}|{string.Join(',', p.Value.Candidates)}|{p.Value.Removed.Count}"));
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
    private FinalInfo? InfoOf(string file, bool jpeg)
    {
        try
        {
            var info = new FileInfo(file);
            if (seen.TryGetValue(file, out var was) && was.Size == info.Length && was.Ticks == info.LastWriteTimeUtc.Ticks) return was.Info;
            if (Pictures.SizeOf(file) is not { } size) return null;
            byte[] hash = SHA256.HashData(File.ReadAllBytes(file));
            long t = 0;
            for (int i = 0; i < 6; i++) t = (t << 8) | hash[i];
            var made = new FinalInfo(t, size.W, size.H, jpeg, info.Length);
            seen[file] = (info.Length, info.LastWriteTimeUtc.Ticks, made);
            return made;
        }
        catch (IOException) { return null; }
        catch (UnauthorizedAccessException) { return null; }
    }

    // ------------------------------------------------------------------ the files for the game and for later

    /// <summary>The text of manifest.js for assets that have one picture each: one line of JavaScript that says which finished pictures there are.</summary>
    public static string ManifestText(IEnumerable<KeyValuePair<string, FinalInfo>> finals) =>
        ManifestOf(finals.Select(p => (p.Key, (IEnumerable<KeyValuePair<int, FinalInfo>>)[KeyValuePair.Create(1, p.Value)])));

    /// <summary>
    /// The text of manifest.js. For each asset the entry is its main picture, in the shape a game reads that knows of
    /// one picture only; an asset with further pictures lists them under "more", by their number. An asset without
    /// further pictures has no "more" at all, so its entry is to the letter what it was before there could be several.
    /// </summary>
    public static string ManifestOf(IEnumerable<(string Id, IEnumerable<KeyValuePair<int, FinalInfo>> Pictures)> assets)
    {
        var pictures = new JsonObject();
        foreach ((string id, IEnumerable<KeyValuePair<int, FinalInfo>> its) in assets.OrderBy(a => a.Id, StringComparer.Ordinal))
        {
            JsonObject? entry = null;
            JsonArray? more = null;
            foreach ((int number, FinalInfo info) in its.OrderBy(p => p.Key))
            {
                var one = new JsonObject { ["file"] = Layout.FinalName(id, number, info.Jpeg), ["w"] = info.W, ["h"] = info.H, ["t"] = info.T };
                if (entry == null) entry = one;
                else (more ??= new JsonArray()).Put(one);
            }
            if (entry == null) continue;
            if (more != null) entry["more"] = more;
            pictures[id] = entry;
        }
        return "window.GRAVITAS_FINAL = " + J.Text(new JsonObject { ["v"] = 1, ["pictures"] = pictures }) + ";\n";
    }

    private void WriteManifest()
    {
        var finals = files.Where(p => p.Value.Pictures.Count > 0).Select(p => (p.Key, (IEnumerable<KeyValuePair<int, FinalInfo>>)p.Value.Pictures)).ToList();
        bool there = File.Exists(layout.Manifest);
        if (finals.Count == 0 && !there) return;   // nothing finished yet, and nothing to correct
        string text = ManifestOf(finals);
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

    /// <summary>
    /// records.json holds a record for each picture of the game, and for no other. The record of the main picture
    /// stands under the id of its asset, that of a further picture under "id.2", "id.3": the name of its file without
    /// the ending.
    /// </summary>
    private void SaveRecords()
    {
        JsonObject all = Records();
        foreach (string key in all.Select(p => p.Key).Where(key => Layout.ReadKey(key) is not { } k || !Has(k.Id, k.Number)).ToList()) all.Remove(key);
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

    /// <summary>The records as text, by asset and then by the number of the picture. Without further pictures that is the order of the ids.</summary>
    private static string RecordsText(string note, JsonObject pictures)
    {
        var sorted = new JsonObject();
        foreach ((string key, JsonNode? record) in pictures
                     .OrderBy(p => Layout.ReadKey(p.Key)?.Id ?? p.Key, StringComparer.Ordinal)
                     .ThenBy(p => Layout.ReadKey(p.Key)?.Number ?? 0)
                     .ThenBy(p => p.Key, StringComparer.Ordinal))
            sorted[key] = record?.DeepClone();
        return J.Text(new JsonObject { ["v"] = 1, ["note"] = note, ["pictures"] = sorted }, indented: true) + "\n";
    }

    private static string? ReadText(string file)
    {
        try { return File.ReadAllText(file, Encoding.UTF8).Replace("\r\n", "\n"); }
        catch (IOException) { return null; }
    }
}
