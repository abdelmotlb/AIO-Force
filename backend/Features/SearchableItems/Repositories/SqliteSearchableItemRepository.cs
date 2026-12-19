using Microsoft.EntityFrameworkCore;
using SearchBackend.Features.SearchableItems.Models;
using SearchBackend.Features.SearchableItems.Persistence;

namespace SearchBackend.Features.SearchableItems.Repositories;

public sealed class SqliteSearchableItemRepository(SearchableItemsDbContext dbContext)
    : ISearchableItemRepository
{
    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        await dbContext.Database.EnsureCreatedAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<SearchableItem>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await dbContext.Sentences
            .AsNoTracking()
            .OrderBy(item => item.Id)
            .Select(item => new SearchableItem(item.Id, item.Sentence))
            .ToListAsync(cancellationToken);
    }

    public async Task<SearchableItem> AddAsync(string sentence, CancellationToken cancellationToken = default)
    {
        var entity = new SearchableItemEntity { Sentence = sentence };
        dbContext.Sentences.Add(entity);
        await dbContext.SaveChangesAsync(cancellationToken);
        return new SearchableItem(entity.Id, entity.Sentence);
    }

    public async Task<bool> UpdateAsync(int id, string sentence, CancellationToken cancellationToken = default)
    {
        var entity = await dbContext.Sentences.FindAsync([id], cancellationToken);
        if (entity is null) return false;

        entity.Sentence = sentence;
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await dbContext.Sentences.FindAsync([id], cancellationToken);
        if (entity is null) return false;

        dbContext.Sentences.Remove(entity);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }
}
