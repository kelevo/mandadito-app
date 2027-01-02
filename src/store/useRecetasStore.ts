import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { IngredienteItem, Receta } from '../types/mandadito';

export const SEED_RECETAS: Receta[] = [
  {
    id: 'receta-seed-huevos',
    nombre: 'Huevos a la mexicana con frijoles',
    tagsProteina: ['Huevo'],
    complementoIds: [],
    ingredientes: [
      {
        id: 'rec-ing-1',
        nombre: 'Huevo',
        cantidad: 4,
        unidad: 'Piezas',
        grupo: 'Lacteos',
      },
      {
        id: 'rec-ing-2',
        nombre: 'Jitomate',
        cantidad: 2,
        unidad: 'Piezas',
        grupo: 'Frutas y verduras',
      },
      {
        id: 'rec-ing-3',
        nombre: 'Cebolla',
        cantidad: 0.25,
        unidad: 'KG',
        grupo: 'Frutas y verduras',
      },
      {
        id: 'rec-ing-4',
        nombre: 'Frijoles refritos',
        cantidad: 1,
        unidad: 'Lata',
        grupo: 'General',
      },
    ],
    pasos: [
      'Picar el jitomate, cebolla y chile al gusto.',
      'Sofreír la verdura y agregar los huevos batidos.',
      'Acompañar con frijoles refritos calientes.',
    ],
    actualizadaEn: '2026-12-13T12:00:00.000Z',
  },
];

export interface CreateRecetaInput {
  nombre: string;
  ingredientes: IngredienteItem[];
  pasos: string[];
  tagsProteina?: string[];
  complementoIds?: string[];
}

export interface UpdateRecetaInput {
  nombre: string;
  ingredientes: IngredienteItem[];
  pasos: string[];
  tagsProteina?: string[];
  complementoIds?: string[];
}

interface RecetasState {
  recetas: Receta[];
  hasSeeded: boolean;
  hasHydrated: boolean;

  seedIfEmpty: () => void;
  setHasHydrated: (hydrated: boolean) => void;
  createReceta: (input: CreateRecetaInput) => Receta;
  updateReceta: (id: string, input: UpdateRecetaInput) => Receta | null;
  deleteReceta: (id: string) => void;
}

function generateRecetaId(): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `receta-${Date.now()}-${randomPart}`;
}

export const useRecetasStore = create<RecetasState>()(
  persist(
    (set, get) => ({
      recetas: [],
      hasSeeded: false,
      hasHydrated: false,

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      seedIfEmpty: () => {
        const { hasSeeded, recetas } = get();
        if (!hasSeeded && recetas.length === 0) {
          set({
            recetas: SEED_RECETAS,
            hasSeeded: true,
          });
        }
      },

      createReceta: (input) => {
        const nueva: Receta = {
          id: generateRecetaId(),
          nombre: input.nombre.trim(),
          tagsProteina: input.tagsProteina ?? [],
          complementoIds: input.complementoIds ?? [],
          ingredientes: input.ingredientes,
          pasos: input.pasos,
          actualizadaEn: new Date().toISOString(),
        };

        set((state) => ({
          recetas: [nueva, ...state.recetas],
          hasSeeded: true,
        }));

        return nueva;
      },

      updateReceta: (id, input) => {
        const existing = get().recetas.find((r) => r.id === id);
        if (!existing) {
          return null;
        }

        const updated: Receta = {
          ...existing,
          nombre: input.nombre.trim(),
          ingredientes: input.ingredientes,
          pasos: input.pasos,
          tagsProteina: input.tagsProteina ?? existing.tagsProteina,
          complementoIds: input.complementoIds ?? existing.complementoIds,
          actualizadaEn: new Date().toISOString(),
        };

        set((state) => ({
          recetas: state.recetas.map((r) => (r.id === id ? updated : r)),
        }));

        return updated;
      },

      deleteReceta: (id) => {
        set((state) => ({
          recetas: state.recetas.filter((r) => r.id !== id),
        }));
      },
    }),
    {
      name: 'mandadito-recetas-v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        recetas: state.recetas,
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
