using System.Net;
using System.Net.Http.Headers;
using alealamia.Application.DTOs.Common;
using alealamia.Application.DTOs.FinanceLedger;
using alealamia.Application.DTOs.FreelancerBlock;
using alealamia.Application.DTOs.Files;
using alealamia.Application.DTOs.TaskAssignments;
using alealamia.Application.DTOs.TaskOffers;
using alealamia.Application.DTOs.TaskReview;
using alealamia.Application.DTOs.TaskRevision;
using alealamia.Application.DTOs.TaskSubmission;
using alealamia.Application.DTOs.Tasks;
using alealamia.Domain.Enums;
using alealamia.Integration.Tests.Support;
using TaskStatus = alealamia.Domain.Enums.TaskStatus;

namespace alealamia.Integration.Tests.Api;

/// <summary>
/// Delivery from end to end: a freelancer submits, the admin approves (the freelancer is paid), asks for a revision
/// or rejects for good. Late delivery costs 20% (BR-07), a final rejection blocks the freelancer (BR-12).
/// </summary>
[Collection(ApiCollection.Name)]
public class DeliveryEndToEndTests
{
    private const int Approved = 0;
    private const int RevisionRequested = 1;
    private const int Rejected = 2;

    private static readonly byte[] Pdf = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\n"u8.ToArray();

    private readonly ApiFixture _api;

    public DeliveryEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task Approval_MovesTheTaskToCompleted_AndPaysTheReward()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        var file = await UploadAsync(freelancer.Http);

        var submission = await SubmitAsync(freelancer, task.Id, "All done", file.Id);
        Assert.Equal(SubmissionStatus.Submitted, submission.Status);
        Assert.Equal(TaskStatus.Submitted, (await TaskAsync(task.Id)).Status);

        var review = await ReviewAsync(submission.Id, Approved);
        Assert.Equal(ReviewDecision.Approved, review.Decision);

        Assert.Equal(TaskStatus.Completed, (await TaskAsync(task.Id)).Status);
        Assert.Equal(SubmissionStatus.Approved, (await freelancer.Http.GetAsAsync<TaskSubmissionDetailsDto>($"api/submissions/{submission.Id}")).Status);

        var summary = await freelancer.Http.GetAsAsync<FreelancerFinanceSummaryDto>("api/finance/summary");
        Assert.Equal(1000m, summary.TotalEarnings);
        Assert.Equal(0m, summary.TotalDeductions);
        Assert.Equal(1000m, summary.NetBalance);

        var ledger = await _api.Admin.GetAsAsync<List<FreelancerLedgerEntryDto>>($"api/admin/finance/tasks/{task.Id}/ledger");
        Assert.Equal(LedgerEntryType.Earning, Assert.Single(ledger).EntryType);

        // the admin can read what was delivered, as an attachment
        var download = await _api.Admin.GetAsync($"api/admin/submissions/{submission.Id}/files/{file.Id}/download");
        await download.ExpectAsync(HttpStatusCode.OK);
        Assert.Equal(Pdf, await download.Content.ReadAsByteArrayAsync());
        Assert.Equal("attachment", download.Content.Headers.ContentDisposition?.DispositionType);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ALateDelivery_InTheGraceDay_CostsTwentyPercent()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        await _api.SetPublishedDeadlineAsync(task.Id, DateTime.UtcNow.AddHours(-12)); // late, but inside the grace day

        var submission = await SubmitAsync(freelancer, task.Id, "A little late");
        await ReviewAsync(submission.Id, Approved);

        var summary = await freelancer.Http.GetAsAsync<FreelancerFinanceSummaryDto>("api/finance/summary");
        Assert.Equal(1000m, summary.TotalEarnings);
        Assert.Equal(200m, summary.TotalDeductions);
        Assert.Equal(800m, summary.NetBalance);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ADelivery_AfterTheFinalDeadline_IsRefused()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        await _api.SetPublishedDeadlineAsync(task.Id, DateTime.UtcNow.AddDays(-3));

        await (await freelancer.Http.PostJsonAsync("api/submissions", new { taskId = task.Id, submissionNotes = "Too late" }))
            .ExpectAsync(HttpStatusCode.Conflict);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ARevisionRequest_SendsTheTaskBack_AndTheCorrectedDeliveryIsPaidOnce()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        var first = await SubmitAsync(freelancer, task.Id, "First try");

        await ReviewAsync(first.Id, RevisionRequested, "Please fix the logo", DateTime.UtcNow.AddDays(2));

        Assert.Equal(TaskStatus.RevisionRequested, (await TaskAsync(task.Id)).Status);
        var revisions = await freelancer.Http.GetAsAsync<List<TaskRevisionDto>>($"api/tasks/{task.Id}/revisions");
        var revision = Assert.Single(revisions);
        Assert.Equal(RevisionStatus.Pending, revision.Status);
        Assert.Equal("Please fix the logo", revision.RevisionNotes);

        var reviews = await freelancer.Http.GetAsAsync<List<TaskReviewDto>>($"api/submissions/{first.Id}/reviews");
        Assert.Equal("Please fix the logo", Assert.Single(reviews).Feedback);

        var second = await SubmitAsync(freelancer, task.Id, "Fixed");
        Assert.Equal(TaskStatus.Submitted, (await TaskAsync(task.Id)).Status);
        Assert.Equal(RevisionStatus.Completed,
            Assert.Single(await freelancer.Http.GetAsAsync<List<TaskRevisionDto>>($"api/tasks/{task.Id}/revisions")).Status);

        await ReviewAsync(second.Id, Approved);

        Assert.Equal(TaskStatus.Completed, (await TaskAsync(task.Id)).Status);
        var summary = await freelancer.Http.GetAsAsync<FreelancerFinanceSummaryDto>("api/finance/summary");
        Assert.Equal(1000m, summary.TotalEarnings);
        Assert.Equal(0m, summary.TotalDeductions);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task TheAdminSubmissionList_ShowsDeliveries_WithoutATaskId()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        var submission = await SubmitAsync(freelancer, task.Id, "Work");

        var all = await _api.Admin.GetAsAsync<List<TaskSubmissionDto>>("api/admin/submissions");
        Assert.Contains(all, s => s.Id == submission.Id && s.TaskId == task.Id && s.Status == SubmissionStatus.Submitted);

        var forTask = await _api.Admin.GetAsAsync<List<TaskSubmissionDto>>($"api/admin/submissions?taskId={task.Id}");
        Assert.Equal(submission.Id, Assert.Single(forTask).Id);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ARevisionRequest_NeedsFeedbackAndAFutureDeadline()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        var submission = await SubmitAsync(freelancer, task.Id, "Work");

        await (await _api.Admin.PostJsonAsync($"api/admin/submissions/{submission.Id}/review",
            new { decision = RevisionRequested, newDeadline = DateTime.UtcNow.AddDays(2) })).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PostJsonAsync($"api/admin/submissions/{submission.Id}/review",
            new { decision = RevisionRequested, feedback = "Fix it" })).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PostJsonAsync($"api/admin/submissions/{submission.Id}/review",
            new { decision = RevisionRequested, feedback = "Fix it", newDeadline = DateTime.UtcNow.AddDays(-1) })).ExpectAsync(HttpStatusCode.BadRequest);

        Assert.Equal(TaskStatus.Submitted, (await TaskAsync(task.Id)).Status);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AFinalRejection_ReturnsTheTaskToThePool_AndBlocksTheFreelancer()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        var submission = await SubmitAsync(freelancer, task.Id, "Not what was asked");

        await ReviewAsync(submission.Id, Rejected, "Does not meet the brief", DateTime.UtcNow.AddDays(5));

        var details = await TaskAsync(task.Id);
        Assert.Equal(TaskStatus.Published, details.Status);
        Assert.Null(details.AssignedFreelancerId);

        var block = Assert.Single(await _api.Admin.GetAsAsync<List<FreelancerBlockDto>>(
            $"api/admin/freelancer-blocks/freelancers/{freelancer.ProfileId}/active"));
        Assert.Equal(task.Id, block.TaskId);
        Assert.InRange((block.EndsAt - block.StartedAt).TotalDays, 6.99, 7.01);

        var eligible = await _api.Admin.GetAsAsync<List<EligibleFreelancerDto>>($"api/admin/tasks/{task.Id}/eligible-freelancers");
        Assert.DoesNotContain(eligible, f => f.FreelancerProfileId == freelancer.ProfileId);

        var summary = await freelancer.Http.GetAsAsync<FreelancerFinanceSummaryDto>("api/finance/summary");
        Assert.Equal(0m, summary.TotalEarnings);

        Assert.Equal(SubmissionStatus.Rejected,
            (await freelancer.Http.GetAsAsync<TaskSubmissionDetailsDto>($"api/submissions/{submission.Id}")).Status);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ASubmission_CanOnlyBeReviewedOnce()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        var submission = await SubmitAsync(freelancer, task.Id, "Work");

        await ReviewAsync(submission.Id, Approved);

        await (await _api.Admin.PostJsonAsync($"api/admin/submissions/{submission.Id}/review", new { decision = Approved }))
            .ExpectAsync(HttpStatusCode.Conflict);

        var summary = await freelancer.Http.GetAsAsync<FreelancerFinanceSummaryDto>("api/finance/summary");
        Assert.Equal(1000m, summary.TotalEarnings);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ASubmission_IsValidated()
    {
        var (world, freelancer, task) = await AssignedTaskAsync();
        var stranger = await _api.CreateFreelancerAsync(await _api.CreateWorldAsync());
        var strangerFile = await UploadAsync(stranger.Http);

        // nothing delivered
        await (await freelancer.Http.PostJsonAsync("api/submissions", new { taskId = task.Id }))
            .ExpectAsync(HttpStatusCode.BadRequest);

        // someone else's file
        await (await freelancer.Http.PostJsonAsync("api/submissions", new { taskId = task.Id, submissionNotes = "x", fileIds = new[] { strangerFile.Id } }))
            .ExpectAsync(HttpStatusCode.Conflict);

        // a task that is not theirs
        await (await stranger.Http.PostJsonAsync("api/submissions", new { taskId = task.Id, submissionNotes = "Not mine" }))
            .ExpectAsync(HttpStatusCode.Forbidden);

        // a task that does not exist
        await (await freelancer.Http.PostJsonAsync("api/submissions", new { taskId = 99999999, submissionNotes = "Nothing" }))
            .ExpectAsync(HttpStatusCode.NotFound);

        // a second delivery while the first waits for review
        await SubmitAsync(freelancer, task.Id, "First");
        await (await freelancer.Http.PostJsonAsync("api/submissions", new { taskId = task.Id, submissionNotes = "Second" }))
            .ExpectAsync(HttpStatusCode.Conflict);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task Access_IsLimitedToTheOwnerAndTheAdmin()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        var stranger = await _api.CreateFreelancerAsync(await _api.CreateWorldAsync());
        var file = await UploadAsync(freelancer.Http);
        var submission = await SubmitAsync(freelancer, task.Id, "Work", file.Id);

        await (await stranger.Http.GetAsync($"api/submissions/{submission.Id}")).ExpectAsync(HttpStatusCode.NotFound);
        await (await stranger.Http.GetAsync($"api/submissions/{submission.Id}/reviews")).ExpectAsync(HttpStatusCode.NotFound);
        await (await stranger.Http.GetAsync($"api/submissions/{submission.Id}/files/{file.Id}/download")).ExpectAsync(HttpStatusCode.NotFound);
        await (await stranger.Http.GetAsync($"api/tasks/{task.Id}/revisions")).ExpectAsync(HttpStatusCode.NotFound);

        await (await freelancer.Http.GetAsync($"api/submissions/{submission.Id}/files/{file.Id}/download")).ExpectAsync(HttpStatusCode.OK);
        Assert.Single(await freelancer.Http.GetAsAsync<List<TaskSubmissionDto>>("api/submissions/mine"));
        Assert.Empty(await stranger.Http.GetAsAsync<List<TaskSubmissionDto>>("api/submissions/mine"));

        // a freelancer sees only their own money
        var strangerSummary = await stranger.Http.GetAsAsync<FreelancerFinanceSummaryDto>("api/finance/summary");
        Assert.Equal(0m, strangerSummary.TotalEarnings);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task Roles_AreEnforced()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        var submission = await SubmitAsync(freelancer, task.Id, "Work");
        using var anonymous = _api.CreateAnonymousClient();
        var (client, _, _) = await _api.RegisterAsync(alealamia.Domain.Constants.AppRoles.Client);

        await (await freelancer.Http.PostJsonAsync($"api/admin/submissions/{submission.Id}/review", new { decision = Approved }))
            .ExpectAsync(HttpStatusCode.Forbidden);
        await (await freelancer.Http.GetAsync($"api/admin/finance/freelancers/{freelancer.ProfileId}/summary")).ExpectAsync(HttpStatusCode.Forbidden);
        await (await _api.Admin.PostJsonAsync("api/submissions", new { taskId = task.Id, submissionNotes = "x" })).ExpectAsync(HttpStatusCode.Forbidden);
        await (await client.GetAsync("api/finance/summary")).ExpectAsync(HttpStatusCode.Forbidden);
        await (await client.GetAsync("api/submissions/mine")).ExpectAsync(HttpStatusCode.Forbidden);
        await (await anonymous.GetAsync("api/finance/summary")).ExpectAsync(HttpStatusCode.Unauthorized);
        await (await anonymous.PostJsonAsync("api/submissions", new { taskId = task.Id })).ExpectAsync(HttpStatusCode.Unauthorized);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task TheAdmin_SeesTheLedgerOfAFreelancer()
    {
        var (_, freelancer, task) = await AssignedTaskAsync();
        var submission = await SubmitAsync(freelancer, task.Id, "Work");
        await ReviewAsync(submission.Id, Approved);

        var summary = await _api.Admin.GetAsAsync<FreelancerFinanceSummaryDto>($"api/admin/finance/freelancers/{freelancer.ProfileId}/summary");
        Assert.Equal(1000m, summary.NetBalance);

        var ledger = await _api.Admin.GetAsAsync<List<FreelancerLedgerEntryDto>>($"api/admin/finance/freelancers/{freelancer.ProfileId}/ledger");
        Assert.Contains(ledger, e => e.TaskId == task.Id && e.EntryType == LedgerEntryType.Earning && e.Amount == 1000m);
    }

    // ---------- Helpers ----------

    private async Task<TaskSubmissionDetailsDto> SubmitAsync(FreelancerAccount freelancer, int taskId, string notes, int? fileId = null)
    {
        var response = await freelancer.Http.PostJsonAsync("api/submissions", new
        {
            taskId,
            submissionNotes = notes,
            fileIds = fileId is null ? Array.Empty<int>() : new[] { fileId.Value }
        });
        await response.ExpectAsync(HttpStatusCode.Created);
        return await response.ReadAsync<TaskSubmissionDetailsDto>();
    }

    private async Task<TaskReviewDto> ReviewAsync(int submissionId, int decision, string? feedback = null, DateTime? newDeadline = null)
    {
        var response = await _api.Admin.PostJsonAsync($"api/admin/submissions/{submissionId}/review", new { decision, feedback, newDeadline });
        await response.ExpectAsync(HttpStatusCode.OK);
        return await response.ReadAsync<TaskReviewDto>();
    }

    private Task<TaskDetailsDto> TaskAsync(int taskId) => _api.Admin.GetAsAsync<TaskDetailsDto>($"api/admin/tasks/{taskId}");

    private static async Task<FileDto> UploadAsync(HttpClient client)
    {
        var part = new ByteArrayContent(Pdf);
        part.Headers.ContentType = new MediaTypeHeaderValue("application/pdf");
        var form = new MultipartFormDataContent { { part, "File", "delivery.pdf" } };

        var response = await client.PostAsync("api/files", form);
        await response.ExpectAsync(HttpStatusCode.OK);
        return await response.ReadAsync<FileDto>();
    }

    private async Task<(World World, FreelancerAccount Freelancer, TaskDto Task)> AssignedTaskAsync()
    {
        var world = await _api.CreateWorldAsync();
        var freelancer = await _api.CreateFreelancerAsync(world);

        var created = await _api.Admin.PostJsonAsync("api/admin/tasks", new
        {
            projectId = _api.ProjectId,
            trackId = world.TrackId,
            title = "E2E delivery task",
            description = "Created by the delivery end-to-end tests.",
            rewardAmount = 1000m,
            publishedDeadline = DateTime.UtcNow.AddDays(7),
            requiredSkillIds = new[] { world.SkillId }
        });
        await created.ExpectAsync(HttpStatusCode.Created);
        var task = await created.ReadAsync<TaskDto>();

        await (await _api.Admin.PatchJsonAsync($"api/admin/tasks/{task.Id}/status", new { newStatus = (int)TaskStatus.Published }))
            .ExpectAsync(HttpStatusCode.OK);

        var offers = await freelancer.Http.GetAsAsync<PagedResultDto<TaskOfferDetailsDto>>("api/task-offers/my-offers");
        var offer = Assert.Single(offers.Items, o => o.TaskId == task.Id);
        await (await freelancer.Http.PostJsonAsync($"api/task-offers/{offer.Id}/respond", new { accept = true }))
            .ExpectAsync(HttpStatusCode.OK);

        return (world, freelancer, task);
    }
}
