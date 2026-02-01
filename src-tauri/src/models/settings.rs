use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    pub source_folder: Option<PathBuf>,
    pub organized_folder: Option<PathBuf>,
    pub supported_video_extensions: Vec<String>,
    pub supported_photo_extensions: Vec<String>,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            source_folder: None,
            organized_folder: None,
            supported_video_extensions: vec![
                "mp4".to_string(),
                "mov".to_string(),
                "avi".to_string(),
                "mkv".to_string(),
                "webm".to_string(),
                "m4v".to_string(),
            ],
            supported_photo_extensions: vec![
                "jpg".to_string(),
                "jpeg".to_string(),
                "png".to_string(),
                "heic".to_string(),
                "heif".to_string(),
                "webp".to_string(),
                "gif".to_string(),
            ],
        }
    }
}
