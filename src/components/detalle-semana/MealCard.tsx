import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILY, useAppTheme } from '../../theme';
import type { ComidaSlot } from '../../types/mandadito';
import { SwipeableDeleteRow } from '../common/SwipeableDeleteRow';

interface MealCardProps {
  comida: ComidaSlot;
  onPress: () => void;
  onDelete: () => void;
}

export function MealCard({ comida, onPress, onDelete }: MealCardProps) {
  const { colors } = useAppTheme();

  return (
    <SwipeableDeleteRow
      borderRadius={16}
      actionWidth={92}
      showLabel
      confirmTitle="Eliminar comida"
      confirmMessage={`¿Quieres eliminar "${comida.nombre}" de este día?`}
      deleteAccessibilityLabel={`Eliminar ${comida.nombre}`}
      onConfirmDelete={onDelete}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${comida.tipo}: ${comida.nombre}`}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: pressed ? 0.92 : 1,
          },
        ]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.mealType, { color: colors.textMuted }]}>{comida.tipo}</Text>
          {Boolean(comida.recetaId) && (
            <MaterialIcons
              name="description"
              size={20}
              color={colors.primary}
              accessibilityLabel="Tiene receta vinculada"
            />
          )}
        </View>

        <Text style={[styles.mealName, { color: colors.textPrimary }]}>{comida.nombre}</Text>

        {Boolean(comida.complementoNombre) && (
          <View style={styles.complementRow}>
            <MaterialIcons
              name="attach-file"
              size={16}
              color={colors.primary}
              style={styles.clipIcon}
            />
            <Text style={[styles.complementText, { color: colors.textSecondary }]}>
              <Text style={styles.complementLabel}>Complemento: </Text>
              {comida.complementoNombre}
            </Text>
          </View>
        )}
      </Pressable>
    </SwipeableDeleteRow>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 20,
  },
  mealType: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 13,
  },
  mealName: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 17,
    lineHeight: 23,
  },
  complementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  clipIcon: {
    transform: [{ rotate: '45deg' }],
  },
  complementText: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 13,
    flex: 1,
  },
  complementLabel: {
    fontFamily: FONT_FAMILY.semiBold,
  },
});
