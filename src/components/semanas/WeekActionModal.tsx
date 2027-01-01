import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { FONT_FAMILY, TYPOGRAPHY, useAppTheme, WEEK_DYNAMIC_COLORS } from '../../theme';
import type { SemanaPlan } from '../../types/mandadito';
import { MONTHS_ES } from './YearMonthFilter';

type ActionMode = 'create' | 'duplicate';

interface WeekActionModalProps {
  visible: boolean;
  initialMode: ActionMode;
  initialSourceSemanaId?: string;
  selectedYear: number;
  selectedMonth: number;
  semanas: SemanaPlan[];
  onClose: () => void;
  onCreate: (params: {
    anio: number;
    mes: number;
    etiquetaRango: string;
    colorHex: string;
  }) => void;
  onDuplicate: (params: {
    sourceSemanaId: string;
    anio: number;
    mes: number;
    etiquetaRango: string;
    colorHex: string;
  }) => void;
}

export function WeekActionModal({
  visible,
  initialMode,
  initialSourceSemanaId,
  selectedYear,
  selectedMonth,
  semanas,
  onClose,
  onCreate,
  onDuplicate,
}: WeekActionModalProps) {
  const { colors } = useAppTheme();
  const [mode, setMode] = useState<ActionMode>(initialMode);
  const [etiquetaRango, setEtiquetaRango] = useState('');
  const [colorHex, setColorHex] = useState<string>(
    WEEK_DYNAMIC_COLORS[semanas.length % WEEK_DYNAMIC_COLORS.length]
  );
  const [sourceSemanaId, setSourceSemanaId] = useState<string>(
    initialSourceSemanaId ?? semanas[0]?.id ?? ''
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = () => {
    const trimmed = etiquetaRango.trim();
    if (!trimmed) {
      setErrorMessage('Ingresa un rango de fechas (ej. "04 al 10 de enero").');
      return;
    }

    if (mode === 'duplicate') {
      if (!sourceSemanaId) {
        setErrorMessage('Selecciona una semana origen para duplicar.');
        return;
      }
      onDuplicate({
        sourceSemanaId,
        anio: selectedYear,
        mes: selectedMonth,
        etiquetaRango: trimmed,
        colorHex,
      });
    } else {
      onCreate({
        anio: selectedYear,
        mes: selectedMonth,
        etiquetaRango: trimmed,
        colorHex,
      });
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.card, borderColor: colors.borderSubtle },
          ]}
        >
          <View style={styles.sheetHeader}>
            <Text style={[TYPOGRAPHY.heading, { color: colors.accent }]}>
              {mode === 'create' ? 'Nueva semana' : 'Duplicar semana'}
            </Text>
            <Pressable onPress={onClose} hitSlop={8} accessibilityLabel="Cerrar modal">
              <MaterialIcons name="close" size={22} color={colors.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.modeSwitchRow}>
            <Pressable
              onPress={() => setMode('create')}
              style={[
                styles.modeTab,
                {
                  backgroundColor: mode === 'create' ? colors.accent : colors.background,
                },
              ]}
            >
              <Text
                style={[
                  styles.modeTabText,
                  { color: mode === 'create' ? colors.textOnAccent : colors.textPrimary },
                ]}
              >
                Crear vacía
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMode('duplicate')}
              disabled={semanas.length === 0}
              style={[
                styles.modeTab,
                {
                  backgroundColor: mode === 'duplicate' ? colors.accent : colors.background,
                  opacity: semanas.length === 0 ? 0.45 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.modeTabText,
                  { color: mode === 'duplicate' ? colors.textOnAccent : colors.textPrimary },
                ]}
              >
                Duplicar existente
              </Text>
            </Pressable>
          </View>

          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginBottom: 14 }]}>
            Se guardará en {MONTHS_ES[selectedMonth - 1]} {selectedYear}
          </Text>

          {mode === 'duplicate' && (
            <View style={styles.section}>
              <Text style={[TYPOGRAPHY.bodyMedium, { color: colors.textPrimary, marginBottom: 8 }]}>
                Semana origen
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.sourceList}
              >
                {semanas.map((item) => {
                  const selected = item.id === sourceSemanaId;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setSourceSemanaId(item.id)}
                      style={[
                        styles.sourceChip,
                        {
                          backgroundColor: selected ? colors.primary : colors.background,
                          borderColor: selected ? colors.primary : colors.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.sourceChipText,
                          { color: selected ? colors.textOnAccent : colors.textPrimary },
                        ]}
                      >
                        {item.etiquetaRango}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}

          <View style={styles.section}>
            <Text style={[TYPOGRAPHY.bodyMedium, { color: colors.textPrimary, marginBottom: 8 }]}>
              Etiqueta del rango
            </Text>
            <TextInput
              value={etiquetaRango}
              onChangeText={(text) => {
                setEtiquetaRango(text);
                if (errorMessage) {
                  setErrorMessage(null);
                }
              }}
              placeholder={`Ej. 03 al 09 de ${MONTHS_ES[selectedMonth - 1].toLowerCase()}`}
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  color: colors.textPrimary,
                  borderColor: errorMessage ? colors.error : colors.borderSubtle,
                },
              ]}
            />
            {errorMessage && (
              <Text style={[TYPOGRAPHY.caption, { color: colors.error, marginTop: 4 }]}>
                {errorMessage}
              </Text>
            )}
          </View>

          <View style={styles.section}>
            <Text style={[TYPOGRAPHY.bodyMedium, { color: colors.textPrimary, marginBottom: 8 }]}>
              Color de la semana
            </Text>
            <View style={styles.colorRow}>
              {WEEK_DYNAMIC_COLORS.map((hex) => {
                const selected = hex === colorHex;
                return (
                  <Pressable
                    key={hex}
                    onPress={() => setColorHex(hex)}
                    style={[
                      styles.colorSwatch,
                      {
                        backgroundColor: hex,
                        borderWidth: selected ? 3 : 0,
                        borderColor: colors.textPrimary,
                      },
                    ]}
                  >
                    {selected && <MaterialIcons name="check" size={16} color="#FFFFFF" />}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            onPress={handleSubmit}
            style={[styles.submitButton, { backgroundColor: colors.primary }]}
          >
            <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>
              {mode === 'create' ? 'Crear semana' : 'Duplicar semana'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(9, 21, 64, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 32,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modeSwitchRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  modeTabText: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 14,
  },
  section: {
    marginBottom: 16,
  },
  sourceList: {
    gap: 8,
  },
  sourceChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  sourceChipText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
});
