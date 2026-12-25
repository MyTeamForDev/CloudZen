namespace CloudZen.Features.Landing.Models;

/// <summary>One step of "How it works". The text is a localization key.</summary>
public sealed record ProcessStep(string TextKey);

/// <summary>One piece of delivered work. Title and text are localization keys.</summary>
public sealed record ProofItem(string TitleKey, string TextKey);

/// <summary>Content of one service page. Every *Key value is a localization key resolved with <c>L[...]</c>.</summary>
public sealed record ServiceDetailInfo(
    string Slug,
    string TitleKey,
    string DescriptionKey,
    string H1Key,
    string IntroKey,
    string AudienceKey,
    string ProofHeadingKey,
    IReadOnlyList<string> DeliverableKeys,
    IReadOnlyList<ProcessStep> Steps,
    IReadOnlyList<ProofItem> Proof,
    IReadOnlyList<FaqEntry> Faq);
