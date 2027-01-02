import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { BlurView } from 'expo-blur';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { FONT_FAMILY, TYPOGRAPHY, useAppTheme } from '../../theme';

interface StepFormModalProps {
  visible: boolean;
  stepNumber: number;
  initialText?: string;
  isEditing?: boolean;
  onClose: () => void;
  onSave: (stepText: string) => void;
}

export function StepFormModal({
  visible,
  stepNumber,
  initialText = '',
  isEditing = false,
  onClose,
  onSave,
}: StepFormModalProps) {
  const { colors, isDark } = useAppTheme();
  const [text, setText] = useState(initialText);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSave = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setErrorMessage('Escribe la descripción del paso de preparación.');
      return;
    }
    onSave(trimmed);
    onClose();
  };

  if (!visible) {
    return null;
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <BlurView
          intensity={16}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <Pressable
          style={[StyleSheet.absoluteFill, styles.scrim]}
          onPress={onClose}
          accessibilityLabel="Cerrar modal de paso al tocar afuera"
        />

        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.card, borderColor: colors.borderSubtle },
          ]}
        >
          <View style={styles.header}>
            <View>
              <Text style={[TYPOGRAPHY.heading, { color: colors.accent, fontSize: 22 }]}>
                {isEditing ? `Editar paso ${stepNumber}` : `Agregar paso ${stepNumber}`}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cerrar modal de paso"
              style={[styles.closeCircle, { borderColor: colors.border }]}
            >
              <MaterialIcons name="close" size={18} color={colors.textPrimary} />
            </Pressable>
          </View>

          <Text style={[styles.label, { color: colors.textPrimary }]}>
            Descripción del paso {stepNumber}
          </Text>
          <TextInput
            value={text}
            onChangeText={(value) => {
              setText(value);
              if (errorMessage) {
                setErrorMessage(null);
              }
            }}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            placeholder="Ej. Sofreír la verdura y agregar los huevos batidos."
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                color: colors.textPrimary,
                borderColor: errorMessage ? colors.error : 'transparent',
              },
            ]}
          />

          {errorMessage && (
            <Text style={[TYPOGRAPHY.caption, { color: colors.error, marginTop: 6 }]}>
              {errorMessage}
            </Text>
          )}

          <Pressable
            onPress={handleSave}
            accessibilityRole="button"
            accessibilityLabel="Guardar paso"
            style={({ pressed }) => [
              styles.saveButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 },
            ]}
          >
            <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>Guardar paso</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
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
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 15,
    marginBottom: 8,
  },
  input: {
    minHeight: 110,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
  },
  saveButton: {
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
});
