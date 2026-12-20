// Accesibilidad: pasa axe-core (reglas WCAG 2.0, 2.1 y 2.2 de niveles A y AA) a todas
// las páginas de dist/, en escritorio y en móvil, y vigila en la consola del
// navegador errores de JavaScript y bloqueos de la política de seguridad de
// contenidos. Cualquier hallazgo hace fallar el CI.
//
// Los dashboards propios (dashboards/**) se revisan con las mismas reglas: viven
// dentro de la ficha y su accesibilidad es la de la pieza.
//
// Uso: node scripts/check-a11y.mjs dist /observatorio-web
// Variable opcional CHROME_PATH para usar un Chrome ya instalado.
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { servir } from './servir.mjs';

const [dist = 'dist', base = '/'] = process.argv.slice(2);

function* paginas(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* paginas(path);
    else if (name.endsWith('.html')) yield relative(dist, path).replace(/index\.html$/, '');
  }
}

const vistas = [
  { nombre: 'escritorio', viewport: { width: 1280, height: 900 } },
  { nombre: 'móvil', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

const { servidor, url } = await servir(dist, base, 4401);
const navegador = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const problemas = [];

try {
  for (const ruta of paginas(dist)) {
    for (const vista of vistas) {
      const contexto = await navegador.newContext({ ...vista, locale: 'es-ES' });
      const pagina = await contexto.newPage();
      const consola = [];
      pagina.on('console', (m) => m.type() === 'error' && consola.push(m.text()));
      pagina.on('pageerror', (e) => consola.push(e.message));
      await pagina.goto(url + ruta, { waitUntil: 'load' });
      const { violations } = await new AxeBuilder({ page: pagina })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      for (const v of violations) {
        const nodos = v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ');
        problemas.push(`${ruta || '/'} (${vista.nombre}): [${v.impact}] ${v.id}: ${v.help}. En: ${nodos}`);
      }
      // Los iframes de terceros no se cargan en la revisión, así que cualquier
      // error de consola es del propio sitio.
      for (const texto of consola) problemas.push(`${ruta || '/'} (${vista.nombre}): consola: ${texto}`);
      await contexto.close();
    }
  }
} finally {
  await navegador.close();
  servidor.close();
}

if (problemas.length) {
  console.error(`${problemas.length} problema(s) de accesibilidad o de consola:\n  ${problemas.join('\n  ')}`);
  process.exit(1);
}
console.log('Accesibilidad: sin incidencias WCAG A/AA detectables por axe ni errores de consola.');
