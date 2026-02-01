import { useState, useCallback } from 'react';
import type { MediaFile, OrganizedContent } from '../lib/types';
import {
  scanSourceFolder,
  scanOrganizedFolder,
  getFilesForDate,
  getThumbnail,
} from '../lib/tauri';

export function useMediaFiles() {
  const [inboxFiles, setInboxFiles] = useState<MediaFile[]>([]);
  const [organizedContent, setOrganizedContent] = useState<OrganizedContent>({ years: [] });
  const [selectedDayFiles, setSelectedDayFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [thumbnails, setThumbnails] = useState<Map<string, string>>(new Map());

  const loadInboxFiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const files = await scanSourceFolder();
      setInboxFiles(files);
      // Load thumbnails for the files
      loadThumbnailsForFiles(files);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scan source folder');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadOrganizedContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const content = await scanOrganizedFolder();
      setOrganizedContent(content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scan organized folder');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadFilesForDate = useCallback(async (year: number, month: number, day: number) => {
    setLoading(true);
    setError(null);
    try {
      const files = await getFilesForDate(year, month, day);
      setSelectedDayFiles(files);
      loadThumbnailsForFiles(files);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load files for date');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadThumbnailsForFiles = useCallback(async (files: MediaFile[]) => {
    // Load thumbnails in batches to avoid overwhelming the system
    const batchSize = 10;
    for (let i = 0; i < files.length; i += batchSize) {
      const batch = files.slice(i, i + batchSize);
      const promises = batch.map(async (file) => {
        if (!thumbnails.has(file.path)) {
          try {
            const thumbnail = await getThumbnail(file.path, file.mediaType === 'video');
            return { path: file.path, thumbnail };
          } catch {
            return null;
          }
        }
        return null;
      });

      const results = await Promise.all(promises);
      const newThumbnails = new Map(thumbnails);
      results.forEach((result) => {
        if (result) {
          newThumbnails.set(result.path, result.thumbnail);
        }
      });
      setThumbnails(newThumbnails);
    }
  }, [thumbnails]);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadInboxFiles(), loadOrganizedContent()]);
  }, [loadInboxFiles, loadOrganizedContent]);

  return {
    inboxFiles,
    organizedContent,
    selectedDayFiles,
    loading,
    error,
    thumbnails,
    loadInboxFiles,
    loadOrganizedContent,
    loadFilesForDate,
    refreshAll,
    setSelectedDayFiles,
  };
}
