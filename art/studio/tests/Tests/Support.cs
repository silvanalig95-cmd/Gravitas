using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats.Png;
using SixLabors.ImageSharp.PixelFormats;
using SixLabors.ImageSharp.Processing;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// A small repository of its own for one test, under the system's temporary folder: a list of six pictures, a style
/// with small sizes, and prompts. It is removed when the test ends. No test writes into the real repository.
/// </summary>
public sealed class TestRepo : IDisposable
{
    public const string Trigger = "trig_word", World = "The time is long ago.", Edge = "The scene goes on beyond every edge.";
    public const string LoraFile = "testlora.safetensors";

    public TestRepo()
    {
        Root = Path.Combine(Path.GetTempPath(), "gravitas-art-studio-tests", Guid.NewGuid().ToString("N"));
        Layout = new Layout(Root);
        Directory.CreateDirectory(Layout.PromptsFolder);
        File.WriteAllText(Layout.AssetsFile, """
            { "note": "for the tests", "assets": [
              { "id": "hero/sworn", "class": "figure", "group": "characters", "name": "The Sworn", "facts": { "line": "The oath outlived the lord." } },
              { "id": "place/market-town", "class": "place", "group": "places", "name": "Market town", "facts": {} },
              { "id": "card/strike", "class": "card", "group": "cards-common", "name": "Strike", "facts": { "school": "common", "does": "Deal 6." } },
              { "id": "card/guard", "class": "card", "group": "cards-common", "name": "Guard", "facts": { "school": "common" } },
              { "id": "card/tr_oathbound", "class": "card", "group": "cards-common", "name": "Oathbound", "facts": { "school": "common" } },
              { "id": "card/unwritten", "class": "card", "group": "cards-common", "name": "Unwritten", "facts": { "school": "common" } }
            ] }
            """);
        File.WriteAllText(Layout.StyleFile, $$"""
            { "model": "flux1-dev",
              "lora": { "name": "{{LoraFile}}", "strength": 1, "trigger": "{{Trigger}}", "page": "" },
              "world": "{{World}}", "edge": "{{Edge}}",
              "trim": { "search": 0.14, "flat": 5, "same": 5, "min": 6, "step": 2.5, "share": 0.6, "pairShare": 0.35, "extra": 4 },
              "classes": {
                "card": { "label": "Card pictures", "paint": [256, 256], "keep": [128, 128], "inset": 0, "frame": "A close view of {subject}, {setting}. It is large.",
                  "shots": {
                    "close": { "label": "Close detail", "frame": "A close detail: {subject}, {setting}. Nothing else is in view." },
                    "alone": { "label": "A thing by itself", "frame": "One thing by itself: {subject}." },
                    "wide": { "label": "A wide scene", "frame": "A wide scene of {subject}, {setting}, seen from far off." } } },
                "figure": { "label": "Whole figures", "paint": [192, 288], "keep": [128, 192], "inset": 0, "variants": 3, "frame": "A full-length view of {subject}, {setting}." },
                "place": { "label": "Places", "paint": [384, 160], "keep": [288, 120], "inset": 0, "variants": 6, "frame": "A wide view of a quiet place: {subject}." }
              } }
            """);
        File.WriteAllText(Path.Combine(Layout.PromptsFolder, "a.json"), """
            { "_note": "for the tests",
              "hero/sworn": { "subject": "a tired knight", "setting": "on a grey road", "mood": "Worn and steady." },
              "place/market-town": { "subject": "a market square under a low grey sky", "mood": "Busy and wary." },
              "card/strike": { "subject": "a sword that cuts", "setting": "over churned mud", "mood": "Sudden." },
              "card/guard": { "subject": "a shield held high", "setting": "in a barley field", "mood": "Stubborn." },
              "card/tr_oathbound": { "subject": "a hand on a hilt", "setting": "in a cold chapel", "mood": "Bound." } }
            """);
        Data = new StudioData(Layout);
        Data.Refresh();
    }

    public string Root { get; }
    public Layout Layout { get; }
    public StudioData Data { get; }
    public Style Style => Data.Style!;

    public Asset Asset(string id) => Data.Find(id) ?? throw new InvalidOperationException(id);
    public PictureClass ClassOf(string id) => Data.ClassOf(Asset(id))!;
    public Library NewLibrary() => new(Layout, Data.Knows);

    /// <summary>A new folder for the program's own notes, empty.</summary>
    public OwnFolder NewOwnFolder() => new(Path.Combine(Root, "..", Path.GetFileName(Root) + "-own-" + Guid.NewGuid().ToString("N")[..6]));

    /// <summary>Every file under a folder of the repository, with the hash of its content.</summary>
    public Dictionary<string, string> FilesUnder(string folder)
    {
        var found = new Dictionary<string, string>();
        if (!Directory.Exists(folder)) return found;
        foreach (string file in Directory.GetFiles(folder, "*", SearchOption.AllDirectories))
            found[Path.GetRelativePath(Root, file).Replace('\\', '/')] = Draw.Hash(File.ReadAllBytes(file));
        return found;
    }

    public void Dispose()
    {
        string parent = Path.GetDirectoryName(Root)!;
        foreach (string folder in Directory.GetDirectories(parent, Path.GetFileName(Root) + "*"))
        {
            try { Directory.Delete(folder, recursive: true); }
            catch (IOException) { }
        }
        // Files a test laid beside the repository, to see that they cannot be reached from inside it.
        foreach (string file in Directory.GetFiles(parent, Path.GetFileName(Root) + "*"))
        {
            try { File.Delete(file); }
            catch (IOException) { }
        }
        try { if (!Directory.EnumerateFileSystemEntries(parent).Any()) Directory.Delete(parent); }
        catch (IOException) { }
    }

    /// <summary>The real repository this test project was built from. Only ever read.</summary>
    public static string RealRepo =>
        typeof(TestRepo).Assembly.GetCustomAttributes<AssemblyMetadataAttribute>().First(a => a.Key == "RepoRoot").Value!;
}

/// <summary>The words the tests of the first version used for the library, kept so that those tests read as they did.</summary>
public static class OldWords
{
    /// <summary>A picture arrives as the one picture of its asset, or as one to choose from. Says whether it became the picture of the game.</summary>
    public static bool Arrive(this Library library, Asset asset, PictureClass cls, TrimSettings? trim, long seed, bool candidate, byte[] png, JsonObject record) =>
        library.Arrive(asset, cls, trim, seed, candidate ? 0 : 1, png, record) > 0;
}

/// <summary>Pictures drawn for the tests: grain everywhere, so that nothing in them is flat unless a test draws it so.</summary>
public static class Draw
{
    public static string Hash(byte[] bytes) => Convert.ToHexString(SHA256.HashData(bytes));

    /// <summary>A picture of grain around a middle grey, different for every number.</summary>
    public static Image<Rgb24> Grain(int width, int height, int number = 1, int low = 60, int high = 180)
    {
        var random = new Random(number);
        var image = new Image<Rgb24>(width, height);
        for (int y = 0; y < height; y++)
            for (int x = 0; x < width; x++)
            {
                byte v = (byte)random.Next(low, high);
                image[x, y] = new Rgb24(v, (byte)Math.Clamp(v + random.Next(-20, 20), 0, 255), (byte)Math.Clamp(v + number % 40, 0, 255));
            }
        return image;
    }

    public static void Fill(Image<Rgb24> image, int x0, int y0, int x1, int y1, Rgb24 colour)
    {
        for (int y = Math.Max(0, y0); y < Math.Min(image.Height, y1); y++)
            for (int x = Math.Max(0, x0); x < Math.Min(image.Width, x1); x++)
                image[x, y] = colour;
    }

    public static byte[] Png(Image<Rgb24> image)
    {
        using var stream = new MemoryStream();
        image.Save(stream, new PngEncoder());
        image.Dispose();
        return stream.ToArray();
    }

    /// <summary>The names of the pieces a PNG file is made of, in their order.</summary>
    public static List<string> PngChunks(byte[] png)
    {
        var names = new List<string>();
        for (int at = 8; at + 8 <= png.Length;)
        {
            int length = (png[at] << 24) | (png[at + 1] << 16) | (png[at + 2] << 8) | png[at + 3];
            names.Add(Encoding.ASCII.GetString(png, at + 4, 4));
            at += 12 + length;
        }
        return names;
    }

    /// <summary>The pixels of a picture file, three bytes each, with its size.</summary>
    public static (int W, int H, byte[] Rgb) Pixels(byte[] file)
    {
        using Image<Rgb24> image = Image.Load<Rgb24>(file);
        var rgb = new byte[image.Width * image.Height * 3];
        image.CopyPixelDataTo(rgb);
        return (image.Width, image.Height, rgb);
    }

    /// <summary>
    /// A finished picture as the first version of the program saved it: the original brought to a size, as a JPEG of
    /// quality 88 with the colour at half resolution.
    /// </summary>
    public static byte[] OldJpeg(byte[] png, int width, int height)
    {
        using Image<Rgb24> image = Image.Load<Rgb24>(png);
        image.Mutate(x => x.Resize(width, height, KnownResamplers.Lanczos3));
        using var stream = new MemoryStream();
        image.Save(stream, new SixLabors.ImageSharp.Formats.Jpeg.JpegEncoder { Quality = 88 });
        return stream.ToArray();
    }

    /// <summary>A painted picture as ComfyUI would send it for a class: grain at the paint size.</summary>
    public static byte[] Painted(PictureClass cls, int number = 1) => Png(Grain(cls.PaintW, cls.PaintH, number));

    public static float[] Luminance(Image<Rgb24> image)
    {
        var rgb = new byte[image.Width * image.Height * 3];
        image.CopyPixelDataTo(rgb);
        return Frames.Luminance(rgb, image.Width, image.Height);
    }

    public static JsonObject Record(long seed, string prompt = "a prompt") => new()
    {
        ["seed"] = seed, ["prompt"] = prompt, ["model"] = "flux1-dev", ["lora"] = TestRepo.LoraFile, ["painted"] = "2026-01-02T03:04:05Z",
    };

    public static string Text(string path) => File.ReadAllText(path, Encoding.UTF8);
}
