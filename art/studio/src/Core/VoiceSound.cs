namespace Gravitas.ArtStudio;

/// <summary>
/// What is done with a recording of a voice, and what can be told about it without a listener. Everything here is arithmetic on the samples: no
/// further program is needed.
/// <code>
/// Finish   rumble off, silence cut, long pauses shortened, deeper where the speaker asks for it, a small stone room or a distance, and one
///          loudness for all (-18 LUFS, no peak above -1.5 dBFS)
/// Measure  how long is spoken, how high the voice lies, how quiet its pauses are, and what is doubtful: cut, distorted, too short, too long,
///          said twice
/// </code>
/// The steps and their numbers are those of the samples the designer approved.
/// </summary>
public static class VoiceSound
{
    public const int Rate = 48000;
    private const double Loudness = -18, Peak = 0.8414;   // LUFS, and -1.5 dBFS
    private const int Hop = Rate / 200, Window = Rate / 50;

    /// <summary>What was heard in a clip. Letters: how many letters of its text were spoken in a second. Pitch: in Hz, 0 where there is none (a whisper).</summary>
    public sealed record Heard(double Seconds, double Pitch, double Letters, double Hiss, IReadOnlyList<string> Doubts);

    // ------------------------------------------------------------------ the finish

    public static double[] Finish(Pcm raw, string room, double lower)
    {
        double[] x = raw.Rate == Rate ? (double[])raw.Samples.Clone() : Stretch(raw.Samples, (double)raw.Rate / Rate);
        x = Pass(x, 70, 2, high: true);
        x = Trim(x);
        x = Calm(x);
        if (lower != 0) x = Lower(x, Math.Clamp(lower, -12, 12));
        if (room == "stone") x = Room(x, wet: .2, far: false);
        else if (room == "far") x = Room(x, wet: .45, far: true);
        return Even(x);
    }

    /// <summary>The strength (RMS) of the sound every 5 ms, over 20 ms.</summary>
    private static double[] Strength(double[] x)
    {
        var sums = new double[x.Length + 1];
        for (int i = 0; i < x.Length; i++) sums[i + 1] = sums[i] + x[i] * x[i];
        var e = new double[Math.Max(1, (x.Length - Window) / Hop + 1)];
        for (int i = 0; i < e.Length; i++)
        {
            int a = i * Hop, b = Math.Min(x.Length, a + Window);
            e[i] = Math.Sqrt(Math.Max(0, sums[b] - sums[a]) / Math.Max(1, b - a));
        }
        return e;
    }

    private static double[] Trim(double[] x)
    {
        double[] e = Strength(x);
        double floor = e.Max() * .01;
        int first = Array.FindIndex(e, v => v > floor), last = Array.FindLastIndex(e, v => v > floor);
        if (first < 0) return x;
        int a = Math.Max(0, first * Hop - Rate * 3 / 100), b = Math.Min(x.Length, last * Hop + Window + Rate / 10);
        double[] y = x[a..b];
        int up = Math.Min(y.Length, Rate * 6 / 1000), down = Math.Min(y.Length / 4, Rate * 7 / 100);
        for (int i = 0; i < up; i++) y[i] *= (double)i / up;
        for (int i = 0; i < down; i++) y[^(i + 1)] *= Math.Pow((double)i / down, 1.5);
        return y;
    }

    /// <summary>Pauses are made quieter, by 14 dB at most, so that no hiss is heard between the words, and none is longer than 0.6 seconds.</summary>
    private static double[] Calm(double[] x)
    {
        double[] e = Strength(x);
        double most = e.Max();
        if (most <= 0) return x;
        double[] level = Array.ConvertAll(e, v => 20 * Math.Log10(v / most + 1e-9)), gain = Array.ConvertAll(level, d => Math.Clamp((d + 46) / 8, 0, 1) * 14 - 14);
        gain = Smooth(gain, 13);
        for (int i = 0; i < x.Length; i++)
        {
            double at = Math.Clamp((i - Window / 2.0) / Hop, 0, gain.Length - 1);
            int k = (int)at;
            double g = k + 1 < gain.Length ? gain[k] + (gain[k + 1] - gain[k]) * (at - k) : gain[k];
            x[i] *= Math.Pow(10, g / 20);
        }
        var kept = new List<double>(x.Length);
        int from = 0, longest = Rate * 6 / 10, fade = Rate / 100;
        for (int i = 0; i < level.Length; i++)
        {
            if (level[i] >= -40) continue;
            int j = i;
            while (j < level.Length && level[j] < -40) j++;
            int over = (j - i) * Hop - longest;
            if (i > 0 && j < level.Length && over > 0)
            {
                int cut = (i + j) * Hop / 2 - over / 2;
                if (cut - fade > from && cut + over + fade < x.Length)
                {
                    for (int k = 0; k < fade; k++) { x[cut - fade + k] *= 1 - (double)k / fade; x[cut + over + k] *= (double)k / fade; }
                    kept.AddRange(x[from..cut]);
                    from = cut + over;
                }
            }
            i = j;
        }
        kept.AddRange(x[from..]);
        return [.. kept];
    }

    /// <summary>A running mean with soft shoulders over an odd number of values.</summary>
    private static double[] Smooth(double[] x, int width)
    {
        int half = width / 2;
        double[] w = [.. Enumerable.Range(0, width).Select(i => .5 - .5 * Math.Cos(2 * Math.PI * (i + 1) / (width + 1)))];
        double all = w.Sum();
        var y = new double[x.Length];
        for (int i = 0; i < x.Length; i++)
        {
            double sum = 0;
            for (int k = 0; k < width; k++) sum += w[k] * x[Math.Clamp(i + k - half, 0, x.Length - 1)];
            y[i] = sum / all;
        }
        return y;
    }

    /// <summary>A Butterworth filter of the first or second order.</summary>
    private static double[] Pass(double[] x, double hertz, int order, bool high)
    {
        double k = Math.Tan(Math.PI * hertz / Rate), b0, b1, b2, a1, a2;
        if (order == 1)
        {
            double n = 1 / (1 + k);
            (b0, b1, b2, a1, a2) = high ? (n, -n, 0, (k - 1) * n, 0) : (k * n, k * n, 0, (k - 1) * n, 0);
        }
        else
        {
            double n = 1 / (1 + Math.Sqrt(2) * k + k * k);
            (b0, b1, b2) = high ? (n, -2 * n, n) : (k * k * n, 2 * k * k * n, k * k * n);
            (a1, a2) = (2 * (k * k - 1) * n, (1 - Math.Sqrt(2) * k + k * k) * n);
        }
        return Filter(x, b0, b1, b2, a1, a2);
    }

    private static double[] Filter(double[] x, double b0, double b1, double b2, double a1, double a2)
    {
        var y = new double[x.Length];
        double s1 = 0, s2 = 0;
        for (int i = 0; i < x.Length; i++)
        {
            double v = x[i], o = b0 * v + s1;
            s1 = b1 * v - a1 * o + s2;
            s2 = b2 * v - a2 * o;
            y[i] = o;
        }
        return y;
    }

    /// <summary>Reads the samples at another speed: with a step of 2 the sound is half as long and an octave higher.</summary>
    private static double[] Stretch(double[] x, double step)
    {
        double cut = Math.Min(1, 1 / step) * .97, reach = Wings / cut;
        var y = new double[Math.Max(1, (int)(x.Length / step))];
        for (int i = 0; i < y.Length; i++)
        {
            double at = i * step, sum = 0, all = 0;
            for (int k = (int)Math.Ceiling(at - reach), to = (int)(at + reach); k <= to; k++)
            {
                double w = Kernel[(int)(Math.Abs(k - at) * cut * Fine + .5)];
                all += w;
                if ((uint)k < (uint)x.Length) sum += w * x[k];
            }
            y[i] = sum / all;
        }
        return y;
    }

    private const int Wings = 24, Fine = 512;
    /// <summary>What a sample adds to a place beside it, at 512 steps from one sample to the next: a sinc that fades out after 24 samples.</summary>
    private static readonly double[] Kernel = [.. Enumerable.Range(0, Wings * Fine + 2).Select(i => { double d = Math.Min(Wings, (double)i / Fine); return (i == 0 ? 1 : Math.Sin(Math.PI * d) / (Math.PI * d)) * (.5 + .5 * Math.Cos(Math.PI * d / Wings)); })];

    /// <summary>Deeper by so many semitones (higher when negative), as long as before: the pieces of the sound are laid closer, each where it fits best, and then read more slowly.</summary>
    private static double[] Lower(double[] x, double semitones)
    {
        double speed = Math.Pow(2, semitones / 12);
        const int Size = Rate / 25, Step = Size / 2, Search = Rate / 90;
        int length = (int)(x.Length / speed);
        var y = new double[length + Size];
        var weight = new double[length + Size];
        int before = 0;
        for (int at = 0; at < length; at += Step)
        {
            int wish = (int)(at * speed), best = wish;
            if (at > 0)
            {
                // what would follow the last piece, and where in reach the sound looks most like it
                double top = double.MinValue;
                for (int shift = -Search; shift <= Search; shift += 2)
                {
                    int a = wish + shift, b = before + Step;
                    if (a < 0 || a + Step >= x.Length || b + Step >= x.Length) continue;
                    double like = 0, p = 1e-9;
                    for (int i = 0; i < Step; i += 4) { like += x[a + i] * x[b + i]; p += x[a + i] * x[a + i]; }
                    like /= Math.Sqrt(p);
                    if (like > top) { top = like; best = a; }
                }
            }
            for (int i = 0; i < Size; i++)
            {
                if (best + i >= x.Length) break;
                double w = .5 - .5 * Math.Cos(2 * Math.PI * (i + .5) / Size);
                y[at + i] += w * x[best + i];
                weight[at + i] += w;
            }
            before = best;
        }
        for (int i = 0; i < y.Length; i++) if (weight[i] > 1e-3) y[i] /= Math.Max(weight[i], .05);
        return Stretch(y[..length], 1 / speed);
    }

    /// <summary>A small stone chamber: a tail of noise that dies within 0.75 seconds, and five early echoes. No recording of a room. Far: more of the room, less of the voice's edges.</summary>
    private static double[] Room(double[] x, double wet, bool far)
    {
        const double Dies = .75;
        int n = (int)(Dies * Rate), rise = Rate * 18 / 1000, more = Rate * 55 / 100;
        var chance = new Random(7);
        var tail = new double[n];
        for (int i = 0; i < n; i++)
            tail[i] = Math.Sqrt(-2 * Math.Log(1 - chance.NextDouble())) * Math.Cos(2 * Math.PI * chance.NextDouble()) * Math.Pow(10, -3.0 * i / Rate / Dies) * Math.Min(1, (double)i / rise);
        tail = Pass(Pass(tail, 3000, 2, high: false), 180, 1, high: true);
        double strong = Math.Sqrt(tail.Sum(v => v * v));
        var early = new double[n];
        foreach ((double ms, double g) in new[] { (7.3, .5), (11.9, -.42), (17.2, .36), (23.8, .3), (31.1, -.24) }) early[(int)(ms * Rate / 1000)] = g;
        early = Pass(early, 4000, 1, high: false);
        var answer = new double[n];
        for (int i = 0; i < n; i++) answer[i] = .8 * tail[i] / strong + .45 * early[i];

        double[] soft = Pass(x, far ? 2600 : 5200, 1, high: false);
        if (far) soft = Pass(soft, 220, 1, high: true);
        double part = far ? .85 : .55;
        var dry = new double[x.Length + more];
        for (int i = 0; i < x.Length; i++) dry[i] = part * soft[i] + (1 - part) * x[i];
        double[] room = Convolve(dry, answer);
        double a = 0, b = 0;
        for (int i = 0; i < x.Length; i++) { a += dry[i] * dry[i]; b += room[i] * room[i]; }
        double share = wet * Math.Sqrt(a / Math.Max(b, 1e-12));
        int end = Math.Min(dry.Length, Rate / 4);
        for (int i = 0; i < dry.Length; i++) dry[i] += share * room[i];
        for (int i = 0; i < end; i++) dry[^(i + 1)] *= (double)i / end;
        return dry;
    }

    private static double[] Convolve(double[] x, double[] h)
    {
        int size = 1;
        while (size < x.Length + h.Length) size <<= 1;
        double[] ar = new double[size], ai = new double[size], br = new double[size], bi = new double[size];
        x.CopyTo(ar, 0);
        h.CopyTo(br, 0);
        Fourier(ar, ai);
        Fourier(br, bi);
        for (int i = 0; i < size; i++) (ar[i], ai[i]) = (ar[i] * br[i] - ai[i] * bi[i], -(ar[i] * bi[i] + ai[i] * br[i]));
        Fourier(ar, ai);
        var y = new double[x.Length];
        for (int i = 0; i < y.Length; i++) y[i] = ar[i] / size;
        return y;
    }

    /// <summary>The Fourier transform, in place. The length is a power of two.</summary>
    private static void Fourier(double[] re, double[] im)
    {
        int n = re.Length;
        for (int i = 1, j = 0; i < n; i++)
        {
            int bit = n >> 1;
            for (; (j & bit) != 0; bit >>= 1) j ^= bit;
            j ^= bit;
            if (i < j) { (re[i], re[j]) = (re[j], re[i]); (im[i], im[j]) = (im[j], im[i]); }
        }
        for (int len = 2; len <= n; len <<= 1)
        {
            double turn = -2 * Math.PI / len;
            int half = len / 2;
            var c = new double[half];
            var s = new double[half];
            for (int k = 0; k < half; k++) { c[k] = Math.Cos(turn * k); s[k] = Math.Sin(turn * k); }
            for (int i = 0; i < n; i += len)
                for (int k = 0; k < half; k++)
                {
                    int a = i + k, b = a + half;
                    double r = re[b] * c[k] - im[b] * s[k], m = re[b] * s[k] + im[b] * c[k];
                    (re[b], im[b]) = (re[a] - r, im[a] - m);
                    re[a] += r;
                    im[a] += m;
                }
        }
    }

    /// <summary>The loudness as the ear hears it (ITU-R BS.1770, in LUFS): quiet passages do not count.</summary>
    public static double LoudnessOf(double[] x)
    {
        double[] y = Filter(x, 1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585);
        y = Filter(y, 1, -2, 1, -1.99004745483398, 0.99007225036621);
        int block = Math.Min(y.Length, Rate * 4 / 10), step = Math.Max(1, block / 4);
        var power = new List<double>();
        for (int a = 0; a + block <= y.Length; a += step)
        {
            double sum = 0;
            for (int i = a; i < a + block; i++) sum += y[i] * y[i];
            power.Add(sum / block);
        }
        static double Level(double p) => -.691 + 10 * Math.Log10(Math.Max(p, 1e-12));
        List<double> heard = power.Where(p => Level(p) > -70).ToList();
        if (heard.Count == 0) return -70;
        double gate = Level(heard.Average()) - 10;
        return Level(heard.Where(p => Level(p) > gate).DefaultIfEmpty(heard.Max()).Average());
    }

    /// <summary>One loudness for all. The few peaks that stick out are taken back by a gain that begins 5 ms before them, so that nothing is distorted.</summary>
    private static double[] Even(double[] x)
    {
        int reach = Rate / 200;
        for (int round = 0; round < 4; round++)
        {
            double gain = Math.Pow(10, (Loudness - LoudnessOf(x)) / 20);
            var need = new double[x.Length];
            bool any = false;
            for (int i = 0; i < x.Length; i++)
            {
                x[i] *= gain;
                need[i] = Math.Min(1, Peak * .95 / Math.Max(Math.Abs(x[i]), 1e-9));
                any |= need[i] < 1;
            }
            if (!any) return x;
            // the lowest gain within reach, then smoothed over the same reach: never above what a peak needs
            var low = new double[x.Length];
            var line = new LinkedList<int>();
            for (int i = 0; i < x.Length + reach; i++)
            {
                if (i < x.Length) { while (line.Count > 0 && need[line.Last!.Value] >= need[i]) line.RemoveLast(); line.AddLast(i); }
                while (line.First!.Value < i - 2 * reach) line.RemoveFirst();
                if (i >= reach) low[i - reach] = need[line.First.Value];
            }
            low = Smooth(low, reach | 1);
            for (int i = 0; i < x.Length; i++) x[i] *= low[i];
        }
        for (int i = 0; i < x.Length; i++) x[i] = Math.Clamp(x[i], -Peak, Peak);
        return x;
    }

    // ------------------------------------------------------------------ what can be told without a listener

    /// <summary>Listens to a clip as it came from the model. <paramref name="like"/>: what was heard in the clip this voice was chosen by; null when this is such a clip itself.</summary>
    public static Heard Measure(Pcm raw, string text, Heard? like)
    {
        double[] x = Pass(raw.Rate == Rate ? raw.Samples : Stretch(raw.Samples, (double)raw.Rate / Rate), 70, 2, high: true), e = Strength(x);
        double most = e.Max(), floor = most * .01;
        int letters = Math.Max(1, text.Count(char.IsLetter));
        var doubts = new List<string>();
        if (most < .004) return new Heard(0, 0, 0, 0, ["Nothing is heard."]);
        int first = Array.FindIndex(e, v => v > floor), last = Array.FindLastIndex(e, v => v > floor);
        double seconds = (last - first + 1) * (double)Hop / Rate, pace = letters / Math.Max(.05, seconds);

        // distorted: samples that stand at the edge of what a file can hold, several in a row
        int edge = 0, runs = 0;
        foreach (double v in raw.Samples) { edge = Math.Abs(v) >= .985 ? edge + 1 : 0; if (edge == 3) runs++; }
        if (runs > 4) doubts.Add("It is distorted.");

        // Cut: the voice is still loud where the clip ends. A clip that ends by itself fades away first.
        if (e.Skip(Math.Max(0, e.Length - 3)).Max() > most * .06) doubts.Add("The end is cut off.");

        // A line has a length it can have: from 24 letters a second (very fast) to 5 (very slow), and near the pace of this voice.
        double usual = like is { Letters: > 3 } ? like.Letters : 14;
        if (seconds < letters / 24.0 - .1 || (letters > 12 && seconds < letters / usual * .5)) doubts.Add("It is too short for its words: some may be missing.");
        else if (seconds > 1.4 + letters / 5.0 || (letters > 12 && seconds > 1.6 + letters / usual * 2.2)) doubts.Add("It is too long for its words: something may have been added.");

        int silent = 0, longest = 0;
        for (int i = first; i <= last; i++) { silent = e[i] < most * .012 ? silent + 1 : 0; longest = Math.Max(longest, silent); }
        if (longest * Hop > Rate * 14 / 10) doubts.Add("There is a long silence in it.");
        if (SaidTwice(x, e, most) && !RepeatsItself(text)) doubts.Add("Something may have been said twice.");

        double pitch = PitchOf(x, e, most);
        if (like is { Pitch: > 0 } && pitch > 0 && (pitch > like.Pitch * 2 || pitch < like.Pitch * .55)) doubts.Add(pitch > like.Pitch ? "The voice lies much higher than its clip." : "The voice lies much deeper than its clip.");

        double[] quiet = [.. e.Skip(first).Take(last - first + 1).Order()];
        double hiss = 20 * Math.Log10(Math.Max(1e-6, quiet[quiet.Length / 20] / most));
        return new Heard(Math.Round(seconds, 2), Math.Round(pitch, 1), Math.Round(pace, 2), Math.Round(hiss, 1), doubts);
    }

    /// <summary>How far a clip is from what a reference should be: 0 is best. What is doubtful weighs most, then an unusual pace, then hiss in the pauses (it would go into every line), then a pitch far from that of the other clips.</summary>
    public static double Penalty(Heard h, IReadOnlyList<Heard> all)
    {
        double[] pitches = [.. all.Where(o => o.Pitch > 0).Select(o => o.Pitch).Order()];
        double middle = pitches.Length == 0 ? 0 : pitches[(pitches.Length - 1) / 2];
        return 10 * h.Doubts.Count + (h.Letters > 0 ? 2 * Math.Abs(Math.Log(h.Letters / 14)) : 10) + Math.Max(0, (h.Hiss + 46) / 8) + (middle > 0 && h.Pitch > 0 ? 2 * Math.Abs(Math.Log(h.Pitch / middle)) : 0);
    }

    /// <summary>The middle pitch of the voiced parts, in Hz; 0 when too little of it is voiced.</summary>
    private static double PitchOf(double[] x, double[] e, double most)
    {
        // every sixth sample is enough for a voice, after what lies above 900 Hz is taken away
        double[] low = Pass(Pass(x, 900, 2, high: false), 900, 2, high: false), y = new double[low.Length / 6];
        for (int i = 0; i < y.Length; i++) y[i] = low[i * 6];
        const int R = Rate / 6, Size = R * 5 / 100, Short = R / 420, Long = R / 52;
        var found = new List<double>();
        for (int at = 0; at + Size + Long < y.Length; at += R / 50)
        {
            int k = Math.Min(e.Length - 1, at * 6 / Hop);
            if (e[k] < most * .1) continue;
            double best = 0;
            int lag = 0;
            var like = new double[Long + 1];
            for (int d = Short; d <= Long; d++)
            {
                double ab = 0, aa = 1e-9, bb = 1e-9;
                for (int i = 0; i < Size; i++) { double a = y[at + i], b = y[at + i + d]; ab += a * b; aa += a * a; bb += b * b; }
                like[d] = ab / Math.Sqrt(aa * bb);
                if (like[d] > best) { best = like[d]; lag = d; }
            }
            if (best < .75) continue;
            // the shortest distance that fits nearly as well: otherwise an octave too low is taken
            for (int d = Short + 1; d < lag; d++) if (like[d] > best * .93 && like[d] >= like[d - 1] && like[d] >= like[d + 1]) { lag = d; break; }
            found.Add((double)R / lag);
        }
        found.Sort();
        return found.Count < 8 ? 0 : found[found.Count / 2];
    }

    private static bool RepeatsItself(string text)
    {
        string[] parts = [.. text.ToLowerInvariant().Split(['.', ',', '?', '!', ';', ':', '—', '…'], StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries)];
        return parts.Distinct().Count() < parts.Length || parts.Zip(parts.Skip(1)).Any(p => p.First.Split(' ')[^1] == p.Second.Split(' ')[^1] || p.First.Split(' ')[0] == p.Second.Split(' ')[0]);
    }

    /// <summary>Two passages between pauses that are about as long as each other and sound the same.</summary>
    private static bool SaidTwice(double[] x, double[] e, double most)
    {
        List<(int From, int To)> words = Passages(e, most);
        List<double[]> shapes = words.ConvertAll(p => Shape(x, p));
        for (int i = 0; i < words.Count; i++)
            for (int k = i + 1; k < words.Count; k++)
            {
                double a = words[i].To - words[i].From, b = words[k].To - words[k].From;
                if (a / b is > .8 and < 1.25 && Alike(shapes[i], shapes[k]) > SameAbove) return true;
            }
        return false;
    }

    /// <summary>What is spoken between two pauses of 90 ms or more, where it is longer than 0.35 seconds.</summary>
    private static List<(int From, int To)> Passages(double[] e, double most)
    {
        var parts = new List<(int From, int To)>();
        int start = -1, quiet = 0;
        for (int i = 0; i <= e.Length; i++)
        {
            bool loud = i < e.Length && e[i] > most * .03;
            if (loud) { if (start < 0) start = i; quiet = 0; }
            else if (start >= 0 && (++quiet >= 18 || i == e.Length)) { parts.Add((start, i - quiet)); start = -1; quiet = 0; }
        }
        parts.RemoveAll(p => (p.To - p.From) * Hop <= Rate * 35 / 100);
        return parts;
    }

    /// <summary>1 is the same sound. Different passages of the seven chosen clips reach 0.29 at most.</summary>
    internal const double SameAbove = .7;
    private const int Moments = 48, Bands = 18;

    /// <summary>The strength of a passage in 18 bands from 100 to 7000 Hz at 48 moments, each band without its mean.</summary>
    private static double[] Shape(double[] x, (int From, int To) part)
    {
        const int Size = 1024;
        var all = new double[Moments * Bands];
        int from = part.From * Hop, length = (part.To - part.From) * Hop;
        for (int m = 0; m < Moments; m++)
        {
            double[] re = new double[Size], im = new double[Size];
            int at = from + (int)((double)m / (Moments - 1) * Math.Max(0, length - Size));
            for (int i = 0; i < Size && at + i < x.Length; i++) re[i] = x[at + i] * (.5 - .5 * Math.Cos(2 * Math.PI * i / Size));
            Fourier(re, im);
            for (int b = 0; b < Bands; b++)
            {
                int lo = (int)(100 * Math.Pow(70, (double)b / Bands) * Size / Rate), hi = Math.Max(lo + 1, (int)(100 * Math.Pow(70, (b + 1.0) / Bands) * Size / Rate));
                double sum = 1e-9;
                for (int k = lo; k < hi; k++) sum += re[k] * re[k] + im[k] * im[k];
                all[m * Bands + b] = Math.Log(sum);
            }
        }
        for (int b = 0; b < Bands; b++)
        {
            double mean = 0;
            for (int m = 0; m < Moments; m++) mean += all[m * Bands + b] / Moments;
            for (int m = 0; m < Moments; m++) all[m * Bands + b] -= mean;
        }
        return all;
    }

    private static double Alike(double[] a, double[] b)
    {
        double ab = 0, aa = 1e-9, bb = 1e-9;
        for (int i = 0; i < a.Length; i++) { ab += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; }
        return ab / Math.Sqrt(aa * bb);
    }

    /// <summary>For the tests: how alike any two passages of a clip are.</summary>
    internal static List<double> Likenesses(double[] x)
    {
        double[] e = Strength(x);
        List<double[]> shapes = Passages(e, e.Max()).ConvertAll(p => Shape(x, p));
        return [.. from i in Enumerable.Range(0, shapes.Count) from k in Enumerable.Range(i + 1, shapes.Count - i - 1) select Alike(shapes[i], shapes[k])];
    }
}
