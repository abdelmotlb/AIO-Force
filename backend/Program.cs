using SearchBackend.Features.SearchableItems.Repositories;
using SearchBackend.Features.SearchableItems.Services;
using SearchBackend.Features.SearchableItems.Persistence;
using SearchBackend.Features.Textify;
using SearchBackend.Features.Textify.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var textifyOcrServiceUrl = builder.Configuration[TextifyOcrConstants.ServiceUrlConfigurationKey];
if (!Uri.TryCreate(textifyOcrServiceUrl, UriKind.Absolute, out var textifyOcrServiceUri)
    || (textifyOcrServiceUri.Scheme != Uri.UriSchemeHttp
        && textifyOcrServiceUri.Scheme != Uri.UriSchemeHttps))
{
    throw new InvalidOperationException(TextifyOcrConstants.InvalidServiceUrlConfigurationError);
}
builder.Services.AddHttpClient<ITextifyOcrService, TextifyOcrService>(client =>
    client.BaseAddress = textifyOcrServiceUri);

var corsOrigins = builder.Configuration["SearchBackend:CorsOrigins"]?
    .Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
    ?? ["http://localhost:1420", "http://127.0.0.1:1420", "http://localhost:5173", "tauri://localhost", "http://tauri.localhost", "https://tauri.localhost"];
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins(corsOrigins)
        .AllowAnyHeader().AllowAnyMethod()));

var databasePath = builder.Configuration["SearchBackend:DatabasePath"];
if (string.IsNullOrWhiteSpace(databasePath))
    databasePath = Path.Combine(builder.Environment.ContentRootPath, "data", "sentences.db");
else
    databasePath = Path.GetFullPath(databasePath);
Directory.CreateDirectory(Path.GetDirectoryName(databasePath)!);
builder.Services.AddDbContext<SearchableItemsDbContext>(options =>
    options.UseSqlite($"Data Source={databasePath}"));
builder.Services.AddScoped<ISearchableItemRepository, SqliteSearchableItemRepository>();
builder.Services.AddSingleton<SearchableItemsCache>();
builder.Services.AddScoped<ISearchableItemsService, SearchableItemsService>();

var app = builder.Build();
app.UseCors();
app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));
app.MapControllers();
await using (var scope = app.Services.CreateAsyncScope())
{
    await scope.ServiceProvider.GetRequiredService<ISearchableItemsService>().InitializeAsync();
}
app.Run();
