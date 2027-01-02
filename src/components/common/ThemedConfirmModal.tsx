import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { BlurView } from 'expo-blur';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILY, PALETTE, TYPOGRAPHY, useAppTheme } from '../../theme';

type ConfirmTone = 'danger' | 'warning' | 'primary';

interface ThemedConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  icon?: React.ComponentProps<typeof MaterialIcons>['name'];
  tone?: ConfirmTone;
  confirmLabel?: string;
  cancelLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Modal temático reutilizable de Mandadito para confirmaciones y advertencias
 * (desconexión de Google Drive, sobrescritura de carpeta existente, etc.).
 * Reemplaza Alert.alert nativo respetando Light/Dark, Fredoka, BlurView y
 * cierre al tocar fuera.
 */
export function ThemedConfirmModal({
  visible,
  title,
  message,
  icon = 'warning-amber',
  tone = 'warning',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onCancel,
  onConfirm,
}: ThemedConfirmModalProps) {
  const { colors, isDark } = useAppTheme();

  if (!visible) {
    return null;
  }

  const toneConfig =
    tone === 'danger'
      ? {
          iconColor: PALETTE.error,
          iconBg: isDark ? 'rgba(186, 26, 26, 0.26)' : 'rgba(186, 26, 26, 0.12)',
          confirmBg: PALETTE.error,
        }
      : tone === 'warning'
        ? {
            iconColor: isDark ? '#F6B756' : '#B4690E',
            iconBg: isDark ? 'rgba(246, 183, 86, 0.20)' : 'rgba(246, 183, 86, 0.18)',
            confirmBg: PALETTE.error,
          }
        : {
            iconColor: colors.accent,
            iconBg: isDark ? 'rgba(118, 146, 255, 0.22)' : 'rgba(27, 44, 193, 0.10)',
            confirmBg: colors.accent,
          };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <BlurView
          intensity={16}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <Pressable
          style={[StyleSheet.absoluteFill, styles.scrim]}
          onPress={onCancel}
          accessibilityLabel="Cerrar advertencia al tocar afuera"
        />

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.borderSubtle },
          ]}
        >
          <View style={[styles.iconCircle, { backgroundColor: toneConfig.iconBg }]}>
            <MaterialIcons name={icon} size={28} color={toneConfig.iconColor} />
          </View>

          <Text style={[TYPOGRAPHY.heading, { color: colors.textPrimary, textAlign: 'center' }]}>
            {title}
          </Text>

          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary, textAlign: 'center' }]}>
            {message}
          </Text>

          <View style={styles.actionsRow}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
              style={({ pressed }) => [
                styles.button,
                styles.cancelButton,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[styles.buttonText, { color: colors.textPrimary }]}
                numberOfLines={1}
              >
                {cancelLabel}
              </Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: toneConfig.confirmBg, opacity: pressed ? 0.88 : 1 },
              ]}
            >
              <Text
                style={[styles.buttonText, { color: PALETTE.white }]}
                numberOfLines={1}
              >
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  scrim: {
    backgroundColor: 'rgba(9, 21, 64, 0.28)',
  },
  card: {
    width: '100%',
    maxWidth: 350,
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingVertical: 24,
    alignItems: 'center',
    gap: 10,
    shadowColor: '#091540',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 10,
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 10,
  },
  button: {
    flex: 1,
    minHeight: 44,
    borderRadius: 22,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  buttonText: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 14,
  },
});
