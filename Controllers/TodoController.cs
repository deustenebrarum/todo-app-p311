using API.Data.Entities;
using API.Services;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("[controller]")]
public class TodoController(ToDoService service) : ControllerBase
{
    
    [HttpGet]
    public async Task<List<ToDo>> Get()
    { 
        return await service.GetAllAsync();
    }

    [HttpGet]
    [Route("{id:guid}")]
    public async Task<ToDo> Get(Guid id)
    {
        return await service.GetAsync(id);
    }

    [HttpPost]
    public async Task<ToDo> Create(ToDo toDo)
    {
        return await service.CreateAsync(toDo);
    }

    [HttpPut]
    public async Task Update(ToDo toDo)
    {
        await service.UpdateAsync(toDo);
    }

    [HttpDelete]
    [Route("{id:guid}")]
    public async Task Delete(Guid id)
    {
        await service.DeleteAsync(id);
    }
}
