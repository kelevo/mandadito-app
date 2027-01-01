import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MandaditoLogo } from '../../components/common/MandaditoLogo';
import { getSemanaComidasCount, getSemanaPendingCount } from '../../store/selectors';
import { useSemanasStore } from '../../store/useSemanasStore';
import { TYPOGRAPHY, useAppTheme } from '../../theme';

export default function SemanaDetailPlaceholderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const semana = useSemanasStore((s) => s.semanas.find((item) => item.id === id));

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
          <Text style={[TYPOGRAPHY.heading, { color: colors.accent }]}>Detalle de Semana</Text>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>
            {semana ? semana.etiquetaRango : `Semana ${id ?? ''}`}
          </Text>
          {semana && (
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              {getSemanaComidasCount(semana)} comidas | {getSemanaPendingCount(semana)} productos
              por surtir
            </Text>
          )}
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginTop: 8 }]}>
            La vista completa de días (Dom–Sáb) y comidas con swipe-to-delete se implementará en la
            siguiente propuesta de OpenSpec.
          </Text>
          {semana && (
            <Pressable
              onPress={() => router.push(`/mandadito/${semana.id}`)}
              style={[styles.ctaButton, { backgroundColor: colors.primary }]}
            >
              <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>Ver mandadito</Text>
            </Pressable>
          )}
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
  ctaButton: {
    marginTop: 14,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
