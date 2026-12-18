using Microsoft.AspNetCore.Components;

namespace CloudZen.Features.Projects.Components;

public sealed partial class ProjectFilter
{
    /// <summary>
    /// Currently selected status filter value.
    /// </summary>
    private string SelectedStatus { get; set; } = string.Empty;

    /// <summary>
    /// Currently selected project type filter value.
    /// </summary>
    private string SelectedProjectType { get; set; } = string.Empty;

    /// <summary>
    /// Event callback that fires when filter values change.
    /// Passes the selected status and project type back to the parent component.
    /// </summary>
    [Parameter]
    public EventCallback<(string Status, string ProjectType)> OnFilterChange { get; set; }

    /// <summary>
    /// Invokes the filter change callback with current filter values.
    /// </summary>
    private async Task OnFilterChanged()
    {
        await OnFilterChange.InvokeAsync((SelectedStatus, SelectedProjectType));
    }

    /// <summary>
    /// Clears all active filters and triggers filter change event.
    /// </summary>
    private async Task ClearFilters()
    {
        SelectedStatus = string.Empty;
        SelectedProjectType = string.Empty;
        await OnFilterChanged();
    }

    /// <summary>
    /// Clears the status filter and triggers filter change event.
    /// </summary>
    private async Task ClearStatusFilter()
    {
        SelectedStatus = string.Empty;
        await OnFilterChanged();
    }

    /// <summary>
    /// Clears the project type filter and triggers filter change event.
    /// </summary>
    private async Task ClearProjectTypeFilter()
    {
        SelectedProjectType = string.Empty;
        await OnFilterChanged();
    }
}
