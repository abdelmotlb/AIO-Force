using System.ComponentModel.DataAnnotations;

namespace SearchBackend.Features.SearchableItems.Models;

public sealed record ItemInput([Required, MinLength(1)] string Sentence);
