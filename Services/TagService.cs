using Microsoft.EntityFrameworkCore;
using API.Data;
using API.Data.Entities;

namespace API.Services
{
    public class TagService(AppDbContext db)
    {
        public async Task<List<Tag>> GetAllAsync()
        {
            return await db.Tags.ToListAsync();
        }
        public async Task<Tag> GetAsync(Guid id)
        {
            return await db.Tags.FirstAsync(t => t.Id == id);
        }

        public async Task<Tag> CreateAsync(Tag tag)
        {
            await db.Tags.AddAsync(tag);
            await db.SaveChangesAsync();
            return tag;
        }

        public async Task UpdateAsync(Tag tag)
        {
            db.Tags.Update(tag);
            await db.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var tag = await db.Tags.FirstAsync(t => t.Id == id);
            db.Tags.Remove(tag);
            await db.SaveChangesAsync();
        }
    }
}