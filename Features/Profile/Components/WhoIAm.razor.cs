using CloudZen.Features.Profile.Models;
using CloudZen.Features.Profile.Services;
using CloudZen.Features.Projects.Services;
using CloudZen.Features.Projects.Models;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;
using System.Text.Json;

namespace CloudZen.Features.Profile.Components;

/// <summary>
/// Code-behind for WhoIAm.razor — orchestrates project data, filtering,
/// resume download, and scroll-to-section JS interop.
/// </summary>
public partial class WhoIAm
{
    [Inject] private ResumeService ResumeService { get; set; } = default!;
    [Inject] private IProjectService ProjectService { get; set; } = default!;
    [Inject] private IJSRuntime JS { get; set; } = default!;
    [Inject] private NavigationManager NavigationManager { get; set; } = default!;

    // ProfilePage + Person + BreadcrumbList. Static content, same facts as the hero above.
    private static readonly string ProfileJsonLd = JsonSerializer.Serialize(new Dictionary<string, object>
    {
        ["@context"] = "https://schema.org",
        ["@graph"] = new object[]
        {
            new Dictionary<string, object>
            {
                ["@type"] = "ProfilePage",
                ["@id"] = "https://www.cloud-zen.net/whoiam#profile",
                ["url"] = "https://www.cloud-zen.net/whoiam",
                ["mainEntity"] = new Dictionary<string, object>
                {
                    ["@type"] = "Person",
                    ["@id"] = "https://www.cloud-zen.net/#dariem",
                    ["name"] = "Dariem C. Macias",
                    ["worksFor"] = new Dictionary<string, object> { ["@id"] = "https://www.cloud-zen.net/#org" },
                    ["jobTitle"] = "Senior Software Engineer",
                    ["description"] = "Senior Software Engineer with 10+ years in enterprise .NET and Azure. Modernizes legacy systems and ships AI-assisted products using a spec-driven method.",
                    ["image"] = "https://www.cloud-zen.net/images/dariem-portrait.jpg",
                    ["url"] = "https://www.cloud-zen.net/whoiam",
                    ["knowsAbout"] = new[] { ".NET", "Azure", "Blazor", "System modernization", "AI-assisted development" },
                    ["sameAs"] = new[] { "https://www.linkedin.com/in/dariemcarlos/", "https://github.com/dariemcarlosdev" },
                },
            },
            new Dictionary<string, object>
            {
                ["@type"] = "BreadcrumbList",
                ["itemListElement"] = new[]
                {
                    new Dictionary<string, object> { ["@type"] = "ListItem", ["position"] = 1, ["name"] = "Home", ["item"] = "https://www.cloud-zen.net/" },
                    new Dictionary<string, object> { ["@type"] = "ListItem", ["position"] = 2, ["name"] = "Who I am", ["item"] = "https://www.cloud-zen.net/whoiam" },
                },
            },
        },
    });

    private static readonly IReadOnlyList<HeroSignal> HeroSignals =
    [
        new("Identity and access", "Microsoft Entra ID sign-in with roles enforced server-side, in a district system used by staff."),
        new("Delivery", "Separate Development, Staging and Production builds, shipped through GitHub Actions."),
        new("AI with a spec", "Specs and ADRs come first and agents build against them. The GeoFixly API has 1,038 tests.")
    ];

    private static readonly IReadOnlyList<KeyResult> HeroResults =
    [
        new("12 h to 10 s", "SAP master-data job"),
        new("−80%", "production incidents after the .NET Core migration"),
        new("300K+", "student records synced by change detection")
    ];

    private List<ProjectInfo> FeaturedProjects = new();

    protected override void OnInitialized()
    {
        FeaturedProjects = ProjectService.GetAllProjects()
            .Where(p => p.Featured)
            .Take(3)
            .ToList();
    }

    /// <summary>
    /// Downloads the resume using ResumeService and JS interop.
    /// </summary>
    private async Task DownloadResume()
    {
        // Validate that ResumeUrl is configured
        if (string.IsNullOrWhiteSpace(ResumeService.ResumeBlobUrl))
        {
            throw new InvalidOperationException("Resume URL is not configured. Please ensure 'BlobStorage:ResumeUrl' is set in appsettings.json");
        }

        var resumeBytes = await ResumeService.DownloadResumeAsync();
        var uri = new Uri(ResumeService.ResumeBlobUrl);
        var fileName = System.IO.Path.GetFileName(uri.LocalPath);
        await JS.InvokeVoidAsync("saveAsFile", fileName, resumeBytes);
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender)
        {
            await JS.InvokeVoidAsync("initScrollReveal");

            var uri = new Uri(NavigationManager.Uri);
            var query = System.Web.HttpUtility.ParseQueryString(uri.Query);
            var scrollTarget = query["scroll"];
            if (scrollTarget == "highlighted-projects")
            {
                await JS.InvokeVoidAsync("scrollToElementById", "highlighted-projects");
            }
        }
    }
}
