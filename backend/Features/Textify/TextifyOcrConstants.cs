namespace SearchBackend.Features.Textify;

public static class TextifyOcrConstants
{
    public const string OcrApiRoute = "api/textify/ocr";
    public const string FileFieldName = "file";
    public const string ServiceUrlConfigurationKey = "Textify:OcrServiceUrl";
    public const string InvalidServiceUrlConfigurationError =
        "Textify:OcrServiceUrl must be configured as an absolute HTTP or HTTPS URL.";
}
