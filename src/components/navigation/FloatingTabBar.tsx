import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { BlurView } from 'expo-blur';
import type { Tabs } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILY, useAppTheme } from '../../theme';

type TabIconName = React.ComponentProps<typeof MaterialIcons>['name'];
type BottomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_CONFIG: Record<string, { label: string; icon: TabIconName }> = {
  semanas: { label: 'Semanas', icon: 'calendar-today' },
  recetas: { label: 'Recetas', icon: 'menu-book' },
  ajustes: { label: 'Ajustes', icon: 'settings' },
};

const ROUTES_WITH_BOTTOM_DOCK = new Set([
  'semanas',
  'ajustes',
  'semana/[id]',
  'receta/[id]',
  'receta/editar',
]);

export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const { colors, isDark } = useAppTheme();
  const activeRouteName = state.routes[state.index]?.name ?? '';
  const showOwnBlurBackdrop = !ROUTES_WITH_BOTTOM_DOCK.has(activeRouteName);

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        showOwnBlurBackdrop && styles.wrapperWithBackdrop,
        { paddingBottom: insets.bottom + 14 },
      ]}
    >
      {showOwnBlurBackdrop && (
        <>
          <BlurView
            intensity={24}
            tint={isDark ? 'dark' : 'light'}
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
        </>
      )}

      <View
        style={[
          styles.bar,
          {
            backgroundColor: colors.tabBarBg,
            borderColor: isDark ? colors.borderSubtle : '#E2E8F8',
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const config = TAB_CONFIG[route.name];
          if (!config) {
            return null;
          }

          const { options } = descriptors[route.key];
          const isFocused =
            state.index === index ||
            (route.name === 'semanas' && activeRouteName === 'semana/[id]') ||
            (route.name === 'recetas' &&
              (activeRouteName === 'receta/[id]' || activeRouteName === 'receta/editar'));

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            const isAlreadyOnExactRoute = state.index === index;
            if (!isAlreadyOnExactRoute && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          const tintColor = isFocused ? colors.accent : colors.tabBarInactive;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? config.label}
              onPress={onPress}
              style={styles.tabButton}
            >
              <MaterialIcons name={config.icon} size={23} color={tintColor} />
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: tintColor,
                    fontFamily: isFocused ? FONT_FAMILY.semiBold : FONT_FAMILY.regular,
                  },
                ]}
              >
                {config.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 22,
    backgroundColor: 'transparent',
  },
  wrapperWithBackdrop: {
    paddingTop: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    paddingHorizontal: 12,
    shadowColor: '#091540',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 8,
  },
  tabLabel: {
    fontSize: 12,
  },
});
