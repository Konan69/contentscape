use crate::models::AppSettings;
use std::sync::Mutex;
use tauri::State;

pub struct AppState {
    pub settings: Mutex<AppSettings>,
}

#[tauri::command]
pub fn get_settings(state: State<AppState>) -> AppSettings {
    state.settings.lock().unwrap().clone()
}

#[tauri::command]
pub fn save_settings(state: State<AppState>, settings: AppSettings) -> Result<(), String> {
    let mut current = state.settings.lock().map_err(|e| e.to_string())?;
    *current = settings;
    Ok(())
}

#[tauri::command]
pub async fn select_folder() -> Result<Option<String>, String> {
    // Note: This is a placeholder. The actual folder selection will be done
    // via the frontend using @tauri-apps/plugin-dialog
    Ok(None)
}
