using API.Data.Configuration;
using API.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace API.Data;

public class AppDbContext : DbContext
{
    public DbSet<ToDo> ToDos => Set<ToDo>();
    public DbSet<Tag> Tags => Set<Tag>();
    public DbSet<Status> Statuses => Set<Status>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfiguration(new ToDoConfiguration());
        modelBuilder.ApplyConfiguration(new TagConfiguration());
        modelBuilder.ApplyConfiguration(new StatusConfiguration());
    }

    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
}
