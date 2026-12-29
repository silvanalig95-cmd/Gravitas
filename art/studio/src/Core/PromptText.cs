using System.Text;

namespace Gravitas.ArtStudio;

/// <summary>
/// The prompt of a picture as it is sent, built exactly as model() in art/studio/data/check-prompts.js builds it:
/// <code>[lora.trigger, frame.replace('{subject}', subject).replace('{setting}', setting || ''), mood, world, edge].join(' ')</code>
/// The frame is that of the prompt's shot (the kind of picture) when the prompt names one and its class has it, and
/// the class's own frame otherwise. A test compares the two for every prompt there is.
/// </summary>
public static class PromptText
{
    public static string Build(Style style, PictureClass cls, PromptEntry prompt)
    {
        string frame = JsReplace(JsReplace(cls.FrameFor(prompt.Shot), "{subject}", prompt.Subject ?? "undefined"), "{setting}", prompt.Setting ?? "");
        return string.Join(' ', style.Lora.Trigger, frame, prompt.Mood ?? "", style.World, style.Edge);
    }

    /// <summary>
    /// What to say when a prompt names a kind of picture its class does not have; null when all is well. The picture
    /// can be painted all the same: the class's own frame sentence is used.
    /// </summary>
    public static string? ShotNote(PictureClass? cls, PromptEntry? prompt) =>
        cls == null || string.IsNullOrEmpty(prompt?.Shot) || cls.ShotOf(prompt.Shot) != null ? null
        : cls.Shots.Count == 0
            ? $"This prompt names the kind of picture \"{prompt.Shot}\", and style.json has no kinds of picture for this class. The usual frame sentence of the class is used."
            : $"This prompt names the kind of picture \"{prompt.Shot}\", which style.json does not have for this class. The usual frame sentence of the class is used.";

    /// <summary>Why a picture cannot be painted from its prompt, in plain words; null when it can.</summary>
    public static string? Problem(PictureClass? cls, PromptEntry? prompt)
    {
        if (cls == null) return "style.json has no class for this picture, so the program does not know its size or how to ask for it.";
        if (prompt == null) return "No prompt has been written for this picture yet.";
        var missing = new List<string>();
        if (string.IsNullOrWhiteSpace(prompt.Subject)) missing.Add("the subject");
        if (cls.NeedsSettingFor(prompt.Shot) && string.IsNullOrWhiteSpace(prompt.Setting)) missing.Add("the setting");
        if (string.IsNullOrWhiteSpace(prompt.Mood)) missing.Add("the mood");
        return missing.Count == 0 ? null : "The prompt is not complete: " + string.Join(" and ", missing) + (missing.Count == 1 ? " is" : " are") + " missing.";
    }

    /// <summary>
    /// JavaScript's text.replace(search, replacement) with a text to search for: the first place only, and in the
    /// replacement "$$" stands for "$", "$&amp;" for what was found, "$`" for what is before it and "$'" for what is after.
    /// </summary>
    public static string JsReplace(string text, string search, string replacement)
    {
        int at = text.IndexOf(search, StringComparison.Ordinal);
        if (at < 0) return text;
        string before = text[..at], after = text[(at + search.Length)..];
        var put = new StringBuilder();
        for (int i = 0; i < replacement.Length; i++)
        {
            char next = i + 1 < replacement.Length ? replacement[i + 1] : '\0';
            if (replacement[i] != '$' || next is not ('$' or '&' or '`' or '\'')) { put.Append(replacement[i]); continue; }
            put.Append(next switch { '$' => "$", '&' => search, '`' => before, _ => after });
            i++;
        }
        return before + put + after;
    }
}

/// <summary>
/// The seed of a picture. The first seed of an asset comes from its id and never changes; every further picture of
/// the asset takes the next seed that the asset has not used.
/// </summary>
public static class Seeds
{
    /// <summary>A number from the id alone (FNV-1a over its bytes), at least 1 and small enough for JavaScript to hold exactly.</summary>
    public static long First(string id)
    {
        uint hash = 2166136261;
        foreach (byte b in Encoding.UTF8.GetBytes(id)) hash = unchecked((hash ^ b) * 16777619);
        return hash == 0 ? 1 : hash;
    }

    public static long Next(string id, IEnumerable<long> used)
    {
        var taken = used as ISet<long> ?? new HashSet<long>(used);
        long seed = First(id);
        while (taken.Contains(seed)) seed++;
        return seed;
    }
}
