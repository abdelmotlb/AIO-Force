use std::{
    sync::{
        atomic::{AtomicBool, Ordering},
        Mutex,
    },
    thread::JoinHandle,
    time::Duration,
};

use tauri::{AppHandle, Manager, PhysicalPosition, WebviewWindow};

use super::constants;

pub(crate) struct TextifyLoadingIndicatorState {
    active: AtomicBool,
    tracker: Mutex<Option<JoinHandle<()>>>,
}

impl Default for TextifyLoadingIndicatorState {
    fn default() -> Self {
        Self {
            active: AtomicBool::new(false),
            tracker: Mutex::new(None),
        }
    }
}

#[cfg(target_os = "windows")]
fn textify_cursor_position() -> Result<PhysicalPosition<i32>, String> {
    type Bool = i32;

    #[repr(C)]
    struct Point {
        x: i32,
        y: i32,
    }

    #[link(name = "user32")]
    unsafe extern "system" {
        fn GetCursorPos(point: *mut Point) -> Bool;
    }

    let mut point = Point {
        x: constants::TEXTIFY_ZERO_I32,
        y: constants::TEXTIFY_ZERO_I32,
    };
    if unsafe { GetCursorPos(&mut point) } == constants::TEXTIFY_ZERO_I32 {
        return Err(constants::TEXTIFY_CURSOR_POSITION_ERROR.into());
    }
    Ok(PhysicalPosition::new(
        point.x + constants::TEXTIFY_LOADING_OFFSET_X,
        point.y + constants::TEXTIFY_LOADING_OFFSET_Y,
    ))
}

#[cfg(not(target_os = "windows"))]
fn textify_cursor_position() -> Result<PhysicalPosition<i32>, String> {
    Err(constants::TEXTIFY_PLATFORM_UNSUPPORTED_ERROR.into())
}

fn update_textify_loading_position(window: &WebviewWindow) -> Result<(), String> {
    let position = textify_cursor_position()?;
    window
        .set_position(position)
        .map_err(|error| format!("{}: {error}", constants::TEXTIFY_LOADING_POSITION_ERROR))
}

fn start_textify_loading_tracker(app: AppHandle) -> Result<(), String> {
    let loading_indicator_state = app.state::<TextifyLoadingIndicatorState>();
    let mut tracker = loading_indicator_state
        .tracker
        .lock()
        .map_err(|_| constants::TEXTIFY_APP_STATE_LOCK_ERROR)?;
    if let Some(existing_tracker) = tracker.take() {
        if !existing_tracker.is_finished() {
            *tracker = Some(existing_tracker);
            return Ok(());
        }
        existing_tracker
            .join()
            .map_err(|_| constants::TEXTIFY_APP_STATE_LOCK_ERROR)?;
    }

    let tracker_app = app.clone();
    *tracker = Some(std::thread::spawn(move || {
        while tracker_app
            .state::<TextifyLoadingIndicatorState>()
            .active
            .load(Ordering::Acquire)
        {
            let Some(window) =
                tracker_app.get_webview_window(constants::TEXTIFY_LOADING_WINDOW_LABEL)
            else {
                log::error!("{}", constants::TEXTIFY_LOADING_WINDOW_NOT_FOUND_ERROR);
                break;
            };
            if let Err(error) = update_textify_loading_position(&window) {
                log::error!("{error}");
                if let Err(hide_error) = window.hide() {
                    log::error!("{}: {hide_error}", constants::TEXTIFY_LOADING_HIDE_ERROR);
                }
                break;
            }
            std::thread::sleep(Duration::from_millis(
                constants::TEXTIFY_LOADING_POLL_INTERVAL_MS,
            ));
        }
        tracker_app
            .state::<TextifyLoadingIndicatorState>()
            .active
            .store(false, Ordering::Release);
    }));
    Ok(())
}

#[tauri::command]
pub(crate) fn set_textify_loading_indicator(active: bool, app: AppHandle) -> Result<(), String> {
    let window = app
        .get_webview_window(constants::TEXTIFY_LOADING_WINDOW_LABEL)
        .ok_or(constants::TEXTIFY_LOADING_WINDOW_NOT_FOUND_ERROR)?;

    if active {
        update_textify_loading_position(&window)?;
        window
            .show()
            .map_err(|error| format!("{}: {error}", constants::TEXTIFY_LOADING_SHOW_ERROR))?;
        app.state::<TextifyLoadingIndicatorState>()
            .active
            .store(true, Ordering::Release);
        start_textify_loading_tracker(app)
    } else {
        app.state::<TextifyLoadingIndicatorState>()
            .active
            .store(false, Ordering::Release);
        if let Some(tracker) = app
            .state::<TextifyLoadingIndicatorState>()
            .tracker
            .lock()
            .map_err(|_| constants::TEXTIFY_APP_STATE_LOCK_ERROR)?
            .take()
        {
            tracker
                .join()
                .map_err(|_| constants::TEXTIFY_APP_STATE_LOCK_ERROR)?;
        }
        window
            .hide()
            .map_err(|error| format!("{}: {error}", constants::TEXTIFY_LOADING_HIDE_ERROR))
    }
}
