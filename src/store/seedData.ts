import type { ComidaSlot, DiaSemana, SemanaPlan } from '../types/mandadito';

const DIAS: DiaSemana[] = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

const COMIDAS_BASE_ACTUAL: {
  tipo: 'Desayuno' | 'Comida' | 'Cena';
  nombre: string;
  recetaId?: string;
  complementoNombre?: string;
}[] = [
  {
    tipo: 'Desayuno',
    nombre: 'Huevos a la mexicana con frijoles',
    recetaId: 'receta-seed-huevos',
  },
  { tipo: 'Comida', nombre: 'Pollo enchilado', complementoNombre: 'Sopa fría' },
  { tipo: 'Cena', nombre: 'Molletes con picadillo' },
];

function buildComidasSemanaActual(): ComidaSlot[] {
  const comidas: ComidaSlot[] = [];

  DIAS.forEach((dia, diaIdx) => {
    COMIDAS_BASE_ACTUAL.forEach((base, slotIdx) => {
      const id = `comida-2026-12-13-${diaIdx}-${slotIdx}`;
      comidas.push({
        id,
        dia,
        tipo: base.tipo,
        nombre: base.nombre,
        recetaId: diaIdx === 0 ? base.recetaId : undefined,
        complementoNombre: base.complementoNombre,
        ingredientes:
          diaIdx === 0 && slotIdx === 0
            ? [
                {
                  id: 'ing-seed-1',
                  nombre: 'Huevo',
                  cantidad: 1,
                  unidad: 'KG',
                  grupo: 'Lacteos',
                  comprado: true,
                  origenComidaIds: [id],
                },
                {
                  id: 'ing-seed-2',
                  nombre: 'Jitomate',
                  cantidad: 1,
                  unidad: 'KG',
                  grupo: 'Frutas y verduras',
                  comprado: false,
                  origenComidaIds: [id],
                },
              ]
            : diaIdx === 0 && slotIdx === 1
              ? [
                  {
                    id: 'ing-seed-3',
                    nombre: 'Pechuga de pollo',
                    cantidad: 1.5,
                    unidad: 'KG',
                    grupo: 'Carnes',
                    comprado: false,
                    origenComidaIds: [id],
                  },
                  {
                    id: 'ing-seed-4',
                    nombre: 'Pasta para sopa fría',
                    cantidad: 2,
                    unidad: 'Piezas',
                    grupo: 'General',
                    comprado: true,
                    origenComidaIds: [id],
                  },
                ]
              : diaIdx === 0 && slotIdx === 2
                ? [
                    {
                      id: 'ing-seed-5',
                      nombre: 'Queso Oaxaca',
                      cantidad: 500,
                      unidad: 'G',
                      grupo: 'Lacteos',
                      comprado: false,
                      origenComidaIds: [id],
                    },
                    {
                      id: 'ing-seed-6',
                      nombre: 'Aguacate',
                      cantidad: 4,
                      unidad: 'Piezas',
                      grupo: 'Frutas y verduras',
                      comprado: false,
                      origenComidaIds: [id],
                    },
                  ]
                : [],
      });
    });
  });

  return comidas;
}

export const INITIAL_SEED_YEAR = 2026;
export const INITIAL_SEED_MONTH = 12;

export const SEED_SEMANAS: SemanaPlan[] = [
  {
    id: '2026-11-29',
    anio: 2026,
    mes: 12,
    etiquetaRango: '29 de noviembre al 05 de diciembre',
    colorHex: '#7486D6',
    completadaManual: true,
    comidas: [
      {
        id: 'comida-2026-11-29-1',
        dia: 'Lun',
        tipo: 'Comida',
        nombre: 'Caldo tlalpeño',
        ingredientes: [
          {
            id: 'ing-nov-1',
            nombre: 'Pollo deshebrado',
            cantidad: 1,
            unidad: 'KG',
            grupo: 'Carnes',
            comprado: true,
          },
        ],
      },
    ],
    extrasMandadito: [],
  },
  {
    id: '2026-12-06',
    anio: 2026,
    mes: 12,
    etiquetaRango: '06 al 12 de diciembre',
    colorHex: '#7692FF',
    completadaManual: true,
    comidas: [
      {
        id: 'comida-2026-12-06-1',
        dia: 'Mar',
        tipo: 'Comida',
        nombre: 'Enchiladas verdes',
        ingredientes: [
          {
            id: 'ing-dic06-1',
            nombre: 'Tomate verde',
            cantidad: 1,
            unidad: 'KG',
            grupo: 'Frutas y verduras',
            comprado: true,
          },
        ],
      },
    ],
    extrasMandadito: [],
  },
  {
    id: '2026-12-13',
    anio: 2026,
    mes: 12,
    etiquetaRango: '13 al 19 de diciembre',
    colorHex: '#1B2CC1',
    esSemanaActual: true,
    surtidoActivo: false,
    comidas: buildComidasSemanaActual(),
    extrasMandadito: [],
  },
  {
    id: '2026-12-20',
    anio: 2026,
    mes: 12,
    etiquetaRango: '20 al 26 de diciembre',
    colorHex: '#7692FF',
    comidas: [],
    extrasMandadito: [],
  },
  {
    id: '2026-12-27',
    anio: 2026,
    mes: 12,
    etiquetaRango: '27 de diciembre al 01 de enero',
    colorHex: '#7486D6',
    comidas: [],
    extrasMandadito: [],
  },
  {
    id: '2026-11-15',
    anio: 2026,
    mes: 11,
    etiquetaRango: '15 al 21 de noviembre',
    colorHex: '#7692FF',
    completadaManual: true,
    comidas: [
      {
        id: 'comida-2026-11-15-1',
        dia: 'Mié',
        tipo: 'Comida',
        nombre: 'Tinga de pollo',
        ingredientes: [
          {
            id: 'ing-nov15-1',
            nombre: 'Cebolla blanca',
            cantidad: 2,
            unidad: 'Piezas',
            grupo: 'Frutas y verduras',
            comprado: true,
          },
        ],
      },
    ],
    extrasMandadito: [],
  },
];
