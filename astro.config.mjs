// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// El dominio y el alojamiento aún no están decididos.
// SITE_URL fija la URL pública (canonical, sitemap, robots).
// BASE_PATH solo hace falta si se publica en una subruta,
// por ejemplo '/observatorio-web' en GitHub Pages sin dominio propio.
const site = process.env.SITE_URL ?? 'http://localhost:4321';
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [sitemap()],
});
