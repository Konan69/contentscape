import { useState, useEffect, useCallback } from 'react';
import { Store } from '@tauri-apps/plugin-store';
import type { AppSettings } from '../lib/types';
import {
  getSettings as getTauriSettings,
  saveSettings as saveTauriSettings,
  selectFolder,
} from '../lib/tauri';

const STORE_KEY = 'settings';

const defaultSettings: AppSettings = {
  sourceFolder: null,
  organizedFolder: null,
  supportedVideoExtensions: ['mp4', 'mov', 'avi', 'mkv', 'webm', 'm4v'],
  supportedPhotoExtensions: ['jpg', 'jpeg', 'png', 'heic', 'heif', 'webp', 'gif'],
};

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState<Store | null>(null);

  // Initialize store and load settings
  useEffect(() => {
    async function init() {
      try {
        const storeInstance = await Store.load('settings.json');
        setStore(storeInstance);

        // Try to load from store first
        const savedSettings = await storeInstance.get<AppSettings>(STORE_KEY);
        if (savedSettings) {
          setSettings(savedSettings);
          // Sync to Tauri state
          await saveTauriSettings(savedSettings);
        } else {
          // Get from Tauri state (defaults)
          const tauriSettings = await getTauriSettings();
          setSettings(tauriSettings);
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const updateSettings = useCallback(
    async (updates: Partial<AppSettings>) => {
      const newSettings = { ...settings, ...updates };
      setSettings(newSettings);

      try {
        // Save to both store and Tauri state
        if (store) {
          await store.set(STORE_KEY, newSettings);
          await store.save();
        }
        await saveTauriSettings(newSettings);
      } catch (error) {
        console.error('Failed to save settings:', error);
      }
    },
    [settings, store]
  );

  const selectSourceFolder = useCallback(async () => {
    const folder = await selectFolder();
    if (folder) {
      await updateSettings({ sourceFolder: folder });
    }
    return folder;
  }, [updateSettings]);

  const selectOrganizedFolder = useCallback(async () => {
    const folder = await selectFolder();
    if (folder) {
      await updateSettings({ organizedFolder: folder });
    }
    return folder;
  }, [updateSettings]);

  const isConfigured = settings.sourceFolder !== null && settings.organizedFolder !== null;

  return {
    settings,
    loading,
    updateSettings,
    selectSourceFolder,
    selectOrganizedFolder,
    isConfigured,
  };
}
