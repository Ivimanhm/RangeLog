use tauri::State;

use crate::{app::AppState, error::Result, models::Session};

#[tauri::command]
pub(crate) fn save_session(state: State<'_, AppState>, session: Session) -> Result<()> {
    state.with_service(|service| service.save_session(&session))
}

#[tauri::command]
pub(crate) fn delete_session(state: State<'_, AppState>, id: String) -> Result<()> {
    state.with_service(|service| service.delete_session(&id))
}
