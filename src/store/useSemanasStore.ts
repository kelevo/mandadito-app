import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { WEEK_DYNAMIC_COLORS } from '../theme/tokens';
import type { ComidaSlot, IngredienteItem, SemanaPlan } from '../types/mandadito';
import { validateWeekRange } from '../utils/weekDateValidation';
import { INITIAL_SEED_MONTH, INITIAL_SEED_YEAR, SEED_SEMANAS } from './seedData';

export interface CreateSemanaInput {
  anio: number;
  mes: number;
  etiquetaRango: string;
  startDay?: number;
  startMonth?: number;
  endDay?: number;
  endMonth?: number;
  colorHex?: string;
}

export interface DuplicateSemanaInput {
  sourceSemanaId: string;
  anio: number;
  mes: number;
  etiquetaRango: string;
  startDay?: number;
  startMonth?: number;
  endDay?: number;
  endMonth?: number;
  colorHex?: string;
}

export type SemanaMutationResult =
  | { ok: true; semana: SemanaPlan }
  | { ok: false; error: string };

interface SemanasState {
  semanas: SemanaPlan[];
  selectedYear: number;
  selectedMonth: number;
  hasSeeded: boolean;
  hasHydrated: boolean;

  setSelectedYear: (anio: number) => void;
  setSelectedMonth: (mes: number) => void;
  seedIfEmpty: () => void;
  createSemana: (input: CreateSemanaInput) => SemanaMutationResult;
  duplicateSemana: (input: DuplicateSemanaInput) => SemanaMutationResult;
  addComida: (semanaId: string, comida: Omit<ComidaSlot, 'id'>) => ComidaSlot | null;
  updateComida: (
    semanaId: string,
    comidaId: string,
    updated: Omit<ComidaSlot, 'id'>
  ) => ComidaSlot | null;
  linkRecetaToComida: (
    semanaId: string,
    comidaId: string,
    recetaId: string,
    ingredientes: IngredienteItem[],
    nombre?: string
  ) => void;
  removeComida: (semanaId: string, comidaId: string) => void;
  setHasHydrated: (hydrated: boolean) => void;
}

function generateId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${randomPart}`;
}

function pickDynamicColor(index: number): string {
  return WEEK_DYNAMIC_COLORS[index % WEEK_DYNAMIC_COLORS.length];
}

function padTwo(num: number): string {
  return String(num).padStart(2, '0');
}

function cloneIngredientesResetComprado(
  ingredientes: IngredienteItem[],
  newComidaId?: string
): IngredienteItem[] {
  return ingredientes.map((ing) => ({
    ...ing,
    id: generateId('ing'),
    comprado: false,
    origenComidaIds: newComidaId
      ? [newComidaId]
      : ing.origenComidaIds
        ? [...ing.origenComidaIds]
        : undefined,
  }));
}

export const useSemanasStore = create<SemanasState>()(
  persist(
    (set, get) => ({
      semanas: [],
      selectedYear: INITIAL_SEED_YEAR,
      selectedMonth: INITIAL_SEED_MONTH,
      hasSeeded: false,
      hasHydrated: false,

      setSelectedYear: (selectedYear) => set({ selectedYear }),

      setSelectedMonth: (selectedMonth) => set({ selectedMonth }),

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      seedIfEmpty: () => {
        const { hasSeeded, semanas } = get();
        if (!hasSeeded && semanas.length === 0) {
          set({
            semanas: SEED_SEMANAS,
            selectedYear: INITIAL_SEED_YEAR,
            selectedMonth: INITIAL_SEED_MONTH,
            hasSeeded: true,
          });
        }
      },

      createSemana: ({
        anio,
        mes,
        etiquetaRango,
        startDay,
        startMonth,
        endDay,
        endMonth,
        colorHex,
      }) => {
        const currentSemanas = get().semanas;
        const validation = validateWeekRange({
          anio,
          mes,
          etiquetaRango,
          startDay,
          startMonth,
          endDay,
          endMonth,
          existingSemanas: currentSemanas,
        });

        if (!validation.valid) {
          return { ok: false, error: validation.error };
        }

        const newId = `${anio}-${padTwo(mes)}-${Date.now()}`;
        const nuevaSemana: SemanaPlan = {
          id: newId,
          anio,
          mes,
          etiquetaRango: validation.normalizedLabel,
          colorHex: colorHex ?? pickDynamicColor(currentSemanas.length),
          esSemanaActual: false,
          surtidoActivo: false,
          comidas: [],
          extrasMandadito: [],
        };

        set({
          semanas: [...currentSemanas, nuevaSemana],
          selectedYear: anio,
          selectedMonth: mes,
          hasSeeded: true,
        });

        return { ok: true, semana: nuevaSemana };
      },

      duplicateSemana: ({
        sourceSemanaId,
        anio,
        mes,
        etiquetaRango,
        startDay,
        startMonth,
        endDay,
        endMonth,
        colorHex,
      }) => {
        const currentSemanas = get().semanas;
        const source = currentSemanas.find((s) => s.id === sourceSemanaId);
        if (!source) {
          return { ok: false, error: 'No se encontró la semana origen para duplicar.' };
        }

        const validation = validateWeekRange({
          anio,
          mes,
          etiquetaRango,
          startDay,
          startMonth,
          endDay,
          endMonth,
          existingSemanas: currentSemanas,
        });

        if (!validation.valid) {
          return { ok: false, error: validation.error };
        }

        const clonedComidas: ComidaSlot[] = source.comidas.map((comida) => {
          const newComidaId = generateId('comida');
          return {
            ...comida,
            id: newComidaId,
            ingredientes: cloneIngredientesResetComprado(comida.ingredientes, newComidaId),
          };
        });

        const clonedExtras = cloneIngredientesResetComprado(source.extrasMandadito);

        const duplicatedSemana: SemanaPlan = {
          id: `${anio}-${padTwo(mes)}-${Date.now()}`,
          anio,
          mes,
          etiquetaRango: validation.normalizedLabel,
          colorHex: colorHex ?? source.colorHex ?? pickDynamicColor(currentSemanas.length),
          esSemanaActual: false,
          surtidoActivo: false,
          completadaManual: false,
          comidas: clonedComidas,
          extrasMandadito: clonedExtras,
        };

        set({
          semanas: [...currentSemanas, duplicatedSemana],
          selectedYear: anio,
          selectedMonth: mes,
          hasSeeded: true,
        });

        return { ok: true, semana: duplicatedSemana };
      },

      addComida: (semanaId, comidaInput) => {
        const currentSemanas = get().semanas;
        const target = currentSemanas.find((s) => s.id === semanaId);
        if (!target) {
          return null;
        }

        const newComidaId = generateId('comida');
        const newComida: ComidaSlot = {
          ...comidaInput,
          id: newComidaId,
          ingredientes: comidaInput.ingredientes.map((ing) => ({
            ...ing,
            id: ing.id || generateId('ing'),
            origenComidaIds: ing.origenComidaIds?.length ? ing.origenComidaIds : [newComidaId],
          })),
        };

        set({
          semanas: currentSemanas.map((s) =>
            s.id === semanaId ? { ...s, comidas: [...s.comidas, newComida] } : s
          ),
        });

        return newComida;
      },

      updateComida: (semanaId, comidaId, updatedInput) => {
        const currentSemanas = get().semanas;
        const targetSemana = currentSemanas.find((s) => s.id === semanaId);
        if (!targetSemana) {
          return null;
        }

        const existingComida = targetSemana.comidas.find((c) => c.id === comidaId);
        if (!existingComida) {
          return null;
        }

        const updatedComida: ComidaSlot = {
          ...updatedInput,
          id: comidaId,
          ingredientes: updatedInput.ingredientes.map((ing) => ({
            ...ing,
            id: ing.id || generateId('ing'),
            origenComidaIds: ing.origenComidaIds?.length ? ing.origenComidaIds : [comidaId],
          })),
        };

        set({
          semanas: currentSemanas.map((s) =>
            s.id === semanaId
              ? {
                  ...s,
                  comidas: s.comidas.map((c) => (c.id === comidaId ? updatedComida : c)),
                }
              : s
          ),
        });

        return updatedComida;
      },

      linkRecetaToComida: (semanaId, comidaId, recetaId, ingredientes, nombre) => {
        set((state) => ({
          semanas: state.semanas.map((s) =>
            s.id === semanaId
              ? {
                  ...s,
                  comidas: s.comidas.map((c) =>
                    c.id === comidaId
                      ? {
                          ...c,
                          recetaId,
                          nombre: nombre?.trim() ? nombre.trim() : c.nombre,
                          ingredientes: ingredientes.map((ing) => ({
                            ...ing,
                            origenComidaIds: ing.origenComidaIds?.length
                              ? ing.origenComidaIds
                              : [comidaId],
                          })),
                        }
                      : c
                  ),
                }
              : s
          ),
        }));
      },

      removeComida: (semanaId, comidaId) => {
        set((state) => ({
          semanas: state.semanas.map((s) =>
            s.id === semanaId
              ? { ...s, comidas: s.comidas.filter((c) => c.id !== comidaId) }
              : s
          ),
        }));
      },
    }),
    {
      name: 'mandadito-semanas-v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        semanas: state.semanas,
        selectedYear: state.selectedYear,
        selectedMonth: state.selectedMonth,
        hasSeeded: state.hasSeeded,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) {
          return;
        }
        state.seedIfEmpty();
        state.setHasHydrated(true);
      },
    }
  )
);
