using Microsoft.EntityFrameworkCore;

namespace SearchBackend.Features.SearchableItems.Persistence;

public sealed class SearchableItemsDbContext(DbContextOptions<SearchableItemsDbContext> options) : DbContext(options)
{
    public DbSet<SearchableItemEntity> Sentences => Set<SearchableItemEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<SearchableItemEntity>(entity =>
        {
            entity.ToTable("Sentences");
            entity.HasKey(item => item.Id);
            entity.Property(item => item.Id).ValueGeneratedOnAdd();
            entity.Property(item => item.Sentence).IsRequired();
        });
    }
}
