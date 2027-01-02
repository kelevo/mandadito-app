import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { BlurView } from 'expo-blur';
import React, { useState } from 'react';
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

import { FONT_FAMILY, TYPOGRAPHY, useAppTheme } from '../../theme';
import type { GrupoCompra, IngredienteItem, UnidadMedida } from '../../types/mandadito';
import {
  formatCurrencyInput,
  getUnitInputSuffix,
  validateIngredientInput,
} from '../../utils/ingredientValidation';

export const UNIDADES_COMPRA: { value: UnidadMedida; label: string }[] = [
  { value: 'KG', label: 'KG' },
  { value: 'G', label: 'G' },
  { value: 'Piezas', label: 'Piezas' },
  { value: 'L', label: 'L' },
  { value: 'ML', label: 'ML' },
  { value: 'Lata', label: 'Lata' },
  { value: 'Manojo', label: 'Manojo' },
  { value: 'Monto', label: 'Monto ($)' },
];

export const GRUPOS_COMPRA: GrupoCompra[] = [
  'Carnes',
  'Lacteos',
  'Frutas y verduras',
  'General',
  'Condimentos',
  'Otro',
];

function getUnidadLabel(unidad: UnidadMedida): string {
  return UNIDADES_COMPRA.find((item) => item.value === unidad)?.label ?? unidad;
}

interface IngredientFormModalProps {
  visible: boolean;
  initialIngredient?: IngredienteItem | null;
  wrapInModal?: boolean;
  onClose: () => void;
  onSave: (ingredient: IngredienteItem) => void;
}

export function IngredientFormModal({
  visible,
  initialIngredient,
  wrapInModal = false,
  onClose,
  onSave,
}: IngredientFormModalProps) {
  const { colors, isDark } = useAppTheme();

  const [nombre, setNombre] = useState(initialIngredient?.nombre ?? '');
  const [unidad, setUnidad] = useState<UnidadMedida | null>(initialIngredient?.unidad ?? null);
  const [cantidadRaw, setCantidadRaw] = useState(() => {
    if (!initialIngredient) {
      return '';
    }
    if (initialIngredient.unidad === 'Monto') {
      return formatCurrencyInput(String(initialIngredient.cantidad));
    }
    return String(initialIngredient.cantidad);
  });
  const [grupo, setGrupo] = useState<GrupoCompra>(
    initialIngredient?.grupo ?? 'Frutas y verduras'
  );
  const [unitDropdownOpen, setUnitDropdownOpen] = useState(false);
  const [errorField, setErrorField] = useState<'nombre' | 'unidad' | 'cantidad' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!visible) {
    return null;
  }

  const isEditing = Boolean(initialIngredient);
  const isQuantityUnlocked = unidad !== null;
  const isCurrency = unidad === 'Monto';
  const unitSuffix = getUnitInputSuffix(unidad);

  const handleSelectUnidad = (nextUnidad: UnidadMedida) => {
    setUnidad(nextUnidad);
    setUnitDropdownOpen(false);
    if (errorField === 'unidad') {
      setErrorField(null);
      setErrorMessage(null);
    }
    // Re-formatear el valor actual al cambiar entre Monto y otra unidad
    if (cantidadRaw) {
      const stripped = cantidadRaw.replace(/,/g, '');
      setCantidadRaw(nextUnidad === 'Monto' ? formatCurrencyInput(stripped) : stripped);
    }
  };

  const handleQuantityChange = (raw: string) => {
    if (!unidad) {
      return;
    }

    if (unidad === 'Monto') {
      setCantidadRaw(formatCurrencyInput(raw));
    } else if (unidad === 'Piezas') {
      setCantidadRaw(raw.replace(/[^0-9.,]/g, ''));
    } else {
      setCantidadRaw(raw.replace(/[^0-9.,]/g, ''));
    }

    if (errorField === 'cantidad') {
      setErrorField(null);
      setErrorMessage(null);
    }
  };

  const handleSave = () => {
    const validation = validateIngredientInput({
      nombre,
      cantidadRaw,
      unidad,
      grupo,
    });

    if (!validation.valid) {
      setErrorField(validation.field);
      setErrorMessage(validation.error);
      return;
    }

    const saved: IngredienteItem = {
      id: initialIngredient?.id ?? `ing-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nombre: validation.data.nombre,
      cantidad: validation.data.cantidad,
      unidad: validation.data.unidad,
      grupo: validation.data.grupo,
      comprado: initialIngredient?.comprado ?? false,
      origenComidaIds: initialIngredient?.origenComidaIds,
    };

    onSave(saved);
    onClose();
  };

  const quantityPlaceholder = !isQuantityUnlocked
    ? 'Selecciona primero la unidad'
    : isCurrency
      ? '1,234.55'
      : unidad === 'Piezas'
        ? 'Ej. 4'
        : 'Ej. 1.5';

  const content = (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[StyleSheet.absoluteFill, styles.overlayRoot]}
    >
      <BlurView
        intensity={16}
        tint={isDark ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <Pressable
        style={[StyleSheet.absoluteFill, styles.scrim]}
        onPress={onClose}
        accessibilityLabel="Cerrar modal de ingrediente al tocar afuera"
      />

      <View
        style={[
          styles.sheet,
          { backgroundColor: colors.card, borderColor: colors.borderSubtle },
        ]}
      >
        <View style={styles.header}>
          <Text style={[TYPOGRAPHY.heading, { color: colors.accent, fontSize: 22 }]}>
            {isEditing ? 'Editar ingrediente' : 'Agregar ingrediente'}
          </Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Cerrar modal de ingrediente"
            style={[styles.closeCircle, { borderColor: colors.border }]}
          >
            <MaterialIcons name="close" size={18} color={colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.formBody}
        >
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
              Nombre del ingrediente
            </Text>
            <TextInput
              value={nombre}
              onChangeText={(text) => {
                setNombre(text);
                if (errorField === 'nombre') {
                  setErrorField(null);
                  setErrorMessage(null);
                }
              }}
              placeholder="Ej. Limón"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  color: colors.textPrimary,
                  borderColor: errorField === 'nombre' ? colors.error : 'transparent',
                },
              ]}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
              Unidad / presentación
            </Text>
            <Pressable
              onPress={() => setUnitDropdownOpen((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel={
                unidad
                  ? `Unidad seleccionada: ${getUnidadLabel(unidad)}`
                  : 'Seleccionar unidad o presentación'
              }
              style={[
                styles.selectTrigger,
                {
                  backgroundColor: colors.background,
                  borderColor: errorField === 'unidad' ? colors.error : 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  styles.selectTriggerText,
                  { color: unidad ? colors.textPrimary : colors.textMuted },
                ]}
              >
                {unidad ? getUnidadLabel(unidad) : 'Selecciona una opción'}
              </Text>
              <MaterialIcons
                name={unitDropdownOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                size={22}
                color={colors.textPrimary}
              />
            </Pressable>

            {unitDropdownOpen && (
              <View
                style={[
                  styles.unitOptionsGrid,
                  { backgroundColor: colors.background, borderColor: colors.borderSubtle },
                ]}
              >
                {UNIDADES_COMPRA.map((option) => {
                  const selected = option.value === unidad;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => handleSelectUnidad(option.value)}
                      style={[
                        styles.unitOptionChip,
                        {
                          backgroundColor: selected ? colors.accent : colors.card,
                          borderColor: selected ? colors.accent : colors.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.unitOptionText,
                          { color: selected ? colors.textOnAccent : colors.textPrimary },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text
              style={[
                styles.label,
                { color: isQuantityUnlocked ? colors.textPrimary : colors.textMuted },
              ]}
            >
              Peso/piezas/monto
            </Text>
            <View
              style={[
                styles.maskedInputContainer,
                {
                  backgroundColor: colors.background,
                  borderColor: errorField === 'cantidad' ? colors.error : 'transparent',
                  opacity: isQuantityUnlocked ? 1 : 0.55,
                },
              ]}
            >
              {isCurrency && (
                <Text style={[styles.affixText, { color: colors.accent }]}>$</Text>
              )}

              <TextInput
                value={cantidadRaw}
                onChangeText={handleQuantityChange}
                editable={isQuantityUnlocked}
                keyboardType="decimal-pad"
                placeholder={quantityPlaceholder}
                placeholderTextColor={colors.textMuted}
                style={[styles.maskedTextInput, { color: colors.textPrimary }]}
              />

              {unitSuffix && (
                <Text style={[styles.affixText, { color: colors.accent }]}>{unitSuffix}</Text>
              )}
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>Grupo</Text>
            <View style={styles.groupChipsWrap}>
              {GRUPOS_COMPRA.map((groupName) => {
                const selected = groupName === grupo;
                return (
                  <Pressable
                    key={groupName}
                    onPress={() => setGrupo(groupName)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    style={[
                      styles.groupChip,
                      {
                        backgroundColor: selected ? colors.accent : colors.card,
                        borderColor: selected ? colors.accent : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.groupChipText,
                        {
                          color: selected ? colors.textOnAccent : colors.textPrimary,
                          fontFamily: selected ? FONT_FAMILY.semiBold : FONT_FAMILY.medium,
                        },
                      ]}
                    >
                      {groupName}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {errorMessage && (
            <Text style={[TYPOGRAPHY.caption, { color: colors.error, marginBottom: 10 }]}>
              {errorMessage}
            </Text>
          )}
        </ScrollView>

        <Pressable
          onPress={handleSave}
          accessibilityRole="button"
          accessibilityLabel="Guardar ingrediente"
          style={({ pressed }) => [
            styles.saveButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <Text style={[TYPOGRAPHY.button, { color: colors.textOnAccent }]}>
            Guardar ingrediente
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );

  if (wrapInModal) {
    return (
      <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
        <GestureHandlerRootView style={styles.flex}>{content}</GestureHandlerRootView>
      </Modal>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  overlayRoot: {
    zIndex: 30,
    justifyContent: 'flex-end',
  },
  scrim: {
    backgroundColor: 'rgba(9, 21, 64, 0.25)',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 30,
    maxHeight: '86%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formBody: {
    paddingBottom: 8,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 15,
    marginBottom: 8,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
  },
  maskedInputContainer: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  maskedTextInput: {
    flex: 1,
    paddingVertical: 10,
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
  },
  affixText: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 15,
  },
  selectTrigger: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectTriggerText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 15,
  },
  unitOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  unitOptionChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
  },
  unitOptionText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 13,
  },
  groupChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  groupChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  groupChipText: {
    fontSize: 13,
  },
  saveButton: {
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
});
