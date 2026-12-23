
using CloudZen.Features.Projects.Models;

namespace CloudZen.Features.Landing.Services;

/// <summary>
/// Converts technical project data into business-friendly presentation text
/// for the case studies section.
/// </summary>
public class CaseStudyService : ICaseStudyService
{
    /// <summary>
    /// Determines the display category badge key for a project based on its type string.
    /// </summary>
    public string GetProjectCategory(string projectType)
    {
        if (projectType.Contains("Customer"))
            return "home.cases.cat.customer";
        if (projectType.Contains("AI Automation"))
            return "home.cases.cat.ai";
        return "home.cases.cat.innov";
    }

    /// <summary>
    /// Determines the display category badge from a <see cref="ProjectCategory"/> enum value.
    /// </summary>
    public string GetProjectCategory(ProjectCategory category) => category switch
    {
        ProjectCategory.CustomerWork => "home.cases.cat.customer",
        ProjectCategory.AiAutomation => "home.cases.cat.ai",
        ProjectCategory.SideProject => "home.cases.cat.innov",
        _ => "home.cases.cat.project"
    };

    /// <summary>
    /// Converts long project titles into shorter, more display-friendly versions.
    /// </summary>
    public string GetShortTitle(string title)
    {
        if (title.Contains("WPBT"))
            return "home.cases.t.wpbt";
        if (title.Contains("ETL Optimization"))
            return "home.cases.t.etl";
        if (title.Contains("VPKFILEPROCESSOR"))
            return "home.cases.t.vpk";
        if (title.Contains("Smart Menu"))
            return "home.cases.t.menu";
        if (title.Contains("AI Chatbot"))
            return "home.cases.t.chat";
        if (title.Contains("Booking Appointments"))
            return "home.cases.t.book";
        if (title.Contains("Customer-Facing Web"))
            return "home.cases.t.web";

        return title.Length > 50 ? title.Substring(0, 47) + "..." : title;
    }

    /// <summary>
    /// Translates technical descriptions into business-friendly language. Not truncated: the component translates first, then shortens.
    /// </summary>
    public string GetCustomerFriendlyDescription(string description)
    {
        var simplified = description
            .Replace("ASP.NET Web Forms to modular ASP.NET Core architecture", "outdated systems to modern technology")
            .Replace("SSIS ETL pipeline", "data processing pipeline")
            .Replace("ABAP-driven delta extraction", "smart data extraction")
            .Replace("cloud-native solution", "modern online solution")
            .Replace("Blazor Server interface", "user-friendly web interface")
            .Replace("Azure Event Grid", "automated notifications");

        return simplified;
    }

    /// <summary>
    /// Simplifies technical result statements for non-technical audiences.
    /// </summary>
    public string GetSimplifiedResult(string result)
    {
        var simplified = result
            .Replace("turnaround times by roughly", "delivery speed by")
            .Replace("Runtime Reduction through Delta Processing", "faster processing")
            .Replace("Scales-Out efficiently with large datasets", "Handles growing data smoothly")
            .Replace("CI/CD pipelines", "automated deployments")
            .Replace("Azure Event Grid", "automated notifications");

        return simplified;
    }
}
