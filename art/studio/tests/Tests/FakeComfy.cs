using System.Net;
using System.Text;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// A stand-in for ComfyUI inside the test process: it answers the calls the program makes and "paints" grain of the
/// size asked for. The browser tests use tests/fake-comfy.js, a stand-in of the same kind that is a server of its own.
/// </summary>
public sealed class FakeComfy : HttpMessageHandler
{
    public const string Address = "http://comfy.test";

    public sealed class Job
    {
        public required string Id { get; init; }
        public string Prefix { get; init; } = "";
        public int W { get; init; }
        public int H { get; init; }
        public string State { get; set; } = "pending";      // pending, running, done, deleted, dropped
        public bool Foreign { get; init; }
        public bool Fails { get; init; }
        public DateTime Started { get; set; }
        public JsonObject? Graph { get; init; }
    }

    private readonly Lock gate = new();
    private int count;

    public List<Job> Jobs { get; } = [];
    public List<JsonObject> Received { get; } = [];
    public List<string> AskedToWithdraw { get; } = [];
    public List<string> OtherChanges { get; } = [];

    /// <summary>ComfyUI is not running: no call is answered.</summary>
    public bool Down { get; set; }

    /// <summary>The job that is being painted never finishes while this is set.</summary>
    public bool Hold { get; set; }
    public int Milliseconds { get; set; } = 25;

    /// <summary>The first job takes this long instead: ComfyUI loads the model for it.</summary>
    public int FirstMilliseconds { get; set; }

    /// <summary>While a job runs, every answer comes this much later: ComfyUI is busy painting and answers slowly.</summary>
    public int LateMs { get; set; }

    /// <summary>No request is answered at all, and none is refused: the questions wait until the asker gives up.</summary>
    public bool Silent { get; set; }

    /// <summary>The next jobs sent are taken, and the answer to the sending never comes.</summary>
    public int SwallowNext { get; set; }

    /// <summary>The next fetches of a finished picture fail with an answer that is no picture.</summary>
    public int ViewFailsNext { get; set; }

    /// <summary>The next questions are refused at once, as when nothing listens at the address; <see cref="Refused"/> counts them.</summary>
    public int RefuseNext { get; set; }
    public int Refused { get; private set; }

    /// <summary>How many times a question was asked, by its path's first part ("system_stats", "history", "queue", "view", "prompt").</summary>
    public Dictionary<string, int> Asked { get; } = [];
    public List<string> Loras { get; } = [TestRepo.LoraFile, "another.safetensors"];
    public bool HasModel { get; set; } = true;

    /// <summary>Jobs whose file name holds this are refused, fail while painting, or are forgotten after they were accepted.</summary>
    public string? RefuseFor { get; set; }
    public string? FailFor { get; set; }
    public int DropNext { get; set; }

    /// <summary>What a job paints. By default grain, different for every file name.</summary>
    public Func<Job, byte[]> Paint { get; set; } = job => Draw.Png(Draw.Grain(job.W, job.H, job.Prefix.GetHashCode(StringComparison.Ordinal) & 0xFFFF));

    /// <summary>The most jobs of the program that were inside this ComfyUI at one time.</summary>
    public int MostAtOnce { get; private set; }

    public HttpClient Client() => new(this) { Timeout = Timeout.InfiniteTimeSpan };

    public Job AddForeign()
    {
        lock (gate)
        {
            var job = new Job { Id = "foreign-" + ++count, Prefix = "someone/else", W = 64, H = 64, Foreign = true };
            Jobs.Add(job);
            return job;
        }
    }

    public List<Job> Snapshot() { lock (gate) return [.. Jobs]; }

    private void Step()
    {
        Job? running = Jobs.FirstOrDefault(j => j.State == "running");
        if (running != null)
        {
            int needs = FirstMilliseconds > 0 && !Jobs.Any(j => j.State == "done") ? FirstMilliseconds : Milliseconds;
            if (Hold || (DateTime.UtcNow - running.Started).TotalMilliseconds < needs) return;
            running.State = "done";
        }
        if (Jobs.FirstOrDefault(j => j.State == "pending") is { } next)
        {
            next.State = "running";
            next.Started = DateTime.UtcNow;
        }
    }

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancel)
    {
        string body = request.Content == null ? "" : await request.Content.ReadAsStringAsync(cancel);
        int late;
        bool silent, swallow = false;
        lock (gate)
        {
            string first = request.RequestUri!.AbsolutePath.Trim('/').Split('/')[0];
            Asked[first] = Asked.GetValueOrDefault(first) + 1;
            if (Down) throw new HttpRequestException("Connection refused (the stand-in is switched off).");
            if (RefuseNext > 0) { RefuseNext--; Refused++; throw new HttpRequestException("Connection refused (the stand-in refuses this one question)."); }
            Step();
            silent = Silent;
            late = Jobs.Any(j => j.State == "running") ? LateMs : 0;
            if (!silent && SwallowNext > 0 && request.Method == HttpMethod.Post && request.RequestUri.AbsolutePath == "/prompt") { SwallowNext--; swallow = true; }
        }
        // Lateness and silence are waited out without the lock, so that the jobs go on meanwhile as in ComfyUI.
        if (silent) await Task.Delay(Timeout.Infinite, cancel);
        if (late > 0) await Task.Delay(late, cancel);
        HttpResponseMessage answer = Answer(request, body);
        if (swallow) await Task.Delay(Timeout.Infinite, cancel);
        return answer;
    }

    private HttpResponseMessage Answer(HttpRequestMessage request, string body)
    {
        lock (gate)
        {
            Step();
            string path = request.RequestUri!.AbsolutePath;
            bool post = request.Method == HttpMethod.Post;

            if (path == "/system_stats") return Json(new JsonObject
            {
                ["system"] = new JsonObject { ["comfyui_version"] = "0.50.0-test" },
                ["devices"] = new JsonArray(new JsonObject { ["name"] = "cuda:0 TEST CARD", ["vram_total"] = 16L * 1024 * 1024 * 1024 }),
            });
            if (path.StartsWith("/object_info/", StringComparison.Ordinal)) return Json(ObjectInfo(Uri.UnescapeDataString(path["/object_info/".Length..])));
            if (path == "/prompt" && post)
            {
                JsonObject sent = JsonNode.Parse(body)!.AsObject();
                Received.Add(sent);
                string prefix = "";
                int w = 64, h = 64;
                foreach ((_, JsonNode? box) in sent["prompt"]!.AsObject())
                {
                    JsonObject inputs = box!["inputs"]!.AsObject();
                    if (inputs["filename_prefix"] is { } p) prefix = (string)p!;
                    if (((string)box["class_type"]!).Contains("Latent")) { w = (int)inputs["width"]!; h = (int)inputs["height"]!; }
                }
                if (RefuseFor != null && prefix.Contains(RefuseFor))
                    return Json(JsonNode.Parse("""{"error":{"type":"prompt_outputs_failed_validation","message":"Prompt outputs failed validation","details":""},"node_errors":{"1":{"class_type":"UNETLoader","errors":[{"message":"Value not in list","details":"unet_name: 'x.safetensors' not in []"}]}}}""")!, HttpStatusCode.BadRequest);
                var job = new Job { Id = "id-" + ++count, Prefix = prefix, W = w, H = h, Fails = FailFor != null && prefix.Contains(FailFor), Graph = sent["prompt"]!.AsObject() };
                if (DropNext > 0) { DropNext--; job.State = "dropped"; }
                Jobs.Add(job);
                MostAtOnce = Math.Max(MostAtOnce, Jobs.Count(j => !j.Foreign && j.State is "pending" or "running"));
                return Json(new JsonObject { ["prompt_id"] = job.Id, ["number"] = count, ["node_errors"] = new JsonObject() });
            }
            if (path == "/queue" && post)
            {
                JsonNode asked = JsonNode.Parse(body)!;
                if (asked["delete"] is JsonArray ids)
                    foreach (JsonNode? id in ids)
                    {
                        AskedToWithdraw.Add((string)id!);
                        if (Jobs.FirstOrDefault(j => j.Id == (string)id! && j.State == "pending") is { } job) job.State = "deleted";
                    }
                else OtherChanges.Add("POST /queue " + body);
                return Json(new JsonObject());
            }
            if (path == "/queue")
            {
                var running = new JsonArray();
                var pending = new JsonArray();
                // As ComfyUI lists a job: its number, its id, and the workflow it was sent with.
                foreach (Job j in Jobs.Where(j => j.State == "running")) running.Add((JsonNode)new JsonArray(0, j.Id, j.Graph?.DeepClone() ?? new JsonObject()));
                foreach (Job j in Jobs.Where(j => j.State == "pending")) pending.Add((JsonNode)new JsonArray(0, j.Id, j.Graph?.DeepClone() ?? new JsonObject()));
                return Json(new JsonObject { ["queue_running"] = running, ["queue_pending"] = pending });
            }
            if (path.StartsWith("/history/", StringComparison.Ordinal))
            {
                string id = path["/history/".Length..];
                if (Jobs.FirstOrDefault(j => j.Id == id && j.State == "done") is not { } job) return Json(new JsonObject());
                if (job.Fails) return Json(new JsonObject
                {
                    [id] = new JsonObject
                    {
                        ["status"] = new JsonObject
                        {
                            ["status_str"] = "error", ["completed"] = false,
                            ["messages"] = new JsonArray(new JsonArray("execution_start", new JsonObject()),
                                new JsonArray("execution_error", new JsonObject { ["node_type"] = "KSampler", ["exception_message"] = "CUDA out of memory (test)\n" })),
                        },
                        ["outputs"] = new JsonObject(),
                    },
                });
                int slash = job.Prefix.LastIndexOf('/');
                return Json(new JsonObject
                {
                    [id] = new JsonObject
                    {
                        ["status"] = new JsonObject { ["status_str"] = "success", ["completed"] = true, ["messages"] = new JsonArray() },
                        ["outputs"] = new JsonObject { ["10"] = new JsonObject { ["images"] = new JsonArray(new JsonObject
                            { ["filename"] = job.Prefix[(slash + 1)..] + "_00001_.png", ["subfolder"] = slash < 0 ? "" : job.Prefix[..slash], ["type"] = "output" }) } },
                    },
                });
            }
            if (path == "/view")
            {
                var query = System.Web.HttpUtility.ParseQueryString(request.RequestUri.Query);
                string name = (query["subfolder"] is { Length: > 0 } sub ? sub + "/" : "") + query["filename"];
                if (Jobs.FirstOrDefault(j => j.State == "done" && j.Prefix + "_00001_.png" == name) is not { } job) return new HttpResponseMessage(HttpStatusCode.NotFound);
                if (ViewFailsNext > 0) { ViewFailsNext--; return new HttpResponseMessage(HttpStatusCode.InternalServerError); }
                return new HttpResponseMessage(HttpStatusCode.OK) { Content = new ByteArrayContent(Paint(job)) };
            }
            if (post) OtherChanges.Add("POST " + path + " " + body);
            return new HttpResponseMessage(HttpStatusCode.NotFound);
        }
    }

    private JsonNode ObjectInfo(string kind)
    {
        JsonArray List(params string[] names) => new(names.Select(n => (JsonNode)n).ToArray());
        JsonArray Combo(JsonArray list) => new(list, new JsonObject());
        JsonArray Plain(string type) => new((JsonNode)type);
        string[] unets = HasModel ? ["flux1-dev-fp8.safetensors"] : [], clips = HasModel ? ["t5xxl_fp8_e4m3fn.safetensors", "clip_l.safetensors"] : [], vaes = HasModel ? ["ae.safetensors"] : [];
        JsonObject? required = kind switch
        {
            "UNETLoader" => new() { ["unet_name"] = Combo(List(unets)), ["weight_dtype"] = Combo(List("default", "fp8_e4m3fn")) },
            // The newer way ComfyUI lists the choices of a box: the word COMBO, and the list under "options".
            "DualCLIPLoader" => new() { ["clip_name1"] = Combo(List(clips)), ["clip_name2"] = Combo(List(clips)), ["type"] = new JsonArray("COMBO", new JsonObject { ["options"] = List("sdxl", "sd3", "flux") }) },
            "VAELoader" => new() { ["vae_name"] = Combo(List(vaes)) },
            "CLIPTextEncode" => new() { ["text"] = Plain("STRING"), ["clip"] = Plain("CLIP") },
            "FluxGuidance" => new() { ["conditioning"] = Plain("CONDITIONING"), ["guidance"] = Plain("FLOAT") },
            "ConditioningZeroOut" => new() { ["conditioning"] = Plain("CONDITIONING") },
            "EmptySD3LatentImage" => new() { ["width"] = Plain("INT"), ["height"] = Plain("INT"), ["batch_size"] = Plain("INT") },
            "KSampler" => new()
            {
                ["model"] = Plain("MODEL"), ["seed"] = Plain("INT"), ["steps"] = Plain("INT"), ["cfg"] = Plain("FLOAT"),
                ["sampler_name"] = Combo(List("euler", "res_multistep")), ["scheduler"] = Combo(List("simple", "normal")),
                ["positive"] = Plain("CONDITIONING"), ["negative"] = Plain("CONDITIONING"), ["latent_image"] = Plain("LATENT"), ["denoise"] = Plain("FLOAT"),
            },
            "VAEDecode" => new() { ["samples"] = Plain("LATENT"), ["vae"] = Plain("VAE") },
            "SaveImage" => new() { ["images"] = Plain("IMAGE"), ["filename_prefix"] = Plain("STRING") },
            "LoraLoaderModelOnly" => new() { ["model"] = Plain("MODEL"), ["lora_name"] = Combo(List([.. Loras])), ["strength_model"] = Plain("FLOAT") },
            _ => null,
        };
        return required == null ? new JsonObject() : new JsonObject { [kind] = new JsonObject { ["input"] = new JsonObject { ["required"] = required }, ["name"] = kind } };
    }

    private static HttpResponseMessage Json(JsonNode node, HttpStatusCode status = HttpStatusCode.OK) =>
        new(status) { Content = new StringContent(node.ToJsonString(), Encoding.UTF8, "application/json") };
}
