namespace API.Data.Entities;

public class ToDo
{
    public Guid Id { get; set; }
    public string Title { get; set; } = null!;
    public string Description { get; set; } = "";
    public string UserId { get; set; } = null!;
    public User User { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public DateTimeOffset? DueDate { get; set; }
    public int Priority { get; set; }
    public Guid StatusId { get; set; }
    public Status Status { get; set; } = null!;
    public List<Tag> Tags { get; set; } = [];
}
