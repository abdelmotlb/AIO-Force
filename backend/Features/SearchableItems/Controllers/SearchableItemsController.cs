using Microsoft.AspNetCore.Mvc;
using SearchBackend.Features.SearchableItems.Models;
using SearchBackend.Features.SearchableItems.Services;

namespace SearchBackend.Features.SearchableItems.Controllers;

[ApiController]
[Route("api/items")]
public sealed class SearchableItemsController(ISearchableItemsService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<SearchableItem>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<SearchableItem>>> Search(
        [FromQuery(Name = "q")] string? query,
        CancellationToken cancellationToken) =>
        Ok(await service.SearchAsync(query, cancellationToken));

    [HttpPost]
    [ProducesResponseType(typeof(SearchableItem), StatusCodes.Status201Created)]
    public async Task<ActionResult<SearchableItem>> Add(
        [FromBody] ItemInput input,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(input.Sentence)) return BadRequest("Sentence is required.");
        var item = await service.AddAsync(input.Sentence, cancellationToken);
        return CreatedAtAction(nameof(Search), new { q = (string?)null }, item);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Update(int id, [FromBody] ItemInput input, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(input.Sentence)) return BadRequest("Sentence is required.");
        return await service.UpdateAsync(id, input.Sentence, cancellationToken) ? NoContent() : NotFound();
    }

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken) =>
        await service.DeleteAsync(id, cancellationToken) ? NoContent() : NotFound();
}
