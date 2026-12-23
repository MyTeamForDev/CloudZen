namespace CloudZen.Features.Profile.Components;

public sealed partial class ProfileExperience
{
    private sealed record ExperienceItem(string Period, string Role, string Organization, string Scope);

    private static readonly ExperienceItem[] Jobs =
    [
        new("pg.exp.per1", "pg.exp.r1", "pg.exp.o1",
            "pg.exp.s1"),
        new("pg.exp.per2", "pg.exp.r2", "Miami-Dade County Public Schools",
            "pg.exp.s2"),
        new("pg.exp.per3", "pg.exp.r3", "NG Art Gallery",
            "pg.exp.s3"),
        new("pg.exp.per4", "pg.exp.r4", "Desoft",
            "pg.exp.s4")
    ];
}
