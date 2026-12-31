using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio;

/// <summary>What a recording or a piece is called, by whom it is, under which licence it is shared, and where it was found.</summary>
public sealed record Origin(string Name, string By, string Licence, string Link);

/// <summary>
/// The buttons of the page Sounds, and the marks the game sends while it is played. A recording is named by its key, "amb-heath__101", a piece of music by "music/&lt;id&gt;".
/// Every change is written at once.
/// </summary>
public sealed partial class Sounds
{
    /// <summary>A recording or a piece the page or the game names: its record, what it is called, and its file.</summary>
    private sealed record Thing(string Key, Sound? Of, JsonObject Record, string File)
    {
        public string Name => Of == null ? $"“{Called(Record.Str("title"))}”" : $"“{Called(Record.Str("name"))}” ({Of.Name})";
        private static string Called(string? name) => name is { Length: > 0 } ? name : "Without a name";
    }

    private Thing? Find(string key)
    {
        Refresh();
        if (key.StartsWith("music/", StringComparison.Ordinal)) return PieceOf(key["music/".Length..]) is { } p ? new Thing(key, null, p, PieceFile(p.Str("id")!)) : null;
        if (NumberedShape().Match(key) is not { Success: true } m || !byId.TryGetValue(m.Groups[1].Value, out Sound? s) || FileIn(Picked, key) is not { } file) return null;
        if (!records.TryGetValue(key, out JsonObject? r)) records[key] = r = new JsonObject { ["take"] = int.Parse(m.Groups[2].ValueSpan, CultureInfo.InvariantCulture) };
        return new Thing(key, s, r, file);
    }

    private static readonly Said Gone = new(false, "This recording is no longer there.");

    private static Said? Refused(params SyncedList[] lists) =>
        lists.FirstOrDefault(l => l.Broken) is { } l ? new Said(false, $"Nothing was changed: the file {Path.GetFileName(l.Path)} cannot be read. The top of the page says what to do.") : null;

    private void Save(Thing t) { if (t.Of == null) SaveMusic(); else SavePicks(); }

    private void SavePicks()
    {
        Dictionary<string, SortedDictionary<int, FileInfo>> there = Recordings();
        var all = new JsonObject();
        foreach (Sound s in list)
        {
            if (!there.TryGetValue(s.Id, out SortedDictionary<int, FileInfo>? of)) continue;
            var many = new JsonArray();
            foreach (int n in of.Keys) many.Put(records.TryGetValue($"{s.Id}__{n}", out JsonObject? r) ? r.DeepClone() : new JsonObject { ["take"] = n });
            all[s.Id] = many;
        }
        // what stands there about something else stays, unless it was generated
        foreach ((string id, JsonNode? r) in picks.All) if (!byId.ContainsKey(id) && !(r is JsonArray { Count: > 0 } l && l.All(WasGenerated))) all[id] = r?.DeepClone();
        picks.Save(all);
        WriteManifests();
    }

    private void SaveMusic()
    {
        music.Save(music.All);
        WriteManifests();
    }

    /// <summary>The pieces as they stand in the list, to add one or take one away.</summary>
    private JsonArray PieceList()
    {
        if (music.All.At("pieces") is JsonArray there) return there;
        if (music.All.Count == 0) music.All["version"] = 1;
        var pieces = new JsonArray();
        music.All["pieces"] = pieces;
        return pieces;
    }

    public Said Switch(string key, bool on)
    {
        lock (gate)
        {
            if (Find(key) is not { } t) return Gone;
            if (Refused(t.Of == null ? music : picks) is { } no) return no;
            if (on) t.Record.Remove("off"); else t.Record["off"] = true;
            Save(t);
            return new Said(true, on ? $"The game plays {t.Name} again." : $"{t.Name} is switched off. It stays here, and the game does not play it.");
        }
    }

    public Said Gain(string key, double decibels)
    {
        lock (gate)
        {
            if (Find(key) is not { } t) return Gone;
            if (Refused(t.Of == null ? music : picks) is { } no) return no;
            double gain = Math.Round(Math.Clamp(decibels, Quietest, Loudest) * 2, MidpointRounding.AwayFromZero) / 2;
            if (gain == 0) t.Record.Remove("gain"); else t.Record["gain"] = gain;
            Save(t);
            return new Said(true, gain == 0 ? $"{t.Name} is as loud as the others of its kind." : string.Create(CultureInfo.InvariantCulture, $"{t.Name} is played {Math.Abs(gain):0.#} dB {(gain < 0 ? "quieter" : "louder")}."));
        }
    }

    /// <summary>Out of the repository. The file and its record are kept on this computer.</summary>
    public Said Remove(string key)
    {
        lock (gate)
        {
            if (Find(key) is not { } t) return Gone;
            if (Refused(t.Of == null ? music : picks, marks) is { } no) return no;
            TakeOut(t);
            Save(t);
            return new Said(true, $"{t.Name} was removed. The file lies in sound/takes/removed on this computer.");
        }
    }

    private void TakeOut(Thing t)
    {
        if (There(t.File))
        {
            string name = Path.GetFileNameWithoutExtension(t.File), kind = Path.GetExtension(t.File), as_ = name;
            Directory.CreateDirectory(Removed);
            for (int i = 2; File.Exists(Path.Combine(Removed, as_ + kind)); i++) as_ = $"{name}-{i}";
            File.Move(t.File, Path.Combine(Removed, as_ + kind));
            NoteTake(as_, t.Record);
        }
        if (t.Of == null) PieceList().Remove(t.Record); else records.Remove(t.Key);
        if (marks.All.Remove(t.Key)) SaveMarks();
    }

    public Said Silent(string id, bool on)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Sound? s)) return new Said(false, "This sound is not in the list.");
            if (Refused(settings) is { } no) return no;
            if (on) silent.Add(id); else silent.Remove(id);
            var ids = new JsonArray();
            foreach (string x in silent.Order(StringComparer.Ordinal)) ids.Put(x);
            settings.All["silent"] = ids;
            settings.Save(settings.All);
            WriteManifests();
            return new Said(true, on ? $"“{s.Name}” stays silent: the game plays nothing there, and borrows nothing." : $"“{s.Name}” may be heard again.");
        }
    }

    /// <summary>Where a piece of music may be played.</summary>
    public Said Places(string key, IEnumerable<string> moods)
    {
        lock (gate)
        {
            if (Find(key) is not { Of: null } t) return Gone;
            if (Refused(music) is { } no) return no;
            var chosen = moods.ToHashSet(StringComparer.Ordinal);
            var all = new JsonArray();
            foreach (string m in Moods.Where(chosen.Contains)) all.Put(m);
            t.Record["moods"] = all;
            Save(t);
            return new Said(true, all.Count == 0 ? $"{t.Name} is played nowhere now." : $"{t.Name}: saved.");
        }
    }

    /// <summary>
    /// What the designer thinks of something they hear while they play. "out": the game no longer plays it. "review": to be looked at. "": no mark.
    /// The game calls this from its settings (POST /api/sound/mark), and the page takes marks away with it.
    /// </summary>
    public Said Mark(string key, string mark, string? note)
    {
        lock (gate)
        {
            if (mark is not ("out" or "review" or "")) return new Said(false, "A mark is “out”, “review”, or empty.");
            if (Find(key) is not { } t) return new Said(false, "This recording is not in the list.");
            if (Refused(marks) is { } no) return no;
            if (mark == "")
            {
                if (marks.All.Remove(key)) SaveMarks();
                return new Said(true, $"{t.Name} has no mark.");
            }
            var m = new JsonObject { ["mark"] = mark };
            note = OneLine(note ?? marks.All[key].Str("note"), 500);   // another mark without a note keeps the note there was
            if (note.Length > 0) m["note"] = note;
            m["at"] = Now();
            marks.All[key] = m;
            SaveMarks();
            return new Said(true, mark == "out" ? $"{t.Name} is flagged for removal. The game no longer plays it." : $"{t.Name} is marked for review.");
        }
    }

    private void SaveMarks()
    {
        var all = new JsonObject();
        foreach ((string key, JsonNode? m) in marks.All.OrderBy(p => p.Key, StringComparer.Ordinal)) all[key] = m?.DeepClone();
        marks.Save(all);
    }

    // ------------------------------------------------------------------ a file of the designer's own

    /// <summary>
    /// Puts a file of the designer's own into the game: <paramref name="to"/> is a sound, or "music". With <paramref name="instead"/> it takes the place of that recording or
    /// piece, which is removed. The samples come from the page: the browser has read the file.
    /// </summary>
    public Said Put(string to, string instead, Origin origin, byte[] samples, int channels)
    {
        Sound? sound = null;
        lock (gate)
        {
            Refresh();
            if (to != "music" && !byId.TryGetValue(to, out sound)) return new Said(false, "This sound is not in the list.");
            if (Refused(sound == null ? music : picks, marks) is { } no) return no;
        }
        if (channels is < 1 or > 2 || samples.Length < 2 * channels) return new Said(false, "The page did not send the sound as it should.");
        SoundKind kind = sound == null ? SoundKind.Music : sound.Group == "ambience" ? SoundKind.Ambience : SoundKind.Effect;
        // This takes a while for a piece of music, so nothing is held up by it.
        float[][]? x = SoundFinish.Finish(SoundFinish.Read(samples, channels), kind);
        if (x == null) return new Said(false, "Nothing is heard in this file.");
        double seconds = Math.Round((double)x[0].Length / SoundFinish.Rate, kind == SoundKind.Effect ? 2 : 1);
        byte[] file = OpusFile.Write(x, (kind == SoundKind.Effect ? 96_000 : 48_000) * x.Length);

        lock (gate)
        {
            Refresh();
            if (Refused(sound == null ? music : picks, marks) is { } no) return no;
            Thing? before = instead.Length > 0 ? Find(instead) : null;
            if (instead.Length > 0 && (before == null || (before.Of == null ? "music" : before.Of.Id) != to)) return new Said(false, "What it was to replace is no longer there. Nothing was changed.");
            string name = OneLine(origin.Name, 120), by = OneLine(origin.By, 200), licence = OneLine(origin.Licence, 80), link = LinkOf(origin.Link);
            if (name.Length == 0) name = "Without a name";
            if (sound == null)
            {
                string id = NewPieceId(name);
                var piece = new JsonObject
                {
                    ["id"] = id, ["file"] = id + ".opus", ["title"] = name, ["by"] = by, ["licence"] = licence, ["licence_url"] = LicenceLink(licence), ["page"] = link, ["credit"] = Credit(name, by, licence),
                    ["seconds"] = seconds, ["moods"] = before?.Record.At("moods")?.DeepClone() ?? new JsonArray(), ["way"] = Own, ["made"] = Now(),
                };
                J.WriteFile(PieceFile(id), file);
                JsonArray all = PieceList();
                int at = before != null ? all.IndexOf(before.Record) : -1;
                if (at < 0) at = Enumerable.Range(0, all.Count).FirstOrDefault(i => string.CompareOrdinal(all[i].Str("id"), id) > 0, all.Count);
                all.Insert(at, piece);
                if (before != null) TakeOut(before);
                SaveMusic();
                return new Said(true, before != null ? $"“{name}” takes the place of {before.Name}." : $"“{name}” is in. Tick where it may be played.");
            }
            int n = NewNumber(sound.Id, file);
            var record = new JsonObject { ["way"] = Own, ["name"] = name, ["by"] = by, ["licence"] = licence };
            if (link.Length > 0) record["link"] = link;
            record["seconds"] = seconds;
            record["made"] = Now();
            record["take"] = n;
            J.WriteFile(Path.Combine(Picked, $"{sound.Id}__{n}.opus"), file);
            records[$"{sound.Id}__{n}"] = record;
            if (before != null) TakeOut(before);
            SavePicks();
            return new Said(true, before != null ? $"“{name}” takes the place of {before.Name}." : $"“{name}” is in the game now, for “{sound.Name}”.");
        }
    }

    /// <summary>Another name, author, licence, or link for something the designer put in.</summary>
    public Said Describe(string key, Origin origin)
    {
        lock (gate)
        {
            if (Find(key) is not { } t) return Gone;
            if (Refused(t.Of == null ? music : picks) is { } no) return no;
            if (t.Record.Str("way") != Own) return new Said(false, "This came with the repository. Its names stand in sound/CREDITS.md as well.");
            string name = OneLine(origin.Name, 120), by = OneLine(origin.By, 200), licence = OneLine(origin.Licence, 80), link = LinkOf(origin.Link);
            if (name.Length > 0) t.Record[t.Of == null ? "title" : "name"] = name;
            t.Record["by"] = by;
            t.Record["licence"] = licence;
            if (t.Of == null)
            {
                t.Record["licence_url"] = LicenceLink(licence);
                t.Record["page"] = link;
                t.Record["credit"] = Credit(t.Record.Str("title") ?? "", by, licence);
            }
            else if (link.Length > 0) t.Record["link"] = link;
            else t.Record.Remove("link");
            Save(t);
            return new Said(true, "Saved.");
        }
    }

    /// <summary>
    /// The number of a new recording. It is made of the content, so that two computers that each put something into the same sound seldom give the same number to
    /// different files, which git could not join. A number that was ever used on this computer is not used again.
    /// </summary>
    private int NewNumber(string id, byte[] file)
    {
        const int Many = LastNumber - FirstOwn + 1;
        int start = (int)(BitConverter.ToUInt32(SHA256.HashData(file)) % Many);
        JsonNode? noted = J.ReadFile(TakesFile);
        for (int i = 0; i < Many; i++)
        {
            int n = FirstOwn + (start + i) % Many;
            string name = $"{id}__{n}";
            if (!records.ContainsKey(name) && FileIn(Picked, name) == null && FileIn(Removed, name) == null && noted.At(name) == null) return n;
        }
        throw new InvalidOperationException("This sound has no free number left.");
    }

    private string NewPieceId(string title)
    {
        var id = new StringBuilder();
        foreach (char c in title.ToLowerInvariant())
        {
            const string From = "äöüßáàâãåéèêëíìîïóòôõúùûñçýø", To = "aousaaaaaeeeeiiiioooouuuncyo";
            char plain = From.IndexOf(c) is >= 0 and var i ? To[i] : c;
            if (char.IsAsciiLetterOrDigit(plain)) id.Append(plain);
            else if (id.Length > 0 && id[^1] != '-') id.Append('-');
        }
        string first = id.ToString().Trim('-') is { Length: > 0 } s ? s[..Math.Min(48, s.Length)].Trim('-') : "piece";
        if (WindowsKeeps().IsMatch(first)) first += "-piece";
        string name = first;
        for (int n = 2; PieceOf(name) != null || File.Exists(PieceFile(name)) || File.Exists(Path.Combine(Removed, name + ".opus")); n++) name = $"{first}-{n}";
        return name;
    }

    /// <summary>Windows keeps these names for itself: no file can be called con.opus there.</summary>
    [GeneratedRegex(@"^(con|prn|aux|nul|com[0-9]|lpt[0-9])\z")]
    private static partial Regex WindowsKeeps();

    private static string Now() => DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ", CultureInfo.InvariantCulture);

    private static string OneLine(string? text, int most)
    {
        string t = string.Join(' ', (text ?? "").Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
        return t.Length > most ? t[..most].TrimEnd() : t;
    }

    /// <summary>Only an address of the web is kept as a link.</summary>
    private static string LinkOf(string? text) => Uri.TryCreate((text ?? "").Trim(), UriKind.Absolute, out Uri? u) && u.Scheme is "http" or "https" && text!.Trim().Length <= 500 ? text.Trim() : "";

    private static string Credit(string title, string by, string licence) => $"“{title}”{(by.Length > 0 ? " by " + by : "")}{(licence.Length > 0 ? ", " + licence : "")}";

    private static string LicenceLink(string licence) => licence.Trim().ToUpperInvariant() switch
    {
        "CC0 1.0" or "CC0" => "https://creativecommons.org/publicdomain/zero/1.0/",
        "CC BY 4.0" => "https://creativecommons.org/licenses/by/4.0/",
        "CC BY 3.0" => "https://creativecommons.org/licenses/by/3.0/",
        "CC BY-SA 4.0" => "https://creativecommons.org/licenses/by-sa/4.0/",
        "CC BY-SA 3.0" => "https://creativecommons.org/licenses/by-sa/3.0/",
        _ => "",
    };
}
