namespace API.Data.Entities;

public class Status
{
    public Guid Id { get; set; }
    public string Title { get; set; } = null!;
    public string UserId { get; set; } = null!;
    public User User { get; set; } = null!;
    public List<ToDo> ToDos { get; set; } = [];
}
