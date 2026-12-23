using CloudZen.Features.Landing.Models;

namespace CloudZen.Features.Landing.Services;

/// <summary>
/// Provides CloudZen's mission data and company standards/values.
/// </summary>
public class MissionService : IMissionService
{
    /// <summary>
    /// Returns the list of capabilities CloudZen helps businesses with.
    /// Displayed as a checklist in the mission section.
    /// </summary>
    public List<string> GetMissionPoints() => new()
    {
        "svc.mission.point.1",
        "svc.mission.point.2",
        "svc.mission.point.3",
        "svc.mission.point.4"
    };

    /// <summary>
    /// Returns CloudZen's core standards and values.
    /// Displayed as a 3-column icon grid.
    /// </summary>
    public List<StandardInfo> GetStandards() => new()
    {
        new StandardInfo(
            IconClass: "bi-arrow-repeat",
            Title: "svc.mission.std.1.title",
            Description: "svc.mission.std.1.desc"
        ),
        new StandardInfo(
            IconClass: "bi-graph-up-arrow",
            Title: "svc.mission.std.2.title",
            Description: "svc.mission.std.2.desc"
        ),
        new StandardInfo(
            IconClass: "bi-heart",
            Title: "svc.mission.std.3.title",
            Description: "svc.mission.std.3.desc"
        ),
        new StandardInfo(
            IconClass: "bi-grid-3x3-gap",
            Title: "svc.mission.std.4.title",
            Description: "svc.mission.std.4.desc"
        ),
        new StandardInfo(
            IconClass: "bi-people",
            Title: "svc.mission.std.5.title",
            Description: "svc.mission.std.5.desc"
        ),
        new StandardInfo(
            IconClass: "bi-cpu",
            Title: "svc.mission.std.6.title",
            Description: "svc.mission.std.6.desc"
        )
    };
}
