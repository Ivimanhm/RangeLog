use tauri::Manager;

use super::AppState;
use crate::{commands, services::AppService};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            let directory = app.path().app_data_dir()?;
            let service = AppService::open(&directory).map_err(std::io::Error::other)?;
            app.manage(AppState::new(service));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::app_data::load_state,
            commands::sessions::save_session,
            commands::sessions::delete_session,
            commands::preferences::set_preferences,
            commands::backups::restore_backup,
        ])
        .run(tauri::generate_context!())
        .expect("No se pudo iniciar RangeLog");
}
