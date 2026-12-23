namespace CloudZen.Features.Profile.Components;

public sealed partial class ProfileAbout
{
    private sealed record GlanceItem(string Label, string Value);

    private static readonly string[] Paragraphs =
    [
        "pg.about.p1",
        "pg.about.p2",
        "pg.about.p3"
    ];

    private static readonly GlanceItem[] Glance =
    [
        new("pg.about.l.now", "pg.about.v.now"),
        new("pg.about.l.based", "pg.about.v.based"),
        new("pg.about.l.stack", "pg.about.v.stack"),
        new("pg.about.l.open", "pg.about.v.open"),
        new("pg.about.l.edu", "pg.about.v.edu")
    ];
}
