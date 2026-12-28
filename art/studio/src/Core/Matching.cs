using System.Text;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio;

/// <summary>A thing a picture could suit, and what speaks for it. Shared: the words both texts have, the weightiest first.</summary>
public sealed record Fit(Asset Asset, double Score, string Why, IReadOnlyList<string> Shared);

/// <summary>
/// Suggestions which picture could suit which thing. This program cannot see what is on a picture; it compares words:
/// what the picture was painted from (its subject, setting and mood, and the designer's note on it) against each
/// thing's name, prompt, the name of its school, and the texts the game shows on it (rules, flavour).
///
/// Words are compared by their stem ("shields" and "shield" are one word). A word that few things have weighs much, one
/// that many have weighs little, and words that say nothing here ("the", "a man", "Deal", "turn") are left out. A few
/// words that belong together in this game (guard and shield, bleed and blood) count for half. The same kind of
/// picture (a close detail, a thing by itself) counts a little.
///
/// The weights were tried on the finished cards whose prompts were written anew after they were painted: for 17 of 34
/// the card itself comes first when its old prompt is compared with all new ones, and for 26 it is among the first six.
/// </summary>
public sealed partial class Matching(StudioData data)
{
    private const double InName = 2.2, InSubject = 2, InSetting = 1, InMood = .7, InGameText = 2.2, InNote = 2, InSchool = .6;
    private const double Kindred = .5, Plain = .4, SameShot = 1.1;

    /// <summary>Below this two texts have too little in common to say anything.</summary>
    private const double Least = .06;

    /// <summary>Facts of the game that are no description of the thing: kinds, numbers, lists of names.</summary>
    private static readonly HashSet<string> NoText = ["placeholderMotif", "type", "slot", "rarity", "cost", "belongsTo", "calledForExample", "family", "role", "school", "schools", "startsWith", "band"];

    private static readonly HashSet<string> Empty = [.. """
        a an and are as at be been before behind below beneath beside between but by for from had has have he her him his how in into is it its itself just
        like more most near no not of off on one onto or other out over own past she so some still that the their them then there these they this those through to
        too two under up upon was were what when where which while who will with without you your yours about above across after again against all along already
        always any around away back because both came can cannot come could did does down each edge else end ends enough even ever every far few first five four
        full get gets given gives go goes going gone got half here himself if instead kept large last least left less lies little long made make many may men
        middle might much must never new next nobody nothing now old once only open others part put quite rather right round same second set side sides small
        someone something stand standing stands such taken than third three thing things time top toward towards turned upright very way well whole wide yet
        low high dim dark pale grey gray light black white brown red cold warm bright dull thin thick heavy plain worn broad narrow bare man woman figure people
        person face hand hands arm arms head seen lit lying hanging held holding laid shut deal deals damage card cards enemy enemies play played plays
        draw draws deck fight rounds cost costs effort adds add attack attacks turn turns gain gains lose loses number times twice
        """.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries)];

    /// <summary>Words that are true of many pictures: they count, but little.</summary>
    private static readonly HashSet<string> Common = [.. """
        hard close short quick straight great deep upper level flat rough sharp fresh huge firm ready empty full cool clear soft sudden steady upward forward backward
        downward aside apart ahead along sky ground land air body shape shadow shadowed instant moment morning evening afternoon daylight
        """.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries).Select(Stem)];

    /// <summary>Words that belong together, by their stem: which family each is of.</summary>
    private static readonly Dictionary<string, string> Families = ReadFamilies("""
        shield guard block parry ward bulwark cover defend buckler
        blood bleed wound gash scar bandage
        oath vow swear sworn pledge promise
        pray prayer chapel altar church shrine saint monk nave
        grave dead death corpse burial tomb coffin bury
        curse hex witch omen charm
        fire burn flame ember torch
        horse rider saddle mare
        coin purse gold silver merchant money
        poison venom
        flee escape retreat
        wolf hound dog
        snow winter ice frost
        rain storm flood thunder
        ship boat harbour sea
        strike blow hit smash
        sword blade steel longsword
        dagger knife
        spear pike lance javelin
        axe hatchet
        bow arrow archer
        chain shackle bind bound
        king crown lord throne
        bread feast meal eat
        wine ale cup drink tavern
        rest sleep camp
        fear afraid terror dread
        rage fury anger wrath
        mercy spare forgive quarter
        thief steal robber brigand
        stone wall gate tower
        """);

    private static Dictionary<string, string> ReadFamilies(string text)
    {
        var found = new Dictionary<string, string>(StringComparer.Ordinal);
        string[] rows = text.Split('\n');
        for (int i = 0; i < rows.Length; i++)
            foreach (string word in rows[i].Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries)) found.TryAdd(Stem(word), "~" + i);
        return found;
    }

    /// <summary>One word of a text: how much it weighs, how it is written there, and where it stands (name, prompt, school, or the texts of the game).</summary>
    private readonly record struct Heard(double Weight, string Word, string Where);

    private sealed class Words : Dictionary<string, Heard>
    {
        public Words() : base(StringComparer.Ordinal) { }
        public double Length;
    }

    private readonly Dictionary<string, Words> things = new(StringComparer.Ordinal);
    private readonly Dictionary<string, int> among = new(StringComparer.Ordinal);
    private int readFrom = -1;

    /// <summary>The words of a text, as they are compared.</summary>
    public static IEnumerable<string> WordsOf(string? text) =>
        WordShape().Matches(Possessive().Replace((text ?? "").ToLowerInvariant(), "")).Select(m => m.Value).Where(w => w.Length > 2 && !Empty.Contains(w));

    [GeneratedRegex("[a-z]+")]
    private static partial Regex WordShape();

    [GeneratedRegex(@"[’']s\b")]
    private static partial Regex Possessive();

    /// <summary>A word without its ending, so that "shields" and "shield", "bleeding" and "bleed" are one.</summary>
    public static string Stem(string word)
    {
        // What is left must still be a word with a vowel: "spring" and "bleed" end so without having an ending.
        static bool Word(string w) => w.AsSpan().IndexOfAny("aeiouy") >= 0;
        static bool Double(string w) => w.Length > 2 && w[^1] == w[^2] && w[^1] is not ('l' or 's');
        if (word.Length > 4 && word.EndsWith("ies", StringComparison.Ordinal)) word = word[..^3] + "y";
        else if (word.Length > 4 && (word.EndsWith("sses", StringComparison.Ordinal) || word.EndsWith("shes", StringComparison.Ordinal) || word.EndsWith("ches", StringComparison.Ordinal)
                                     || word.EndsWith("xes", StringComparison.Ordinal) || word.EndsWith("zes", StringComparison.Ordinal))) word = word[..^2];
        else if (word.Length > 3 && word[^1] == 's' && word[^2] is not ('s' or 'u')) word = word[..^1];
        if (word.Length > 5 && word.EndsWith("ing", StringComparison.Ordinal) && Word(word[..^3])) { word = word[..^3]; if (Double(word)) word = word[..^1]; }
        else if (word.Length > 4 && word.EndsWith("ed", StringComparison.Ordinal) && word[^3] != 'e' && Word(word[..^2])) { word = word[..^2]; if (Double(word)) word = word[..^1]; }
        if (word.Length > 4 && word[^1] == 'e') word = word[..^1];
        return word;
    }

    private static Words Listen(IEnumerable<(string? Text, double Weight, string Where)> parts)
    {
        var heard = new Words();
        foreach ((string? text, double weight, string where) in parts)
            foreach (string word in WordsOf(text))
            {
                string stem = Stem(word);
                if (Empty.Contains(stem)) continue;
                heard[stem] = heard.TryGetValue(stem, out Heard was)
                    ? was with { Weight = Math.Max(was.Weight, weight) + .15 * Math.Min(was.Weight, weight) }
                    : new Heard(weight, word, where);
            }
        foreach (string stem in heard.Keys.Where(Common.Contains).ToList()) heard[stem] = heard[stem] with { Weight = heard[stem].Weight * Plain };
        foreach ((string stem, Heard one) in heard.ToList())
            if (Families.TryGetValue(stem, out string? family) && (!heard.TryGetValue(family, out Heard was) || was.Weight < one.Weight * Kindred))
                heard[family] = one with { Weight = one.Weight * Kindred };
        return heard;
    }

    private static string GameText(JsonNode? node) => node switch
    {
        JsonObject o => string.Join(' ', o.Select(p => GameText(p.Value))),
        JsonArray a => string.Join(' ', a.Select(GameText)),
        _ => J.AsText(node) ?? "",
    };

    private void ReadThings()
    {
        if (readFrom == data.Version) return;
        readFrom = data.Version;
        things.Clear();
        among.Clear();
        foreach (Asset asset in data.Assets)
        {
            PromptEntry? prompt = data.Prompt(asset.Id);
            string game = asset.Facts is JsonObject facts ? string.Join(' ', facts.Where(f => !NoText.Contains(f.Key)).Select(f => GameText(f.Value))) : "";
            // A school has a name of its own ("The Sworn Sword"); "common" and "bound" only say where a card is found.
            string? school = asset.Facts.Str("school") is { Length: > 0 } s && char.IsUpper(s[0]) ? s : null;
            Words words = things[asset.Id] = Listen([(asset.Name, InName, "name"), (school, InSchool, "school"), (prompt?.Subject, InSubject, "prompt"), (prompt?.Setting, InSetting, "prompt"), (prompt?.Mood, InMood, "prompt"), (game, InGameText, "text")]);
            foreach (string stem in words.Keys) among[stem] = among.GetValueOrDefault(stem) + 1;
        }
        foreach (Words words in things.Values) words.Length = LengthOf(words);
    }

    /// <summary>How telling a word is: the fewer things have it, the more.</summary>
    private double Telling(string stem) => Math.Log(1 + things.Count / (1.0 + among.GetValueOrDefault(stem)));

    private double LengthOf(Words words) => Math.Sqrt(words.Sum(p => Math.Pow(p.Value.Weight * Telling(p.Key), 2)));

    /// <summary>
    /// The things a picture could suit, best first. "among" names the things that are asked about, each with a factor by which
    /// its likeness counts (a thing without a picture counts more). Things that have too little in common are left out.
    /// </summary>
    /// <param name="record">What the picture was painted with. Without its texts, the prompt of the thing it was painted for speaks for it.</param>
    public List<Fit> For(JsonObject? record, string? paintedFor, string? note, IEnumerable<(Asset Asset, double Factor)> asked, int most)
    {
        ReadThings();
        PromptEntry? prompt = record.Str("subject") == null && paintedFor != null ? data.Prompt(paintedFor) : null;
        string? shot = record.Str("shot") ?? prompt?.Shot;
        Words picture = Listen([(record.Str("subject") ?? prompt?.Subject, InSubject, "prompt"), (record.Str("setting") ?? prompt?.Setting, InSetting, "prompt"),
            (record.Str("mood") ?? prompt?.Mood, InMood, "prompt"), (note, InNote, "note")]);
        picture.Length = LengthOf(picture);
        var fits = new List<Fit>();
        if (picture.Length <= 0) return fits;
        foreach ((Asset asset, double factor) in asked)
        {
            if (!things.TryGetValue(asset.Id, out Words? thing) || thing.Length <= 0) continue;
            var shared = new List<(double Counts, string Stem, Heard Its, string Mine)>();
            double sum = 0;
            foreach ((string stem, Heard mine) in picture)
            {
                if (!thing.TryGetValue(stem, out Heard its)) continue;
                double counts = mine.Weight * its.Weight * Math.Pow(Telling(stem), 2);
                sum += counts;
                shared.Add((counts, stem, its, mine.Word));
            }
            double likeness = sum / (picture.Length * thing.Length);
            if (likeness < Least) continue;
            bool same = shot != null && data.Prompt(asset.Id)?.Shot == shot && data.ClassOf(asset)?.ShotOf(shot) != null;
            if (same) likeness *= SameShot;
            (string why, List<string> words) = Reason(shared.OrderByDescending(s => s.Counts).ToList(), asset.Class == "card", same);
            fits.Add(new Fit(asset, likeness * factor, why, words));
        }
        return fits.OrderByDescending(f => f.Score).ThenBy(f => f.Asset.Id, StringComparer.Ordinal).Take(most).ToList();
    }

    /// <summary>The weightiest shared words, and where the thing has them: "axe" and "mail" in its prompt, "guard" in its rules (goes with "shield").</summary>
    private static (string Why, List<string> Words) Reason(List<(double Counts, string Stem, Heard Its, string Mine)> shared, bool card, bool same)
    {
        var told = new List<(string Where, string Text)>();
        var words = new List<string>();
        foreach ((_, string stem, Heard its, string mine) in shared)
        {
            if (told.Count == 3) break;
            if (words.Contains(its.Word)) continue;
            // Two words of one family: it is said which word of the picture it goes with, unless that word itself was named.
            bool kindred = stem[0] == '~' && Stem(mine) != Stem(its.Word);
            if (stem[0] == '~' && !kindred) continue;
            words.Add(its.Word);
            told.Add((its.Where switch { "name" => "its name", "school" => "its school", "text" => card ? "its rules or its text" : "its text in the game", _ => "its prompt" }, $"\"{its.Word}\"" + (kindred ? $" (goes with \"{mine}\")" : "")));
        }
        var why = new StringBuilder();
        foreach (var place in told.GroupBy(t => t.Where))
            why.Append(why.Length == 0 ? "" : ", ").Append(Listed(place.Select(p => p.Text).ToList())).Append(" in ").Append(place.Key);
        if (same) why.Append(why.Length == 0 ? "" : ", ").Append("the same kind of picture");
        return (why.ToString(), words);
    }

    /// <summary>a; a and b; a, b and c.</summary>
    public static string Listed(IReadOnlyList<string> parts) =>
        parts.Count < 2 ? string.Concat(parts) : string.Join(", ", parts.Take(parts.Count - 1)) + " and " + parts[^1];
}
