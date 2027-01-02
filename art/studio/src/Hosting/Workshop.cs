namespace Gravitas.ArtStudio.Hosting;

/// <summary>
/// The Studio itself: its pictures, its sounds, and its voices. To show the game, the server needs none of it. So when the program was started to
/// play, each part is opened only when something asks for it: the page of the Studio, or a mark set on a sound while playing. Until then nothing
/// of the repository is read, looked through, or written, and ComfyUI is not looked for.
/// </summary>
public sealed class Workshop : IAsyncDisposable
{
    private readonly Lazy<(Studio Pictures, Voices Voices)> rooms;
    private readonly Lazy<Sounds> sounds;

    public Workshop(string repo, OwnFolder own, Tuning tuning)
    {
        Repo = new Layout(repo).Repo;
        sounds = new(() => new Sounds(repo, own));
        rooms = new(() =>
        {
            var studio = new Studio(repo, own, tuning, AppInfo.Build);
            var voices = new Voices(repo, own, tuning);
            // One after the other: the voices first, then the pictures. Each has a model of its own to load.
            studio.HeldBack = () => voices.Busy;
            studio.Start();
            voices.Start();
            return (studio, voices);
        });
    }

    /// <summary>With parts that are open already (the tests make their own).</summary>
    public Workshop(string repo, Studio studio, Sounds sounds, Voices voices)
    {
        Repo = new Layout(repo).Repo;
        this.sounds = new(sounds);
        rooms = new((studio, voices));
    }

    public string Repo { get; }
    public Studio Studio => rooms.Value.Pictures;
    public Voices Voices => rooms.Value.Voices;
    public Sounds Sounds => sounds.Value;
    public bool Open => rooms.IsValueCreated;

    /// <summary>Opens everything at once: the program was started for the Studio.</summary>
    public void OpenAll() => _ = (Sounds, Studio);

    public async ValueTask DisposeAsync()
    {
        if (!rooms.IsValueCreated) return;
        await rooms.Value.Voices.DisposeAsync();
        await rooms.Value.Pictures.DisposeAsync();
    }
}
