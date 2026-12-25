using CloudZen.Features.Landing.Models;

namespace CloudZen.Features.Landing.Services;

public interface IServiceDetailService
{
    /// <summary>Returns the page content for a slug (case-insensitive), or null when no such page exists.</summary>
    ServiceDetailInfo? GetBySlug(string slug);
}
