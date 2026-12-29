using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio.Tests;

/// <summary>The suggestions: a comparison of words, tried on small texts and on the real list of pictures.</summary>
public class MatchingTests
{
    [Fact]
    public void Words_are_compared_by_their_stem_and_empty_words_are_left_out()
    {
        Assert.Equal(["knight", "shield"], Matching.WordsOf("The knight’s own shield, and a hand on it"));
        foreach ((string a, string b) in new[] { ("shields", "shield"), ("bleeding", "bleed"), ("crossed", "crosses"), ("berries", "berry"), ("chopping", "chopped"), ("torches", "torch"), ("blades", "blade") })
            Assert.Equal(Matching.Stem(a), Matching.Stem(b));
        Assert.NotEqual(Matching.Stem("cross"), Matching.Stem("crow"));
        Assert.Equal(["bleed", "spring", "king"], new[] { "bleed", "spring", "king" }.Select(Matching.Stem));
    }

    [Fact]
    public void What_shares_telling_words_comes_first_and_says_which_words_they_are()
    {
        using var repo = new TestRepo();
        var matching = new Matching(repo.Data);
        var record = new JsonObject { ["subject"] = "a round shield in barley", ["setting"] = "a field at noon", ["mood"] = "Stubborn." };
        List<Fit> fits = matching.For(record, "card/strike", null, repo.Data.Assets.Where(a => a.Class == "card").Select(a => (a, 1.0)), 6);
        Assert.Equal("card/guard", fits[0].Asset.Id);
        Assert.Contains("\"shield\"", fits[0].Why);
        Assert.EndsWith("in its prompt, \"guard\" (goes with \"shield\") in its name", fits[0].Why);
        Assert.DoesNotContain(fits, f => f.Asset.Id == "card/tr_oathbound");   // nothing in common: it is not named

        // A word of the same family counts too, and it is said which word it goes with.
        fits = matching.For(new JsonObject { ["subject"] = "knights who swear" }, null, null, [(repo.Asset("card/tr_oathbound"), 1), (repo.Asset("hero/sworn"), 1)], 6);
        Assert.Contains(fits, f => f.Asset.Id == "hero/sworn" && f.Why.Contains("\"knight\"", StringComparison.Ordinal));
        Assert.Contains(fits, f => f.Why.Contains("(goes with \"swear\")", StringComparison.Ordinal));

        // The name of a card's school counts a little.
        JsonNode list = JsonNode.Parse(Draw.Text(repo.Layout.AssetsFile))!;
        foreach (JsonNode? one in list["assets"]!.AsArray()) if ((string?)one!["id"] == "card/tr_oathbound") one["facts"] = new JsonObject { ["school"] = "The Crooked Lantern" };
        File.WriteAllText(repo.Layout.AssetsFile, list.ToJsonString());
        repo.Data.Refresh();
        fits = matching.For(new JsonObject { ["subject"] = "a lantern on a hook" }, null, null, [(repo.Asset("card/tr_oathbound"), 1), (repo.Asset("card/guard"), 1)], 6);
        Assert.Equal(("card/tr_oathbound", "\"lantern\" in its school"), (Assert.Single(fits).Asset.Id, fits[0].Why));

        // The designer's note speaks for the picture as well.
        fits = matching.For(record, null, "a hilt in a chapel", [(repo.Asset("card/tr_oathbound"), 1)], 6);
        Assert.Equal("card/tr_oathbound", Assert.Single(fits).Asset.Id);
        Assert.Empty(matching.For([], null, null, repo.Data.Assets.Select(a => (a, 1.0)), 6));
    }

    [Fact]
    public void On_the_real_list_the_name_the_setting_and_the_mood_of_a_card_lead_to_that_card()
    {
        // The comparison is a rough one; this holds that it finds its way among all the cards there really are.
        var layout = new Layout(TestRepo.RealRepo);
        var data = new StudioData(layout);
        data.Refresh();
        var matching = new Matching(data);
        List<(Asset, double)> cards = data.Assets.Where(a => a.Class == "card").Select(a => (a, 1.0)).ToList();
        int asked = 0, among = 0;
        foreach (Asset asset in data.Assets.Where(a => a.Class == "card"))
        {
            if (data.Prompt(asset.Id) is not { Subject: { } } prompt) continue;
            asked++;
            var record = new JsonObject { ["subject"] = asset.Name, ["setting"] = prompt.Setting ?? "", ["mood"] = prompt.Mood ?? "" };
            if (matching.For(record, null, null, cards, 6).Any(f => f.Asset.Id == asset.Id)) among++;
        }
        if (asked == 0) return;
        Assert.True(among > asked * .9, $"{among} of {asked}");
    }
}
