use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum MediaType {
    Video,
    Photo,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaFile {
    pub id: String,
    pub path: PathBuf,
    pub filename: String,
    pub media_type: MediaType,
    pub size_bytes: u64,
    pub captured_at: Option<DateTime<Utc>>,
    pub file_created: DateTime<Utc>,
    pub file_modified: DateTime<Utc>,
    pub organized: bool,
    pub thumbnail_path: Option<PathBuf>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OrganizedContent {
    pub years: Vec<YearContent>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct YearContent {
    pub year: i32,
    pub months: Vec<MonthContent>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MonthContent {
    pub month: u32,
    pub month_name: String,
    pub days: Vec<DayContent>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DayContent {
    pub day: u32,
    pub file_count: usize,
    pub files: Vec<MediaFile>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OrganizeResult {
    pub total_files: usize,
    pub organized_count: usize,
    pub failed_count: usize,
    pub errors: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OrganizeProgress {
    pub current: usize,
    pub total: usize,
    pub current_file: String,
    pub status: String,
}
