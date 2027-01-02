import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { BlurView } from 'expo-blur';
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
  const { colors, isDark } = useAppTheme();
  const [yearModalVisible, setYearModalVisible] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const approxOffset = Math.max(0, (selectedMonth - 3) * 94);
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ x: approxOffset, animated: false });
    }, 60);
    return () => clearTimeout(timer);
  }, [selectedMonth]);

  return (
    <View style={styles.row}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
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

      {/* Botón flotante con sombra direccional (Figma: X:4, Y:0, Blur:5, #003168 25%) */}
      <Pressable
        onPress={() => setYearModalVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={`Año ${selectedYear}, cambiar año`}
        style={[
          styles.yearPill,
          {
            backgroundColor: colors.primary,
            boxShadow: isDark
              ? '4px 0px 6px 0px rgba(0, 0, 0, 0.45)'
              : '4px 0px 5px 0px rgba(0, 49, 104, 0.25)',
          },
        ]}
      >
        <Text style={[styles.yearText, { color: colors.textOnAccent }]}>{selectedYear}</Text>
        <MaterialIcons name="keyboard-arrow-down" size={20} color={colors.textOnAccent} />
      </Pressable>

      {yearModalVisible && (
        <Modal
          visible={yearModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setYearModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <BlurView
              intensity={16}
              tint={isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
          <Pressable
            style={[StyleSheet.absoluteFill, styles.modalScrim]}
            onPress={() => setYearModalVisible(false)}
            accessibilityLabel="Cerrar selector de año"
          />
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
        </View>
      </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'relative',
    height: 44,
    justifyContent: 'center',
    overflow: 'visible',
  },
  scrollView: {
    flex: 1,
    marginLeft: 18,
  },
  monthsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 78,
    paddingRight: 16,
  },
  yearPill: {
    position: 'absolute',
    left: 0,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    gap: 2,
  },
  yearText: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 15,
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalScrim: {
    backgroundColor: 'rgba(9, 21, 64, 0.25)',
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
