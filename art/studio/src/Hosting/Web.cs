using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting;

namespace Gravitas.ArtStudio.Hosting;

/// <summary>
/// Everything the server answers, in one place:
/// <code>
/// GET  /                      the page (its files lie inside the program)
/// GET  /api/assets            the list of pictures and groups
/// GET  /api/state             ComfyUI, the waiting line, where each picture stands
/// GET  /api/asset?id=         one picture in full
/// GET  /api/spares            the shelf of spare pictures, and the moves that can be undone
/// GET  /api/spare?key=        one spare picture in full, with what it could fit
/// GET  /api/give?...          what a picture may be given to: a spare (key=), a picture of the game (id=, n=) or one to choose from (id=, seed=)
/// GET  /api/sounds            the sounds, their takes, and the line of takes to make
/// GET  /sound?id=&amp;n=           a take of a sound
/// GET  /api/voices            the speakers of the game and what is recorded; with speaker= one of them with all their lines
/// GET  /voice?id=&amp;m=&amp;n=        a recording of a line (m: its mark; "voice" for a clip of the voice itself)
/// POST /api/&lt;button&gt;          a button of the page, with its details as JSON
/// GET  /picture?kind=&amp;id=     a picture file: final, original (with n= for a further picture) or candidate (with seed=);
///                             with key= instead of id=: spare, or spare-original
/// GET  /repo/...              the repository, read only: /repo/play/game/index.html is the game beside its pictures
/// GET  /api/ping, POST /api/quit   for a second start of the program
/// </code>
/// </summary>
public sealed class Web(Studio studio, Sounds sounds, Voices voices, OwnFolder own, RunningCopyHolder running, IHostApplicationLifetime lifetime)
{
    private static readonly Dictionary<string, string> Kinds = new(StringComparer.OrdinalIgnoreCase)
    {
        [".html"] = "text/html; charset=utf-8", [".htm"] = "text/html; charset=utf-8", [".css"] = "text/css; charset=utf-8",
        [".js"] = "text/javascript; charset=utf-8", [".mjs"] = "text/javascript; charset=utf-8", [".json"] = "application/json; charset=utf-8",
        [".map"] = "application/json; charset=utf-8", [".txt"] = "text/plain; charset=utf-8", [".md"] = "text/plain; charset=utf-8",
        [".csv"] = "text/plain; charset=utf-8", [".svg"] = "image/svg+xml", [".png"] = "image/png", [".jpg"] = "image/jpeg", [".jpeg"] = "image/jpeg",
        [".webp"] = "image/webp", [".gif"] = "image/gif", [".ico"] = "image/x-icon", [".woff2"] = "font/woff2", [".woff"] = "font/woff",
        [".ttf"] = "font/ttf", [".otf"] = "font/otf", [".mp3"] = "audio/mpeg", [".ogg"] = "audio/ogg", [".opus"] = "audio/ogg", [".wav"] = "audio/wav", [".flac"] = "audio/flac", [".wasm"] = "application/wasm",
    };

    public async Task Handle(HttpContext context)
    {
        HttpRequest request = context.Request;
        if (!LocalOnly.Allowed(request, context.Connection.LocalPort))
        {
            await Text(context, LocalOnly.Refusal, 403);
            return;
        }
        try
        {
            string path = request.Path.Value ?? "/";
            if (path.StartsWith("/api/", StringComparison.Ordinal)) await Api(context, path["/api/".Length..]);
            else if (path == "/picture" && HttpMethods.IsGet(request.Method)) await Picture(context);
            else if (path == "/sound" && HttpMethods.IsGet(request.Method)) await Sound(context);
            else if (path == "/voice" && HttpMethods.IsGet(request.Method)) await Voice(context);
            else if (path.StartsWith("/repo/", StringComparison.Ordinal) && HttpMethods.IsGet(request.Method)) await Repo(context, path["/repo/".Length..]);
            else if (HttpMethods.IsGet(request.Method)) await Page(context, path == "/" ? "index.html" : path[1..]);
            else await Text(context, "Not found.", 404);
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            own.Log("A request failed: " + request.Path + ": " + e);
            if (!context.Response.HasStarted) await Json(context, Answer(new Said(false, "The program met a fault with this request. It is noted in its log: " + e.Message)), 500);
        }
    }

    // ------------------------------------------------------------------ the buttons and what the page reads

    private async Task Api(HttpContext context, string name)
    {
        HttpRequest request = context.Request;
        if (HttpMethods.IsGet(request.Method))
        {
            switch (name)
            {
                case "ping": await Json(context, J.Text(new JsonObject { ["app"] = AppInfo.FileName, ["version"] = AppInfo.Version, ["build"] = AppInfo.Build })); return;
                case "state": await Json(context, studio.StateJson()); return;
                case "sounds": await Json(context, sounds.StateJson(studio.HasPicturesInComfy)); return;
                case "voices":
                    if (request.Query["speaker"].ToString() is not { Length: > 0 } who) await Json(context, voices.StateJson(studio.HasPicturesInComfy, sounds.Busy));
                    else if (voices.SpeakerJson(who) is { } speaker) await Json(context, speaker);
                    else await Json(context, Answer(new Said(false, "This speaker is not in the list.")), 404);
                    return;
                case "assets": await Json(context, studio.AssetsJson()); return;
                case "asset":
                    if (studio.AssetJson(request.Query["id"].ToString()) is { } asset) await Json(context, asset);
                    else await Json(context, Answer(new Said(false, "This picture is not in the list of pictures.")), 404);
                    return;
                case "spares": await Json(context, studio.SparesJson()); return;
                case "spare":
                    if (studio.SpareJson(request.Query["key"].ToString()) is { } spare) await Json(context, spare);
                    else await Json(context, Answer(new Said(false, "This spare picture is no longer there.")), 404);
                    return;
                case "give":
                    int.TryParse(request.Query["n"].ToString(), NumberStyles.None, CultureInfo.InvariantCulture, out int which);
                    if (studio.GiveJson(request.Query["key"].ToString(), request.Query["id"].ToString(), Math.Min(which, Layout.MostPictures),
                            long.TryParse(request.Query["seed"].ToString(), NumberStyles.None, CultureInfo.InvariantCulture, out long its) ? its : null) is { } give) await Json(context, give);
                    else await Json(context, Answer(new Said(false, "That picture is no longer there.")), 404);
                    return;
            }
            await Text(context, "Not found.", 404);
            return;
        }
        if (!HttpMethods.IsPost(request.Method)) { await Text(context, "Not found.", 404); return; }

        if (name == "quit")
        {
            string given = request.Headers["X-Studio-Key"].ToString();
            if (running.Copy == null || given.Length == 0 || !CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(given), Encoding.UTF8.GetBytes(running.Copy.Key)))
            {
                await Text(context, "Not allowed.", 403);
                return;
            }
            await Text(context, "Ending.", 200);
            lifetime.StopApplication();
            return;
        }

        // A button sends its details as JSON. A form of another page cannot send that kind of content.
        if (request.ContentType?.StartsWith("application/json", StringComparison.OrdinalIgnoreCase) != true || request.ContentLength is > 1_000_000)
        {
            await Json(context, Answer(new Said(false, "The page did not send this as it should.")), 400);
            return;
        }
        string text;
        using (var reader = new StreamReader(request.Body, Encoding.UTF8)) text = await reader.ReadToEndAsync(context.RequestAborted);
        JsonNode? body = text.Length == 0 ? new JsonObject() : J.Parse(text);
        string id = body.Str("id") ?? "";
        long seed = J.AsWhole(body.At("seed")) ?? 0;
        // Which picture of the asset a button means, where an asset has several: 0 stands for its main picture.
        int number = (int)Math.Clamp(J.AsWhole(body.At("n")) ?? 0, 0, Layout.MostPictures);

        // A line of a speaker, and which recording of it; of a sound, which take. There can be more takes than pictures.
        string mark = body.Str("m") ?? "";
        int take = (int)Math.Clamp(J.AsWhole(body.At("n")) ?? 0, 0, 999);

        if (name == "preview")
        {
            await Json(context, studio.PreviewJson(id, body.Str("subject") ?? "", body.Str("setting") ?? "", body.Str("mood") ?? "", body.Str("shot")));
            return;
        }
        Said? said = name switch
        {
            "paint-missing" => studio.PaintMissing(body.Str("group"), body.Flag("mixed")),
            "paint-more" => studio.PaintMore(body.Str("group")),
            "paint-changed" => studio.PaintChanged(body.Str("group"), body.Flag("shapes"), body.Flag("beside")),
            "paint-each" => studio.PaintEach(body.Str("group")),
            "remake" => body.Str("id") is { Length: > 0 } one ? studio.Remake(one, number) : studio.Remake(),
            "strength" => studio.SetStrength(J.AsNumber(body.At("value")) ?? -1),
            "stop" => studio.Stop(),
            "paint" => studio.Paint(id),
            "repaint" => studio.Repaint(id, number),
            "more" => studio.More(id, (int)(J.AsWhole(body.At("count")) ?? 2)),
            "another" => studio.Another(id),
            "use" => studio.Use(id, seed, number),
            "add" => studio.Add(id, seed),
            "remove-candidate" => studio.RemoveCandidate(id, seed),
            "delete" => studio.Delete(id, number),
            "main" => studio.MakeMain(id, number),
            "keep" => studio.KeepThis(id, body.At("fine") == null || body.Flag("fine"), number),
            "whole" => studio.KeepWhole(id, body.Flag("whole"), number),
            // The part of the original the designer chose, in its pixels: [left, top, width, height].
            "cut" => studio.CutByHand(id, BoxOf(body.At("box")), number),
            "prompt" => studio.SavePrompt(id, body.Str("subject") ?? "", body.Str("setting") ?? "", body.Str("mood") ?? "", body.Flag("paint"), number, body.Str("shot")),
            "set-aside" => studio.SetAside(id, number, J.AsWhole(body.At("seed")), J.AsWhole(body.At("use"))),
            // From a spare (key), a picture of the game (id, n) or one to choose from (id, seed), to the thing "to".
            // "place": the picture of that thing it replaces; without it, it becomes the first or a further one.
            "give" => studio.Give(body.Str("key") ?? "", id, number, J.AsWhole(body.At("seed")), body.Str("to") ?? "",
                (int)Math.Clamp(J.AsWhole(body.At("place")) ?? 0, 0, Layout.MostPictures), body.Str("old") == "removed"),
            "spare-note" => studio.NoteSpare(body.Str("key") ?? "", body.Str("note"), body.At("makeCard") == null ? null : body.Flag("makeCard"), body.Str("makeCardNote")),
            "spare-remove" => studio.RemoveSpare(body.Str("key") ?? ""),
            "undo" => studio.Undo((int)Math.Clamp(J.AsWhole(body.At("move")) ?? 0, 0, int.MaxValue)),
            "looked" => studio.Looked(body.At("ids") is JsonArray ids ? ids.Select(J.AsText).OfType<string>().ToList() : null, body.Str("group")),
            "comfy" => studio.NameComfy(body.Str("address") ?? ""),
            "check" => studio.CheckAgain(),
            "clear" => studio.ClearFailures(),
            "sound-make" => sounds.Make(body.Str("group"), body.Flag("trial"), id),
            "sound-more" => sounds.More(id, body.Str("way") ?? "", (int)Math.Clamp(J.AsWhole(body.At("count")) ?? 2, 1, 12)),
            "sound-stop" => sounds.Stop(),
            "sound-pick" => sounds.Pick(id, take),
            "sound-unpick" => sounds.Unpick(id, take),
            "sound-remove" => sounds.Remove(id, take),
            "sound-words" => sounds.Words(id, body.Str("way") ?? "", body.Str("prompt") ?? "", body.Str("lyrics"), J.AsNumber(body.At("seconds")), body.Str("name"), body.Str("model"), body.Flag("make")),
            "sound-check" => sounds.CheckAgain(),
            "voice-make" => voices.Make(body.Str("what") ?? "lines", body.Str("group"), id, body.Flag("mixed")),
            "voice-clips" => voices.Clips(id),
            "voice-another" => voices.Another(id),
            "voice-choose" => voices.Choose(id, take),
            "voice-drop" => voices.Drop(id, take, body.Flag("others")),
            "voice-words" => voices.Words(id, body.Str("voice") ?? "", body.Str("sample"), body.Flag("make")),
            "voice-direct" => voices.Direct(id, mark, body.Str("direction") ?? "", body.Flag("make")),
            "voice-again" => voices.Again(id, mark),
            "voice-keep" => voices.Keep(id, mark, take),
            "voice-no" => voices.No(id, mark, take),
            "voice-keep-all" => voices.KeepAll(id),
            "voice-none" => voices.None(id),
            "voice-stop" => voices.Stop(),
            "voice-go-on" => voices.GoOn(),
            "voice-tidy" => voices.Tidy(),
            "voice-setup" => voices.SetUp(),
            "voice-check" => voices.CheckAgain(),
            _ => null,
        };
        if (said == null) await Text(context, "Not found.", 404);
        else await Json(context, Answer(said), said.Ok ? 200 : 400);
    }

    private static Box BoxOf(JsonNode? node)
    {
        if (node is not JsonArray { Count: 4 } a) return default;
        int At(int i) => (int)Math.Clamp(J.AsWhole(a[i]) ?? 0, -100_000, 100_000);
        return new Box(At(0), At(1), At(2), At(3));
    }

    private static string Answer(Said said)
    {
        var answer = new JsonObject { ["ok"] = said.Ok, ["message"] = said.Message };
        if (said.Move > 0) answer["move"] = said.Move;
        return J.Text(answer);
    }

    // ------------------------------------------------------------------ files

    /// <summary>A file of the page, from inside the program.</summary>
    private static async Task Page(HttpContext context, string name)
    {
        await using Stream? file = name.Contains("..", StringComparison.Ordinal) ? null : typeof(Web).Assembly.GetManifestResourceStream("page/" + name);
        if (file == null) { await Text(context, "Not found.", 404); return; }
        context.Response.ContentType = Kinds.GetValueOrDefault(Path.GetExtension(name), "application/octet-stream");
        // The fonts never change; the page itself is asked for anew, so a new build shows at once.
        context.Response.Headers.CacheControl = name.StartsWith("fonts/", StringComparison.Ordinal) ? "private, max-age=86400" : "no-cache";
        context.Response.ContentLength = file.Length;
        await file.CopyToAsync(context.Response.Body, context.RequestAborted);
    }

    /// <summary>A picture file. With a "t" in the address the browser may keep it: the address changes when the picture does.</summary>
    private async Task Picture(HttpContext context)
    {
        IQueryCollection query = context.Request.Query;
        long.TryParse(query["seed"].ToString(), NumberStyles.None, CultureInfo.InvariantCulture, out long seed);
        int.TryParse(query["n"].ToString(), NumberStyles.None, CultureInfo.InvariantCulture, out int number);
        string? file = query.ContainsKey("key") ? studio.SpareFile(query["kind"].ToString(), query["key"].ToString())
            : studio.PictureFile(query["kind"].ToString(), query["id"].ToString(), seed, number);
        if (file == null || !File.Exists(file)) { await Text(context, "Not found.", 404); return; }
        await Send(context, file, query.ContainsKey("t") ? "private, max-age=31536000, immutable" : "no-store");
    }

    private async Task Sound(HttpContext context)
    {
        IQueryCollection query = context.Request.Query;
        int.TryParse(query["n"].ToString(), NumberStyles.None, CultureInfo.InvariantCulture, out int take);
        if (sounds.FileOf(query["id"].ToString(), take) is not { } file) { await Text(context, "Not found.", 404); return; }
        await Send(context, file, query.ContainsKey("t") ? "private, max-age=31536000, immutable" : "no-store");
    }

    private async Task Voice(HttpContext context)
    {
        IQueryCollection query = context.Request.Query;
        int.TryParse(query["n"].ToString(), NumberStyles.None, CultureInfo.InvariantCulture, out int take);
        if (voices.FileOf(query["id"].ToString(), query["m"].ToString(), take) is not { } file) { await Text(context, "Not found.", 404); return; }
        await Send(context, file, query.ContainsKey("t") ? "private, max-age=31536000, immutable" : "no-store");
    }

    /// <summary>A file of the repository, read only. Nothing whose name begins with a full stop (.git) and nothing outside the repository.</summary>
    private async Task Repo(HttpContext context, string inside)
    {
        string root = studio.Layout.Repo;
        string[] parts = inside.Split('/', StringSplitOptions.RemoveEmptyEntries);
        // No hidden names (.git), nothing that could leave the folder, and no short names of Windows (GIT~1) that stand for one.
        if (parts.Any(p => p.StartsWith('.') || p.IndexOfAny(['\\', ':', '~']) >= 0 || p.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0))
        {
            await Text(context, "Not found.", 404);
            return;
        }
        string file = Path.GetFullPath(Path.Combine([root, .. parts]));
        if (!file.StartsWith(root + Path.DirectorySeparatorChar, StringComparison.Ordinal) && file != root) { await Text(context, "Not found.", 404); return; }
        if (Directory.Exists(file)) file = Path.Combine(file, "index.html");
        if (!File.Exists(file)) { await Text(context, "Not found.", 404); return; }
        await Send(context, file, "no-store");
    }

    private static async Task Send(HttpContext context, string file, string cache)
    {
        context.Response.ContentType = Kinds.GetValueOrDefault(Path.GetExtension(file), "application/octet-stream");
        context.Response.Headers.CacheControl = cache;
        context.Response.Headers.XContentTypeOptions = "nosniff";
        // Read whole and sent whole: a picture that is being replaced at this moment is then either the old or the new one.
        byte[] bytes = await File.ReadAllBytesAsync(file, context.RequestAborted);
        context.Response.ContentLength = bytes.Length;
        await context.Response.Body.WriteAsync(bytes, context.RequestAborted);
    }

    private static async Task Json(HttpContext context, string json, int status = 200)
    {
        context.Response.StatusCode = status;
        context.Response.ContentType = "application/json; charset=utf-8";
        context.Response.Headers.CacheControl = "no-store";
        await context.Response.WriteAsync(json, context.RequestAborted);
    }

    private static async Task Text(HttpContext context, string text, int status)
    {
        context.Response.StatusCode = status;
        context.Response.ContentType = "text/plain; charset=utf-8";
        context.Response.Headers.CacheControl = "no-store";
        await context.Response.WriteAsync(text, context.RequestAborted);
    }
}

/// <summary>Holds the running copy's note once the server has started, for /api/quit to check its key.</summary>
public sealed class RunningCopyHolder
{
    public RunningCopy? Copy { get; set; }
}
