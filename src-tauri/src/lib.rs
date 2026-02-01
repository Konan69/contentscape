mod commands;
mod models;
mod utils;

use commands::{
    get_files_for_date, get_settings, get_thumbnail, get_thumbnail_batch, organize_files,
    reassign_file, save_settings, scan_organized_folder, scan_source_folder, select_folder,
    AppState,
};
use models::AppSettings;
use std::sync::Mutex;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .manage(AppState {
            settings: Mutex::new(AppSettings::default()),
        })
        .invoke_handler(tauri::generate_handler![
            get_settings,
            save_settings,
            select_folder,
            scan_source_folder,
            scan_organized_folder,
            get_files_for_date,
            organize_files,
            reassign_file,
            get_thumbnail,
            get_thumbnail_batch,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
