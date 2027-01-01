import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_DRIVE_FOLDER_NAME, getBackupStoragePort } from '../services/backup';
import type { ThemeMode } from '../types/mandadito';

interface SettingsState {
  userName: string;
  themeMode: ThemeMode;
  driveBackupEnabled: boolean;
  driveFolderName: string;
  setThemeMode: (mode: ThemeMode) => void;
  setDriveBackupEnabled: (enabled: boolean) => void;
  setDriveFolderName: (folderName: string) => void;
  setUserName: (name: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      userName: 'Elizabeth',
      themeMode: 'light',
      driveBackupEnabled: false,
      driveFolderName: DEFAULT_DRIVE_FOLDER_NAME,

      setThemeMode: (themeMode) => set({ themeMode }),

      setDriveBackupEnabled: (driveBackupEnabled) => set({ driveBackupEnabled }),

      setDriveFolderName: (driveFolderName) => {
        getBackupStoragePort().setFolderName(driveFolderName);
        set({ driveFolderName });
      },

      setUserName: (userName) => set({ userName }),
    }),
    {
      name: 'mandadito-settings-v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state?.driveFolderName) {
          getBackupStoragePort().setFolderName(state.driveFolderName);
        }
      },
    }
  )
);
