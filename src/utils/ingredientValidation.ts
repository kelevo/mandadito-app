import type { GrupoCompra, UnidadMedida } from '../types/mandadito';

export interface IngredientInput {
  nombre: string;
  cantidadRaw: string;
  unidad: UnidadMedida;
  grupo: GrupoCompra;
}

export type IngredientValidationResult =
  | {
      valid: true;
      data: {
        nombre: string;
        cantidad: number;
        unidad: UnidadMedida;
        grupo: GrupoCompra;
      };
    }
  | {
      valid: false;
      field: 'nombre' | 'cantidad';
      error: string;
    };

export type MealValidationResult =
  | { valid: true; nombre: string }
  | { valid: false; error: string };

/**
 * Normaliza una cadena numérica decimal (acepta coma o punto según teclado regional)
 * y valida que represente un número finito estrictamente mayor a 0.
 */
export function parseDecimalQuantity(raw: string): number | null {
  const normalized = raw.trim().replace(/,/g, '.');
  if (!normalized || !/^\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

export function formatQuantityDisplay(cantidad: number, unidad: UnidadMedida): string {
  const formattedNumber = Number.isInteger(cantidad) ? String(cantidad) : String(cantidad);
  if (unidad === 'Monto') {
    return `$${formattedNumber}`;
  }
  return `${formattedNumber} ${unidad}.`;
}

export function validateIngredientInput(input: IngredientInput): IngredientValidationResult {
  const nombre = input.nombre.trim();
  if (!nombre) {
    return {
      valid: false,
      field: 'nombre',
      error: 'Ingresa el nombre del ingrediente.',
    };
  }

  const cantidad = parseDecimalQuantity(input.cantidadRaw);
  if (cantidad === null) {
    return {
      valid: false,
      field: 'cantidad',
      error: 'Ingresa una cantidad numérica mayor a 0 (ej. 1.5, 0.25, 30).',
    };
  }

  return {
    valid: true,
    data: {
      nombre,
      cantidad,
      unidad: input.unidad,
      grupo: input.grupo,
    },
  };
}

export function validateMealInput(nombreRaw: string): MealValidationResult {
  const nombre = nombreRaw.trim();
  if (!nombre) {
    return {
      valid: false,
      error: 'Ingresa el nombre de la comida.',
    };
  }
  return { valid: true, nombre };
}
