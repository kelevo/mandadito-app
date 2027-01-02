import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useAppTheme } from '../../theme';
import { MandaditoLogo } from '../common/MandaditoLogo';

export type AppHeaderVariant = 'logo-only' | 'with-back';

interface AppHeaderProps {
  variant: AppHeaderVariant;
  onBackPress?: () => void;
  backAccessibilityLabel?: string;
  horizontalPadding?: number;
}

/**
 * Encabezado único de Mandadito.
 * Garantiza posición, tamaño de logo (151×32) y espaciados idénticos en todas las vistas
 * tanto en su variante solo logo (`logo-only`) como con botón de regreso (`with-back`).
 */
export function AppHeader({
  variant,
  onBackPress,
  backAccessibilityLabel = 'Volver',
  horizontalPadding = 0,
}: AppHeaderProps) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, { paddingHorizontal: horizontalPadding }]}>
      {variant === 'with-back' ? (
        <Pressable
          onPress={onBackPress ?? (() => router.back())}
          accessibilityRole="button"
          accessibilityLabel={backAccessibilityLabel}
          style={[
            styles.backButton,
            { borderColor: colors.border, backgroundColor: colors.card },
          ]}
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.textPrimary} />
        </Pressable>
      ) : (
        <View style={styles.slot} />
      )}

      <MandaditoLogo />

      <View style={styles.slot} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 40,
    marginTop: 8,
    marginBottom: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slot: {
    width: 38,
    height: 38,
  },
});
