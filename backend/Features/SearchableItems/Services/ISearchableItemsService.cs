using SearchBackend.Features.SearchableItems.Models;

namespace SearchBackend.Features.SearchableItems.Services;

public interface ISearchableItemsService
{
    Task InitializeAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<SearchableItem>> SearchAsync(string? query, CancellationToken cancellationToken = default);
    Task<SearchableItem> AddAsync(string sentence, CancellationToken cancellationToken = default);
    Task<bool> UpdateAsync(int id, string sentence, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
}
