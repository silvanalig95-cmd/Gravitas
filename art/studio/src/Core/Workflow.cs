using System.Text;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Gravitas.ArtStudio;

/// <summary>
/// A model the Studio can paint with: its workflow, exported from ComfyUI with Workflow &gt; Export (API), and the files
/// and settings that go into it. Both lie inside the program (src/workflow) and were taken unchanged from the trial
/// kit in art/pipeline/style-search, which has run on the designer's computer.
/// </summary>
public sealed record PaintModel(string Id, string Label, string WorkflowText, JsonObject Files, JsonObject Settings)
{
    /// <summary>The model that style.json names, or null when the program does not carry it.</summary>
    public static PaintModel? Load(string id)
    {
        if (J.Parse(Resource("workflow/models.json") ?? "").At("models") is not JsonArray models) return null;
        foreach (JsonNode? row in models)
        {
            if (row.Str("id") != id || row.Str("workflow") is not { } file || Resource("workflow/" + file) is not { } text) continue;
            return new PaintModel(id, row.Str("label") ?? id, text, row.At("files") as JsonObject ?? new JsonObject(), row.At("settings") as JsonObject ?? new JsonObject());
        }
        return null;
    }

    private static string? Resource(string name)
    {
        using Stream? stream = typeof(PaintModel).Assembly.GetManifestResourceStream(name);
        if (stream == null) return null;
        using var reader = new StreamReader(stream, Encoding.UTF8);
        return reader.ReadToEnd();
    }
}

/// <summary>
/// Whether ComfyUI has what the workflow needs, and which of its files were chosen. Problems are sentences for the
/// designer; with none, pictures can be painted.
/// </summary>
public sealed record Readiness(IReadOnlyList<string> Problems, IReadOnlyDictionary<string, string> Chosen, string LoraFile);

/// <summary>
/// The job as ComfyUI wants it: the exported workflow with the words, the seed, the size, the file name and the
/// settings filled in. This is Prepare-Model and Build-Graph of Run-StyleSearch.ps1, step for step; a test sends the
/// same picture through that script and through this class and compares what ComfyUI receives.
/// </summary>
public static partial class Workflow
{
    private static bool Same(string a, string b) => string.Equals(a, b, StringComparison.OrdinalIgnoreCase);

    private static IEnumerable<KeyValuePair<string, JsonObject>> Boxes(JsonObject graph)
    {
        foreach ((string id, JsonNode? node) in graph)
            if (node is JsonObject box && box.Str("class_type") != null && box["inputs"] is JsonObject) yield return new(id, box);
    }

    private static string What(string slot, PaintModel model) => slot switch
    {
        "unet_name" => $"the model itself ({model.Label})",
        "clip_name1" => "the first text reader of the model (T5)",
        "clip_name2" => "the second text reader of the model (CLIP-L)",
        "vae_name" => "the part that turns the result into a picture (the VAE)",
        _ => $"'{slot}'",
    };

    /// <summary>
    /// Asks ComfyUI about every box of the workflow and every file it names, and about the LoRA. Null when ComfyUI
    /// stopped answering on the way.
    /// </summary>
    public static async Task<Readiness?> Prepare(Comfy comfy, string address, PaintModel model, Lora lora)
    {
        var problems = new List<string>();
        var chosen = new Dictionary<string, string>(StringComparer.Ordinal);
        if (J.Parse(model.WorkflowText) is not JsonObject graph) return new Readiness(["The painting workflow inside the program does not read. The program has to be built anew."], chosen, "");

        var infos = new Dictionary<string, JsonNode?>(StringComparer.Ordinal);
        async Task<(JsonNode?, bool)> Info(string kind)
        {
            if (infos.TryGetValue(kind, out JsonNode? known)) return (known, false);
            (JsonNode? info, bool noAnswer) = await comfy.NodeInfo(address, kind);
            if (!noAnswer) infos[kind] = info;
            return (info, noAnswer);
        }

        foreach ((_, JsonObject box) in Boxes(graph))
        {
            string kind = box.Str("class_type")!;
            (JsonNode? info, bool noAnswer) = await Info(kind);
            if (noAnswer) return null;
            if (info == null)
            {
                problems.Add($"This ComfyUI has no box of the kind '{kind}', which the painting workflow uses. Update ComfyUI, then press \"Check again\".");
                continue;
            }
            foreach ((string slot, JsonNode? inWorkflow) in (JsonObject)box["inputs"]!)
            {
                if (inWorkflow is JsonArray) continue;   // a link to another box
                // The settings of the model come first, so that they are checked too.
                string value = Comfy.Scalar(model.Settings[slot] ?? inWorkflow);
                if (Comfy.Choices(info, slot) is not { } choices) continue;
                List<string> wanted = model.Files[slot] is JsonArray names ? names.Select(Comfy.Scalar).ToList() : [];
                string? picked = wanted.Select(name => Comfy.FindChoice(choices, name)).FirstOrDefault(found => found != null);
                picked ??= choices.FirstOrDefault(choice => Same(choice, value));
                if (picked != null)
                {
                    if (wanted.Count > 0) chosen[slot] = picked;
                    continue;
                }
                problems.Add(wanted.Count > 0
                    ? $"ComfyUI does not have {What(slot, model)}. It may be any one of these files: {string.Join(", ", wanted)}. ComfyUI has: {Comfy.Some(choices)}. Download the file into ComfyUI's models folder, then press R in ComfyUI or start it anew."
                    : $"The painting workflow sets '{slot}' of the box '{kind}' to '{value}', which this ComfyUI does not offer. It offers: {Comfy.Some(choices)}.");
            }
        }

        (JsonNode? loraBox, bool gone) = await Info("LoraLoaderModelOnly");
        if (gone) return null;
        string? loraFile = Comfy.FindChoice(Comfy.Choices(loraBox, "lora_name"), lora.Name);
        if (loraBox == null)
            problems.Add("This ComfyUI has no box of the kind 'LoraLoaderModelOnly', which loads the style of the pictures. Update ComfyUI, then press \"Check again\".");
        else if (loraFile == null)
            problems.Add($"The LoRA file {lora.Name} is not in ComfyUI's models\\loras folder. It gives the pictures their style. "
                + (lora.Page.Length > 0 ? $"Get it at {lora.Page} (the version for {model.Label}). " : "")
                + "Put it into that folder (a subfolder of it will do), then press R in ComfyUI or start it anew.");
        return new Readiness(problems, chosen, loraFile ?? lora.Name);
    }

    /// <summary>One job: the workflow with everything filled in.</summary>
    public static JsonObject Build(PaintModel model, Readiness ready, Lora lora, string prompt, long seed, int width, int height, string prefix)
    {
        var graph = (JsonObject)J.Parse(model.WorkflowText)!;
        foreach ((_, JsonObject box) in Boxes(graph).ToList())
        {
            var inputs = (JsonObject)box["inputs"]!;
            foreach (string slot in inputs.Select(p => p.Key).ToList())
            {
                if (inputs[slot] is JsonArray) continue;
                if (J.AsText(inputs[slot]) is { } text && (text.Contains("%PROMPT%") || text.Contains("%NEGATIVE%")))
                    inputs[slot] = text.Replace("%PROMPT%", prompt).Replace("%NEGATIVE%", "");   // FLUX.1 dev takes no negative prompt
                if (slot is "seed" or "noise_seed") inputs[slot] = seed;
                if (slot == "filename_prefix") inputs[slot] = prefix;
                if (model.Settings[slot] is { } setting) inputs[slot] = setting.DeepClone();
                if (ready.Chosen.TryGetValue(slot, out string? file)) inputs[slot] = file;
            }
            // The size goes onto the box that makes the empty picture.
            if (LatentKind().IsMatch(box.Str("class_type")!) && inputs.ContainsKey("width") && inputs.ContainsKey("height"))
            {
                inputs["width"] = width;
                inputs["height"] = height;
            }
        }

        // LoRAs: the boxes the workflow has are filled in their order; one that is not needed is set to nothing, so
        // that a LoRA left in the workflow cannot colour the pictures.
        var loras = new List<Lora> { lora };
        var loraBoxes = Boxes(graph).Where(b => b.Value.Str("class_type") is "LoraLoader" or "LoraLoaderModelOnly").OrderBy(b => IdOrder(b.Key)).ToList();
        for (int i = 0; i < loraBoxes.Count; i++)
        {
            var inputs = (JsonObject)loraBoxes[i].Value["inputs"]!;
            if (i < loras.Count) inputs["lora_name"] = ready.LoraFile;
            foreach (string name in new[] { "strength_model", "strength_clip" })
                if (inputs.ContainsKey(name)) inputs[name] = i < loras.Count ? loras[i].Strength.DeepClone() : JsonValue.Create(0);
        }
        // More LoRAs than boxes: a box is set in behind the box that loads the model.
        for (int i = loraBoxes.Count; i < loras.Count; i++)
        {
            string? source = Boxes(graph).Where(b => ModelLoader().IsMatch(b.Value.Str("class_type")!)).Select(b => b.Key).FirstOrDefault();
            if (source == null) throw new InvalidOperationException("The painting workflow has no box that loads the model, so the LoRA cannot be set into it.");
            string from = i > 0 && graph.ContainsKey("lora-" + i) ? "lora-" + i : source;
            string newId = "lora-" + (i + 1);
            foreach ((_, JsonObject box) in Boxes(graph).ToList())
            {
                var inputs = (JsonObject)box["inputs"]!;
                foreach (string slot in inputs.Select(p => p.Key).ToList())
                    if (inputs[slot] is JsonArray { Count: > 1 } link && Comfy.Scalar(link[0]) == from && J.AsWhole(link[1]) == 0)
                        inputs[slot] = new JsonArray(newId, 0);
            }
            graph[newId] = new JsonObject
            {
                ["class_type"] = "LoraLoaderModelOnly",
                ["inputs"] = new JsonObject { ["model"] = new JsonArray(from, 0), ["lora_name"] = ready.LoraFile, ["strength_model"] = loras[i].Strength.DeepClone() },
            };
        }
        return graph;
    }

    private static int IdOrder(string id) => int.TryParse(TrailingDigits().Match(id).Value, out int n) ? n : 0;

    [GeneratedRegex("Latent", RegexOptions.IgnoreCase)]
    private static partial Regex LatentKind();

    [GeneratedRegex("^(UNETLoader|UnetLoaderGGUF|CheckpointLoaderSimple)$", RegexOptions.IgnoreCase)]
    private static partial Regex ModelLoader();

    [GeneratedRegex("[0-9]*$")]
    private static partial Regex TrailingDigits();
}
