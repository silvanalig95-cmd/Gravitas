using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// Spare pictures: a picture is set aside from its thing, kept on a shelf, and given to another thing. What the page
/// shows of it, and its buttons. Library.Moves.cs moves the files.
/// </summary>
public sealed partial class Studio
{
    private const int FitsShown = 6, MovesShown = 12;

    private Matching? matching;
    private Matching Matching => matching ??= new Matching(data);

    /// <summary>A picture that can be set aside or given away, wherever it lies.</summary>
    /// <param name="Place">Where it lies.</param>
    /// <param name="Class">The class it counts as: that of its spare's name, or of the thing it belongs to.</param>
    /// <param name="For">The thing it was painted for.</param>
    /// <param name="W">The width it was painted at, or of its file where no record says that.</param>
    /// <param name="H">The height.</param>
    private sealed record Source(Place Place, string Class, string For, long? Seed, JsonObject Record, int W, int H);

    /// <summary>A picture as a button names it: a spare by its name, a picture of the game by its thing and number, one to choose from by its seed.</summary>
    private Source? SourceOf(string key, string id, int number, long? seed)
    {
        Place place;
        string cls;
        string? file;
        if (key.Length > 0)
        {
            if (!library.Spares.TryGetValue(key, out SpareInfo? spare)) return null;
            (place, cls, file) = (Place.Spare(key), spare.Class, library.SparePath(key));
        }
        else
        {
            if (data.Find(id) is not { } asset) return null;
            Library.Files files = library.Of(id);
            cls = asset.Class;
            if (seed is { } given)
            {
                if (!files.Candidates.Contains(given)) return null;
                (place, file) = (Place.Choice(id, given), layout.CandidateFile(id, given));
            }
            else
            {
                if (number <= 0) number = files.Main;
                if (!files.Pictures.ContainsKey(number)) return null;
                (place, file) = (Place.Game(id, number), library.FinalPath(id, number));
            }
        }
        if (library.PaintingAt(place) is not { } painting || file == null) return null;
        (int w, int h) = J.Pair(painting.Record.At("original")) ?? Pictures.SizeOf(file) ?? (0, 0);
        return new Source(place, cls, painting.For, painting.Seed, painting.Record, w, h);
    }

    /// <summary>
    /// The classes whose things may get a picture: its own (that of the thing it lies with and of the one it was painted
    /// for), and every other one that paints in the same shape. A picture in another shape would lose too much of itself.
    /// </summary>
    private List<string> ClassesFor(Source source)
    {
        string? painted = data.Find(source.For)?.Class;
        return data.Style?.Classes.Values.Where(c => c.Id == source.Class || c.Id == painted || Pictures.SameShape(source.W, source.H, c.PaintW, c.PaintH))
            .OrderByDescending(c => c.Id == source.Class).Select(c => c.Id).Where(c => data.Assets.Any(a => a.Class == c)).ToList() ?? [];
    }

    /// <summary>One plain line on the kinds of picture that are not offered, or null when all are.</summary>
    private string? NotOffered(List<string> offered)
    {
        List<string> others = data.Assets.Select(a => a.Class).Distinct().Where(c => !offered.Contains(c)).Select(ClassName).ToList();
        return others.Count == 0 ? null : $"Not offered: {Matching.Listed(others)}. Their pictures have another shape.";
    }

    /// <summary>A class in two or three words. The labels of style.json say more than fits into a sentence.</summary>
    private string ClassName(string cls) => cls switch
    {
        "card" => "cards",
        "item" => "gear",
        "follower" => "followers",
        "figure" => "characters and enemies",
        "place" => "places",
        "background" => "fight grounds",
        "person" => "people",
        "scene" => "events and sites",
        "screen" => "full screens",
        _ => data.Style?.Classes.GetValueOrDefault(cls)?.Label ?? cls,
    };

    private string NameOf(string id) => data.Find(id)?.Name ?? id;

    /// <summary>The name of the thing a picture was painted for, when that is another one than the thing it belongs to.</summary>
    private string? PaintedForName(JsonNode? record, string id) => Library.PaintedForAnother(record, id) ? NameOf(record.Str("for")!) : null;

    // ------------------------------------------------------------------ what the page shows

    /// <summary>
    /// The shelf in the state the page asks for each second: how many spares there are, what their files take, a
    /// number that changes when the shelf does, and what is wrong with it.
    /// </summary>
    private JsonObject SpareStateJson() => new()
    {
        ["count"] = library.Spares.Count,
        ["bytes"] = library.Spares.Values.Sum(s => s.Info.Bytes),
        ["v"] = library.ShelfVersion,
        ["problem"] = library.ShelfProblem,
        ["unfinished"] = library.Unfinished,
    };

    /// <summary>The whole shelf, the picture set aside last first, and the last moves with whether each can be undone.</summary>
    public string SparesJson()
    {
        lock (gate)
        {
            Refresh();
            var spares = new JsonArray();
            foreach (SpareInfo spare in library.Spares.Values.OrderByDescending(s => s.Entry.Str("setAside") ?? "", StringComparer.Ordinal).ThenBy(s => s.Key, StringComparer.Ordinal))
                spares.Put(SpareRow(spare));
            var moves = new JsonArray();
            foreach (JsonObject move in library.MovesMade.Take(MovesShown))
                moves.Put(new JsonObject { ["n"] = move.At("n")?.DeepClone(), ["when"] = move.Str("when"), ["said"] = move.Str("said"), ["not"] = Hindered(move) });
            return J.Text(new JsonObject { ["v"] = library.ShelfVersion, ["spares"] = spares, ["moves"] = moves });
        }
    }

    private JsonObject SpareRow(SpareInfo spare)
    {
        JsonObject? entry = spare.Entry;
        return new JsonObject
        {
            ["key"] = spare.Key,
            ["for"] = spare.For,
            ["name"] = data.Find(spare.For)?.Name ?? (entry.Str("name") is { Length: > 0 } name ? name : spare.For),
            ["class"] = spare.Class,
            ["t"] = spare.Info.T, ["w"] = spare.Info.W, ["h"] = spare.Info.H, ["bytes"] = spare.Info.Bytes,
            ["note"] = entry.Str("note") ?? "",
            ["makeCard"] = entry.Flag("makeCard"),
            ["makeCardNote"] = entry.Str("makeCardNote") ?? "",
            // How many suggestions someone else has written into the file for it.
            ["suggested"] = (entry.At("suggestions") as JsonArray)?.OfType<JsonObject>().Count() ?? 0,
        };
    }

    /// <summary>One spare in full: what its record says, what it could fit, and what others have suggested for it.</summary>
    public string? SpareJson(string key)
    {
        lock (gate)
        {
            Refresh();
            if (!library.Spares.TryGetValue(key, out SpareInfo? spare) || SourceOf(key, "", 0, null) is not { } source) return null;
            JsonObject o = SpareRow(spare), record = source.Record;
            string from = spare.Entry.Str("from") ?? "";
            o["file"] = layout.Inside(library.SparePath(key)!);
            o["setAside"] = spare.Entry.Str("setAside");
            // Where it was in use last, when that is not the thing it was painted for.
            o["fromName"] = from.Length > 0 && from != spare.For ? NameOf(from) : null;
            o["known"] = data.Knows(spare.For);
            o["seed"] = source.Seed;
            o["painted"] = record.Str("painted");
            o["strength"] = record.At("loraStrength")?.DeepClone();
            o["hasOriginal"] = spare.HasOriginal;
            o["original"] = record.At("original")?.DeepClone();
            o["kept"] = record.At("kept")?.DeepClone();
            o["subject"] = record.Str("subject") ?? "";
            o["setting"] = record.Str("setting") ?? "";
            o["mood"] = record.Str("mood") ?? "";
            o["shot"] = record.Str("shot") is { } shot ? data.Style?.Classes.GetValueOrDefault(spare.Class)?.ShotOf(shot)?.Label ?? shot : null;
            List<string> offered = ClassesFor(source);
            o["not"] = NotOffered(offered);
            o["fits"] = FitsJson(source, offered);
            o["suggestions"] = SuggestionsJson(spare.Entry.At("suggestions") as JsonArray, offered);
            return J.Text(o);
        }
    }

    /// <summary>
    /// What a picture may be given to, for the sheet that asks for it: the classes that are offered, the line on those
    /// that are not, and what it could fit. The page has the list of things and finds in it by name.
    /// </summary>
    public string? GiveJson(string key, string id, int number, long? seed)
    {
        lock (gate)
        {
            Refresh();
            if (SourceOf(key, id, number, seed) is not { } source) return null;
            List<string> offered = ClassesFor(source);
            var classes = new JsonArray();
            foreach (string cls in offered) classes.Put(cls);
            return J.Text(new JsonObject { ["classes"] = classes, ["not"] = NotOffered(offered), ["for"] = source.For, ["name"] = NameOf(source.For), ["fits"] = FitsJson(source, offered) });
        }
    }

    /// <summary>Up to six things a picture could fit. One without a picture counts half as much again; one of another class, a little over half.</summary>
    private JsonArray FitsJson(Source source, List<string> offered)
    {
        IEnumerable<(Asset, double)> asked = data.Assets
            .Where(a => offered.Contains(a.Class) && a.Id != source.For && a.Id != source.Place.Id && a.Id != LastWith(source))
            .Select(a => (a, FitFactor(a, source.Class)));
        var fits = new JsonArray();
        foreach (Fit fit in Matching.For(source.Record, source.For, NoteOn(source), asked, FitsShown)) fits.Put(AboutThing(fit.Asset, fit.Why));
        return fits;
    }

    private double FitFactor(Asset asset, string cls) => (library.Of(asset.Id).Final == null ? 1.5 : 1) * (asset.Class == cls ? 1 : .6);

    /// <summary>The designer took the picture away from this thing: it is not suggested to go back there.</summary>
    private string? LastWith(Source source) => source.Place.In == PlaceKind.Spare && library.Spares.TryGetValue(source.Place.Name, out SpareInfo? spare) ? spare.Entry.Str("from") : null;

    /// <summary>What the designer wrote about a spare says what is on it better than its prompt does.</summary>
    private string? NoteOn(Source source) => source.Place.In == PlaceKind.Spare && library.Spares.TryGetValue(source.Place.Name, out SpareInfo? spare)
        ? spare.Entry.Str("note") + " " + spare.Entry.Str("makeCardNote") : null;

    private JsonObject AboutThing(Asset asset, string why) => new()
    {
        ["id"] = asset.Id, ["name"] = asset.Name, ["group"] = data.Groups.FirstOrDefault(g => g.Id == asset.Group)?.Label ?? asset.Group, ["why"] = why,
    };

    /// <summary>
    /// What others wrote into spares.json for this picture: a thing it would suit, or a new card. The page shows their
    /// words apart from the program's own. What the file says and the program does not understand is passed over.
    /// </summary>
    private JsonArray SuggestionsJson(JsonArray? written, List<string> offered)
    {
        static string Short(string? text) => text == null ? "" : text.Length > 600 ? text[..600] + " ..." : text;
        var shown = new JsonArray();
        foreach (JsonObject one in written?.OfType<JsonObject>() ?? [])
        {
            if (one.Str("id") is { Length: > 0 } id)
            {
                if (data.Find(id) is not { } asset) shown.Put(new JsonObject { ["name"] = Short(id), ["why"] = Short(one.Str("why")), ["not"] = "There is no such thing in the list of pictures." });
                else
                {
                    JsonObject row = AboutThing(asset, Short(one.Str("why")));
                    if (!offered.Contains(asset.Class)) row["not"] = "Its pictures have another shape, so it cannot take this one.";
                    shown.Put(row);
                }
            }
            else if (one.Str("newCard") is { Length: > 0 } card)
                shown.Put(new JsonObject { ["newCard"] = Short(card), ["does"] = Short(one.Str("does")), ["why"] = Short(one.Str("why")) });
        }
        return shown;
    }

    /// <summary>
    /// For a thing without a picture: the spares it may take that could suit it, those first that someone else has
    /// suggested for it, and how many spares it may take altogether.
    /// </summary>
    private void AddSparesFor(Asset asset, JsonObject o)
    {
        var found = new List<(double Score, JsonObject Row)>();
        int may = 0;
        foreach (SpareInfo spare in library.Spares.Values)
        {
            if (SourceOf(spare.Key, "", 0, null) is not { } source || !ClassesFor(source).Contains(asset.Class)) continue;
            may++;
            JsonObject? told = (spare.Entry.At("suggestions") as JsonArray)?.OfType<JsonObject>().FirstOrDefault(s => s.Str("id") == asset.Id);
            Fit? fit = spare.For == asset.Id || spare.Entry.Str("from") == asset.Id ? null
                : Matching.For(source.Record, source.For, NoteOn(source), [(asset, asset.Class == spare.Class ? 1 : .6)], 1).FirstOrDefault();
            if (fit == null && told == null) continue;
            JsonObject row = SpareRow(spare);
            row["why"] = fit == null ? "" : fit.Shared.Count == 0 ? fit.Why : $"Both speak of {Matching.Listed(fit.Shared.Select(w => $"\"{w}\"").ToList())}";
            row["told"] = told?.Str("why");
            found.Add(((fit?.Score ?? 0) + (told != null ? 10 : 0), row));
        }
        var rows = new JsonArray();
        foreach ((_, JsonObject row) in found.OrderByDescending(f => f.Score).ThenBy(f => f.Row.Str("key"), StringComparer.Ordinal).Take(FitsShown)) rows.Put(row);
        o["spares"] = rows;
        o["sparesOfKind"] = may;
    }

    /// <summary>The path of a spare's file for the page, or null. Kind: spare, or spare-original.</summary>
    public string? SpareFile(string kind, string key)
    {
        lock (gate)
        {
            if (Layout.ReadSpareKey(key) == null) return null;
            return kind switch { "spare" => library.SparePath(key), "spare-original" => layout.SpareOriginalFile(key), _ => null };
        }
    }

    // ------------------------------------------------------------------ the buttons

    private static readonly Said NotThere = new(false, "That picture is no longer there.");

    /// <summary>
    /// "Set aside as spare": a picture of the game, or one to choose from (named by its seed), leaves its thing and goes
    /// to the shelf. "use" names a picture to choose from that takes its place in the same step. When the main picture
    /// of several is set aside and nothing takes its place, the next one becomes the main picture.
    /// </summary>
    public Said SetAside(string id, int number, long? seed, long? use)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (data.Find(id) is not { } asset) return Unknown;
            if (SourceOf("", id, number, seed) is not { } source) return NotThere;
            Library.Files files = library.Of(id);
            var steps = new List<Step> { new(source.Place, OnShelf(source)) };
            string then = "";
            if (source.Place.In == PlaceKind.Game)
            {
                int left = files.Pictures.Count - 1;
                if (use is { } next)
                {
                    if (!files.Candidates.Contains(next)) return new Said(false, "The picture that was to take its place is no longer there. Nothing was changed.");
                    steps.Add(new Step(Place.Choice(id, next), source.Place));
                    then = " The one you chose is in its place.";
                }
                else if (left == 0) then = $" {asset.Name} has no picture now, and the game shows its placeholder.";
                else then = $" {asset.Name} has {(left == 1 ? "1 picture" : left + " pictures")} left." + (Promote(files, source.Place, steps) ? " The next one is now its main picture." : "");
            }
            return MoveAll(steps, $"{asset.Name}: a picture was set aside as spare", "The picture is a spare picture now." + then);
        }
    }

    /// <summary>
    /// "Give it": a picture goes to another thing. Without "place" it becomes that thing's first picture, or a further one
    /// where its class allows several. With "place" it takes the place of that picture, which becomes a spare itself or
    /// goes to the removed folder.
    /// </summary>
    public Said Give(string key, string id, int number, long? seed, string to, int place, bool oldToRemoved)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (data.Find(to) is not { } target || data.ClassOf(target) is not { } cls) return Unknown;
            if (SourceOf(key, id, number, seed) is not { } source) return NotThere;
            if (source.Place.Id == to) return new Said(false, $"This picture belongs to {target.Name} already.");
            if (!ClassesFor(source).Contains(target.Class)) return new Said(false, $"{target.Name} cannot take this picture: its pictures have another shape.");
            Library.Files files = library.Of(to);
            Source? old = null;
            if (place > 0)
            {
                if (files.Pictures.Count > 0 && !files.Pictures.ContainsKey(place)) return new Said(false, $"The picture of {target.Name} that was to be replaced is no longer there. Nothing was changed.");
                if (files.Pictures.Count > 0) old = SourceOf("", to, place, null);
            }
            if (files.Pictures.Count == 0) place = 1;
            else if (place == 0)
            {
                if (!cls.Several) return new Said(false, $"{target.Name} has a picture already, and it can have only one. Say what is to happen to the old one.");
                SortedSet<int> taken = Taken(to, files);
                if (taken.Count >= cls.Variants) return AtLimit(target, cls, files.Pictures.Count, taken.Count);
                place = LowestFree(taken);
            }

            var steps = new List<Step> { new(source.Place, Place.Game(to, place)) };
            string then = "";
            if (old != null)
            {
                steps.Add(new Step(old.Place, oldToRemoved ? library.FreeRemoved(old.For, old.Seed) : OnShelf(old)));
                then = oldToRemoved ? " The one it had is in the removed folder." : " The one it had is a spare picture now.";
            }
            else if (files.Pictures.Count > 0) then = $" It has {files.Pictures.Count + 1} pictures now.";
            if (source.Place.In == PlaceKind.Game)
            {
                Library.Files before = library.Of(source.Place.Id);
                int left = before.Pictures.Count - 1;
                if (left == 0) then += $" {NameOf(source.Place.Id)} has no picture now.";
                else then += $" {NameOf(source.Place.Id)} has {(left == 1 ? "1 picture" : left + " pictures")} left." + (Promote(before, source.Place, steps) ? " The next one is now its main picture." : "");
            }
            string whose = source.For == to ? "its own picture back" : $"a picture that was painted for {NameOf(source.For)}";
            return MoveAll(steps, $"{target.Name} got {whose}", $"{target.Name} has this picture now." + then);
        }
    }

    /// <summary>"Move to the removed folder", for a spare nobody wants.</summary>
    public Said RemoveSpare(string key)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (SourceOf(key, "", 0, null) is not { } source) return NotThere;
            return MoveAll([new Step(source.Place, library.FreeRemoved(source.For, source.Seed))], $"The spare picture painted for {NameOf(source.For)} went to the removed folder", "The picture was moved to the removed folder.");
        }
    }

    /// <summary>The note on a spare, and "Make a card for this picture" with its own short note. Null leaves a field as it is.</summary>
    public Said NoteSpare(string key, string? note, bool? makeCard, string? makeCardNote)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (!library.Spares.TryGetValue(key, out SpareInfo? spare)) return NotThere;
            static string? Clean(string? text) => text?.Replace("\r\n", "\n").Trim() is { } t ? t[..Math.Min(t.Length, 2000)] : null;
            return Files(() => library.NoteSpare(key, NameOf(spare.For), Clean(note), makeCard, Clean(makeCardNote)),
                makeCard == true && !spare.Entry.Flag("makeCard") ? "Noted. After the next sync, your assistant can read that you want a card for this picture."
                : makeCard == false && spare.Entry.Flag("makeCard") ? "The wish for a card was taken back." : "Saved.");
        }
    }

    /// <summary>"Undo": a move is taken back, as long as its pictures still lie where it put them and their old places are free.</summary>
    public Said Undo(int number)
    {
        lock (gate)
        {
            Refresh(now: true);
            if (library.MovesMade.FirstOrDefault(m => J.AsWhole(m.At("n")) == number) is not { } move) return new Said(false, "This was undone already, or it is too long ago.");
            if (Hindered(move) is { } why) return new Said(false, why);
            return MoveAll(library.Back(move), "", $"Undone: {move.Str("said")}.", undoes: number);
        }
    }

    /// <summary>Why a move cannot be undone, in one sentence, or null when it can.</summary>
    private string? Hindered(JsonObject move)
    {
        (Library.Hindrance what, Place? where) = library.HinderedBy(move);
        return what switch
        {
            Library.Hindrance.None => null,
            Library.Hindrance.Taken when where is { In: PlaceKind.Game } => $"{NameOf(where.Id)} has another picture in that place now, so this cannot be undone. Set that one aside first.",
            Library.Hindrance.Taken => "Another picture lies in the old place now, so this cannot be undone.",
            Library.Hindrance.NoOriginal => "The painted original is no longer on this computer, so this cannot be undone.",
            _ => "The picture was moved, replaced or deleted since, so this cannot be undone.",
        };
    }

    /// <summary>A free name on the shelf for a picture: under the class and the thing it was painted for.</summary>
    private Place OnShelf(Source source) => Place.Spare(library.FreeSpareKey(data.Find(source.For)?.Class ?? source.Class, source.For, source.Seed));

    /// <summary>When the main picture of a thing leaves and others stay, the next one takes its place, in the same move. Says whether that is so.</summary>
    private static bool Promote(Library.Files files, Place leaves, List<Step> steps)
    {
        if (leaves.Number != 1 || files.Pictures.Keys.FirstOrDefault(n => n > 1) is not (> 1 and var next)) return false;
        steps.Add(new Step(Place.Game(leaves.Id, next), leaves));
        return true;
    }

    /// <summary>Moves the pictures. The designer has just looked at them, so none of them is "new" in its new place.</summary>
    private Said MoveAll(List<Step> steps, string noted, string done, int undoes = 0)
    {
        int number = 0;
        Said said = Files(() => number = library.Transfer(steps, data, noted, undoes), done);
        if (!said.Ok) return said;
        bool any = false;
        foreach (Place to in steps.Select(s => s.To).Where(t => t.In == PlaceKind.Game))
        {
            errors.Remove(to.Id);
            if (!library.Of(to.Id).Pictures.TryGetValue(to.Number, out Library.FinalInfo? info) || !lookedAt.Add((to.Id, info.T))) continue;
            looked[Layout.Key(to.Id, to.Number)] = info.T;
            any = true;
        }
        if (any) SaveSeen();
        own.Log(noted.Length > 0 ? noted + "." : done);
        return said with { Move = number };
    }
}
