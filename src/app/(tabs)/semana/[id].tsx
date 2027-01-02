import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DaySelector, DIA_FULL_NAME } from '../../../components/detalle-semana/DaySelector';
import { MealCard } from '../../../components/detalle-semana/MealCard';
import { MealFormModal, type SaveMealPayload } from '../../../components/detalle-semana/MealFormModal';
import { AppHeader } from '../../../components/navigation/AppHeader';
import { BottomBlurDock } from '../../../components/navigation/BottomBlurDock';
import { PendingAlertBanner } from '../../../components/semanas/PendingAlertBanner';
import { getComidasByDia, getSemanaPendingCount } from '../../../store/selectors';
import { useSemanasStore } from '../../../store/useSemanasStore';
import { FONT_FAMILY, TYPOGRAPHY, useAppTheme } from '../../../theme';
import type { ComidaSlot, DiaSemana } from '../../../types/mandadito';

function formatSemanaTitle(etiquetaRango: string): string {
  const trimmed = etiquetaRango.trim();
  if (/^semana\b/i.test(trimmed)) {
    return trimmed;
  }
  return `Semana del ${trimmed}`;
}

export default function DetalleSemanaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();

  const semana = useSemanasStore((s) => s.semanas.find((item) => item.id === id));
  const addComida = useSemanasStore((s) => s.addComida);
  const updateComida = useSemanasStore((s) => s.updateComida);
  const removeComida = useSemanasStore((s) => s.removeComida);

  const [selectedDay, setSelectedDay] = useState<DiaSemana>('Dom');
  const [mealModalVisible, setMealModalVisible] = useState(false);
  const [editingComida, setEditingComida] = useState<ComidaSlot | null>(null);

  const pendingCount = useMemo(
    () => (semana ? getSemanaPendingCount(semana) : 0),
    [semana]
  );
  const showPendingAlert = Boolean(semana?.surtidoActivo) && pendingCount > 0;

  const comidasDelDia = useMemo(
    () => (semana ? getComidasByDia(semana, selectedDay) : []),
    [semana, selectedDay]
  );

  const openAddMealModal = () => {
    setEditingComida(null);
    setMealModalVisible(true);
  };

  const handleSaveMeal = (payload: SaveMealPayload) => {
    if (!semana) {
      return;
    }
    if (editingComida) {
      updateComida(semana.id, editingComida.id, payload);
    } else {
      addComida(semana.id, payload);
    }
  };

  const handleOpenComida = (comida: ComidaSlot) => {
    if (!semana) {
      return;
    }

    if (comida.recetaId) {
      router.push({
        pathname: '/receta/[id]',
        params: {
          id: comida.recetaId,
          semanaId: semana.id,
          comidaId: comida.id,
          mode: 'view',
        },
      });
    } else {
      router.push({
        pathname: '/receta/[id]',
        params: {
          id: 'nueva',
          semanaId: semana.id,
          comidaId: comida.id,
          mode: 'from-comida',
        },
      });
    }
  };

  if (!semana) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.topPadding}>
          <AppHeader
            variant="with-back"
            horizontalPadding={20}
            onBackPress={() => router.replace('/(tabs)/semanas')}
            backAccessibilityLabel="Volver a Semanas"
          />
        </View>

        <View style={styles.notFoundWrapper}>
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.card, borderColor: colors.borderSubtle },
            ]}
          >
            <MaterialIcons name="event-busy" size={36} color={colors.primary} />
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary, textAlign: 'center' }]}>
              No encontramos esta semana
            </Text>
            <Pressable
              onPress={() => router.replace('/(tabs)/semanas')}
              style={[styles.emptyActionBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.emptyActionText, { color: colors.textOnAccent }]}>
                Volver a Semanas
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const weekTitle = formatSemanaTitle(semana.etiquetaRango);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AppHeader
          variant="with-back"
          onBackPress={() => router.replace('/(tabs)/semanas')}
          backAccessibilityLabel="Volver a Semanas"
        />

        {showPendingAlert && (
          <View style={styles.alertWrapper}>
            <PendingAlertBanner
              pendingCount={pendingCount}
              onPress={() => router.push(`/mandadito/${semana.id}`)}
            />
          </View>
        )}

        <Text style={[styles.weekTitle, { color: colors.textPrimary }]}>{weekTitle}</Text>

        <View style={styles.daySelectorWrapper}>
          <DaySelector selectedDay={selectedDay} onSelectDay={setSelectedDay} />
        </View>

        <View style={styles.dayHeaderRow}>
          <Text style={[TYPOGRAPHY.title, { color: colors.accent }]}>
            {DIA_FULL_NAME[selectedDay]}
          </Text>
          <Pressable
            onPress={openAddMealModal}
            accessibilityRole="button"
            accessibilityLabel={`Agregar comida para ${DIA_FULL_NAME[selectedDay]}`}
            style={({ pressed }) => [
              styles.addMealButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <MaterialIcons name="add" size={22} color={colors.textOnAccent} />
          </Pressable>
        </View>

        <View style={styles.mealsList}>
          {comidasDelDia.length > 0 ? (
            comidasDelDia.map((comida) => (
              <MealCard
                key={comida.id}
                comida={comida}
                onPress={() => handleOpenComida(comida)}
                onDelete={() => removeComida(semana.id, comida.id)}
              />
            ))
          ) : (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.borderSubtle },
              ]}
            >
              <MaterialIcons name="restaurant-menu" size={34} color={colors.primary} />
              <Text
                style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary, textAlign: 'center' }]}
              >
                Sin comidas para el {DIA_FULL_NAME[selectedDay].toLowerCase()}
              </Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, textAlign: 'center' }]}>
                Toca el botón + para agregar desayunos, comidas, cenas o complementos.
              </Text>
              <Pressable
                onPress={openAddMealModal}
                style={[styles.emptyActionBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.emptyActionText, { color: colors.textOnAccent }]}>
                  Agregar comida
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>

      <BottomBlurDock>
        <Pressable
          onPress={() => router.push(`/mandadito/${semana.id}`)}
          accessibilityRole="button"
          accessibilityLabel="Ver mandadito"
          style={({ pressed }) => [
            styles.ctaButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>Ver mandadito</Text>
        </Pressable>
      </BottomBlurDock>

      <MealFormModal
        key={`${editingComida?.id ?? 'new'}-${selectedDay}-${mealModalVisible ? 'open' : 'closed'}`}
        visible={mealModalVisible}
        semanaLabel={weekTitle}
        dia={selectedDay}
        initialComida={editingComida}
        onClose={() => setMealModalVisible(false)}
        onSave={handleSaveMeal}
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
    paddingBottom: 195,
  },
  topPadding: {
    paddingTop: 12,
  },
  alertWrapper: {
    marginBottom: 14,
  },
  weekTitle: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 17,
    marginBottom: 14,
  },
  daySelectorWrapper: {
    marginBottom: 20,
  },
  dayHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  addMealButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealsList: {
    gap: 12,
  },
  notFoundWrapper: {
    flex: 1,
    paddingHorizontal: 22,
    justifyContent: 'center',
    paddingBottom: 120,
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
