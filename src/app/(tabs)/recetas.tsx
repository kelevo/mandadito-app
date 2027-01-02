import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '../../components/navigation/AppHeader';
import { TYPOGRAPHY, useAppTheme } from '../../theme';

export default function RecetasScreen() {
  const { colors } = useAppTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.topPadding}>
        <AppHeader variant="logo-only" horizontalPadding={20} />
      </View>

      <View style={styles.body}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.borderSubtle },
          ]}
        >
          <MaterialIcons name="menu-book" size={40} color={colors.primary} />
          <Text style={[TYPOGRAPHY.heading, { color: colors.textPrimary, textAlign: 'center' }]}>
            Recetario en camino
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textMuted, textAlign: 'center' }]}>
            Aquí aparecerán tus recetas completas y las que nutras desde tus semanas planeadas.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topPadding: {
    paddingTop: 12,
  },
  body: {
    flex: 1,
    paddingHorizontal: 22,
    justifyContent: 'center',
    paddingBottom: 110,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
});
