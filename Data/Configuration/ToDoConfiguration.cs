using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using API.Data.Entities;

namespace API.Data.Configuration
{
    public class ToDoConfiguration : IEntityTypeConfiguration<ToDo>
    {
        public void Configure(EntityTypeBuilder<ToDo> builder)
        {
            builder.ToTable("ToDos");
            builder.HasKey(t => t.Id);
            builder.Property(t => t.Title)
                .IsRequired()
                .HasMaxLength(255);
            builder.HasMany(t => t.Tags)
                .WithMany(tg => tg.ToDos)
                .UsingEntity(j => j.ToTable("ToDos_Tags"));
        }
    }

}