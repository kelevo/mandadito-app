import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { MandaditoLogo } from '../../components/common/MandaditoLogo';
import { useSettingsStore } from '../../store/useSettingsStore';
import { FONT_FAMILY, PALETTE, TYPOGRAPHY, useAppTheme } from '../../theme';
import type { ThemeMode } from '../../types/mandadito';

const THEME_OPTIONS: {
  value: ThemeMode;
  label: string;
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
}[] = [
  { value: 'light', label: 'Claro', icon: 'light-mode' },
  { value: 'dark', label: 'Oscuro', icon: 'dark-mode' },
  { value: 'system', label: 'Sistema', icon: 'brightness-auto' },
];

export default function AjustesScreen() {
  const { colors, mode, setMode } = useAppTheme();
  const insets = useSafeAreaInsets();
  const driveBackupEnabled = useSettingsStore((s) => s.driveBackupEnabled);
  const driveFolderName = useSettingsStore((s) => s.driveFolderName);
  const setDriveBackupEnabled = useSettingsStore((s) => s.setDriveBackupEnabled);
  const setDriveFolderName = useSettingsStore((s) => s.setDriveFolderName);

  const handleLogoutPress = () => {
    Alert.alert(
      'Modo offline-first activo',
      'El inicio y cierre de sesión con Google se habilitará en una próxima actualización.'
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => router.replace('/(tabs)/semanas')}
          accessibilityRole="button"
          accessibilityLabel="Volver a Semanas"
          style={[styles.backButton, { borderColor: colors.border, backgroundColor: colors.card }]}
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.textPrimary} />
        </Pressable>
        <MandaditoLogo />
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[TYPOGRAPHY.title, { color: colors.accent, marginBottom: 20 }]}>Ajustes</Text>

        <Pressable
          onPress={() => setDriveBackupEnabled(!driveBackupEnabled)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: driveBackupEnabled }}
          style={styles.checkboxRow}
        >
          <View
            style={[
              styles.checkboxBox,
              {
                borderColor: colors.accent,
                backgroundColor: driveBackupEnabled ? colors.accent : 'transparent',
              },
            ]}
          >
            {driveBackupEnabled && (
              <MaterialIcons name="check" size={16} color={colors.textOnAccent} />
            )}
          </View>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary, flex: 1 }]}>
            ¿Guardar recetas en Google Drive?
          </Text>
        </Pressable>

        <View style={styles.fieldGroup}>
          <Text style={[TYPOGRAPHY.bodyMedium, { color: colors.textPrimary, marginBottom: 8 }]}>
            Nombre de la carpeta en google drive
          </Text>
          <TextInput
            value={driveFolderName}
            onChangeText={setDriveFolderName}
            placeholder="Recetas de Mandadito"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBg,
                color: colors.textPrimary,
                borderColor: colors.borderSubtle,
              },
            ]}
          />
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginTop: 6 }]}>
            Guardado localmente en modo offline-first. La sincronización con Google Drive se
            activará en una propuesta posterior.
          </Text>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[TYPOGRAPHY.bodyMedium, { color: colors.textPrimary, marginBottom: 10 }]}>
            Apariencia
          </Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((option) => {
              const selected = mode === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setMode(option.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.themeChip,
                    {
                      backgroundColor: selected ? colors.accent : colors.card,
                      borderColor: selected ? colors.accent : colors.borderSubtle,
                    },
                  ]}
                >
                  <MaterialIcons
                    name={option.icon}
                    size={18}
                    color={selected ? colors.textOnAccent : colors.textPrimary}
                  />
                  <Text
                    style={[
                      styles.themeChipLabel,
                      { color: selected ? colors.textOnAccent : colors.textPrimary },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomAction, { bottom: Math.max(insets.bottom, 14) + 82 }]}>
        <Pressable
          onPress={handleLogoutPress}
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión"
          style={[styles.logoutButton, { backgroundColor: PALETTE.error }]}
        >
          <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>Cerrar sesión</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 38,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 180,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldGroup: {
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  themeChipLabel: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 13,
  },
  bottomAction: {
    position: 'absolute',
    left: 22,
    right: 22,
    bottom: 102,
  },
  logoutButton: {
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.9,
  },
});
