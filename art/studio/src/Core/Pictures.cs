using System.Text.Json.Nodes;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats;
using SixLabors.ImageSharp.Formats.Jpeg;
using SixLabors.ImageSharp.Formats.Png;
using SixLabors.ImageSharp.PixelFormats;
using SixLabors.ImageSharp.Processing;

namespace Gravitas.ArtStudio;

/// <summary>
/// Makes the picture of the game from a painted original: the frame the painter may have added is cut off, the rest
/// is cropped to the shape the game keeps and brought to its size, and it is written as a PNG without any metadata.
/// A PNG loses nothing: every pixel is kept exactly as it was made. (The first version wrote JPEGs, which are far
/// smaller and blur the hard edges of these flat, inked pictures.) The original itself is never changed.
/// </summary>
public static class Pictures
{
    /// <summary>What a record says about how its picture was saved. A record that says nothing is of a JPEG of the first version.</summary>
    public const string SavedPng = "png";

    /// <summary>Whether a record says its picture was saved as pictures are saved now.</summary>
    public static bool SavedAsNow(JsonNode? record) => record.Str("saved") == SavedPng;

    /// <summary>
    /// How the PNG is written: 24 bits a pixel (red, green, blue; no transparency), nothing but the picture itself in
    /// the file, and packed as tightly as the library can pack without loss.
    /// </summary>
    private static readonly PngEncoder Lossless = new()
    {
        ColorType = PngColorType.Rgb,
        BitDepth = PngBitDepth.Bit8,
        CompressionLevel = PngCompressionLevel.BestCompression,
        FilterMethod = PngFilterMethod.Adaptive,
        InterlaceMethod = PngInterlaceMode.None,
        SkipMetadata = true,
    };

    /// <summary>Two sizes have the same shape when their proportions differ by less than one part in a hundred.</summary>
    public static bool SameShape(int w, int h, int otherW, int otherH) =>
        w > 0 && h > 0 && otherW > 0 && otherH > 0 && Math.Abs((double)w * otherH / ((double)h * otherW) - 1) < 0.01;

    /// <summary>
    /// The size the picture of an original is kept at. An original in the shape its class paints now is kept at the
    /// class's size. One in another shape (painted before the class changed its shape) cannot be brought to the new
    /// shape without losing part of it: it keeps its own shape, as wide as the class keeps its pictures (and never
    /// wider than it was painted), and the game cuts it to fit.
    /// </summary>
    public static (int W, int H) KeepSize(PictureClass cls, int originalW, int originalH)
    {
        if (SameShape(originalW, originalH, cls.PaintW, cls.PaintH)) return (cls.KeepW, cls.KeepH);
        int w = Math.Max(1, Math.Min(cls.KeepW, originalW));
        return (w, Math.Max(1, (int)Math.Round(w * (double)originalH / originalW)));
    }

    /// <summary>Only PNG and JPEG are read, and only PNG is written; no other format of the library can be reached.</summary>
    private static readonly Configuration Formats = new(new PngConfigurationModule(), new JpegConfigurationModule());

    /// <summary>The picture of the game, with what was done to the original to make it, and the size it was kept at.</summary>
    public sealed record Made(byte[] Png, int OriginalW, int OriginalH, Cut Cut, Box Kept, int W, int H);

    /// <param name="trim">The numbers of the frame trimming, or null to keep the whole picture.</param>
    /// <param name="sameCut">
    /// When a picture is made again from its original: the frame cut that was found the first time. It is used as it
    /// is, and no frame is looked for again.
    /// </param>
    /// <param name="fit">
    /// The picture was painted for another thing: it is cut to the shape the class has now, whatever shape it was
    /// painted in. Without it, a picture painted in another shape keeps its own (<see cref="KeepSize"/>).
    /// </param>
    /// <param name="byHand">
    /// The cut was set by the designer on the picture itself (<see cref="Library.CutByHand"/>): what it leaves is kept
    /// as it is, and the class's inset share is not taken from it as well.
    /// </param>
    public static Made MakeFinal(byte[] png, PictureClass cls, TrimSettings? trim, Cut? sameCut = null, bool fit = false, bool byHand = false)
    {
        using Image<Rgb24> image = Image.Load<Rgb24>(new DecoderOptions { Configuration = Formats }, png);
        int width = image.Width, height = image.Height;
        Cut cut = default;
        if (sameCut is { } before) cut = before;
        else if (trim != null)
        {
            var rgb = new byte[width * height * 3];
            image.CopyPixelDataTo(rgb);
            cut = Frames.Find(Frames.Luminance(rgb, width, height), width, height, trim);
        }
        (int keepW, int keepH) = fit ? (cls.KeepW, cls.KeepH) : KeepSize(cls, width, height);
        Box kept = Frames.Kept(width, height, cut, byHand ? 0 : cls.Inset, keepW, keepH);
        // A part that has the kept size already is taken as it is, pixel for pixel. Any other is brought to that size.
        image.Mutate(x =>
        {
            x.Crop(new Rectangle(kept.X, kept.Y, kept.W, kept.H));
            if ((kept.W, kept.H) != (keepW, keepH)) x.Resize(keepW, keepH, KnownResamplers.Lanczos3);
        });
        image.Metadata.ExifProfile = null;
        image.Metadata.IccProfile = null;
        image.Metadata.IptcProfile = null;
        image.Metadata.XmpProfile = null;
        using var file = new MemoryStream();
        image.Save(file, Lossless);
        return new Made(file.ToArray(), width, height, cut, kept, keepW, keepH);
    }

    /// <summary>The size of a picture file (a PNG, or a JPEG of the first version), or null when the file does not read as one.</summary>
    public static (int W, int H)? SizeOf(string path)
    {
        try
        {
            ImageInfo info = Image.Identify(new DecoderOptions { Configuration = Formats }, path);
            return (info.Width, info.Height);
        }
        catch (Exception e) when (e is ImageFormatException or IOException or UnauthorizedAccessException or NotSupportedException)
        {
            return null;
        }
    }

    /// <summary>A PNG that came whole: it begins as a PNG does and ends with its closing piece (IEND).</summary>
    public static bool IsWholePng(ReadOnlySpan<byte> bytes)
    {
        ReadOnlySpan<byte> start = [137, 80, 78, 71, 13, 10, 26, 10];
        return bytes.Length >= 20 && bytes[..8].SequenceEqual(start) && bytes[^8..^4].SequenceEqual("IEND"u8);
    }
}
