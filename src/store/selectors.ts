import type { ComidaSlot, DiaSemana, EstadoSemana, SemanaPlan } from '../types/mandadito';

export function getComidasByDia(semana: SemanaPlan, dia: DiaSemana): ComidaSlot[] {
  return semana.comidas.filter((comida) => comida.dia === dia);
}

export function getSemanaComidasCount(semana: SemanaPlan): number {
  return semana.comidas.length;
}

export function getSemanaPendingCount(semana: SemanaPlan): number {
  const pendingFromComidas = semana.comidas.reduce((acc, comida) => {
    return acc + comida.ingredientes.filter((ing) => !ing.comprado).length;
  }, 0);

  const pendingFromExtras = semana.extrasMandadito.filter((ing) => !ing.comprado).length;

  return pendingFromComidas + pendingFromExtras;
}

export function getSemanaTotalItemsCount(semana: SemanaPlan): number {
  const fromComidas = semana.comidas.reduce((acc, comida) => acc + comida.ingredientes.length, 0);
  return fromComidas + semana.extrasMandadito.length;
}

export function getSemanaEstado(semana: SemanaPlan): EstadoSemana {
  if (semana.esSemanaActual) {
    return 'Actual';
  }
  if (semana.completadaManual) {
    return 'Completada';
  }
  const totalItems = getSemanaTotalItemsCount(semana);
  if (totalItems > 0 && getSemanaPendingCount(semana) === 0) {
    return 'Completada';
  }
  return 'Pendiente';
}

export function getCurrentSemana(semanas: SemanaPlan[]): SemanaPlan | undefined {
  return semanas.find((s) => s.esSemanaActual) ?? semanas[0];
}

export function getSemanasByYearAndMonth(
  semanas: SemanaPlan[],
  anio: number,
  mes: number
): SemanaPlan[] {
  return semanas
    .filter((s) => s.anio === anio && s.mes === mes)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export interface ComplementoOption {
  nombre: string;
  recetaId?: string;
}

export function getAvailableComplementos(
  semanas: SemanaPlan[],
  excludeComidaId?: string
): ComplementoOption[] {
  const seen = new Map<string, ComplementoOption>();

  for (const semana of semanas) {
    for (const comida of semana.comidas) {
      if (excludeComidaId && comida.id === excludeComidaId) {
        continue;
      }

      const trimmedName = comida.nombre.trim();
      if (trimmedName) {
        const key = trimmedName.toLowerCase();
        if (!seen.has(key)) {
          seen.set(key, { nombre: trimmedName, recetaId: comida.recetaId });
        }
      }

      const trimmedComp = comida.complementoNombre?.trim();
      if (trimmedComp) {
        const compKey = trimmedComp.toLowerCase();
        if (!seen.has(compKey)) {
          seen.set(compKey, {
            nombre: trimmedComp,
            recetaId: comida.complementoRecetaId,
          });
        }
      }
    }
  }

  return Array.from(seen.values()).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

export function getAvailableYears(semanas: SemanaPlan[]): number[] {
  const years = new Set<number>([2026]);
  for (const semana of semanas) {
    years.add(semana.anio);
  }
  return Array.from(years).sort((a, b) => b - a);
}
