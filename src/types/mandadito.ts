export type UnidadMedida =
  | 'KG'
  | 'G'
  | 'Piezas'
  | 'L'
  | 'ML'
  | 'Lata'
  | 'Manojo'
  | 'Monto';

export type GrupoCompra =
  | 'Frutas y verduras'
  | 'Carnes'
  | 'Lacteos'
  | 'Condimentos'
  | 'General'
  | 'Otro';

export type DiaSemana = 'Dom' | 'Lun' | 'Mar' | 'Mié' | 'Jue' | 'Vie' | 'Sáb';

export type TipoComida = 'Desayuno' | 'Comida' | 'Cena' | 'Merienda' | string;

export type EstadoSemana = 'Completada' | 'Actual' | 'Pendiente';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface IngredienteItem {
  id: string;
  nombre: string;
  cantidad: number;
  unidad: UnidadMedida;
  grupo: GrupoCompra;
  comprado?: boolean;
  origenComidaIds?: string[];
}

export interface ComidaSlot {
  id: string;
  dia: DiaSemana;
  tipo: TipoComida;
  nombre: string;
  recetaId?: string;
  complementoNombre?: string;
  complementoRecetaId?: string;
  ingredientes: IngredienteItem[];
}

export interface SemanaPlan {
  id: string; // ej. "2026-12-13"
  anio: number;
  mes: number; // 1-12
  etiquetaRango: string; // ej. "13 al 19 de diciembre"
  colorHex: string;
  esSemanaActual?: boolean;
  surtidoActivo?: boolean;
  completadaManual?: boolean;
  comidas: ComidaSlot[];
  extrasMandadito: IngredienteItem[];
}

export interface Receta {
  id: string;
  nombre: string;
  tagsProteina: string[]; // ej. ["Pollo"], ["Res"], ["Huevo"]
  complementoIds: string[];
  ingredientes: IngredienteItem[];
  pasos: string[];
  driveFileId?: string;
  actualizadaEn: string; // ISO-8601
}

export interface BackupSnapshot {
  version: number;
  exportedAt: string; // ISO-8601
  semanas: SemanaPlan[];
  recetas: Receta[];
  driveFolderName: string;
}
