using System.Globalization;
using System.Security.Cryptography;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

public enum PlaceKind
{
    /// <summary>A picture of the game: picture <c>Number</c> of the thing <c>Id</c>.</summary>
    Game,

    /// <summary>A picture to choose from, kept beside the pictures of the thing <c>Id</c>. <c>Name</c> is its seed.</summary>
    Choice,

    /// <summary>A spare picture. <c>Name</c> is its name on the shelf.</summary>
    Spare,

    /// <summary>The removed folder of the thing <c>Id</c>. <c>Name</c> is what stands behind "__" in the file's name.</summary>
    Removed,
}

/// <summary>A place a picture can lie in.</summary>
public sealed record Place(PlaceKind In, string Id, int Number, string Name)
{
    public static Place Game(string id, int number) => new(PlaceKind.Game, id, number, "");
    public static Place Choice(string id, long seed) => new(PlaceKind.Choice, id, 0, seed.ToString(CultureInfo.InvariantCulture));
    public static Place Spare(string key) => new(PlaceKind.Spare, "", 0, key);
    public static Place Removed(string id, string name) => new(PlaceKind.Removed, id, 0, name);

    public JsonObject ToJson() => In switch
    {
        PlaceKind.Game => new JsonObject { ["in"] = "game", ["id"] = Id, ["n"] = Number },
        PlaceKind.Choice => new JsonObject { ["in"] = "choice", ["id"] = Id, ["seed"] = Name },
        PlaceKind.Spare => new JsonObject { ["in"] = "spare", ["key"] = Name },
        _ => new JsonObject { ["in"] = "removed", ["id"] = Id, ["name"] = Name },
    };

    public static Place? FromJson(JsonNode? node)
    {
        string id = node.Str("id") ?? "";
        return node.Str("in") switch
        {
            "game" when Layout.IsId(id) && J.AsWhole(node.At("n")) is { } n and >= 1 and <= Layout.MostPictures => Game(id, (int)n),
            "choice" when Layout.IsId(id) && long.TryParse(node.Str("seed"), NumberStyles.None, CultureInfo.InvariantCulture, out long seed) => Choice(id, seed),
            "spare" when node.Str("key") is { } key && Layout.ReadSpareKey(key) != null => Spare(key),
            "removed" when Layout.IsId(id) && node.Str("name") is { Length: > 0 } name && name.All(c => char.IsAsciiLetterOrDigit(c) || c == '-') => Removed(id, name),
            _ => null,
        };
    }
}

/// <summary>
/// One picture goes from one place to another. When a move is undone, "Entry" is what the shelf knew of the picture,
/// and "Record" its record, where the place it lies in now does not hold the whole of it (the removed folder).
/// </summary>
public sealed record Step(Place From, Place To, JsonObject? Entry = null, JsonObject? Record = null);

/// <summary>A picture on the shelf of spares, as its file and its entry in spares.json say.</summary>
public sealed record SpareInfo(string Key, string Class, string For, string Seed, Library.FinalInfo Info, bool HasOriginal, JsonObject? Entry)
{
    public JsonObject? Record => Entry.At("record") as JsonObject;
}

/// <summary>
/// A move was begun, and the last of it could not be done because a file is in use. Nothing is lost: the move is
/// written down, and it is finished at the next look at the folders.
/// </summary>
public sealed class UnfinishedMoveException(string message, Exception cause) : IOException(message, cause);

/// <summary>
/// Spare pictures, and every move of a picture from one place to another: set aside, given to another thing, taken
/// off the shelf, and each of these undone.
///
/// A move must survive an interruption at any moment, so it goes like this:
/// <list type="number">
/// <item>What the new places will hold is written into art/originals/moving/. Nothing else has changed; if the program
/// is stopped here, these copies are thrown away at the next move and the move has not happened.</item>
/// <item>art/originals/moving/move.json is written: every file and its new place, the changes to the lists, and the
/// old files that go. From here on the move happens, whatever comes between.</item>
/// <item>The new places are filled, then the lists are written (spares.json, records.json, manifest.js), and only then
/// the old files go. Every one of these steps can be done a second time without harm. If the program is stopped among
/// them, the next look at the folders does them again (<see cref="Settle"/>).</item>
/// </list>
/// </summary>
public sealed partial class Library
{
    private Dictionary<string, SpareInfo> spares = new(StringComparer.Ordinal);

    /// <summary>The shelf: every spare picture there is, by its name.</summary>
    public IReadOnlyDictionary<string, SpareInfo> Spares { get { lock (gate) { Look(); return spares; } } }

    /// <summary>The tests stop a move between two of its steps here, as if the program had been closed at that moment.</summary>
    internal Action<string>? Between { get; set; }

    /// <summary>Why a move that was begun is not finished yet, or null.</summary>
    public string? Unfinished { get; private set; }

    // ------------------------------------------------------------------ the shelf and its list

    private JsonObject? shelf;            // spares.json as it was last read whole
    private (long, long) shelfStamp;

    /// <summary>
    /// What is wrong with spares.json, or null. Other people write notes and suggestions into that file, so a file that
    /// does not read is never written over: the shelf shows what the files say, and nothing is moved until it reads.
    /// </summary>
    public string? ShelfProblem { get; private set; }

    private JsonObject ShelfFile()
    {
        (long, long) now = Stamp(layout.SpareList);
        if (shelf != null && now == shelfStamp) return shelf;
        shelfStamp = now;
        if (!File.Exists(layout.SpareList))
        {
            ShelfProblem = null;
            return shelf = new JsonObject();
        }
        if (J.ReadFile(layout.SpareList) is JsonObject read && read.At("spares") is null or JsonObject)
        {
            ShelfProblem = null;
            return shelf = read;
        }
        ShelfProblem = "The list of spare pictures (art/spare/spares.json) does not read as JSON, so no spare picture can be moved or noted at the moment. "
            + "A comma too many, or two versions of the file that a sync could not join, is the usual cause. Nothing is written over it. The pictures themselves are all there.";
        return shelf ??= new JsonObject();
    }

    private JsonObject ShelfEntries() => ShelfFile().At("spares") as JsonObject ?? [];

    private void MustReadShelf()
    {
        ShelfFile();
        if (ShelfProblem != null) throw new IOException(ShelfProblem);
    }

    /// <summary>
    /// Writes spares.json: the entries sorted by name, whatever else the file holds kept as it is. It is written as
    /// JSON.stringify(list, null, 2) writes it, so that a change by another hand and a change by the program do not
    /// make the whole file differ. An entry whose picture is gone goes with it.
    /// </summary>
    private void SaveShelf(JsonObject entries)
    {
        MustReadShelf();
        JsonObject before = ShelfFile();
        var sorted = new JsonObject();
        foreach ((string key, JsonNode? entry) in entries.OrderBy(p => p.Key, StringComparer.Ordinal))
            if (Layout.ReadSpareKey(key) != null && SparePath(key) != null) sorted[key] = entry?.DeepClone();
        var file = new JsonObject
        {
            ["v"] = 1,
            ["note"] = "Spare pictures: pictures of the game that were set aside and may suit another thing. Written by Gravitas Art Studio. The key is the path of the picture under art/spare, without its ending. "
                + "Others may write \"suggestions\" (a list of { \"id\": the thing it would suit, \"why\": the reason } or { \"newCard\": a name, \"does\": its rules, \"why\": the reason }); the page shows them. art/studio/README.md describes every field.",
        };
        foreach ((string key, JsonNode? value) in before) if (key is not ("v" or "note" or "spares")) file[key] = value?.DeepClone();
        file["spares"] = sorted;
        string text = J.Text(file, indented: true) + "\n";
        if (!File.Exists(layout.SpareList) && sorted.Count == 0) return;
        if (!File.Exists(layout.SpareList) || ReadText(layout.SpareList) != text) J.WriteFile(layout.SpareList, text);
        shelf = file;
        shelfStamp = Stamp(layout.SpareList);
    }

    /// <summary>The file of a spare: its PNG, or a JPEG of the first version. Null when there is none.</summary>
    public string? SparePath(string key)
    {
        string png = layout.SpareFile(key);
        if (File.Exists(png)) return png;
        string jpeg = layout.SpareFile(key, jpeg: true);
        return File.Exists(jpeg) ? jpeg : null;
    }

    private void ReadShelf(HashSet<string> leaving)
    {
        var found = new Dictionary<string, SpareInfo>(StringComparer.Ordinal);
        JsonObject entries = ShelfEntries();
        if (Directory.Exists(layout.Spare))
            foreach (string folder in Directory.GetDirectories(layout.Spare))
                foreach (string ending in new[] { "*.png", "*.jpg" })
                    foreach ((string kind, string file) in Under(folder, ending))
                    {
                        string key = Path.GetFileName(folder) + "/" + kind + "/" + Path.GetFileNameWithoutExtension(file);
                        if (leaving.Contains(file) || found.ContainsKey(key) || Layout.ReadSpareKey(key) is not { } name || InfoOf(file, jpeg: IsJpeg(file)) is not { } info) continue;
                        found[key] = new SpareInfo(key, name.Class, name.For, name.Seed, info, File.Exists(layout.SpareOriginalFile(key)), entries[key] as JsonObject);
                    }
        spares = found;
        if (ShelfPicture() is var picture && picture != lastShelf)
        {
            lastShelf = picture;
            ShelfVersion++;
        }
    }

    /// <summary>Rises whenever the shelf, its list or the moves were found changed.</summary>
    public int ShelfVersion { get; private set; } = 1;

    private string lastShelf = "";

    /// <summary>What of the shelf the page must be told when it changes.</summary>
    private string ShelfPicture() => $"{shelfStamp}|{ShelfProblem}|{Unfinished}|{Stamp(layout.Moves)}|"
        + string.Join(',', spares.Values.OrderBy(s => s.Key, StringComparer.Ordinal).Select(s => $"{s.Key}:{s.Info.T}:{s.HasOriginal}")) + "\n";

    /// <summary>The designer's words on a spare: the note, and the wish for a card of its own. Null leaves a field as it is.</summary>
    public void NoteSpare(string key, string name, string? note, bool? makeCard, string? makeCardNote)
    {
        lock (gate)
        {
            MustSettle();
            MustReadShelf();
            if (SparePath(key) is not { } file || InfoOf(file, IsJpeg(file)) is not { } info) throw new FileNotFoundException("That spare picture is no longer there.", layout.SpareFile(key));
            var entries = (JsonObject)ShelfEntries().DeepClone();
            JsonObject entry = entries[key] as JsonObject ?? NewEntry(key, info, name, "", new JsonObject(), null);
            if (note != null) entry["note"] = note;
            if (makeCard is { } wish) entry["makeCard"] = wish;
            if (makeCardNote != null) entry["makeCardNote"] = makeCardNote;
            if (entries[key] is null) entries[key] = entry;
            SaveShelf(entries);
            Scan();
        }
    }

    /// <summary>The entry of a spare. "carried" is an entry it had before (when a move is undone): its notes and suggestions come back.</summary>
    private static JsonObject NewEntry(string key, FinalInfo info, string name, string from, JsonObject record, JsonObject? carried)
    {
        (string cls, string paintedFor, _) = Layout.ReadSpareKey(key)!.Value;
        var entry = new JsonObject
        {
            ["file"] = key + (info.Jpeg ? ".jpg" : ".png"),
            ["for"] = paintedFor,
            ["name"] = name,
            ["class"] = cls,
            ["size"] = J.PairOf(info.W, info.H),
            ["setAside"] = DateTime.UtcNow.ToString("yyyy-MM-dd'T'HH:mm:ss'Z'", CultureInfo.InvariantCulture),
            ["from"] = from.Length > 0 ? from : paintedFor,
            ["note"] = "",
            ["makeCard"] = false,
            ["makeCardNote"] = "",
            ["suggestions"] = new JsonArray(),
        };
        if (carried != null)
            foreach ((string field, JsonNode? value) in carried)
                if (field is not ("file" or "for" or "class" or "size" or "record")) entry[field] = value?.DeepClone();
        entry["record"] = record;
        return entry;
    }

    /// <summary>A name on the shelf for a painting that no other spare has. A painting is named by what it was painted for and its seed.</summary>
    public string FreeSpareKey(string cls, string paintedFor, long? seed)
    {
        lock (gate)
        {
            string name = seed is { } known ? Name(known) : "unknown-" + DateTime.UtcNow.ToString("yyMMdd-HHmmss", CultureInfo.InvariantCulture);
            string key = Layout.SpareKey(cls, paintedFor, name);
            for (int n = 2; SparePath(key) != null; n++) key = Layout.SpareKey(cls, paintedFor, name + "-" + n);
            return key;
        }
    }

    /// <summary>A place in the removed folder of a thing for a painting. Its original and its picture lie there side by side under one name.</summary>
    public Place FreeRemoved(string id, long? seed)
    {
        lock (gate)
        {
            string first = seed is { } known ? Name(known) : "unknown-" + DateTime.UtcNow.ToString("yyMMdd-HHmmss", CultureInfo.InvariantCulture), name = first;
            for (int n = 2; RemovedFiles(id, name).Any(File.Exists); n++) name = first + "-" + n;
            return Place.Removed(id, name);
        }
    }

    private string[] RemovedFiles(string id, string name) =>
        [layout.RemovedFile(id, name, Layout.RemovedFinalPng), layout.RemovedFile(id, name, ".jpg"), layout.RemovedFile(id, name, ".png")];

    // ------------------------------------------------------------------ what lies in a place

    /// <summary>A picture where it lies: the file as the game shows it, its painted original (either may be missing), and its record.</summary>
    private sealed record Held(string? Kept, string? Original, JsonObject Record, JsonObject? Entry)
    {
        public long? Seed => J.AsWhole(Record.At("seed"));
        public string For => Record.Str("for") ?? "";
    }

    private Held? Hold(Place place)
    {
        static string? There(string file) => File.Exists(file) ? file : null;
        string? kept, original;
        JsonObject? record, entry = null;
        string paintedFor = place.Id;
        switch (place.In)
        {
            case PlaceKind.Game:
                kept = FinalPath(place.Id, place.Number);
                original = There(layout.OriginalFile(place.Id, place.Number));
                record = Records()[Layout.Key(place.Id, place.Number)] as JsonObject;
                if (kept == null) return null;
                break;
            case PlaceKind.Choice:
                kept = null;
                original = There(layout.CandidateFile(place.Id, long.Parse(place.Name, CultureInfo.InvariantCulture)));
                record = LocalRecords().At(place.Id).At(place.Name) as JsonObject;
                break;
            case PlaceKind.Spare:
                kept = SparePath(place.Name);
                original = There(layout.SpareOriginalFile(place.Name));
                entry = ShelfEntries()[place.Name] as JsonObject;
                record = entry.At("record") as JsonObject;
                paintedFor = Layout.ReadSpareKey(place.Name)!.Value.For;
                if (kept == null) return null;
                break;
            default:
                string[] files = RemovedFiles(place.Id, place.Name);
                kept = There(files[0]) ?? There(files[1]);
                original = There(files[2]);
                record = LocalRecords().At(place.Id).At(place.Name.Split('-')[0]) as JsonObject;
                break;
        }
        if (kept == null && original == null) return null;
        record = record?.DeepClone() as JsonObject ?? new JsonObject();
        // What the name of the file says, where no record does.
        if (record["seed"] == null && place.In != PlaceKind.Game
            && long.TryParse((place.In == PlaceKind.Spare ? Layout.ReadSpareKey(place.Name)!.Value.Seed : place.Name).Split('-')[0], NumberStyles.None, CultureInfo.InvariantCulture, out long seed)) record["seed"] = seed;
        // A record of the first version names no thing: its picture was painted for the one it belongs to.
        if (string.IsNullOrEmpty(record.Str("for"))) record["for"] = paintedFor;
        return new Held(kept, original, record, entry);
    }

    /// <summary>What a picture was painted for, and its seed, where it lies now. Null when there is none in that place.</summary>
    public (string For, long? Seed, JsonObject Record)? PaintingAt(Place place)
    {
        lock (gate) return Hold(place) is { } held ? (held.For, held.Seed, held.Record) : null;
    }

    // ------------------------------------------------------------------ a move

    /// <summary>
    /// Moves pictures between places, all of them or none. The places they go to must be free, or left by another
    /// picture of the same move. A picture that goes into the game or on the shelf is cut from its original for the
    /// shape it needs there; without its original on this computer it goes as it is. Says the number of the move, by
    /// which it can be undone.
    /// </summary>
    /// <param name="said">What the move was, in words, for the list of moves on the page.</param>
    /// <param name="undoes">The number of the move this one takes back, or 0. Such a move is not itself noted.</param>
    public int Transfer(IReadOnlyList<Step> steps, StudioData data, string said, int undoes = 0)
    {
        lock (gate)
        {
            MustSettle();
            MustReadShelf();
            if (steps.Select(s => s.To).Distinct().Count() != steps.Count) throw new InvalidOperationException("Two pictures cannot go to one place.");
            foreach (Step step in steps)
                if (!steps.Any(s => s.From == step.To) && Hold(step.To) != null) throw new IOException("There is a picture in that place already.");
            List<Held> held = steps.Select(s => Hold(s.From) ?? throw new FileNotFoundException("That picture is no longer there."))
                .Select((h, i) => steps[i].Record is { } whole ? h with { Record = (JsonObject)whole.DeepClone() } : h).ToList();

            ThrowAwayStaged();
            var files = new List<(byte[] Bytes, string To)>();
            var leaving = new HashSet<string>(StringComparer.Ordinal);
            JsonObject final = [], onShelf = [];
            var local = new JsonArray();
            var noted = new JsonArray();
            // First what the old places lose, then what the new ones get: a place can be both.
            foreach (Step step in steps)
            {
                if (step.From.In == PlaceKind.Game) final[Layout.Key(step.From.Id, step.From.Number)] = null;
                if (step.From.In == PlaceKind.Spare) onShelf[step.From.Name] = null;
            }
            for (int i = 0; i < steps.Count; i++)
            {
                (Step step, Held h) = (steps[i], held[i]);
                (byte[]? kept, FinalInfo info, JsonObject record) = Cook(step, h, data);
                byte[]? original = h.Original == null ? null : File.ReadAllBytes(h.Original);
                foreach (string? file in new[] { h.Kept, h.Original }) if (file != null) leaving.Add(file);
                switch (step.To.In)
                {
                    case PlaceKind.Game:
                        (string id, int number) = (step.To.Id, step.To.Number);
                        string stray = layout.OriginalFile(id, number);
                        // An original without its picture is left over from a picture someone deleted by hand: it is put away.
                        if (File.Exists(stray) && !held.Any(o => o.Original == stray)) PutAway(stray, id, SeedName(id, number));
                        files.Add((kept!, layout.FinalFile(id, number, info.Jpeg)));
                        if (original != null) files.Add((original, stray));
                        final[Layout.Key(id, number)] = record;
                        break;
                    case PlaceKind.Choice:
                        files.Add((original ?? throw new FileNotFoundException("The painted original of this picture is not on this computer."), layout.CandidateFile(step.To.Id, long.Parse(step.To.Name, CultureInfo.InvariantCulture))));
                        local.Put(new JsonObject { ["id"] = step.To.Id, ["seed"] = step.To.Name, ["record"] = record });
                        break;
                    case PlaceKind.Spare:
                        string key = step.To.Name, paintedFor = Layout.ReadSpareKey(key)!.Value.For;
                        files.Add((kept!, layout.SpareFile(key, info.Jpeg)));
                        if (original != null) files.Add((original, layout.SpareOriginalFile(key)));
                        onShelf[key] = NewEntry(key, info, data.Find(paintedFor)?.Name ?? paintedFor, step.From.Id, record, step.Entry);
                        break;
                    case PlaceKind.Removed:
                        string[] there = RemovedFiles(step.To.Id, step.To.Name);
                        if (kept != null) files.Add((kept, info.Jpeg ? there[1] : there[0]));
                        if (original != null) files.Add((original, there[2]));
                        // What it was painted with is noted beside the originals, so that a picture in the removed folder can still be made again.
                        if (h.Seed is { } known && LocalRecords().At(step.To.Id).At(Name(known)) == null) local.Put(new JsonObject { ["id"] = step.To.Id, ["seed"] = Name(known), ["record"] = record });
                        break;
                }
                var line = new JsonObject { ["from"] = step.From.ToJson(), ["to"] = step.To.ToJson(), ["for"] = h.For, ["seed"] = h.Seed, ["t"] = info.T };
                if (h.Entry != null)
                {
                    var entry = (JsonObject)h.Entry.DeepClone();
                    entry.Remove("record");   // the record goes with the picture
                    line["entry"] = entry;
                }
                // The records beside the originals know what a picture was painted with, not how it was cut for the game.
                if (step.To.In == PlaceKind.Removed) line["record"] = h.Record.DeepClone();
                noted.Put(line);
            }
            leaving.ExceptWith(files.Select(f => f.To));

            // The free places are filled first, and those another picture of the move leaves only then: so that picture
            // lies in its new place before its old one is written over.
            files = files.OrderBy(f => File.Exists(f.To)).ToList();
            var staged = new JsonArray();
            for (int i = 0; i < files.Count; i++)
            {
                string name = i.ToString(CultureInfo.InvariantCulture) + ".writing";
                Between?.Invoke("before copy " + i);
                WriteThrough(Path.Combine(layout.Moving, name), files[i].Bytes);
                staged.Put(new JsonObject { ["staged"] = name, ["to"] = layout.Inside(files[i].To) });
            }
            var goes = new JsonArray();
            foreach (string file in leaving.Order(StringComparer.Ordinal)) goes.Put(layout.Inside(file));
            int next = (int)(J.AsWhole(MovesFile().At("next")) ?? 1);
            var move = new JsonObject
            {
                ["v"] = 1,
                ["note"] = "A picture changes its place. Gravitas Art Studio finishes this at its next look at the folders if it was stopped here.",
                ["files"] = staged, ["leaving"] = goes, ["final"] = final, ["local"] = local, ["spares"] = onShelf,
                ["move"] = undoes > 0 ? null : new JsonObject { ["n"] = next, ["when"] = DateTime.UtcNow.ToString("yyyy-MM-dd'T'HH:mm:ss'Z'", CultureInfo.InvariantCulture), ["said"] = said, ["steps"] = noted },
                ["undone"] = undoes,
            };
            Between?.Invoke("before the note");
            WriteThrough(layout.MoveNow, System.Text.Encoding.UTF8.GetBytes(J.Text(move, indented: true) + "\n"));
            try
            {
                Apply(move);
                Unfinished = null;
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException)
            {
                Unfinished = "A picture is being moved, and a file of it is in use by another program: " + e.Message + " The program finishes the move by itself as soon as the file is free. Nothing is lost.";
                throw new UnfinishedMoveException(Unfinished, e);
            }
            return undoes > 0 ? 0 : next;
        }
    }

    /// <summary>
    /// What a picture is in its new place: the bytes of its file, its size, and its record. In the game and on the
    /// shelf it is cut from its original where that gives another picture than the one there is; in every other case
    /// the file goes as it is, to the byte.
    /// </summary>
    private (byte[]? Kept, FinalInfo Info, JsonObject Record) Cook(Step step, Held h, StudioData data)
    {
        JsonObject record = (JsonObject)h.Record.DeepClone();
        (Place from, Place to) = (step.From, step.To);
        FinalInfo? now = h.Kept == null ? null : InfoOf(h.Kept, IsJpeg(h.Kept)) ?? throw new IOException("The picture does not read: " + layout.Inside(h.Kept));
        (byte[]?, FinalInfo, JsonObject) AsItIs() => (h.Kept == null ? null : File.ReadAllBytes(h.Kept), now ?? new FinalInfo(0, 0, 0), record);
        if (to.In is PlaceKind.Choice or PlaceKind.Removed) return AsItIs();

        PictureClass? ClassAt(Place place) => place.In == PlaceKind.Spare
            ? data.Style?.Classes.GetValueOrDefault(Layout.ReadSpareKey(place.Name)!.Value.Class)
            : data.Find(place.Id) is { } asset ? data.ClassOf(asset) : null;
        PictureClass? cls = ClassAt(to);
        // Two pictures of one thing change places: nothing about them changes.
        bool within = from.In == PlaceKind.Game && to.In == PlaceKind.Game && from.Id == to.Id;
        if (now != null && (within || h.Original == null || cls == null)) return AsItIs();
        if (h.Original == null || cls == null) throw new FileNotFoundException("The painted original of this picture is not on this computer.");

        bool fit = to.In == PlaceKind.Game && PaintedForAnother(record, to.Id);
        if (now is { Jpeg: false } && (ClassAt(from)?.Inset ?? cls.Inset) == cls.Inset && Pictures.SizeOf(h.Original) is { } painted
            && (now.W, now.H) == (fit ? (cls.KeepW, cls.KeepH) : Pictures.KeepSize(cls, painted.W, painted.H))) return AsItIs();

        bool whole = record.Flag("whole");
        // The frame that was cut the first time is cut again. A picture to choose from has not been looked at for one yet.
        Cut? same = whole ? default(Cut) : record.At("cut") != null ? Cut.FromJson(record.At("cut")) : null;
        Pictures.Made made = Pictures.MakeFinal(File.ReadAllBytes(h.Original), cls, whole ? null : data.Style?.Trim, same, fit, record.Flag("hand"));
        Note(record, made, whole);
        return (made.Png, new FinalInfo(NumberOf(made.Png), made.W, made.H, Jpeg: false, made.Png.Length), record);
    }

    private static long NumberOf(byte[] file)
    {
        byte[] hash = SHA256.HashData(file);
        long t = 0;
        for (int i = 0; i < 6; i++) t = (t << 8) | hash[i];
        return t;
    }

    /// <summary>
    /// The part of a move that happens once it is written down: the new places are filled, the lists are written, and
    /// then the old files go. Done a second time it changes nothing more.
    /// </summary>
    private void Apply(JsonObject move)
    {
        MustReadShelf();
        List<(string Staged, string To)> files = [];
        foreach (JsonNode? row in move.At("files") as JsonArray ?? [])
            if (row.Str("staged") is { } name && row.Str("to") is { } to) files.Add((Path.Combine(layout.Moving, Path.GetFileName(name)), OfRepo(to)));
        // Someone has taken the copies away and the new places are empty: then the old files stay, and the move has not happened.
        if (files.Any(f => !File.Exists(f.Staged) && !File.Exists(f.To)))
        {
            ThrowAwayStaged();
            return;
        }
        foreach ((string staged, string to) in files)
        {
            Between?.Invoke("before filling " + layout.Inside(to));
            if (File.Exists(staged))
            {
                Directory.CreateDirectory(Path.GetDirectoryName(to)!);
                Patiently(() => File.Move(staged, to, overwrite: true));
            }
            seen.Remove(to);
        }

        Between?.Invoke("before the lists");
        if (move.At("spares") is JsonObject { Count: > 0 } onShelf)
        {
            JsonObject entries = ShelfEntries();
            var all = new JsonObject();
            foreach ((string key, JsonNode? entry) in entries) if (!onShelf.ContainsKey(key)) all[key] = entry?.DeepClone();
            foreach ((string key, JsonNode? entry) in onShelf) if (entry != null) all[key] = entry.DeepClone();
            SaveShelf(all);
        }
        Between?.Invoke("between the lists");
        if (move.At("local") is JsonArray { Count: > 0 } local)
        {
            foreach (JsonNode? row in local)
                if (row.Str("id") is { } id && row.Str("seed") is { } seed)
                {
                    LocalRecords()[id] ??= new JsonObject();
                    LocalRecords()[id]![seed] = row.At("record")?.DeepClone();
                }
            SaveLocalRecords();
        }
        foreach ((string key, JsonNode? record) in move.At("final") as JsonObject ?? [])
            if (record == null) Records().Remove(key);
            else Records()[key] = record.DeepClone();
        var leaving = new HashSet<string>(StringComparer.Ordinal);
        foreach (JsonNode? row in move.At("leaving") as JsonArray ?? []) if (J.AsText(row) is { } file) leaving.Add(OfRepo(file));
        ReadFolders(leaving);   // writes manifest.js and records.json as they are without the old files

        foreach (string file in leaving)
        {
            Between?.Invoke("before removing " + layout.Inside(file));
            Patiently(() => File.Delete(file));
            seen.Remove(file);
        }

        Between?.Invoke("before the list of moves");
        NoteMove(move.At("move") as JsonObject, (int)(J.AsWhole(move.At("undone")) ?? 0));
        Between?.Invoke("before the end");
        Patiently(() => File.Delete(layout.MoveNow));
        ThrowAwayStaged();
        ReadFolders([]);
    }

    /// <summary>
    /// Finishes a move that was begun and not finished. Says whether the way is free: false when a file of it is
    /// still in use, and then the next look tries again.
    /// </summary>
    private bool Settle()
    {
        if (!File.Exists(layout.MoveNow))
        {
            Unfinished = null;
            return true;
        }
        try
        {
            if (J.ReadFile(layout.MoveNow) is JsonObject move) Apply(move);
            else ThrowAwayStaged();
            Unfinished = null;
            return true;
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException)
        {
            Unfinished = "A picture is being moved, and the move is not finished: " + e.Message + " The program finishes it by itself as soon as it can. Nothing is lost.";
            return false;
        }
    }

    private void MustSettle()
    {
        if (!Settle()) throw new IOException(Unfinished);
    }

    /// <summary>A path of a note of the program, which names a file from the repository's root. Only the folders of the pictures are ever meant.</summary>
    private string OfRepo(string inside)
    {
        string file = Path.GetFullPath(Path.Combine([layout.Repo, .. inside.Split('/')]));
        foreach (string folder in new[] { layout.Final, layout.Spare, layout.Originals })
            if (file.StartsWith(folder + Path.DirectorySeparatorChar, StringComparison.Ordinal)) return file;
        throw new IOException("A note of the program names a file outside the folders of the pictures: " + inside);
    }

    private void ThrowAwayStaged()
    {
        try { if (Directory.Exists(layout.Moving)) Directory.Delete(layout.Moving, recursive: true); }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }

    /// <summary>Writes a file and does not go on before the disk has it.</summary>
    private static void WriteThrough(string path, byte[] bytes)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        string beside = path.EndsWith(".writing", StringComparison.Ordinal) ? path : path + ".writing";
        using (var file = new FileStream(beside, FileMode.Create, FileAccess.Write))
        {
            file.Write(bytes);
            file.Flush(flushToDisk: true);
        }
        if (beside != path) File.Move(beside, path, overwrite: true);
    }

    /// <summary>On Windows a file cannot be moved or removed while another program reads it. That usually lasts a moment only.</summary>
    private static void Patiently(Action act)
    {
        for (int i = 1; ; i++)
        {
            try { act(); return; }
            catch (Exception e) when (i < 6 && e is (IOException or UnauthorizedAccessException)) { Thread.Sleep(30 * i); }
        }
    }

    // ------------------------------------------------------------------ the moves that were made, and how one is undone

    /// <summary>So many moves are remembered. Older ones can no longer be undone from the page; nothing of theirs is lost.</summary>
    private const int MovesKept = 1000;

    private JsonObject? moves;
    private (long, long) movesStamp;

    private JsonObject MovesFile()
    {
        (long, long) now = Stamp(layout.Moves);
        if (moves == null || now != movesStamp)
        {
            moves = J.ReadFile(layout.Moves) as JsonObject ?? new JsonObject();
            movesStamp = now;
        }
        return moves;
    }

    /// <summary>The moves that were made on this computer and not undone, the last one first.</summary>
    public IReadOnlyList<JsonObject> MovesMade
    {
        get { lock (gate) return (MovesFile().At("moves") as JsonArray ?? []).OfType<JsonObject>().Reverse().ToList(); }
    }

    private void NoteMove(JsonObject? move, int undone)
    {
        if (move == null && undone == 0) return;
        long number = J.AsWhole(move.At("n")) ?? 0;
        var kept = new JsonArray();
        List<JsonObject> before = (MovesFile().At("moves") as JsonArray ?? []).OfType<JsonObject>()
            .Where(m => J.AsWhole(m.At("n")) is { } n && n != number && n != undone).ToList();
        foreach (JsonObject one in before.Skip(Math.Max(0, before.Count - MovesKept + 1))) kept.Put(one.DeepClone());
        if (move != null) kept.Put(move.DeepClone());
        moves = new JsonObject
        {
            ["v"] = 1,
            ["note"] = "The moves of pictures made on the page (set aside, given to another thing, taken off the shelf), so that each can be undone. Written by Gravitas Art Studio.",
            ["next"] = Math.Max(J.AsWhole(MovesFile().At("next")) ?? 1, number + 1),
            ["moves"] = kept,
        };
        J.WriteFile(layout.Moves, J.Text(moves, indented: true) + "\n");
        movesStamp = Stamp(layout.Moves);
    }

    public enum Hindrance { None, Gone, Taken, NoOriginal }

    /// <summary>
    /// Whether a move can be undone: every picture of it still lies where the move put it, and the place it came from
    /// is free. When not, what stands in the way, and where.
    /// </summary>
    public (Hindrance What, Place? Where) HinderedBy(JsonObject move)
    {
        lock (gate)
        {
            if (StepsOf(move) is not { Count: > 0 } steps) return (Hindrance.Gone, null);
            foreach ((Step step, string paintedFor, long? seed, long t) in steps)
            {
                if (Hold(step.To) is not { } held) return (Hindrance.Gone, step.To);
                bool same = seed != null ? held.Seed == seed && held.For == paintedFor
                    : held.Kept != null && InfoOf(held.Kept, IsJpeg(held.Kept))?.T == t;
                if (!same) return (Hindrance.Gone, step.To);
                if (Hold(step.From) != null && !steps.Any(s => s.Step.To == step.From)) return (Hindrance.Taken, step.From);
                if (step.From.In == PlaceKind.Choice && held.Original == null) return (Hindrance.NoOriginal, step.From);
            }
            return (Hindrance.None, null);
        }
    }

    /// <summary>The steps that take a move back.</summary>
    public List<Step> Back(JsonObject move)
    {
        lock (gate) return StepsOf(move).Select(s => new Step(s.Step.To, s.Step.From, s.Step.Entry, s.Step.Record)).ToList();
    }

    private static List<(Step Step, string For, long? Seed, long T)> StepsOf(JsonObject move)
    {
        var steps = new List<(Step, string, long?, long)>();
        foreach (JsonNode? row in move.At("steps") as JsonArray ?? [])
        {
            if (Place.FromJson(row.At("from")) is not { } from || Place.FromJson(row.At("to")) is not { } to) return [];
            steps.Add((new Step(from, to, row.At("entry") as JsonObject, row.At("record") as JsonObject), row.Str("for") ?? "", J.AsWhole(row.At("seed")), J.AsWhole(row.At("t")) ?? 0));
        }
        return steps;
    }
}
