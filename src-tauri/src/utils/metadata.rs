use chrono::{DateTime, NaiveDate, NaiveDateTime, TimeZone, Utc};
use std::fs::File;
use std::io::BufReader;
use std::path::Path;

/// Extract date from EXIF metadata for photos
pub fn extract_exif_date(path: &Path) -> Option<DateTime<Utc>> {
    let file = File::open(path).ok()?;
    let mut reader = BufReader::new(file);

    let exif = exif::Reader::new()
        .read_from_container(&mut reader)
        .ok()?;

    // Try DateTimeOriginal first, then DateTime
    let date_field = exif
        .get_field(exif::Tag::DateTimeOriginal, exif::In::PRIMARY)
        .or_else(|| exif.get_field(exif::Tag::DateTime, exif::In::PRIMARY))?;

    let date_str = date_field.display_value().to_string();
    parse_exif_datetime(&date_str)
}

fn parse_exif_datetime(s: &str) -> Option<DateTime<Utc>> {
    // EXIF format: "2024:01:15 14:30:00" or "2024-01-15 14:30:00"
    let cleaned = s.replace(':', "-").replace(' ', "T");

    // Try parsing as full datetime
    if let Ok(dt) = NaiveDateTime::parse_from_str(&cleaned, "%Y-%m-%dT%H-%M-%S") {
        return Some(Utc.from_utc_datetime(&dt));
    }

    // Try original format
    if let Ok(dt) = NaiveDateTime::parse_from_str(s, "%Y:%m:%d %H:%M:%S") {
        return Some(Utc.from_utc_datetime(&dt));
    }

    None
}

/// Parse date from common filename patterns
pub fn extract_date_from_filename(filename: &str) -> Option<DateTime<Utc>> {
    // Common patterns:
    // VID_20240115_123456
    // IMG_20240115_093045
    // 2024-01-15_14-30-00
    // 20240115
    // Screenshot_20240115-123456

    // Pattern: *_YYYYMMDD_* or *_YYYYMMDD-*
    if let Some(date) = try_extract_yyyymmdd(filename) {
        return Some(date);
    }

    // Pattern: YYYY-MM-DD
    if let Some(date) = try_extract_yyyy_mm_dd(filename) {
        return Some(date);
    }

    None
}

fn try_extract_yyyymmdd(s: &str) -> Option<DateTime<Utc>> {
    // Look for 8-digit sequences that could be YYYYMMDD
    let digits: String = s.chars().filter(|c| c.is_ascii_digit()).collect();

    if digits.len() >= 8 {
        // Try to find YYYYMMDD pattern
        for i in 0..=digits.len().saturating_sub(8) {
            let chunk = &digits[i..i + 8];
            if let Some(date) = parse_yyyymmdd(chunk) {
                return Some(date);
            }
        }
    }

    None
}

fn parse_yyyymmdd(s: &str) -> Option<DateTime<Utc>> {
    if s.len() != 8 {
        return None;
    }

    let year: i32 = s[0..4].parse().ok()?;
    let month: u32 = s[4..6].parse().ok()?;
    let day: u32 = s[6..8].parse().ok()?;

    // Validate ranges
    if !(2000..=2100).contains(&year) || !(1..=12).contains(&month) || !(1..=31).contains(&day) {
        return None;
    }

    NaiveDate::from_ymd_opt(year, month, day)
        .map(|d| d.and_hms_opt(12, 0, 0).unwrap())
        .map(|dt| Utc.from_utc_datetime(&dt))
}

fn try_extract_yyyy_mm_dd(s: &str) -> Option<DateTime<Utc>> {
    // Look for YYYY-MM-DD pattern
    for part in s.split(|c: char| !c.is_ascii_digit() && c != '-') {
        if part.len() == 10 && part.chars().nth(4) == Some('-') && part.chars().nth(7) == Some('-')
        {
            if let Ok(date) = NaiveDate::parse_from_str(part, "%Y-%m-%d") {
                return Some(Utc.from_utc_datetime(&date.and_hms_opt(12, 0, 0).unwrap()));
            }
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_filename_parsing() {
        assert!(extract_date_from_filename("VID_20240115_123456.mp4").is_some());
        assert!(extract_date_from_filename("IMG_20240115_093045.jpg").is_some());
        assert!(extract_date_from_filename("2024-01-15_workout.mp4").is_some());
    }
}
