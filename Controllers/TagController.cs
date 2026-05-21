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
[Route("tag")]
public class TagController(AppDbContext db, CurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<List<TagDto>> GetAll()
    {
        return await db.Tags
            .Where(t => t.UserId == currentUser.Id)
            .OrderBy(t => t.Name)
            .Select(t => new TagDto(t.Id, t.Name))
            .ToListAsync();
    }

    [HttpGet]
    [Route("{id:guid}")]
    public async Task<ActionResult<TagDto>> Get(Guid id)
    {
        var tag = await db.Tags.FirstOrDefaultAsync(t => t.Id == id && t.UserId == currentUser.Id);
        return tag is null ? NotFound() : new TagDto(tag.Id, tag.Name);
    }

    [HttpPost]
    public async Task<ActionResult<TagDto>> Create(TagRequest request)
    {
        var tag = new Tag { Name = request.Name.Trim(), UserId = currentUser.Id };
        db.Tags.Add(tag);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = tag.Id }, new TagDto(tag.Id, tag.Name));
    }

    [HttpPut]
    [Route("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, TagRequest request)
    {
        var tag = await db.Tags.FirstOrDefaultAsync(t => t.Id == id && t.UserId == currentUser.Id);
        if (tag is null)
        {
            return NotFound();
        }

        tag.Name = request.Name.Trim();
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete]
    [Route("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var tag = await db.Tags
            .Include(t => t.ToDos)
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == currentUser.Id);
        if (tag is null)
        {
            return NotFound();
        }

        if (tag.ToDos.Count > 0)
        {
            return Conflict("Tag is used by todos.");
        }

        db.Tags.Remove(tag);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
