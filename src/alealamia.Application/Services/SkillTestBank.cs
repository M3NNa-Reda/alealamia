namespace alealamia.Application.Services
{
    /// <summary>
    /// The basic skills check every freelancer takes. Answers stay on the server and are never sent to the browser.
    /// </summary>
    public static class SkillTestBank
    {
        public const int PassMark = 60;

        public sealed record Item(int Id, string Text, string[] Options, int Correct);

        public static readonly IReadOnlyList<Item> Items = new List<Item>
        {
            new(1, "Which of these repeats a piece of code several times?", new[] { "A loop", "A comment", "A variable name", "A file extension" }, 0),
            new(2, "Which HTTP status code means that the page or item was not found?", new[] { "200", "301", "404", "500" }, 2),
            new(3, "What is CSS used for?", new[] { "Storing customer data", "Styling how a web page looks", "Running the server", "Sending emails" }, 1),
            new(4, "Which one stores several values in order?", new[] { "A boolean", "An array (list)", "A comment", "A single number" }, 1),
            new(5, "Which SQL command reads rows from a table?", new[] { "DROP", "ALTER", "DELETE", "SELECT" }, 3),
            new(6, "What does a Git commit do?", new[] { "Saves a snapshot of your staged changes in the repository history", "Deletes the project", "Uploads the site to the internet", "Installs packages" }, 0),
            new(7, "What is an API?", new[] { "A graphics card", "A way for two programs to talk to each other", "A kind of database password", "A design colour palette" }, 1),
            new(8, "You will need two more days than the deadline allows. What is the best thing to do?", new[] { "Say nothing and deliver late", "Deliver unfinished work without telling anyone", "Tell the team early, explain why and propose a new date", "Stop answering messages" }, 2),
            new(9, "What should you do before you deliver your work?", new[] { "Test it and check it against the brief", "Deliver it immediately", "Ask the client to find the mistakes", "Delete the notes" }, 0),
            new(10, "Where should real passwords and secret keys be kept?", new[] { "Inside the code in the repository", "In a message to a friend", "In settings outside the source code", "In the page footer" }, 2),
        };
    }
}
