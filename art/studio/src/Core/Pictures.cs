using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats;
using SixLabors.ImageSharp.Formats.Jpeg;
using SixLabors.ImageSharp.Formats.Png;
using SixLabors.ImageSharp.PixelFormats;
using SixLabors.ImageSharp.Processing;

namespace Gravitas.ArtStudio;

/// <summary>
/// Makes the picture of the game from a painted original: the frame the painter may have added is cut off, the rest
/// is cropped to the shape the game keeps and scaled down to its size, and it is written as a JPEG without any
/// metadata. The original itself is never changed.
/// </summary>
public static class Pictures
{
    public const int JpegQuality = 88;

    /// <summary>Only PNG is read and only JPEG is written; no other format of the library can be reached.</summary>
    private static readonly Configuration Formats = new(new PngConfigurationModule(), new JpegConfigurationModule());

    /// <summary>The picture of the game, with what was done to the original to make it.</summary>
    public sealed record Made(byte[] Jpeg, int OriginalW, int OriginalH, Cut Cut, Box Kept);

    /// <param name="trim">The numbers of the frame trimming, or null to keep the whole picture.</param>
    public static Made MakeFinal(byte[] png, PictureClass cls, TrimSettings? trim)
    {
        using Image<Rgb24> image = Image.Load<Rgb24>(new DecoderOptions { Configuration = Formats }, png);
        int width = image.Width, height = image.Height;
        Cut cut = default;
        if (trim != null)
        {
            var rgb = new byte[width * height * 3];
            image.CopyPixelDataTo(rgb);
            cut = Frames.Find(Frames.Luminance(rgb, width, height), width, height, trim);
        }
        Box kept = Frames.Kept(width, height, cut, cls.Inset, cls.KeepW, cls.KeepH);
        image.Mutate(x => x.Crop(new Rectangle(kept.X, kept.Y, kept.W, kept.H)).Resize(cls.KeepW, cls.KeepH, KnownResamplers.Lanczos3));
        image.Metadata.ExifProfile = null;
        image.Metadata.IccProfile = null;
        image.Metadata.IptcProfile = null;
        image.Metadata.XmpProfile = null;
        using var jpeg = new MemoryStream();
        image.Save(jpeg, new JpegEncoder { Quality = JpegQuality, SkipMetadata = true });
        return new Made(jpeg.ToArray(), width, height, cut, kept);
    }

    /// <summary>The size of a JPEG file, or null when the file is not one (it may be half written).</summary>
    public static (int W, int H)? JpegSize(string path)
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
