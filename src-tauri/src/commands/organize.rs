use crate::commands::settings::AppState;
use crate::models::{MediaFile, OrganizeProgress, OrganizeResult};
use crate::utils::{extract_date_from_filename, extract_exif_date, format_day_folder, generate_organized_path, month_name};
use chrono::{DateTime, NaiveDate, TimeZone, Utc};
use std::fs;
use std::path::PathBuf;
use tauri::{ipc::Channel, State};

#[tauri::command]
pub async fn organize_files(
    state: State<'_, AppState>,
    files: Vec<MediaFile>,
    on_progress: Channel<OrganizeProgress>,
) -> Result<OrganizeResult, String> {
    let settings = state.settings.lock().map_err(|e| e.to_string())?.clone();

    let organized_folder = settings
        .organized_folder
        .ok_or("Organized folder not configured")?;

    let total = files.len();
    let mut organized_count = 0;
    let mut failed_count = 0;
    let mut errors = Vec::new();

    for (index, file) in files.iter().enumerate() {
        // Send progress update
        let _ = on_progress.send(OrganizeProgress {
            current: index + 1,
            total,
            current_file: file.filename.clone(),
            status: "organizing".to_string(),
        });

        // Determine the date to use for organization
        let date = determine_file_date(&file);

        // Generate destination path
        let dest_path = generate_organized_path(&organized_folder, &date, &file.filename);

        // Ensure destination directory exists
        if let Some(parent) = dest_path.parent() {
            if let Err(e) = fs::create_dir_all(parent) {
                errors.push(format!("Failed to create directory for {}: {}", file.filename, e));
                failed_count += 1;
                continue;
            }
        }

        // Handle duplicate filenames
        let final_dest = get_unique_path(&dest_path);

        // Move the file
        match fs::rename(&file.path, &final_dest) {
            Ok(_) => {
                organized_count += 1;
            }
            Err(e) => {
                // Try copy + delete if rename fails (cross-device move)
                match fs::copy(&file.path, &final_dest) {
                    Ok(_) => {
                        if let Err(del_err) = fs::remove_file(&file.path) {
                            errors.push(format!(
                                "Copied {} but failed to delete original: {}",
                                file.filename, del_err
                            ));
                        }
                        organized_count += 1;
                    }
                    Err(copy_err) => {
                        errors.push(format!(
                            "Failed to move {}: {} (also tried copy: {})",
                            file.filename, e, copy_err
                        ));
                        failed_count += 1;
                    }
                }
            }
        }
    }

    // Send completion progress
    let _ = on_progress.send(OrganizeProgress {
        current: total,
        total,
        current_file: String::new(),
        status: "complete".to_string(),
    });

    Ok(OrganizeResult {
        total_files: total,
        organized_count,
        failed_count,
        errors,
    })
}

#[tauri::command]
pub async fn reassign_file(
    state: State<'_, AppState>,
    file_path: String,
    new_year: i32,
    new_month: u32,
    new_day: u32,
) -> Result<(), String> {
    let settings = state.settings.lock().map_err(|e| e.to_string())?.clone();

    let organized_folder = settings
        .organized_folder
        .ok_or("Organized folder not configured")?;

    let source_path = PathBuf::from(&file_path);
    if !source_path.exists() {
        return Err("Source file does not exist".to_string());
    }

    let filename = source_path
        .file_name()
        .and_then(|n| n.to_str())
        .ok_or("Invalid filename")?;

    // Build new destination path with weekday folder name
    let date = NaiveDate::from_ymd_opt(new_year, new_month, new_day)
        .ok_or("Invalid date")?
        .and_hms_opt(12, 0, 0)
        .ok_or("Invalid time")?;
    let date_utc = Utc.from_utc_datetime(&date);
    let day_folder = format_day_folder(&date_utc);

    let dest_dir = organized_folder
        .join(new_year.to_string())
        .join(month_name(new_month))
        .join(day_folder);

    fs::create_dir_all(&dest_dir).map_err(|e| format!("Failed to create directory: {}", e))?;

    let dest_path = dest_dir.join(filename);
    let final_dest = get_unique_path(&dest_path);

    // Move the file
    fs::rename(&source_path, &final_dest)
        .or_else(|_| {
            fs::copy(&source_path, &final_dest)?;
            fs::remove_file(&source_path)
        })
        .map_err(|e| format!("Failed to move file: {}", e))?;

    // Clean up empty directories in old location
    if let Some(parent) = source_path.parent() {
        cleanup_empty_directories(parent, &organized_folder);
    }

    Ok(())
}

fn determine_file_date(file: &MediaFile) -> DateTime<Utc> {
    // Priority: captured_at > EXIF > filename > file_created
    file.captured_at
        .or_else(|| extract_exif_date(&file.path))
        .or_else(|| extract_date_from_filename(&file.filename))
        .unwrap_or(file.file_created)
}

fn get_unique_path(path: &PathBuf) -> PathBuf {
    if !path.exists() {
        return path.clone();
    }

    let stem = path.file_stem().and_then(|s| s.to_str()).unwrap_or("file");
    let ext = path.extension().and_then(|e| e.to_str()).unwrap_or("");
    let parent = path.parent().unwrap_or(path);

    let mut counter = 1;
    loop {
        let new_name = if ext.is_empty() {
            format!("{}_{}", stem, counter)
        } else {
            format!("{}_{}.{}", stem, counter, ext)
        };

        let new_path = parent.join(new_name);
        if !new_path.exists() {
            return new_path;
        }
        counter += 1;
    }
}

fn cleanup_empty_directories(dir: &std::path::Path, root: &PathBuf) {
    // Don't delete at or above the root
    if dir == root.as_path() || !dir.starts_with(root) {
        return;
    }

    // Check if directory is empty
    if let Ok(mut entries) = fs::read_dir(dir) {
        if entries.next().is_none() {
            // Directory is empty, try to remove it
            if fs::remove_dir(dir).is_ok() {
                // Recurse to parent
                if let Some(parent) = dir.parent() {
                    cleanup_empty_directories(parent, root);
                }
            }
        }
    }
}
