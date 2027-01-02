import {
  Fredoka_400Regular,
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
  useFonts,
} from '@expo-google-fonts/fredoka';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppSplashScreen } from '../components/common/AppSplashScreen';
import { useRecetasStore } from '../store/useRecetasStore';
import { useSemanasStore } from '../store/useSemanasStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { ThemeProvider, useAppTheme } from '../theme';

const SPLASH_FALLBACK_TIMEOUT_MS = 1500;

interface RootNavigatorProps {
  fontsReady: boolean;
}

function RootNavigator({ fontsReady }: RootNavigatorProps) {
  const { colors, isDark } = useAppTheme();
  const semanasHydrated = useSemanasStore((s) => s.hasHydrated);
  const [recetasHydrated, setRecetasHydrated] = useState(() =>
    useRecetasStore.persist.hasHydrated()
  );
  const [settingsHydrated, setSettingsHydrated] = useState(() =>
    useSettingsStore.persist.hasHydrated()
  );
  const [fallbackElapsed, setFallbackElapsed] = useState(false);

  useEffect(() => {
    const unsubRecetas = useRecetasStore.persist.onFinishHydration(() => {
      setRecetasHydrated(true);
    });
    const unsubSettings = useSettingsStore.persist.onFinishHydration(() => {
      setSettingsHydrated(true);
    });
    const timer = setTimeout(() => {
      setFallbackElapsed(true);
    }, SPLASH_FALLBACK_TIMEOUT_MS);

    return () => {
      unsubRecetas();
      unsubSettings();
      clearTimeout(timer);
    };
  }, []);

  const storesReady =
    (semanasHydrated && recetasHydrated && settingsHydrated) || fallbackElapsed;
  const isAppReady = fontsReady && storesReady;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {fontsReady && (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="mandadito/[semanaId]" />
        </Stack>
      )}
      <AppSplashScreen visible={!isAppReady} />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_400Regular,
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
  });

  const fontsReady = fontsLoaded || Boolean(fontError);

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootNavigator fontsReady={fontsReady} />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
