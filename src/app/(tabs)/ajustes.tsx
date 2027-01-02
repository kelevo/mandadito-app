import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedConfirmModal } from '../../components/common/ThemedConfirmModal';
import { AppHeader } from '../../components/navigation/AppHeader';
import {
  DEFAULT_DRIVE_FOLDER_NAME,
  getBackupStoragePort,
  type ConnectedDriveAccount,
} from '../../services/backup';
import { useSettingsStore } from '../../store/useSettingsStore';
import { FONT_FAMILY, PALETTE, TYPOGRAPHY, useAppTheme } from '../../theme';
import type { ThemeMode } from '../../types/mandadito';

const THEME_OPTIONS: {
  value: ThemeMode;
  label: string;
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
}[] = [
  { value: 'light', label: 'Claro', icon: 'light-mode' },
  { value: 'dark', label: 'Oscuro', icon: 'dark-mode' },
  { value: 'system', label: 'Sistema', icon: 'brightness-auto' },
];

type FeedbackTone = 'info' | 'success' | 'error';

interface FeedbackState {
  tone: FeedbackTone;
  message: string;
}

export default function AjustesScreen() {
  const { colors, isDark, mode, setMode } = useAppTheme();
  const driveBackupEnabled = useSettingsStore((s) => s.driveBackupEnabled);
  const driveFolderName = useSettingsStore((s) => s.driveFolderName);
  const connectedDriveEmail = useSettingsStore((s) => s.connectedDriveEmail);
  const setDriveBackupEnabled = useSettingsStore((s) => s.setDriveBackupEnabled);
  const setDriveFolderName = useSettingsStore((s) => s.setDriveFolderName);
  const setConnectedDriveEmail = useSettingsStore((s) => s.setConnectedDriveEmail);
  const registerDriveFolder = useSettingsStore((s) => s.registerDriveFolder);

  const folderInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [isProcessingDrive, setIsProcessingDrive] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [disconnectModalVisible, setDisconnectModalVisible] = useState(false);
  const [pendingFolderConflict, setPendingFolderConflict] = useState<{
    folderName: string;
    account: ConnectedDriveAccount;
  } | null>(null);

  const port = getBackupStoragePort();

  const completeDriveActivation = async (
    folderName: string,
    account: ConnectedDriveAccount,
    wasExistingFolder: boolean
  ) => {
    await port.clearAndPrepareFolder(folderName);
    port.setFolderName(folderName);
    registerDriveFolder(folderName);
    setDriveFolderName(folderName);
    setConnectedDriveEmail(account.email);
    setDriveBackupEnabled(true);
    setFeedback({
      tone: 'success',
      message: wasExistingFolder
        ? `Carpeta "${folderName}" limpiada y respaldo en Google Drive activado.`
        : `Respaldo en Google Drive activado en la carpeta "${folderName}".`,
    });
  };

  const handleToggleDriveBackup = async () => {
    if (isProcessingDrive) {
      return;
    }

    if (driveBackupEnabled) {
      setDisconnectModalVisible(true);
      return;
    }

    setFeedback(null);
    setIsProcessingDrive(true);
    const effectiveFolder = driveFolderName.trim() || DEFAULT_DRIVE_FOLDER_NAME;

    try {
      const authResult = await port.signInAndRequestDriveAccess();

      if (authResult.status === 'cancelled') {
        setDriveBackupEnabled(false);
        setFeedback({
          tone: 'info',
          message:
            'Inicio de sesión o permisos cancelados. El respaldo en Google Drive no se activó.',
        });
        return;
      }

      if (authResult.status === 'error') {
        setDriveBackupEnabled(false);
        setFeedback({
          tone: 'error',
          message: authResult.message,
        });
        return;
      }

      const exists = await port.folderExists(effectiveFolder);
      if (exists) {
        setPendingFolderConflict({
          folderName: effectiveFolder,
          account: authResult.account,
        });
        return;
      }

      await completeDriveActivation(effectiveFolder, authResult.account, false);
    } catch (error) {
      setDriveBackupEnabled(false);
      setFeedback({
        tone: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No fue posible activar el respaldo en Google Drive.',
      });
    } finally {
      setIsProcessingDrive(false);
    }
  };

  const handleConfirmDisconnect = async () => {
    setDisconnectModalVisible(false);
    setIsProcessingDrive(true);
    try {
      await port.signOutAndRevoke();
      setConnectedDriveEmail(null);
      setDriveBackupEnabled(false);
      setFeedback({
        tone: 'info',
        message:
          'Cuenta de Google eliminada de la app. Tus recetas locales se conservan intactas.',
      });
    } catch (error) {
      setFeedback({
        tone: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No se pudo desconectar la cuenta de Google Drive.',
      });
    } finally {
      setIsProcessingDrive(false);
    }
  };

  const handleCancelFolderConflict = async () => {
    setPendingFolderConflict(null);
    await port.signOutAndRevoke();
    setConnectedDriveEmail(null);
    setDriveBackupEnabled(false);
    setFeedback({
      tone: 'info',
      message:
        'No se eliminó el contenido de la carpeta. Cambia el nombre y vuelve a activar el respaldo.',
    });
    setTimeout(() => {
      folderInputRef.current?.focus();
    }, 120);
  };

  const handleConfirmOverwriteFolder = async () => {
    if (!pendingFolderConflict) {
      return;
    }
    const { folderName, account } = pendingFolderConflict;
    setPendingFolderConflict(null);
    setIsProcessingDrive(true);
    try {
      await completeDriveActivation(folderName, account, true);
    } catch (error) {
      setDriveBackupEnabled(false);
      setFeedback({
        tone: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No se pudo preparar la carpeta en Google Drive.',
      });
    } finally {
      setIsProcessingDrive(false);
    }
  };

  const feedbackColors =
    feedback?.tone === 'error'
      ? {
          bg: isDark ? 'rgba(186, 26, 26, 0.22)' : 'rgba(186, 26, 26, 0.10)',
          border: PALETTE.error,
          text: isDark ? '#FFB4AB' : PALETTE.error,
          icon: 'error-outline' as const,
        }
      : feedback?.tone === 'success'
        ? {
            bg: isDark ? 'rgba(118, 146, 255, 0.18)' : 'rgba(27, 44, 193, 0.08)',
            border: colors.accent,
            text: colors.textPrimary,
            icon: 'cloud-done' as const,
          }
        : {
            bg: isDark ? 'rgba(171, 210, 250, 0.12)' : 'rgba(118, 146, 255, 0.12)',
            border: colors.border,
            text: colors.textPrimary,
            icon: 'info-outline' as const,
          };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.topPadding}>
        <AppHeader
          variant="with-back"
          horizontalPadding={20}
          onBackPress={() => router.replace('/(tabs)/semanas')}
          backAccessibilityLabel="Volver a Semanas"
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[TYPOGRAPHY.title, { color: colors.accent, marginBottom: 20 }]}>Ajustes</Text>

        <Pressable
          onPress={handleToggleDriveBackup}
          disabled={isProcessingDrive}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: driveBackupEnabled, busy: isProcessingDrive }}
          style={({ pressed }) => [styles.checkboxRow, { opacity: pressed ? 0.85 : 1 }]}
        >
          <View
            style={[
              styles.checkboxBox,
              {
                borderColor: colors.accent,
                backgroundColor: driveBackupEnabled ? colors.accent : 'transparent',
              },
            ]}
          >
            {isProcessingDrive ? (
              <ActivityIndicator
                size="small"
                color={driveBackupEnabled ? colors.textOnAccent : colors.accent}
              />
            ) : (
              driveBackupEnabled && (
                <MaterialIcons name="check" size={16} color={colors.textOnAccent} />
              )
            )}
          </View>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary, flex: 1 }]}>
            ¿Guardar recetas en Google Drive?
          </Text>
        </Pressable>

        {driveBackupEnabled && connectedDriveEmail && (
          <View
            style={[
              styles.accountCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <View
              style={[
                styles.accountIcon,
                {
                  backgroundColor: isDark
                    ? 'rgba(118, 146, 255, 0.22)'
                    : 'rgba(27, 44, 193, 0.10)',
                },
              ]}
            >
              <MaterialIcons name="cloud-done" size={20} color={colors.accent} />
            </View>
            <View style={styles.accountInfo}>
              <Text style={[TYPOGRAPHY.bodyMedium, { color: colors.textPrimary }]}>
                Cuenta vinculada
              </Text>
              <Text
                style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {connectedDriveEmail}
              </Text>
            </View>
          </View>
        )}

        {feedback && (
          <View
            accessibilityRole="alert"
            style={[
              styles.feedbackBanner,
              {
                backgroundColor: feedbackColors.bg,
                borderColor: feedbackColors.border,
              },
            ]}
          >
            <MaterialIcons name={feedbackColors.icon} size={18} color={feedbackColors.text} />
            <Text style={[TYPOGRAPHY.caption, { color: feedbackColors.text, flex: 1 }]}>
              {feedback.message}
            </Text>
          </View>
        )}

        <View style={styles.fieldGroup}>
          <Text style={[TYPOGRAPHY.bodyMedium, { color: colors.textPrimary, marginBottom: 8 }]}>
            Nombre de la carpeta en Google Drive
          </Text>
          <TextInput
            ref={folderInputRef}
            value={driveFolderName}
            onChangeText={setDriveFolderName}
            placeholder={DEFAULT_DRIVE_FOLDER_NAME}
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBg,
                color: colors.textPrimary,
                borderColor: colors.borderSubtle,
              },
            ]}
          />
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginTop: 6 }]}>
            {driveBackupEnabled
              ? `Tus recetas se respaldan en la carpeta "${driveFolderName.trim() || DEFAULT_DRIVE_FOLDER_NAME}".`
              : 'Marca la casilla superior para vincular tu cuenta de Google y respaldar tus recetas.'}
          </Text>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[TYPOGRAPHY.bodyMedium, { color: colors.textPrimary, marginBottom: 10 }]}>
            Apariencia
          </Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((option) => {
              const selected = mode === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setMode(option.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.themeChip,
                    {
                      backgroundColor: selected ? colors.accent : colors.card,
                      borderColor: selected ? colors.accent : colors.borderSubtle,
                    },
                  ]}
                >
                  <MaterialIcons
                    name={option.icon}
                    size={18}
                    color={selected ? colors.textOnAccent : colors.textPrimary}
                  />
                  <Text
                    style={[
                      styles.themeChipLabel,
                      { color: selected ? colors.textOnAccent : colors.textPrimary },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <ThemedConfirmModal
        key={`disconnect-drive-${disconnectModalVisible ? 'open' : 'closed'}`}
        visible={disconnectModalVisible}
        icon="cloud-off"
        tone="danger"
        title="Desactivar respaldo en Google Drive"
        message="Las recetas que ya creaste localmente se conservarán en este dispositivo, pero tu cuenta de Google vinculada se eliminará de la app."
        cancelLabel="Cancelar"
        confirmLabel="Desconectar"
        onCancel={() => setDisconnectModalVisible(false)}
        onConfirm={handleConfirmDisconnect}
      />

      <ThemedConfirmModal
        key={`folder-conflict-${pendingFolderConflict ? 'open' : 'closed'}`}
        visible={Boolean(pendingFolderConflict)}
        icon="folder-delete"
        tone="warning"
        title="La carpeta ya existe en Google Drive"
        message={`La carpeta "${pendingFolderConflict?.folderName ?? DEFAULT_DRIVE_FOLDER_NAME}" ya existe en tu Google Drive. Si continúas, se eliminará su contenido actual para iniciar el respaldo. ¿Deseas continuar o cambiar el nombre?`}
        cancelLabel="Cambiar nombre"
        confirmLabel="Continuar y limpiar"
        onCancel={handleCancelFolderConflict}
        onConfirm={handleConfirmOverwriteFolder}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topPadding: {
    paddingTop: 12,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 140,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  accountIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountInfo: {
    flex: 1,
    gap: 2,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 18,
  },
  fieldGroup: {
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  themeChipLabel: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 13,
  },
});
