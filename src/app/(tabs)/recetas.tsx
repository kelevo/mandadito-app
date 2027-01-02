import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SwipeableDeleteRow } from '../../components/common/SwipeableDeleteRow';
import { AppHeader } from '../../components/navigation/AppHeader';
import { useRecetasStore } from '../../store/useRecetasStore';
import { FONT_FAMILY, TYPOGRAPHY, useAppTheme } from '../../theme';

export default function RecetasScreen() {
  const { colors } = useAppTheme();
  const recetas = useRecetasStore((s) => s.recetas);
  const hasHydrated = useRecetasStore((s) => s.hasHydrated);
  const seedIfEmpty = useRecetasStore((s) => s.seedIfEmpty);
  const deleteReceta = useRecetasStore((s) => s.deleteReceta);

  useEffect(() => {
    if (hasHydrated) {
      seedIfEmpty();
    }
  }, [hasHydrated, seedIfEmpty]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <AppHeader variant="logo-only" />

        <View style={styles.titleRow}>
          <View style={styles.titleTextGroup}>
            <Text style={[TYPOGRAPHY.title, { color: colors.accent }]}>Recetas</Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              Consulta, edita o agrega tus platillos
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/receta/editar')}
            accessibilityRole="button"
            accessibilityLabel="Crear nueva receta"
            style={({ pressed }) => [
              styles.addButton,
              { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <MaterialIcons name="add" size={22} color={colors.textOnAccent} />
          </Pressable>
        </View>

        <View style={styles.listContainer}>
          {recetas.length > 0 ? (
            recetas.map((receta) => (
              <SwipeableDeleteRow
                key={receta.id}
                borderRadius={16}
                actionWidth={88}
                showLabel
                confirmTitle="Eliminar receta"
                confirmMessage={`¿Quieres eliminar "${receta.nombre}" de tu recetario?`}
                deleteAccessibilityLabel={`Eliminar receta ${receta.nombre}`}
                onConfirmDelete={() => deleteReceta(receta.id)}
              >
                <Pressable
                  onPress={() => router.push(`/receta/${receta.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`Abrir receta ${receta.nombre}`}
                  style={({ pressed }) => [
                    styles.card,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      opacity: pressed ? 0.92 : 1,
                    },
                  ]}
                >
                  <View style={styles.cardInfo}>
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]} numberOfLines={2}>
                      {receta.nombre}
                    </Text>
                    <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                      {receta.ingredientes.length} ingredientes · {receta.pasos.length} pasos
                    </Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={22} color={colors.textPrimary} />
                </Pressable>
              </SwipeableDeleteRow>
            ))
          ) : (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.borderSubtle },
              ]}
            >
              <MaterialIcons name="menu-book" size={38} color={colors.primary} />
              <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary, textAlign: 'center' }]}>
                Aún no tienes recetas guardadas
              </Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, textAlign: 'center' }]}>
                Toca el botón + o abre cualquier comida de tus semanas para convertirla en receta.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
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
    paddingBottom: 140,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  titleTextGroup: {
    flex: 1,
    paddingRight: 12,
  },
  addButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContainer: {
    gap: 12,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardInfo: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 16,
  },
  cardSubtitle: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 13,
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
});
