using API.Data.Entities;
using API.Services;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("[controller]")]
public class TagController(TagService service) : ControllerBase
{
    [HttpGet]
    public async Task<List<Tag>> GetAll()
    {
        return await service.GetAllAsync();
    }

    [HttpGet]
    [Route("{id:guid}")]
    public async Task<Tag> Get(Guid id)
    {
        return await service.GetAsync(id);
    }

    [HttpPost]
    public async Task<Tag> Create(Tag tag)
    {
        return await service.CreateAsync(tag);
    }

    [HttpPut]
    public async Task Update(Tag tag)
    {
        await service.UpdateAsync(tag);
    }

    [HttpDelete]
    [Route("{id:guid}")]
    public async Task Delete(Guid id)
    {
        await service.DeleteAsync(id);
    }
}
