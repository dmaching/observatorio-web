// @ts-check
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL fija la URL pública (canonical, sitemap, robots, Open Graph).
// BASE_PATH solo hace falta si se publica en una subruta,
// por ejemplo '/observatorio-web' en GitHub Pages sin dominio propio.
const site = process.env.SITE_URL ?? 'http://localhost:4321';
const base = process.env.BASE_PATH ?? '/';

// Fecha de última modificación de cada pieza para <lastmod> del sitemap, leída del
// frontmatter (actualizado o, si no hay, publicado). La configuración se evalúa
// antes que las colecciones de contenido, por eso se lee el archivo directamente.
const dirPiezas = new URL('./src/content/piezas/', import.meta.url);
/** @type {Map<string, string>} */
const lastmod = new Map();
for (const archivo of readdirSync(dirPiezas).filter((f) => f.endsWith('.md'))) {
  const fm = readFileSync(new URL(archivo, dirPiezas), 'utf8').split(/^---$/m)[1] ?? '';
  /** @param {string} campo */
  const fecha = (campo) => fm.match(new RegExp(`^${campo}:\\s*['"]?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];
  const valor = fecha('actualizado') ?? fecha('publicado');
  if (valor) lastmod.set(`/piezas/${archivo.replace(/\.md$/, '')}/`, valor);
}

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  // Todo el CSS en archivos: la política de seguridad de contenidos no permite
  // estilos en línea (ver src/layouts/Base.astro).
  build: { inlineStylesheets: 'never' },
  integrations: [
    sitemap({
      filter: (pagina) => !pagina.includes('/404'),
      serialize(item) {
        const ruta = new URL(item.url).pathname.slice(base.replace(/\/$/, '').length);
        const fecha = lastmod.get(ruta);
        return fecha ? { ...item, lastmod: new Date(fecha).toISOString() } : item;
      },
    }),
  ],
});
