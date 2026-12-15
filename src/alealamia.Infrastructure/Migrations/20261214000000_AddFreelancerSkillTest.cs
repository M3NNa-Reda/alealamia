using alealamia.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace alealamia.Infrastructure.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(ApplicationDbContext))]
    [Migration("20261214000000_AddFreelancerSkillTest")]
    public partial class AddFreelancerSkillTest : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(name: "SkillTestScore", table: "FreelancerProfiles", type: "int", nullable: true);
            migrationBuilder.AddColumn<DateTime>(name: "SkillTestAt", table: "FreelancerProfiles", type: "datetime2", nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "SkillTestScore", table: "FreelancerProfiles");
            migrationBuilder.DropColumn(name: "SkillTestAt", table: "FreelancerProfiles");
        }
    }
}
