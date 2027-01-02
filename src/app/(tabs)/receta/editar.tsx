import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SwipeableDeleteRow } from '../../../components/common/SwipeableDeleteRow';
import { IngredientFormModal } from '../../../components/detalle-semana/IngredientFormModal';
import { AppHeader } from '../../../components/navigation/AppHeader';
import { BottomBlurDock } from '../../../components/navigation/BottomBlurDock';
import { StepFormModal } from '../../../components/recetas/StepFormModal';
import { useRecetasStore } from '../../../store/useRecetasStore';
import { useSemanasStore } from '../../../store/useSemanasStore';
import { FONT_FAMILY, PALETTE, TYPOGRAPHY, useAppTheme } from '../../../theme';
import type { IngredienteItem } from '../../../types/mandadito';
import { formatQuantityDisplay } from '../../../utils/ingredientValidation';

export default function RecetaEditarScreen() {
  const { recetaId, semanaId, comidaId, mode } = useLocalSearchParams<{
    recetaId?: string;
    semanaId?: string;
    comidaId?: string;
    mode?: string;
  }>();
  const { colors, isDark } = useAppTheme();

  const existingReceta = useRecetasStore((s) =>
    recetaId ? s.recetas.find((item) => item.id === recetaId) : undefined
  );
  const createReceta = useRecetasStore((s) => s.createReceta);
  const updateReceta = useRecetasStore((s) => s.updateReceta);

  const sourceComida = useSemanasStore((s) => {
    if (!semanaId || !comidaId) {
      return undefined;
    }
    const semana = s.semanas.find((item) => item.id === semanaId);
    return semana?.comidas.find((item) => item.id === comidaId);
  });
  const linkRecetaToComida = useSemanasStore((s) => s.linkRecetaToComida);

  const isFromComida = mode === 'from-comida' && !existingReceta;

  const [nombre, setNombre] = useState(
    existingReceta?.nombre ?? sourceComida?.nombre ?? ''
  );
  const [ingredientes, setIngredientes] = useState<IngredienteItem[]>(
    existingReceta?.ingredientes ?? sourceComida?.ingredientes ?? []
  );
  const [pasos, setPasos] = useState<string[]>(existingReceta?.pasos ?? []);
  const [titleError, setTitleError] = useState<string | null>(null);

  const [ingredientModalVisible, setIngredientModalVisible] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<IngredienteItem | null>(null);

  const [stepModalVisible, setStepModalVisible] = useState(false);
  const [editingStepIndex, setEditingStepIndex] = useState<number | null>(null);

  const handleOpenAddIngredient = () => {
    setEditingIngredient(null);
    setIngredientModalVisible(true);
  };

  const handleOpenEditIngredient = (item: IngredienteItem) => {
    setEditingIngredient(item);
    setIngredientModalVisible(true);
  };

  const handleSaveIngredient = (saved: IngredienteItem) => {
    setIngredientes((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      if (exists) {
        return prev.map((item) => (item.id === saved.id ? saved : item));
      }
      return [...prev, saved];
    });
  };

  const handleDeleteIngredient = (ingredientId: string) => {
    setIngredientes((prev) => prev.filter((item) => item.id !== ingredientId));
  };

  const handleOpenAddStep = () => {
    setEditingStepIndex(null);
    setStepModalVisible(true);
  };

  const handleOpenEditStep = (index: number) => {
    setEditingStepIndex(index);
    setStepModalVisible(true);
  };

  const handleSaveStep = (stepText: string) => {
    if (editingStepIndex !== null) {
      setPasos((prev) => prev.map((p, idx) => (idx === editingStepIndex ? stepText : p)));
    } else {
      setPasos((prev) => [...prev, stepText]);
    }
  };

  const handleDeleteStep = (index: number) => {
    setPasos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleBack = () => {
    if (existingReceta) {
      router.replace({
        pathname: '/receta/[id]',
        params: {
          id: existingReceta.id,
          semanaId: semanaId ?? '',
          comidaId: comidaId ?? '',
        },
      });
    } else if (semanaId) {
      router.replace(`/semana/${semanaId}`);
    } else {
      router.replace('/(tabs)/recetas');
    }
  };

  const handleSaveReceta = () => {
    const trimmedName = nombre.trim();
    if (!trimmedName) {
      setTitleError('Ingresa el nombre de la receta.');
      return;
    }

    let savedId: string;

    if (existingReceta) {
      const updated = updateReceta(existingReceta.id, {
        nombre: trimmedName,
        ingredientes,
        pasos,
      });
      savedId = updated?.id ?? existingReceta.id;
    } else {
      const created = createReceta({
        nombre: trimmedName,
        ingredientes,
        pasos,
      });
      savedId = created.id;

      // Camino 1: vincular la nueva receta a la comida origen en la semana
      if (semanaId && comidaId) {
        linkRecetaToComida(semanaId, comidaId, created.id, ingredientes, trimmedName);
      }
    }

    router.replace({
      pathname: '/receta/[id]',
      params: {
        id: savedId,
        semanaId: semanaId ?? '',
        comidaId: comidaId ?? '',
      },
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <AppHeader variant="with-back" onBackPress={handleBack} />

        {isFromComida && (
          <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary, marginBottom: 4 }]}>
            Nutriendo receta desde los ingredientes de tu comida
          </Text>
        )}

        <TextInput
          value={nombre}
          onChangeText={(value) => {
            setNombre(value);
            if (titleError) {
              setTitleError(null);
            }
          }}
          multiline
          placeholder="Nombre de la receta"
          placeholderTextColor={colors.textMuted}
          style={[
            TYPOGRAPHY.title,
            styles.titleInput,
            {
              color: colors.accent,
              borderBottomColor: titleError ? colors.error : 'transparent',
            },
          ]}
        />
        {titleError && (
          <Text style={[TYPOGRAPHY.caption, { color: colors.error, marginBottom: 10 }]}>
            {titleError}
          </Text>
        )}

        {/* Sección Ingredientes */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>Ingredientes</Text>
            <Pressable
              onPress={handleOpenAddIngredient}
              accessibilityRole="button"
              accessibilityLabel="Agregar ingrediente a la receta"
              style={({ pressed }) => [
                styles.addCircleBtn,
                { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <MaterialIcons name="add" size={20} color={colors.textOnAccent} />
            </Pressable>
          </View>

          <View style={[styles.listBox, { backgroundColor: colors.card }]}>
            {ingredientes.length > 0 ? (
              <ScrollView
                nestedScrollEnabled
                persistentScrollbar
                showsVerticalScrollIndicator
                contentContainerStyle={styles.listBoxContent}
              >
                {ingredientes.map((ing) => (
                  <SwipeableDeleteRow
                    key={ing.id}
                    borderRadius={12}
                    actionWidth={64}
                    confirmTitle="Eliminar ingrediente"
                    confirmMessage={`¿Quieres eliminar "${ing.nombre}" de esta receta?`}
                    deleteAccessibilityLabel={`Eliminar ingrediente ${ing.nombre}`}
                    onConfirmDelete={() => handleDeleteIngredient(ing.id)}
                  >
                    <Pressable
                      onPress={() => handleOpenEditIngredient(ing)}
                      accessibilityRole="button"
                      accessibilityLabel={`Editar ingrediente ${ing.nombre}`}
                      style={({ pressed }) => [
                        styles.ingredientPillRow,
                        {
                          backgroundColor: colors.background,
                          opacity: pressed ? 0.88 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.ingredientPillName, { color: colors.textPrimary }]}
                        numberOfLines={1}
                      >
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
                    </Pressable>
                  </SwipeableDeleteRow>
                ))}
              </ScrollView>
            ) : (
              <View style={styles.emptyBox}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, textAlign: 'center' }]}>
                  Toca + para agregar ingredientes. Desliza para eliminar o toca para editar.
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Sección Pasos de preparación */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
              Pasos de preparación
            </Text>
            <Pressable
              onPress={handleOpenAddStep}
              accessibilityRole="button"
              accessibilityLabel="Agregar paso de preparación"
              style={({ pressed }) => [
                styles.addCircleBtn,
                { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <MaterialIcons name="add" size={20} color={colors.textOnAccent} />
            </Pressable>
          </View>

          <View style={[styles.stepsBox, { backgroundColor: colors.card }]}>
            {pasos.length > 0 ? (
              <ScrollView
                nestedScrollEnabled
                persistentScrollbar
                showsVerticalScrollIndicator
                contentContainerStyle={styles.listBoxContent}
              >
                {pasos.map((paso, index) => (
                  <SwipeableDeleteRow
                    key={`step-${index}`}
                    borderRadius={14}
                    actionWidth={64}
                    confirmTitle="Eliminar paso"
                    confirmMessage={`¿Quieres eliminar el Paso ${index + 1}?`}
                    deleteAccessibilityLabel={`Eliminar paso ${index + 1}`}
                    onConfirmDelete={() => handleDeleteStep(index)}
                  >
                    <Pressable
                      onPress={() => handleOpenEditStep(index)}
                      accessibilityRole="button"
                      accessibilityLabel={`Editar paso ${index + 1}`}
                      style={({ pressed }) => [
                        styles.stepCard,
                        {
                          backgroundColor: colors.background,
                          opacity: pressed ? 0.88 : 1,
                        },
                      ]}
                    >
                      <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>
                        Paso {index + 1}
                      </Text>
                      <Text style={[styles.stepDesc, { color: colors.textSecondary }]}>{paso}</Text>
                    </Pressable>
                  </SwipeableDeleteRow>
                ))}
              </ScrollView>
            ) : (
              <View style={styles.emptyBox}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, textAlign: 'center' }]}>
                  Toca + para agregar los pasos de preparación de esta receta.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <BottomBlurDock>
        <Pressable
          onPress={handleSaveReceta}
          accessibilityRole="button"
          accessibilityLabel="Guardar receta"
          style={({ pressed }) => [
            styles.ctaButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>Guardar receta</Text>
        </Pressable>
      </BottomBlurDock>

      <IngredientFormModal
        key={`ing-modal-${editingIngredient?.id ?? 'new'}-${ingredientModalVisible ? 'open' : 'closed'}`}
        visible={ingredientModalVisible}
        initialIngredient={editingIngredient}
        wrapInModal
        onClose={() => setIngredientModalVisible(false)}
        onSave={handleSaveIngredient}
      />

      <StepFormModal
        key={`step-modal-${editingStepIndex ?? 'new'}-${stepModalVisible ? 'open' : 'closed'}`}
        visible={stepModalVisible}
        stepNumber={editingStepIndex !== null ? editingStepIndex + 1 : pasos.length + 1}
        initialText={editingStepIndex !== null ? pasos[editingStepIndex] : ''}
        isEditing={editingStepIndex !== null}
        onClose={() => setStepModalVisible(false)}
        onSave={handleSaveStep}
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
    paddingBottom: 200,
  },
  titleInput: {
    paddingVertical: 4,
    marginBottom: 14,
    borderBottomWidth: 1,
  },
  sectionBlock: {
    marginBottom: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionHeading: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 17,
  },
  addCircleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listBox: {
    borderRadius: 18,
    padding: 12,
    maxHeight: 220,
  },
  stepsBox: {
    borderRadius: 18,
    padding: 12,
    maxHeight: 260,
  },
  listBoxContent: {
    gap: 8,
    paddingRight: 4,
  },
  ingredientPillRow: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  ingredientPillName: {
    flex: 1,
    fontFamily: FONT_FAMILY.medium,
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
  stepCard: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4,
  },
  stepTitle: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 15,
  },
  stepDesc: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  emptyBox: {
    paddingVertical: 20,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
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
