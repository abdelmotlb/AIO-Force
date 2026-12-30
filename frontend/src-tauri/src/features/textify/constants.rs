pub const TEXTIFY_LOADING_WINDOW_LABEL: &str = "textify-loading";
pub const TEXTIFY_LOADING_WINDOW_NOT_FOUND_ERROR: &str =
    "The Textify loading indicator window was not found";
pub const TEXTIFY_OCR_REQUEST_EVENT: &str = "textify-ocr-requested";
pub const TEXTIFY_OCR_EVENT_ERROR: &str = "Failed to send the Textify OCR request";
pub const TEXTIFY_APP_STATE_LOCK_ERROR: &str = "Failed to access Textify application state";
pub const TEXTIFY_CLIPBOARD_OPEN_ERROR: &str = "Unable to open the system clipboard";
pub const TEXTIFY_CLIPBOARD_IMAGE_UNAVAILABLE_ERROR: &str =
    "Copy an image to the clipboard before using Textify";
pub const TEXTIFY_CLIPBOARD_IMAGE_READ_ERROR: &str = "Unable to read the clipboard image";
pub const TEXTIFY_CLIPBOARD_IMAGE_TOO_LARGE_ERROR: &str =
    "The clipboard image is too large to process";
pub const TEXTIFY_LOADING_POSITION_ERROR: &str = "Failed to position the Textify loading indicator";
pub const TEXTIFY_LOADING_SHOW_ERROR: &str = "Failed to show the Textify loading indicator";
pub const TEXTIFY_LOADING_HIDE_ERROR: &str = "Failed to hide the Textify loading indicator";
pub const TEXTIFY_CURSOR_POSITION_ERROR: &str = "Failed to read the current cursor position";
#[cfg(not(target_os = "windows"))]
pub const TEXTIFY_PLATFORM_UNSUPPORTED_ERROR: &str =
    "This operation is currently supported on Windows only";
pub const TEXTIFY_LOADING_POLL_INTERVAL_MS: u64 = 45;
pub const TEXTIFY_LOADING_OFFSET_X: i32 = 20;
pub const TEXTIFY_LOADING_OFFSET_Y: i32 = 20;
pub const TEXTIFY_ZERO_I32: i32 = 0;
pub const TEXTIFY_ZERO_U8: u8 = 0;
pub const TEXTIFY_ZERO_U16: u16 = 0;
pub const TEXTIFY_ZERO_U32: u32 = 0;
pub const TEXTIFY_CLIPBOARD_BITMAP_FORMAT: u32 = 2;
pub const TEXTIFY_BITMAP_COLOR_TABLE_SIZE: usize = 1;
pub const TEXTIFY_BITMAP_BYTES_PER_PIXEL: usize = 4;
pub const TEXTIFY_BITMAP_BLUE_CHANNEL: usize = 0;
pub const TEXTIFY_BITMAP_RED_CHANNEL: usize = 2;
pub const TEXTIFY_BITMAP_ALPHA_CHANNEL: usize = 3;
pub const TEXTIFY_BITMAP_PLANES: u16 = 1;
pub const TEXTIFY_BITMAP_BITS_PER_PIXEL: u16 = 32;
pub const TEXTIFY_BITMAP_RGB_COMPRESSION: u32 = 0;
pub const TEXTIFY_DIB_RGB_COLORS: u32 = 0;
pub const TEXTIFY_OPAQUE_ALPHA: u8 = 255;
