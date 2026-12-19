using SearchBackend.Features.SearchableItems.Models;

namespace SearchBackend.Features.SearchableItems.Repositories;

public interface ISearchableItemRepository
{
    Task InitializeAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<SearchableItem>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<SearchableItem> AddAsync(string sentence, CancellationToken cancellationToken = default);
    Task<bool> UpdateAsync(int id, string sentence, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
}
