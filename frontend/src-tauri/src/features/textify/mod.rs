pub(crate) mod clipboard_image;
pub(crate) mod constants;
pub(crate) mod loading_indicator;

use tauri::{AppHandle, Emitter};

pub(crate) fn emit_textify_ocr_request(app: &AppHandle) {
    if let Err(error) = app.emit(constants::TEXTIFY_OCR_REQUEST_EVENT, ()) {
        log::error!("{}: {error}", constants::TEXTIFY_OCR_EVENT_ERROR);
    }
}
