using Microsoft.EntityFrameworkCore;
using API.Data.Entities;
using API.Data;

namespace API.Services
{
    public class StatusService(AppDbContext db)
    {
        public async Task<List<Status>> GetAllAsync()
        {
            return await db.Statuses.ToListAsync();
        }

        public async Task<Status> GetAsync(Guid id)
        {
            return await db.Statuses.FirstAsync(s => s.Id == id);
        }

        public async Task<Status> CreateAsync(Status status)
        {
            await db.Statuses.AddAsync(status);
            await db.SaveChangesAsync();
            return status;
        }

        public async Task UpdateAsync(Status status)
        {
            db.Statuses.Update(status);
            await db.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var status = await db.Statuses.FirstAsync(t => t.Id == id);
            db.Statuses.Remove(status);
            await db.SaveChangesAsync();
        }
    }
}