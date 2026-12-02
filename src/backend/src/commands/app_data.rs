use tauri::State;

use crate::{app::AppState, error::Result, models::AppData};

#[tauri::command]
pub(crate) fn load_state(state: State<'_, AppState>) -> Result<AppData> {
    state.with_service(|service| service.load_state())
}
