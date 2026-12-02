use tauri::State;

use crate::{app::AppState, error::Result, models::AppData};

#[tauri::command]
pub(crate) fn restore_backup(state: State<'_, AppState>, data: AppData) -> Result<()> {
    state.with_service(|service| service.restore_backup(data))
}
