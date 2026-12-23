#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
mod constants;

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
use std::{
    sync::{
        Mutex,
        atomic::{AtomicBool, Ordering},
    },
    thread::JoinHandle,
    time::Duration,
};

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
use tauri::{AppHandle, Emitter, Manager, PhysicalPosition, WebviewWindow};

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
use tauri_plugin_global_shortcut::{
    Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState,
};

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct CaptureFrame {
    width: u32,
    height: u32,
    rgba_base64: String,
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
#[derive(Clone, Copy)]
struct CaptureWindowSnapshot {
    was_visible: bool,
    was_focused: bool,
    was_minimized: bool,
    previous_foreground_window: isize,
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
#[derive(Default)]
struct CaptureWindowState {
    snapshot: Mutex<Option<CaptureWindowSnapshot>>,
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
struct LoadingIndicatorState {
    active: AtomicBool,
    tracker: Mutex<Option<JoinHandle<()>>>,
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
impl Default for LoadingIndicatorState {
    fn default() -> Self {
        Self {
            active: AtomicBool::new(false),
            tracker: Mutex::new(None),
        }
    }
}

#[cfg(target_os = "windows")]
fn capture_primary_display() -> Result<CaptureFrame, String> {
    use std::{ffi::c_void, mem::size_of, ptr::null_mut};

    type Hdc = *mut c_void;
    type Hbitmap = *mut c_void;
    type Hgdiobj = *mut c_void;
    type Hwnd = *mut c_void;

    #[repr(C)]
    struct BitmapInfoHeader {
        size: u32,
        width: i32,
        height: i32,
        planes: u16,
        bit_count: u16,
        compression: u32,
        size_image: u32,
        x_pels_per_meter: i32,
        y_pels_per_meter: i32,
        colors_used: u32,
        colors_important: u32,
    }

    #[repr(C)]
    struct RgbQuad {
        blue: u8,
        green: u8,
        red: u8,
        reserved: u8,
    }

    #[repr(C)]
    struct BitmapInfo {
        header: BitmapInfoHeader,
        colors: [RgbQuad; constants::SCREEN_CAPTURE_REGION_COUNT],
    }

    #[link(name = "user32")]
    unsafe extern "system" {
        fn GetDC(hwnd: Hwnd) -> Hdc;
        fn ReleaseDC(hwnd: Hwnd, hdc: Hdc) -> i32;
        fn GetSystemMetrics(index: i32) -> i32;
    }

    #[link(name = "gdi32")]
    unsafe extern "system" {
        fn CreateCompatibleDC(hdc: Hdc) -> Hdc;
        fn CreateCompatibleBitmap(hdc: Hdc, width: i32, height: i32) -> Hbitmap;
        fn SelectObject(hdc: Hdc, object: Hgdiobj) -> Hgdiobj;
        fn BitBlt(
            destination: Hdc,
            x: i32,
            y: i32,
            width: i32,
            height: i32,
            source: Hdc,
            source_x: i32,
            source_y: i32,
            operation: u32,
        ) -> i32;
        fn GetDIBits(
            hdc: Hdc,
            bitmap: Hbitmap,
            start: u32,
            lines: u32,
            bits: *mut c_void,
            info: *mut BitmapInfo,
            usage: u32,
        ) -> i32;
        fn DeleteObject(object: Hgdiobj) -> i32;
        fn DeleteDC(hdc: Hdc) -> i32;
    }

    let width = unsafe { GetSystemMetrics(constants::SCREEN_WIDTH_METRIC) };
    let height = unsafe { GetSystemMetrics(constants::SCREEN_HEIGHT_METRIC) };
    if width <= constants::ZERO_I32 || height <= constants::ZERO_I32 {
        return Err(constants::CAPTURE_DIMENSIONS_ERROR.into());
    }
    let byte_len = (width as usize)
        .checked_mul(height as usize)
        .and_then(|pixels| pixels.checked_mul(constants::CAPTURE_BYTES_PER_PIXEL))
        .ok_or_else(|| constants::CAPTURE_DIMENSIONS_TOO_LARGE_ERROR.to_string())?;

    let screen_dc = unsafe { GetDC(null_mut()) };
    if screen_dc.is_null() {
        return Err(constants::CAPTURE_DISPLAY_OPEN_ERROR.into());
    }
    let memory_dc = unsafe { CreateCompatibleDC(screen_dc) };
    if memory_dc.is_null() {
        unsafe {
            ReleaseDC(null_mut(), screen_dc);
        }
        return Err(constants::CAPTURE_CONTEXT_CREATE_ERROR.into());
    }
    let bitmap = unsafe { CreateCompatibleBitmap(screen_dc, width, height) };
    if bitmap.is_null() {
        unsafe {
            DeleteDC(memory_dc);
            ReleaseDC(null_mut(), screen_dc);
        }
        return Err(constants::CAPTURE_BITMAP_ALLOCATE_ERROR.into());
    }

    let result = (|| {
        let previous_bitmap = unsafe { SelectObject(memory_dc, bitmap as Hgdiobj) };
        if previous_bitmap.is_null() {
            return Err(constants::CAPTURE_BITMAP_PREPARE_ERROR.to_string());
        }
        if unsafe {
            BitBlt(
                memory_dc,
                constants::ZERO_I32,
                constants::ZERO_I32,
                width,
                height,
                screen_dc,
                constants::ZERO_I32,
                constants::ZERO_I32,
                constants::BITBLT_SOURCE_COPY | constants::BITBLT_CAPTURE_LAYERED_WINDOWS,
            )
        } == constants::ZERO_I32
        {
            unsafe {
                SelectObject(memory_dc, previous_bitmap);
            }
            return Err(constants::CAPTURE_BITMAP_ERROR.to_string());
        }
        unsafe {
            SelectObject(memory_dc, previous_bitmap);
        }

        let mut pixels = vec![0; byte_len];
        let mut info = BitmapInfo {
            header: BitmapInfoHeader {
                size: size_of::<BitmapInfoHeader>() as u32,
                width,
                height: -height,
                planes: constants::BITMAP_PLANES,
                bit_count: constants::BITMAP_BITS_PER_PIXEL,
                compression: constants::BITMAP_RGB_COMPRESSION,
                size_image: constants::ZERO_U32,
                x_pels_per_meter: constants::ZERO_I32,
                y_pels_per_meter: constants::ZERO_I32,
                colors_used: constants::ZERO_U32,
                colors_important: constants::ZERO_U32,
            },
            colors: [RgbQuad {
                blue: constants::ZERO_U8,
                green: constants::ZERO_U8,
                red: constants::ZERO_U8,
                reserved: constants::ZERO_U8,
            }],
        };
        let lines = unsafe {
            GetDIBits(
                screen_dc,
                bitmap,
                constants::ZERO_U32,
                height as u32,
                pixels.as_mut_ptr().cast(),
                &mut info,
                constants::DIB_RGB_COLORS,
            )
        };
        if lines != height {
            return Err(constants::CAPTURE_IMAGE_READ_ERROR.to_string());
        }
        for pixel in pixels.chunks_exact_mut(constants::CAPTURE_BYTES_PER_PIXEL) {
            pixel.swap(0, 2);
            pixel[3] = constants::OPAQUE_ALPHA;
        }

        Ok(CaptureFrame {
            width: width as u32,
            height: height as u32,
            rgba_base64: encode_base64(&pixels),
        })
    })();

    unsafe {
        DeleteObject(bitmap as Hgdiobj);
        DeleteDC(memory_dc);
        ReleaseDC(null_mut(), screen_dc);
    }
    result
}

#[cfg(not(target_os = "windows"))]
fn capture_primary_display() -> Result<CaptureFrame, String> {
    Err(constants::CAPTURE_UNSUPPORTED_OS_ERROR.into())
}

#[cfg(target_os = "windows")]
fn encode_base64(bytes: &[u8]) -> String {
    let mut encoded = String::with_capacity(
        bytes.len().div_ceil(constants::BASE64_BYTES_PER_GROUP) * constants::BASE64_CHARS_PER_GROUP,
    );
    for chunk in bytes.chunks(constants::BASE64_BYTES_PER_GROUP) {
        let first = chunk[0];
        let second = chunk.get(1).copied().unwrap_or(constants::ZERO_U8);
        let third = chunk.get(2).copied().unwrap_or(constants::ZERO_U8);
        encoded.push(constants::BASE64_LOOKUP[(first >> 2) as usize] as char);
        encoded.push(
            constants::BASE64_LOOKUP[(((first & constants::BASE64_FIRST_BYTE_MASK)
                << constants::BASE64_FIRST_NIBBLE_SHIFT)
                | (second >> constants::BASE64_FIRST_NIBBLE_SHIFT))
                as usize] as char,
        );
        encoded.push(if chunk.len() > 1 {
            constants::BASE64_LOOKUP[(((second & constants::BASE64_SECOND_BYTE_MASK)
                << constants::BASE64_SECOND_NIBBLE_SHIFT)
                | (third >> constants::BASE64_THIRD_NIBBLE_SHIFT))
                as usize] as char
        } else {
            constants::BASE64_PADDING
        });
        encoded.push(if chunk.len() > 2 {
            constants::BASE64_LOOKUP[(third & 0x3f) as usize] as char
        } else {
            constants::BASE64_PADDING
        });
    }
    encoded
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
fn foreground_window_handle() -> isize {
    #[cfg(target_os = "windows")]
    {
        use std::ffi::c_void;

        type Hwnd = *mut c_void;

        #[link(name = "user32")]
        unsafe extern "system" {
            fn GetForegroundWindow() -> Hwnd;
        }

        return unsafe { GetForegroundWindow() as isize };
    }

    #[cfg(not(target_os = "windows"))]
    {
        constants::ZERO_ISIZE
    }
}

#[cfg(target_os = "windows")]
fn restore_foreground_window(handle: isize) -> Result<(), String> {
    use std::ffi::c_void;

    type Hwnd = *mut c_void;

    #[link(name = "user32")]
    unsafe extern "system" {
        fn SetForegroundWindow(hwnd: Hwnd) -> i32;
    }

    if handle != constants::ZERO_ISIZE
        && unsafe { SetForegroundWindow(handle as Hwnd) } == constants::ZERO_I32
    {
        return Err(constants::CAPTURE_WINDOW_RESTORE_ERROR.into());
    }
    Ok(())
}

#[cfg(not(target_os = "windows"))]
fn restore_foreground_window(_handle: isize) -> Result<(), String> {
    Ok(())
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
fn prepare_capture_window(window: &WebviewWindow) -> Result<(), String> {
    window
        .set_always_on_top(true)
        .map_err(|error| error.to_string())?;
    window
        .set_decorations(false)
        .map_err(|error| error.to_string())?;
    window
        .set_resizable(false)
        .map_err(|error| error.to_string())?;
    window
        .set_fullscreen(true)
        .map_err(|error| error.to_string())?;
    window.set_focus().map_err(|error| error.to_string())
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
fn restore_capture_window_inner(window: &WebviewWindow, app: &AppHandle) -> Result<(), String> {
    let snapshot = app
        .state::<CaptureWindowState>()
        .snapshot
        .lock()
        .map_err(|_| constants::CAPTURE_WINDOW_STATE_LOCK_ERROR)?
        .take();

    let mut errors = Vec::new();
    if let Err(error) = window.set_fullscreen(false) {
        errors.push(error.to_string());
    }
    if let Err(error) = window.set_always_on_top(false) {
        errors.push(error.to_string());
    }
    if let Err(error) = window.set_decorations(false) {
        errors.push(error.to_string());
    }
    if let Err(error) = window.set_resizable(true) {
        errors.push(error.to_string());
    }

    if let Some(snapshot) = snapshot {
        if snapshot.was_visible {
            if snapshot.was_minimized {
                if let Err(error) = window.minimize() {
                    errors.push(error.to_string());
                }
                if let Err(error) =
                    restore_foreground_window(snapshot.previous_foreground_window)
                {
                    errors.push(error);
                }
            } else if snapshot.was_focused {
                if let Err(error) = window.set_focus() {
                    errors.push(error.to_string());
                }
            } else if let Err(error) =
                restore_foreground_window(snapshot.previous_foreground_window)
            {
                errors.push(error);
            }
        } else if let Err(error) = window.hide() {
            errors.push(error.to_string());
        } else if let Err(error) = restore_foreground_window(snapshot.previous_foreground_window) {
            errors.push(error);
        }
    }

    if errors.is_empty() {
        Ok(())
    } else {
        Err(format!(
            "{}: {}",
            constants::CAPTURE_WINDOW_RESTORE_ERROR,
            errors.join(constants::ERROR_DETAILS_SEPARATOR)
        ))
    }
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
fn restore_after_capture_error(
    window: &WebviewWindow,
    app: &AppHandle,
    original_error: String,
) -> String {
    match restore_capture_window_inner(window, app) {
        Ok(()) => original_error,
        Err(restore_error) => format!(
            "{original_error}; {}: {restore_error}",
            constants::CAPTURE_WINDOW_RESTORE_DETAIL
        ),
    }
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
#[tauri::command]
async fn capture_screen(window: WebviewWindow, app: AppHandle) -> Result<CaptureFrame, String> {
    let snapshot = CaptureWindowSnapshot {
        was_visible: window
            .is_visible()
            .map_err(|error| format!("{}: {error}", constants::CAPTURE_WINDOW_VISIBILITY_ERROR))?,
        was_focused: window
            .is_focused()
            .map_err(|error| format!("{}: {error}", constants::WINDOW_FOCUS_CHECK_ERROR))?,
        was_minimized: window
            .is_minimized()
            .map_err(|error| format!("{}: {error}", constants::WINDOW_MINIMIZED_CHECK_ERROR))?,
        previous_foreground_window: foreground_window_handle(),
    };
    {
        let capture_window_state = app.state::<CaptureWindowState>();
        let mut active_snapshot = capture_window_state
            .snapshot
            .lock()
            .map_err(|_| constants::CAPTURE_WINDOW_STATE_LOCK_ERROR)?;
        if active_snapshot.is_some() {
            return Err(constants::CAPTURE_WINDOW_ALREADY_ACTIVE_ERROR.into());
        }
        *active_snapshot = Some(snapshot);
    }

    if let Err(error) = window.hide() {
        app.state::<CaptureWindowState>()
            .snapshot
            .lock()
            .map_err(|_| constants::CAPTURE_WINDOW_STATE_LOCK_ERROR)?
            .take();
        return Err(format!("{}: {error}", constants::WINDOW_HIDE_ERROR));
    }

    let capture_result = tauri::async_runtime::spawn_blocking(|| {
        std::thread::sleep(Duration::from_millis(constants::CAPTURE_HIDE_DELAY_MS));
        capture_primary_display()
    })
    .await
    .map_err(|error| error.to_string())
    .and_then(|result| result);

    let frame = match capture_result {
        Ok(frame) => frame,
        Err(error) => return Err(restore_after_capture_error(&window, &app, error)),
    };
    if let Err(error) = window.show() {
        return Err(restore_after_capture_error(
            &window,
            &app,
            format!("{}: {error}", constants::WINDOW_SHOW_ERROR),
        ));
    }
    if let Err(error) = prepare_capture_window(&window) {
        return Err(restore_after_capture_error(&window, &app, error));
    }
    Ok(frame)
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
#[tauri::command]
fn restore_capture_window(window: WebviewWindow, app: AppHandle) -> Result<(), String> {
    restore_capture_window_inner(&window, &app)
}

#[cfg(target_os = "windows")]
fn cursor_position() -> Result<PhysicalPosition<i32>, String> {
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
        x: constants::ZERO_I32,
        y: constants::ZERO_I32,
    };
    if unsafe { GetCursorPos(&mut point) } == constants::ZERO_I32 {
        return Err(constants::CURSOR_POSITION_ERROR.into());
    }
    Ok(PhysicalPosition::new(
        point.x + constants::CURSOR_LOADING_OFFSET_X,
        point.y + constants::CURSOR_LOADING_OFFSET_Y,
    ))
}

#[cfg(not(target_os = "windows"))]
fn cursor_position() -> Result<PhysicalPosition<i32>, String> {
    Err(constants::CAPTURE_UNSUPPORTED_OS_ERROR.into())
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
fn update_cursor_loading_position(window: &WebviewWindow) -> Result<(), String> {
    let position = cursor_position()?;
    window
        .set_position(position)
        .map_err(|error| format!("{}: {error}", constants::LOADING_INDICATOR_POSITION_ERROR))
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
fn start_cursor_loading_tracker(app: AppHandle) -> Result<(), String> {
    let loading_indicator_state = app.state::<LoadingIndicatorState>();
    let mut tracker = loading_indicator_state
        .tracker
        .lock()
        .map_err(|_| constants::CAPTURE_WINDOW_STATE_LOCK_ERROR)?;
    if let Some(existing_tracker) = tracker.take() {
        if !existing_tracker.is_finished() {
            *tracker = Some(existing_tracker);
            return Ok(());
        }
        existing_tracker
            .join()
            .map_err(|_| constants::CAPTURE_WINDOW_STATE_LOCK_ERROR)?;
    }

    let tracker_app = app.clone();
    *tracker = Some(std::thread::spawn(move || {
        while tracker_app
            .state::<LoadingIndicatorState>()
            .active
            .load(Ordering::Acquire)
        {
            let Some(window) =
                tracker_app.get_webview_window(constants::LOADING_INDICATOR_WINDOW_LABEL)
            else {
                log::error!("{}", constants::LOADING_INDICATOR_WINDOW_NOT_FOUND_ERROR);
                break;
            };
            if let Err(error) = update_cursor_loading_position(&window) {
                log::error!("{error}");
                if let Err(hide_error) = window.hide() {
                    log::error!("{}: {hide_error}", constants::LOADING_INDICATOR_HIDE_ERROR);
                }
                break;
            }
            std::thread::sleep(Duration::from_millis(
                constants::CURSOR_LOADING_POLL_INTERVAL_MS,
            ));
        }
        tracker_app
            .state::<LoadingIndicatorState>()
            .active
            .store(false, Ordering::Release);
    }));
    Ok(())
}

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
#[tauri::command]
fn set_loading_indicator(active: bool, app: AppHandle) -> Result<(), String> {
    let window = app
        .get_webview_window(constants::LOADING_INDICATOR_WINDOW_LABEL)
        .ok_or(constants::LOADING_INDICATOR_WINDOW_NOT_FOUND_ERROR)?;

    if active {
        update_cursor_loading_position(&window)?;
        window
            .show()
            .map_err(|error| format!("{}: {error}", constants::LOADING_INDICATOR_SHOW_ERROR))?;
        app.state::<LoadingIndicatorState>()
            .active
            .store(true, Ordering::Release);
        start_cursor_loading_tracker(app)
    } else {
        app.state::<LoadingIndicatorState>()
            .active
            .store(false, Ordering::Release);
        if let Some(tracker) = app
            .state::<LoadingIndicatorState>()
            .tracker
            .lock()
            .map_err(|_| constants::CAPTURE_WINDOW_STATE_LOCK_ERROR)?
            .take()
        {
            tracker
                .join()
                .map_err(|_| constants::CAPTURE_WINDOW_STATE_LOCK_ERROR)?;
        }
        window
            .hide()
            .map_err(|error| format!("{}: {error}", constants::LOADING_INDICATOR_HIDE_ERROR))
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
    let capture_shortcut_ids = [
        Shortcut::new(None, Code::F7).id(),
        Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyC).id(),
    ];
    #[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
    let panel_toggle_shortcut_ids = [
        Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyP).id(),
        Shortcut::new(None, Code::F10).id(),
    ];
    let builder = tauri::Builder::default()
        .manage(CaptureWindowState::default())
        .manage(LoadingIndicatorState::default());

    #[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
    let builder = builder.plugin(
        tauri_plugin_global_shortcut::Builder::new()
            .with_handler(move |app, shortcut, event| {
                if event.state() != ShortcutState::Pressed {
                    return;
                }
                if capture_shortcut_ids.contains(&shortcut.id()) {
                    if let Err(error) = app.emit(constants::SCREEN_CAPTURE_EVENT, ()) {
                        log::error!("{}: {error}", constants::SCREEN_CAPTURE_EVENT_ERROR);
                    }
                    return;
                }
                if !panel_toggle_shortcut_ids.contains(&shortcut.id()) {
                    return;
                }

                let Some(window) = app.get_webview_window(constants::MAIN_WINDOW_LABEL) else {
                    log::error!("{}", constants::MAIN_WINDOW_NOT_FOUND_ERROR);
                    return;
                };

                match window.is_focused() {
                    Ok(true) => {
                        if let Err(error) = window.hide() {
                            log::error!("{}: {error}", constants::WINDOW_HIDE_ERROR);
                        }
                        return;
                    }
                    Ok(false) => {}
                    Err(error) => {
                        log::error!("{}: {error}", constants::WINDOW_FOCUS_CHECK_ERROR);
                        return;
                    }
                }

                if let Err(error) = window.unminimize() {
                    log::error!("{}: {error}", constants::WINDOW_RESTORE_ERROR);
                    return;
                }
                if let Err(error) = window.show() {
                    log::error!("{}: {error}", constants::WINDOW_SHOW_ERROR);
                    return;
                }
                if let Err(error) = window.set_focus() {
                    log::error!("{}: {error}", constants::WINDOW_FOCUS_ERROR);
                    return;
                }
                if let Err(error) = app.emit(constants::SEARCH_FOCUS_EVENT, ()) {
                    log::error!("{}: {error}", constants::SEARCH_FOCUS_EVENT_ERROR);
                }
            })
            .build(),
    );

    builder
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            #[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
            for shortcut in constants::REGISTERED_SHORTCUTS {
                if let Err(error) = app.global_shortcut().register(shortcut) {
                    log::error!(
                        "{} ({shortcut}): {error}",
                        constants::SHORTCUT_REGISTRATION_ERROR
                    );
                }
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            capture_screen,
            restore_capture_window,
            set_loading_indicator
        ])
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}
