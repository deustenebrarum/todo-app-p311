namespace API.Models;

public record StatusDto(Guid Id, string Title);

public record TagDto(Guid Id, string Name);

public record TodoDto(
    Guid Id,
    string Title,
    string Description,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt,
    DateTimeOffset? DueDate,
    int Priority,
    StatusDto Status,
    List<TagDto> Tags);

public record TodoRequest(
    string Title,
    string? Description,
    DateTimeOffset? DueDate,
    int Priority,
    Guid StatusId,
    List<Guid>? TagIds);

public record StatusRequest(string Title);

public record TagRequest(string Name);
