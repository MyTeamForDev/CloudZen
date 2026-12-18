using CloudZen.Features.Projects.Models;
using CloudZen.Features.Projects.Services;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace CloudZen.Features.Projects.Components;

/// <summary>
/// Full project list: filter by status/type, paged. Thin shell over IProjectService.
/// </summary>
public sealed partial class ProjectsPage
{
    private const int PageSize = 5;

    [Inject] private IProjectService ProjectService { get; set; } = default!;
    [Inject] private IJSRuntime JS { get; set; } = default!;

    private List<ProjectInfo> _projects = [];
    private int _currentPage = 1;

    private List<ProjectInfo> FilteredProjects { get; set; } = [];

    private List<ProjectInfo> PagedProjects => FilteredProjects
        .Skip((_currentPage - 1) * PageSize)
        .Take(PageSize)
        .ToList();

    protected override void OnInitialized()
    {
        _projects = ProjectService.GetAllProjects();
        FilteredProjects = _projects;
    }

    /// <summary>Applies the filter and resets to the first page.</summary>
    private void HandleFilterChange((string Status, string ProjectType) filters)
    {
        FilteredProjects = _projects
            .Where(p => string.IsNullOrEmpty(filters.Status) || p.Status == filters.Status)
            .Where(p => string.IsNullOrEmpty(filters.ProjectType) || MatchesProjectType(p, filters.ProjectType))
            .ToList();

        _currentPage = 1;
    }

    private static bool MatchesProjectType(ProjectInfo project, string filterValue) => filterValue switch
    {
        "Customer" => project.Category == ProjectCategory.CustomerWork,
        "AI Automation" => project.Category == ProjectCategory.AiAutomation,
        "Side Project" => project.Category == ProjectCategory.SideProject,
        _ => project.ProjectType == filterValue
    };

    private async Task HandlePageChanged(int page)
    {
        _currentPage = page;
        await JS.InvokeVoidAsync("scrollToElementById", "projects-list");
    }
}
