using alealamia.API.Helpers.Extensions;
using alealamia.Application.DTOs.Delivery;
using alealamia.Application.DTOs.TaskReview;
using alealamia.Application.DTOs.TaskRevision;
using alealamia.Application.DTOs.TaskSubmission;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace alealamia.API.Controllers;

/// <summary>The freelancer's side of delivery: submit work, follow the review, see revision requests.</summary>
[ApiController]
[Route("api/submissions")]
[Authorize(Roles = AppRoles.Freelancer)]
public class SubmissionsController : ControllerBase
{
    private readonly ITaskDeliveryService _delivery;
    private readonly ITaskSubmissionService _submissions;
    private readonly ITaskReviewService _reviews;
    private readonly IFileService _files;
    private readonly IFreelancerProfileService _freelancerProfiles;

    public SubmissionsController(
        ITaskDeliveryService delivery,
        ITaskSubmissionService submissions,
        ITaskReviewService reviews,
        IFileService files,
        IFreelancerProfileService freelancerProfiles)
    {
        _delivery = delivery;
        _submissions = submissions;
        _reviews = reviews;
        _files = files;
        _freelancerProfiles = freelancerProfiles;
    }

    /// <summary>Delivers the work for an assigned task, or the corrected work after a revision request.</summary>
    [HttpPost]
    public async Task<ActionResult<TaskSubmissionDetailsDto>> Submit([FromBody] SubmitTaskDto dto)
    {
        var me = await _freelancerProfiles.GetApprovedFreelancerAsync(User);

        var created = await _delivery.SubmitAsync(me.Id, User.GetUserId(), dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpGet("mine")]
    public async Task<ActionResult<IEnumerable<TaskSubmissionDto>>> GetMine()
    {
        var me = await _freelancerProfiles.GetApprovedFreelancerAsync(User);
        return Ok(await _submissions.GetByFreelancerProfileIdAsync(me.Id));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TaskSubmissionDetailsDto>> GetById(int id)
    {
        var submission = await OwnedAsync(id);
        return submission is null ? NotFound() : Ok(submission);
    }

    [HttpGet("{id:int}/reviews")]
    public async Task<ActionResult<IEnumerable<TaskReviewDto>>> GetReviews(int id)
    {
        if (await OwnedAsync(id) is null)
            return NotFound();

        return Ok(await _reviews.GetBySubmissionIdAsync(id));
    }

    [HttpGet("{id:int}/files")]
    public async Task<ActionResult<IEnumerable<SubmissionFileInfoDto>>> GetFiles(int id)
    {
        if (await OwnedAsync(id) is null)
            return NotFound();

        return Ok(await _delivery.GetFilesAsync(id));
    }

    [HttpGet("{id:int}/files/{fileId:int}/download")]
    public async Task<IActionResult> Download(int id, int fileId)
    {
        if (await OwnedAsync(id) is null)
            return NotFound();

        return await SubmissionDownload.SendAsync(_delivery, _files, id, fileId, this);
    }

    private async Task<TaskSubmissionDetailsDto?> OwnedAsync(int submissionId)
    {
        var me = await _freelancerProfiles.GetApprovedFreelancerAsync(User);
        var submission = await _submissions.GetByIdAsync(submissionId);

        return submission is not null && submission.FreelancerProfileId == me.Id ? submission : null;
    }
}

/// <summary>The admin's side of delivery: read what was delivered and decide.</summary>
[ApiController]
[Route("api/admin/submissions")]
[Authorize(Roles = AppRoles.Admin)]
public class AdminSubmissionsController : ControllerBase
{
    private readonly ITaskDeliveryService _delivery;
    private readonly ITaskSubmissionService _submissions;
    private readonly ITaskReviewService _reviews;
    private readonly IFileService _files;

    public AdminSubmissionsController(
        ITaskDeliveryService delivery,
        ITaskSubmissionService submissions,
        ITaskReviewService reviews,
        IFileService files)
    {
        _delivery = delivery;
        _submissions = submissions;
        _reviews = reviews;
        _files = files;
    }

    /// <summary>
    /// The submissions of one task when taskId is given, otherwise every submission,
    /// newest first, so the admin's delivery list is never empty by accident.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TaskSubmissionDto>>> GetAll([FromQuery] int? taskId)
    {
        if (taskId is int id)
            return Ok((await _submissions.GetByTaskIdAsync(id)).OrderBy(s => s.SubmittedAt));

        return Ok((await _submissions.GetAllAsync()).OrderByDescending(s => s.SubmittedAt));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TaskSubmissionDetailsDto>> GetById(int id)
    {
        var submission = await _submissions.GetByIdAsync(id);
        return submission is null ? NotFound() : Ok(submission);
    }

    [HttpGet("{id:int}/reviews")]
    public async Task<ActionResult<IEnumerable<TaskReviewDto>>> GetReviews(int id)
        => Ok(await _reviews.GetBySubmissionIdAsync(id));

    [HttpGet("{id:int}/files")]
    public async Task<ActionResult<IEnumerable<SubmissionFileInfoDto>>> GetFiles(int id)
        => Ok(await _delivery.GetFilesAsync(id));

    [HttpGet("{id:int}/files/{fileId:int}/download")]
    public Task<IActionResult> Download(int id, int fileId)
        => SubmissionDownload.SendAsync(_delivery, _files, id, fileId, this);

    /// <summary>Approve (pays the freelancer), ask for a revision, or reject the delivery for good.</summary>
    [HttpPost("{id:int}/review")]
    public async Task<ActionResult<TaskReviewDto>> Review(int id, [FromBody] ReviewSubmissionRequest dto)
        => Ok(await _delivery.ReviewAsync(User.GetUserId(), id, dto));
}

#region Commented and merged in TaskRevesionsController
/*
/// <summary>Revision requests of a task: the admin sees all, a freelancer only those of their own task.</summary>
[ApiController]
[Route("api/tasks/{taskId:int}/revisions")]
[Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Freelancer}")]
public class TaskRevisionsController : ControllerBase
{
private readonly ITaskRevisionService _revisions;
private readonly ITaskService _tasks;
private readonly IFreelancerProfileService _freelancerProfiles;

public TaskRevisionsController(ITaskRevisionService revisions, ITaskService tasks, IFreelancerProfileService freelancerProfiles)
{
_revisions = revisions;
_tasks = tasks;
_freelancerProfiles = freelancerProfiles;
}

[HttpGet]
public async Task<ActionResult<IEnumerable<TaskRevisionDto>>> GetByTask(int taskId)
{
var task = await _tasks.GetDetailsAsync(taskId);
if (task is null)
    return NotFound();

if (User.IsInRole(AppRoles.Freelancer))
{
    var me = await _freelancerProfiles.GetApprovedFreelancerAsync(User);
    if (task.AssignedFreelancerId != me.Id)
        return NotFound();
}

return Ok((await _revisions.GetByTaskIdAsync(taskId)).OrderBy(r => r.CreatedAt));
}
}*/ 
#endregion

internal static class SubmissionDownload
{
    /// <summary>Sends a file that belongs to the submission, always as an attachment.</summary>
    public static async Task<IActionResult> SendAsync(
        ITaskDeliveryService delivery, IFileService files, int submissionId, int fileId, ControllerBase controller)
    {
        var attached = (await delivery.GetFilesAsync(submissionId)).Any(f => f.FileId == fileId);
        if (!attached)
            return controller.NotFound();

        var content = await files.OpenAsync(fileId);
        if (content is null)
            return controller.NotFound();

        return controller.File(content.Content, content.ContentType, content.FileName);
    }
}
