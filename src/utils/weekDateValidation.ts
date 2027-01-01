import type { SemanaPlan } from '../types/mandadito';

export const MONTH_NAMES_LOWER = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function padDay(day: number): string {
  return String(day).padStart(2, '0');
}

export function formatWeekRangeLabel(params: {
  startDay: number;
  startMonth: number;
  endDay: number;
  endMonth: number;
}): string {
  const { startDay, startMonth, endDay, endMonth } = params;
  const startMonthName = MONTH_NAMES_LOWER[startMonth - 1] ?? '';
  const endMonthName = MONTH_NAMES_LOWER[endMonth - 1] ?? '';

  if (startMonth === endMonth) {
    return `${padDay(startDay)} al ${padDay(endDay)} de ${startMonthName}`;
  }
  return `${padDay(startDay)} de ${startMonthName} al ${padDay(endDay)} de ${endMonthName}`;
}

export function normalizeRangeLabel(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\b0+(\d)\b/g, '$1');
}

function monthNameToNumber(name: string): number | null {
  const clean = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const idx = MONTH_NAMES_LOWER.indexOf(clean as (typeof MONTH_NAMES_LOWER)[number]);
  return idx >= 0 ? idx + 1 : null;
}

export interface ParsedWeekRange {
  startDay: number;
  startMonth: number;
  startYear: number;
  endDay: number;
  endMonth: number;
  endYear: number;
}

export function parseWeekRangeLabel(
  label: string,
  defaultYear: number,
  defaultMonth: number
): ParsedWeekRange | null {
  const normalized = label.trim().toLowerCase().replace(/\s+/g, ' ');

  // Formato cruce de mes: "29 de noviembre al 05 de diciembre"
  const crossMonthMatch = normalized.match(/^(\d{1,2})\s+de\s+([a-záéíóú]+)\s+al\s+(\d{1,2})\s+de\s+([a-záéíóú]+)$/);
  if (crossMonthMatch) {
    const startDay = Number(crossMonthMatch[1]);
    const startMonth = monthNameToNumber(crossMonthMatch[2]);
    const endDay = Number(crossMonthMatch[3]);
    const endMonth = monthNameToNumber(crossMonthMatch[4]);
    if (!startMonth || !endMonth) {
      return null;
    }
    const startYear =
      startMonth === 12 && endMonth === 1
        ? defaultMonth === 1
          ? defaultYear - 1
          : defaultYear
        : defaultYear;
    const endYear = startMonth === 12 && endMonth === 1 ? startYear + 1 : startYear;
    return { startDay, startMonth, startYear, endDay, endMonth, endYear };
  }

  // Formato mismo mes: "13 al 19 de diciembre"
  const sameMonthMatch = normalized.match(/^(\d{1,2})\s+al\s+(\d{1,2})\s+de\s+([a-záéíóú]+)$/);
  if (sameMonthMatch) {
    const startDay = Number(sameMonthMatch[1]);
    const endDay = Number(sameMonthMatch[2]);
    const month = monthNameToNumber(sameMonthMatch[3]);
    if (!month) {
      return null;
    }
    return {
      startDay,
      startMonth: month,
      startYear: defaultYear,
      endDay,
      endMonth: month,
      endYear: defaultYear,
    };
  }

  return null;
}

export interface ValidateWeekParams {
  anio: number;
  mes: number;
  etiquetaRango: string;
  startDay?: number;
  startMonth?: number;
  endDay?: number;
  endMonth?: number;
  existingSemanas: SemanaPlan[];
}

export type WeekValidationResult =
  | { valid: true; normalizedLabel: string }
  | { valid: false; error: string };

export function validateWeekRange(params: ValidateWeekParams): WeekValidationResult {
  const { anio, mes, existingSemanas } = params;
  const trimmedLabel = params.etiquetaRango.trim();

  if (!trimmedLabel) {
    return {
      valid: false,
      error: 'Ingresa un rango de fechas válido (ej. "06 al 12 de diciembre").',
    };
  }

  let parsed: ParsedWeekRange | null = null;

  if (
    params.startDay !== undefined &&
    params.endDay !== undefined &&
    params.startMonth !== undefined &&
    params.endMonth !== undefined
  ) {
    const startYear =
      params.startMonth === 12 && params.endMonth === 1 && mes === 1 ? anio - 1 : anio;
    const endYear =
      params.startMonth === 12 && params.endMonth === 1 ? startYear + 1 : startYear;
    parsed = {
      startDay: params.startDay,
      startMonth: params.startMonth,
      startYear,
      endDay: params.endDay,
      endMonth: params.endMonth,
      endYear,
    };
  } else {
    parsed = parseWeekRangeLabel(trimmedLabel, anio, mes);
  }

  if (!parsed) {
    return {
      valid: false,
      error:
        'Usa un formato válido como "13 al 19 de diciembre" o "29 de noviembre al 05 de diciembre".',
    };
  }

  const { startDay, startMonth, startYear, endDay, endMonth, endYear } = parsed;

  if (!Number.isInteger(startDay) || !Number.isInteger(endDay) || startDay < 1 || endDay < 1) {
    return {
      valid: false,
      error: 'Los días de inicio y fin deben ser números enteros mayores o iguales a 1.',
    };
  }

  const maxStartDays = getDaysInMonth(startYear, startMonth);
  if (startDay > maxStartDays) {
    const monthName = MONTH_NAMES_LOWER[startMonth - 1];
    return {
      valid: false,
      error: `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} de ${startYear} solo tiene ${maxStartDays} días.`,
    };
  }

  const maxEndDays = getDaysInMonth(endYear, endMonth);
  if (endDay > maxEndDays) {
    const monthName = MONTH_NAMES_LOWER[endMonth - 1];
    return {
      valid: false,
      error: `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} de ${endYear} solo tiene ${maxEndDays} días.`,
    };
  }

  const startDate = new Date(startYear, startMonth - 1, startDay);
  const endDate = new Date(endYear, endMonth - 1, endDay);

  if (startDate.getTime() > endDate.getTime()) {
    return {
      valid: false,
      error: 'La fecha de inicio no puede ser posterior a la fecha de fin.',
    };
  }

  const diffDays = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays > 13) {
    return {
      valid: false,
      error: 'El rango de una semana no puede exceder los días válidos del período.',
    };
  }

  const formattedLabel = formatWeekRangeLabel({ startDay, startMonth, endDay, endMonth });
  const candidateKey = normalizeRangeLabel(formattedLabel);

  const duplicate = existingSemanas.find(
    (semana) =>
      semana.anio === anio &&
      semana.mes === mes &&
      normalizeRangeLabel(semana.etiquetaRango) === candidateKey
  );

  if (duplicate) {
    return {
      valid: false,
      error: `Ya existe una semana con el rango "${duplicate.etiquetaRango}".`,
    };
  }

  return { valid: true, normalizedLabel: formattedLabel };
}
