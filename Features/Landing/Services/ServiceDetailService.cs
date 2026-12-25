using CloudZen.Features.Landing.Models;

namespace CloudZen.Features.Landing.Services;

public sealed class ServiceDetailService : IServiceDetailService
{
    private static readonly IReadOnlyList<ServiceDetailInfo> Pages =
    [
        new(
            Slug: "ai-business-automation",
            TitleKey: "svc.d.s7.title",
            DescriptionKey: "svc.d.s7.desc",
            H1Key: "svc.d.s7.h1",
            IntroKey: "svc.d.s7.intro",
            AudienceKey: "svc.d.s7.audience",
            ProofHeadingKey: "svc.d.h.proof.s7",
            DeliverableKeys: ["svc.d.s7.d1", "svc.d.s7.d2", "svc.d.s7.d3", "svc.d.s7.d4", "svc.d.s7.d5"],
            Steps: [new("svc.d.s7.step1"), new("svc.d.s7.step2"), new("svc.d.s7.step3"), new("svc.d.s7.step4")],
            Proof: [new("svc.d.s7.p1.title", "svc.d.s7.p1.text"), new("svc.d.s7.p2.title", "svc.d.s7.p2.text")],
            Faq: ServiceDetailContent.AutomationFaq),
        new(
            Slug: "custom-software-development",
            TitleKey: "svc.d.s9.title",
            DescriptionKey: "svc.d.s9.desc",
            H1Key: "svc.d.s9.h1",
            IntroKey: "svc.d.s9.intro",
            AudienceKey: "svc.d.s9.audience",
            ProofHeadingKey: "svc.d.h.proof.s9",
            DeliverableKeys: ["svc.d.s9.d1", "svc.d.s9.d2", "svc.d.s9.d3", "svc.d.s9.d4", "svc.d.s9.d5"],
            Steps: [new("svc.d.s9.step1"), new("svc.d.s9.step2"), new("svc.d.s9.step3")],
            Proof:
            [
                new("svc.d.s9.p1.title", "svc.d.s9.p1.text"),
                new("svc.d.s9.p2.title", "svc.d.s9.p2.text"),
                new("svc.d.s9.p3.title", "svc.d.s9.p3.text"),
                new("svc.d.s9.p4.title", "svc.d.s9.p4.text"),
            ],
            Faq: ServiceDetailContent.SoftwareFaq),
    ];

    public ServiceDetailInfo? GetBySlug(string slug) =>
        Pages.FirstOrDefault(page => string.Equals(page.Slug, slug, StringComparison.OrdinalIgnoreCase));
}
