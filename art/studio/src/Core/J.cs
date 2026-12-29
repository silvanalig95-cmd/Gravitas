using System.Globalization;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace Gravitas.ArtStudio;

/// <summary>
/// Reading and writing JSON without reflection, so that the trimmed program keeps working: everything goes through
/// JsonNode and Utf8JsonWriter.
/// </summary>
internal static class J
{
    private static readonly UTF8Encoding Utf8 = new(false);

    /// <summary>Reads a text as strict JSON, as node's JSON.parse does. Null when it is not JSON.</summary>
    public static JsonNode? Parse(string text)
    {
        try { return JsonNode.Parse(text); }
        catch (JsonException) { return null; }
    }

    /// <summary>Reads a file as JSON. Null when the file is not there or does not read.</summary>
    public static JsonNode? ReadFile(string path)
    {
        try { return File.Exists(path) ? Parse(File.ReadAllText(path, Utf8)) : null; }
        catch (IOException) { return null; }
        catch (UnauthorizedAccessException) { return null; }
    }

    /// <summary>The member of an object, or null when the node is no object or has no such member.</summary>
    public static JsonNode? At(this JsonNode? node, string key) => node is JsonObject o && o.TryGetPropertyValue(key, out JsonNode? value) ? value : null;

    /// <summary>The text of a string member, or null when it is missing or not a string.</summary>
    public static string? Str(this JsonNode? node, string key) => AsText(node.At(key));

    public static string? AsText(JsonNode? node) => node is JsonValue v && v.GetValueKind() == JsonValueKind.String ? v.GetValue<string>() : null;

    /// <summary>A number as it is written, whatever holds it. Null when the node is no number.</summary>
    public static double? AsNumber(JsonNode? node) =>
        node is JsonValue v && v.GetValueKind() == JsonValueKind.Number && double.TryParse(v.ToJsonString(), NumberStyles.Float, CultureInfo.InvariantCulture, out double d) ? d : null;

    public static long? AsWhole(JsonNode? node) =>
        node is JsonValue v && v.GetValueKind() == JsonValueKind.Number && long.TryParse(v.ToJsonString(), NumberStyles.Integer, CultureInfo.InvariantCulture, out long n) ? n : null;

    public static double Num(this JsonNode? node, string key, double otherwise) => AsNumber(node.At(key)) ?? otherwise;

    public static bool Flag(this JsonNode? node, string key) => node.At(key) is JsonValue v && v.GetValueKind() == JsonValueKind.True;

    /// <summary>A pair of whole numbers written as [a, b].</summary>
    public static (int A, int B)? Pair(JsonNode? node) =>
        node is JsonArray { Count: 2 } a && AsWhole(a[0]) is { } x && AsWhole(a[1]) is { } y ? ((int)x, (int)y) : null;

    public static JsonArray PairOf(int a, int b) => new(a, b);

    /// <summary>
    /// Adds a node to a list. JsonArray.Add(x) would choose its generic form for a string or an object, and that form
    /// does not survive trimming; this one always takes the plain form.
    /// </summary>
    public static void Put(this JsonArray list, JsonNode? item) => list.Add(item);

    /// <summary>The node as text. Letters outside ASCII and quotation marks inside texts are written as they are, so the files stay readable. Line ends are LF on every system, so a text can be compared with the file it was written to.</summary>
    public static string Text(JsonNode node, bool indented = false)
    {
        using var stream = new MemoryStream();
        using (var writer = new Utf8JsonWriter(stream, new JsonWriterOptions { Indented = indented, NewLine = "\n", Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping }))
            node.WriteTo(writer);
        return Utf8.GetString(stream.ToArray());
    }

    /// <summary>A text as a JSON string, with its quotation marks.</summary>
    public static string Quote(string text) => Text(JsonValue.Create(text));

    /// <summary>
    /// Writes a file so that nobody ever reads half of it: the text goes to a file beside it, which then takes its
    /// place. Line ends are LF.
    /// </summary>
    public static void WriteFile(string path, string text) => WriteFile(path, Utf8.GetBytes(text.Replace("\r\n", "\n")));

    public static void WriteFile(string path, byte[] bytes)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        string beside = path + ".writing";
        File.WriteAllBytes(beside, bytes);
        File.Move(beside, path, overwrite: true);
    }
}
