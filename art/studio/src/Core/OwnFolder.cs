using System.Globalization;
using System.Text;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// The program's own folder on this computer (%LOCALAPPDATA%\GravitasArtStudio): its settings, the jobs it has handed
/// to ComfyUI, which pictures the designer has looked at, a log, and the copies of the program the start file makes.
/// Nothing in it is needed to know which pictures there are: with the folder empty the program comes up right, because
/// it reads that from the repository.
/// </summary>
public sealed class OwnFolder
{
    private static readonly UTF8Encoding Utf8 = new(false);
    private readonly Lock gate = new();

    public OwnFolder(string folder)
    {
        Folder = Path.GetFullPath(folder);
        Directory.CreateDirectory(Folder);
        JsonNode? settings = J.ReadFile(SettingsFile);
        ComfyAddress = settings.Str("comfy") ?? "";
        AverageSeconds = settings.Num("averageSeconds", 0);
        StallMinutes = Math.Max(1, settings.Num("stallMinutes", 10));
    }

    public static string Default() => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "GravitasArtStudio");

    public string Folder { get; }
    public string SettingsFile => Path.Combine(Folder, "settings.json");
    public string LineFile => Path.Combine(Folder, "line.json");
    public string SeenFile => Path.Combine(Folder, "seen.json");
    public string LogFile => Path.Combine(Folder, "log.txt");
    public string RunningFile => Path.Combine(Folder, "running.json");
    public string ProgramFolder => Path.Combine(Folder, "program");

    /// <summary>The address of ComfyUI the designer named, or empty: then the usual addresses are tried.</summary>
    public string ComfyAddress { get; set; }

    /// <summary>How long a picture took on average, as last measured. 0 when never measured.</summary>
    public double AverageSeconds { get; set; }

    /// <summary>After this many minutes on one picture the page says that ComfyUI takes far longer than usual.</summary>
    public double StallMinutes { get; }

    public void SaveSettings()
    {
        var settings = new JsonObject { ["comfy"] = ComfyAddress, ["averageSeconds"] = Math.Round(AverageSeconds, 1), ["stallMinutes"] = StallMinutes };
        Try(() => J.WriteFile(SettingsFile, J.Text(settings, indented: true) + "\n"));
    }

    /// <summary>Writes a line to the log. The log is begun anew when it has grown large; the one before is kept.</summary>
    public void Log(string text)
    {
        lock (gate)
        {
            Try(() =>
            {
                var file = new FileInfo(LogFile);
                if (file.Exists && file.Length > 1_000_000) File.Move(LogFile, Path.Combine(Folder, "log-before.txt"), overwrite: true);
                File.AppendAllText(LogFile, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture) + "  " + text.ReplaceLineEndings(" ") + Environment.NewLine, Utf8);
            });
        }
    }

    /// <summary>The program's own notes must never stop it: a full disk or a locked file costs the note, not the work.</summary>
    public static void Try(Action write)
    {
        try { write(); }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }
}
