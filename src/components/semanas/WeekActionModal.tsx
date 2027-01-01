import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { BlurView } from 'expo-blur';
import React, { useMemo, useState } from 'react';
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

import type { SemanaMutationResult } from '../../store/useSemanasStore';
import { FONT_FAMILY, TYPOGRAPHY, useAppTheme, WEEK_DYNAMIC_COLORS } from '../../theme';
import type { SemanaPlan } from '../../types/mandadito';
import { formatWeekRangeLabel, getDaysInMonth } from '../../utils/weekDateValidation';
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
    startDay: number;
    startMonth: number;
    endDay: number;
    endMonth: number;
    colorHex: string;
  }) => SemanaMutationResult;
  onDuplicate: (params: {
    sourceSemanaId: string;
    anio: number;
    mes: number;
    etiquetaRango: string;
    startDay: number;
    startMonth: number;
    endDay: number;
    endMonth: number;
    colorHex: string;
  }) => SemanaMutationResult;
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
  const { colors, isDark } = useAppTheme();
  const [mode, setMode] = useState<ActionMode>(initialMode);
  const [startDayText, setStartDayText] = useState('');
  const [endDayText, setEndDayText] = useState('');
  const [crossesToNextMonth, setCrossesToNextMonth] = useState(false);
  const [colorHex, setColorHex] = useState<string>(
    WEEK_DYNAMIC_COLORS[semanas.length % WEEK_DYNAMIC_COLORS.length]
  );
  const [sourceSemanaId, setSourceSemanaId] = useState<string>(
    initialSourceSemanaId ?? semanas[0]?.id ?? ''
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const nextMonth = selectedMonth === 12 ? 1 : selectedMonth + 1;
  const nextMonthYear = selectedMonth === 12 ? selectedYear + 1 : selectedYear;
  const maxDaysSelectedMonth = getDaysInMonth(selectedYear, selectedMonth);
  const maxDaysEndMonth = crossesToNextMonth
    ? getDaysInMonth(nextMonthYear, nextMonth)
    : maxDaysSelectedMonth;

  const previewLabel = useMemo(() => {
    const startDay = Number(startDayText);
    const endDay = Number(endDayText);
    if (!Number.isInteger(startDay) || !Number.isInteger(endDay) || startDay < 1 || endDay < 1) {
      return null;
    }
    return formatWeekRangeLabel({
      startDay,
      startMonth: selectedMonth,
      endDay,
      endMonth: crossesToNextMonth ? nextMonth : selectedMonth,
    });
  }, [startDayText, endDayText, selectedMonth, crossesToNextMonth, nextMonth]);

  const handleDayChange = (setter: (value: string) => void) => (raw: string) => {
    const digitsOnly = raw.replace(/[^0-9]/g, '').slice(0, 2);
    setter(digitsOnly);
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleSubmit = () => {
    const startDay = Number(startDayText);
    const endDay = Number(endDayText);

    if (!startDayText.trim() || !endDayText.trim()) {
      setErrorMessage('Ingresa el día de inicio y el día de fin.');
      return;
    }

    const startMonth = selectedMonth;
    const endMonth = crossesToNextMonth ? nextMonth : selectedMonth;
    const etiquetaRango = formatWeekRangeLabel({ startDay, startMonth, endDay, endMonth });

    let result: SemanaMutationResult;

    if (mode === 'duplicate') {
      if (!sourceSemanaId) {
        setErrorMessage('Selecciona una semana origen para duplicar.');
        return;
      }
      result = onDuplicate({
        sourceSemanaId,
        anio: selectedYear,
        mes: selectedMonth,
        etiquetaRango,
        startDay,
        startMonth,
        endDay,
        endMonth,
        colorHex,
      });
    } else {
      result = onCreate({
        anio: selectedYear,
        mes: selectedMonth,
        etiquetaRango,
        startDay,
        startMonth,
        endDay,
        endMonth,
        colorHex,
      });
    }

    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <BlurView
          intensity={16}
          tint={isDark ? 'dark' : 'light'}
          experimentalBlurMethod="dimezisBlurView"
          style={StyleSheet.absoluteFill}
        />
        <Pressable
          style={[StyleSheet.absoluteFill, styles.backdropScrim]}
          onPress={onClose}
          accessibilityLabel="Cerrar modal al tocar afuera"
        />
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
              onPress={() => {
                setMode('create');
                setErrorMessage(null);
              }}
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
              onPress={() => {
                setMode('duplicate');
                setErrorMessage(null);
              }}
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
            {MONTHS_ES[selectedMonth - 1]} {selectedYear} (máx. {maxDaysSelectedMonth} días)
            {crossesToNextMonth
              ? ` → ${MONTHS_ES[nextMonth - 1]} ${nextMonthYear} (máx. ${maxDaysEndMonth} días)`
              : ''}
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
                      onPress={() => {
                        setSourceSemanaId(item.id);
                        setErrorMessage(null);
                      }}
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
              Rango de días
            </Text>
            <View style={styles.dayInputsRow}>
              <View style={styles.dayInputCol}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginBottom: 4 }]}>
                  Día inicio ({MONTHS_ES[selectedMonth - 1].slice(0, 3)})
                </Text>
                <TextInput
                  value={startDayText}
                  onChangeText={handleDayChange(setStartDayText)}
                  keyboardType="number-pad"
                  placeholder="01"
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
              </View>

              <View style={styles.dayInputCol}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginBottom: 4 }]}>
                  Día fin ({MONTHS_ES[(crossesToNextMonth ? nextMonth : selectedMonth) - 1].slice(0, 3)})
                </Text>
                <TextInput
                  value={endDayText}
                  onChangeText={handleDayChange(setEndDayText)}
                  keyboardType="number-pad"
                  placeholder="07"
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
              </View>
            </View>

            <Pressable
              onPress={() => {
                setCrossesToNextMonth(!crossesToNextMonth);
                setErrorMessage(null);
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: crossesToNextMonth }}
              style={styles.crossMonthRow}
            >
              <View
                style={[
                  styles.smallCheckbox,
                  {
                    borderColor: colors.accent,
                    backgroundColor: crossesToNextMonth ? colors.accent : 'transparent',
                  },
                ]}
              >
                {crossesToNextMonth && (
                  <MaterialIcons name="check" size={14} color={colors.textOnAccent} />
                )}
              </View>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textPrimary }]}>
                Cruza hacia {MONTHS_ES[nextMonth - 1].toLowerCase()}
              </Text>
            </Pressable>

            {previewLabel && !errorMessage && (
              <Text style={[TYPOGRAPHY.caption, { color: colors.accent, marginTop: 6 }]}>
                Vista previa: {previewLabel}
              </Text>
            )}

            {errorMessage && (
              <Text style={[TYPOGRAPHY.caption, { color: colors.error, marginTop: 6 }]}>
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
    justifyContent: 'flex-end',
  },
  backdropScrim: {
    backgroundColor: 'rgba(9, 21, 64, 0.25)',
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
  dayInputsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dayInputCol: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
  },
  crossMonthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  smallCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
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
