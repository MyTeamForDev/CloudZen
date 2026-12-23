using CloudZen.Features.Landing.Models;

namespace CloudZen.Features.Landing.Services;

/// <summary>
/// Provides the list of feature highlights displayed in the Features Showcase section.
/// </summary>
public class FeatureHighlightService : IFeatureHighlightService
{
    public List<FeatureHighlight> GetAllFeatures() => new()
    {
        new FeatureHighlight(
            TitlePrefix: "home.feat.autopilot.pre",
            TitleBold: "home.feat.autopilot.bold",
            TitleSuffix: "",
            Description: "home.feat.autopilot.desc",
            ImagePath: "/images/features/autopilot.webp"
        ),
        new FeatureHighlight(
            TitlePrefix: "",
            TitleBold: "home.feat.custom.bold",
            TitleSuffix: "home.feat.custom.suf",
            Description: "home.feat.custom.desc",
            ImagePath: "/images/features/custom-systems.webp"
        ),
        new FeatureHighlight(
            TitlePrefix: "home.feat.insights.pre",
            TitleBold: "home.feat.insights.bold",
            TitleSuffix: "home.feat.insights.suf",
            Description: "home.feat.insights.desc",
            ImagePath: "/images/features/data-insights.webp"
        ),
        new FeatureHighlight(
            TitlePrefix: "",
            TitleBold: "home.feat.modernize.bold",
            TitleSuffix: "home.feat.modernize.suf",
            Description: "home.feat.modernize.desc",
            ImagePath: "/images/features/modernize-systems.webp"
        ),
        new FeatureHighlight(
            TitlePrefix: "",
            TitleBold: "home.feat.faster.bold",
            TitleSuffix: "home.feat.faster.suf",
            Description: "home.feat.faster.desc",
            ImagePath: "/images/features/faster-result.webp"
        )
    };
}
