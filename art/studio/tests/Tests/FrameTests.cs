using System.Text.Json.Nodes;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.PixelFormats;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// The frame trimming, on pictures drawn for the purpose. (It was also run against the designer's own pictures, which
/// are not in the repository; README.md says what came of that.)
/// </summary>
public class FrameTests
{
    private static readonly TrimSettings Trim = new(Search: 0.14, Flat: 5, Same: 5, Min: 6, Step: 2.5, Share: 0.6, PairShare: 0.35, Extra: 4);
    private static readonly Rgb24 Pale = new(236, 230, 216), Dark = new(7, 7, 8), Black = new(0, 0, 0);

    private static Cut Find(Image<Rgb24> image)
    {
        using (image) return Frames.Find(Draw.Luminance(image), image.Width, image.Height, Trim);
    }

    [Fact]
    public void A_picture_of_grain_has_no_frame()
    {
        Assert.Equal(default, Find(Draw.Grain(400, 400)));
        Assert.Equal(default, Find(Draw.Grain(300, 450, 7)));
    }

    [Fact]
    public void A_flat_pale_margin_left_and_right_is_cut_with_a_little_more_for_its_soft_edge()
    {
        Image<Rgb24> image = Draw.Grain(400, 400);
        Draw.Fill(image, 0, 0, 20, 400, Pale);
        Draw.Fill(image, 380, 0, 400, 400, Pale);
        Assert.Equal(new Cut(Left: 24, Right: 24, Top: 0, Bottom: 0), Find(image));
    }

    [Fact]
    public void A_pale_margin_on_all_four_sides_is_cut_on_all_four()
    {
        Image<Rgb24> image = Draw.Grain(400, 400);
        Draw.Fill(image, 0, 0, 400, 400, Pale);
        using Image<Rgb24> inner = Draw.Grain(340, 352, 3);
        for (int y = 0; y < inner.Height; y++) for (int x = 0; x < inner.Width; x++) image[30 + x, 24 + y] = inner[x, y];
        Assert.Equal(new Cut(Left: 34, Right: 34, Top: 28, Bottom: 28), Find(image));
    }

    [Fact]
    public void Dark_bars_down_the_sides_of_a_picture_that_is_half_black_are_cut()
    {
        // The lower half of the picture is as black as the bars: along it the bar does not end at all. More than
        // half of the line still does, so it is a frame.
        Image<Rgb24> image = Draw.Grain(400, 400, 5);
        Draw.Fill(image, 0, 150, 400, 400, Dark);
        Draw.Fill(image, 0, 0, 26, 400, Dark);
        Draw.Fill(image, 374, 0, 400, 400, Dark);
        Cut cut = Find(image);
        Assert.Equal((0, 0), (cut.Left, cut.Right));       // 150 of 400 rows differ: 0.375, under the share for one side alone

        image = Draw.Grain(400, 400, 5);
        Draw.Fill(image, 0, 250, 400, 400, Dark);
        Draw.Fill(image, 0, 0, 26, 400, Dark);
        Draw.Fill(image, 374, 0, 400, 400, Dark);
        Assert.Equal(new Cut(Left: 30, Right: 30, Top: 0, Bottom: 0), Find(image));   // 250 of 400 rows differ: 0.625
    }

    [Fact]
    public void When_one_side_is_a_frame_for_certain_a_fainter_one_across_is_cut_too()
    {
        // Left: the bar ends clearly along 70% of its line. Right: only along 40%, which alone would not count.
        Image<Rgb24> image = Draw.Grain(400, 400, 9);
        Draw.Fill(image, 0, 0, 26, 400, Dark);
        Draw.Fill(image, 374, 0, 400, 400, Dark);
        Draw.Fill(image, 0, 280, 200, 400, Dark);          // left of the middle the picture is black below row 280
        Draw.Fill(image, 200, 160, 400, 400, Dark);        // right of the middle below row 160
        Assert.Equal(new Cut(Left: 30, Right: 30, Top: 0, Bottom: 0), Find(image));

        // Without the certain side, the faint one stays.
        image = Draw.Grain(400, 400, 9);
        Draw.Fill(image, 374, 0, 400, 400, Dark);
        Draw.Fill(image, 200, 160, 400, 400, Dark);
        Assert.Equal(default, Find(image));
    }

    [Fact]
    public void A_flat_black_sky_that_reaches_a_third_of_the_way_down_is_part_of_the_picture()
    {
        Image<Rgb24> image = Draw.Grain(400, 400, 11);
        Draw.Fill(image, 0, 0, 400, 133, Black);
        Assert.Equal(default, Find(image));
    }

    [Fact]
    public void A_band_too_thin_to_be_a_frame_is_left()
    {
        Image<Rgb24> image = Draw.Grain(400, 400, 13);
        Draw.Fill(image, 0, 0, 4, 400, Pale);
        Assert.Equal(default, Find(image));
    }

    [Fact]
    public void A_dark_edge_that_fades_into_the_picture_is_no_frame()
    {
        // The left edge is flat and dark, but it does not end at a line: the picture beside it is as dark almost everywhere.
        Image<Rgb24> image = Draw.Grain(400, 400, 15);
        Draw.Fill(image, 0, 0, 30, 400, Dark);
        Draw.Fill(image, 30, 40, 400, 400, new Rgb24(8, 8, 9));
        Assert.Equal(default, Find(image));
    }

    [Theory]
    [InlineData(400, 400, 0, 0, 0, 0, 0.0, 128, 128, 0, 0, 400, 400)]         // nothing cut: the whole picture
    [InlineData(400, 400, 24, 24, 0, 0, 0.0, 128, 128, 24, 24, 352, 352)]     // cut left and right: cropped to a square around the middle
    [InlineData(400, 400, 0, 0, 40, 0, 0.0, 128, 128, 20, 40, 360, 360)]
    [InlineData(768, 1152, 0, 0, 0, 0, 0.0, 512, 768, 0, 0, 768, 1152)]       // a figure, 2:3
    [InlineData(864, 1152, 22, 22, 0, 0, 0.0, 512, 768, 48, 0, 768, 1152)]    // a wider original: the sides go
    [InlineData(400, 400, 0, 0, 0, 0, 0.05, 128, 128, 20, 20, 360, 360)]      // the inset of a class, from every side
    [InlineData(400, 400, 24, 24, 0, 0, 0.05, 128, 128, 42, 42, 316, 316)]
    public void What_is_kept_of_an_original(int w, int h, int left, int right, int top, int bottom, double inset, int keepW, int keepH, int x, int y, int kw, int kh) =>
        Assert.Equal(new Box(x, y, kw, kh), Frames.Kept(w, h, new Cut(left, right, top, bottom), inset, keepW, keepH));

    [Theory]
    [InlineData(61, 61, 0, 0, "frame cut: 6% left and right", false)]
    [InlineData(45, 45, 31, 31, "frame cut: 4% left and right, 3% top and bottom", false)]
    [InlineData(27, 26, 0, 0, "frame cut: 3% left and right", false)]
    [InlineData(60, 0, 0, 0, "frame cut: 6% left", false)]
    [InlineData(70, 62, 0, 0, "frame cut: 7% left, 6% right", true)]          // more than 12% of the width is gone
    [InlineData(0, 0, 80, 80, "frame cut: 8% top and bottom", true)]
    [InlineData(0, 0, 0, 0, "", false)]
    public void The_cut_in_words_and_whether_it_is_much(int left, int right, int top, int bottom, string words, bool much)
    {
        var cut = new Cut(left, right, top, bottom);
        Assert.Equal(words, Frames.Words(cut, 1024, 1024));
        Assert.Equal(much, Frames.Much(cut, 1024, 1024));
    }

    [Fact]
    public void The_picture_of_the_game_has_the_keep_size_and_carries_no_metadata()
    {
        using var repo = new TestRepo();
        PictureClass figure = repo.ClassOf("hero/sworn");
        Pictures.Made made = Pictures.MakeFinal(Draw.Painted(figure, 1), figure, repo.Style.Trim);

        using Image<Rgb24> picture = Image.Load<Rgb24>(made.Png);
        Assert.Equal((figure.KeepW, figure.KeepH), (picture.Width, picture.Height));
        Assert.Equal((figure.KeepW, figure.KeepH), (made.W, made.H));
        Assert.Null(picture.Metadata.ExifProfile);
        Assert.Null(picture.Metadata.IccProfile);
        Assert.Null(picture.Metadata.XmpProfile);
        Assert.Null(picture.Metadata.IptcProfile);
        // The file is a PNG that holds the picture and nothing else: its head, its pixels, its end.
        Assert.True(Pictures.IsWholePng(made.Png));
        Assert.All(Draw.PngChunks(made.Png), chunk => Assert.Contains(chunk, new[] { "IHDR", "IDAT", "IEND" }));
        // 8 bits for each of red, green and blue; no transparency, not interlaced
        Assert.Equal((8, 2, 0), (made.Png[24], made.Png[25], made.Png[28]));
    }

    [Fact]
    public void The_frame_is_cut_between_the_original_and_the_picture_of_the_game_and_the_record_says_so()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Image<Rgb24> image = Draw.Grain(cls.PaintW, cls.PaintH, 21, low: 20, high: 90);
        Draw.Fill(image, 0, 0, 16, cls.PaintH, Pale);
        Draw.Fill(image, cls.PaintW - 16, 0, cls.PaintW, cls.PaintH, Pale);
        byte[] png = Draw.Png(image);
        Library library = repo.NewLibrary();

        library.Arrive(strike, cls, repo.Style.Trim, 11, false, png, Draw.Record(11));

        Assert.Equal(png, File.ReadAllBytes(repo.Layout.OriginalFile(strike.Id)));        // the original keeps its frame
        JsonObject record = library.RecordOf(strike.Id)!;
        Assert.Equal("{\"left\":20,\"right\":20,\"top\":0,\"bottom\":0}", record["cut"]!.ToJsonString());
        Assert.Equal("[20,20,216,216]", record["kept"]!.ToJsonString());
        Assert.False((bool)record["whole"]!);
        Assert.False(HasPaleEdge(repo.Layout.FinalFile(strike.Id)));
        long cut = library.Of(strike.Id).Final!.T;

        // "Keep the whole picture": the picture of the game is made again from the original, uncut.
        Assert.True(library.Rebuild(strike, cls, repo.Style.Trim, whole: true));
        record = library.RecordOf(strike.Id)!;
        Assert.True((bool)record["whole"]!);
        Assert.Equal("{\"left\":0,\"right\":0,\"top\":0,\"bottom\":0}", record["cut"]!.ToJsonString());
        Assert.Equal("[0,0,256,256]", record["kept"]!.ToJsonString());
        Assert.Equal(11, (long)record["seed"]!);
        Assert.True(HasPaleEdge(repo.Layout.FinalFile(strike.Id)));
        Assert.NotEqual(cut, library.Of(strike.Id).Final!.T);                             // the game is told the picture changed

        // And the reverse.
        Assert.True(library.Rebuild(strike, cls, repo.Style.Trim, whole: false));
        Assert.False((bool)library.RecordOf(strike.Id)!["whole"]!);
        Assert.False(HasPaleEdge(repo.Layout.FinalFile(strike.Id)));
        Assert.Equal(cut, library.Of(strike.Id).Final!.T);
        Assert.Equal(png, File.ReadAllBytes(repo.Layout.OriginalFile(strike.Id)));
    }

    [Fact]
    public void Edges_set_by_hand_hold_when_the_picture_is_made_again_and_until_the_program_is_told_to_look()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Image<Rgb24> image = Draw.Grain(cls.PaintW, cls.PaintH, 21, low: 20, high: 90);
        Draw.Fill(image, 0, 0, 16, cls.PaintH, Pale);
        Draw.Fill(image, cls.PaintW - 16, 0, cls.PaintW, cls.PaintH, Pale);
        byte[] png = Draw.Png(image);
        Library library = repo.NewLibrary();
        library.Arrive(strike, cls, repo.Style.Trim, 11, false, png, Draw.Record(11));
        long found = library.Of(strike.Id).Final!.T;

        Assert.True(library.CutByHand(strike, cls, new Box(40, 60, 128, 128)));
        JsonObject record = library.RecordOf(strike.Id)!;
        Assert.True((bool)record["hand"]!);
        Assert.False((bool)record["whole"]!);
        Assert.Equal("[40,60,128,128]", record["kept"]!.ToJsonString());                  // exactly the part that was chosen
        Assert.Equal("{\"left\":40,\"right\":88,\"top\":60,\"bottom\":68}", record["cut"]!.ToJsonString());
        Assert.Equal(11, (long)record["seed"]!);
        long byHand = library.Of(strike.Id).Final!.T;
        Assert.NotEqual(found, byHand);
        Assert.Equal(png, File.ReadAllBytes(repo.Layout.OriginalFile(strike.Id)));        // the original stays as it was painted

        // Made again from its original: the same part.
        Assert.True(library.Remake(strike, cls, repo.Style.Trim));
        Assert.Equal(byHand, library.Of(strike.Id).Final!.T);
        Assert.True((bool)library.RecordOf(strike.Id)!["hand"]!);

        // Another picture takes its place, and then it comes back: still the same part. The other one has no such note.
        library.Arrive(strike, cls, repo.Style.Trim, 12, true, Draw.Painted(cls, 12), Draw.Record(12));
        library.Use(strike, cls, repo.Style.Trim, 12);
        Assert.Null(library.RecordOf(strike.Id)!["hand"]);
        library.Use(strike, cls, repo.Style.Trim, 11);
        Assert.Equal(byHand, library.Of(strike.Id).Final!.T);
        Assert.Equal("[40,60,128,128]", library.RecordOf(strike.Id)!["kept"]!.ToJsonString());

        // The program looks for the frame again: the note is gone, and the picture is what it was at first.
        Assert.True(library.Rebuild(strike, cls, repo.Style.Trim, whole: false));
        Assert.Null(library.RecordOf(strike.Id)!["hand"]);
        Assert.Equal(found, library.Of(strike.Id).Final!.T);
    }

    [Theory]
    [InlineData(-50, -50, 400, 400, "[0,0,256,256]")]       // past the edges: held to the picture
    [InlineData(0, 0, 200, 100, "[50,0,100,100]")]          // another shape: brought to the shape of the class, around the middle
    [InlineData(200, 200, 40, 40, null)]                    // too small
    [InlineData(230, 10, 100, 100, null)]                   // too little of it lies on the picture
    public void A_part_chosen_by_hand_is_held_to_the_picture_and_to_the_shape_of_its_class(int x, int y, int w, int h, string? kept)
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf(strike.Id);
        Library library = repo.NewLibrary();
        library.Arrive(strike, cls, repo.Style.Trim, 11, false, Draw.Painted(cls, 11), Draw.Record(11));
        long before = library.Of(strike.Id).Final!.T;

        Assert.Equal(kept != null, library.CutByHand(strike, cls, new Box(x, y, w, h)));
        if (kept != null) Assert.Equal(kept, library.RecordOf(strike.Id)!["kept"]!.ToJsonString());
        else Assert.Equal(before, library.Of(strike.Id).Final!.T);
    }

    private static bool HasPaleEdge(string jpegFile)
    {
        using Image<Rgb24> image = Image.Load<Rgb24>(jpegFile);
        Rgb24 edge = image[1, image.Height / 2];
        return edge.R > 200 && edge.G > 200;
    }
}
