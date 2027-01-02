import type { BackupStoragePort } from './BackupStoragePort';
import {
  getGoogleOAuthClientConfig,
  GoogleDriveBackupAdapter,
  resolveGoogleClientId,
} from './GoogleDriveBackupAdapter';
import { DEFAULT_DRIVE_FOLDER_NAME, LocalBackupAdapter } from './LocalBackupAdapter';

export type {
  BackupStoragePort,
  BackupSyncResult,
  ConnectedDriveAccount,
  DriveAuthResult,
} from './BackupStoragePort';
export {
  DEFAULT_DRIVE_FOLDER_NAME,
  getGoogleOAuthClientConfig,
  GoogleDriveBackupAdapter,
  LocalBackupAdapter,
  resolveGoogleClientId,
};

function createDefaultBackupAdapter(): BackupStoragePort {
  const oauthConfig = getGoogleOAuthClientConfig();
  if (resolveGoogleClientId(oauthConfig)) {
    return new GoogleDriveBackupAdapter(oauthConfig, DEFAULT_DRIVE_FOLDER_NAME);
  }
  return new LocalBackupAdapter(DEFAULT_DRIVE_FOLDER_NAME);
}

let activeBackupAdapter: BackupStoragePort = createDefaultBackupAdapter();

export function getBackupStoragePort(): BackupStoragePort {
  return activeBackupAdapter;
}

export function setBackupStoragePort(adapter: BackupStoragePort): void {
  activeBackupAdapter = adapter;
}
