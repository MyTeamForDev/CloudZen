using CloudZen.Common.Localization;
using CloudZen.Features.Landing.Models;
using CloudZen.Features.Landing.Services;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace CloudZen.Features.Landing.Components;

/// <summary>Code-behind for ServiceDetail.razor: one template for every /services/{slug} page.</summary>
public sealed partial class ServiceDetail
{
    private const string SiteOrigin = "https://www.cloud-zen.net";

    [Parameter] public string Slug { get; set; } = string.Empty;

    [Inject] private IServiceDetailService ServiceDetails { get; set; } = default!;
    [Inject] private NavigationManager Navigation { get; set; } = default!;
    [Inject] private IJSRuntime JS { get; set; } = default!;

    private ServiceDetailInfo? _page;

    private string CanonicalUrl => $"{SiteOrigin}/services/{_page?.Slug}";

    protected override void OnParametersSet()
    {
        _page = ServiceDetails.GetBySlug(Slug);

        if (_page is null)
        {
            Navigation.NavigateTo("/services", replace: true);
            return;
        }

        // Mixed-case or otherwise non-canonical slug: send visitors to the lowercase URL.
        if (!string.Equals(Slug, _page.Slug, StringComparison.Ordinal))
        {
            Navigation.NavigateTo($"/services/{_page.Slug}", replace: true);
        }
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender && _page is not null)
        {
            await JS.InvokeVoidAsync("initScrollReveal");
        }
    }
}
