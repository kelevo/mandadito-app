import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { BlurView } from 'expo-blur';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { type ComplementoOption, getAvailableComplementos } from '../../store/selectors';
import { useSemanasStore } from '../../store/useSemanasStore';
import { FONT_FAMILY, TYPOGRAPHY, useAppTheme } from '../../theme';
import type { ComidaSlot, DiaSemana, IngredienteItem, TipoComida } from '../../types/mandadito';
import { validateMealInput } from '../../utils/ingredientValidation';
import { DIA_FULL_NAME } from './DaySelector';
import { IngredientFormModal } from './IngredientFormModal';
import { IngredientRowItem } from './IngredientRowItem';

const TIPOS_COMIDA: TipoComida[] = ['Comida', 'Desayuno', 'Cena', 'Merienda'];

export interface SaveMealPayload {
  dia: DiaSemana;
  tipo: TipoComida;
  nombre: string;
  recetaId?: string;
  complementoNombre?: string;
  complementoRecetaId?: string;
  ingredientes: IngredienteItem[];
}

interface MealFormModalProps {
  visible: boolean;
  semanaLabel: string;
  dia: DiaSemana;
  initialComida?: ComidaSlot | null;
  onClose: () => void;
  onSave: (payload: SaveMealPayload) => void;
}

export function MealFormModal({
  visible,
  semanaLabel,
  dia,
  initialComida,
  onClose,
  onSave,
}: MealFormModalProps) {
  const { colors, isDark } = useAppTheme();
  const semanas = useSemanasStore((s) => s.semanas);

  const [tipo, setTipo] = useState<TipoComida>(initialComida?.tipo ?? 'Comida');
  const [nombre, setNombre] = useState(initialComida?.nombre ?? '');
  const [complementoNombre, setComplementoNombre] = useState<string | undefined>(
    initialComida?.complementoNombre
  );
  const [complementoRecetaId, setComplementoRecetaId] = useState<string | undefined>(
    initialComida?.complementoRecetaId
  );
  const [ingredientes, setIngredientes] = useState<IngredienteItem[]>(
    initialComida?.ingredientes ?? []
  );

  const [complementPickerOpen, setComplementPickerOpen] = useState(false);
  const [ingredientModalVisible, setIngredientModalVisible] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<IngredienteItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const complementOptions = useMemo(
    () => getAvailableComplementos(semanas, initialComida?.id),
    [semanas, initialComida?.id]
  );

  const isEditing = Boolean(initialComida);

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

  const handleSelectComplement = (option: ComplementoOption) => {
    setComplementoNombre(option.nombre);
    setComplementoRecetaId(option.recetaId);
    setComplementPickerOpen(false);
  };

  const handleUnlinkComplement = () => {
    setComplementoNombre(undefined);
    setComplementoRecetaId(undefined);
  };

  const handleSubmit = () => {
    const validation = validateMealInput(nombre);
    if (!validation.valid) {
      setErrorMessage(validation.error);
      return;
    }

    onSave({
      dia,
      tipo,
      nombre: validation.nombre,
      recetaId: initialComida?.recetaId,
      complementoNombre,
      complementoRecetaId,
      ingredientes,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.flex}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.backdrop}
        >
          <BlurView
            intensity={16}
            tint={isDark ? 'dark' : 'light'}
            experimentalBlurMethod="dimezisBlurView"
            style={StyleSheet.absoluteFill}
          />
          <Pressable
            style={[StyleSheet.absoluteFill, styles.scrim]}
            onPress={onClose}
            accessibilityLabel="Cerrar modal de comida al tocar afuera"
          />

          <View
            style={[
              styles.sheet,
              { backgroundColor: colors.card, borderColor: colors.borderSubtle },
            ]}
          >
            <View style={styles.headerRow}>
              <View style={styles.headerTextGroup}>
                <Text style={[TYPOGRAPHY.heading, { color: colors.accent, fontSize: 22 }]}>
                  {isEditing ? 'Editar comida' : 'Agregar comida'}
                </Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                  {semanaLabel} - {DIA_FULL_NAME[dia].toLowerCase()}
                </Text>
              </View>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Cerrar modal de comida"
                style={[styles.closeCircle, { borderColor: colors.border }]}
              >
                <MaterialIcons name="close" size={18} color={colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: colors.textPrimary }]}>
                Tipo de comida
              </Text>
              <View style={styles.typeChipsRow}>
                {TIPOS_COMIDA.map((itemType) => {
                  const selected = itemType === tipo;
                  return (
                    <Pressable
                      key={itemType}
                      onPress={() => setTipo(itemType)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      style={[
                        styles.typeChip,
                        {
                          backgroundColor: selected ? colors.accent : colors.card,
                          borderColor: selected ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeChipText,
                          {
                            color: selected ? colors.textOnAccent : colors.textPrimary,
                            fontFamily: selected ? FONT_FAMILY.semiBold : FONT_FAMILY.medium,
                          },
                        ]}
                        numberOfLines={1}
                      >
                        {itemType}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: colors.textPrimary }]}>
                Nombre de la comida
              </Text>
              <TextInput
                value={nombre}
                onChangeText={(text) => {
                  setNombre(text);
                  if (errorMessage) {
                    setErrorMessage(null);
                  }
                }}
                placeholder="Ej. Pollo enchilado"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background,
                    color: colors.textPrimary,
                    borderColor: errorMessage ? colors.error : 'transparent',
                  },
                ]}
              />
              {errorMessage && (
                <Text style={[TYPOGRAPHY.caption, { color: colors.error, marginTop: 4 }]}>
                  {errorMessage}
                </Text>
              )}
            </View>

            <View style={[styles.complementBox, { backgroundColor: colors.background }]}>
              <View style={styles.complementHeader}>
                <MaterialIcons
                  name="attach-file"
                  size={16}
                  color={colors.primary}
                  style={styles.clipIcon}
                />
                <Text style={[styles.complementTitle, { color: colors.textPrimary }]}>
                  ¿Tiene platillo complementario? (opcional)
                </Text>
              </View>

              <View style={styles.complementChipsRow}>
                {complementoNombre && (
                  <Pressable
                    onPress={handleUnlinkComplement}
                    accessibilityRole="button"
                    accessibilityLabel={`Desvincular complemento ${complementoNombre}`}
                    style={[styles.linkedChip, { backgroundColor: colors.accent }]}
                  >
                    <Text style={[styles.linkedChipText, { color: colors.textOnAccent }]}>
                      {complementoNombre}
                    </Text>
                    <MaterialIcons name="close" size={14} color={colors.textOnAccent} />
                  </Pressable>
                )}

                <Pressable
                  onPress={() => setComplementPickerOpen((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel="Vincular platillo complementario existente"
                  style={[
                    styles.linkButton,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.linkButtonText, { color: colors.textPrimary }]}>
                    Vincular
                  </Text>
                  <MaterialIcons name="add" size={15} color={colors.textPrimary} />
                </Pressable>
              </View>

              {complementPickerOpen && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.complementOptionsRow}
                >
                  {complementOptions.length > 0 ? (
                    complementOptions.map((option) => (
                      <Pressable
                        key={option.nombre}
                        onPress={() => handleSelectComplement(option)}
                        style={[
                          styles.complementOptionChip,
                          {
                            backgroundColor: colors.card,
                            borderColor: colors.borderSubtle,
                          },
                        ]}
                      >
                        <Text
                          style={[styles.complementOptionText, { color: colors.textPrimary }]}
                        >
                          {option.nombre}
                        </Text>
                      </Pressable>
                    ))
                  ) : (
                    <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                      No hay otros platillos registrados aún para vincular.
                    </Text>
                  )}
                </ScrollView>
              )}
            </View>

            <View style={styles.ingredientsSection}>
              <View style={styles.ingredientsHeader}>
                <Text style={[styles.sectionLabel, { color: colors.textPrimary, marginBottom: 0 }]}>
                  Ingredientes ({ingredientes.length})
                </Text>
                <Pressable
                  onPress={handleOpenAddIngredient}
                  accessibilityRole="button"
                  accessibilityLabel="Agregar ingrediente"
                  style={({ pressed }) => [
                    styles.addIngredientBtn,
                    { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
                  ]}
                >
                  <MaterialIcons name="add" size={20} color={colors.textOnAccent} />
                </Pressable>
              </View>

              {/* Contenedor de alto fijo con scroll interno (3-4 ingredientes visibles) */}
              <View style={[styles.ingredientsBox, { backgroundColor: colors.background }]}>
                {ingredientes.length > 0 ? (
                  <ScrollView
                    nestedScrollEnabled
                    persistentScrollbar
                    showsVerticalScrollIndicator
                    contentContainerStyle={styles.ingredientsScrollContent}
                  >
                    {ingredientes.map((item) => (
                      <IngredientRowItem
                        key={item.id}
                        ingrediente={item}
                        onPress={() => handleOpenEditIngredient(item)}
                        onDelete={() => handleDeleteIngredient(item.id)}
                      />
                    ))}
                  </ScrollView>
                ) : (
                  <View style={styles.emptyIngredients}>
                    <MaterialIcons name="shopping-basket" size={24} color={colors.textMuted} />
                    <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, textAlign: 'center' }]}>
                      Toca + para agregar ingredientes. Desliza para eliminar o toca para editar.
                    </Text>
                  </View>
                )}
              </View>
            </View>

            <Pressable
              onPress={handleSubmit}
              accessibilityRole="button"
              accessibilityLabel="Guardar comida"
              style={({ pressed }) => [
                styles.saveButton,
                { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 },
              ]}
            >
              <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>
                Guardar comida
              </Text>
            </Pressable>
          </View>

          <IngredientFormModal
            key={`${editingIngredient?.id ?? 'new'}-${ingredientModalVisible ? 'open' : 'closed'}`}
            visible={ingredientModalVisible}
            initialIngredient={editingIngredient}
            onClose={() => setIngredientModalVisible(false)}
            onSave={handleSaveIngredient}
          />
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    backgroundColor: 'rgba(9, 21, 64, 0.25)',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerTextGroup: {
    flex: 1,
    paddingRight: 10,
  },
  subtitle: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 13,
    marginTop: 2,
  },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: 13,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 15,
    marginBottom: 7,
  },
  typeChipsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  typeChip: {
    flex: 1,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  typeChipText: {
    fontSize: 12,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
  },
  complementBox: {
    borderRadius: 14,
    padding: 12,
    marginBottom: 13,
    gap: 8,
  },
  complementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  clipIcon: {
    transform: [{ rotate: '45deg' }],
  },
  complementTitle: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 13,
  },
  complementChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  linkedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 15,
  },
  linkedChipText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 12,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
  },
  linkButtonText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 12,
  },
  complementOptionsRow: {
    gap: 8,
    paddingTop: 4,
  },
  complementOptionChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  complementOptionText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 12,
  },
  ingredientsSection: {
    marginBottom: 14,
  },
  ingredientsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  addIngredientBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingredientsBox: {
    height: 236,
    borderRadius: 16,
    padding: 10,
  },
  ingredientsScrollContent: {
    gap: 8,
    paddingRight: 4,
  },
  emptyIngredients: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 6,
  },
  saveButton: {
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
