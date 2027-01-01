import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MandaditoLogo } from '../../components/common/MandaditoLogo';
import { getSemanaPendingCount } from '../../store/selectors';
import { useSemanasStore } from '../../store/useSemanasStore';
import { TYPOGRAPHY, useAppTheme } from '../../theme';

export default function MandaditoPlaceholderScreen() {
  const { semanaId } = useLocalSearchParams<{ semanaId: string }>();
  const { colors } = useAppTheme();
  const semana = useSemanasStore((s) => s.semanas.find((item) => item.id === semanaId));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={[styles.backButton, { borderColor: colors.border, backgroundColor: colors.card }]}
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.textPrimary} />
        </Pressable>
        <MandaditoLogo />
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.body}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[TYPOGRAPHY.heading, { color: colors.accent }]}>El Mandadito</Text>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>
            {semana ? semana.etiquetaRango : `Semana ${semanaId ?? ''}`}
          </Text>
          {semana && (
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              Productos pendientes por surtir: {getSemanaPendingCount(semana)}
            </Text>
          )}
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginTop: 8 }]}>
            La checklist consolidada por categoría y artículos extra se implementará en la siguiente
            propuesta de OpenSpec.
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
  body: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 24,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    gap: 8,
  },
});
