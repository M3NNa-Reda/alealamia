using alealamia.Application.DTOs.TaskSubmission;
using alealamia.Application.Interfaces.Repositories;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Entities;

namespace alealamia.Application.Services
{
    public class TaskSubmissionService : ITaskSubmissionService
    {
        private readonly IUnitOfWork _unitOfWork;   
        public TaskSubmissionService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<TaskSubmissionDetailsDto> CreateSubmissionAsync(CreateTaskSubmissionDto submission, int freelancerProfileId)
        {
            TaskSubmission taskSubmission = new TaskSubmission()
            {
                 TaskId = submission.TaskId,
                 SubmissionNotes = submission.SubmissionNotes,
                 SubmittedAt = DateTime.UtcNow,
                 Status = SubmissionStatus.Submitted,
                FreelancerProfileId = freelancerProfileId
            };

            await _unitOfWork.TaskSubmissionRepository.AddAsync(taskSubmission);
            await _unitOfWork.CompleteAsync();

            TaskSubmissionDetailsDto taskSubmissionDetailsDto = new TaskSubmissionDetailsDto()
            {
                Id = taskSubmission.Id,
                TaskId = taskSubmission.TaskId,
                SubmittedAt = taskSubmission.SubmittedAt,
                Status = taskSubmission.Status,
                SubmissionNotes = taskSubmission.SubmissionNotes,
                FreelancerProfileId = taskSubmission.FreelancerProfileId
            };

            return taskSubmissionDetailsDto;
        }

        public async Task<IEnumerable<TaskSubmissionDto>> GetByFreelancerProfileIdAsync(int freelancerProfileId)
        {
            IEnumerable<TaskSubmission>  taskSubmissions = await _unitOfWork.
                TaskSubmissionRepository.GetByFreelancerProfileIdAsync(freelancerProfileId);

            var result = taskSubmissions.Select(t => new TaskSubmissionDto
            {
                Id = t.Id,
                TaskId = t.TaskId,
                Status = t.Status,
                SubmittedAt = t.SubmittedAt
            });
            return result;
        }

        public async Task<TaskSubmissionDetailsDto?> GetByIdAsync(int id)
        {
            TaskSubmission? taskSubmission = await _unitOfWork.
                TaskSubmissionRepository.GetByIdAsync(id);
            
            if (taskSubmission == null)
                return null;
            var result = new TaskSubmissionDetailsDto
            {
                Id = taskSubmission.Id,
                TaskId = taskSubmission.TaskId,
                Status = taskSubmission.Status,
                SubmittedAt = taskSubmission.SubmittedAt,
                FreelancerProfileId = taskSubmission.FreelancerProfileId,
                SubmissionNotes = taskSubmission.SubmissionNotes
            };
            return result;
        }

        public async Task<IEnumerable<TaskSubmissionDto>> GetByTaskIdAsync(int taskId)
        {
            IEnumerable<TaskSubmission> taskSubmissions = await _unitOfWork.
               TaskSubmissionRepository.GetByTaskIdAsync(taskId);

            var result = taskSubmissions.Select(t => new TaskSubmissionDto
            {
                Id = t.Id,
                TaskId = t.TaskId,
                Status = t.Status,
                SubmittedAt = t.SubmittedAt
            });
            return result;
        }

        public async Task<IEnumerable<TaskSubmissionDto>> GetAllAsync()
        {
            var all = await _unitOfWork.TaskSubmissionRepository.GetAllAsync();

            return all.Select(t => new TaskSubmissionDto
            {
                Id = t.Id,
                TaskId = t.TaskId,
                Status = t.Status,
                SubmittedAt = t.SubmittedAt
            });
        }

        public async Task<TaskSubmissionDetailsDto> UpdateSubmissionAsync(int id, int freelancerProfileId, UpdateTaskSubmissionDto dto)
        {
            var taskSubmission = await _unitOfWork.TaskSubmissionRepository.GetByIdAsync(id);
            if (taskSubmission == null)
                throw new KeyNotFoundException("Task submission not found.");

            if (taskSubmission.FreelancerProfileId != freelancerProfileId)
                throw new UnauthorizedAccessException("You are not allowed to edit this submission.");

            if (taskSubmission.Status != SubmissionStatus.Submitted)
                throw new InvalidOperationException("A delivery that has been reviewed can no longer be edited.");

            taskSubmission.SubmissionNotes = dto.SubmissionNotes;

            _unitOfWork.TaskSubmissionRepository.Update(taskSubmission);
            await _unitOfWork.CompleteAsync();

            return new TaskSubmissionDetailsDto
            {
                Id = taskSubmission.Id,
                TaskId = taskSubmission.TaskId,
                Status = taskSubmission.Status,
                SubmittedAt = taskSubmission.SubmittedAt,
                FreelancerProfileId = taskSubmission.FreelancerProfileId,
                SubmissionNotes = taskSubmission.SubmissionNotes
            };
        }
    }
}
