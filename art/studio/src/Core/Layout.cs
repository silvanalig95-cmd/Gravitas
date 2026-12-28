using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio;

/// <summary>
/// Where everything lies in the repository. This is the whole contract with the game: the finished picture of the
/// asset "card/strike" is the file art/final/card/strike.jpg. Nobody ever names a file by hand.
/// <code>
/// art/final/&lt;id&gt;.jpg                      the picture the game uses (committed)
/// art/final/manifest.js                    which pictures there are, for the game (committed)
/// art/final/records.json                   what each was painted with (committed)
/// art/originals/&lt;id&gt;.png                  the painted original of the final picture (stays on this computer)
/// art/originals/&lt;id&gt;__&lt;seed&gt;.png          a further candidate
/// art/originals/removed/&lt;id&gt;__&lt;seed&gt;.*    what was deleted: moved here, never erased
/// art/originals/records.json               what every original was painted with
/// art/studio/data/                         the list of pictures, the style, the prompts
/// </code>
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
    public string EditedPrompts => Path.Combine(Data, "prompts-edited.json");

    public string FinalFile(string id) => Under(Final, id, "", ".jpg");
    public string OriginalFile(string id) => Under(Originals, id, "", ".png");
    public string CandidateFile(string id, long seed) => Under(Originals, id, "__" + seed, ".png");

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
    /// Reads the name of a file in art/originals: "strike" is the original of card/strike, "strike__123" its
    /// candidate with seed 123. Known ids decide, so an id that itself holds "__" is not taken apart.
    /// </summary>
    public static (string Id, string? Seed)? ReadName(string kind, string stem, Func<string, bool> known)
    {
        string whole = kind + "/" + stem;
        if (known(whole)) return (whole, null);
        int at = stem.LastIndexOf("__", StringComparison.Ordinal);
        if (at <= 0) return null;
        string id = kind + "/" + stem[..at];
        return known(id) ? (id, stem[(at + 2)..]) : null;
    }
}
