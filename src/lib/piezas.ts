import { getCollection, type CollectionEntry } from 'astro:content';

export type Pieza = CollectionEntry<'piezas'>;

/** En producción solo se publican las piezas con `borrador: false`. */
export async function piezasVisibles(): Promise<Pieza[]> {
  const todas = await getCollection('piezas', ({ data }) =>
    import.meta.env.PROD ? !data.borrador : true,
  );
  return todas.sort(
    (a, b) => (b.data.publicado?.getTime() ?? 0) - (a.data.publicado?.getTime() ?? 0),
  );
}

/** Antepone la ruta base para que el sitio funcione también en una subruta. */
export function ruta(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

const formato = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' });
export const fecha = (d: Date) => formato.format(d);

export const nombreHerramienta: Record<Pieza['data']['herramienta'], string> = {
  html: 'HTML interactivo',
  tableau: 'Tableau',
  powerbi: 'Power BI',
  otra: 'Otro formato',
};
