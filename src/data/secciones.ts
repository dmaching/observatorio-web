// Secciones del sitio. Cada pieza declara la suya en el frontmatter (`seccion`).
// Una sección que no sea `siempreVisible` no tiene página, menú ni mención hasta que
// publica su primera pieza: así no se enseña una sección vacía.
export const idsSeccion = ['economia', 'mercados'] as const;
export type IdSeccion = (typeof idsSeccion)[number];

export interface Seccion {
  id: IdSeccion;
  nombre: string;
  titulo: string;
  descripcion: string;
  entradilla: string;
  fuentes: string;
  siempreVisible: boolean;
}

export const secciones: Seccion[] = [
  {
    id: 'economia',
    nombre: 'Economía',
    titulo: 'Economía de Canarias y España',
    descripcion:
      'Piezas sobre vivienda, salarios, pensiones, turismo y población en Canarias y en España, con datos del INE, el ISTAC y otras fuentes oficiales.',
    entradilla: 'Vivienda, salarios, pensiones, turismo y población en las islas y en España.',
    fuentes:
      'Datos de organismos oficiales, sobre todo el INE y el ISTAC. Cada pieza enlaza la tabla exacta y la fecha de consulta.',
    siempreVisible: true,
  },
  {
    id: 'mercados',
    nombre: 'Mercados',
    titulo: 'Bolsa de España y EE. UU.',
    descripcion:
      'Preguntas sobre la bolsa española y la estadounidense respondidas con datos históricos, explicando de dónde salen y qué no permiten concluir.',
    entradilla: 'Preguntas sobre la bolsa española y la estadounidense, respondidas con datos históricos.',
    fuentes:
      'Los precios de bolsa no proceden de organismos oficiales, sino de las bolsas y de proveedores de datos. Cada pieza indica cuál usa y qué empresas faltan. Son análisis históricos, no recomendaciones de inversión.',
    siempreVisible: false,
  },
];

export const seccionPorId = (id: IdSeccion) => secciones.find((s) => s.id === id)!;
