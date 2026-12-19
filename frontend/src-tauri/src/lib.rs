#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
mod constants;

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
use tauri::{Emitter, Manager};

#[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  let builder = tauri::Builder::default();

  #[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
  let builder = builder.plugin(
    tauri_plugin_global_shortcut::Builder::new()
      .with_handler(|app, _, event| {
        if event.state() != ShortcutState::Pressed {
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
      for shortcut in constants::GLOBAL_SHORTCUTS {
        if let Err(error) = app.global_shortcut().register(shortcut) {
          log::error!("{} ({shortcut}): {error}", constants::SHORTCUT_REGISTRATION_ERROR);
        }
      }

      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
