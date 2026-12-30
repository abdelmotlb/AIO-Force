using Microsoft.AspNetCore.Mvc;
using SearchBackend.Features.Textify;
using SearchBackend.Features.Textify.Models;
using SearchBackend.Features.Textify.Services;

namespace SearchBackend.Features.Textify.Controllers;

[ApiController]
[Route(TextifyOcrConstants.OcrApiRoute)]
public sealed class TextifyOcrController(ITextifyOcrService textifyOcrService) : ControllerBase
{
    [HttpPost]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status413PayloadTooLarge)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Recognize(
        [FromForm] IFormFile file,
        CancellationToken cancellationToken)
    {
        var response = await textifyOcrService.RecognizeAsync(file, cancellationToken);

        return new ContentResult
        {
            Content = response.Content,
            ContentType = response.ContentType,
            StatusCode = response.StatusCode,
        };
    }
}
