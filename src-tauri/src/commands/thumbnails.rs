use base64::{engine::general_purpose::STANDARD as BASE64, Engine as _};
use image::imageops::FilterType;
use image::ImageReader;
use std::io::Cursor;
use std::path::PathBuf;

const THUMBNAIL_SIZE: u32 = 300;

#[tauri::command]
pub async fn get_thumbnail(file_path: String, is_video: bool) -> Result<String, String> {
    let path = PathBuf::from(&file_path);

    if !path.exists() {
        return Err("File does not exist".to_string());
    }

    if is_video {
        // For videos, return a placeholder or first frame extraction
        // Full video thumbnail extraction requires ffmpeg
        // Return a placeholder data URL for now
        return Ok(create_video_placeholder());
    }

    // For images, generate a thumbnail
    generate_image_thumbnail(&path)
}

fn generate_image_thumbnail(path: &PathBuf) -> Result<String, String> {
    let img = ImageReader::open(path)
        .map_err(|e| format!("Failed to open image: {}", e))?
        .decode()
        .map_err(|e| format!("Failed to decode image: {}", e))?;

    // Resize maintaining aspect ratio
    let thumbnail = img.resize(THUMBNAIL_SIZE, THUMBNAIL_SIZE, FilterType::Triangle);

    // Encode to JPEG
    let mut buffer = Cursor::new(Vec::new());
    thumbnail
        .write_to(&mut buffer, image::ImageFormat::Jpeg)
        .map_err(|e| format!("Failed to encode thumbnail: {}", e))?;

    // Convert to base64 data URL
    let base64_data = BASE64.encode(buffer.into_inner());
    Ok(format!("data:image/jpeg;base64,{}", base64_data))
}

fn create_video_placeholder() -> String {
    // Simple SVG placeholder for video files
    // Using plain string to avoid raw string literal issues with # in hex colors
    let svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\" fill=\"none\">\
        <rect width=\"100\" height=\"100\" fill=\"%23EDE9E3\"/>\
        <circle cx=\"50\" cy=\"50\" r=\"20\" fill=\"%23D4A574\"/>\
        <polygon points=\"45,40 45,60 65,50\" fill=\"%23FAFAF9\"/>\
    </svg>";

    let base64_data = BASE64.encode(svg.as_bytes());
    format!("data:image/svg+xml;base64,{}", base64_data)
}

#[tauri::command]
pub async fn get_thumbnail_batch(
    files: Vec<(String, bool)>,
) -> Result<Vec<(String, String)>, String> {
    let mut results = Vec::new();

    for (path, is_video) in files {
        match get_thumbnail(path.clone(), is_video).await {
            Ok(thumbnail) => results.push((path, thumbnail)),
            Err(_) => results.push((path, create_video_placeholder())),
        }
    }

    Ok(results)
}
