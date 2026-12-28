using Gravitas.ArtStudio.Hosting;

try
{
    return await StudioHost.RunAsync(args);
}
catch (Exception e)
{
    // Whatever stops the program at its start is said in its window, which would otherwise close at once.
    Console.WriteLine("Gravitas Art Studio could not start: " + e.Message);
    Console.WriteLine(e);
    if (!Console.IsInputRedirected && !Console.IsOutputRedirected)
    {
        Console.WriteLine();
        Console.WriteLine("Press Enter to close this window.");
        Console.ReadLine();
    }
    return 1;
}
