using Microsoft.EntityFrameworkCore;
using API.Data;
using API.Data.Entities;

namespace API.Services
{
    public class ToDoService(AppDbContext db)
    {
        public async Task<List<ToDo>> GetAllAsync()
        {
            return await db.ToDos.ToListAsync();
        }

        public async Task<ToDo> GetAsync(Guid id)
        {
            return await db.ToDos.FirstAsync(t => t.Id == id);
        }

        public async Task<ToDo> CreateAsync(ToDo todo)
        {
            await db.ToDos.AddAsync(todo);
            await db.SaveChangesAsync();
            return todo;
        }

        public async Task<ToDo> UpdateAsync(ToDo todo)
        {
            db.ToDos.Update(todo);
            await db.SaveChangesAsync();
            return todo;
        }

        public async Task DeleteAsync(Guid id)
        {
            var toDo = await db.ToDos.FirstAsync(t => t.Id == id);
            db.ToDos.Remove(toDo);
            await db.SaveChangesAsync();
        }
    }
}