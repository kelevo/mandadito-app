import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useRef } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { FONT_FAMILY, PALETTE, useAppTheme } from '../../theme';
import type { ComidaSlot } from '../../types/mandadito';

interface MealCardProps {
  comida: ComidaSlot;
  onPress: () => void;
  onDelete: () => void;
}

export function MealCard({ comida, onPress, onDelete }: MealCardProps) {
  const { colors } = useAppTheme();
  const swipeableRef = useRef<SwipeableMethods>(null);

  const confirmDelete = () => {
    Alert.alert(
      'Eliminar comida',
      `¿Quieres eliminar "${comida.nombre}" de este día?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
          onPress: () => swipeableRef.current?.close(),
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            swipeableRef.current?.close();
            onDelete();
          },
        },
      ],
      {
        cancelable: true,
        onDismiss: () => swipeableRef.current?.close(),
      }
    );
  };

  const renderDeleteAction = (side: 'left' | 'right') => (
    <Pressable
      onPress={confirmDelete}
      accessibilityRole="button"
      accessibilityLabel={`Eliminar ${comida.nombre}`}
      style={[
        styles.deleteAction,
        side === 'left' ? styles.deleteActionLeft : styles.deleteActionRight,
        { backgroundColor: PALETTE.error },
      ]}
    >
      <MaterialIcons name="delete" size={24} color={PALETTE.white} />
      <Text style={styles.deleteText}>Eliminar</Text>
    </Pressable>
  );

  return (
    <View style={styles.swipeContainer}>
      <ReanimatedSwipeable
        ref={swipeableRef}
        friction={2}
        leftThreshold={48}
        rightThreshold={48}
        renderLeftActions={() => renderDeleteAction('left')}
        renderRightActions={() => renderDeleteAction('right')}
        onSwipeableOpen={confirmDelete}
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
      </ReanimatedSwipeable>
    </View>
  );
}

const styles = StyleSheet.create({
  swipeContainer: {
    borderRadius: 16,
    overflow: 'hidden',
  },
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
  deleteAction: {
    width: 96,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  deleteActionLeft: {
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  deleteActionRight: {
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
  },
  deleteText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 12,
    color: PALETTE.white,
  },
});
