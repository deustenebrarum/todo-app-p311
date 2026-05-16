namespace API.Data.Entities
{
    public class Status
    {
        public Guid Id { get; set; }
        public string? Title { get; set; }
        public List<ToDo> ToDos => [];
    }
}