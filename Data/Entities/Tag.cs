namespace API.Data.Entities
{
    public class Tag
    {
        public Guid Id { get; set; }
        public string? Name { get; set; }
        public List<ToDo> ToDos => [];
    }
}