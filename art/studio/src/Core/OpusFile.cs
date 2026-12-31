using System.Buffers.Binary;
using Concentus;
using Concentus.Enums;

namespace Gravitas.ArtStudio;

/// <summary>Writes a voice (one channel) or another sound (one or two) as Opus in an Ogg file, which every browser plays. The encoder is Concentus: Opus written in C#, so no further program is needed.</summary>
public static class OpusFile
{
    private const int Rate = 48000, Frame = 960;

    public static byte[] Write(double[] x, int bitsPerSecond) => Write(1, x.Length, (i, _) => (float)Math.Clamp(x[i], -1, 1), bitsPerSecond, OpusSignal.OPUS_SIGNAL_VOICE);

    /// <summary>A sound that is no voice: one array of samples for each channel.</summary>
    public static byte[] Write(float[][] x, int bitsPerSecond) => Write(x.Length, x[0].Length, (i, c) => Math.Clamp(x[c][i], -1, 1), bitsPerSecond, OpusSignal.OPUS_SIGNAL_MUSIC);

    private static byte[] Write(int channels, int length, Func<int, int, float> sample, int bitsPerSecond, OpusSignal signal)
    {
        OpusCodecFactory.AttemptToUseNativeLibrary = false;
        using IOpusEncoder coder = OpusCodecFactory.CreateEncoder(Rate, channels, OpusApplication.OPUS_APPLICATION_AUDIO);
        coder.Bitrate = bitsPerSecond;
        coder.UseVBR = true;
        coder.Complexity = 10;
        coder.SignalType = signal;
        int before = coder.Lookahead;

        using var file = new MemoryStream();
        var pages = new Pages(file, serial: 0x47565258);
        byte[] head = [.. "OpusHead"u8, 1, (byte)channels, (byte)before, (byte)(before >> 8), 0x80, 0xBB, 0, 0, 0, 0, 0];
        pages.Add(head, 0, begins: true);
        pages.Flush(ends: false);
        byte[] maker = [.. "Gravitas Art Studio"u8];
        pages.Add([.. "OpusTags"u8, (byte)maker.Length, 0, 0, 0, .. maker, 0, 0, 0, 0], 0);
        pages.Flush(ends: false);

        var input = new float[Frame * channels];
        var packet = new byte[4000];
        long end = before + length;
        for (long at = 0; at < end; at += Frame)
        {
            for (int i = 0; i < Frame; i++)
                for (int c = 0; c < channels; c++) input[i * channels + c] = at + i < length ? sample((int)at + i, c) : 0;
            int n = coder.Encode(input, Frame, packet, packet.Length);
            pages.Add(packet[..n], Math.Min(at + Frame, end));
        }
        pages.Flush(ends: true);
        return file.ToArray();
    }

    private sealed class Pages(Stream file, uint serial)
    {
        private readonly List<byte[]> packets = [];
        private int number, laces;
        private long position;
        private bool begins;

        public void Add(byte[] packet, long upTo, bool begins = false)
        {
            int need = packet.Length / 255 + 1;
            if (laces + need > 255) Flush(ends: false);
            packets.Add(packet);
            laces += need;
            position = upTo;
            this.begins |= begins;
        }

        public void Flush(bool ends)
        {
            if (packets.Count == 0) return;
            using var page = new MemoryStream();
            page.Write("OggS"u8);
            page.WriteByte(0);
            page.WriteByte((byte)((begins ? 2 : 0) | (ends ? 4 : 0)));
            Span<byte> eight = stackalloc byte[8];
            BinaryPrimitives.WriteInt64LittleEndian(eight, position);
            page.Write(eight);
            BinaryPrimitives.WriteUInt32LittleEndian(eight, serial);
            BinaryPrimitives.WriteInt32LittleEndian(eight[4..], number++);
            page.Write(eight);
            page.Write([0, 0, 0, 0, (byte)laces]);
            foreach (byte[] p in packets)
            {
                for (int left = p.Length; left >= 0; left -= 255) page.WriteByte((byte)Math.Min(left, 255));
            }
            foreach (byte[] p in packets) page.Write(p);
            byte[] all = page.ToArray();
            BinaryPrimitives.WriteUInt32LittleEndian(all.AsSpan(22), Sum(all));
            file.Write(all);
            packets.Clear();
            laces = 0;
            begins = false;
        }

        private static readonly uint[] Table = [.. Enumerable.Range(0, 256).Select(i => { uint r = (uint)i << 24; for (int k = 0; k < 8; k++) r = (r & 0x80000000) != 0 ? r << 1 ^ 0x04c11db7 : r << 1; return r; })];
        private static uint Sum(byte[] page) { uint c = 0; foreach (byte b in page) c = c << 8 ^ Table[(c >> 24 ^ b) & 0xFF]; return c; }
    }
}
