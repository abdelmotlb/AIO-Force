using SearchBackend.Features.SearchableItems.Models;

namespace SearchBackend.Features.SearchableItems.Services;

public sealed class SearchableItemsCache
{
    private readonly List<SearchableItem> _items = [];
    private SearchableItem[] _snapshot = [];
    internal SemaphoreSlim WriteGate { get; } = new(1, 1);
    internal bool IsInitialized { get; private set; }

    internal void Initialize(IEnumerable<SearchableItem> items)
    {
        _items.Clear();
        _items.AddRange(items);
        PublishSnapshot();
        IsInitialized = true;
    }

    internal IReadOnlyList<SearchableItem> Search(string? query)
    {
        var snapshot = Volatile.Read(ref _snapshot);
        if (string.IsNullOrWhiteSpace(query)) return Array.AsReadOnly(snapshot);
        var words = query.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        return snapshot.Where(item => Matches(item.Sentence, words)).ToArray();
    }

    internal void Add(SearchableItem item) { _items.Add(item); PublishSnapshot(); }

    internal void Update(int id, string sentence)
    {
        var index = _items.FindIndex(item => item.Id == id);
        if (index < 0) return;
        _items[index] = new SearchableItem(id, sentence);
        PublishSnapshot();
    }

    internal void Remove(int id)
    {
        if (_items.RemoveAll(item => item.Id == id) > 0) PublishSnapshot();
    }

    private void PublishSnapshot() => Volatile.Write(ref _snapshot, _items.ToArray());

    private static bool Matches(string sentence, string[] words)
    {
        if (!sentence.Contains(words[0], StringComparison.Ordinal)) return false;
        var start = 0;
        while (start < sentence.Length)
        {
            var firstWordIndex = sentence.IndexOf(words[0], start, StringComparison.Ordinal);
            if (firstWordIndex < 0) return false;
            var position = firstWordIndex + words[0].Length;
            var matchesFollowingWords = true;
            for (var i = 1; i < words.Length; i++)
            {
                while (position < sentence.Length && char.IsWhiteSpace(sentence[position])) position++;
                if (!sentence.AsSpan(position).StartsWith(words[i], StringComparison.Ordinal))
                {
                    matchesFollowingWords = false;
                    break;
                }
                position += words[i].Length;
            }
            if (matchesFollowingWords) return true;
            start = firstWordIndex + 1;
        }
        return false;
    }
}
