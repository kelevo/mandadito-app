import type { GrupoCompra, UnidadMedida } from '../types/mandadito';

export interface IngredientInput {
  nombre: string;
  cantidadRaw: string;
  unidad: UnidadMedida | null;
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
      field: 'nombre' | 'unidad' | 'cantidad';
      error: string;
    };

export type MealValidationResult =
  | { valid: true; nombre: string }
  | { valid: false; error: string };

/**
 * Aplica máscara de moneda con separador de miles y hasta 2 decimales (ej. "1234.55" -> "1,234.55").
 */
export function formatCurrencyInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (!cleaned) {
    return '';
  }

  const firstDotIndex = cleaned.indexOf('.');
  let intPart = firstDotIndex >= 0 ? cleaned.slice(0, firstDotIndex) : cleaned;
  const decPart =
    firstDotIndex >= 0 ? cleaned.slice(firstDotIndex + 1).replace(/\./g, '').slice(0, 2) : '';

  intPart = intPart.replace(/^0+(?=\d)/, '');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  if (firstDotIndex >= 0) {
    return `${formattedInt || '0'}.${decPart}`;
  }
  return formattedInt;
}

/**
 * Normaliza una cadena numérica decimal y valida que sea un número finito > 0.
 * Para moneda (`isCurrency = true`), remueve `$` y comas de miles antes de parsear.
 * Para otras unidades, normaliza coma decimal (`,`) a punto (`.`).
 */
export function parseDecimalQuantity(raw: string, isCurrency = false): number | null {
  const trimmed = raw.trim().replace(/\$/g, '').replace(/\s+/g, '');
  if (!trimmed) {
    return null;
  }

  const normalized = isCurrency ? trimmed.replace(/,/g, '') : trimmed.replace(/,/g, '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

/**
 * Sufijo visual que se muestra dentro del input de cantidad según la unidad seleccionada.
 * `Monto` usa prefijo `$` y `Piezas` no lleva sufijo en el input.
 */
export function getUnitInputSuffix(unidad: UnidadMedida | null): string | null {
  if (!unidad || unidad === 'Monto' || unidad === 'Piezas') {
    return null;
  }
  if (unidad === 'KG' || unidad === 'G' || unidad === 'L' || unidad === 'ML') {
    return `${unidad}.`;
  }
  return unidad;
}

export function formatQuantityDisplay(cantidad: number, unidad: UnidadMedida): string {
  if (unidad === 'Monto') {
    const formatted = cantidad.toLocaleString('en-US', {
      minimumFractionDigits: Number.isInteger(cantidad) ? 0 : 2,
      maximumFractionDigits: 2,
    });
    return `$${formatted}`;
  }
  if (unidad === 'Piezas') {
    return `${cantidad} Piezas`;
  }
  const suffix = getUnitInputSuffix(unidad) ?? unidad;
  return `${cantidad} ${suffix}`;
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

  if (!input.unidad) {
    return {
      valid: false,
      field: 'unidad',
      error: 'Selecciona primero la unidad o presentación.',
    };
  }

  const cantidad = parseDecimalQuantity(input.cantidadRaw, input.unidad === 'Monto');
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
