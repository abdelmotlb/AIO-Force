using Microsoft.AspNetCore.Http;
using SearchBackend.Features.Textify.Models;

namespace SearchBackend.Features.Textify.Services;

public interface ITextifyOcrService
{
    Task<TextifyOcrResponse> RecognizeAsync(
        IFormFile file,
        CancellationToken cancellationToken);
}
