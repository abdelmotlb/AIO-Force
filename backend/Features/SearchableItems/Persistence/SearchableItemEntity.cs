namespace SearchBackend.Features.SearchableItems.Persistence;

public sealed class SearchableItemEntity
{
    public int Id { get; set; }
    public required string Sentence { get; set; }
}
