using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using Concentus;

namespace Gravitas.ArtStudio.Tests;

/// <summary>
/// The arithmetic on the voices: reading FLAC, the finish, what is found doubtful, and writing Opus. The clips are the seven chosen voices of the
/// real repository (only read). The page and the way through ComfyUI are tested in e2e/voices.test.js.
/// </summary>
public class VoiceTests
{
    private static readonly string Chosen = Path.Combine(TestRepo.RealRepo, "design", "voices", "chosen");
    private static readonly JsonNode Notes = JsonNode.Parse(File.ReadAllText(Path.Combine(TestRepo.RealRepo, "design", "voices", "chosen.json")))!;

    private static readonly string[] Seven = ["hero/crone", "hero/huntsman", "hero/penitent", "hero/sergeant", "foe/lastlord", "foe/tollmen", "foe/wight"];
    public static TheoryData<string> Clips => new(Seven);

    private static byte[] FileOf(string id) => File.ReadAllBytes(Path.Combine([Chosen, .. id.Split('/')]) + ".flac");
    private static Pcm Clip(string id) => Flac.Read(FileOf(id))!;
    private static string Sample(string id) => (string)Notes[id]!["sample"]!;
    private static double Db(double v) => 20 * Math.Log10(Math.Max(v, 1e-9));

    [Theory, MemberData(nameof(Clips))]
    public void A_clip_is_read_as_it_was_written(string id)
    {
        byte[] file = FileOf(id);
        Pcm pcm = Flac.Read(file)!;
        Assert.Equal(48000, pcm.Rate);
        // FLAC keeps the MD5 of the samples in its first block: the surest test there is.
        byte[] raw = new byte[pcm.Samples.Length * 2];
        for (int i = 0; i < pcm.Samples.Length; i++) BinaryPrimitives.WriteInt16LittleEndian(raw.AsSpan(2 * i), (short)Math.Round(pcm.Samples[i] * 32768));
        Assert.Equal(Convert.ToHexString(file.AsSpan(8 + 18, 16)), Convert.ToHexString(MD5.HashData(raw)));
    }

    [Fact]
    public void What_stands_beside_the_sound_in_a_file_is_taken_out_and_the_sound_stays()
    {
        byte[] bare = Flac.Bare(FileOf("hero/crone"));
        byte[] with = [.. bare.AsSpan(0, 4), 0, .. bare.AsSpan(5, 37), 0x84, 0, 0, 8, .. "workflow"u8, .. bare.AsSpan(42)];
        Assert.NotNull(Flac.Read(with));
        Assert.Equal(bare, Flac.Bare(with));
        Assert.Null(Flac.Read(with.AsSpan(0, with.Length / 2).ToArray()));
        Assert.Null(Flac.Read("fLaC and nothing else"u8.ToArray()));
        Assert.Null(Flac.Read([]));
    }

    [Theory, MemberData(nameof(Clips))]
    public void The_chosen_voices_are_not_doubted(string id)
    {
        VoiceSound.Heard heard = VoiceSound.Measure(Clip(id), Sample(id), null);
        Assert.Empty(heard.Doubts);
        Assert.InRange(heard.Letters, 6, 22);
        Assert.InRange(heard.Pitch, 60, 330);
    }

    [Theory, MemberData(nameof(Clips))]
    public void Every_finish_ends_at_one_loudness_without_a_peak(string id)
    {
        Pcm clip = Clip(id);
        foreach ((string room, double lower) in new[] { ("", 0.0), ("stone", 2.0), ("far", 0.0) })
        {
            double[] x = VoiceSound.Finish(clip, room, lower);
            Assert.InRange(VoiceSound.LoudnessOf(x), -18.6, -17.4);
            Assert.InRange(Db(x.Max(Math.Abs)), -20, -1.4);
            Assert.InRange((double)x.Length / VoiceSound.Rate, clip.Seconds * .75, clip.Seconds + .7);
            Assert.True(Math.Abs(x[0]) < .01 && Math.Abs(x[^1]) < .01, "it begins and ends in silence");
        }
    }

    [Fact]
    public void Lower_makes_a_voice_deeper_and_not_longer()
    {
        Pcm clip = Clip("hero/sergeant");
        double[] plain = VoiceSound.Finish(clip, "", 0), deep = VoiceSound.Finish(clip, "", 4);
        double before = VoiceSound.Measure(new Pcm(48000, plain), Sample("hero/sergeant"), null).Pitch, after = VoiceSound.Measure(new Pcm(48000, deep), Sample("hero/sergeant"), null).Pitch;
        Assert.InRange(after / before, Math.Pow(2, -5 / 12.0), Math.Pow(2, -3 / 12.0));
        Assert.InRange((double)deep.Length / plain.Length, .97, 1.03);
    }

    [Fact]
    public void Passages_that_differ_are_not_taken_for_the_same()
    {
        // every passage of the seven clips against every other of its clip: none says the same words twice
        string far = string.Join(", ", Seven.Select(id => $"{id} {VoiceSound.Likenesses(Clip(id).Samples).DefaultIfEmpty(0).Max():0.00}"));
        Assert.True(Seven.All(id => VoiceSound.Likenesses(Clip(id).Samples).DefaultIfEmpty(0).Max() < VoiceSound.SameAbove - .3), far);
    }

    [Fact]
    public void What_is_wrong_with_a_recording_is_found()
    {
        Pcm clip = Clip("hero/huntsman");
        string text = Sample("hero/huntsman");
        double[] x = clip.Samples;
        VoiceSound.Heard like = VoiceSound.Measure(clip, text, null);
        string Doubts(double[] y, string says) => string.Join(' ', VoiceSound.Measure(new Pcm(48000, y), says, like).Doubts);

        int loud = Array.FindIndex(x, x.Length / 2, v => Math.Abs(v) > x.Max(Math.Abs) * .5);
        Assert.Contains("cut off", Doubts(x[..loud], text));
        Assert.Contains("distorted", Doubts(Array.ConvertAll(x, v => Math.Clamp(v * 8, -1, 1)), text));
        Assert.Contains("Nothing is heard", Doubts(new double[96000], text));
        Assert.Contains("too short", Doubts(x, string.Join(' ', Enumerable.Repeat(text, 4))));
        Assert.Contains("too long", Doubts(x, "It is here."));
        Assert.Contains("long silence", Doubts([.. x[..(x.Length / 2)].Concat(new double[48000 * 2]).Concat(x[(x.Length / 2)..])], text));
        // a sentence of the clip, said twice
        double[] part = Sentence(x);
        Assert.Contains("said twice", Doubts([.. part, .. new double[9600], .. part, .. new double[4800]], "We have been out here for a while now, and he knows it."));
    }

    /// <summary>The first passage of more than a second between two pauses.</summary>
    private static double[] Sentence(double[] x)
    {
        double most = x.Max(Math.Abs);
        int from = Array.FindIndex(x, v => Math.Abs(v) > most * .05);
        for (int at = from + 48000; at + 7200 < x.Length; at += 480)
            if (x.Skip(at).Take(7200).All(v => Math.Abs(v) < most * .03)) return x[from..at];
        return x[from..];
    }

    [Fact]
    public void The_best_clip_is_one_without_a_doubt_at_a_usual_pace()
    {
        VoiceSound.Heard H(double letters, double pitch, double hiss, params string[] doubts) => new(8, pitch, letters, hiss, doubts);
        VoiceSound.Heard[] four = [H(14, 110, -50, "The end is cut off."), H(24, 112, -50), H(14.5, 111, -50), H(14, 210, -30)];
        Assert.Equal(2, Enumerable.Range(0, 4).MinBy(i => VoiceSound.Penalty(four[i], four)));
    }

    [Theory]
    [InlineData("whispered (very softly), bending down", "whispered, very softly, bending down")]
    [InlineData("low,  slow", "low, slow")]
    [InlineData("I paid 1,000 (I think). And you?", "I paid 1,000, I think. And you?")]
    [InlineData("(hoarse)", "hoarse")]
    public void The_model_gets_no_parentheses(string typed, string sent) => Assert.Equal(sent, Voices.Flat(typed));

    [Fact]
    public void Opus_is_written_so_that_it_can_be_read_again()
    {
        double[] x = VoiceSound.Finish(Clip("foe/wight"), "stone", 0);
        byte[] file = OpusFile.Write(x, 32_000);
        Assert.InRange(file.Length * 8.0 / ((double)x.Length / 48000), 16_000, 44_000);

        // the pages of the file, by the book (RFC 3533 and 7845)
        var packets = new List<byte[]>();
        long end = 0;
        var part = new List<byte>();
        for (int at = 0; at < file.Length;)
        {
            Assert.Equal("OggS", Encoding.ASCII.GetString(file, at, 4));
            end = BinaryPrimitives.ReadInt64LittleEndian(file.AsSpan(at + 6));
            int laces = file[at + 26], data = at + 27 + laces;
            for (int i = 0; i < laces; i++)
            {
                int n = file[at + 27 + i];
                part.AddRange(file.AsSpan(data, n));
                data += n;
                if (n < 255) { packets.Add([.. part]); part.Clear(); }
            }
            at = data;
        }
        Assert.Equal("OpusHead", Encoding.ASCII.GetString(packets[0], 0, 8));
        Assert.Equal("OpusTags", Encoding.ASCII.GetString(packets[1], 0, 8));
        int skip = packets[0][10] | packets[0][11] << 8;
        Assert.Equal(x.Length, end - skip);
        OpusCodecFactory.AttemptToUseNativeLibrary = false;
        using IOpusDecoder read = OpusCodecFactory.CreateDecoder(48000, 1);
        var y = new List<double>();
        var frame = new float[5760];
        foreach (byte[] packet in packets.Skip(2)) { int n = read.Decode(packet, frame, 5760, false); for (int i = 0; i < n; i++) y.Add(frame[i]); }
        double ab = 0, aa = 0, bb = 0;
        for (int i = 0; i < x.Length; i++) { ab += x[i] * y[i + skip]; aa += x[i] * x[i]; bb += y[i + skip] * y[i + skip]; }
        Assert.True(ab / Math.Sqrt(aa * bb) > .9, $"what is read is what was written ({ab / Math.Sqrt(aa * bb):0.000})");
    }
}
