import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILY, PALETTE, useAppTheme } from '../../theme';
import type { IngredienteItem } from '../../types/mandadito';
import { formatQuantityDisplay } from '../../utils/ingredientValidation';
import { SwipeableDeleteRow } from '../common/SwipeableDeleteRow';

interface IngredientRowItemProps {
  ingrediente: IngredienteItem;
  onPress: () => void;
  onDelete: () => void;
}

export function IngredientRowItem({
  ingrediente,
  onPress,
  onDelete,
}: IngredientRowItemProps) {
  const { colors, isDark } = useAppTheme();

  return (
    <SwipeableDeleteRow
      borderRadius={14}
      actionWidth={68}
      confirmTitle="Eliminar ingrediente"
      confirmMessage={`¿Quieres quitar "${ingrediente.nombre}" de la lista?`}
      deleteAccessibilityLabel={`Eliminar ingrediente ${ingrediente.nombre}`}
      onConfirmDelete={onDelete}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Editar ingrediente ${ingrediente.nombre}`}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: isDark ? colors.borderSubtle : '#E6ECFB',
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
          {ingrediente.nombre}
        </Text>
        <View style={styles.bottomRow}>
          <Text style={[styles.quantity, { color: colors.textSecondary }]}>
            {formatQuantityDisplay(ingrediente.cantidad, ingrediente.unidad)}
          </Text>
          <View
            style={[
              styles.groupBadge,
              { backgroundColor: isDark ? colors.border : colors.tertiary },
            ]}
          >
            <Text
              style={[
                styles.groupBadgeText,
                { color: isDark ? colors.textPrimary : PALETTE.chipActive },
              ]}
              numberOfLines={1}
            >
              {ingrediente.grupo}
            </Text>
          </View>
        </View>
      </Pressable>
    </SwipeableDeleteRow>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 6,
  },
  name: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 15,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  quantity: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 14,
  },
  groupBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    maxWidth: '62%',
  },
  groupBadgeText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 11,
  },
});
