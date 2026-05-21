using API.Data;
using API.Models;
using API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers;

[ApiController]
[Authorize]
[Route("todo")]
public class TodoController(AppDbContext db, CurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<List<TodoDto>> Get([FromQuery] Guid? statusId, [FromQuery] Guid? tagId)
    {
        var query = db.ToDos
            .AsNoTracking()
            .Include(t => t.Status)
            .Include(t => t.Tags)
            .Where(t => t.UserId == currentUser.Id);

        if (statusId.HasValue)
        {
            query = query.Where(t => t.StatusId == statusId.Value);
        }

        if (tagId.HasValue)
        {
            query = query.Where(t => t.Tags.Any(tag => tag.Id == tagId.Value));
        }

        var todos = await query.ToListAsync();
        return todos
            .OrderByDescending(t => t.CreatedAt)
            .Select(ToDto)
            .ToList();
    }

    [HttpGet]
    [Route("{id:guid}")]
    public async Task<ActionResult<TodoDto>> Get(Guid id)
    {
        var todo = await db.ToDos
            .AsNoTracking()
            .Include(t => t.Status)
            .Include(t => t.Tags)
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == currentUser.Id);
        return todo is null ? NotFound() : ToDto(todo);
    }

    [HttpPost]
    public async Task<ActionResult<TodoDto>> Create(TodoRequest request)
    {
        var validation = await ValidateRelations(request);
        if (validation.Result is not null)
        {
            return validation.Result;
        }

        var now = DateTimeOffset.UtcNow;
        var todo = new Data.Entities.ToDo
        {
            Title = request.Title.Trim(),
            Description = request.Description?.Trim() ?? "",
            DueDate = request.DueDate,
            Priority = request.Priority,
            StatusId = request.StatusId,
            UserId = currentUser.Id,
            CreatedAt = now,
            UpdatedAt = now,
            Tags = validation.Tags
        };

        db.ToDos.Add(todo);
        await db.SaveChangesAsync();
        await db.Entry(todo).Reference(t => t.Status).LoadAsync();
        return CreatedAtAction(nameof(Get), new { id = todo.Id }, ToDto(todo));
    }

    [HttpPut]
    [Route("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, TodoRequest request)
    {
        var todo = await db.ToDos
            .Include(t => t.Tags)
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == currentUser.Id);
        if (todo is null)
        {
            return NotFound();
        }

        var validation = await ValidateRelations(request);
        if (validation.Result is not null)
        {
            return validation.Result;
        }

        todo.Title = request.Title.Trim();
        todo.Description = request.Description?.Trim() ?? "";
        todo.DueDate = request.DueDate;
        todo.Priority = request.Priority;
        todo.StatusId = request.StatusId;
        todo.UpdatedAt = DateTimeOffset.UtcNow;
        todo.Tags = validation.Tags;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete]
    [Route("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var todo = await db.ToDos.FirstOrDefaultAsync(t => t.Id == id && t.UserId == currentUser.Id);
        if (todo is null)
        {
            return NotFound();
        }

        db.ToDos.Remove(todo);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<(ActionResult? Result, List<Data.Entities.Tag> Tags)> ValidateRelations(TodoRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
        {
            return (BadRequest("Title is required."), []);
        }

        var ownsStatus = await db.Statuses.AnyAsync(s => s.Id == request.StatusId && s.UserId == currentUser.Id);
        if (!ownsStatus)
        {
            return (BadRequest("Status does not exist."), []);
        }

        var tagIds = (request.TagIds ?? []).Distinct().ToList();
        var tags = await db.Tags
            .Where(t => t.UserId == currentUser.Id && tagIds.Contains(t.Id))
            .ToListAsync();
        if (tags.Count != tagIds.Count)
        {
            return (BadRequest("One or more tags do not exist."), []);
        }

        return (null, tags);
    }

    private static TodoDto ToDto(Data.Entities.ToDo todo)
    {
        return new TodoDto(
            todo.Id,
            todo.Title,
            todo.Description,
            todo.CreatedAt,
            todo.UpdatedAt,
            todo.DueDate,
            todo.Priority,
            new StatusDto(todo.Status.Id, todo.Status.Title),
            todo.Tags.Select(t => new TagDto(t.Id, t.Name)).ToList());
    }
}
