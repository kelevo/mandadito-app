import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { BlurView } from 'expo-blur';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { TYPOGRAPHY, useAppTheme } from '../../theme';
import type { DiaSemana } from '../../types/mandadito';
import { DIA_FULL_NAME } from './DaySelector';

interface AddMealPlaceholderModalProps {
  visible: boolean;
  semanaId: string;
  semanaLabel: string;
  dia: DiaSemana;
  onClose: () => void;
}

export function AddMealPlaceholderModal({
  visible,
  semanaId,
  semanaLabel,
  dia,
  onClose,
}: AddMealPlaceholderModalProps) {
  const { colors, isDark } = useAppTheme();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <BlurView
          intensity={16}
          tint={isDark ? 'dark' : 'light'}
          experimentalBlurMethod="dimezisBlurView"
          style={StyleSheet.absoluteFill}
        />
        <Pressable
          style={[StyleSheet.absoluteFill, styles.scrim]}
          onPress={onClose}
          accessibilityLabel="Cerrar modal al tocar afuera"
        />

        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.card, borderColor: colors.borderSubtle },
          ]}
        >
          <View style={styles.header}>
            <Text style={[TYPOGRAPHY.heading, { color: colors.accent }]}>Agregar comida</Text>
            <Pressable onPress={onClose} hitSlop={8} accessibilityLabel="Cerrar modal">
              <MaterialIcons name="close" size={22} color={colors.textPrimary} />
            </Pressable>
          </View>

          <Text style={[TYPOGRAPHY.bodyMedium, { color: colors.textPrimary, marginBottom: 6 }]}>
            {DIA_FULL_NAME[dia]} · {semanaLabel}
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginBottom: 18 }]}>
            Contexto precargado (semana: {semanaId}, día: {dia}). El formulario completo de Agregar
            comida e ingredientes se implementará en la siguiente propuesta de OpenSpec.
          </Text>

          <Pressable
            onPress={onClose}
            style={[styles.closeButton, { backgroundColor: colors.primary }]}
          >
            <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>Entendido</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    backgroundColor: 'rgba(9, 21, 64, 0.25)',
  },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  closeButton: {
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
