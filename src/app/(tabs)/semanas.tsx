import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { MandaditoLogo } from '../../components/common/MandaditoLogo';
import { PendingAlertBanner } from '../../components/semanas/PendingAlertBanner';
import { WeekActionModal } from '../../components/semanas/WeekActionModal';
import { WeekCard } from '../../components/semanas/WeekCard';
import { MONTHS_ES, YearMonthFilter } from '../../components/semanas/YearMonthFilter';
import {
  getAvailableYears,
  getCurrentSemana,
  getSemanaPendingCount,
  getSemanasByYearAndMonth,
} from '../../store/selectors';
import { useSemanasStore } from '../../store/useSemanasStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { FONT_FAMILY, TYPOGRAPHY, useAppTheme } from '../../theme';

export default function SemanasScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const userName = useSettingsStore((s) => s.userName);

  const semanas = useSemanasStore((s) => s.semanas);
  const selectedYear = useSemanasStore((s) => s.selectedYear);
  const selectedMonth = useSemanasStore((s) => s.selectedMonth);
  const hasHydrated = useSemanasStore((s) => s.hasHydrated);
  const setSelectedYear = useSemanasStore((s) => s.setSelectedYear);
  const setSelectedMonth = useSemanasStore((s) => s.setSelectedMonth);
  const seedIfEmpty = useSemanasStore((s) => s.seedIfEmpty);
  const createSemana = useSemanasStore((s) => s.createSemana);
  const duplicateSemana = useSemanasStore((s) => s.duplicateSemana);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'duplicate'>('create');
  const [duplicateSourceId, setDuplicateSourceId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (hasHydrated) {
      seedIfEmpty();
    }
  }, [hasHydrated, seedIfEmpty]);

  const availableYears = useMemo(() => getAvailableYears(semanas), [semanas]);
  const currentSemana = useMemo(() => getCurrentSemana(semanas), [semanas]);
  const currentPendingCount = useMemo(
    () => (currentSemana ? getSemanaPendingCount(currentSemana) : 0),
    [currentSemana]
  );
  const visibleSemanas = useMemo(
    () => getSemanasByYearAndMonth(semanas, selectedYear, selectedMonth),
    [semanas, selectedYear, selectedMonth]
  );

  const targetMandaditoSemana = currentSemana ?? visibleSemanas[0];

  const openCreateModal = () => {
    setModalMode('create');
    setDuplicateSourceId(undefined);
    setModalVisible(true);
  };

  const openDuplicateModal = (sourceId: string) => {
    setModalMode('duplicate');
    setDuplicateSourceId(sourceId);
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoRow}>
          <MandaditoLogo />
        </View>

        {currentSemana && (
          <View style={styles.alertWrapper}>
            <PendingAlertBanner
              pendingCount={currentPendingCount}
              onPress={() => router.push(`/mandadito/${currentSemana.id}`)}
            />
          </View>
        )}

        <View style={styles.greetingRow}>
          <View style={styles.greetingTextGroup}>
            <Text style={[TYPOGRAPHY.title, { color: colors.accent }]}>Hola {userName}</Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              Revisa o planea tus semanas
            </Text>
          </View>

          <Pressable
            onPress={openCreateModal}
            accessibilityRole="button"
            accessibilityLabel="Crear o duplicar semana"
            style={[styles.addWeekButton, { backgroundColor: colors.accent }]}
          >
            <MaterialIcons name="add" size={22} color={colors.textOnAccent} />
          </Pressable>
        </View>

        <View style={styles.filterWrapper}>
          <YearMonthFilter
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            availableYears={availableYears}
            onSelectYear={setSelectedYear}
            onSelectMonth={setSelectedMonth}
          />
        </View>

        <View style={styles.listContainer}>
          {visibleSemanas.length > 0 ? (
            visibleSemanas.map((semana) => (
              <WeekCard
                key={semana.id}
                semana={semana}
                onPress={() => router.push(`/semana/${semana.id}`)}
                onDuplicatePress={() => openDuplicateModal(semana.id)}
              />
            ))
          ) : (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.borderSubtle },
              ]}
            >
              <MaterialIcons name="event-note" size={34} color={colors.primary} />
              <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary, textAlign: 'center' }]}>
                Sin semanas en {MONTHS_ES[selectedMonth - 1]} {selectedYear}
              </Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, textAlign: 'center' }]}>
                Crea una nueva semana o duplica una anterior para comenzar a planear.
              </Text>
              <Pressable
                onPress={openCreateModal}
                style={[styles.emptyActionBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.emptyActionText, { color: colors.textOnAccent }]}>
                  Crear semana
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>

      {targetMandaditoSemana && (
        <View
          style={[styles.ctaContainer, { bottom: Math.max(insets.bottom, 14) + 82 }]}
          pointerEvents="box-none"
        >
          <Pressable
            onPress={() => router.push(`/mandadito/${targetMandaditoSemana.id}`)}
            accessibilityRole="button"
            accessibilityLabel="Ver mandadito"
            style={({ pressed }) => [
              styles.ctaButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 },
            ]}
          >
            <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>Ver mandadito</Text>
          </Pressable>
        </View>
      )}

      <WeekActionModal
        key={`${modalMode}-${duplicateSourceId ?? 'new'}-${modalVisible ? 'open' : 'closed'}`}
        visible={modalVisible}
        initialMode={modalMode}
        initialSourceSemanaId={duplicateSourceId}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        semanas={semanas}
        onClose={() => setModalVisible(false)}
        onCreate={(params) => {
          createSemana(params);
        }}
        onDuplicate={(params) => {
          duplicateSemana(params);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 175,
  },
  logoRow: {
    marginBottom: 14,
  },
  alertWrapper: {
    marginBottom: 16,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  greetingTextGroup: {
    flex: 1,
    paddingRight: 12,
  },
  addWeekButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#091540',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  filterWrapper: {
    marginBottom: 18,
  },
  listContainer: {
    gap: 12,
  },
  emptyCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyActionBtn: {
    marginTop: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  emptyActionText: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 14,
  },
  ctaContainer: {
    position: 'absolute',
    left: 22,
    right: 22,
    bottom: 102,
  },
  ctaButton: {
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#091540',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
});
