import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILY, TYPOGRAPHY, useAppTheme } from '../../theme';

export const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

interface YearMonthFilterProps {
  selectedYear: number;
  selectedMonth: number; // 1-12
  availableYears: number[];
  onSelectYear: (year: number) => void;
  onSelectMonth: (month: number) => void;
}

export function YearMonthFilter({
  selectedYear,
  selectedMonth,
  availableYears,
  onSelectYear,
  onSelectMonth,
}: YearMonthFilterProps) {
  const { colors } = useAppTheme();
  const [yearModalVisible, setYearModalVisible] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const approxOffset = Math.max(0, (selectedMonth - 2) * 92);
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ x: approxOffset, animated: false });
    }, 60);
    return () => clearTimeout(timer);
  }, [selectedMonth]);

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => setYearModalVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={`Año ${selectedYear}, cambiar año`}
        style={[styles.yearPill, { backgroundColor: colors.primary }]}
      >
        <Text style={[styles.yearText, { color: colors.textOnAccent }]}>{selectedYear}</Text>
        <MaterialIcons name="keyboard-arrow-down" size={20} color={colors.textOnAccent} />
      </Pressable>

      {/* Contenedor con overflow hidden para recortar limpiamente los meses tras el selector fijo de año */}
      <View style={styles.monthsClipContainer}>
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.monthsContent}
        >
          {MONTHS_ES.map((monthName, index) => {
            const monthNumber = index + 1;
            const isActive = monthNumber === selectedMonth;
            return (
              <Pressable
                key={monthName}
                onPress={() => onSelectMonth(monthNumber)}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                style={[
                  styles.monthChip,
                  {
                    backgroundColor: isActive ? colors.accent : colors.card,
                    borderColor: isActive ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.monthText,
                    {
                      color: isActive ? colors.textOnAccent : colors.textPrimary,
                      fontFamily: isActive ? FONT_FAMILY.semiBold : FONT_FAMILY.medium,
                    },
                  ]}
                >
                  {monthName}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <Modal
        visible={yearModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setYearModalVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setYearModalVisible(false)}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.card, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[TYPOGRAPHY.heading, { color: colors.accent, marginBottom: 12 }]}>
              Seleccionar año
            </Text>
            {availableYears.map((year) => {
              const selected = year === selectedYear;
              return (
                <Pressable
                  key={year}
                  onPress={() => {
                    onSelectYear(year);
                    setYearModalVisible(false);
                  }}
                  style={[
                    styles.yearOption,
                    {
                      backgroundColor: selected ? colors.accent : 'transparent',
                    },
                  ]}
                >
                  <Text
                    style={[
                      TYPOGRAPHY.cardTitle,
                      { color: selected ? colors.textOnAccent : colors.textPrimary },
                    ]}
                  >
                    {year}
                  </Text>
                  {selected && (
                    <MaterialIcons name="check" size={20} color={colors.textOnAccent} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  yearPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 19,
    gap: 2,
    zIndex: 2,
    shadowColor: '#091540',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 4,
  },
  yearText: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 15,
  },
  monthsClipContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  monthsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 16,
  },
  monthChip: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthText: {
    fontSize: 13,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(9, 21, 64, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 280,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  yearOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 4,
  },
});
