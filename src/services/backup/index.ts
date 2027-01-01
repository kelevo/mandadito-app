import type { BackupStoragePort } from './BackupStoragePort';
import { DEFAULT_DRIVE_FOLDER_NAME, LocalBackupAdapter } from './LocalBackupAdapter';

export type { BackupStoragePort, BackupSyncResult } from './BackupStoragePort';
export { DEFAULT_DRIVE_FOLDER_NAME, LocalBackupAdapter };

let activeBackupAdapter: BackupStoragePort = new LocalBackupAdapter(DEFAULT_DRIVE_FOLDER_NAME);

export function getBackupStoragePort(): BackupStoragePort {
  return activeBackupAdapter;
}

export function setBackupStoragePort(adapter: BackupStoragePort): void {
  activeBackupAdapter = adapter;
}
