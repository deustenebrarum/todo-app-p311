namespace API.Data.Entities
{
    public class ToDo
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = null!;
        public string Description { get; set; } = "";
        public List<Tag> Tags => [];
        public Status Status { get; set; } = null!;
        public Guid StatusId { get; set; }
    }     
}
