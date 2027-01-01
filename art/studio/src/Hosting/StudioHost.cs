using System.Diagnostics;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Gravitas.ArtStudio.Hosting;

/// <summary>
/// Starts the program: a web server on this computer only (127.0.0.1), whose one page the designer's browser shows.
/// One copy runs at a time; starting it again opens the page of the one that runs.
/// </summary>
public static class StudioHost
{
    /// <summary>How many ports after the first are tried when another program has taken it.</summary>
    private const int PortsTried = 20;

    /// <summary>Builds the server, not yet started. Port 0 lets the computer choose a free one (the tests do).</summary>
    public static WebApplication Build(Options options, Workshop workshop, OwnFolder own, RunningCopyHolder holder)
    {
        WebApplicationBuilder builder = WebApplication.CreateSlimBuilder();
        builder.WebHost.ConfigureKestrel(kestrel => kestrel.Listen(IPAddress.Loopback, options.Port));
        builder.Logging.ClearProviders();
        WebApplication app = builder.Build();
        var web = new Web(workshop, own, holder, app.Services.GetRequiredService<IHostApplicationLifetime>());
        app.Run(web.Handle);
        return app;
    }

    /// <summary>The address the started server listens on.</summary>
    public static string AddressOf(WebApplication app) =>
        app.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()?.Addresses.FirstOrDefault()
        ?? throw new InvalidOperationException("The server has not started.");

    /// <summary>The whole run, from the command line to the program's end. Returns the process's exit code.</summary>
    public static async Task<int> RunAsync(string[] args)
    {
        Options options = Options.Parse(args, out List<string> unknown);
        if (unknown.Count > 0) return Leave($"Not understood: {string.Join(" ", unknown)}\n{Options.Usage}", 2);

        string? repo = options.Repo ?? Options.FindRepo();
        if (repo == null || !Directory.Exists(repo))
            return Leave("The Gravitas repository was not found" + (repo == null ? "." : $" at {repo}.")
                + "\nStart the program with the file \"Start Gravitas Art Studio.cmd\" in the repository's folder: it tells the program where the repository is.", 1);

        var own = new OwnFolder(options.DataFolder);

        // One copy at a time.
        if (RunningCopy.Read(own.RunningFile) is { } other && await Answers(other) is { } theirBuild)
        {
            if (theirBuild == AppInfo.Build)
            {
                Console.WriteLine(options.Play ? $"The game: {options.PageOf(other.Address)}" : $"{AppInfo.Name} is already running. Its page: {other.Address}");
                if (options.OpenBrowser) OpenBrowser(options.PageOf(other.Address));
                return 0;
            }
            Console.WriteLine($"Another build of {AppInfo.Name} is running ({theirBuild}). It is asked to end, and this one ({AppInfo.Build}) takes its place.");
            if (!await End(other)) return Leave($"It did not end. Close its window, then start {AppInfo.Name} again.", 1);
        }

        int port = FreePort(options.Port);
        if (port < 0) return Leave($"The ports {options.Port} to {options.Port + PortsTried - 1} are all taken by other programs. Start the program with --port <number> to choose another.", 1);

        await using var workshop = new Workshop(repo, own, options.Tuning);
        // Started to play, the program only shows the game. Started for the Studio, all of it is opened before the page is.
        if (!options.Play) workshop.OpenAll();
        var holder = new RunningCopyHolder();
        await using WebApplication app = Build(options with { Port = port }, workshop, own, holder);
        await app.StartAsync();
        string address = AddressOf(app);
        var me = new RunningCopy(new Uri(address).Port, Environment.ProcessId, Convert.ToHexString(RandomNumberGenerator.GetBytes(16)), AppInfo.Build);
        holder.Copy = me;
        me.Write(own.RunningFile);

        own.Log($"{AppInfo.Name} {AppInfo.Build} started at {address}{(options.Play ? " to play" : "")}. Repository: {workshop.Repo}. Its own folder: {own.Folder}.");
        if (options.Play)
        {
            Name("Gravitas");
            Console.WriteLine("Gravitas is running.");
            Console.WriteLine($"The game: {options.PageOf(address)}");
            Console.WriteLine("Leave this window open while you play. To end, close it. Your runs are saved in the browser.");
        }
        else
        {
            Console.WriteLine($"{AppInfo.Name} {AppInfo.Version} is running.");
            Console.WriteLine($"Its page: {address}");
            Console.WriteLine($"The finished pictures go into: {workshop.Studio.Layout.Final}");
            Console.WriteLine("Leave this window open while you use the program. To end the program, close this window.");
        }
        if (options.OpenBrowser) OpenBrowser(options.PageOf(address));
        _ = Task.Run(() => RemoveOlderCopies(own));

        await app.WaitForShutdownAsync();
        me.Remove(own.RunningFile);
        own.Log($"{AppInfo.Name} ended.");
        return 0;
    }

    /// <summary>What the window is called. Without a window there is nothing to name.</summary>
    private static void Name(string title)
    {
        try { if (!Console.IsOutputRedirected) Console.Title = title; }
        catch (Exception e) when (e is IOException or PlatformNotSupportedException) { }
    }

    /// <summary>
    /// Says why the program does not start. Started by a double click it has a window of its own, which would close at
    /// once: so it waits for a key before it ends.
    /// </summary>
    private static int Leave(string why, int code)
    {
        Console.WriteLine(why);
        if (!Console.IsInputRedirected && !Console.IsOutputRedirected)
        {
            Console.WriteLine();
            Console.WriteLine("Press Enter to close this window.");
            Console.ReadLine();
        }
        return code;
    }

    /// <summary>The build of the program that answers at a running copy's address, or null when none does.</summary>
    private static async Task<string?> Answers(RunningCopy copy)
    {
        try
        {
            using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(2) };
            JsonNode? ping = J.Parse(await http.GetStringAsync(copy.Address + "/api/ping"));
            return ping.Str("app") == AppInfo.FileName ? ping.Str("build") ?? "" : null;
        }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException) { return null; }
    }

    private static async Task<bool> End(RunningCopy copy)
    {
        try
        {
            using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(3) };
            using var request = new HttpRequestMessage(HttpMethod.Post, copy.Address + "/api/quit");
            request.Headers.Add("X-Studio-Key", copy.Key);
            await http.SendAsync(request);
        }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException) { }

        for (int i = 0; i < 40; i++)
        {
            if (await Answers(copy) == null) return true;
            await Task.Delay(250);
        }
        return false;
    }

    /// <summary>The first port from <paramref name="first"/> on that no program listens on, or -1.</summary>
    public static int FreePort(int first)
    {
        if (first == 0) return 0;
        for (int port = first; port < first + PortsTried && port <= 65535; port++)
        {
            try
            {
                using var probe = new TcpListener(IPAddress.Loopback, port);
                probe.Start();
                probe.Stop();
                return port;
            }
            catch (SocketException) { }
        }
        return -1;
    }

    private static void OpenBrowser(string address)
    {
        try
        {
            if (OperatingSystem.IsWindows()) Process.Start(new ProcessStartInfo(address) { UseShellExecute = true });
            else if (OperatingSystem.IsMacOS()) Process.Start("open", address);
            else Process.Start(new ProcessStartInfo("xdg-open", address) { RedirectStandardError = true, RedirectStandardOutput = true });
        }
        catch (Exception e) when (e is System.ComponentModel.Win32Exception or InvalidOperationException or PlatformNotSupportedException)
        {
            Console.WriteLine($"The browser could not be opened. Open this address yourself: {address}");
        }
    }

    /// <summary>
    /// The start file copies each build into its own folder under program\. The folders of builds no longer used are
    /// removed here, a little after the start; one still in use stays until next time.
    /// </summary>
    private static void RemoveOlderCopies(OwnFolder own)
    {
        try
        {
            string mine = Path.GetFullPath(AppContext.BaseDirectory).TrimEnd(Path.DirectorySeparatorChar);
            string program = Path.GetFullPath(own.ProgramFolder);
            if (!Directory.Exists(program) || !mine.StartsWith(program + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase)) return;
            foreach (string folder in Directory.GetDirectories(program))
            {
                if (string.Equals(Path.GetFullPath(folder), mine, StringComparison.OrdinalIgnoreCase)) continue;
                try
                {
                    Directory.Delete(folder, recursive: true);
                    own.Log($"Removed the older copy of the program in {folder}.");
                }
                catch (IOException) { }
                catch (UnauthorizedAccessException) { }
            }
        }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }
}
