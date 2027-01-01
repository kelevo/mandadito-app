import type { BackupSnapshot } from '../../types/mandadito';

export interface BackupSyncResult {
  success: boolean;
  syncedAt: string;
  mode: 'local-stub' | 'google-drive';
  message?: string;
}

/**
 * Puerto desacoplado para respaldar y restaurar datos/recetas de Mandadito.
 * Permite intercambiar el adaptador local por Google Drive (o mocks en tests)
 * sin modificar los stores ni los componentes de UI.
 */
export interface BackupStoragePort {
  isAvailable(): Promise<boolean>;
  getFolderName(): string;
  setFolderName(folderName: string): void;
  syncSnapshot(snapshot: BackupSnapshot): Promise<BackupSyncResult>;
  restoreSnapshot(): Promise<BackupSnapshot | null>;
}
