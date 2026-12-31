using System.Buffers.Binary;

namespace Gravitas.ArtStudio;

/// <summary>One channel of sound: its samples, from -1 to 1, and how many of them make a second.</summary>
public sealed record Pcm(int Rate, double[] Samples)
{
    public double Seconds => (double)Samples.Length / Rate;
}

/// <summary>Reads FLAC, the lossless files ComfyUI saves, without a further program. Several channels are mixed to one: a voice has one.</summary>
public static class Flac
{
    /// <summary>The sound of a file. Null when it is no FLAC, or not a whole one.</summary>
    public static Pcm? Read(byte[] file)
    {
        try
        {
            if (!file.AsSpan().StartsWith("fLaC"u8)) return null;
            int at = 4, rate = 0, bits = 0;
            long total = 0;
            for (bool last = false; !last;)
            {
                last = (file[at] & 0x80) != 0;
                int kind = file[at] & 0x7f, length = file[at + 1] << 16 | file[at + 2] << 8 | file[at + 3];
                at += 4;
                if (kind == 0)
                {
                    ulong all = BinaryPrimitives.ReadUInt64BigEndian(file.AsSpan(at + 10));
                    rate = (int)(all >> 44);
                    bits = (int)(all >> 36 & 31) + 1;
                    total = (long)(all & 0xFFFFFFFFF);
                }
                at += length;
            }
            if (rate == 0) return null;
            var samples = new List<double>(total is > 0 and < 100_000_000 ? (int)total : 1 << 18);
            var read = new Bits(file, at);
            while (read.Left >= 10 && (total == 0 || samples.Count < total)) Frame(read, bits, samples);
            return samples.Count == 0 || (total > 0 && samples.Count < total) ? null : new Pcm(rate, [.. samples]);
        }
        catch (Exception e) when (e is IndexOutOfRangeException or ArgumentException or InvalidDataException or OverflowException) { return null; }
    }

    /// <summary>
    /// The same sound without what ComfyUI writes beside it (the whole workflow stands in every file it saves). Only the block that says what the
    /// sound is stays.
    /// </summary>
    public static byte[] Bare(byte[] file)
    {
        if (!file.AsSpan().StartsWith("fLaC"u8)) return file;
        int at = 4;
        byte[]? info = null;
        for (bool last = false; !last;)
        {
            if (at + 4 > file.Length) return file;
            last = (file[at] & 0x80) != 0;
            int kind = file[at] & 0x7f, length = file[at + 1] << 16 | file[at + 2] << 8 | file[at + 3];
            if (at + 4 + length > file.Length) return file;
            if (kind == 0) info = file[at..(at + 4 + length)];
            at += 4 + length;
        }
        if (info == null) return file;
        info[0] = 0x80;
        return [.. "fLaC"u8, .. info, .. file.AsSpan(at)];
    }

    private static void Frame(Bits read, int fileBits, List<double> into)
    {
        if (read.Take(14) != 0x3FFE) throw new InvalidDataException("no frame here");
        read.Take(2);
        int sizeCode = read.Take(4), rateCode = read.Take(4), channelCode = read.Take(4), bitsCode = read.Take(3);
        read.Take(1);
        int first = read.Take(8);
        for (int more = first; (more & 0xC0) == 0xC0; more = more << 1 & 0xFF) read.Take(8);
        int size = sizeCode switch { 1 => 192, >= 2 and <= 5 => 576 << sizeCode - 2, 6 => read.Take(8) + 1, 7 => read.Take(16) + 1, >= 8 => 256 << sizeCode - 8, _ => throw new InvalidDataException("no block size") };
        if (rateCode == 12) read.Take(8); else if (rateCode is 13 or 14) read.Take(16);
        read.Take(8);
        int bits = bitsCode switch { 0 => fileBits, 1 => 8, 2 => 12, 4 => 16, 5 => 20, 6 => 24, 7 => 32, _ => throw new InvalidDataException("no sample size") };
        int channels = channelCode < 8 ? channelCode + 1 : 2;
        var all = new long[channels][];
        for (int c = 0; c < channels; c++)
            all[c] = Channel(read, size, bits + (channelCode is 8 or 10 && c == 1 || channelCode == 9 && c == 0 ? 1 : 0));
        if (channelCode >= 8)
            for (int i = 0; i < size; i++)
            {
                long a = all[0][i], b = all[1][i];
                if (channelCode == 8) all[1][i] = a - b;
                else if (channelCode == 9) all[0][i] = a + b;
                else { long mid = a << 1 | b & 1; all[0][i] = mid + b >> 1; all[1][i] = mid - b >> 1; }
            }
        read.ToByte();
        read.Take(16);
        double scale = 1.0 / (1L << bits - 1) / channels;
        for (int i = 0; i < size; i++)
        {
            long sum = 0;
            for (int c = 0; c < channels; c++) sum += all[c][i];
            into.Add(sum * scale);
        }
    }

    private static readonly int[][] Fixed = [[], [1], [2, -1], [3, -3, 1], [4, -6, 4, -1]];

    private static long[] Channel(Bits read, int size, int bits)
    {
        read.Take(1);
        int kind = read.Take(6), wasted = 0;
        if (read.Take(1) == 1) { wasted = 1; while (read.Take(1) == 0) wasted++; }
        bits -= wasted;
        var x = new long[size];
        if (kind == 0) Array.Fill(x, read.Signed(bits));
        else if (kind == 1) for (int i = 0; i < size; i++) x[i] = read.Signed(bits);
        else
        {
            bool lpc = kind >= 32;
            int order = lpc ? kind - 31 : kind - 8, shift = 0;
            if (!lpc && kind is < 8 or > 12 and < 32) throw new InvalidDataException("no such channel");
            for (int i = 0; i < order; i++) x[i] = read.Signed(bits);
            long[] weights;
            if (lpc)
            {
                int precision = read.Take(4) + 1;
                shift = (int)read.Signed(5);
                weights = new long[order];
                for (int i = 0; i < order; i++) weights[i] = read.Signed(precision);
            }
            else weights = Array.ConvertAll(Fixed[order], w => (long)w);
            int wide = read.Take(2) == 0 ? 4 : 5, parts = 1 << read.Take(4), at = order;
            for (int p = 0; p < parts; p++)
            {
                int n = size / parts - (p == 0 ? order : 0), rice = read.Take(wide);
                if (rice == (1 << wide) - 1)
                {
                    int raw = read.Take(5);
                    for (int i = 0; i < n; i++) x[at++] = raw == 0 ? 0 : read.Signed(raw);
                }
                else
                    for (int i = 0; i < n; i++)
                    {
                        long high = 0;
                        while (read.Take(1) == 0) high++;
                        long v = high << rice | (uint)read.Take(rice);
                        x[at++] = v >> 1 ^ -(v & 1);
                    }
            }
            for (int i = order; i < size; i++)
            {
                long sum = 0;
                for (int k = 0; k < weights.Length; k++) sum += weights[k] * x[i - 1 - k];
                x[i] += sum >> shift;
            }
        }
        if (wasted > 0) for (int i = 0; i < size; i++) x[i] <<= wasted;
        return x;
    }

    private sealed class Bits(byte[] file, int start)
    {
        private int at = start, bit;
        public int Left => file.Length - at;

        public int Take(int n)
        {
            int v = 0;
            while (n > 0)
            {
                int here = Math.Min(n, 8 - bit);
                v = v << here | file[at] >> 8 - bit - here & (1 << here) - 1;
                bit += here;
                n -= here;
                if (bit == 8) { bit = 0; at++; }
            }
            return v;
        }

        public long Signed(int n)
        {
            if (n > 32) { long high = Signed(n - 16); return high << 16 | (uint)Take(16); }
            long v = (uint)Take(n);
            return n < 64 && (v & 1L << n - 1) != 0 ? v - (1L << n) : v;
        }

        public void ToByte() { if (bit > 0) { bit = 0; at++; } }
    }
}
