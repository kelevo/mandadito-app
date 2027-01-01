import { BlurView } from 'expo-blur';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '../../theme';

interface BottomBlurDockProps {
  children: React.ReactNode;
}

/**
 * Contenedor inferior flotante con esquinas superiores redondeadas (20px)
 * y efecto Background Blur (equivalente a Blur 8 en Figma) que envuelve
 * el CTA inferior y el espacio detrás de la barra flotante de pestañas.
 */
export function BottomBlurDock({ children }: BottomBlurDockProps) {
  const { isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const bottomSpaceForTabBar = insets.bottom + 14 + 68 + 14;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.dock, { paddingBottom: bottomSpaceForTabBar }]}
    >
      <BlurView
        intensity={24}
        tint={isDark ? 'dark' : 'light'}
        experimentalBlurMethod="dimezisBlurView"
        style={StyleSheet.absoluteFill}
      />
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: isDark
              ? 'rgba(9, 21, 64, 0.35)'
              : 'rgba(255, 255, 255, 0.10)',
          },
        ]}
      />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
    paddingTop: 12,
    paddingHorizontal: 22,
  },
  content: {
    zIndex: 1,
  },
});
