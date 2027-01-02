import type { BackupSnapshot } from '../../types/mandadito';
import type {
  BackupStoragePort,
  BackupSyncResult,
  ConnectedDriveAccount,
  DriveAuthResult,
} from './BackupStoragePort';

export const DEFAULT_DRIVE_FOLDER_NAME = 'Recetas de Mandadito';

export interface LocalBackupAdapterOptions {
  initialFolderName?: string;
  initialKnownFolders?: string[];
  mockEmail?: string;
  mockDisplayName?: string;
}

function normalizeFolderKey(name: string): string {
  return name.trim().toLocaleLowerCase();
}

/**
 * Implementación local/stub sin llamadas de red para el modo offline-first
 * y pruebas unitarias. Simula de forma determinista el inicio de sesión,
 * cancelación/rechazo, desconexión y detección de carpetas existentes.
 */
export class LocalBackupAdapter implements BackupStoragePort {
  readonly mode = 'local-stub' as const;

  private folderName: string;
  private lastSnapshot: BackupSnapshot | null = null;
  private connectedAccount: ConnectedDriveAccount | null = null;
  private knownFolders = new Set<string>();
  private mockEmail: string;
  private mockDisplayName: string;
  private nextAuthOutcome: 'granted' | 'cancelled' | 'error' = 'granted';
  private nextAuthErrorMessage = 'No se otorgaron los permisos de Google Drive.';

  constructor(options: string | LocalBackupAdapterOptions = DEFAULT_DRIVE_FOLDER_NAME) {
    if (typeof options === 'string') {
      this.folderName = options.trim() || DEFAULT_DRIVE_FOLDER_NAME;
      this.mockEmail = 'usuario.mandadito@gmail.com';
      this.mockDisplayName = 'Cuenta Google (Modo Local)';
    } else {
      this.folderName = options.initialFolderName?.trim() || DEFAULT_DRIVE_FOLDER_NAME;
      this.mockEmail = options.mockEmail ?? 'usuario.mandadito@gmail.com';
      this.mockDisplayName = options.mockDisplayName ?? 'Cuenta Google (Modo Local)';
      for (const folder of options.initialKnownFolders ?? []) {
        const key = normalizeFolderKey(folder);
        if (key) {
          this.knownFolders.add(key);
        }
      }
    }
  }

  /**
   * Permite inyectar carpetas previamente creadas (ej. al rehidratar AsyncStorage).
   */
  hydrateKnownFolders(folders: string[]): void {
    for (const folder of folders) {
      const key = normalizeFolderKey(folder);
      if (key) {
        this.knownFolders.add(key);
      }
    }
  }

  /**
   * Permite restaurar la cuenta conectada persistida en modo local.
   */
  hydrateConnectedAccount(email: string | null): void {
    if (!email) {
      this.connectedAccount = null;
      return;
    }
    this.connectedAccount = {
      email,
      displayName: this.mockDisplayName,
      connectedAt: new Date().toISOString(),
    };
  }

  /**
   * Helper para pruebas: configura el resultado del siguiente intento de OAuth.
   */
  setNextAuthOutcome(outcome: 'granted' | 'cancelled' | 'error', errorMessage?: string): void {
    this.nextAuthOutcome = outcome;
    if (errorMessage) {
      this.nextAuthErrorMessage = errorMessage;
    }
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

  async getConnectedAccount(): Promise<ConnectedDriveAccount | null> {
    return this.connectedAccount;
  }

  async signInAndRequestDriveAccess(): Promise<DriveAuthResult> {
    const outcome = this.nextAuthOutcome;
    this.nextAuthOutcome = 'granted';

    if (outcome === 'cancelled') {
      return { status: 'cancelled' };
    }

    if (outcome === 'error') {
      return { status: 'error', message: this.nextAuthErrorMessage };
    }

    this.connectedAccount = {
      email: this.mockEmail,
      displayName: this.mockDisplayName,
      connectedAt: new Date().toISOString(),
    };

    return {
      status: 'granted',
      account: this.connectedAccount,
    };
  }

  async signOutAndRevoke(): Promise<void> {
    this.connectedAccount = null;
  }

  async folderExists(folderName: string): Promise<boolean> {
    const key = normalizeFolderKey(folderName || this.folderName);
    return key.length > 0 && this.knownFolders.has(key);
  }

  async clearAndPrepareFolder(folderName: string): Promise<void> {
    const target = folderName.trim() || this.folderName;
    this.folderName = target;
    this.knownFolders.add(normalizeFolderKey(target));
    this.lastSnapshot = null;
  }

  async syncSnapshot(snapshot: BackupSnapshot): Promise<BackupSyncResult> {
    this.lastSnapshot = snapshot;
    this.knownFolders.add(normalizeFolderKey(this.folderName));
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
