using System.Reflection;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio.Hosting;

/// <summary>How this run of the program was started.</summary>
public sealed record Options
{
    /// <summary>The first port tried; the next ones are tried when another program has taken it.</summary>
    public const int DefaultPort = 8830;

    public int Port { get; init; } = DefaultPort;

    /// <summary>The repository: the folder that holds art, play and the start file. Without it, it is looked for above the program.</summary>
    public string? Repo { get; init; }

    /// <summary>The program's own folder on this computer.</summary>
    public string DataFolder { get; init; } = OwnFolder.Default();

    public bool OpenBrowser { get; init; } = true;

    /// <summary>
    /// Started to play: the browser shows the game from the repository, beside its pictures, in place of the program's
    /// own page (the start file "Play Gravitas.cmd"). The Studio itself stays closed until something asks for it (Workshop).
    /// </summary>
    public bool Play { get; init; }

    /// <summary>Where the game is on this server: the repository is served read only under /repo.</summary>
    public const string GamePath = "/repo/play/game/index.html";

    /// <summary>The page the browser is sent to for a server at <paramref name="address"/>.</summary>
    public string PageOf(string address) => Play ? address.TrimEnd('/') + GamePath : address;

    /// <summary>
    /// For the tests: the one address of ComfyUI, the length of a round, when a picture counts as taking too long, and
    /// how patient the program is with a ComfyUI that answers late (--answer-seconds, --away-seconds, --status-seconds, --late-ms).
    /// </summary>
    public Tuning Tuning { get; init; } = new();

    public const string Usage = "Gravitas Art Studio takes: --repo <folder>, --port <number>, --data <folder>, --no-browser, --play, --comfy <address>.";

    /// <summary>Reads the command line. What it does not know is named in <paramref name="unknown"/>.</summary>
    public static Options Parse(IReadOnlyList<string> args, out List<string> unknown)
    {
        var o = new Options();
        unknown = [];
        for (int i = 0; i < args.Count; i++)
        {
            string a = args[i];
            string? value = i + 1 < args.Count ? args[i + 1].Trim() : null;
            if (a == "--no-browser") o = o with { OpenBrowser = false };
            else if (a == "--play") o = o with { Play = true };
            else if (a == "--port" && int.TryParse(value, out int port) && port is >= 0 and <= 65535) { o = o with { Port = port }; i++; }
            else if (a == "--data" && !string.IsNullOrEmpty(value)) { o = o with { DataFolder = value }; i++; }
            else if (a == "--repo" && !string.IsNullOrEmpty(value)) { o = o with { Repo = value.Trim('"') }; i++; }
            else if (a == "--comfy" && !string.IsNullOrEmpty(value)) { o = o with { Tuning = o.Tuning with { Comfy = value } }; i++; }
            else if (a == "--pace-ms" && int.TryParse(value, out int pace) && pace > 0) { o = o with { Tuning = o.Tuning with { PaceMs = pace } }; i++; }
            else if (a == "--stall-seconds" && double.TryParse(value, System.Globalization.CultureInfo.InvariantCulture, out double stall) && stall > 0) { o = o with { Tuning = o.Tuning with { StallSeconds = stall } }; i++; }
            else if (a == "--answer-seconds" && double.TryParse(value, System.Globalization.CultureInfo.InvariantCulture, out double answer) && answer > 0) { o = o with { Tuning = o.Tuning with { AnswerSeconds = answer } }; i++; }
            else if (a == "--away-seconds" && double.TryParse(value, System.Globalization.CultureInfo.InvariantCulture, out double away) && away > 0) { o = o with { Tuning = o.Tuning with { AwaySeconds = away } }; i++; }
            else if (a == "--status-seconds" && double.TryParse(value, System.Globalization.CultureInfo.InvariantCulture, out double status) && status > 0) { o = o with { Tuning = o.Tuning with { StatusSeconds = status } }; i++; }
            else if (a == "--late-ms" && int.TryParse(value, out int late) && late > 0) { o = o with { Tuning = o.Tuning with { LateMs = late } }; i++; }
            else unknown.Add(a);
        }
        return o;
    }

    /// <summary>
    /// The repository, when the start file did not name it: the first folder above the program, or above where it was
    /// started, that holds art/studio/data/assets.json.
    /// </summary>
    public static string? FindRepo()
    {
        foreach (string start in new[] { Environment.CurrentDirectory, AppContext.BaseDirectory })
            for (DirectoryInfo? folder = new(start); folder != null; folder = folder.Parent)
                if (File.Exists(Path.Combine(folder.FullName, "art", "studio", "data", "assets.json"))) return folder.FullName;
        return null;
    }
}

/// <summary>What the program is: its name, its version, and the build the start file copied.</summary>
public static class AppInfo
{
    public const string Name = "Gravitas Art Studio";
    public const string FileName = "GravitasArtStudio";

    public static string Version { get; } = typeof(AppInfo).Assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion ?? "0";

    public static string Build { get; } = typeof(AppInfo).Assembly.GetCustomAttributes<AssemblyMetadataAttribute>().FirstOrDefault(a => a.Key == "StudioBuild")?.Value ?? "dev";
}

/// <summary>
/// The note the running program leaves in its own folder (running.json): its port, its process and a key. A second
/// start reads it to find the first: the same build only opens its page; another build asks the running one to end
/// (with the key, which only a program that can read this folder knows) and takes its place.
/// </summary>
public sealed record RunningCopy(int Port, int ProcessId, string Key, string Build)
{
    public string Address => $"http://127.0.0.1:{Port}";

    public static RunningCopy? Read(string file)
    {
        JsonNode? note = J.ReadFile(file);
        return J.AsWhole(note.At("port")) is { } port && J.AsWhole(note.At("processId")) is { } process && note.Str("key") is { } key
            ? new RunningCopy((int)port, (int)process, key, note.Str("build") ?? "")
            : null;
    }

    public void Write(string file) =>
        OwnFolder.Try(() => J.WriteFile(file, J.Text(new JsonObject { ["port"] = Port, ["processId"] = ProcessId, ["key"] = Key, ["build"] = Build }, indented: true) + "\n"));

    /// <summary>Takes the note away, if it is still this copy's.</summary>
    public void Remove(string file)
    {
        if (Read(file) is { } there && there.Key == Key) OwnFolder.Try(() => File.Delete(file));
    }
}
