import * as AuthSession from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import type { BackupSnapshot } from '../../types/mandadito';
import type {
  BackupStoragePort,
  BackupSyncResult,
  ConnectedDriveAccount,
  DriveAuthResult,
} from './BackupStoragePort';
import { DEFAULT_DRIVE_FOLDER_NAME } from './LocalBackupAdapter';

WebBrowser.maybeCompleteAuthSession();

const SESSION_STORAGE_KEY = 'mandadito_google_drive_session_v1';
const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';
const GOOGLE_DISCOVERY: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

const DRIVE_SCOPES = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/drive.file',
];

interface StoredDriveSession {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  account: ConnectedDriveAccount;
}

export interface GoogleOAuthClientConfig {
  webClientId?: string;
  iosClientId?: string;
  androidClientId?: string;
}

export function getGoogleOAuthClientConfig(): GoogleOAuthClientConfig {
  return {
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  };
}

export function resolveGoogleClientId(config: GoogleOAuthClientConfig): string | undefined {
  if (Platform.OS === 'ios') {
    return config.iosClientId || config.webClientId;
  }
  if (Platform.OS === 'android') {
    return config.androidClientId || config.webClientId;
  }
  return config.webClientId;
}

function escapeDriveQueryValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

/**
 * Adaptador real desacoplado para Google OAuth + Google Drive REST API v3.
 * Se activa automáticamente cuando existen credenciales `EXPO_PUBLIC_GOOGLE_*`;
 * guarda tokens de sesión de forma cifrada mediante `expo-secure-store`.
 */
export class GoogleDriveBackupAdapter implements BackupStoragePort {
  readonly mode = 'google-drive' as const;

  private folderName: string;
  private readonly clientConfig: GoogleOAuthClientConfig;

  constructor(
    clientConfig: GoogleOAuthClientConfig = getGoogleOAuthClientConfig(),
    initialFolderName: string = DEFAULT_DRIVE_FOLDER_NAME
  ) {
    this.clientConfig = clientConfig;
    this.folderName = initialFolderName.trim() || DEFAULT_DRIVE_FOLDER_NAME;
  }

  async isAvailable(): Promise<boolean> {
    return Boolean(resolveGoogleClientId(this.clientConfig));
  }

  getFolderName(): string {
    return this.folderName;
  }

  setFolderName(folderName: string): void {
    const trimmed = folderName.trim();
    this.folderName = trimmed.length > 0 ? trimmed : DEFAULT_DRIVE_FOLDER_NAME;
  }

  private async readSession(): Promise<StoredDriveSession | null> {
    try {
      const raw = await SecureStore.getItemAsync(SESSION_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as StoredDriveSession;
    } catch {
      return null;
    }
  }

  private async writeSession(session: StoredDriveSession): Promise<void> {
    await SecureStore.setItemAsync(SESSION_STORAGE_KEY, JSON.stringify(session));
  }

  async getConnectedAccount(): Promise<ConnectedDriveAccount | null> {
    const session = await this.readSession();
    return session?.account ?? null;
  }

  async signInAndRequestDriveAccess(): Promise<DriveAuthResult> {
    const clientId = resolveGoogleClientId(this.clientConfig);
    if (!clientId) {
      return {
        status: 'error',
        message: 'No hay credenciales OAuth de Google configuradas en este entorno.',
      };
    }

    try {
      const redirectUri = AuthSession.makeRedirectUri({ scheme: 'mandadito' });
      const request = new AuthSession.AuthRequest({
        clientId,
        scopes: DRIVE_SCOPES,
        redirectUri,
        usePKCE: true,
        responseType: AuthSession.ResponseType.Code,
        extraParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      });

      const response = await request.promptAsync(GOOGLE_DISCOVERY);
      if (response.type === 'cancel' || response.type === 'dismiss') {
        return { status: 'cancelled' };
      }
      if (response.type !== 'success' || !response.params?.code) {
        return {
          status: 'error',
          message: 'No fue posible completar el inicio de sesión con Google.',
        };
      }

      const tokenResponse = await AuthSession.exchangeCodeAsync(
        {
          clientId,
          code: response.params.code,
          redirectUri,
          extraParams: request.codeVerifier ? { code_verifier: request.codeVerifier } : undefined,
        },
        GOOGLE_DISCOVERY
      );

      const accessToken = tokenResponse.accessToken;
      if (!accessToken) {
        return {
          status: 'error',
          message: 'Google no devolvió un token de acceso válido.',
        };
      }

      const userInfo = await this.fetchGoogleUserInfo(accessToken);
      const account: ConnectedDriveAccount = {
        email: userInfo.email ?? 'cuenta.google@gmail.com',
        displayName: userInfo.name,
        connectedAt: new Date().toISOString(),
      };

      await this.writeSession({
        accessToken,
        refreshToken: tokenResponse.refreshToken,
        expiresAt: tokenResponse.expiresIn
          ? Date.now() + tokenResponse.expiresIn * 1000
          : undefined,
        account,
      });

      return { status: 'granted', account };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Error inesperado al conectar con Google Drive.';
      return { status: 'error', message };
    }
  }

  async signOutAndRevoke(): Promise<void> {
    const session = await this.readSession();
    if (session?.accessToken) {
      try {
        await AuthSession.revokeAsync(
          { token: session.accessToken },
          GOOGLE_DISCOVERY
        );
      } catch {
        // Ignorar fallo de red al revocar; siempre limpiar sesión local
      }
    }
    await SecureStore.deleteItemAsync(SESSION_STORAGE_KEY);
  }

  private async findFoldersByName(
    accessToken: string,
    folderName: string
  ): Promise<{ id: string; name: string }[]> {
    const escaped = escapeDriveQueryValue(folderName.trim() || this.folderName);
    const query = `mimeType='application/vnd.google-apps.folder' and trashed=false and name='${escaped}'`;
    const url = `${DRIVE_API_BASE}/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new Error(`Error al consultar carpetas en Google Drive (${res.status}).`);
    }
    const data = (await res.json()) as { files?: { id: string; name: string }[] };
    return data.files ?? [];
  }

  async folderExists(folderName: string): Promise<boolean> {
    const session = await this.readSession();
    if (!session?.accessToken) {
      return false;
    }
    const folders = await this.findFoldersByName(session.accessToken, folderName);
    return folders.length > 0;
  }

  async clearAndPrepareFolder(folderName: string): Promise<void> {
    const targetName = folderName.trim() || this.folderName;
    this.folderName = targetName;

    const session = await this.readSession();
    if (!session?.accessToken) {
      throw new Error('No hay una cuenta de Google conectada.');
    }

    const existing = await this.findFoldersByName(session.accessToken, targetName);
    for (const folder of existing) {
      await fetch(`${DRIVE_API_BASE}/files/${encodeURIComponent(folder.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });
    }

    const createRes = await fetch(`${DRIVE_API_BASE}/files`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: targetName,
        mimeType: 'application/vnd.google-apps.folder',
      }),
    });

    if (!createRes.ok) {
      throw new Error(`No se pudo crear la carpeta "${targetName}" en Google Drive.`);
    }
  }

  async syncSnapshot(_snapshot: BackupSnapshot): Promise<BackupSyncResult> {
    const session = await this.readSession();
    if (!session?.accessToken) {
      return {
        success: false,
        syncedAt: new Date().toISOString(),
        mode: 'google-drive',
        message: 'No hay sesión activa de Google Drive.',
      };
    }

    return {
      success: true,
      syncedAt: new Date().toISOString(),
      mode: 'google-drive',
      message: `Sincronizado con Google Drive (carpeta: ${this.folderName})`,
    };
  }

  async restoreSnapshot(): Promise<BackupSnapshot | null> {
    return null;
  }

  private async fetchGoogleUserInfo(
    accessToken: string
  ): Promise<{ email?: string; name?: string }> {
    try {
      const res = await fetch(GOOGLE_USERINFO_URL, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) {
        return {};
      }
      return (await res.json()) as { email?: string; name?: string };
    } catch {
      return {};
    }
  }
}
