import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  DEFAULT_DRIVE_FOLDER_NAME,
  getBackupStoragePort,
  LocalBackupAdapter,
} from '../services/backup';
import type { ThemeMode } from '../types/mandadito';

interface SettingsState {
  userName: string;
  themeMode: ThemeMode;
  driveBackupEnabled: boolean;
  driveFolderName: string;
  connectedDriveEmail: string | null;
  knownDriveFolders: string[];
  setThemeMode: (mode: ThemeMode) => void;
  setDriveBackupEnabled: (enabled: boolean) => void;
  setDriveFolderName: (folderName: string) => void;
  setConnectedDriveEmail: (email: string | null) => void;
  registerDriveFolder: (folderName: string) => void;
  setUserName: (name: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      userName: 'Elizabeth',
      themeMode: 'light',
      driveBackupEnabled: false,
      driveFolderName: DEFAULT_DRIVE_FOLDER_NAME,
      connectedDriveEmail: null,
      knownDriveFolders: [],

      setThemeMode: (themeMode) => set({ themeMode }),

      setDriveBackupEnabled: (driveBackupEnabled) => set({ driveBackupEnabled }),

      setDriveFolderName: (driveFolderName) => {
        getBackupStoragePort().setFolderName(driveFolderName);
        set({ driveFolderName });
      },

      setConnectedDriveEmail: (connectedDriveEmail) => set({ connectedDriveEmail }),

      registerDriveFolder: (folderName) => {
        const trimmed = folderName.trim();
        if (!trimmed) {
          return;
        }
        const normalized = trimmed.toLocaleLowerCase();
        const current = get().knownDriveFolders;
        const alreadyExists = current.some((f) => f.trim().toLocaleLowerCase() === normalized);
        if (!alreadyExists) {
          set({ knownDriveFolders: [...current, trimmed] });
        }
      },

      setUserName: (userName) => set({ userName }),
    }),
    {
      name: 'mandadito-settings-v1',
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      migrate: (persistedState) => {
        const state = (persistedState ?? {}) as Partial<SettingsState>;
        return {
          userName: state.userName ?? 'Elizabeth',
          themeMode: state.themeMode ?? 'light',
          driveBackupEnabled: state.driveBackupEnabled ?? false,
          driveFolderName: state.driveFolderName ?? DEFAULT_DRIVE_FOLDER_NAME,
          connectedDriveEmail: state.connectedDriveEmail ?? null,
          knownDriveFolders: Array.isArray(state.knownDriveFolders)
            ? state.knownDriveFolders
            : [],
        };
      },
      onRehydrateStorage: () => (state) => {
        if (!state) {
          return;
        }
        const port = getBackupStoragePort();
        if (state.driveFolderName) {
          port.setFolderName(state.driveFolderName);
        }
        if (port instanceof LocalBackupAdapter) {
          port.hydrateKnownFolders(state.knownDriveFolders ?? []);
          if (state.driveBackupEnabled && state.connectedDriveEmail) {
            port.hydrateConnectedAccount(state.connectedDriveEmail);
          }
        }
      },
    }
  )
);
