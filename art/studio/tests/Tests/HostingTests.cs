using System.Net;
using System.Text;
using System.Text.Json.Nodes;
using Gravitas.ArtStudio.Hosting;
using Microsoft.AspNetCore.Builder;

namespace Gravitas.ArtStudio.Tests;

/// <summary>The web server: only this computer's own page may talk to it, and the repository is served read only.</summary>
public class HostingTests
{
    [Theory]
    [InlineData("127.0.0.1", 8830, "", "", "", "GET", true)]                                         // typed into the address bar
    [InlineData("localhost", 8830, "", "same-origin", "cors", "GET", true)]
    [InlineData("127.0.0.1", 8830, "http://127.0.0.1:8830", "same-origin", "cors", "POST", true)]    // the page's own button
    [InlineData("127.0.0.1", 8830, "", "cross-site", "navigate", "GET", true)]                       // a link from elsewhere opens the page
    [InlineData("evil.example", 8830, "", "", "", "GET", false)]                                     // another name pointed at this computer
    [InlineData("127.0.0.1", 9999, "", "", "", "GET", false)]
    [InlineData("127.0.0.1", 8830, "http://evil.example", "cross-site", "cors", "POST", false)]      // another site's script
    [InlineData("127.0.0.1", 8830, "http://127.0.0.1:9999", "same-site", "cors", "POST", false)]     // another program's page on this computer
    [InlineData("127.0.0.1", 8830, "https://127.0.0.1:8830", "", "", "POST", false)]
    [InlineData("127.0.0.1", 8830, "null", "", "", "POST", false)]
    [InlineData("127.0.0.1", 8830, "", "cross-site", "no-cors", "GET", false)]                       // another site's picture tag or script tag
    [InlineData("127.0.0.1", 8830, "", "cross-site", "navigate", "POST", false)]                     // another site's form
    public void Only_the_programs_own_page_on_this_computer_is_answered(string host, int port, string origin, string site, string mode, string method, bool allowed) =>
        Assert.Equal(allowed, LocalOnly.Allowed(host, port, origin, site, mode, method, localPort: 8830));

    [Fact]
    public void The_command_line_is_read_and_what_is_not_understood_is_named()
    {
        Options o = Options.Parse(["--repo", "C:\\Games\\Gravitas\\.", "--port", "9000", "--no-browser", "--data", "D:\\x", "--comfy", "http://127.0.0.1:8000"], out List<string> unknown);
        Assert.Empty(unknown);
        Assert.Equal(("C:\\Games\\Gravitas\\.", 9000, false, "D:\\x", "http://127.0.0.1:8000"), (o.Repo, o.Port, o.OpenBrowser, o.DataFolder, o.Tuning.Comfy));
        Assert.Equal(Options.DefaultPort, Options.Parse([], out _).Port);
        Options.Parse(["--what", "--port", "many"], out unknown);
        Assert.Equal(["--what", "--port", "many"], unknown);
    }

    [Fact]
    public void Started_to_play_the_browser_is_sent_to_the_game_and_otherwise_to_the_programs_page()
    {
        Options play = Options.Parse(["--play"], out List<string> unknown);
        Assert.Empty(unknown);
        Assert.True(play.Play);
        Assert.Equal("http://127.0.0.1:8831/repo/play/game/index.html", play.PageOf("http://127.0.0.1:8831"));
        Assert.Equal("http://127.0.0.1:8831/repo/play/game/index.html", play.PageOf("http://127.0.0.1:8831/"));
        Assert.Equal("http://127.0.0.1:8830", Options.Parse([], out _).PageOf("http://127.0.0.1:8830"));
    }

    [Fact]
    public async Task The_server_answers_its_page_its_pictures_and_the_repository_and_nothing_else()
    {
        using var repo = new TestRepo();
        var comfy = new FakeComfy();
        var own = repo.NewOwnFolder();
        await using var studio = new Studio(repo.Root, own, new Tuning(FakeComfy.Address, PaceMs: 20), "test", comfy.Client());
        studio.Start();
        Directory.CreateDirectory(Path.Combine(repo.Root, "play", "game"));
        File.WriteAllText(Path.Combine(repo.Root, "play", "game", "index.html"), "<!doctype html><title>the game</title>");
        Directory.CreateDirectory(Path.Combine(repo.Root, ".git"));
        File.WriteAllText(Path.Combine(repo.Root, ".git", "config"), "secret");
        File.WriteAllText(Path.Combine(Path.GetDirectoryName(repo.Root)!, Path.GetFileName(repo.Root) + "-outside.txt"), "outside");

        var holder = new RunningCopyHolder { Copy = new RunningCopy(0, Environment.ProcessId, "THE-KEY", "test") };
        await using WebApplication app = StudioHost.Build(new Options { Port = 0 }, new Workshop(repo.Root, studio, new Sounds(repo.Root, own), new Voices(repo.Root, own, new Tuning())), own, holder);
        await app.StartAsync();
        string address = StudioHost.AddressOf(app);
        Assert.StartsWith("http://127.0.0.1:", address);                // this computer only
        using var http = new HttpClient { BaseAddress = new Uri(address) };

        async Task<(HttpStatusCode Status, string Text, string? Type)> Get(string path, Action<HttpRequestMessage>? with = null)
        {
            using var request = new HttpRequestMessage(HttpMethod.Get, path);
            with?.Invoke(request);
            using HttpResponseMessage response = await http.SendAsync(request);
            return (response.StatusCode, await response.Content.ReadAsStringAsync(), response.Content.Headers.ContentType?.MediaType);
        }
        async Task<(HttpStatusCode Status, JsonNode? Json)> Post(string name, string json, string type = "application/json", Action<HttpRequestMessage>? with = null)
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, "/api/" + name) { Content = new StringContent(json, Encoding.UTF8, type) };
            with?.Invoke(request);
            using HttpResponseMessage response = await http.SendAsync(request);
            string text = await response.Content.ReadAsStringAsync();
            return (response.StatusCode, text.StartsWith('{') ? JsonNode.Parse(text) : null);
        }

        // The page and its files lie inside the program.
        var page = await Get("/");
        Assert.Equal((HttpStatusCode.OK, "text/html"), (page.Status, page.Type));
        Assert.Contains("Gravitas Art Studio", page.Text);
        Assert.Equal((HttpStatusCode.OK, "text/javascript"), ((await Get("/app.js")).Status, (await Get("/app.js")).Type));
        Assert.Equal((HttpStatusCode.OK, "text/css"), ((await Get("/app.css")).Status, (await Get("/app.css")).Type));
        // The search of the page: its field is in the page, and its script is loaded before the script that uses it.
        Assert.Equal((HttpStatusCode.OK, "text/javascript"), ((await Get("/search.js")).Status, (await Get("/search.js")).Type));
        Assert.Contains("id=\"findIn\"", page.Text);
        Assert.InRange(page.Text.IndexOf("src=\"search.js\"", StringComparison.Ordinal), 1, page.Text.IndexOf("src=\"app.js\"", StringComparison.Ordinal) - 1);
        Assert.Equal((HttpStatusCode.OK, "font/woff2"), ((await Get("/fonts/cinzel-600.woff2")).Status, (await Get("/fonts/cinzel-600.woff2")).Type));
        Assert.Equal(HttpStatusCode.NotFound, (await Get("/nothing.html")).Status);

        // What the page reads.
        Assert.Equal(6, JsonNode.Parse((await Get("/api/assets")).Text)!["assets"]!.AsObject().Count);
        Assert.Equal("missing", (string)JsonNode.Parse((await Get("/api/state")).Text)!["assets"]!["card/strike"]!["s"]!);
        Assert.Equal("Strike", (string)JsonNode.Parse((await Get("/api/asset?id=card/strike")).Text)!["name"]!);
        Assert.Equal(HttpStatusCode.NotFound, (await Get("/api/asset?id=card/nobody")).Status);
        Assert.Equal("GravitasArtStudio", (string)JsonNode.Parse((await Get("/api/ping")).Text)!["app"]!);

        // A button, and the picture it leads to.
        var painted = await Post("paint", """{"id":"card/strike"}""");
        Assert.Equal((HttpStatusCode.OK, true), (painted.Status, (bool)painted.Json!["ok"]!));
        for (int i = 0; i < 400 && !File.Exists(repo.Layout.FinalFile("card/strike")); i++) await Task.Delay(25);
        Assert.Equal((HttpStatusCode.OK, "image/png"), ((await Get("/picture?kind=final&id=card/strike")).Status, (await Get("/picture?kind=final&id=card/strike")).Type));
        Assert.Equal((HttpStatusCode.OK, "image/png"), ((await Get("/picture?kind=original&id=card/strike")).Status, (await Get("/picture?kind=original&id=card/strike")).Type));
        Assert.Equal(HttpStatusCode.NotFound, (await Get("/picture?kind=final&id=card/guard")).Status);
        Assert.Equal(HttpStatusCode.NotFound, (await Get("/picture?kind=final&id=../../x")).Status);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post("paint", """{"id":"card/unwritten"}""")).Status);
        Assert.Equal(HttpStatusCode.NotFound, (await Post("no-such-button", "{}")).Status);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post("delete", "id=card/strike", "application/x-www-form-urlencoded")).Status);   // a form cannot press a button
        Assert.True(File.Exists(repo.Layout.FinalFile("card/strike")));

        // The shelf of spare pictures: the buttons, what the page reads, and the pictures.
        Assert.Equal((HttpStatusCode.OK, "text/javascript"), ((await Get("/spares.js")).Status, (await Get("/spares.js")).Type));
        Assert.Empty(JsonNode.Parse((await Get("/api/spares")).Text)!["spares"]!.AsArray());
        var aside = await Post("set-aside", """{"id":"card/strike"}""");
        Assert.Equal((HttpStatusCode.OK, true, 1), (aside.Status, (bool)aside.Json!["ok"]!, (int)aside.Json!["move"]!));
        string key = (string)JsonNode.Parse((await Get("/api/spares")).Text)!["spares"]![0]!["key"]!;
        Assert.StartsWith("card/card/strike__", key);
        Assert.Equal(key, (string)JsonNode.Parse((await Get("/api/spare?key=" + key)).Text)!["key"]!);
        Assert.Equal("card", (string)JsonNode.Parse((await Get("/api/give?key=" + key)).Text)!["classes"]![0]!);
        Assert.Equal((HttpStatusCode.OK, "image/png"), ((await Get("/picture?kind=spare&key=" + key)).Status, (await Get("/picture?kind=spare&key=" + key)).Type));
        Assert.Equal(HttpStatusCode.OK, (await Get("/picture?kind=spare-original&key=" + key)).Status);
        foreach (string bad in new[] { "/api/spare?key=card/card/strike__1", "/api/spare?key=../../x", "/api/spare", "/api/give?key=x", "/api/give?id=card/guard&n=1", "/picture?kind=spare&key=../spares", "/picture?kind=spare&key=card/card/../../../final/card/strike__1", "/picture?kind=final&key=" + key })
            Assert.Equal(HttpStatusCode.NotFound, (await Get(bad)).Status);
        Assert.Equal(HttpStatusCode.OK, (await Post("spare-note", $$"""{"key":"{{key}}","note":"rain"}""")).Status);
        Assert.Equal("rain", (string)JsonNode.Parse((await Get("/api/spare?key=" + key)).Text)!["note"]!);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post("give", $$"""{"key":"{{key}}","to":"card/nobody"}""")).Status);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post("spare-remove", """{"key":"../../x"}""")).Status);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post("undo", """{"move":-5}""")).Status);
        Assert.Equal(HttpStatusCode.OK, (await Post("give", $$"""{"key":"{{key}}","to":"card/guard"}""")).Status);
        Assert.True(File.Exists(repo.Layout.FinalFile("card/guard")));
        Assert.Equal(HttpStatusCode.OK, (await Post("undo", """{"move":2}""")).Status);
        Assert.Equal(HttpStatusCode.OK, (await Post("undo", """{"move":1}""")).Status);

        // The repository, read only: the game beside its pictures, and the manifest the game loads.
        Assert.Contains("the game", (await Get("/repo/play/game/index.html")).Text);
        Assert.Contains("the game", (await Get("/repo/play/game/")).Text);
        Assert.StartsWith("window.GRAVITAS_FINAL = ", (await Get("/repo/art/final/manifest.js")).Text);
        Assert.Equal("image/png", (await Get("/repo/art/final/card/strike.png")).Type);
        // Before anything was marked there is no file of the marks, and the game is told of none.
        Assert.Equal((HttpStatusCode.OK, "{}", "application/json"), await Get("/repo/sound/marks.json"));
        // A sound is sent in parts when a browser asks for one: it reads the length of a piece at the end of its file. A picture is always sent whole.
        Directory.CreateDirectory(Path.Combine(repo.Root, "sound", "music"));
        File.WriteAllText(Path.Combine(repo.Root, "sound", "music", "long.opus"), "0123456789");
        foreach ((string asked, HttpStatusCode status, string part, string? range) in new[]
        {
            ("", HttpStatusCode.OK, "0123456789", null), ("bytes=0-", HttpStatusCode.PartialContent, "0123456789", "bytes 0-9/10"),
            ("bytes=3-5", HttpStatusCode.PartialContent, "345", "bytes 3-5/10"), ("bytes=7-99", HttpStatusCode.PartialContent, "789", "bytes 7-9/10"),
            ("bytes=-4", HttpStatusCode.PartialContent, "6789", "bytes 6-9/10"), ("bytes=-99", HttpStatusCode.PartialContent, "0123456789", "bytes 0-9/10"),
            ("bytes=10-", HttpStatusCode.RequestedRangeNotSatisfiable, "", "bytes */10"), ("bytes=-0", HttpStatusCode.RequestedRangeNotSatisfiable, "", "bytes */10"),
            ("bytes=0-1,4-5", HttpStatusCode.OK, "0123456789", null), ("nonsense", HttpStatusCode.OK, "0123456789", null),
        })
        {
            using var request = new HttpRequestMessage(HttpMethod.Get, "/repo/sound/music/long.opus");
            if (asked != "") request.Headers.TryAddWithoutValidation("Range", asked);
            using HttpResponseMessage response = await http.SendAsync(request);
            Assert.Equal((asked, status, part, range), (asked, response.StatusCode, await response.Content.ReadAsStringAsync(), response.Content.Headers.ContentRange?.ToString()));
        }
        Assert.Equal(HttpStatusCode.OK, (await Get("/repo/art/final/card/strike.png", r => r.Headers.TryAddWithoutValidation("Range", "bytes=0-1"))).Status);
        Assert.Equal(HttpStatusCode.NotFound, (await Get("/repo/.git/config")).Status);
        Directory.CreateDirectory(Path.Combine(repo.Root, "GIT~1"));                           // the short name Windows gives .git
        File.WriteAllText(Path.Combine(repo.Root, "GIT~1", "config"), "secret");
        Assert.Equal(HttpStatusCode.NotFound, (await Get("/repo/GIT~1/config")).Status);
        Assert.Equal(HttpStatusCode.NotFound, (await Get("/repo/play/%2e%2e/%2e%2e/" + Path.GetFileName(repo.Root) + "-outside.txt")).Status);
        Assert.Equal(HttpStatusCode.NotFound, (await Get("/repo/..%5c" + Path.GetFileName(repo.Root) + "-outside.txt")).Status);
        using (var put = new HttpRequestMessage(HttpMethod.Put, "/repo/play/game/index.html") { Content = new StringContent("changed") })
            Assert.Equal(HttpStatusCode.NotFound, (await http.SendAsync(put)).StatusCode);
        Assert.Contains("the game", File.ReadAllText(Path.Combine(repo.Root, "play", "game", "index.html")));

        // Nobody but the program's own page.
        Assert.Equal(HttpStatusCode.Forbidden, (await Get("/api/state", r => r.Headers.Host = "evil.example")).Status);
        Assert.Equal(HttpStatusCode.Forbidden, (await Get("/api/state", r => r.Headers.Add("Origin", "http://evil.example"))).Status);
        Assert.Equal(HttpStatusCode.Forbidden, (await Post("delete", """{"id":"card/strike"}""", with: r => r.Headers.Add("Origin", "http://evil.example"))).Status);
        Assert.Equal(HttpStatusCode.Forbidden, (await Get("/picture?kind=final&id=card/strike", r => r.Headers.Add("Sec-Fetch-Site", "cross-site"))).Status);
        Assert.True(File.Exists(repo.Layout.FinalFile("card/strike")));

        // Only a second start of the program, which can read the key in the program's own folder, may end it.
        using (var quit = new HttpRequestMessage(HttpMethod.Post, "/api/quit"))
            Assert.Equal(HttpStatusCode.Forbidden, (await http.SendAsync(quit)).StatusCode);
        using (var quit = new HttpRequestMessage(HttpMethod.Post, "/api/quit"))
        {
            quit.Headers.Add("X-Studio-Key", "WRONG");
            Assert.Equal(HttpStatusCode.Forbidden, (await http.SendAsync(quit)).StatusCode);
        }
        Assert.Equal(HttpStatusCode.OK, (await Get("/api/ping")).Status);
    }
}
