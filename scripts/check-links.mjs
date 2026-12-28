// Comprueba que cada enlace interno del sitio compilado apunta a un archivo
// que existe en dist/. Cubre href, src (incluidos los iframes de dashboards
// en public/dashboards/) y srcset. Los enlaces externos no se comprueban.
//
// Uso: node scripts/check-links.mjs [dist] [base]
//   base: la misma subruta que BASE_PATH (por defecto '/').

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const base = (process.argv[3] ?? process.env.BASE_PATH ?? '/').replace(/\/?$/, '/');

if (!existsSync(dist)) {
  console.error(`No existe ${dist}/: ejecuta antes npm run build.`);
  process.exit(2);
}

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* htmlFiles(path);
    else if (name.endsWith('.html')) yield path;
  }
}

function resolves(urlPath) {
  const target = join(dist, decodeURIComponent(urlPath));
  if (existsSync(target) && statSync(target).isFile()) return true;
  return existsSync(join(target, 'index.html'));
}

const attr = /\s(?:href|src|srcset)="([^"]+)"/g;
const problems = new Set();
let checked = 0;

for (const file of htmlFiles(dist)) {
  const pageUrl = new URL(base + relative(dist, file).replaceAll('\\', '/'), 'http://sitio');
  for (const [, raw] of readFileSync(file, 'utf8').matchAll(attr)) {
    for (const value of raw.split(',').map((part) => part.trim().split(/\s+/)[0])) {
      if (!value || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) continue; // externo, mailto:, ancla
      const url = new URL(value, pageUrl);
      checked += 1;
      const where = relative(dist, file);
      if (!url.pathname.startsWith(base)) {
        problems.add(`${where}: ${value} no empieza por la base ${base}`);
      } else if (!resolves(url.pathname.slice(base.length))) {
        problems.add(`${where}: ${value} no existe en ${dist}/`);
      }
    }
  }
}

if (problems.size) {
  console.error(`${problems.size} enlace(s) interno(s) rotos:\n  ${[...problems].join('\n  ')}`);
  process.exit(1);
}
console.log(`Enlaces internos correctos: ${checked} comprobados con base ${base}`);
