use chrono::{DateTime, Datelike, Utc};
use std::path::PathBuf;

const MONTH_NAMES: [&str; 12] = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

const WEEKDAY_NAMES: [&str; 7] = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];

/// Get month name from month number (1-12)
pub fn month_name(month: u32) -> &'static str {
    MONTH_NAMES.get(month.saturating_sub(1) as usize).unwrap_or(&"Unknown")
}

/// Get weekday name from weekday number (0=Sunday, 6=Saturday)
pub fn weekday_name(weekday: u32) -> &'static str {
    WEEKDAY_NAMES.get(weekday as usize).unwrap_or(&"Unknown")
}

/// Get ordinal suffix for a day number
fn ordinal_suffix(day: u32) -> &'static str {
    if day > 3 && day < 21 {
        return "th";
    }
    match day % 10 {
        1 => "st",
        2 => "nd",
        3 => "rd",
        _ => "th",
    }
}

/// Format day as "Friday 31st"
pub fn format_day_folder(date: &DateTime<Utc>) -> String {
    let weekday = date.weekday().num_days_from_sunday();
    let day = date.day();
    let suffix = ordinal_suffix(day);
    format!("{} {}{}", weekday_name(weekday), day, suffix)
}

/// Generate the organized path for a file based on its date
/// Structure: organized_root/YYYY/Month/Weekday Dayth/filename
pub fn generate_organized_path(
    organized_root: &PathBuf,
    date: &DateTime<Utc>,
    filename: &str,
) -> PathBuf {
    let year = date.year().to_string();
    let month = month_name(date.month());
    let day_folder = format_day_folder(date);

    organized_root.join(year).join(month).join(day_folder).join(filename)
}

/// Parse a day folder name like "Friday 31st" back to day number
pub fn parse_day_folder(folder_name: &str) -> Option<u32> {
    // Extract the number from strings like "Friday 31st", "Monday 1st", etc.
    let digits: String = folder_name.chars().filter(|c| c.is_ascii_digit()).collect();
    digits.parse().ok()
}

/// Check if a file extension is a supported video format
pub fn is_video_extension(ext: &str, supported: &[String]) -> bool {
    let ext_lower = ext.to_lowercase();
    supported.iter().any(|s| s.to_lowercase() == ext_lower)
}

/// Check if a file extension is a supported photo format
pub fn is_photo_extension(ext: &str, supported: &[String]) -> bool {
    let ext_lower = ext.to_lowercase();
    supported.iter().any(|s| s.to_lowercase() == ext_lower)
}

/// Get file extension from path
pub fn get_extension(path: &std::path::Path) -> Option<String> {
    path.extension()
        .and_then(|e| e.to_str())
        .map(|s| s.to_lowercase())
}
