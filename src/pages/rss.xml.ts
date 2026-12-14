// Canal RSS con las piezas publicadas. Sirve a lectores de feeds y como punto de
// partida para automatizar la difusión (cada pieza nueva aparece aquí).
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { piezasVisibles, ruta } from '../lib/piezas';
import { sitio } from '../data/sitio';

export async function GET(context: APIContext) {
  const piezas = await piezasVisibles();
  return rss({
    title: sitio.nombre,
    description: sitio.descripcion,
    site: new URL(ruta('/'), context.site),
    items: piezas.map((p) => ({
      title: p.data.titulo,
      description: p.data.descripcion,
      link: ruta(`/piezas/${p.id}/`),
      pubDate: p.data.publicado,
      categories: p.data.temas,
    })),
    customData: `<language>es-es</language>`,
    trailingSlash: true,
  });
}
