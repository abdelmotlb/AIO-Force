using SearchBackend.Features.SearchableItems.Models;
using SearchBackend.Features.SearchableItems.Repositories;

namespace SearchBackend.Features.SearchableItems.Services;

public sealed class SearchableItemsService(
    ISearchableItemRepository repository,
    SearchableItemsCache cache) : ISearchableItemsService
{
    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        await cache.WriteGate.WaitAsync(cancellationToken);
        try
        {
            if (cache.IsInitialized) return;
            await repository.InitializeAsync(cancellationToken);
            cache.Initialize(await repository.GetAllAsync(cancellationToken));
        }
        finally { cache.WriteGate.Release(); }
    }

    public Task<IReadOnlyList<SearchableItem>> SearchAsync(string? query, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return Task.FromResult(cache.Search(query));
    }

    public async Task<SearchableItem> AddAsync(string sentence, CancellationToken cancellationToken = default)
    {
        await cache.WriteGate.WaitAsync(cancellationToken);
        try
        {
            var item = await repository.AddAsync(sentence.Trim(), cancellationToken);
            cache.Add(item);
            return item;
        }
        finally { cache.WriteGate.Release(); }
    }

    public async Task<bool> UpdateAsync(int id, string sentence, CancellationToken cancellationToken = default)
    {
        await cache.WriteGate.WaitAsync(cancellationToken);
        try
        {
            var updatedSentence = sentence.Trim();
            if (!await repository.UpdateAsync(id, updatedSentence, cancellationToken)) return false;
            cache.Update(id, updatedSentence);
            return true;
        }
        finally { cache.WriteGate.Release(); }
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        await cache.WriteGate.WaitAsync(cancellationToken);
        try
        {
            if (!await repository.DeleteAsync(id, cancellationToken)) return false;
            cache.Remove(id);
            return true;
        }
        finally { cache.WriteGate.Release(); }
    }
}
