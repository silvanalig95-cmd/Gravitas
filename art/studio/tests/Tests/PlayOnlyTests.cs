using System.Net;
using System.Text;
using System.Text.Json.Nodes;
using Gravitas.ArtStudio.Hosting;
using Microsoft.AspNetCore.Builder;

namespace Gravitas.ArtStudio.Tests;

/// <summary>Started with "Play Gravitas.cmd", the program is the game's server and nothing else: the Studio stays closed until something asks for it.</summary>
public class PlayOnlyTests
{
    [Fact]
    public async Task Playing_opens_nothing_of_the_Studio_and_writes_nothing_and_its_page_opens_it()
    {
        using var repo = new TestRepo();
        var own = repo.NewOwnFolder();
        string game = Path.Combine(repo.Root, "play", "game"), list = Path.Combine(repo.Root, "sound", "voices", "manifest.js");
        Directory.CreateDirectory(game);
        File.WriteAllText(Path.Combine(game, "index.html"), "<!doctype html><title>the game</title>");
        // A list of recordings that the Studio would put right at its start.
        Directory.CreateDirectory(Path.GetDirectoryName(list)!);
        File.WriteAllText(list, "anything");
        Directory.CreateDirectory(Path.Combine(repo.Root, "design", "voices"));
        File.WriteAllText(Path.Combine(repo.Root, "design", "voices", "lines.json"), """{ "speakers": [ { "id": "hero/crone", "name": "The Crone", "lines": [["a1","start","One.",""]] } ] }""");
        Dictionary<string, DateTime> Files() => Directory.GetFiles(repo.Root, "*", SearchOption.AllDirectories).Where(f => !f.StartsWith(own.Folder, StringComparison.Ordinal)).ToDictionary(f => f, File.GetLastWriteTimeUtc);
        Dictionary<string, DateTime> before = Files();

        await using var workshop = new Workshop(repo.Root, own, new Tuning(FakeComfy.Address, PaceMs: 20));
        await using WebApplication app = StudioHost.Build(new Options { Port = 0, Play = true }, workshop, own, new RunningCopyHolder());
        await app.StartAsync();
        using var http = new HttpClient { BaseAddress = new Uri(StudioHost.AddressOf(app)) };

        Assert.Contains("the game", await http.GetStringAsync("/repo/play/game/index.html"));
        Assert.Equal("{}", await http.GetStringAsync("/repo/sound/marks.json"));
        Assert.Equal("GravitasArtStudio", (string)JsonNode.Parse(await http.GetStringAsync("/api/ping"))!["app"]!);
        Assert.Equal(HttpStatusCode.NotFound, (await http.GetAsync("/repo/play/game/nothing.js")).StatusCode);
        Assert.False(workshop.Open);
        Assert.Equal(before, Files());

        // A mark set on a sound while playing opens the sounds, and still neither the pictures nor the voices.
        using var mark = new StringContent("""{"key":"nothing__101","mark":"out"}""", Encoding.UTF8, "application/json");
        Assert.Contains("\"ok\"", await (await http.PostAsync("/api/sound/mark", mark)).Content.ReadAsStringAsync());
        Assert.False(workshop.Open);

        // The page of the Studio: now it is opened, and the list is put right.
        Assert.Equal(6, JsonNode.Parse(await http.GetStringAsync("/api/assets"))!["assets"]!.AsObject().Count);
        Assert.True(workshop.Open);
        Assert.StartsWith("window.GRAVITAS_VOICES", File.Exists(list) ? File.ReadAllText(list) : "");
    }
}
