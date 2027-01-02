import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { FONT_FAMILY, PALETTE, useAppTheme } from '../../theme';
import type { IngredienteItem } from '../../types/mandadito';
import { formatQuantityDisplay } from '../../utils/ingredientValidation';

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
  const swipeableRef = useRef<SwipeableMethods>(null);

  const handleDelete = () => {
    swipeableRef.current?.close();
    onDelete();
  };

  const renderDeleteAction = (side: 'left' | 'right') => (
    <Pressable
      onPress={handleDelete}
      accessibilityRole="button"
      accessibilityLabel={`Eliminar ingrediente ${ingrediente.nombre}`}
      style={[
        styles.deleteAction,
        side === 'left' ? styles.deleteActionLeft : styles.deleteActionRight,
        { backgroundColor: PALETTE.error },
      ]}
    >
      <MaterialIcons name="delete" size={20} color={PALETTE.white} />
    </Pressable>
  );

  return (
    <View style={styles.swipeWrapper}>
      <ReanimatedSwipeable
        ref={swipeableRef}
        friction={2}
        leftThreshold={44}
        rightThreshold={44}
        renderLeftActions={() => renderDeleteAction('left')}
        renderRightActions={() => renderDeleteAction('right')}
        onSwipeableOpen={handleDelete}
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
      </ReanimatedSwipeable>
    </View>
  );
}

const styles = StyleSheet.create({
  swipeWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
  },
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
  deleteAction: {
    width: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteActionLeft: {
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },
  deleteActionRight: {
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
});
