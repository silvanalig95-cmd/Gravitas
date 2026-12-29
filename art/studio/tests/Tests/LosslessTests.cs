using System.Text.Json.Nodes;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats.Png;
using SixLabors.ImageSharp.Formats.Png.Chunks;
using SixLabors.ImageSharp.PixelFormats;
using SixLabors.ImageSharp.Processing;
using Run = Gravitas.ArtStudio.Tests.StudioTests.Run;
using static Gravitas.ArtStudio.Tests.SeveralPicturesTests;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// A finished picture is saved without loss, as a PNG. A picture the first version saved as a JPEG stays valid until
/// it is made again from its original, which needs no painting; the two never lie side by side.
/// </summary>
public class LosslessTests
{
    private const string Sworn = "hero/sworn", Town = "place/market-town", Strike = "card/strike", Guard = "card/guard";

    /// <summary>What the kept picture must be: the part of the original the record names, brought to a size.</summary>
    private static byte[] Expected(byte[] originalPng, JsonNode kept, int w, int h)
    {
        using Image<Rgb24> image = Image.Load<Rgb24>(originalPng);
        var box = new Rectangle((int)kept[0]!, (int)kept[1]!, (int)kept[2]!, (int)kept[3]!);
        image.Mutate(x =>
        {
            x.Crop(box);
            if ((box.Width, box.Height) != (w, h)) x.Resize(w, h, KnownResamplers.Lanczos3);
        });
        var rgb = new byte[w * h * 3];
        image.CopyPixelDataTo(rgb);
        return rgb;
    }

    // ------------------------------------------------------------------ the file

    [Fact]
    public void A_picture_kept_at_the_size_it_was_painted_has_every_pixel_of_the_original()
    {
        using var repo = new TestRepo();
        // as the figures and the places of the game are kept: at their painted size
        PictureClass figure = repo.ClassOf(Sworn) with { KeepW = 192, KeepH = 288 };
        byte[] original = Draw.Painted(figure, 5);

        Pictures.Made made = Pictures.MakeFinal(original, figure, repo.Style.Trim);

        Assert.True(Pictures.IsWholePng(made.Png));
        (int w, int h, byte[] pixels) = Draw.Pixels(made.Png);
        Assert.Equal((192, 288), (w, h));
        Assert.Equal(Draw.Pixels(original).Rgb, pixels);                 // not one pixel differs: nothing was lost
        Assert.Equal(new Box(0, 0, 192, 288), made.Kept);
    }

    [Fact]
    public void A_saved_picture_reads_back_as_a_PNG_with_exactly_the_pixels_of_the_cut_and_resized_original()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset(Strike);
        PictureClass card = repo.ClassOf(Strike);                         // painted at 256, kept at 128
        // an original as ComfyUI sends it: with a pale frame the painter added, and with its workflow written into the file
        Image<Rgb24> image = Draw.Grain(card.PaintW, card.PaintH, 21, low: 20, high: 90);
        Draw.Fill(image, 0, 0, 16, card.PaintH, new Rgb24(232, 226, 210));
        Draw.Fill(image, card.PaintW - 16, 0, card.PaintW, card.PaintH, new Rgb24(232, 226, 210));
        image.Metadata.GetPngMetadata().TextData.Add(new PngTextData("prompt", "{\"1\":{\"class_type\":\"KSampler\"}}", "", ""));
        byte[] original;
        using (var stream = new MemoryStream())
        {
            image.Save(stream, new PngEncoder());
            original = stream.ToArray();
        }
        image.Dispose();
        Assert.Contains("tEXt", Draw.PngChunks(original));
        Library library = repo.NewLibrary();

        library.Arrive(strike, card, repo.Style.Trim, 11, false, original, Draw.Record(11));

        byte[] saved = File.ReadAllBytes(repo.Layout.FinalFile(Strike));
        JsonObject record = library.RecordOf(Strike)!;
        // a PNG of 24 bits a pixel, and nothing but the picture in it: what ComfyUI wrote into the original is not passed on
        Assert.True(Pictures.IsWholePng(saved));
        Assert.Equal((8, 2, 0), (saved[24], saved[25], saved[28]));
        Assert.All(Draw.PngChunks(saved), chunk => Assert.Contains(chunk, new[] { "IHDR", "IDAT", "IEND" }));
        Assert.DoesNotContain("KSampler", System.Text.Encoding.Latin1.GetString(saved));
        Assert.Equal(original, File.ReadAllBytes(repo.Layout.OriginalFile(Strike)));          // the original keeps everything
        // the pixels: the part the record names, at the kept size; decoded and compared one by one
        Assert.Equal("[20,20,216,216]", record["kept"]!.ToJsonString());
        (int w, int h, byte[] pixels) = Draw.Pixels(saved);
        Assert.Equal((card.KeepW, card.KeepH), (w, h));
        Assert.Equal(Expected(original, record["kept"]!, card.KeepW, card.KeepH), pixels);
        // the record says how the picture was saved, and the list for the game names the PNG
        Assert.Equal("png", (string)record["saved"]!);
        Assert.Equal("[128,128]", record["keep"]!.ToJsonString());
        Assert.Equal("card/strike.png", (string)Manifest(repo)[Strike]!["file"]!);
        Assert.Equal((128, 128), Pictures.SizeOf(repo.Layout.FinalFile(Strike)));
        Assert.False(File.Exists(repo.Layout.FinalFile(Strike, jpeg: true)));
    }

    // ------------------------------------------------------------------ a folder of JPEG pictures

    [Fact]
    public async Task A_folder_of_JPEG_pictures_is_read_shown_and_made_again_without_painting()
    {
        (Run run, Old010 old) = await OpenOldFolder(job: false);
        await using Run _ = run;
        await run.UntilReady();
        Layout at = run.Repo.Layout;
        PictureClass card = run.Repo.ClassOf(Strike), figure = run.Repo.ClassOf(Sworn);
        byte[] strikeOriginal = File.ReadAllBytes(at.OriginalFile(Strike)), swornOriginal = File.ReadAllBytes(at.OriginalFile(Sworn));
        Dictionary<string, string> originalsBefore = run.Repo.FilesUnder(at.Originals);

        // read and shown: three finished pictures, listed under the names they have
        JsonObject state = run.State();
        Assert.Equal([Guard, Strike, Sworn], run.Finished().Order(StringComparer.Ordinal));
        Assert.Equal(1, (int)state["assets"]![Strike]!["m"]!);            // can be made again: its original is here
        Assert.Equal(1, (int)state["assets"]![Sworn]!["m"]!);
        Assert.Null(state["assets"]![Guard]!["m"]);
        Assert.Equal(1, (int)state["assets"]![Guard]!["mo"]!);            // would need it, and its original is not on this computer
        JsonObject disk = state["disk"]!.AsObject();
        Assert.Equal(3, (int)disk["pictures"]!);
        Assert.Equal(old.StrikeJpg.Length + old.GuardJpg.Length + old.SwornJpg.Length, (long)disk["bytes"]!);
        Assert.Equal(old.StrikeJpg.Length + old.SwornJpg.Length, (long)disk["remakeNow"]!);
        // the estimate: as many bytes for each kept pixel as the original's file has for each of its own
        long estimate = (long)strikeOriginal.Length * card.KeepW * card.KeepH / (card.PaintW * card.PaintH) + (long)swornOriginal.Length * figure.KeepW * figure.KeepH / (figure.PaintW * figure.PaintH);
        Assert.InRange((long)disk["remakeThen"]!, estimate - 2, estimate + 2);
        Assert.Equal(0, (int)disk["making"]!);
        JsonObject strike = run.Detail(Strike)["final"]!.AsObject(), guard = run.Detail(Guard)["final"]!.AsObject();
        Assert.Equal((true, true, false, "card/strike.jpg"), ((bool)strike["jpeg"]!, (bool)strike["canRemake"]!, (bool)strike["noOriginalToRemake"]!, (string)strike["file"]!));
        Assert.Equal("[128,128]", strike["sizeThen"]!.ToJsonString());
        Assert.Equal((true, false, true), ((bool)guard["jpeg"]!, (bool)guard["canRemake"]!, (bool)guard["noOriginalToRemake"]!));

        // one picture, on its own page: its original is missing, and that is said plainly
        Said one = run.Studio.Remake(Guard);
        Assert.False(one.Ok);
        Assert.Equal("The painted original of this picture is not on this computer, so it cannot be made again here. It was painted on another computer, or its original was taken away. The picture stays as it is.", one.Message);

        // "Make them again"
        Said said = run.Studio.Remake();
        Assert.True(said.Ok);
        Assert.Equal("2 pictures are being made again from their originals. This takes about a second for each. Nothing is painted. The top of the page says how many are left. 1 picture is left as it is: its original is not on this computer.", said.Message);
        await run.Until(() => (int)run.State()["disk"]!["making"]! == 0 && run.State()["disk"]!["said"] != null, "the pictures to be made again");

        // the files: a PNG for each, the JPEG gone in the same step; the one without an original as it was
        Assert.True(File.Exists(at.FinalFile(Strike)));
        Assert.True(File.Exists(at.FinalFile(Sworn)));
        Assert.False(File.Exists(at.FinalFile(Strike, jpeg: true)));
        Assert.False(File.Exists(at.FinalFile(Sworn, jpeg: true)));
        Assert.Equal(old.GuardJpg, File.ReadAllBytes(at.FinalFile(Guard, jpeg: true)));
        Assert.False(File.Exists(at.FinalFile(Guard)));
        NoPairs(run.Repo);
        // the pictures: every pixel as the original gives it, at the kept size
        Assert.Equal(Expected(strikeOriginal, JsonNode.Parse($"[0,0,{card.PaintW},{card.PaintH}]")!, card.KeepW, card.KeepH), Draw.Pixels(File.ReadAllBytes(at.FinalFile(Strike))).Rgb);
        Assert.Equal(Expected(swornOriginal, JsonNode.Parse($"[0,0,{figure.PaintW},{figure.PaintH}]")!, figure.KeepW, figure.KeepH), Draw.Pixels(File.ReadAllBytes(at.FinalFile(Sworn))).Rgb);
        // the list for the game
        JsonObject manifest = Manifest(run.Repo);
        Assert.Equal(("card/strike.png", "hero/sworn.png", "card/guard.jpg"), ((string)manifest[Strike]!["file"]!, (string)manifest[Sworn]!["file"]!, (string)manifest[Guard]!["file"]!));
        Assert.Equal(Old010.T(File.ReadAllBytes(at.FinalFile(Strike))), (long)manifest[Strike]!["t"]!);
        Assert.NotEqual(Old010.T(old.StrikeJpg), (long)manifest[Strike]!["t"]!);              // the game is told the picture changed
        // the records: the same painting, now saved as a PNG; the record of the picture that stayed is letter for letter as it was
        JsonObject records = Records(run.Repo);
        Assert.Equal((12L, "png", "2026-12-01T10:20:30Z"), ((long)records[Strike]!["seed"]!, (string)records[Strike]!["saved"]!, (string)records[Strike]!["painted"]!));
        Assert.Equal((33L, "png"), ((long)records[Sworn]!["seed"]!, (string)records[Sworn]!["saved"]!));
        Assert.Null(records[Guard]!["saved"]);
        Assert.Contains(old.RecordBlocks[Guard], Draw.Text(at.Records));
        // nothing was painted, nothing went to the removed folder, and no original was touched
        Assert.Empty(run.Comfy.Received);
        Assert.Equal(originalsBefore, run.Repo.FilesUnder(at.Originals));
        // a picture that had been looked at is not new again: it is the same painting
        Assert.Null(run.Row(Strike)["n"]);
        Assert.Null(run.Row(Sworn)["n"]);
        // what the top of the page says afterwards, with the cost on the disk
        long before = old.StrikeJpg.Length + old.SwornJpg.Length, after = new FileInfo(at.FinalFile(Strike)).Length + new FileInfo(at.FinalFile(Sworn)).Length;
        Assert.Equal($"2 pictures were made again from their originals. Their files took {Kb(before)} before and take {Kb(after)} now. Nothing was painted, and nothing went to the removed folder. 1 picture was left as it is: its original is not on this computer.",
            (string)run.State()["disk"]!["said"]!);
        Assert.True(after > before);
        Assert.Null(run.Row(Strike)["m"]);
        Assert.Equal(1, (int)run.Row(Guard)["mo"]!);
        Assert.Equal(0, (long)run.State()["disk"]!["remakeNow"]!);

        // pressed again: nothing is left to do, and the one that cannot be done is named again
        Said again = run.Studio.Remake();
        Assert.Equal("No picture was made again. 1 picture is left as it is: its original is not on this computer.", again.Message);
        // a restart with nothing but the files shows the same
        string manifestText = ManifestText(run.Repo), recordsText = Draw.Text(at.Records);
        await run.Restart(emptyOwnFolder: true);
        Assert.Equal([Guard, Strike, Sworn], run.Finished().Order(StringComparer.Ordinal));
        Assert.Equal(manifestText, ManifestText(run.Repo));
        Assert.Equal(recordsText, Draw.Text(at.Records));
    }

    private static string Kb(long bytes) => bytes >= 100_000 ? (bytes / 1e6).ToString("0.0", System.Globalization.CultureInfo.InvariantCulture) + " MB" : Math.Max(1, (long)Math.Round(bytes / 1e3)) + " KB";

    /// <summary>No picture of the game lies in art/final both as a PNG and as a JPEG.</summary>
    private static void NoPairs(TestRepo repo)
    {
        foreach (string jpeg in Directory.GetFiles(repo.Layout.Final, "*.jpg", SearchOption.AllDirectories))
            Assert.False(File.Exists(Path.ChangeExtension(jpeg, ".png")), "A JPEG lies beside its PNG: " + jpeg);
    }

    [Fact]
    public async Task One_open_picture_is_made_again_at_once_with_the_same_frame_cut()
    {
        var run = new Run(start: false);
        await using Run _ = run;
        // A picture of the first version whose original has a frame, and whose record says what was cut then.
        Old010 old = Old010.Write(run.Repo, run.Own);
        File.Delete(run.Own.LineFile);
        Layout at = run.Repo.Layout;
        PictureClass card = run.Repo.ClassOf(Strike);
        Image<Rgb24> image = Draw.Grain(card.PaintW, card.PaintH, 21, low: 20, high: 90);
        Draw.Fill(image, 0, 0, 16, card.PaintH, new Rgb24(232, 226, 210));
        Draw.Fill(image, card.PaintW - 16, 0, card.PaintW, card.PaintH, new Rgb24(232, 226, 210));
        byte[] original = Draw.Png(image);
        File.WriteAllBytes(at.OriginalFile(Strike), original);
        // the record of that version: 20 pixels cut from the left and from the right
        string records = Draw.Text(at.Records);
        int start = records.IndexOf("\"card/strike\"", StringComparison.Ordinal), cut = records.IndexOf("\"cut\": {", start, StringComparison.Ordinal), end = records.IndexOf("]", records.IndexOf("\"kept\"", cut, StringComparison.Ordinal), StringComparison.Ordinal);
        records = records[..cut] + "\"cut\": {\n        \"left\": 20,\n        \"right\": 20,\n        \"top\": 0,\n        \"bottom\": 0\n      },\n      \"kept\": [\n        20,\n        20,\n        216,\n        216\n      " + records[end..];
        File.WriteAllText(at.Records, records);
        await run.Restart(emptyOwnFolder: false);
        await run.UntilReady();
        long was = old.StrikeJpg.Length;

        Said said = run.Studio.Remake(Strike);

        Assert.True(said.Ok, said.Message);
        long now = new FileInfo(at.FinalFile(Strike)).Length;
        Assert.Equal($"The picture was made again from its original. Nothing was painted, and nothing went to the removed folder. Its file took {Kb(was)} before and takes {Kb(now)} now.", said.Message);
        JsonObject record = Records(run.Repo)[Strike]!.AsObject();
        Assert.Equal("{\"left\":20,\"right\":20,\"top\":0,\"bottom\":0}", record["cut"]!.ToJsonString());     // the same cut as then
        Assert.Equal("[20,20,216,216]", record["kept"]!.ToJsonString());
        Assert.Equal(Expected(original, record["kept"]!, card.KeepW, card.KeepH), Draw.Pixels(File.ReadAllBytes(at.FinalFile(Strike))).Rgb);
        Assert.False(File.Exists(at.FinalFile(Strike, jpeg: true)));
        Assert.False((bool)run.Detail(Strike)["final"]!["canRemake"]!);
        Assert.False((bool)run.Detail(Strike)["final"]!["jpeg"]!);
        Assert.Null(run.Row(Strike)["n"]);                                // it was looked at, and it still is
        // "Keep the whole picture" still works on it, and the choice is kept when it is made again
        Assert.True(run.Studio.KeepWhole(Strike, true).Ok);
        Assert.Equal("[0,0,256,256]", Records(run.Repo)[Strike]!["kept"]!.ToJsonString());
        Assert.True(run.Studio.Remake(Strike).Ok);
        Assert.True((bool)Records(run.Repo)[Strike]!["whole"]!);
        Assert.Equal("[0,0,256,256]", Records(run.Repo)[Strike]!["kept"]!.ToJsonString());
    }

    // ------------------------------------------------------------------ never side by side

    [Fact]
    public async Task A_JPEG_never_stays_beside_the_PNG_of_the_same_picture()
    {
        (Run run, Old010 old) = await OpenOldFolder(job: false);
        await using Run _ = run;
        await run.UntilReady();
        Layout at = run.Repo.Layout;

        // "Keep the whole picture" writes the picture again: as a PNG, and the JPEG is gone
        Assert.True(run.Studio.KeepWhole(Strike, true).Ok);
        Assert.True(File.Exists(at.FinalFile(Strike)));
        Assert.False(File.Exists(at.FinalFile(Strike, jpeg: true)));
        NoPairs(run.Repo);

        // a further picture beside a JPEG main picture; then the two change places, each keeping its kind of file
        Assert.True(run.Studio.Add(Sworn, 31).Ok);
        byte[] second = File.ReadAllBytes(at.FinalFile(Sworn, 2));
        Assert.True(run.Studio.MakeMain(Sworn, 2).Ok);
        Assert.Equal(second, File.ReadAllBytes(at.FinalFile(Sworn)));                              // hero/sworn.png: what was number 2
        Assert.Equal(old.SwornJpg, File.ReadAllBytes(at.FinalFile(Sworn, 2, jpeg: true)));         // hero/sworn.2.jpg: what was the main picture
        Assert.False(File.Exists(at.FinalFile(Sworn, jpeg: true)));
        Assert.False(File.Exists(at.FinalFile(Sworn, 2)));
        JsonObject entry = Manifest(run.Repo)[Sworn]!.AsObject();
        Assert.Equal(("hero/sworn.png", "hero/sworn.2.jpg"), ((string)entry["file"]!, (string)entry["more"]![0]!["file"]!));
        Assert.Equal([31L, 33L], SeedsOf(run, Sworn));
        NoPairs(run.Repo);

        // the main picture is removed: the JPEG takes its place and its plain name, still a JPEG
        Assert.True(run.Studio.Delete(Sworn).Ok);
        Assert.Equal(old.SwornJpg, File.ReadAllBytes(at.FinalFile(Sworn, jpeg: true)));
        Assert.False(File.Exists(at.FinalFile(Sworn)));
        Assert.Equal(second, File.ReadAllBytes(Path.Combine(at.Removed, "hero", "sworn__31.final.png")));   // nothing is erased
        Assert.Equal("hero/sworn.jpg", (string)Manifest(run.Repo)[Sworn]!["file"]!);
        NoPairs(run.Repo);

        // "Delete and paint again" on a JPEG: it goes to the removed folder as the JPEG it is, and the new one is a PNG
        Assert.True(run.Studio.Repaint(Guard).Ok);
        await run.Until(() => run.StateOf(Guard) == "finished", "the new picture of the card");
        Assert.Equal(old.GuardJpg, File.ReadAllBytes(Path.Combine(at.Removed, "card", "guard__21.jpg")));
        Assert.True(File.Exists(at.FinalFile(Guard)));
        Assert.False(File.Exists(at.FinalFile(Guard, jpeg: true)));
        NoPairs(run.Repo);
    }

    [Fact]
    public void Where_an_interrupted_step_left_both_the_PNG_is_the_picture_and_the_JPEG_goes()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset(Strike);
        PictureClass card = repo.ClassOf(Strike);
        Library first = repo.NewLibrary();
        first.Arrive(strike, card, repo.Style.Trim, 11, false, Draw.Painted(card, 1), Draw.Record(11));
        byte[] png = File.ReadAllBytes(repo.Layout.FinalFile(Strike));
        // the JPEG of the first version is there still, as if the program had been closed between the two steps
        File.WriteAllBytes(repo.Layout.FinalFile(Strike, jpeg: true), Draw.OldJpeg(Draw.Painted(card, 1), 128, 128));

        Library library = repo.NewLibrary();
        Library.Files files = library.Look(now: true)[Strike];

        Assert.False(files.Final!.Jpeg);
        Assert.Equal(Old010.T(png), files.Final.T);
        Assert.False(File.Exists(repo.Layout.FinalFile(Strike, jpeg: true)));
        Assert.Equal(png, File.ReadAllBytes(repo.Layout.FinalFile(Strike)));
        Assert.Equal("card/strike.png", (string)Manifest(repo)[Strike]!["file"]!);
    }

    // ------------------------------------------------------------------ another size, another shape

    private static void SetCardSizes(TestRepo repo, string paint, string keep)
    {
        string style = File.ReadAllText(repo.Layout.StyleFile);
        Assert.Contains("\"paint\": [256, 256], \"keep\": [128, 128]", style);
        File.WriteAllText(repo.Layout.StyleFile, style.Replace("\"paint\": [256, 256], \"keep\": [128, 128]", $"\"paint\": [{paint}], \"keep\": [{keep}]"));
    }

    [Fact]
    public async Task When_a_class_keeps_its_pictures_larger_they_are_made_again_at_the_new_size()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.Paint(Strike);
        await run.Until(() => run.StateOf(Strike) == "finished", "the picture of the card");
        await run.UntilIdle();
        Assert.Null(run.Row(Strike)["m"]);                                // saved as pictures are saved now, at the size its class keeps
        Assert.Equal("No picture was made again. Every finished picture is saved without loss already, at the size the game keeps.", run.Studio.Remake().Message);
        byte[] original = File.ReadAllBytes(run.Repo.Layout.OriginalFile(Strike));

        SetCardSizes(run.Repo, "256, 256", "192, 192");                   // the same shape, kept larger
        await run.Until(() => run.Row(Strike)["m"] != null, "the picture to count as one that can be made again");
        Assert.Null(run.Row(Strike)["sh"]);
        Assert.Null(run.Row(Strike)["x"]);
        Assert.Equal("[192,192]", run.Detail(Strike)["final"]!["sizeThen"]!.ToJsonString());

        Assert.True(run.Studio.Remake(Strike).Ok);
        Assert.Equal((192, 192), Pictures.SizeOf(run.Repo.Layout.FinalFile(Strike)));
        Assert.Equal("[192,192]", Records(run.Repo)[Strike]!["keep"]!.ToJsonString());
        Assert.Equal(Expected(original, JsonNode.Parse("[0,0,256,256]")!, 192, 192), Draw.Pixels(File.ReadAllBytes(run.Repo.Layout.FinalFile(Strike))).Rgb);
        Assert.Equal((192, 192), ((int)Manifest(run.Repo)[Strike]!["w"]!, (int)Manifest(run.Repo)[Strike]!["h"]!));
        Assert.Null(run.Row(Strike)["m"]);
    }

    [Fact]
    public async Task A_picture_painted_in_the_old_shape_keeps_its_shape_and_counts_as_one_to_paint_again()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.Paint(Strike);
        run.Studio.Paint(Guard);
        await run.Until(() => run.StateOf(Strike) == "finished" && run.StateOf(Guard) == "finished", "two square pictures of cards");
        await run.UntilIdle();
        long first = Seeds.First(Strike);

        // Cards are wider than high from now on: painted at 256 by 192, kept at 192 by 144.
        SetCardSizes(run.Repo, "256, 192", "192, 144");
        await run.Until(() => run.Row(Strike)["sh"] != null, "the picture to count as painted in the old shape");

        JsonObject row = run.Row(Strike);
        Assert.Equal(1, (int)row["x"]!);                                  // it shows under "prompt changed since painted", to be painted again
        Assert.Null(row["pc"]);                                           // though its prompt is what it was
        Assert.Equal(1, (int)row["m"]!);                                  // and it can be made again, in its own shape
        JsonObject picture = run.Detail(Strike)["final"]!.AsObject();
        Assert.Equal((true, false, true), ((bool)picture["oldShape"]!, (bool)picture["promptChanged"]!, (bool)picture["canRemake"]!));
        Assert.Equal("[192,192]", picture["sizeThen"]!.ToJsonString());   // square still, as wide as the class keeps its pictures

        // made again: it cannot get the new shape without losing part of the painting, so it keeps its own
        Assert.True(run.Studio.Remake(Strike).Ok);
        Assert.Equal((192, 192), Pictures.SizeOf(run.Repo.Layout.FinalFile(Strike)));
        Assert.Equal("[192,192]", Records(run.Repo)[Strike]!["keep"]!.ToJsonString());
        Assert.Equal((192, 192), ((int)Manifest(run.Repo)[Strike]!["w"]!, (int)Manifest(run.Repo)[Strike]!["h"]!));   // the game is told its size, and cuts it to fit
        row = run.Row(Strike);
        Assert.Null(row["m"]);                                            // nothing more can be done without painting
        Assert.Equal((1, 1), ((int)row["sh"]!, (int)row["x"]!));          // and it is still marked, and still one to paint again
        Assert.True((bool)run.Detail(Strike)["final"]!["oldShape"]!);

        // "Paint these again" leaves them alone: their prompt is as it was, and only the shape of the class is another
        Assert.Equal(1, (int)row["xs"]!);
        Assert.Equal("Nothing was added to the waiting line: no picture of this group was painted from an older prompt.", run.Studio.PaintChanged("cards-common").Message);
        Assert.Equal("finished", run.StateOf(Strike));
        Assert.Equal((192, 192), Pictures.SizeOf(run.Repo.Layout.FinalFile(Strike)));

        // "Paint the old shapes again": both square cards are painted anew, in the shape the class has now
        Said said = run.Studio.PaintChanged("cards-common", shapes: true);
        Assert.Equal("2 pictures were moved to the removed folder. New ones from the prompts as they are now are in the waiting line.", said.Message);
        await run.Until(() => run.StateOf(Strike) == "finished" && run.StateOf(Guard) == "finished", "the cards in the new shape");
        await run.UntilIdle();
        Assert.Equal((192, 144), Pictures.SizeOf(run.Repo.Layout.FinalFile(Strike)));
        Assert.Equal("[256,192]", Records(run.Repo)[Strike]!["original"]!.ToJsonString());
        Assert.Equal(first + 1, (long)Records(run.Repo)[Strike]!["seed"]!);
        Assert.Null(run.Row(Strike)["sh"]);
        Assert.Null(run.Row(Strike)["x"]);
        Assert.Null(run.Row(Strike)["xs"]);
        Assert.True(File.Exists(Path.Combine(run.Repo.Layout.Removed, "card", $"strike__{first}.final.png")));
        Assert.Equal("Nothing was added to the waiting line: no picture of this group is in an older shape with its prompt as it was.", run.Studio.PaintChanged("cards-common", shapes: true).Message);
        Assert.Equal("Nothing was added to the waiting line: no picture of this group was painted from an older prompt.", run.Studio.PaintChanged("cards-common").Message);
    }

    // ------------------------------------------------------------------ what a record keeps

    [Fact]
    public async Task Every_record_names_the_asset_its_picture_was_painted_for()
    {
        await using var run = new Run();
        await run.UntilReady();
        run.Studio.Paint(Strike);
        await run.Until(() => run.StateOf(Strike) == "finished", "the picture of the card");
        run.Studio.More(Strike, 1);
        await run.Until(() => run.Row(Strike)["c"] != null, "one to choose from");
        await run.UntilIdle();
        long first = Seeds.First(Strike);

        // the asset, the seed, the whole prompt, and the strength: enough to know the painting wherever its files lie
        JsonObject record = Records(run.Repo)[Strike]!.AsObject();
        Assert.Equal((Strike, first, 1.0), ((string)record["for"]!, (long)record["seed"]!, (double)record["loraStrength"]!));
        Assert.Equal(PromptText.Build(run.Repo.Style, run.Repo.ClassOf(Strike), run.Repo.Data.Prompt(Strike)!), (string)record["prompt"]!);
        JsonNode local = JsonNode.Parse(Draw.Text(run.Repo.Layout.LocalRecords))!["pictures"]![Strike]!;
        Assert.Equal(Strike, (string)local[(first + 1).ToString()]!["for"]!);                 // the one to choose from as well

        // The prompt of the card changes: the picture counts as painted from an older prompt.
        Assert.True(run.Studio.SavePrompt(Strike, "a sword that cuts twice", "over churned mud", "Sudden.", paintAgain: false).Ok);
        Assert.Equal((1, 1), ((int)run.Row(Strike)["pc"]!, (int)run.Row(Strike)["x"]!));
        // A picture whose record says it was painted for another asset is not judged by this asset's prompt.
        string text = Draw.Text(run.Repo.Layout.Records);
        Assert.Contains("\"for\": \"card/strike\"", text);
        File.WriteAllText(run.Repo.Layout.Records, text.Replace("\"for\": \"card/strike\"", "\"for\": \"card/guard\""));
        await run.Until(() => run.Row(Strike)["pc"] == null, "the picture to be exempt");
        Assert.Null(run.Row(Strike)["x"]);
        Assert.False((bool)run.Detail(Strike)["final"]!["promptChanged"]!);
    }
}
