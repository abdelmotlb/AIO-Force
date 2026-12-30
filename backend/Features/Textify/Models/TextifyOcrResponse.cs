namespace SearchBackend.Features.Textify.Models;

public sealed record TextifyOcrResponse(
    int StatusCode,
    string? ContentType,
    string Content);
