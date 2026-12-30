using System.Net.Http.Headers;
using SearchBackend.Features.Textify.Models;

namespace SearchBackend.Features.Textify.Services;

public sealed class TextifyOcrService(HttpClient httpClient) : ITextifyOcrService
{
    public async Task<TextifyOcrResponse> RecognizeAsync(
        IFormFile file,
        CancellationToken cancellationToken)
    {
        using var requestContent = new MultipartFormDataContent();
        var imageContent = new StreamContent(file.OpenReadStream());
        if (MediaTypeHeaderValue.TryParse(file.ContentType, out var mediaType))
            imageContent.Headers.ContentType = mediaType;
        requestContent.Add(
            imageContent,
            TextifyOcrConstants.FileFieldName,
            Path.GetFileName(file.FileName));

        using var response = await httpClient.PostAsync(
            string.Empty,
            requestContent,
            cancellationToken);
        var responseBody = await response.Content.ReadAsStringAsync(cancellationToken);

        return new TextifyOcrResponse(
            (int)response.StatusCode,
            response.Content.Headers.ContentType?.ToString(),
            responseBody);
    }
}
