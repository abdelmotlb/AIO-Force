pub const CAPTURE_SHORTCUTS: [&str; 2] = ["F7", "CTRL+ALT+C"];
pub const PANEL_TOGGLE_SHORTCUT: &str = "CTRL+ALT+P";
pub const F10_PANEL_TOGGLE_SHORTCUT: &str = "F10";
pub const REGISTERED_SHORTCUTS: [&str; 4] = [
    CAPTURE_SHORTCUTS[0],
    CAPTURE_SHORTCUTS[1],
    PANEL_TOGGLE_SHORTCUT,
    F10_PANEL_TOGGLE_SHORTCUT,
];

pub const MAIN_WINDOW_LABEL: &str = "main";
pub const LOADING_INDICATOR_WINDOW_LABEL: &str = "cursor-loading";
pub const SEARCH_FOCUS_EVENT: &str = "focus-search-input";
pub const SCREEN_CAPTURE_EVENT: &str = "capture-screen-requested";
pub const SHORTCUT_REGISTRATION_ERROR: &str = "Failed to register a global shortcut";
pub const MAIN_WINDOW_NOT_FOUND_ERROR: &str = "The main window was not found";
pub const LOADING_INDICATOR_WINDOW_NOT_FOUND_ERROR: &str =
    "The cursor loading indicator window was not found";
pub const WINDOW_FOCUS_CHECK_ERROR: &str = "Failed to check whether the main window is focused";
pub const WINDOW_MINIMIZED_CHECK_ERROR: &str = "Failed to check whether the main window is minimized";
pub const WINDOW_HIDE_ERROR: &str = "Failed to hide the main window";
pub const WINDOW_RESTORE_ERROR: &str = "Failed to restore the main window";
pub const WINDOW_SHOW_ERROR: &str = "Failed to show the main window";
pub const WINDOW_FOCUS_ERROR: &str = "Failed to focus the main window";
pub const SEARCH_FOCUS_EVENT_ERROR: &str = "Failed to send the search focus event";
pub const SCREEN_CAPTURE_EVENT_ERROR: &str = "Failed to send the screen capture event";
pub const CAPTURE_WINDOW_ALREADY_ACTIVE_ERROR: &str = "A screen capture is already active";
pub const CAPTURE_WINDOW_STATE_LOCK_ERROR: &str = "Failed to access screen capture state";
pub const CAPTURE_WINDOW_VISIBILITY_ERROR: &str = "Failed to check main window visibility";
pub const CAPTURE_WINDOW_RESTORE_ERROR: &str = "Failed to restore the main window";
pub const CAPTURE_WINDOW_RESTORE_DETAIL: &str = "Additionally, restoring the main window failed";
pub const CAPTURE_DIMENSIONS_ERROR: &str = "The primary display dimensions could not be determined";
pub const CAPTURE_DIMENSIONS_TOO_LARGE_ERROR: &str = "The primary display dimensions are too large";
pub const CAPTURE_DISPLAY_OPEN_ERROR: &str = "Could not open the primary display";
pub const CAPTURE_CONTEXT_CREATE_ERROR: &str = "Could not create a display capture context";
pub const CAPTURE_BITMAP_ALLOCATE_ERROR: &str = "Could not allocate a display capture bitmap";
pub const CAPTURE_BITMAP_PREPARE_ERROR: &str = "Could not prepare the display capture bitmap";
pub const CAPTURE_BITMAP_ERROR: &str = "The primary display could not be captured";
pub const CAPTURE_IMAGE_READ_ERROR: &str = "The captured display image could not be read";
pub const CAPTURE_UNSUPPORTED_OS_ERROR: &str =
    "Screen capture is currently supported on Windows only";
pub const LOADING_INDICATOR_POSITION_ERROR: &str =
    "Failed to position the cursor loading indicator";
pub const LOADING_INDICATOR_SHOW_ERROR: &str = "Failed to show the cursor loading indicator";
pub const LOADING_INDICATOR_HIDE_ERROR: &str = "Failed to hide the cursor loading indicator";
pub const CURSOR_POSITION_ERROR: &str = "Failed to read the current cursor position";
pub const CURSOR_LOADING_POLL_INTERVAL_MS: u64 = 45;
pub const CURSOR_LOADING_OFFSET_X: i32 = 20;
pub const CURSOR_LOADING_OFFSET_Y: i32 = 20;
pub const CAPTURE_HIDE_DELAY_MS: u64 = 250;
pub const SCREEN_WIDTH_METRIC: i32 = 0;
pub const SCREEN_HEIGHT_METRIC: i32 = 1;
pub const BITBLT_SOURCE_COPY: u32 = 0x00CC_0020;
pub const BITBLT_CAPTURE_LAYERED_WINDOWS: u32 = 0x4000_0000;
pub const BITMAP_RGB_COMPRESSION: u32 = 0;
pub const DIB_RGB_COLORS: u32 = 0;
pub const CAPTURE_BYTES_PER_PIXEL: usize = 4;
pub const BITMAP_BITS_PER_PIXEL: u16 = 32;
pub const BITMAP_PLANES: u16 = 1;
pub const BASE64_BYTES_PER_GROUP: usize = 3;
pub const BASE64_CHARS_PER_GROUP: usize = 4;
pub const ZERO_I32: i32 = 0;
pub const ZERO_ISIZE: isize = 0;
pub const ZERO_U32: u32 = 0;
pub const ZERO_U8: u8 = 0;
pub const OPAQUE_ALPHA: u8 = 255;
pub const BASE64_FIRST_BYTE_MASK: u8 = 0x03;
pub const BASE64_SECOND_BYTE_MASK: u8 = 0x0f;
pub const BASE64_FIRST_NIBBLE_SHIFT: u32 = 4;
pub const BASE64_SECOND_NIBBLE_SHIFT: u32 = 2;
pub const BASE64_THIRD_NIBBLE_SHIFT: u32 = 6;
pub const SCREEN_CAPTURE_REGION_COUNT: usize = 1;
pub const ERROR_DETAILS_SEPARATOR: &str = "; ";
pub const BASE64_PADDING: char = '=';
pub const BASE64_LOOKUP: &[u8; 64] =
    b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

