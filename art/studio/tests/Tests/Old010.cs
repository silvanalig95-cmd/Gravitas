using System.Globalization;
using System.Security.Cryptography;
using System.Text;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// A folder as version 0.1.0 of the program left it. Its texts are written here letter by letter, in the shapes taken
/// from files the real program of that version wrote, and not by the code under test: so these tests fail if a later
/// version stops reading them, or writes over them when nothing was done. Its finished pictures are JPEGs at the size
/// the class kept, as that version saved them.
/// <code>
/// card/strike         a picture (seed 12) with its original; an earlier one (seed 11) in the removed folder; one to choose from (seed 13)
/// card/guard          a picture that came with the sync: no original on this computer; never looked at
/// hero/sworn          a picture (seed 33) that was chosen; the one before (seed 31) kept to choose from; one (seed 32) removed
/// place/market-town   was being painted when the program was closed (seed 41, the job "id-old-1" in line.json)
/// card/tr_oathbound   its prompt was changed on the page
/// </code>
/// </summary>
public sealed class Old010
{
    public const string Note = "What each finished picture was painted with, so that it can be painted again. Written by Gravitas Art Studio; not to be edited by hand.";
    public const string LocalNote = "What every original in this folder was painted with, by asset and seed. Written by Gravitas Art Studio.";
    public const string JobId = "id-old-1";
    public const long PlaceSeed = 41;

    /// <summary>The number of a picture as 0.1.0 made it: the first six bytes of the SHA-256 of the JPEG.</summary>
    public static long T(byte[] jpeg)
    {
        byte[] hash = SHA256.HashData(jpeg);
        long t = 0;
        for (int i = 0; i < 6; i++) t = (t << 8) | hash[i];
        return t;
    }

    /// <summary>manifest.js as 0.1.0 wrote it: one line, the pictures in the order of their ids.</summary>
    public static string Manifest(IEnumerable<(string Id, int W, int H, long T)> pictures) =>
        "window.GRAVITAS_FINAL = {\"v\":1,\"pictures\":{"
        + string.Join(",", pictures.OrderBy(p => p.Id, StringComparer.Ordinal).Select(p =>
            $"\"{p.Id}\":{{\"file\":\"{p.Id}.jpg\",\"w\":{p.W},\"h\":{p.H},\"t\":{p.T.ToString(CultureInfo.InvariantCulture)}}}"))
        + "}};\n";

    /// <summary>
    /// One record as 0.1.0 wrote it, from its opening brace to its closing one. <paramref name="indent"/> is the number
    /// of spaces before the name the record stands under. A record of a picture of the game also says what was kept of
    /// the original; one of a picture that was only painted (to choose from) ends with the day it was painted.
    /// </summary>
    public static string Record(int indent, long seed, string prompt, string subject, string? setting, string mood, int w, int h, (int W, int H)? keep, string painted = "2026-12-01T10:20:30Z")
    {
        string a = new(' ', indent + 2), b = new(' ', indent + 4);
        var text = new StringBuilder("{\n");
        text.Append($"{a}\"seed\": {seed},\n{a}\"prompt\": \"{prompt}\",\n{a}\"subject\": \"{subject}\",\n");
        text.Append(setting == null ? $"{a}\"setting\": null,\n" : $"{a}\"setting\": \"{setting}\",\n");
        text.Append($"{a}\"mood\": \"{mood}\",\n{a}\"model\": \"flux1-dev\",\n");
        text.Append($"{a}\"files\": {{\n{b}\"unet_name\": \"flux1-dev-fp8.safetensors\",\n{b}\"clip_name1\": \"t5xxl_fp8_e4m3fn.safetensors\",\n{b}\"clip_name2\": \"clip_l.safetensors\",\n{b}\"vae_name\": \"ae.safetensors\"\n{a}}},\n");
        text.Append($"{a}\"lora\": \"{TestRepo.LoraFile}\",\n{a}\"loraStrength\": 1,\n");
        text.Append($"{a}\"settings\": {{\n{b}\"steps\": 28,\n{b}\"cfg\": 1,\n{b}\"guidance\": 3.5,\n{b}\"sampler_name\": \"euler\",\n{b}\"scheduler\": \"simple\"\n{a}}},\n");
        text.Append($"{a}\"paint\": [\n{b}{w},\n{b}{h}\n{a}]");
        if (painted.Length > 0) text.Append($",\n{a}\"painted\": \"{painted}\"");
        if (keep is { } k)
        {
            text.Append($",\n{a}\"keep\": [\n{b}{k.W},\n{b}{k.H}\n{a}],\n{a}\"original\": [\n{b}{w},\n{b}{h}\n{a}],\n{a}\"whole\": false,\n");
            text.Append($"{a}\"cut\": {{\n{b}\"left\": 0,\n{b}\"right\": 0,\n{b}\"top\": 0,\n{b}\"bottom\": 0\n{a}}},\n");
            text.Append($"{a}\"kept\": [\n{b}0,\n{b}0,\n{b}{w},\n{b}{h}\n{a}]");
        }
        return text.Append('\n').Append(' ', indent).Append('}').ToString();
    }

    /// <summary>records.json as 0.1.0 wrote it: indented by two spaces, the records under the ids of their assets.</summary>
    public static string RecordsFile(IEnumerable<(string Id, string Record)> records) =>
        "{\n  \"v\": 1,\n  \"note\": \"" + Note + "\",\n  \"pictures\": {\n"
        + string.Join(",\n", records.Select(r => $"    \"{r.Id}\": {r.Record}")) + "\n  }\n}\n";

    /// <summary>art/originals/records.json as 0.1.0 wrote it: by asset, and under it by seed.</summary>
    public static string LocalRecordsFile(IEnumerable<(string Id, IEnumerable<(long Seed, string Record)> Seeds)> records) =>
        "{\n  \"v\": 1,\n  \"note\": \"" + LocalNote + "\",\n  \"pictures\": {\n"
        + string.Join(",\n", records.Select(r => $"    \"{r.Id}\": {{\n" + string.Join(",\n", r.Seeds.Select(s => $"      \"{s.Seed}\": {s.Record}")) + "\n    }"))
        + "\n  }\n}\n";

    public required byte[] StrikeJpg { get; init; }
    public required byte[] GuardJpg { get; init; }
    public required byte[] SwornJpg { get; init; }
    public required string ManifestText { get; init; }
    public required string RecordsText { get; init; }

    /// <summary>The records of the three pictures, each as the block that stands in records.json ("id": { ... }).</summary>
    public required Dictionary<string, string> RecordBlocks { get; init; }

    /// <summary>Writes the folder: the pictures and their notes into the repository, the program's own notes into its own folder.</summary>
    public static Old010 Write(TestRepo repo, OwnFolder own)
    {
        Layout at = repo.Layout;
        PictureClass card = repo.ClassOf("card/strike"), figure = repo.ClassOf("hero/sworn"), place = repo.ClassOf("place/market-town");
        string Prompt(string id) => PromptText.Build(repo.Style, repo.ClassOf(id), repo.Data.Prompt(id)!);
        string Rec(int indent, string id, long seed, bool final, string? prompt = null)
        {
            PictureClass cls = repo.ClassOf(id);
            PromptEntry p = repo.Data.Prompt(id)!;
            return Record(indent, seed, prompt ?? Prompt(id), p.Subject!, p.Setting, p.Mood!, cls.PaintW, cls.PaintH, final ? (cls.KeepW, cls.KeepH) : null);
        }
        void Put(string file, byte[] bytes) { Directory.CreateDirectory(Path.GetDirectoryName(file)!); File.WriteAllBytes(file, bytes); }
        void PutText(string file, string text) => Put(file, Encoding.UTF8.GetBytes(text));

        // the pictures of the game, their originals, the ones to choose from, and the removed ones
        byte[] strikePng = Draw.Painted(card, 12), swornPng = Draw.Painted(figure, 33);
        byte[] strikeJpg = Draw.OldJpeg(strikePng, card.KeepW, card.KeepH);
        byte[] guardJpg = Draw.OldJpeg(Draw.Painted(card, 21), card.KeepW, card.KeepH);
        byte[] swornJpg = Draw.OldJpeg(swornPng, figure.KeepW, figure.KeepH);
        Put(Path.Combine(at.Final, "card", "strike.jpg"), strikeJpg);
        Put(Path.Combine(at.Final, "card", "guard.jpg"), guardJpg);
        Put(Path.Combine(at.Final, "hero", "sworn.jpg"), swornJpg);
        Put(Path.Combine(at.Originals, "card", "strike.png"), strikePng);
        Put(Path.Combine(at.Originals, "card", "strike__13.png"), Draw.Painted(card, 13));
        Put(Path.Combine(at.Originals, "hero", "sworn.png"), swornPng);
        Put(Path.Combine(at.Originals, "hero", "sworn__31.png"), Draw.Painted(figure, 31));
        Put(Path.Combine(at.Removed, "card", "strike__11.png"), Draw.Painted(card, 11));
        Put(Path.Combine(at.Removed, "card", "strike__11.jpg"), Draw.OldJpeg(Draw.Painted(card, 11), card.KeepW, card.KeepH));
        Put(Path.Combine(at.Removed, "hero", "sworn__32.png"), Draw.Painted(figure, 32));

        // what the game is told, and what each picture was painted with
        string manifest = Manifest([("card/strike", card.KeepW, card.KeepH, T(strikeJpg)), ("card/guard", card.KeepW, card.KeepH, T(guardJpg)), ("hero/sworn", figure.KeepW, figure.KeepH, T(swornJpg))]);
        var blocks = new Dictionary<string, string>
        {
            ["card/guard"] = "    \"card/guard\": " + Rec(4, "card/guard", 21, final: true),
            ["card/strike"] = "    \"card/strike\": " + Rec(4, "card/strike", 12, final: true),
            ["hero/sworn"] = "    \"hero/sworn\": " + Rec(4, "hero/sworn", 33, final: true),
        };
        string records = RecordsFile([("card/guard", Rec(4, "card/guard", 21, true)), ("card/strike", Rec(4, "card/strike", 12, true)), ("hero/sworn", Rec(4, "hero/sworn", 33, true))]);
        PutText(at.Manifest, manifest);
        PutText(at.Records, records);
        PutText(at.LocalRecords, LocalRecordsFile([
            ("card/strike", [(11, Rec(6, "card/strike", 11, false)), (12, Rec(6, "card/strike", 12, false)), (13, Rec(6, "card/strike", 13, false))]),
            ("hero/sworn", [(31, Rec(6, "hero/sworn", 31, true)), (32, Rec(6, "hero/sworn", 32, false)), (33, Rec(6, "hero/sworn", 33, false))]),
        ]));
        PutText(at.EditedPrompts, "{\n  \"_note\": \"Prompts changed on the page of Gravitas Art Studio. An entry here wins over the files in prompts/. Same shape as those files.\",\n"
            + "  \"card/tr_oathbound\": {\n    \"subject\": \"a hand on a hilt, seen in the rain\",\n    \"setting\": \"in a cold chapel\",\n    \"mood\": \"Bound.\"\n  }\n}\n");

        // the program's own notes: its settings, what was looked at, and the job that was inside ComfyUI when it was closed
        PromptEntry town = repo.Data.Prompt("place/market-town")!;
        string job = Record(6, PlaceSeed, Prompt("place/market-town"), town.Subject!, null, town.Mood!, place.PaintW, place.PaintH, null, painted: "");
        PutText(own.SettingsFile, "{\n  \"comfy\": \"\",\n  \"averageSeconds\": 12.5,\n  \"stallMinutes\": 10\n}\n");
        PutText(own.SeenFile, $"{{\"card/strike\":{T(strikeJpg)},\"hero/sworn\":{T(swornJpg)}}}");
        PutText(own.LineFile, "{\n  \"handed\": [\n    {\n      \"asset\": \"place/market-town\",\n      \"seed\": " + PlaceSeed + ",\n      \"candidate\": false,\n      \"promptId\": \"" + JobId + "\",\n      \"record\": " + job + "\n    }\n  ]\n}\n");

        return new Old010 { StrikeJpg = strikeJpg, GuardJpg = guardJpg, SwornJpg = swornJpg, ManifestText = manifest, RecordsText = records, RecordBlocks = blocks };
    }
}
