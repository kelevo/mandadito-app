import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  getSemanaComidasCount,
  getSemanaEstado,
  getSemanaPendingCount,
} from '../../store/selectors';
import { FONT_FAMILY, useAppTheme } from '../../theme';
import type { SemanaPlan } from '../../types/mandadito';

interface WeekCardProps {
  semana: SemanaPlan;
  onPress: () => void;
  onDuplicatePress: () => void;
}

export function WeekCard({ semana, onPress, onDuplicatePress }: WeekCardProps) {
  const { colors, isDark } = useAppTheme();
  const estado = getSemanaEstado(semana);
  const comidasCount = getSemanaComidasCount(semana);
  const pendingCount = getSemanaPendingCount(semana);

  const isActual = estado === 'Actual';
  const isCompletada = estado === 'Completada';

  const cardBackground = isActual
    ? semana.colorHex || colors.cardActive
    : isCompletada
      ? colors.cardMuted
      : colors.card;

  const cardBorder = isActual
    ? semana.colorHex || colors.cardActive
    : isCompletada
      ? colors.borderSubtle
      : colors.border;

  const titleColor = isActual
    ? colors.textOnAccent
    : isCompletada
      ? colors.textMuted
      : colors.textPrimary;

  const subtitleColor = isActual
    ? 'rgba(255, 255, 255, 0.88)'
    : isCompletada
      ? colors.textMuted
      : colors.textSecondary;

  const dotOuterColor = isActual
    ? colors.textOnAccent
    : isCompletada
      ? colors.tertiary
      : semana.colorHex || colors.primary;

  const subtitleText = isActual
    ? `${comidasCount} comidas | ${pendingCount} productos por surtir`
    : estado;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${semana.etiquetaRango}, ${subtitleText}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: cardBackground,
          borderColor: cardBorder,
          opacity: pressed ? 0.9 : isCompletada && !isDark ? 0.82 : 1,
        },
      ]}
    >
      <View style={styles.leftColumn}>
        <View style={styles.titleRow}>
          <View style={[styles.dotOuter, { borderColor: dotOuterColor }]}>
            <View style={[styles.dotInner, { backgroundColor: dotOuterColor }]} />
          </View>
          <Text style={[styles.title, { color: titleColor }]} numberOfLines={1}>
            {semana.etiquetaRango}
          </Text>
        </View>
        <Text style={[styles.subtitle, { color: subtitleColor }]}>{subtitleText}</Text>
      </View>

      <View style={styles.rightActions}>
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            onDuplicatePress();
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Duplicar semana ${semana.etiquetaRango}`}
          style={styles.duplicateIconBtn}
        >
          <MaterialIcons
            name="content-copy"
            size={17}
            color={isActual ? colors.textOnAccent : colors.textMuted}
          />
        </Pressable>
        <MaterialIcons
          name="chevron-right"
          size={22}
          color={isActual ? colors.textOnAccent : titleColor}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  leftColumn: {
    flex: 1,
    gap: 4,
    paddingRight: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dotOuter: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  title: {
    flex: 1,
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 16,
  },
  subtitle: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 13,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  duplicateIconBtn: {
    padding: 4,
  },
});
