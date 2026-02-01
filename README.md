# ContentScape

A cross-platform desktop app for automatically organizing photos and videos into a clean Year/Month/Day folder structure.

![Tauri](https://img.shields.io/badge/Tauri-v2-blue) ![React](https://img.shields.io/badge/React-19-61dafb) ![Rust](https://img.shields.io/badge/Rust-orange)

## Features

- **Automatic Organization** - Organizes media files based on EXIF metadata, filename patterns, or file dates
- **Smart Date Detection** - Extracts dates from EXIF data, filenames like `VID_20240115_123456.mp4`, or falls back to file timestamps
- **Inbox System** - Separate view for unorganized files waiting to be sorted
- **Browse by Date** - Navigate your organized media through a Year > Month > Day hierarchy
- **Grid & List Views** - Toggle between thumbnail grid and detailed list views
- **In-App Playback** - View photos and play videos without leaving the app
- **Date Reassignment** - Easily move files to a different date if auto-detection was wrong
- **Cross-Platform** - Works on macOS and Windows

## Folder Structure

Files are organized into human-readable folders:

```
Organized/
├── 2024/
│   ├── January/
│   │   ├── Friday 31st/
│   │   │   ├── VID_20240131_123456.mp4
│   │   │   └── IMG_20240131_093045.jpg
│   │   ├── Saturday 1st/
│   │   └── ...
│   ├── February/
│   └── ...
└── 2025/
```

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4
- **Backend**: Rust, Tauri v2
- **Plugins**: tauri-plugin-fs, tauri-plugin-dialog, tauri-plugin-store

## Development

### Prerequisites

- [Bun](https://bun.sh/) (or npm/yarn)
- [Rust](https://rustup.rs/)
- [Tauri CLI](https://tauri.app/v1/guides/getting-started/prerequisites)

### Setup

```bash
# Install dependencies
bun install

# Run in development mode
bun run tauri dev

# Build for production
bun run tauri build
```

## License

MIT
