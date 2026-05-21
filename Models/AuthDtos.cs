namespace API.Models;

public record AuthRequest(string Email, string Password);

public record AuthResponse(string Token, UserDto User);

public record UserDto(string Id, string Email);
