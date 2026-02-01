use crate::commands::settings::AppState;
use crate::models::{
    DayContent, MediaFile, MediaType, MonthContent, OrganizedContent, YearContent,
};
use crate::utils::{
    extract_date_from_filename, extract_exif_date, get_extension, is_photo_extension,
    is_video_extension, month_name, parse_day_folder,
};
use chrono::{DateTime, Utc};
use std::collections::BTreeMap;
use std::fs;
use std::path::PathBuf;
use tauri::State;
use uuid::Uuid;

#[tauri::command]
pub async fn scan_source_folder(state: State<'_, AppState>) -> Result<Vec<MediaFile>, String> {
    let settings = state.settings.lock().map_err(|e| e.to_string())?.clone();

    let source = settings
        .source_folder
        .ok_or("Source folder not configured")?;

    if !source.exists() {
        return Err("Source folder does not exist".to_string());
    }

    let mut files = Vec::new();
    scan_directory_recursive(
        &source,
        &mut files,
        &settings.supported_video_extensions,
        &settings.supported_photo_extensions,
        false,
    )?;

    Ok(files)
}

#[tauri::command]
pub async fn scan_organized_folder(
    state: State<'_, AppState>,
) -> Result<OrganizedContent, String> {
    let settings = state.settings.lock().map_err(|e| e.to_string())?.clone();

    let organized = settings
        .organized_folder
        .ok_or("Organized folder not configured")?;

    if !organized.exists() {
        return Ok(OrganizedContent { years: vec![] });
    }

    let mut year_map: BTreeMap<i32, BTreeMap<u32, BTreeMap<u32, Vec<MediaFile>>>> = BTreeMap::new();

    // Walk through Year/Month/Day structure
    if let Ok(year_entries) = fs::read_dir(&organized) {
        for year_entry in year_entries.flatten() {
            if let Ok(year_str) = year_entry.file_name().into_string() {
                if let Ok(year) = year_str.parse::<i32>() {
                    let year_path = year_entry.path();
                    if year_path.is_dir() {
                        let month_map = year_map.entry(year).or_default();
                        scan_year_directory(
                            &year_path,
                            month_map,
                            &settings.supported_video_extensions,
                            &settings.supported_photo_extensions,
                        )?;
                    }
                }
            }
        }
    }

    // Convert to OrganizedContent structure
    let years: Vec<YearContent> = year_map
        .into_iter()
        .rev() // Most recent first
        .map(|(year, months)| YearContent {
            year,
            months: months
                .into_iter()
                .map(|(month, days)| MonthContent {
                    month,
                    month_name: month_name(month).to_string(),
                    days: days
                        .into_iter()
                        .map(|(day, files)| DayContent {
                            day,
                            file_count: files.len(),
                            files,
                        })
                        .collect(),
                })
                .collect(),
        })
        .collect();

    Ok(OrganizedContent { years })
}

#[tauri::command]
pub async fn get_files_for_date(
    state: State<'_, AppState>,
    year: i32,
    month: u32,
    day: u32,
) -> Result<Vec<MediaFile>, String> {
    let settings = state.settings.lock().map_err(|e| e.to_string())?.clone();

    let organized = settings
        .organized_folder
        .ok_or("Organized folder not configured")?;

    // Find the day folder by scanning the month directory
    // since folder names are like "Friday 31st" not just "31"
    let month_path = organized
        .join(year.to_string())
        .join(month_name(month));

    if !month_path.exists() {
        return Ok(vec![]);
    }

    // Find the folder that matches this day number
    let mut day_path: Option<PathBuf> = None;
    if let Ok(entries) = fs::read_dir(&month_path) {
        for entry in entries.flatten() {
            let folder_name = entry.file_name().into_string().unwrap_or_default();
            if let Some(parsed_day) = parse_day_folder(&folder_name) {
                if parsed_day == day && entry.path().is_dir() {
                    day_path = Some(entry.path());
                    break;
                }
            }
        }
    }

    let day_path = match day_path {
        Some(p) => p,
        None => return Ok(vec![]),
    };

    let mut files = Vec::new();
    scan_directory_recursive(
        &day_path,
        &mut files,
        &settings.supported_video_extensions,
        &settings.supported_photo_extensions,
        true,
    )?;

    Ok(files)
}

fn scan_year_directory(
    year_path: &PathBuf,
    month_map: &mut BTreeMap<u32, BTreeMap<u32, Vec<MediaFile>>>,
    video_ext: &[String],
    photo_ext: &[String],
) -> Result<(), String> {
    if let Ok(month_entries) = fs::read_dir(year_path) {
        for month_entry in month_entries.flatten() {
            let month_name_str = month_entry.file_name().into_string().unwrap_or_default();
            if let Some(month_num) = month_name_to_number(&month_name_str) {
                let month_path = month_entry.path();
                if month_path.is_dir() {
                    let day_map = month_map.entry(month_num).or_default();
                    scan_month_directory(&month_path, day_map, video_ext, photo_ext)?;
                }
            }
        }
    }
    Ok(())
}

fn scan_month_directory(
    month_path: &PathBuf,
    day_map: &mut BTreeMap<u32, Vec<MediaFile>>,
    video_ext: &[String],
    photo_ext: &[String],
) -> Result<(), String> {
    if let Ok(day_entries) = fs::read_dir(month_path) {
        for day_entry in day_entries.flatten() {
            let day_folder_name = day_entry.file_name().into_string().unwrap_or_default();
            // Parse folder names like "Friday 31st" or legacy "31"
            let day = parse_day_folder(&day_folder_name)
                .or_else(|| day_folder_name.parse::<u32>().ok());

            if let Some(day) = day {
                let day_path = day_entry.path();
                if day_path.is_dir() {
                    let files = day_map.entry(day).or_default();
                    scan_directory_recursive(&day_path, files, video_ext, photo_ext, true)?;
                }
            }
        }
    }
    Ok(())
}

fn scan_directory_recursive(
    dir: &PathBuf,
    files: &mut Vec<MediaFile>,
    video_ext: &[String],
    photo_ext: &[String],
    organized: bool,
) -> Result<(), String> {
    let entries = fs::read_dir(dir).map_err(|e| e.to_string())?;

    for entry in entries.flatten() {
        let path = entry.path();

        if path.is_dir() {
            // Don't recurse into subdirectories for source folder scanning
            // to avoid picking up already organized content
            if !organized {
                continue;
            }
        }

        if path.is_file() {
            if let Some(ext) = get_extension(&path) {
                let is_video = is_video_extension(&ext, video_ext);
                let is_photo = is_photo_extension(&ext, photo_ext);

                if is_video || is_photo {
                    if let Ok(media_file) = create_media_file(&path, is_video, organized) {
                        files.push(media_file);
                    }
                }
            }
        }
    }

    Ok(())
}

fn create_media_file(
    path: &PathBuf,
    is_video: bool,
    organized: bool,
) -> Result<MediaFile, String> {
    let metadata = fs::metadata(path).map_err(|e| e.to_string())?;
    let filename = path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("unknown")
        .to_string();

    let file_created: DateTime<Utc> = metadata
        .created()
        .map(|t| t.into())
        .unwrap_or_else(|_| Utc::now());
    let file_modified: DateTime<Utc> = metadata
        .modified()
        .map(|t| t.into())
        .unwrap_or_else(|_| Utc::now());

    // Try to extract capture date
    let captured_at = if is_video {
        // For videos, try filename first, then fall back to file dates
        extract_date_from_filename(&filename)
    } else {
        // For photos, try EXIF first
        extract_exif_date(path)
            .or_else(|| extract_date_from_filename(&filename))
    };

    Ok(MediaFile {
        id: Uuid::new_v4().to_string(),
        path: path.clone(),
        filename,
        media_type: if is_video {
            MediaType::Video
        } else {
            MediaType::Photo
        },
        size_bytes: metadata.len(),
        captured_at,
        file_created,
        file_modified,
        organized,
        thumbnail_path: None,
    })
}

fn month_name_to_number(name: &str) -> Option<u32> {
    match name.to_lowercase().as_str() {
        "january" => Some(1),
        "february" => Some(2),
        "march" => Some(3),
        "april" => Some(4),
        "may" => Some(5),
        "june" => Some(6),
        "july" => Some(7),
        "august" => Some(8),
        "september" => Some(9),
        "october" => Some(10),
        "november" => Some(11),
        "december" => Some(12),
        _ => None,
    }
}
