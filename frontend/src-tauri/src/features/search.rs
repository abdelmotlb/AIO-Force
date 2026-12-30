use tauri::{AppHandle, Emitter};

const SEARCH_FOCUS_EVENT: &str = "focus-search-input";
const SEARCH_FOCUS_EVENT_ERROR: &str = "Failed to send the search focus event";

pub fn focus_search_input(app: &AppHandle) {
    if let Err(error) = app.emit(SEARCH_FOCUS_EVENT, ()) {
        log::error!("{}: {error}", SEARCH_FOCUS_EVENT_ERROR);
    }
}
