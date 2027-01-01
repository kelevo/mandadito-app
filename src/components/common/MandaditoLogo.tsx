import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILY, useAppTheme } from '../../theme';

export function MandaditoLogo() {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container} accessibilityRole="header" accessibilityLabel="Mandadito">
      <View style={[styles.iconBadge, { backgroundColor: colors.primary }]}>
        <MaterialIcons name="shopping-basket" size={22} color={colors.textOnAccent} />
      </View>
      <Text style={[styles.wordmark, { color: colors.textPrimary }]}>Mandadito</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 24,
    letterSpacing: -0.3,
  },
});
