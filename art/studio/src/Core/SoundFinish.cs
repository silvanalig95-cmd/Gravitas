using System.Buffers.Binary;

namespace Gravitas.ArtStudio;

/// <summary>What a sound is for. Each kind has a loudness of its own.</summary>
public enum SoundKind { Effect, Ambience, Music }

/// <summary>
/// Gets a file of the designer's own ready for the game. The page has the browser read the file and sends its samples; here the silence at both ends is cut and the
/// sound is made as loud as the others of its kind. All of it is arithmetic on the samples, so no further program is needed.
/// </summary>
public static class SoundFinish
{
    public const int Rate = 48000;

    /// <summary>The energy is looked at in steps of 5 ms. An effect is as loud as its loudest 20 ms.</summary>
    private const int Hop = Rate / 200, Window = 4;

    /// <summary>
    /// How loud each kind is: an effect at its loudest moment (dB), ambience and music as a whole (LUFS). These are the levels of the recordings the game came with.
    /// The game brings every file to the level of its kind once more; so the file only has to be near it.
    /// </summary>
    private static double LevelOf(SoundKind kind) => kind switch { SoundKind.Effect => -15.5, SoundKind.Ambience => -27, _ => -20 };

    /// <summary>No sample above -1.5 dB.</summary>
    private const double Peak = .8414;

    /// <summary>The samples the page sends: 16 bits each, the low byte first, the channels by turns. One channel when both say the same.</summary>
    public static float[][] Read(ReadOnlySpan<byte> bytes, int channels)
    {
        int n = bytes.Length / 2 / channels;
        var x = new float[channels][];
        for (int c = 0; c < channels; c++) x[c] = new float[n];
        bool same = true;
        for (int i = 0; i < n; i++)
            for (int c = 0; c < channels; c++)
            {
                x[c][i] = BinaryPrimitives.ReadInt16LittleEndian(bytes[((i * channels + c) * 2)..]) / 32768f;
                if (c > 0 && Math.Abs(x[c][i] - x[0][i]) > 2.1f / 32768) same = false;
            }
        return same ? [x[0]] : x;
    }

    /// <summary>The finished sound. Null when nothing is heard in it.</summary>
    public static float[][]? Finish(float[][] x, SoundKind kind)
    {
        int length = x[0].Length;
        double[] power = Heard(x);
        if (length < Hop || power.Length == 0) return null;

        // the sum over 20 ms from each step on
        var near = new double[power.Length];
        for (int i = 0; i < near.Length; i++) for (int k = i; k < Math.Min(i + Window, power.Length); k++) near[i] += power[k] / Window;
        double most = near.Max();
        if (most < 1e-9) return null;

        // An effect begins with its blow; what is softer than that by 30 dB before it is breath. Its end, and what goes on, may fade far lower.
        bool effect = kind == SoundKind.Effect;
        double begins = most * (effect ? 1e-3 : 1e-6), ends = most * (effect ? 4e-5 : 1e-6);
        int first = Array.FindIndex(near, v => v >= begins), last = Array.FindLastIndex(near, v => v >= ends);
        // What brings the first 20 ms over the line is their last step; what keeps the last 20 ms above it is their first.
        int from = Math.Max(0, (first > 0 ? first + Window - 1 : 0) * Hop - (effect ? Rate / 200 : Rate / 50)), to = Math.Min(length, (last + 1) * Hop + (effect ? Rate / 25 : Rate / 10));

        double loud = effect ? 10 * Math.Log10(most) : Loudness(power, x.Length), high = 1e-9;
        foreach (float[] c in x) for (int i = from; i < to; i++) high = Math.Max(high, Math.Abs(c[i]));
        double gain = Math.Min(Math.Pow(10, (LevelOf(kind) - loud) / 20), Peak / high);

        int up = Math.Min((to - from) / 4, effect ? Rate / 500 : Rate / 50), down = Math.Min((to - from) / 4, effect ? Rate / 50 : Rate / 10);
        return Array.ConvertAll(x, c =>
        {
            float[] y = c[from..to];
            for (int i = 0; i < y.Length; i++) y[i] = (float)(y[i] * gain);
            for (int i = 0; i < up; i++) y[i] *= (float)i / up;
            for (int i = 0; i < down; i++) y[^(i + 1)] *= (float)i / down;
            return y;
        });
    }

    /// <summary>The energy of each 5 ms as the ear hears it (the two filters of ITU-R BS.1770), as the mean of the channels.</summary>
    private static double[] Heard(float[][] x)
    {
        var power = new double[x[0].Length / Hop];
        foreach (float[] c in x)
        {
            double a1 = 0, a2 = 0, b1 = 0, b2 = 0;
            for (int h = 0; h < power.Length; h++)
            {
                double sum = 0;
                for (int i = h * Hop; i < (h + 1) * Hop; i++)
                {
                    double v = c[i], o = 1.53512485958697 * v + a1;
                    a1 = -2.69169618940638 * v + 1.69065929318241 * o + a2;
                    a2 = 1.19839281085285 * v - .73248077421585 * o;
                    double p = o + b1;
                    b1 = -2 * o + 1.99004745483398 * p + b2;
                    b2 = o - .99007225036621 * p;
                    sum += p * p;
                }
                power[h] += sum / Hop / x.Length;
            }
        }
        return power;
    }

    /// <summary>The loudness of the whole in LUFS: blocks of 400 ms, and quiet passages do not count.</summary>
    private static double Loudness(double[] power, int channels)
    {
        int block = Math.Min(80, power.Length);
        var all = new List<double>();
        for (int a = 0; a + block <= power.Length; a += 20)
        {
            double sum = 0;
            for (int i = a; i < a + block; i++) sum += power[i];
            all.Add(sum / block * channels);
        }
        static double Level(double p) => -.691 + 10 * Math.Log10(Math.Max(p, 1e-12));
        List<double> heard = all.Where(p => Level(p) > -70).ToList();
        if (heard.Count == 0) return Level(all.Max());
        double gate = Level(heard.Average()) - 10;
        return Level(heard.Where(p => Level(p) > gate).DefaultIfEmpty(heard.Max()).Average());
    }

    /// <summary>For the tests: how loud a sound is, by the measure of its kind.</summary>
    internal static double LoudnessOf(float[][] x, SoundKind kind)
    {
        double[] power = Heard(x);
        return kind != SoundKind.Effect ? Loudness(power, x.Length) : 10 * Math.Log10(Enumerable.Range(0, Math.Max(1, power.Length - Window + 1)).Max(i => power.Skip(i).Take(Window).Sum() / Window));
    }
}
