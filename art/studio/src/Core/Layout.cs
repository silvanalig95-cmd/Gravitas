using System.Globalization;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio;

/// <summary>
/// Where everything lies in the repository. This is the whole contract with the game: the finished picture of the
/// asset "card/strike" is the file art/final/card/strike.png, and manifest.js lists it under that name. Nobody ever
/// names a file by hand.
/// <code>
/// art/final/&lt;id&gt;.png                      the picture the game uses: the first, the main one (committed)
/// art/final/&lt;id&gt;.2.png, .3.png            further pictures of the same thing, where its class allows several
/// art/final/&lt;id&gt;.jpg, &lt;id&gt;.2.jpg          a picture the first version saved, until it is made again (then the .jpg is gone)
/// art/final/manifest.js                    which pictures there are, for the game (committed)
/// art/final/records.json                   what each was painted with (committed)
/// art/originals/&lt;id&gt;.png, &lt;id&gt;.2.png     the painted original of each picture of the game (stays on this computer)
/// art/originals/&lt;id&gt;__&lt;seed&gt;.png          a further candidate
/// art/originals/removed/&lt;id&gt;__&lt;seed&gt;.*    what was deleted: moved here, never erased. "__seed.png" is a painted
///                                          original, "__seed.final.png" (or ".jpg") the picture the game had
/// art/originals/records.json               what every original was painted with
/// art/spare/&lt;class&gt;/&lt;id&gt;__&lt;seed&gt;.png     a spare picture: set aside, free for another thing (committed)
/// art/spare/spares.json                    what each spare was painted with, its notes and suggestions (committed)
/// art/originals/spare/&lt;class&gt;/...          the painted original of a spare, under the same name (stays on this computer)
/// art/originals/moves.json                 the moves made on the page, so that each can be undone
/// art/originals/moving/                    a move that is under way: it is there only while a picture changes its place
/// art/studio/data/                         the list of pictures, the style, the prompts
/// </code>
/// The number of a further picture is a name, not a place in a row: when number 2 is removed, 1 and 3 stay as they
/// are, and the next new picture takes the lowest number that is free. An id holds no full stop, so "footpad.2" can
/// only be the second picture of "footpad".
/// </summary>
public sealed partial class Layout(string repo)
{
    public string Repo { get; } = Path.GetFullPath(repo);

    public string Final => Path.Combine(Repo, "art", "final");
    public string Originals => Path.Combine(Repo, "art", "originals");
    public string Removed => Path.Combine(Originals, "removed");
    public string Data => Path.Combine(Repo, "art", "studio", "data");

    public string Manifest => Path.Combine(Final, "manifest.js");
    public string Records => Path.Combine(Final, "records.json");
    public string LocalRecords => Path.Combine(Originals, "records.json");
    public string AssetsFile => Path.Combine(Data, "assets.json");
    public string StyleFile => Path.Combine(Data, "style.json");
    public string PromptsFolder => Path.Combine(Data, "prompts");
    public string Spare => Path.Combine(Repo, "art", "spare");
    public string SpareList => Path.Combine(Spare, "spares.json");
    public string SpareOriginals => Path.Combine(Originals, "spare");
    public string Moves => Path.Combine(Originals, "moves.json");
    public string Moving => Path.Combine(Originals, "moving");
    public string MoveNow => Path.Combine(Moving, "move.json");
    public string EditedPrompts => Path.Combine(Data, "prompts-edited.json");

    /// <summary>What the designer chose on the page for all pictures (the style strength). Written by the program, and committed.</summary>
    public string SettingsFile => Path.Combine(Data, "settings.json");

    /// <summary>
    /// The file of a picture of the game. Number 1 is the main picture and carries no number in its name. A picture
    /// is a PNG; one the first version saved is a JPEG (<paramref name="jpeg"/>) until it is made again.
    /// </summary>
    public string FinalFile(string id, int number = 1, bool jpeg = false) => Under(Final, id, Number(number), jpeg ? ".jpg" : ".png");

    /// <summary>The name of a picture of the game as manifest.js gives it to the game: "foe/footpad.2.png".</summary>
    public static string FinalName(string id, int number = 1, bool jpeg = false) => Key(id, number) + (jpeg ? ".jpg" : ".png");

    /// <summary>The ending a picture of the game gets in the removed folder, so that it cannot be taken for a painted original.</summary>
    public const string RemovedFinalPng = ".final.png";

    /// <summary>The painted original of a picture of the game, named as the picture is.</summary>
    public string OriginalFile(string id, int number = 1) => Under(Originals, id, Number(number), ".png");
    public string CandidateFile(string id, long seed) => Under(Originals, id, "__" + seed, ".png");

    /// <summary>The name of one picture in the manifest and the records: the id for the main picture, "id.2" for number 2.</summary>
    public static string Key(string id, int number = 1) => id + Number(number);

    private static string Number(int number) => number switch
    {
        1 => "",
        > 1 and <= MostPictures => "." + number.ToString(CultureInfo.InvariantCulture),
        _ => throw new ArgumentException("Not the number of a picture: " + number),
    };

    /// <summary>No thing has more pictures than this, whatever style.json says: a number in a file name has at most two digits.</summary>
    public const int MostPictures = 99;

    /// <summary>Reads a name as <see cref="Key"/> writes it. Null when it is neither an id nor an id with a number from 2 on.</summary>
    public static (string Id, int Number)? ReadKey(string key)
    {
        if (IsId(key)) return (key, 1);
        Match m = KeyShape().Match(key);
        return m.Success && int.Parse(m.Groups[2].ValueSpan, CultureInfo.InvariantCulture) is var number and >= 2 ? (m.Groups[1].Value, number) : null;
    }

    [GeneratedRegex(@"^([a-z]+/[A-Za-z0-9_-]+)\.([1-9][0-9]?)\z")]
    private static partial Regex KeyShape();

    /// <summary>
    /// The name of a spare picture, by which spares.json knows it: "&lt;class&gt;/&lt;the id it was painted for&gt;__&lt;seed&gt;", as
    /// in "card/card/strike__4142638858". It is the path of its file under art/spare without the ending. The class
    /// stands first because a shelf is looked through by class, and the full id follows because two kinds of thing
    /// can share a class and a name (hero/x and enemy/x are both figures).
    /// </summary>
    public static string SpareKey(string cls, string paintedFor, string seed)
    {
        string key = cls + "/" + paintedFor + "__" + seed;
        return ReadSpareKey(key) != null ? key : throw new ArgumentException("Not the name of a spare picture: " + key);
    }

    /// <summary>Takes the name of a spare apart. Null when it is none. The seed is a word when it is not known.</summary>
    public static (string Class, string For, string Seed)? ReadSpareKey(string key)
    {
        Match m = SpareShape().Match(key);
        return m.Success ? (m.Groups[1].Value, m.Groups[2].Value, m.Groups[3].Value) : null;
    }

    // The id is taken as long as it can be, so an id that itself holds "__" stays whole: a seed holds no "_".
    [GeneratedRegex(@"^([a-z]+)/([a-z]+/[A-Za-z0-9_-]+)__([a-z0-9-]+)\z")]
    private static partial Regex SpareShape();

    /// <summary>The file of a spare: a PNG, or the JPEG of the first version where no original was there to make a PNG from.</summary>
    public string SpareFile(string key, bool jpeg = false) => UnderSpare(Spare, key, jpeg ? ".jpg" : ".png");

    /// <summary>The painted original of a spare. It stays on the computer that painted it.</summary>
    public string SpareOriginalFile(string key) => UnderSpare(SpareOriginals, key, ".png");

    private static string UnderSpare(string folder, string key, string extension)
    {
        if (ReadSpareKey(key) is null) throw new ArgumentException("Not the name of a spare picture: " + key);
        return Path.Combine([folder, .. (key + extension).Split('/')]);
    }

    /// <summary>A file of the repository as the program's own notes name it: from the repository's root, with forward slashes.</summary>
    public string Inside(string file) => Path.GetRelativePath(Repo, file).Replace('\\', '/');

    /// <summary>The place of a removed picture: its asset and its seed are in the name. The seed is a word when it is not known.</summary>
    public string RemovedFile(string id, string seed, string extension) => Under(Removed, id, "__" + seed, extension);

    /// <summary>The name ComfyUI saves the picture under, in its own output folder.</summary>
    public static string ComfyPrefix(string id, long seed) => "Gravitas/studio/" + id + "__" + seed;

    private static string Under(string folder, string id, string suffix, string extension)
    {
        if (!IsId(id)) throw new ArgumentException("Not the id of a picture: " + id);
        string[] parts = id.Split('/');
        return Path.Combine(folder, parts[0], parts[1] + suffix + extension);
    }

    /// <summary>An id is "&lt;kind&gt;/&lt;the game's id&gt;" and can be a file name as it is.</summary>
    public static bool IsId(string id) => IdShape().IsMatch(id);

    [GeneratedRegex(@"^[a-z]+/[A-Za-z0-9_-]+\z")]
    private static partial Regex IdShape();

    /// <summary>
    /// Reads the name of a file in art/originals: "strike" is the original of card/strike, "footpad.2" the original
    /// of the second picture of foe/footpad, "strike__123" a candidate with seed 123 (its number is then 0). Known ids
    /// decide, so an id that itself holds "__" is not taken apart.
    /// </summary>
    public static (string Id, string? Seed, int Number)? ReadName(string kind, string stem, Func<string, bool> known)
    {
        if (ReadKey(kind + "/" + stem) is { } key && known(key.Id)) return (key.Id, null, key.Number);
        int at = stem.LastIndexOf("__", StringComparison.Ordinal);
        if (at <= 0) return null;
        string id = kind + "/" + stem[..at];
        return known(id) ? (id, stem[(at + 2)..], 0) : null;
    }
}
