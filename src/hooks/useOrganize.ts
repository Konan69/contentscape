import { useState, useCallback } from 'react';
import type { MediaFile, OrganizeProgress, OrganizeResult } from '../lib/types';
import { organizeFiles as organizeFilesApi, reassignFile as reassignFileApi } from '../lib/tauri';

export function useOrganize() {
  const [organizing, setOrganizing] = useState(false);
  const [progress, setProgress] = useState<OrganizeProgress | null>(null);
  const [result, setResult] = useState<OrganizeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const organizeFiles = useCallback(async (files: MediaFile[]) => {
    if (files.length === 0) {
      setError('No files to organize');
      return null;
    }

    setOrganizing(true);
    setProgress(null);
    setResult(null);
    setError(null);

    try {
      const organizeResult = await organizeFilesApi(files, (progressUpdate) => {
        setProgress(progressUpdate);
      });
      setResult(organizeResult);
      return organizeResult;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Organization failed';
      setError(errorMessage);
      return null;
    } finally {
      setOrganizing(false);
    }
  }, []);

  const reassignFile = useCallback(
    async (filePath: string, year: number, month: number, day: number) => {
      setError(null);
      try {
        await reassignFileApi(filePath, year, month, day);
        return true;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Reassignment failed';
        setError(errorMessage);
        return false;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setOrganizing(false);
    setProgress(null);
    setResult(null);
    setError(null);
  }, []);

  return {
    organizing,
    progress,
    result,
    error,
    organizeFiles,
    reassignFile,
    reset,
  };
}
