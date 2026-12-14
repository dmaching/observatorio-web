// Comprueba que el sitio compilado cumple lo que promete la política de privacidad:
// ninguna página carga recursos de otros dominios al abrirse, y nada guarda datos en
// el navegador. Si falla, o se corrige el contenido o se actualiza antes la política
// de privacidad (y, si hiciera falta, se añade un mecanismo de consentimiento).
//
// Qué cuenta como carga automática: <script src>, <link rel=stylesheet|preload|
// modulepreload|preconnect|dns-prefetch|prefetch|icon|manifest>, <iframe src>,
// <img src/srcset>, <source>, <video>/<audio>, <embed>, <object data>, y url() o
// @import en CSS. Los enlaces normales (<a href>) y los atributos data-* (los
// insertos de Tableau o Power BI que solo se cargan al pulsar) no cuentan.
//
// Uso: node scripts/check-privacidad.mjs [dist]

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] ?? 'dist';
if (!existsSync(dist)) {
  console.error(`No existe ${dist}/: ejecuta antes npm run build.`);
  process.exit(2);
}

function* archivos(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* archivos(path);
    else yield path;
  }
}

const externo = (url) => /^(?:https?:)?\/\//i.test(url.trim());
const problemas = [];
const anotar = (archivo, motivo) => problemas.push(`${relative(dist, archivo)}: ${motivo}`);

// Etiquetas cuyo atributo provoca una petición al cargar la página.
const etiquetaConRecurso =
  /<(script|iframe|img|source|video|audio|embed|track|input)\b[^>]*?\s(src|srcset|poster|data)="([^"]+)"/gi;
const objeto = /<object\b[^>]*?\sdata="([^"]+)"/gi;
const enlace = /<link\b[^>]*>/gi;
const relesConCarga =
  /\brel="[^"]*\b(stylesheet|preload|modulepreload|preconnect|dns-prefetch|prefetch|prerender|icon|apple-touch-icon|manifest)\b/i;
const urlCss = /url\(\s*['"]?([^'")]+)['"]?\s*\)|@import\s+['"]([^'"]+)['"]/gi;
const almacenamiento = /\b(document\.cookie|localStorage|sessionStorage|indexedDB)\b/;

for (const archivo of archivos(dist)) {
  if (archivo.endsWith('.html')) {
    const html = readFileSync(archivo, 'utf8');
    for (const [, etiqueta, atributo, valor] of html.matchAll(etiquetaConRecurso)) {
      const urls = atributo === 'srcset' ? valor.split(',').map((p) => p.trim().split(/\s+/)[0]) : [valor];
      for (const url of urls) {
        if (externo(url)) anotar(archivo, `<${etiqueta} ${atributo}> carga ${url}`);
      }
    }
    for (const [, url] of html.matchAll(objeto)) {
      if (externo(url)) anotar(archivo, `<object data> carga ${url}`);
    }
    for (const [etiqueta] of html.matchAll(enlace)) {
      const href = etiqueta.match(/\shref="([^"]+)"/)?.[1];
      if (href && externo(href) && relesConCarga.test(etiqueta)) {
        anotar(archivo, `<link> carga ${href}`);
      }
    }
    // Estilos y scripts incrustados en el HTML.
    for (const [, bloque] of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      for (const [, a, b] of bloque.matchAll(urlCss)) {
        if (externo(a ?? b)) anotar(archivo, `CSS incrustado carga ${a ?? b}`);
      }
    }
    for (const [, bloque] of html.matchAll(/<script\b(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi)) {
      const uso = bloque.match(almacenamiento);
      if (uso) anotar(archivo, `un script usa ${uso[1]}`);
    }
  } else if (archivo.endsWith('.css')) {
    for (const [, a, b] of readFileSync(archivo, 'utf8').matchAll(urlCss)) {
      if (externo(a ?? b)) anotar(archivo, `CSS carga ${a ?? b}`);
    }
  } else if (/\.m?js$/.test(archivo)) {
    const uso = readFileSync(archivo, 'utf8').match(almacenamiento);
    if (uso) anotar(archivo, `usa ${uso[1]}`);
  }
}

if (problemas.length) {
  console.error(
    `La política de privacidad dice que el sitio no carga recursos de terceros ni guarda datos en el navegador, pero:\n  ${problemas.join('\n  ')}\n` +
      'Sirve esos recursos desde el propio sitio (por ejemplo, la biblioteca de gráficos dentro de public/dashboards/<pieza>/) o actualiza antes la política.',
  );
  process.exit(1);
}
console.log('Privacidad: ninguna página carga recursos de terceros ni usa almacenamiento del navegador.');
