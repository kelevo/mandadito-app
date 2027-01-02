import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { BlurView } from 'expo-blur';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILY, PALETTE, TYPOGRAPHY, useAppTheme } from '../../theme';

interface ConfirmDeleteModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Modal temático propio de Mandadito para confirmar eliminaciones.
 * Reemplaza Alert.alert nativo respetando tokens Light/Dark, Fredoka,
 * BlurView y cierre al tocar fuera.
 */
export function ConfirmDeleteModal({
  visible,
  title,
  message,
  confirmLabel = 'Eliminar',
  cancelLabel = 'Cancelar',
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const { colors, isDark } = useAppTheme();

  if (!visible) {
    return null;
  }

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
          accessibilityLabel="Cancelar eliminación al tocar afuera"
        />

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.borderSubtle },
          ]}
        >
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: isDark ? 'rgba(186, 26, 26, 0.25)' : 'rgba(186, 26, 26, 0.12)' },
            ]}
          >
            <MaterialIcons name="delete-outline" size={28} color={PALETTE.error} />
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
              <Text style={[styles.buttonText, { color: colors.textPrimary }]}>{cancelLabel}</Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: PALETTE.error, opacity: pressed ? 0.88 : 1 },
              ]}
            >
              <Text style={[styles.buttonText, { color: PALETTE.white }]}>{confirmLabel}</Text>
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
    paddingHorizontal: 28,
  },
  scrim: {
    backgroundColor: 'rgba(9, 21, 64, 0.28)',
  },
  card: {
    width: '100%',
    maxWidth: 340,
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
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  buttonText: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 15,
  },
});
