pub const TEXTIFY_SHORTCUTS: [&str; 2] = ["F7", "CTRL+ALT+C"];
pub const PANEL_TOGGLE_SHORTCUT: &str = "CTRL+ALT+P";
pub const F10_PANEL_TOGGLE_SHORTCUT: &str = "F10";
pub const REGISTERED_SHORTCUTS: [&str; 4] = [
    TEXTIFY_SHORTCUTS[0],
    TEXTIFY_SHORTCUTS[1],
    PANEL_TOGGLE_SHORTCUT,
    F10_PANEL_TOGGLE_SHORTCUT,
];

pub const MAIN_WINDOW_LABEL: &str = "main";
pub const SHORTCUT_REGISTRATION_ERROR: &str = "Failed to register a global shortcut";
pub const MAIN_WINDOW_NOT_FOUND_ERROR: &str = "The main window was not found";
pub const WINDOW_FOCUS_CHECK_ERROR: &str = "Failed to check whether the main window is focused";
pub const WINDOW_HIDE_ERROR: &str = "Failed to hide the main window";
pub const WINDOW_RESTORE_ERROR: &str = "Failed to restore the main window";
pub const WINDOW_SHOW_ERROR: &str = "Failed to show the main window";
pub const WINDOW_FOCUS_ERROR: &str = "Failed to focus the main window";
