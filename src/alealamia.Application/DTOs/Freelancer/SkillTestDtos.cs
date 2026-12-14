using System.ComponentModel.DataAnnotations;

namespace alealamia.Application.DTOs.Freelancer
{
    public class SkillTestQuestionDto
    {
        public int Id { get; set; }
        public string Text { get; set; } = string.Empty;
        public List<string> Options { get; set; } = new();
    }

    public class SkillTestDto
    {
        public List<SkillTestQuestionDto> Questions { get; set; } = new();
        public int PassMark { get; set; }
        public int? LastScore { get; set; }
        public DateTime? LastTakenAt { get; set; }
        /// <summary>When the freelancer may try again; null when they can start now.</summary>
        public DateTime? NextAttemptAt { get; set; }
    }

    public class SubmitSkillTestDto
    {
        /// <summary>One chosen option index per question, in question order. -1 means unanswered.</summary>
        [Required, MaxLength(50)]
        public List<int> Answers { get; set; } = new();
    }

    public class SkillTestResultDto
    {
        public int Score { get; set; }
        public int Correct { get; set; }
        public int Total { get; set; }
        public bool Passed { get; set; }
    }
}
