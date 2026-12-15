using alealamia.Application.DTOs.TaskSubmission;

namespace alealamia.Application.Interfaces.Services
{
    public interface ITaskSubmissionService
    {
        Task<TaskSubmissionDetailsDto> CreateSubmissionAsync(CreateTaskSubmissionDto submission, int freelancerProfileId);

        Task<TaskSubmissionDetailsDto?> GetByIdAsync(int id);

        Task<IEnumerable<TaskSubmissionDto>> GetByTaskIdAsync(int taskId);

        /// <summary>Every submission of every task, for the admin's delivery list.</summary>
        Task<IEnumerable<TaskSubmissionDto>> GetAllAsync();

        Task<IEnumerable<TaskSubmissionDto>> GetByFreelancerProfileIdAsync(int freelancerProfileId);

        Task<TaskSubmissionDetailsDto> UpdateSubmissionAsync(int id, int freelancerProfileId, UpdateTaskSubmissionDto dto);
    }
}