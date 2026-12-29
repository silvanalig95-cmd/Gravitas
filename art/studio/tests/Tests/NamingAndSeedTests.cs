namespace Gravitas.ArtStudio.Tests;

public class NamingAndSeedTests
{
    [Fact]
    public void The_files_of_a_picture_are_named_after_its_id()
    {
        var layout = new Layout(Path.Combine(Path.GetTempPath(), "r"));
        string repo = layout.Repo;
        Assert.Equal(Path.Combine(repo, "art", "final", "card", "strike.png"), layout.FinalFile("card/strike"));
        Assert.Equal(Path.Combine(repo, "art", "final", "card", "strike.jpg"), layout.FinalFile("card/strike", jpeg: true));   // as the first version saved it
        Assert.Equal(Path.Combine(repo, "art", "originals", "card", "strike.png"), layout.OriginalFile("card/strike"));
        Assert.Equal(Path.Combine(repo, "art", "originals", "card", "strike__4142638859.png"), layout.CandidateFile("card/strike", 4142638859));
        Assert.Equal(Path.Combine(repo, "art", "originals", "removed", "card", "strike__4142638858.png"), layout.RemovedFile("card/strike", "4142638858", ".png"));
        Assert.Equal(Path.Combine(repo, "art", "originals", "removed", "card", "strike__4142638858.jpg"), layout.RemovedFile("card/strike", "4142638858", ".jpg"));
        Assert.Equal(Path.Combine(repo, "art", "final", "card", "tr_oathbound.png"), layout.FinalFile("card/tr_oathbound"));
        Assert.Equal(Path.Combine(repo, "art", "final", "place", "market-town.png"), layout.FinalFile("place/market-town"));
        Assert.Equal(Path.Combine(repo, "art", "final", "manifest.js"), layout.Manifest);
        Assert.Equal(Path.Combine(repo, "art", "final", "records.json"), layout.Records);
        Assert.Equal(Path.Combine(repo, "art", "studio", "data", "prompts-edited.json"), layout.EditedPrompts);
        Assert.Equal("Gravitas/studio/card/strike__4142638858", Layout.ComfyPrefix("card/strike", 4142638858));
    }

    [Theory]
    [InlineData("card/strike", true)]
    [InlineData("card/tr_oathbound", true)]
    [InlineData("place/market-town", true)]
    [InlineData("card/..", false)]
    [InlineData("../strike", false)]
    [InlineData("card/a/b", false)]
    [InlineData("card/a b", false)]
    [InlineData("card/strike\n", false)]
    [InlineData("card\\strike", false)]
    [InlineData("Card/strike", false)]
    [InlineData("card/", false)]
    [InlineData("strike", false)]
    [InlineData("", false)]
    public void Only_an_id_that_can_be_a_file_name_is_an_id(string id, bool isOne)
    {
        Assert.Equal(isOne, Layout.IsId(id));
        if (!isOne) Assert.Throws<ArgumentException>(() => new Layout(Path.GetTempPath()).FinalFile(id));
    }

    [Fact]
    public void The_name_of_a_file_says_whose_it_is_and_with_which_seed()
    {
        var known = new HashSet<string> { "card/strike", "card/tr_oathbound", "card/a__b" };
        Assert.Equal(("card/strike", null, 1), Layout.ReadName("card", "strike", known.Contains));
        Assert.Equal(("card/strike", "123", 0), Layout.ReadName("card", "strike__123", known.Contains));
        Assert.Equal(("card/tr_oathbound", "7", 0), Layout.ReadName("card", "tr_oathbound__7", known.Contains));
        Assert.Equal(("card/a__b", null, 1), Layout.ReadName("card", "a__b", known.Contains));          // an id that itself holds "__"
        Assert.Equal(("card/a__b", "9", 0), Layout.ReadName("card", "a__b__9", known.Contains));
        Assert.Equal(("card/strike", "123-2", 0), Layout.ReadName("card", "strike__123-2", known.Contains));
        Assert.Null(Layout.ReadName("card", "nobody", known.Contains));
        Assert.Null(Layout.ReadName("card", "nobody__5", known.Contains));
    }

    /// <summary>The numbers were worked out apart from the program (FNV-1a over the id's bytes), so the rule cannot drift unseen.</summary>
    [Theory]
    [InlineData("card/strike", 4142638858)]
    [InlineData("card/guard", 1101146421)]
    [InlineData("hero/sworn", 1186135805)]
    [InlineData("card/tr_oathbound", 2899142597)]
    [InlineData("place/market-town", 2754939660)]
    public void The_first_seed_of_a_picture_comes_from_its_id_alone(string id, long seed)
    {
        Assert.Equal(seed, Seeds.First(id));
        Assert.Equal(seed, Seeds.Next(id, []));
    }

    [Fact]
    public void Every_further_picture_takes_the_next_seed_not_yet_used()
    {
        long first = Seeds.First("card/strike");
        Assert.Equal(first + 1, Seeds.Next("card/strike", [first]));
        Assert.Equal(first + 3, Seeds.Next("card/strike", [first, first + 1, first + 2, first + 9]));
        Assert.Equal(first, Seeds.Next("card/strike", [first + 1, 5]));   // the first seed itself, as long as it was never used
    }

    [Fact]
    public void The_files_and_the_records_remember_the_seeds_a_picture_has_used()
    {
        using var repo = new TestRepo();
        Asset strike = repo.Asset("card/strike");
        PictureClass cls = repo.ClassOf("card/strike");
        long first = Seeds.First(strike.Id);
        Library library = repo.NewLibrary();
        Assert.Equal(first, Seeds.Next(strike.Id, library.SeedsUsed(strike.Id)));

        library.Arrive(strike, cls, repo.Style.Trim, first, candidate: false, Draw.Painted(cls, 1), Draw.Record(first));
        Assert.Equal(first + 1, Seeds.Next(strike.Id, library.SeedsUsed(strike.Id)));

        library.Arrive(strike, cls, repo.Style.Trim, first + 1, candidate: true, Draw.Painted(cls, 2), Draw.Record(first + 1));
        library.Delete(strike);                                            // the first goes to the removed folder
        library.Arrive(strike, cls, repo.Style.Trim, first + 2, candidate: false, Draw.Painted(cls, 3), Draw.Record(first + 2));
        Assert.Equal(first + 3, Seeds.Next(strike.Id, library.SeedsUsed(strike.Id)));

        // A program that starts with nothing but the files knows the same. Without the records too, the names of the files still tell.
        Assert.Equal(first + 3, Seeds.Next(strike.Id, repo.NewLibrary().SeedsUsed(strike.Id)));
        File.Delete(repo.Layout.Records);
        File.Delete(repo.Layout.LocalRecords);
        Assert.Subset(repo.NewLibrary().SeedsUsed(strike.Id), new HashSet<long> { first, first + 1 });
        Assert.True(Seeds.Next(strike.Id, repo.NewLibrary().SeedsUsed(strike.Id)) >= first + 2);
    }
}
