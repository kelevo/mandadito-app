import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '../../../components/navigation/AppHeader';
import { BottomBlurDock } from '../../../components/navigation/BottomBlurDock';
import { useRecetasStore } from '../../../store/useRecetasStore';
import { useSettingsStore } from '../../../store/useSettingsStore';
import { FONT_FAMILY, PALETTE, TYPOGRAPHY, useAppTheme } from '../../../theme';
import { formatQuantityDisplay } from '../../../utils/ingredientValidation';

export default function RecetaCompletaScreen() {
  const { id, semanaId, comidaId, mode } = useLocalSearchParams<{
    id: string;
    semanaId?: string;
    comidaId?: string;
    mode?: string;
  }>();
  const { colors, isDark } = useAppTheme();
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const recetas = useRecetasStore((s) => s.recetas);
  const hasHydrated = useRecetasStore((s) => s.hasHydrated);
  const seedIfEmpty = useRecetasStore((s) => s.seedIfEmpty);
  const driveBackupEnabled = useSettingsStore((s) => s.driveBackupEnabled);

  useEffect(() => {
    if (hasHydrated) {
      seedIfEmpty();
    }
  }, [hasHydrated, seedIfEmpty]);

  // Camino 1: comida sin receta vinculada -> abrir editor precargado
  if (id === 'nueva' || mode === 'from-comida') {
    return (
      <Redirect
        href={{
          pathname: '/receta/editar',
          params: {
            semanaId: semanaId ?? '',
            comidaId: comidaId ?? '',
            mode: 'from-comida',
          },
        }}
      />
    );
  }

  const receta = recetas.find((item) => item.id === id);

  // Alto útil disponible descontando encabezado, safe areas, título y dock inferior
  const reservedHeight =
    insets.top + 12 + 70 + 76 + (insets.bottom + 14 + 68 + 14 + 78);
  const availableBodyHeight = Math.max(360, windowHeight - reservedHeight);
  const sectionMaxHeight = Math.round(availableBodyHeight * 0.4);

  const handleBack = () => {
    if (semanaId) {
      router.replace(`/semana/${semanaId}`);
    } else {
      router.replace('/(tabs)/recetas');
    }
  };

  if (!receta) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.topPadding}>
          <AppHeader variant="with-back" horizontalPadding={20} onBackPress={handleBack} />
        </View>
        <View style={styles.notFoundWrap}>
          <View
            style={[
              styles.notFoundCard,
              { backgroundColor: colors.card, borderColor: colors.borderSubtle },
            ]}
          >
            <MaterialIcons name="menu-book" size={38} color={colors.primary} />
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary, textAlign: 'center' }]}>
              No encontramos esta receta
            </Text>
            <Pressable
              onPress={handleBack}
              style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>Volver</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const articulosLabel =
    receta.ingredientes.length === 1
      ? '1 artículo'
      : `${receta.ingredientes.length} artículos`;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.screenBody}>
        <AppHeader variant="with-back" onBackPress={handleBack} />

        <Text style={[TYPOGRAPHY.title, styles.recipeTitle, { color: colors.accent }]}>
          {receta.nombre}
        </Text>

        {/* Sección Ingredientes: altura máxima 40% del alto útil con scroll interno */}
        <View
          style={[
            styles.sectionCard,
            {
              maxHeight: sectionMaxHeight,
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Ingredientes</Text>
            <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
              {articulosLabel}
            </Text>
          </View>

          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator
            contentContainerStyle={styles.sectionScrollContent}
          >
            {receta.ingredientes.length > 0 ? (
              receta.ingredientes.map((ing, index) => (
                <View
                  key={ing.id}
                  style={[
                    styles.ingredientRow,
                    index < receta.ingredientes.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[styles.ingredientName, { color: colors.textPrimary }]}>
                    {ing.nombre}
                  </Text>
                  <View
                    style={[
                      styles.qtyBadge,
                      { backgroundColor: isDark ? colors.border : colors.tertiary },
                    ]}
                  >
                    <Text
                      style={[
                        styles.qtyBadgeText,
                        { color: isDark ? colors.textPrimary : PALETTE.chipActive },
                      ]}
                    >
                      {formatQuantityDisplay(ing.cantidad, ing.unidad)}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                Sin ingredientes registrados todavía.
              </Text>
            )}
          </ScrollView>
        </View>

        {/* Sección Preparación: altura máxima 40% del alto útil con scroll interno */}
        <View
          style={[
            styles.sectionCard,
            {
              maxHeight: sectionMaxHeight,
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Preparación</Text>
          </View>

          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator
            contentContainerStyle={styles.stepsScrollContent}
          >
            {receta.pasos.length > 0 ? (
              receta.pasos.map((paso, index) => (
                <View key={`${receta.id}-paso-${index}`} style={styles.stepRow}>
                  <View
                    style={[
                      styles.stepBadge,
                      { backgroundColor: isDark ? colors.border : colors.tertiary },
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepBadgeText,
                        { color: isDark ? colors.textPrimary : PALETTE.chipActive },
                      ]}
                    >
                      {index + 1}
                    </Text>
                  </View>
                  <Text style={[styles.stepText, { color: colors.textPrimary }]}>{paso}</Text>
                </View>
              ))
            ) : (
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                Aún no hay pasos de preparación. Toca &ldquo;Editar receta&rdquo; para agregarlos.
              </Text>
            )}
          </ScrollView>
        </View>
      </View>

      <BottomBlurDock>
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/receta/editar',
              params: {
                recetaId: receta.id,
                semanaId: semanaId ?? '',
                comidaId: comidaId ?? '',
                mode: 'edit',
              },
            })
          }
          accessibilityRole="button"
          accessibilityLabel="Editar receta"
          style={({ pressed }) => [
            styles.ctaButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>Editar receta</Text>
        </Pressable>

        {driveBackupEnabled && (
          <View style={styles.driveSyncRow}>
            <MaterialIcons name="cloud-done" size={16} color={colors.textPrimary} />
            <Text style={[styles.driveSyncText, { color: colors.textSecondary }]}>
              Receta sincronizada correctamente en Google Drive
            </Text>
          </View>
        )}
      </BottomBlurDock>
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
  screenBody: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 14,
  },
  recipeTitle: {
    marginBottom: 4,
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 17,
  },
  sectionCount: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 13,
  },
  sectionScrollContent: {
    paddingBottom: 2,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    gap: 10,
  },
  ingredientName: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
  },
  qtyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  qtyBadgeText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 12,
  },
  stepsScrollContent: {
    gap: 11,
    paddingBottom: 2,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepBadgeText: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 12,
  },
  stepText: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 14,
    lineHeight: 20,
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
  driveSyncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  driveSyncText: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 12,
  },
  notFoundWrap: {
    flex: 1,
    paddingHorizontal: 22,
    justifyContent: 'center',
    paddingBottom: 120,
  },
  notFoundCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  emptyBtn: {
    paddingHorizontal: 22,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
