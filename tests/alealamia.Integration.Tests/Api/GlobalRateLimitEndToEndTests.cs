using System.Net;
using alealamia.Integration.Tests.Support;

namespace alealamia.Integration.Tests.Api;

/// <summary>The overall per-IP request limit: a safety net on top of the stricter auth and upload limits.</summary>
[Collection(ApiCollection.Name)]
public class GlobalRateLimitEndToEndTests
{
    private readonly ApiFixture _api;

    public GlobalRateLimitEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task Requests_BeyondTheGlobalLimit_AreRejected_WithRetryAfter()
    {
        using var factory = _api.CreateFactory(("RateLimiting:Global:PermitLimit", "3"), ("RateLimiting:Global:WindowSeconds", "60"));
        using var client = factory.CreateClient();

        for (var request = 0; request < 3; request++)
            await (await client.GetAsync("health/live")).ExpectAsync(HttpStatusCode.OK);

        var limited = await client.GetAsync("health/live");
        await limited.ExpectAsync(HttpStatusCode.TooManyRequests);
        Assert.True(limited.Headers.Contains("Retry-After"));
    }
}
