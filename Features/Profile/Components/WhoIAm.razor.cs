using CloudZen.Features.Profile.Models;
using CloudZen.Features.Profile.Services;
using CloudZen.Features.Projects.Services;
using CloudZen.Features.Projects.Models;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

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

    private static readonly IReadOnlyList<string> FocusAreas =
        [".NET", "Azure", "AI-driven development", "Spec-driven development"];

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
            .Where(p => p.Status == "Completed" && p.Progress == 100)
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
