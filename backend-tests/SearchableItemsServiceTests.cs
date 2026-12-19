using SearchBackend.Features.SearchableItems.Models;
using SearchBackend.Features.SearchableItems.Repositories;
using SearchBackend.Features.SearchableItems.Services;
using Xunit;

namespace SearchBackend.Tests;

public sealed class SearchableItemsServiceTests
{
    [Fact]
    public async Task Service_searches_and_keeps_cache_in_sync_with_crud_operations()
    {
        var repository = new FakeSearchableItemRepository(
        [
            new SearchableItem(1, "ذهب الطالب إلى المدرسة في الصباح"),
            new SearchableItem(2, "قرأت مريم كتابا جميلا")
        ]);
        var service = new SearchableItemsService(repository, new SearchableItemsCache());
        await service.InitializeAsync();

        var initialResults = await service.SearchAsync("طالب إلى المدرس");
        Assert.Equal([1], initialResults.Select(item => item.Id));

        var added = await service.AddAsync("تذهب الأسرة إلى الحديقة مساء");
        Assert.Contains(added, await service.SearchAsync("أسرة إلى الحديقة"));

        Assert.True(await service.UpdateAsync(added.Id, "تذهب الأسرة إلى الشاطئ مساء"));
        Assert.Empty(await service.SearchAsync("أسرة إلى الحديقة"));
        Assert.Contains(added.Id, (await service.SearchAsync("أسرة إلى الشاطئ")).Select(item => item.Id));

        Assert.True(await service.DeleteAsync(added.Id));
        Assert.DoesNotContain(added.Id, (await service.SearchAsync(null)).Select(item => item.Id));
    }

    private sealed class FakeSearchableItemRepository : ISearchableItemRepository
    {
        private readonly List<SearchableItem> _items;
        private int _nextId;

        public FakeSearchableItemRepository(IEnumerable<SearchableItem> initialItems)
        {
            _items = initialItems.ToList();
            _nextId = _items.Count == 0 ? 1 : _items.Max(item => item.Id) + 1;
        }

        public Task InitializeAsync(CancellationToken cancellationToken = default) => Task.CompletedTask;

        public Task<IReadOnlyList<SearchableItem>> GetAllAsync(CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<SearchableItem>>(_items.ToArray());

        public Task<SearchableItem> AddAsync(string sentence, CancellationToken cancellationToken = default)
        {
            var item = new SearchableItem(_nextId++, sentence);
            _items.Add(item);
            return Task.FromResult(item);
        }

        public Task<bool> UpdateAsync(int id, string sentence, CancellationToken cancellationToken = default)
        {
            var index = _items.FindIndex(item => item.Id == id);
            if (index < 0) return Task.FromResult(false);
            _items[index] = new SearchableItem(id, sentence);
            return Task.FromResult(true);
        }

        public Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default) =>
            Task.FromResult(_items.RemoveAll(item => item.Id == id) > 0);
    }
}
