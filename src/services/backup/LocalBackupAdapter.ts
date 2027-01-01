import type { BackupSnapshot } from '../../types/mandadito';
import type { BackupStoragePort, BackupSyncResult } from './BackupStoragePort';

export const DEFAULT_DRIVE_FOLDER_NAME = 'Recetas de Mandadito';

/**
 * Implementación local/stub sin llamadas de red para el modo offline-first.
 * Guarda el último snapshot en memoria y simula una respuesta exitosa para
 * mantener el flujo operativo hasta integrar Google Drive.
 */
export class LocalBackupAdapter implements BackupStoragePort {
  private folderName: string;
  private lastSnapshot: BackupSnapshot | null = null;

  constructor(initialFolderName: string = DEFAULT_DRIVE_FOLDER_NAME) {
    this.folderName = initialFolderName;
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }

  getFolderName(): string {
    return this.folderName;
  }

  setFolderName(folderName: string): void {
    const trimmed = folderName.trim();
    this.folderName = trimmed.length > 0 ? trimmed : DEFAULT_DRIVE_FOLDER_NAME;
  }

  async syncSnapshot(snapshot: BackupSnapshot): Promise<BackupSyncResult> {
    this.lastSnapshot = snapshot;
    return {
      success: true,
      syncedAt: new Date().toISOString(),
      mode: 'local-stub',
      message: `Respaldo local registrado (carpeta objetivo: ${this.folderName})`,
    };
  }

  async restoreSnapshot(): Promise<BackupSnapshot | null> {
    return this.lastSnapshot;
  }
}
