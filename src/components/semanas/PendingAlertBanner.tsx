import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { FONT_FAMILY, useAppTheme } from '../../theme';

interface PendingAlertBannerProps {
  pendingCount: number;
  onPress: () => void;
}

export function PendingAlertBanner({ pendingCount, onPress }: PendingAlertBannerProps) {
  const { colors } = useAppTheme();

  if (pendingCount <= 0) {
    return null;
  }

  const label =
    pendingCount === 1
      ? 'Te falta por surtir 1 producto en la semana actual'
      : `Te faltan por surtir ${pendingCount} productos en la semana actual`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.banner,
        {
          backgroundColor: colors.errorSoft,
          borderColor: colors.error,
          opacity: pressed ? 0.82 : 1,
        },
      ]}
    >
      <Text style={[styles.text, { color: colors.error }]} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 13,
    textAlign: 'center',
  },
});
