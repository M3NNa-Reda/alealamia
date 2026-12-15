using System.Net;
using alealamia.Application.DTOs.Freelancer;
using alealamia.Application.Services;
using alealamia.Integration.Tests.Support;

namespace alealamia.Integration.Tests.Api;

/// <summary>The basic skills check: answers stay on the server, scoring is server-side, and a failed attempt has a 24 hour cool-down.</summary>
[Collection(ApiCollection.Name)]
public class SkillTestEndToEndTests
{
    private readonly ApiFixture _api;

    public SkillTestEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task TheQuestions_NeverContainTheAnswers_AndScoringIsDoneByTheServer()
    {
        var world = await _api.CreateWorldAsync();
        var freelancer = await _api.CreateFreelancerAsync(world, approve: false, available: false);

        var raw = await (await freelancer.Http.GetAsync("api/FreelancerProfile/skill-test")).Content.ReadAsStringAsync();
        Assert.DoesNotContain("correct", raw, StringComparison.OrdinalIgnoreCase);

        var test = await freelancer.Http.GetAsAsync<SkillTestDto>("api/FreelancerProfile/skill-test");
        Assert.Equal(10, test.Questions.Count);
        Assert.Null(test.LastScore);

        // Every answer wrong (option index 3 is only right for one question, so use a deliberately wrong spread).
        var wrong = SkillTestBank.Items.Select(i => (i.Correct + 1) % i.Options.Length).ToList();
        var failed = await freelancer.Http.PostJsonAsync("api/FreelancerProfile/skill-test", new { answers = wrong });
        await failed.ExpectAsync(HttpStatusCode.OK);
        var failedResult = await failed.ReadAsync<SkillTestResultDto>();
        Assert.Equal(0, failedResult.Score);
        Assert.False(failedResult.Passed);

        // A failed attempt cannot be repeated straight away.
        await (await freelancer.Http.PostJsonAsync("api/FreelancerProfile/skill-test", new { answers = wrong }))
            .ExpectAsync(HttpStatusCode.BadRequest);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task APassingScore_IsSaved_AndPartialAnswersAreRejected()
    {
        var world = await _api.CreateWorldAsync();
        var freelancer = await _api.CreateFreelancerAsync(world, approve: false, available: false);

        await (await freelancer.Http.PostJsonAsync("api/FreelancerProfile/skill-test", new { answers = new[] { 0, 1 } }))
            .ExpectAsync(HttpStatusCode.BadRequest);

        var right = SkillTestBank.Items.Select(i => i.Correct).ToList();
        var passed = await (await freelancer.Http.PostJsonAsync("api/FreelancerProfile/skill-test", new { answers = right }))
            .ReadAsync<SkillTestResultDto>();
        Assert.Equal(100, passed.Score);
        Assert.True(passed.Passed);

        var after = await freelancer.Http.GetAsAsync<SkillTestDto>("api/FreelancerProfile/skill-test");
        Assert.Equal(100, after.LastScore);
    }
}
