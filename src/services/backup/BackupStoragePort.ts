import type { BackupSnapshot } from '../../types/mandadito';

export interface BackupSyncResult {
  success: boolean;
  syncedAt: string;
  mode: 'local-stub' | 'google-drive';
  message?: string;
}

export interface ConnectedDriveAccount {
  email: string;
  displayName?: string;
  connectedAt: string;
}

export type DriveAuthResult =
  | { status: 'granted'; account: ConnectedDriveAccount }
  | { status: 'cancelled' }
  | { status: 'error'; message: string };

/**
 * Puerto desacoplado para autenticación, gestión de carpeta y respaldo
 * de datos/recetas de Mandadito. Permite intercambiar el adaptador local
 * por Google Drive (o mocks en tests) sin modificar stores ni UI.
 */
export interface BackupStoragePort {
  readonly mode: 'local-stub' | 'google-drive';
  isAvailable(): Promise<boolean>;
  getFolderName(): string;
  setFolderName(folderName: string): void;
  getConnectedAccount(): Promise<ConnectedDriveAccount | null>;
  signInAndRequestDriveAccess(): Promise<DriveAuthResult>;
  signOutAndRevoke(): Promise<void>;
  folderExists(folderName: string): Promise<boolean>;
  clearAndPrepareFolder(folderName: string): Promise<void>;
  syncSnapshot(snapshot: BackupSnapshot): Promise<BackupSyncResult>;
  restoreSnapshot(): Promise<BackupSnapshot | null>;
}
