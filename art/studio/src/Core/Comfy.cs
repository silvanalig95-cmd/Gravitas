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
/// </code>
/// </summary>
public sealed class Comfy(HttpClient http)
{
    /// <summary>An answer of ComfyUI. Status 0 means it did not answer at all.</summary>
    public sealed record Answer(bool Ok, int Status, string Text);

    /// <summary>What became of a job.</summary>
    public sealed record Outcome(byte[]? Picture, string? Failure, bool NoAnswer)
    {
        public static readonly Outcome NotYet = new(null, null, false);
        public bool Finished => Picture != null || Failure != null;
    }

    public sealed record QueueNow(HashSet<string> Running, HashSet<string> Waiting);

    public async Task<Answer> Get(string url, int seconds = 30)
    {
        try
        {
            using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(seconds));
            using HttpResponseMessage response = await http.GetAsync(url, limit.Token);
            return new Answer(response.IsSuccessStatusCode, (int)response.StatusCode, await response.Content.ReadAsStringAsync(limit.Token));
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException or IOException) { return new Answer(false, 0, Inner(e)); }
    }

    public async Task<Answer> Post(string url, string json, int seconds = 60)
    {
        try
        {
            using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(seconds));
            using var content = new StringContent(json, Encoding.UTF8, "application/json");
            using HttpResponseMessage response = await http.PostAsync(url, content, limit.Token);
            return new Answer(response.IsSuccessStatusCode, (int)response.StatusCode, await response.Content.ReadAsStringAsync(limit.Token));
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException or IOException) { return new Answer(false, 0, Inner(e)); }
    }

    private static string Inner(Exception e)
    {
        while (e.InnerException != null) e = e.InnerException;
        return e.Message;
    }

    /// <summary>What ComfyUI says about itself, or null when nothing at the address is ComfyUI.</summary>
    public async Task<JsonNode?> Stats(string address)
    {
        Answer answer = await Get(address.TrimEnd('/') + "/system_stats", seconds: 4);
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
    public async Task<(string? Id, string? Refusal, bool NoAnswer)> Queue(string address, JsonObject workflow, string clientId)
    {
        Answer answer = await Post(address + "/prompt", J.Text(new JsonObject { ["prompt"] = workflow, ["client_id"] = clientId }));
        if (answer.Status == 0) return (null, answer.Text, true);
        if (answer.Ok && J.Parse(answer.Text).Str("prompt_id") is { Length: > 0 } id) return (id, null, false);
        return (null, ErrorOf(answer.Text), false);
    }

    /// <summary>The jobs ComfyUI paints and those that wait in its queue, or null when it did not say.</summary>
    public async Task<QueueNow?> QueueIds(string address)
    {
        Answer answer = await Get(address + "/queue", seconds: 10);
        if (!answer.Ok || J.Parse(answer.Text) is not { } queue) return null;
        return new QueueNow(Ids(queue.At("queue_running")), Ids(queue.At("queue_pending")));

        static HashSet<string> Ids(JsonNode? list)
        {
            var ids = new HashSet<string>(StringComparer.Ordinal);
            if (list is JsonArray items)
                foreach (JsonNode? item in items)
                    if (item is JsonArray { Count: > 1 } row) ids.Add(Scalar(row[1]));
            return ids;
        }
    }

    /// <summary>Takes jobs out of ComfyUI's queue. A job it is painting already is not touched by this.</summary>
    public async Task<bool> Withdraw(string address, IEnumerable<string> ids)
    {
        var list = new JsonArray();
        foreach (string id in ids) list.Put(id);
        return (await Post(address + "/queue", J.Text(new JsonObject { ["delete"] = list }), seconds: 10)).Ok;
    }

    /// <summary>Looks whether a job has finished and fetches its picture.</summary>
    public async Task<Outcome> Collect(string address, string id)
    {
        Answer answer = await Get(address + "/history/" + Uri.EscapeDataString(id), seconds: 15);
        if (answer.Status == 0) return new Outcome(null, null, NoAnswer: true);
        if (J.Parse(answer.Text).At(id) is not { } entry) return Outcome.NotYet;

        JsonNode? status = entry.At("status");
        if (status.Str("status_str") == "error")
        {
            string why = "ComfyUI reported an error while it painted the picture.";
            if (status.At("messages") is JsonArray messages)
                foreach (JsonNode? message in messages)
                    if (message is JsonArray { Count: > 1 } m && J.AsText(m[0]) == "execution_error")
                        why = $"ComfyUI could not paint the picture: its box '{m[1].Str("node_type")}' failed with: {(m[1].Str("exception_message") ?? "").Trim()}";
            return new Outcome(null, why, false);
        }

        JsonNode? image = null;
        if (entry.At("outputs") is JsonObject outputs)
            foreach ((_, JsonNode? output) in outputs)
                if (output.At("images") is JsonArray images)
                    foreach (JsonNode? candidate in images)
                    {
                        if (string.IsNullOrEmpty(candidate.Str("filename"))) continue;
                        if (image == null || (candidate.Str("type") == "output" && image.Str("type") != "output")) image = candidate;
                    }
        if (image == null)
            return status.Flag("completed")
                ? new Outcome(null, "ComfyUI finished the job and saved no picture.", false)
                : Outcome.NotYet;

        string url = address + "/view?filename=" + Uri.EscapeDataString(image.Str("filename")!) + "&subfolder=" + Uri.EscapeDataString(image.Str("subfolder") ?? "")
                     + "&type=" + Uri.EscapeDataString(image.Str("type") ?? "output");
        try
        {
            using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(120));
            using HttpResponseMessage response = await http.GetAsync(url, limit.Token);
            if (!response.IsSuccessStatusCode) return new Outcome(null, $"The picture could not be fetched from ComfyUI (answer {(int)response.StatusCode}).", false);
            byte[] bytes = await response.Content.ReadAsByteArrayAsync(limit.Token);
            return Pictures.IsWholePng(bytes)
                ? new Outcome(bytes, null, false)
                : new Outcome(null, "What ComfyUI sent is not a whole PNG picture.", false);
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException or IOException)
        {
            return new Outcome(null, $"The picture could not be fetched from ComfyUI ({Inner(e)}).", false);
        }
    }
}
