use tauri::State;

use crate::{app::AppState, error::Result, models::Preferences};

#[tauri::command]
pub(crate) fn set_preferences(state: State<'_, AppState>, patch: Preferences) -> Result<()> {
    state.with_service(|service| service.set_preferences(patch))
}
