using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>How many pixels are cut from each side of an original.</summary>
public readonly record struct Cut(int Left, int Right, int Top, int Bottom)
{
    public bool Any => Left + Right + Top + Bottom > 0;

    public JsonObject ToJson() => new() { ["left"] = Left, ["right"] = Right, ["top"] = Top, ["bottom"] = Bottom };

    public static Cut FromJson(JsonNode? node) =>
        new((int)node.Num("left", 0), (int)node.Num("right", 0), (int)node.Num("top", 0), (int)node.Num("bottom", 0));
}

/// <summary>The part of an original that becomes the picture of the game.</summary>
public readonly record struct Box(int X, int Y, int W, int H);

/// <summary>
/// Finds a frame the painter added at the edges of a picture: a pale paper margin, or a dark bar down a side. A frame
/// is a band of one flat colour that lies along a whole side and ends at a straight line a little way in.
///
/// On luminance (0.299 R + 0.587 G + 0.114 B), for each of the four sides, walking inward line by line (a line is a
/// column for left and right, a row for top and bottom):
/// <list type="number">
/// <item>the band: lines whose deviation along the line is under <c>flat</c> and whose mean stays within <c>same</c> of
/// the outermost line's mean;</item>
/// <item>it counts only if it is at least <c>min</c> pixels wide and ends within <c>search</c> of the side. A flat
/// field that goes on further is sky or darkness and belongs to the picture;</item>
/// <item>the line where it ends must be straight: on the mean of the three lines that start <c>extra</c> pixels inside
/// the band's end, the share of positions that differ from the band by more than <c>step</c> is at least
/// <c>share</c>;</item>
/// <item>then the band and <c>extra</c> pixels more are cut, for the soft edge of the line;</item>
/// <item>pairs: when one side is cut and the side across has a band whose share is at least <c>pairShare</c>, that
/// one is cut too.</item>
/// </list>
/// The numbers are those of style.json ("trim"). The first four steps follow a Python reference that was tried on the
/// designer's own pictures; the tests hold pictures drawn for the purpose.
/// </summary>
public static class Frames
{
    /// <summary>A band at one side: how wide it is, and how much of the line where it ends differs from it.</summary>
    public readonly record struct Band(int Width, double Share);

    /// <summary>The luminance of a picture given as rows of R, G, B bytes.</summary>
    public static float[] Luminance(ReadOnlySpan<byte> rgb, int width, int height)
    {
        var lum = new float[width * height];
        for (int i = 0, p = 0; i < lum.Length; i++, p += 3) lum[i] = 0.299f * rgb[p] + 0.587f * rgb[p + 1] + 0.114f * rgb[p + 2];
        return lum;
    }

    public static Cut Find(float[] lum, int width, int height, TrimSettings s)
    {
        // A line of a side, counted from the outside in, and a position along it.
        Band? left = Side(width, height, (line, at) => lum[at * width + line], s);
        Band? right = Side(width, height, (line, at) => lum[at * width + (width - 1 - line)], s);
        Band? top = Side(height, width, (line, at) => lum[line * width + at], s);
        Band? bottom = Side(height, width, (line, at) => lum[(height - 1 - line) * width + at], s);
        (int l, int r) = Pair(left, right, s);
        (int t, int b) = Pair(top, bottom, s);
        return new Cut(l, r, t, b);
    }

    private static (int, int) Pair(Band? one, Band? other, TrimSettings s)
    {
        bool cutOne = one is { } a && a.Share >= s.Share, cutOther = other is { } b && b.Share >= s.Share;
        // One side of the pair is a frame for certain: the side across is one too if it is nearly as clear.
        if (cutOne && !cutOther && other is { } weak && weak.Share >= s.PairShare) cutOther = true;
        if (cutOther && !cutOne && one is { } faint && faint.Share >= s.PairShare) cutOne = true;
        return (cutOne ? one!.Value.Width + s.Extra : 0, cutOther ? other!.Value.Width + s.Extra : 0);
    }

    /// <summary>The band at one side, or nothing when the side has none that could be a frame.</summary>
    private static Band? Side(int lines, int length, Func<int, int, float> value, TrimSettings s)
    {
        int limit = (int)(lines * s.Search);
        (double baseMean, _) = MeanAndDeviation(0, length, value);
        int x = 0;
        while (x <= limit && x < lines)
        {
            (double mean, double deviation) = MeanAndDeviation(x, length, value);
            if (deviation >= s.Flat || Math.Abs(mean - baseMean) >= s.Same) break;
            x++;
        }
        if (x < s.Min || x > limit) return null;

        int first = x + s.Extra, count = Math.Min(3, lines - first);
        if (count <= 0) return null;
        int differ = 0;
        for (int at = 0; at < length; at++)
        {
            double inner = 0;
            for (int i = 0; i < count; i++) inner += value(first + i, at);
            if (Math.Abs(inner / count - baseMean) > s.Step) differ++;
        }
        return new Band(x, differ / (double)length);
    }

    private static (double Mean, double Deviation) MeanAndDeviation(int line, int length, Func<int, int, float> value)
    {
        double sum = 0, squares = 0;
        for (int at = 0; at < length; at++)
        {
            double v = value(line, at);
            sum += v;
            squares += v * v;
        }
        double mean = sum / length;
        return (mean, Math.Sqrt(Math.Max(0, squares / length - mean * mean)));
    }

    /// <summary>
    /// The part of an original that is kept: what the frame cut leaves, less the class's inset share from every side,
    /// cropped around its centre to the shape the game keeps.
    /// </summary>
    public static Box Kept(int width, int height, Cut cut, double inset, int keepW, int keepH)
    {
        int x = cut.Left, y = cut.Top, w = width - cut.Left - cut.Right, h = height - cut.Top - cut.Bottom;
        if (w < 16 || h < 16) (x, y, w, h) = (0, 0, width, height);   // never cut a picture away
        int ix = (int)Math.Round(w * inset), iy = (int)Math.Round(h * inset);
        if (w - 2 * ix >= 16 && h - 2 * iy >= 16) (x, y, w, h) = (x + ix, y + iy, w - 2 * ix, h - 2 * iy);
        // To the keep shape, around the centre: the wider or the taller part goes.
        if ((long)w * keepH > (long)h * keepW)
        {
            int narrower = Math.Max(1, (int)Math.Round(h * (double)keepW / keepH));
            x += (w - narrower) / 2;
            w = narrower;
        }
        else
        {
            int lower = Math.Max(1, (int)Math.Round(w * (double)keepH / keepW));
            y += (h - lower) / 2;
            h = Math.Min(lower, h);
        }
        return new Box(x, y, w, h);
    }

    /// <summary>What was cut, in a few words for a tile: "frame cut: 6% left and right". Empty when nothing was.</summary>
    public static string Words(Cut cut, int width, int height)
    {
        if (!cut.Any || width <= 0 || height <= 0) return "";
        var parts = new List<string>();
        Add(parts, Percent(cut.Left, width), Percent(cut.Right, width), "left", "right");
        Add(parts, Percent(cut.Top, height), Percent(cut.Bottom, height), "top", "bottom");
        return "frame cut: " + string.Join(", ", parts);

        static int Percent(int pixels, int of) => pixels <= 0 ? 0 : Math.Max(1, (int)Math.Round(100.0 * pixels / of));
        static void Add(List<string> parts, int a, int b, string first, string second)
        {
            if (a > 0 && a == b) parts.Add($"{a}% {first} and {second}");
            else
            {
                if (a > 0) parts.Add($"{a}% {first}");
                if (b > 0) parts.Add($"{b}% {second}");
            }
        }
    }

    /// <summary>The least width and height, in pixels of the original, of a part the designer sets by hand.</summary>
    public const int LeastByHand = 64;

    /// <summary>What a tile says of a picture whose edges the designer set.</summary>
    public const string ByHand = "edges set by hand";

    /// <summary>More than this share of the width or of the height gone is worth a look by the designer.</summary>
    public const double MuchShare = 0.12;

    public static bool Much(Cut cut, int width, int height) =>
        width > 0 && height > 0 && ((cut.Left + cut.Right) / (double)width > MuchShare || (cut.Top + cut.Bottom) / (double)height > MuchShare);
}
