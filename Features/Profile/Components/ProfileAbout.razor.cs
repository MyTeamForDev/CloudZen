namespace CloudZen.Features.Profile.Components;

public sealed partial class ProfileAbout
{
    private sealed record GlanceItem(string Label, string Value);

    private static readonly string[] Paragraphs =
    [
        "I'm a senior software engineer with more than ten years in enterprise .NET. At Miami-Dade County Public Schools I lead the modernization of systems used across 300+ schools, moving legacy Web Forms applications to .NET and Azure, and I mentor two junior developers along the way.",
        "On my own time I build products end to end. CloudZen brings AI automation to small businesses on a flat fee. GeoFixly, now live, scores web pages for how likely AI assistants are to cite them.",
        "I work AI-first and spec-first: the problem and acceptance criteria are written down before any code, and AI agents implement against that spec in small, verifiable steps."
    ];

    private static readonly GlanceItem[] Glance =
    [
        new("Now", "Senior Software Developer at M-DCPS; founder of CloudZen and GeoFixly"),
        new("Based in", "Miami, Florida"),
        new("Stack", "C#, .NET 10, Azure, SQL Server, React and Blazor"),
        new("Open to", "Remote contracts: .NET, Azure and AI-driven projects"),
        new("Education", "B.Sc. Computer Science Engineering, Universidad de las Ciencias Informáticas, 2007")
    ];
}
