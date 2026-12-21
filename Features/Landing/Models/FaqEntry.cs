namespace CloudZen.Features.Landing.Models;

/// <summary>One question/answer pair rendered by <c>FaqSection</c>. Answers are plain text.</summary>
public sealed record FaqEntry(string Question, string Answer);
