import { invoke, Channel } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import type {
  AppSettings,
  MediaFile,
  OrganizedContent,
  OrganizeProgress,
  OrganizeResult,
} from './types';

// Settings
export async function getSettings(): Promise<AppSettings> {
  return invoke('get_settings');
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  return invoke('save_settings', { settings });
}

export async function selectFolder(): Promise<string | null> {
  const result = await open({
    directory: true,
    multiple: false,
    title: 'Select Folder',
  });
  return result as string | null;
}

// File Scanning
export async function scanSourceFolder(): Promise<MediaFile[]> {
  return invoke('scan_source_folder');
}

export async function scanOrganizedFolder(): Promise<OrganizedContent> {
  return invoke('scan_organized_folder');
}

export async function getFilesForDate(
  year: number,
  month: number,
  day: number
): Promise<MediaFile[]> {
  return invoke('get_files_for_date', { year, month, day });
}

// Organization
export async function organizeFiles(
  files: MediaFile[],
  onProgress: (progress: OrganizeProgress) => void
): Promise<OrganizeResult> {
  const channel = new Channel<OrganizeProgress>();
  channel.onmessage = onProgress;

  return invoke('organize_files', {
    files,
    onProgress: channel,
  });
}

export async function reassignFile(
  filePath: string,
  newYear: number,
  newMonth: number,
  newDay: number
): Promise<void> {
  return invoke('reassign_file', {
    filePath,
    newYear,
    newMonth,
    newDay,
  });
}

// Thumbnails
export async function getThumbnail(
  filePath: string,
  isVideo: boolean
): Promise<string> {
  return invoke('get_thumbnail', { filePath, isVideo });
}

export async function getThumbnailBatch(
  files: Array<[string, boolean]>
): Promise<Array<[string, string]>> {
  return invoke('get_thumbnail_batch', { files });
}

// Utility functions
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatDate(dateString: string | null): string {
  if (!dateString) return 'Unknown date';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(dateString: string | null): string {
  if (!dateString) return 'Unknown';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
