#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
mod constants;

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
mod features;

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
use tauri::Manager;

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
    let textify_shortcut_ids = [
        Shortcut::new(None, Code::F7).id(),
        Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyC).id(),
    ];
    #[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
    let panel_toggle_shortcut_ids = [
        Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyP).id(),
        Shortcut::new(None, Code::F10).id(),
    ];
    let builder = tauri::Builder::default();

    #[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
    let builder = builder
        .manage(features::textify::loading_indicator::TextifyLoadingIndicatorState::default())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(move |app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    if textify_shortcut_ids.contains(&shortcut.id()) {
                        features::textify::emit_textify_ocr_request(app);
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
                    features::search::focus_search_input(app);
                })
                .build(),
        );

    let builder = builder.setup(|app| {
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
    });

    #[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
    let builder = builder.invoke_handler(tauri::generate_handler![
        features::textify::clipboard_image::read_textify_clipboard_image,
        features::textify::loading_indicator::set_textify_loading_indicator
    ]);

    builder
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}
