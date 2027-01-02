import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILY, useAppTheme } from '../../theme';
import type { DiaSemana } from '../../types/mandadito';

export const DIAS_SEMANA: DiaSemana[] = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export const DIA_FULL_NAME: Record<DiaSemana, string> = {
  Dom: 'Domingo',
  Lun: 'Lunes',
  Mar: 'Martes',
  Mié: 'Miércoles',
  Jue: 'Jueves',
  Vie: 'Viernes',
  Sáb: 'Sábado',
};

interface DaySelectorProps {
  selectedDay: DiaSemana;
  onSelectDay: (day: DiaSemana) => void;
}

export function DaySelector({ selectedDay, onSelectDay }: DaySelectorProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.row} accessibilityRole="tablist">
      {DIAS_SEMANA.map((dia) => {
        const isActive = dia === selectedDay;
        return (
          <Pressable
            key={dia}
            onPress={() => onSelectDay(dia)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={DIA_FULL_NAME[dia]}
            style={[
              styles.chip,
              {
                backgroundColor: isActive ? colors.accent : colors.card,
                borderColor: isActive ? colors.accent : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color: isActive ? colors.textOnAccent : colors.textPrimary,
                  fontFamily: isActive ? FONT_FAMILY.semiBold : FONT_FAMILY.medium,
                },
              ]}
              numberOfLines={1}
            >
              {dia}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 5,
  },
  chip: {
    flex: 1,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  chipText: {
    fontSize: 12,
  },
});
