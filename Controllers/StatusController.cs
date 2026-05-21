using API.Data;
using API.Data.Entities;
using API.Models;
using API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers;

[ApiController]
[Authorize]
[Route("status")]
public class StatusController(AppDbContext db, CurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<List<StatusDto>> GetAll()
    {
        return await db.Statuses
            .Where(s => s.UserId == currentUser.Id)
            .OrderBy(s => s.Title)
            .Select(s => new StatusDto(s.Id, s.Title))
            .ToListAsync();
    }

    [HttpGet]
    [Route("{id:guid}")]
    public async Task<ActionResult<StatusDto>> Get(Guid id)
    {
        var status = await db.Statuses.FirstOrDefaultAsync(s => s.Id == id && s.UserId == currentUser.Id);
        return status is null ? NotFound() : new StatusDto(status.Id, status.Title);
    }

    [HttpPost]
    public async Task<ActionResult<StatusDto>> Create(StatusRequest request)
    {
        var status = new Status { Title = request.Title.Trim(), UserId = currentUser.Id };
        db.Statuses.Add(status);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = status.Id }, new StatusDto(status.Id, status.Title));
    }

    [HttpPut]
    [Route("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, StatusRequest request)
    {
        var status = await db.Statuses.FirstOrDefaultAsync(s => s.Id == id && s.UserId == currentUser.Id);
        if (status is null)
        {
            return NotFound();
        }

        status.Title = request.Title.Trim();
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete]
    [Route("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var status = await db.Statuses
            .Include(s => s.ToDos)
            .FirstOrDefaultAsync(s => s.Id == id && s.UserId == currentUser.Id);
        if (status is null)
        {
            return NotFound();
        }

        if (status.ToDos.Count > 0)
        {
            return Conflict("Status is used by todos.");
        }

        db.Statuses.Remove(status);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
