import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '../../components/navigation/AppHeader';
import { useSemanasStore } from '../../store/useSemanasStore';
import { TYPOGRAPHY, useAppTheme } from '../../theme';

export default function RecetaPlaceholderScreen() {
  const { id, semanaId, comidaId, mode } = useLocalSearchParams<{
    id: string;
    semanaId?: string;
    comidaId?: string;
    mode?: string;
  }>();
  const { colors } = useAppTheme();

  const comida = useSemanasStore((s) => {
    const semana = semanaId ? s.semanas.find((item) => item.id === semanaId) : undefined;
    return semana?.comidas.find((item) => item.id === comidaId);
  });

  const isExistingRecipe = mode === 'view' && id !== 'nueva';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.topPadding}>
        <AppHeader variant="with-back" horizontalPadding={20} />
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.borderSubtle },
          ]}
        >
          <MaterialIcons
            name={isExistingRecipe ? 'description' : 'edit-note'}
            size={36}
            color={colors.primary}
          />
          <Text style={[TYPOGRAPHY.heading, { color: colors.accent }]}>
            {isExistingRecipe ? 'Receta Completa (Camino 2)' : 'Crear / Nutrir Receta (Camino 1)'}
          </Text>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>
            {comida ? comida.nombre : `Receta ${id ?? ''}`}
          </Text>

          {!isExistingRecipe && comida && (
            <View style={styles.ingredientsBox}>
              <Text style={[TYPOGRAPHY.bodyMedium, { color: colors.textSecondary }]}>
                Ingredientes precargados desde la comida ({comida.ingredientes.length}):
              </Text>
              {comida.ingredientes.length > 0 ? (
                comida.ingredientes.map((ing) => (
                  <Text key={ing.id} style={[TYPOGRAPHY.caption, { color: colors.textPrimary }]}>
                    • {ing.nombre} ({ing.cantidad} {ing.unidad})
                  </Text>
                ))
              ) : (
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                  Sin ingredientes registrados aún en esta comida.
                </Text>
              )}
            </View>
          )}

          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginTop: 8 }]}>
            La pantalla completa de lectura y edición de recetas (con respaldo en Google Drive) se
            implementará en una próxima propuesta de OpenSpec.
          </Text>
        </View>
      </ScrollView>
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
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    gap: 8,
  },
  ingredientsBox: {
    marginTop: 8,
    gap: 4,
  },
});
