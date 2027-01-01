using System.Globalization;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// A speaker's voice and all their lines, removed with one press, so that both are made anew with what is missing. Nothing is erased: it is put aside on
/// this computer, one removal for each speaker, and can be brought back. The list of the chosen voices says that there is none any more, and since when,
/// so that another computer with recordings of its own puts them aside too, instead of taking the old voice up again.
/// </summary>
public sealed partial class Voices
{
    /// <summary>What stands in place of who chose the voice, when it was removed.</summary>
    private const string Nobody = "nobody";

    private string AsideOf(string id) => Path.Combine(repo, "sound", "takes", "voices-removed", Under(id));

    /// <summary>The highest number given out so far, for the clips ("last") or for the lines ("lines"), also of what was removed: with the same number the same recording would come again.</summary>
    private int HighestOf(string id, string what) => (int)Math.Max(HaveOf(id).Records.Num(what, 0), chosen.At(id).Num(what, 0));

    private static bool Any(Have h) => h.Kept.Count + h.Old.Count + h.Clips.Count + h.Takes.Count > 0;

    public Said RemoveAll(string id)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s)) return new Said(false, "This speaker is not in the list.");
            bool voice = ReferenceOf(s) != null;
            int lines = HaveOf(id).Kept.Count;
            if (!voice && !Any(HaveOf(id))) return new Said(false, $"“{s.Name}” has no voice and no lines yet.");
            if (!PutAside(s, DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.fffZ", CultureInfo.InvariantCulture), out string next)) return new Said(false, Held);
            try { Replace(next, AsideOf(id)); }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException) { own.Log("What was put aside before could not be replaced: " + e.Message); }
            string what = voice ? lines > 0 ? $"The voice of “{s.Name}” and {Lines(lines)} were removed." : $"The voice of “{s.Name}” was removed." : lines > 0 ? $"{Lines(lines)} of “{s.Name}” {(lines == 1 ? "was" : "were")} removed." : $"The recordings of “{s.Name}” were removed.";
            return new Said(true, what + " They are made anew with what is missing.");
        }
    }

    private const string Held = "A recording could not be moved, because another program has it open. Try again in a moment.";

    /// <summary>What was removed last is there again. What was made since takes its place aside, so that it is not lost either.</summary>
    public Said BringBack(string id)
    {
        lock (gate)
        {
            Refresh();
            if (!byId.TryGetValue(id, out Speaker? s)) return new Said(false, "This speaker is not in the list.");
            string aside = AsideOf(id);
            if (!Directory.Exists(aside)) return new Said(false, "There is nothing to bring back.");
            bool had = ReferenceOf(s) != null || Any(HaveOf(id));
            int last = HighestOf(id, "last"), lines = HighestOf(id, "lines");
            if (!PutAside(s, "", out string next)) return new Said(false, Held);
            last = Math.Max(last, HighestOf(id, "last"));
            lines = Math.Max(lines, HighestOf(id, "lines"));
            try
            {
                if (Directory.Exists(TakesOf(id))) Directory.Delete(TakesOf(id), recursive: true);   // the numbers alone, written a moment ago
                foreach ((string here, string there) in Places(id, aside)) Move(there, here);
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException) { own.Log("Not everything could be brought back: " + e.Message); }
            if (J.ReadFile(Path.Combine(aside, "voice.json")) is JsonObject entry) chosen[id] = entry.DeepClone(); else chosen.Remove(id);
            SaveChosen();
            try
            {
                Directory.Delete(aside, recursive: true);
                if (had) Replace(next, aside); else if (Directory.Exists(next)) Directory.Delete(next, recursive: true);
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException) { own.Log("What was made since could not be put aside: " + e.Message); }
            references.Remove(id);
            Have h = have[id] = new Have();
            ReadTakes(s, h);
            ReadKept(s, h);
            (h.Records["last"], h.Records["lines"]) = (last, lines);
            SaveTakes(id);
            SaveKept(s);
            Adopt(s);
            return new Said(true, $"The removed voice of “{s.Name}” is back, with {Lines(HaveOf(id).Kept.Count)}." + (had ? " What was made since is put aside." : ""));
        }
    }

    /// <summary>Another computer removed this voice: what was made with it here is put aside too. Called with every reading of the list of the chosen voices.</summary>
    private void HonourRemovals()
    {
        foreach (Speaker s in speakers)
        {
            if (chosen.At(s.Id) is not { } entry || entry.Str("by") != Nobody || entry.Str("removed") is not { Length: > 0 } since) continue;
            Have h = HaveOf(s.Id);
            if (h.Records.Str("removed") == since || h.Clips.Count + h.Takes.Count == 0) continue;
            if (!PutAside(s, since, out string next)) continue;
            OwnFolder.Try(() => Replace(next, AsideOf(s.Id)));
        }
    }

    /// <summary>What belongs to a speaker, and where each of it lies when it is put aside.</summary>
    private (string Here, string There)[] Places(string id, string aside) =>
        [(TakesOf(id), Path.Combine(aside, "takes")), (KeptOf(id), Path.Combine(aside, "game")), (ChosenFile(id), Path.Combine(aside, "voice.flac"))];

    /// <summary>
    /// Moves everything of a speaker into a new folder (next) and leaves them without a voice, without lines, and without anything that waits to be made.
    /// Either all of it is moved or nothing. Since: when it was removed; empty when something else takes its place at once.
    /// </summary>
    private bool PutAside(Speaker s, string since, out string next)
    {
        string id = s.Id;
        next = AsideOf(id) + ".new";
        Have h = HaveOf(id);
        var mine = line.Concat(resting).Where(j => j.Id == id).ToList();
        int last = mine.Where(j => j.Mark == null).Select(j => j.Take).Concat(h.Clips.Keys).Append(HighestOf(id, "last")).Append((int)chosen.At(id).Num("take", 0)).Max();
        int lines = mine.Where(j => j.Mark != null).Select(j => j.Take).Concat(h.Takes.Values.SelectMany(t => t.Keys)).Concat(h.Kept.Values.Select(k => k.N)).Append(HighestOf(id, "lines")).Max();
        var moved = new List<(string Here, string There)>();
        try
        {
            if (Directory.Exists(next)) Directory.Delete(next, recursive: true);
            Directory.CreateDirectory(next);
            foreach ((string here, string there) in Places(id, next)) if (Move(here, there)) moved.Add((here, there));
            if (chosen.At(id) is JsonObject entry && entry.Str("by") != Nobody) J.WriteFile(Path.Combine(next, "voice.json"), J.Text(entry));
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException)
        {
            foreach ((string here, string there) in moved) OwnFolder.Try(() => Move(there, here));
            own.Log($"The voice of {id} could not be put aside: {e.Message}");
            return false;
        }
        foreach (Job j in mine) j.Dropped = true;
        line.RemoveAll(j => j.Dropped);
        resting.RemoveAll(j => j.Dropped);
        foreach (string key in errors.Keys.Where(k => k == id || k.StartsWith(id + "/", StringComparison.Ordinal)).ToList()) errors.Remove(key);
        Note();
        have[id] = new Have { Records = new JsonObject { ["last"] = last, ["lines"] = lines, ["removed"] = since } };
        SaveTakes(id);
        if (chosen.At(id).Str("removed") is not { } known || known != since)
        {
            chosen[id] = new JsonObject { ["by"] = Nobody, ["removed"] = since, ["last"] = last, ["lines"] = lines };
            SaveChosen();
        }
        references.Remove(id);
        SaveKept(s);
        return true;
    }

    private void SaveChosen()
    {
        J.WriteFile(ChosenList, OneALine(chosen));
        Changed(ChosenList, ref chosenRead);
    }

    private static void Replace(string from, string to)
    {
        if (Directory.Exists(to)) Directory.Delete(to, recursive: true);
        Move(from, to);
    }

    /// <summary>A file or a folder. A look by the virus scanner can hold a file for a moment, so it is tried a few times. False when there is nothing to move.</summary>
    private static bool Move(string from, string to)
    {
        for (int i = 0; ; i++)
        {
            try
            {
                if (!File.Exists(from) && !Directory.Exists(from)) return false;
                Directory.CreateDirectory(Path.GetDirectoryName(to)!);
                if (File.Exists(from)) File.Move(from, to, overwrite: true); else Directory.Move(from, to);
                return true;
            }
            catch (Exception e) when (i < 4 && (e is IOException or UnauthorizedAccessException)) { Thread.Sleep(80); }
        }
    }

    /// <summary>How many lines of the game were put aside with the voice; null when nothing was.</summary>
    private int? AsideLines(string id)
    {
        if (!Directory.Exists(AsideOf(id))) return null;
        var game = new DirectoryInfo(Path.Combine(AsideOf(id), "game"));
        return game.Exists ? game.EnumerateFiles("*.opus").Count() : 0;
    }
}
