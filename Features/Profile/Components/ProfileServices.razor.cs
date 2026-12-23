namespace CloudZen.Features.Profile.Components;

public sealed partial class ProfileServices
{
    private sealed record ServiceMetric(string Display, string Caption, int CountTo = 0, string Prefix = "", string Suffix = "");

    private sealed record ProjectChip(string Name, string Status, bool IsSolid);

    private sealed record ServiceItem(string Name, string Description, ServiceMetric Metric, ProjectChip[] Projects);

    private sealed record ServiceTrack(string Title, ServiceItem[] Items);

    private sealed record EntryOfferInfo(string Title, string Deliverable, string YouSend, string Terms);

    private sealed record StartStep(string Title, string Detail);

    private static readonly StartStep[] StartSteps =
    [
        new("pg.svc.start1.t", "pg.svc.start1.d"),
        new("pg.svc.start2.t", "pg.svc.start2.d"),
        new("pg.svc.start3.t", "pg.svc.start3.d")
    ];

    private static readonly ServiceTrack[] Tracks =
    [
        new("pg.svc.tr1",
        [
            new("pg.svc.a.n",
                "pg.svc.a.d",
                new("99.9%", "pg.svc.a.m"),
                [new("WPBT Modernization, MDCPS", "pg.svc.st.del", true)]),
            new("pg.svc.b.n",
                "pg.svc.b.d",
                new("12 h → 10 s", "pg.svc.b.m"),
                [new("SAP ETL optimization, MDCPS", "pg.svc.st.del", true)]),
            new("pg.svc.c.n",
                "pg.svc.c.d",
                new("Entra ID", "pg.svc.c.m"),
                [new("PL Connect, MDCPS", "pg.svc.st.del", true), new("IdentityBridge", "pg.svc.st.ref", false)])
        ]),
        new("pg.svc.tr2",
        [
            new("pg.svc.d.n",
                "pg.svc.d.d",
                new("5", "pg.svc.d.m", 5),
                [
                    new("GeoFixly", "pg.svc.st.live", true),
                    new("RentLens", "pg.svc.st.live", true),
                    new("BarberFlow", "pg.svc.st.build", false),
                    new("NexTruzt", "pg.svc.st.build", false),
                    new("Gallery Manager", "pg.svc.st.poc", false)
                ]),
            new("pg.svc.e.n",
                "pg.svc.e.d",
                new("Pub/Sub", "pg.svc.e.m"),
                [new("Order Processing with RabbitMQ", "pg.svc.st.ref", false)]),
            new("pg.svc.f.n",
                "pg.svc.f.d",
                new("1,038", "pg.svc.f.m", 1038),
                [
                    new("GeoFixly", "pg.svc.st.live", true),
                    new("BarberFlow", "pg.svc.st.build", false),
                    new("NexSynapse", "pg.svc.st.build", false),
                    new("SDD Framework", "pg.svc.st.build", false)
                ])
        ])
    ];

    private static readonly EntryOfferInfo EntryOffer = new(
        "pg.svc.o.t",
        "pg.svc.o.d",
        "pg.svc.o.s",
        "pg.svc.o.x");
}
