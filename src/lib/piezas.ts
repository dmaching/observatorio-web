import { getCollection, type CollectionEntry } from 'astro:content';
import { secciones, type IdSeccion, type Seccion } from '../data/secciones';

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

export async function piezasDe(seccion: IdSeccion): Promise<Pieza[]> {
  return (await piezasVisibles()).filter((p) => p.data.seccion === seccion);
}

/** Secciones con alguna pieza visible, más las que se muestran siempre. */
export async function seccionesVisibles(): Promise<Seccion[]> {
  const conPiezas = new Set((await piezasVisibles()).map((p) => p.data.seccion));
  return secciones.filter((s) => s.siempreVisible || conPiezas.has(s.id));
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

/**
 * Fórmulas de cita que exigen las condiciones de reutilización de cada organismo
 * (aviso legal del INE y del ISTAC, revisados el 14/12/2026). Se eligen según el
 * dominio de las fuentes de la pieza. Las piezas son elaboraciones propias, así
 * que se usa la variante para datos tratados.
 */
const citas: { dominio: RegExp; texto: string }[] = [
  {
    dominio: /(^|\.)ine\.es$/,
    texto: 'Elaboración propia con datos extraídos del sitio web del INE: www.ine.es',
  },
  {
    dominio: /(^|\.)gobiernodecanarias\.org$|(^|\.)istac\.es$/,
    texto: 'Fuente: Instituto Canario de Estadística (ISTAC)',
  },
];

export function citasOficiales(fuentes: Pieza['data']['fuentes']): string[] {
  const hosts = fuentes.map((f) => new URL(f.url).hostname);
  return citas.filter((c) => hosts.some((h) => c.dominio.test(h))).map((c) => c.texto);
}
