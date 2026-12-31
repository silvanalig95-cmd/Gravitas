using System.Net.Http.Headers;
using System.Text;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// The calls to ComfyUI, as art/pipeline/style-search/Run-StyleSearch.ps1 makes them (the script that has run on the
/// designer's computer many times):
/// <code>
/// GET  /system_stats                 is ComfyUI there; its version and graphics card
/// GET  /object_info/&lt;kind&gt;          does it have a box of this kind, and which files does the box offer
/// POST /prompt                       queue a job: { "prompt": &lt;workflow&gt;, "client_id": &lt;id&gt; }
/// GET  /queue                        the jobs it paints and the jobs that wait
/// POST /queue { "delete": [ids] }    take waiting jobs out. This is the only thing ever changed in ComfyUI,
///                                    and only for jobs this program sent
/// GET  /history/&lt;id&gt;               has a job finished, with which picture or which error
/// GET  /view?filename=...            fetch the picture
/// POST /upload/image                 put a sound into ComfyUI's input folder (the clip a voice is taken from), as
///                                    ComfyUI's own page does it for a file that is dropped on it
/// GET  /models/&lt;folder&gt;           the files in one of its model folders
/// </code>
/// </summary>
public sealed class Comfy(HttpClient http)
{
    /// <summary>An answer of ComfyUI. Status 0 means it did not answer at all.</summary>
    public sealed record Answer(bool Ok, int Status, string Text);

    /// <summary>
    /// What became of a job. NoAnswer: ComfyUI did not answer the question (it may only be slow). Again: ComfyUI
    /// answered, and the picture could not be fetched this time; the text says why, and the question is asked again.
    /// </summary>
    public sealed record Outcome(byte[]? Picture, string? Failure, bool NoAnswer, string? Again = null)
    {
        public static readonly Outcome NotYet = new(null, null, false);
        public bool Finished => Picture != null || Failure != null;
    }

    /// <summary>ComfyUI's queue: the jobs it paints, the jobs that wait, and for each job the file name it saves its picture under.</summary>
    public sealed record QueueNow(HashSet<string> Running, HashSet<string> Waiting, Dictionary<string, string> ByPrefix);

    /// <summary>
    /// How ComfyUI answers at the address the program follows: when it last answered anything, when it last answered
    /// late or not at all, and since when a question has been waiting for its answer.
    /// </summary>
    public sealed record Pulse(DateTime LastAnswer, DateTime LastLate, DateTime? AskingSince);

    private readonly Lock beat = new();
    private string followed = "";
    private DateTime lastAnswer, lastLate;
    private DateTime? askingSince;

    /// <summary>An answer that takes longer than this counts as late.</summary>
    public TimeSpan LateAfter { get; set; } = TimeSpan.FromSeconds(3);

    /// <summary>ComfyUI was found at this address just now: from here on its answers are timed.</summary>
    public void Follow(string address)
    {
        lock (beat)
        {
            followed = address.TrimEnd('/');
            lastAnswer = DateTime.UtcNow;
            lastLate = default;
            askingSince = null;
        }
    }

    public Pulse Beat()
    {
        lock (beat) return new Pulse(lastAnswer, lastLate, askingSince);
    }

    private DateTime? Asked(string url)
    {
        lock (beat)
        {
            if (followed.Length == 0 || !url.StartsWith(followed + "/", StringComparison.Ordinal)) return null;
            DateTime now = DateTime.UtcNow;
            askingSince ??= now;
            return now;
        }
    }

    /// <summary>Any answer counts as one, also an error: ComfyUI is there. No answer, or a late one, is noted as late.</summary>
    private void Heard(DateTime? asked, bool answered)
    {
        if (asked is not { } began) return;
        lock (beat)
        {
            DateTime now = DateTime.UtcNow;
            askingSince = null;
            if (answered) lastAnswer = now;
            if (!answered || now - began > LateAfter) lastLate = now;
        }
    }

    public async Task<Answer> Get(string url, double seconds = 30)
    {
        DateTime? asked = Asked(url);
        try
        {
            using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(seconds));
            using HttpResponseMessage response = await http.GetAsync(url, limit.Token);
            var answer = new Answer(response.IsSuccessStatusCode, (int)response.StatusCode, await response.Content.ReadAsStringAsync(limit.Token));
            Heard(asked, true);
            return answer;
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException or IOException)
        {
            Heard(asked, false);
            return new Answer(false, 0, Inner(e));
        }
    }

    public async Task<Answer> Post(string url, string json, double seconds = 60)
    {
        DateTime? asked = Asked(url);
        try
        {
            using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(seconds));
            using var content = new StringContent(json, Encoding.UTF8, "application/json");
            using HttpResponseMessage response = await http.PostAsync(url, content, limit.Token);
            var answer = new Answer(response.IsSuccessStatusCode, (int)response.StatusCode, await response.Content.ReadAsStringAsync(limit.Token));
            Heard(asked, true);
            return answer;
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException or IOException)
        {
            Heard(asked, false);
            return new Answer(false, 0, Inner(e));
        }
    }

    /// <summary>Puts a file into ComfyUI's input folder, in a folder of its own there. A file of the same name is replaced.</summary>
    public async Task<Answer> Upload(string address, string name, string subfolder, byte[] bytes, double seconds = 60)
    {
        DateTime? asked = Asked(address + "/upload/image");
        try
        {
            using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(seconds));
            using var content = new MultipartFormDataContent();
            using var file = new ByteArrayContent(bytes);
            // The header is written here and not by Add(file, name, fileName): that one adds the name a second time as filename*, with the quotation marks as
            // part of it. ComfyUI's server takes that second name, and Windows allows no quotation mark in the name of a file.
            file.Headers.ContentType = new MediaTypeHeaderValue("application/octet-stream");
            file.Headers.ContentDisposition = new ContentDispositionHeaderValue("form-data") { Name = "\"image\"", FileName = $"\"{name}\"" };
            content.Add(file);
            content.Add(new StringContent("input"), "\"type\"");
            content.Add(new StringContent(subfolder), "\"subfolder\"");
            content.Add(new StringContent("true"), "\"overwrite\"");
            using HttpResponseMessage response = await http.PostAsync(address + "/upload/image", content, limit.Token);
            var answer = new Answer(response.IsSuccessStatusCode, (int)response.StatusCode, await response.Content.ReadAsStringAsync(limit.Token));
            Heard(asked, true);
            return answer;
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException or IOException)
        {
            Heard(asked, false);
            return new Answer(false, 0, Inner(e));
        }
    }

    /// <summary>Fetches a file. Status 0 means ComfyUI did not answer, or the file did not come whole in time.</summary>
    private async Task<(int Status, byte[] Bytes)> GetBytes(string url, double seconds)
    {
        DateTime? asked = Asked(url);
        try
        {
            using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(seconds));
            using HttpResponseMessage response = await http.GetAsync(url, limit.Token);
            byte[] bytes = response.IsSuccessStatusCode ? await response.Content.ReadAsByteArrayAsync(limit.Token) : [];
            Heard(asked, true);
            return ((int)response.StatusCode, bytes);
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException or IOException)
        {
            Heard(asked, false);
            return (0, []);
        }
    }

    private static string Inner(Exception e)
    {
        while (e.InnerException != null) e = e.InnerException;
        return e.Message;
    }

    /// <summary>What ComfyUI says about itself, or null when nothing at the address is ComfyUI.</summary>
    public async Task<JsonNode?> Stats(string address, double seconds = 4)
    {
        Answer answer = await Get(address.TrimEnd('/') + "/system_stats", seconds);
        return answer.Ok && J.Parse(answer.Text) is { } stats && stats.At("system") != null ? stats : null;
    }

    /// <summary>What ComfyUI knows about a kind of box. Null when it has no such box; NoAnswer when it did not answer.</summary>
    public async Task<(JsonNode? Info, bool NoAnswer)> NodeInfo(string address, string kind)
    {
        Answer answer = await Get(address + "/object_info/" + Uri.EscapeDataString(kind));
        if (answer.Status == 0) return (null, true);
        return (answer.Ok ? J.Parse(answer.Text).At(kind) : null, false);
    }

    /// <summary>The values a box offers for one of its inputs (file names, samplers), or null if the input is free.</summary>
    public static List<string>? Choices(JsonNode? info, string name)
    {
        foreach (string part in new[] { "required", "optional" })
        {
            if (info.At("input").At(part).At(name) is not JsonArray spec) continue;
            if (spec.Count == 0) return null;
            if (spec[0] is JsonArray list) return list.Select(Scalar).ToList();
            if (J.AsText(spec[0]) == "COMBO" && spec.Count > 1 && spec[1].At("options") is JsonArray options) return options.Select(Scalar).ToList();
            return null;
        }
        return null;
    }

    /// <summary>A plain value as text, so that names and numbers can be compared.</summary>
    public static string Scalar(JsonNode? node) => J.AsText(node) ?? node?.ToJsonString() ?? "";

    /// <summary>The value ComfyUI lists for a file, also when the file lies in a subfolder of its models folder.</summary>
    public static string? FindChoice(List<string>? choices, string name)
    {
        if (choices == null) return null;
        // Names are compared without regard to capitals, as the script does and as Windows does with files.
        foreach (string choice in choices) if (Same(choice, name)) return choice;
        foreach (string choice in choices) if (Same(choice.Replace('\\', '/').Split('/')[^1], name)) return choice;
        return null;
    }

    private static bool Same(string a, string b) => string.Equals(a, b, StringComparison.OrdinalIgnoreCase);

    public static string Some(IReadOnlyList<string> list, int most = 10)
    {
        if (list.Count == 0) return "nothing";
        string text = string.Join(", ", list.Take(most));
        return list.Count > most ? text + $", and {list.Count - most} more" : text;
    }

    /// <summary>What ComfyUI said when it refused a job, in one line.</summary>
    public static string ErrorOf(string text)
    {
        JsonNode? answer = J.Parse(text);
        if (answer == null) return text.Length > 300 ? text[..300] : text;
        var parts = new List<string>();
        if (answer.At("error") is { } error) parts.Add(error.Str("message") ?? Scalar(error));
        if (answer.At("node_errors") is JsonObject boxes)
        {
            foreach ((string box, JsonNode? what) in boxes)
            {
                if (what.At("errors") is not JsonArray errors) continue;
                foreach (JsonNode? e in errors)
                {
                    string line = $"box {box} ({what.Str("class_type")}): {e.Str("message")}";
                    if (e.Str("details") is { Length: > 0 } details) line += $" ({details})";
                    parts.Add(line);
                }
            }
        }
        return parts.Count == 0 ? text : string.Join("; ", parts);
    }

    /// <summary>Sends a job. Gives the number ComfyUI gave it, or why it was refused.</summary>
    public async Task<(string? Id, string? Refusal, bool NoAnswer)> Queue(string address, JsonObject workflow, string clientId, double seconds = 60)
    {
        Answer answer = await Post(address + "/prompt", J.Text(new JsonObject { ["prompt"] = workflow, ["client_id"] = clientId }), seconds);
        if (answer.Status == 0) return (null, answer.Text, true);
        if (answer.Ok && J.Parse(answer.Text).Str("prompt_id") is { Length: > 0 } id) return (id, null, false);
        return (null, ErrorOf(answer.Text), false);
    }

    /// <summary>
    /// The jobs ComfyUI paints and those that wait in its queue. Null when it did not say; NoAnswer tells whether it
    /// did not answer at all.
    /// </summary>
    public async Task<(QueueNow? Queue, bool NoAnswer)> QueueIds(string address, double seconds = 10)
    {
        Answer answer = await Get(address + "/queue", seconds);
        if (answer.Status == 0) return (null, true);
        if (!answer.Ok || J.Parse(answer.Text) is not { } queue) return (null, false);
        var byPrefix = new Dictionary<string, string>(StringComparer.Ordinal);
        return (new QueueNow(Ids(queue.At("queue_running")), Ids(queue.At("queue_pending")), byPrefix), false);

        // A job in the queue is [number, id, the workflow, ...]. The workflow names the file its picture is saved under.
        HashSet<string> Ids(JsonNode? list)
        {
            var ids = new HashSet<string>(StringComparer.Ordinal);
            if (list is not JsonArray items) return ids;
            foreach (JsonNode? item in items)
            {
                if (item is not JsonArray { Count: > 1 } row) continue;
                string id = Scalar(row[1]);
                ids.Add(id);
                if (row.Count > 2 && row[2] is JsonObject boxes)
                    foreach ((_, JsonNode? box) in boxes)
                        if (box.At("inputs").Str("filename_prefix") is { Length: > 0 } prefix) byPrefix[prefix] = id;
            }
            return ids;
        }
    }

    /// <summary>
    /// Takes jobs out of ComfyUI's queue. A job it is painting already is not touched by this. NoAnswer: ComfyUI did
    /// not answer, so the jobs may still be in its queue.
    /// </summary>
    public async Task<(bool Ok, bool NoAnswer)> Withdraw(string address, IEnumerable<string> ids, double seconds = 10)
    {
        var list = new JsonArray();
        foreach (string id in ids) list.Put(id);
        Answer answer = await Post(address + "/queue", J.Text(new JsonObject { ["delete"] = list }), seconds);
        return (answer.Ok, answer.Status == 0);
    }

    /// <summary>Looks whether a job has finished and fetches its picture, or with <paramref name="sound"/> its sound (a FLAC or Opus file).</summary>
    public async Task<Outcome> Collect(string address, string id, double seconds = 15, bool sound = false)
    {
        Answer answer = await Get(address + "/history/" + Uri.EscapeDataString(id), seconds);
        if (answer.Status == 0) return new Outcome(null, null, NoAnswer: true);
        if (J.Parse(answer.Text).At(id) is not { } entry) return Outcome.NotYet;

        JsonNode? status = entry.At("status");
        if (status.Str("status_str") == "error")
        {
            string why = sound ? "ComfyUI reported an error while it made the sound." : "ComfyUI reported an error while it painted the picture.";
            if (status.At("messages") is JsonArray messages)
                foreach (JsonNode? message in messages)
                    if (message is JsonArray { Count: > 1 } m && J.AsText(m[0]) == "execution_error")
                        why = $"ComfyUI could not {(sound ? "make the sound" : "paint the picture")}: its box '{m[1].Str("node_type")}' failed with: {(m[1].Str("exception_message") ?? "").Trim()}";
            return new Outcome(null, why, false);
        }

        JsonNode? image = null;
        if (entry.At("outputs") is JsonObject outputs)
            foreach ((_, JsonNode? output) in outputs)
                if (output.At(sound ? "audio" : "images") is JsonArray images)
                    foreach (JsonNode? candidate in images)
                    {
                        if (string.IsNullOrEmpty(candidate.Str("filename"))) continue;
                        if (image == null || (candidate.Str("type") == "output" && image.Str("type") != "output")) image = candidate;
                    }
        if (image == null)
            return status.Flag("completed")
                ? new Outcome(null, $"ComfyUI finished the job and saved no {(sound ? "sound" : "picture")}.", false)
                : Outcome.NotYet;

        // The picture is there. If it cannot be fetched this time, that is no failure of the picture: ComfyUI may be
        // busy with the next one. The question is asked again at the next round.
        string url = address + "/view?filename=" + Uri.EscapeDataString(image.Str("filename")!) + "&subfolder=" + Uri.EscapeDataString(image.Str("subfolder") ?? "")
                     + "&type=" + Uri.EscapeDataString(image.Str("type") ?? "output");
        (int code, byte[] bytes) = await GetBytes(url, 120);
        if (code == 0) return new Outcome(null, null, NoAnswer: true);
        if (code is < 200 or >= 300) return new Outcome(null, null, false, Again: $"ComfyUI painted the picture, and it could not be fetched from ComfyUI (answer {code}).");
        if (sound) return bytes.AsSpan().StartsWith("fLaC"u8) || bytes.AsSpan().StartsWith("OggS"u8) ? new Outcome(bytes, null, false) : new Outcome(null, "What ComfyUI sent is not a sound file.", false);
        return Pictures.IsWholePng(bytes)
            ? new Outcome(bytes, null, false)
            : new Outcome(null, null, false, Again: "ComfyUI painted the picture, and what it sent is not a whole PNG picture.");
    }
}
