using API.Data.Entities;
using API.Services;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("[controller]")]
public class StatusController(StatusService service) : ControllerBase
{
    [HttpGet]
    public async Task<List<Status>> GetAll()
    {
        return await service.GetAllAsync();
    }

    [HttpGet]
    [Route("{id:guid}")]
    public async Task<Status> Get(Guid id)
    {
        return await service.GetAsync(id);
    }

    [HttpPost]
    public async Task<Status> Create(Status status)
    {
        return await service.CreateAsync(status);
    }

    [HttpPut]
    public async Task Update(Status status)
    {
        await service.UpdateAsync(status);
    }

    [HttpDelete]
    [Route("{id:guid}")]
    public async Task Delete(Guid id)
    {
        await service.DeleteAsync(id);
    }
}
