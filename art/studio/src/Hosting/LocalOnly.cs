using Microsoft.AspNetCore.Http;

namespace Gravitas.ArtStudio.Hosting;

/// <summary>
/// Lets only this computer's own browser pages talk to the program. The server listens on 127.0.0.1 alone, so no
/// other computer reaches it. This also turns away a web page from elsewhere that tries to reach it through the
/// browser:
/// <list type="bullet">
/// <item>the address asked for must be 127.0.0.1 or localhost with this server's port (no other name pointed here);</item>
/// <item>a request that names its origin must come from the program's own page;</item>
/// <item>a request the browser marks as coming from another site is refused, except opening the page by a link.</item>
/// </list>
/// </summary>
public static class LocalOnly
{
    public const string Refusal = "Gravitas Art Studio answers only its own page on this computer.";

    public static bool Allowed(HttpRequest request, int localPort) =>
        Allowed(request.Host.Host, request.Host.Port, request.Headers.Origin.ToString(), request.Headers["Sec-Fetch-Site"].ToString(),
            request.Headers["Sec-Fetch-Mode"].ToString(), request.Method, localPort);

    public static bool Allowed(string host, int? hostPort, string origin, string fetchSite, string fetchMode, string method, int localPort)
    {
        if (!OwnName(host) || (hostPort ?? 80) != localPort) return false;

        if (origin.Length > 0)
        {
            if (!Uri.TryCreate(origin, UriKind.Absolute, out Uri? from)) return false;
            if (from.Scheme != Uri.UriSchemeHttp || !OwnName(from.Host) || from.Port != localPort) return false;
        }

        if (fetchSite.Equals("cross-site", StringComparison.OrdinalIgnoreCase))
        {
            bool openingThePage = fetchMode.Equals("navigate", StringComparison.OrdinalIgnoreCase) && HttpMethods.IsGet(method);
            if (!openingThePage) return false;
        }
        return true;
    }

    private static bool OwnName(string host) =>
        host.Equals("127.0.0.1", StringComparison.Ordinal) || host.Equals("localhost", StringComparison.OrdinalIgnoreCase);
}
