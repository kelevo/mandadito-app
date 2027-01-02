import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '../../components/navigation/AppHeader';
import { getSemanaPendingCount } from '../../store/selectors';
import { useSemanasStore } from '../../store/useSemanasStore';
import { TYPOGRAPHY, useAppTheme } from '../../theme';

export default function MandaditoPlaceholderScreen() {
  const { semanaId } = useLocalSearchParams<{ semanaId: string }>();
  const { colors } = useAppTheme();
  const semana = useSemanasStore((s) => s.semanas.find((item) => item.id === semanaId));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.topPadding}>
        <AppHeader variant="with-back" horizontalPadding={20} />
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
  topPadding: {
    paddingTop: 12,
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
