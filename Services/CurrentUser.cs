using System.Security.Claims;

namespace API.Services;

public class CurrentUser(IHttpContextAccessor httpContextAccessor)
{
    public string Id
    {
        get
        {
            var id = httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrWhiteSpace(id))
            {
                throw new UnauthorizedAccessException("User is not authenticated.");
            }

            return id;
        }
    }
}
