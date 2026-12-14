// Revisa en el sitio compilado lo que los buscadores y las redes sociales leen de
// cada página. Errores (fallan el CI):
// - falta <html lang>, <title>, meta description, canonical u og:image;
// - canonical que no empieza por la URL pública, u og:image que no existe en dist/;
// - número de <h1> distinto de uno;
// - títulos o descripciones repetidos entre páginas;
// - JSON-LD que no es JSON válido;
// - noindex en cualquier página salvo 404.html (los borradores no se publican);
// - con --estricto: datos legales pendientes (correo del titular sin rellenar);
// - dashboards propios (dashboards/**) sin `noindex, indexifembedded`: se indexan
//   como parte de su ficha, no como páginas sueltas sin contexto.
// Avisos (no fallan): título de más de 65 caracteres o descripción fuera de 50-160.
//
// Uso: node scripts/check-seo.mjs dist https://dominio/base/ [--estricto]

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const [dist = 'dist', urlPublica = 'http://localhost:4321/', ...opciones] = process.argv.slice(2);
const estricto = opciones.includes('--estricto');
const raiz = urlPublica.replace(/\/?$/, '/');
const base = new URL(raiz).pathname;

if (!existsSync(dist)) {
  console.error(`No existe ${dist}/: ejecuta antes npm run build.`);
  process.exit(2);
}

function* paginas(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* paginas(path);
    else if (name.endsWith('.html')) yield path;
  }
}

const decodificar = (s) =>
  s
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');
const meta = (html, clave, valor) =>
  html.match(new RegExp(`<meta\\s[^>]*${clave}="${valor}"[^>]*\\scontent="([^"]*)"`, 'i'))?.[1] ??
  html.match(new RegExp(`<meta\\s[^>]*content="([^"]*)"[^>]*\\s${clave}="${valor}"`, 'i'))?.[1];

const errores = [];
const avisos = [];
const titulos = new Map();
const descripciones = new Map();

for (const archivo of paginas(dist)) {
  const ruta = relative(dist, archivo);
  const html = readFileSync(archivo, 'utf8');
  const error = (m) => errores.push(`${ruta}: ${m}`);
  const aviso = (m) => avisos.push(`${ruta}: ${m}`);
  const es404 = ruta === '404.html';

  if (ruta.startsWith('dashboards/')) {
    const robots = meta(html, 'name', 'robots') ?? '';
    if (!/noindex/.test(robots) || !/indexifembedded/.test(robots))
      error('un dashboard debe llevar <meta name="robots" content="noindex, indexifembedded">');
    continue;
  }

  if (!/<html[^>]*\slang="[a-z]{2}/i.test(html)) error('falta <html lang>');

  const titulo = decodificar(html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? '');
  if (!titulo) error('falta <title>');
  else if (titulo.length > 65) aviso(`título de ${titulo.length} caracteres (Google suele cortar hacia 60): «${titulo}»`);

  const descripcion = decodificar(meta(html, 'name', 'description') ?? '');
  if (!descripcion) error('falta meta description');
  else if (descripcion.length < 50 || descripcion.length > 160)
    aviso(`descripción de ${descripcion.length} caracteres (recomendado 50-160)`);

  const noindex = /<meta\s[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(html);
  if (noindex && !es404) error('tiene noindex (¿un borrador en la salida?)');

  if (!es404 && !noindex) {
    if (titulo) titulos.set(titulo, [...(titulos.get(titulo) ?? []), ruta]);
    if (descripcion) descripciones.set(descripcion, [...(descripciones.get(descripcion) ?? []), ruta]);
  }

  const canonical = html.match(/<link\s[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1];
  if (!canonical) error('falta link canonical');
  else if (!es404 && !canonical.startsWith(raiz)) error(`canonical ${canonical} no empieza por ${raiz}`);

  const imagen = meta(html, 'property', 'og:image');
  if (!imagen) error('falta og:image');
  else if (imagen.startsWith(raiz)) {
    const local = join(dist, decodeURIComponent(new URL(imagen).pathname.slice(base.length)));
    if (!existsSync(local)) error(`og:image ${imagen} no existe en ${dist}/`);
  } else if (!/^https:\/\//.test(imagen)) error(`og:image ${imagen} no es una URL absoluta https`);

  const h1 = (html.match(/<h1[\s>]/gi) ?? []).length;
  if (h1 !== 1) error(`tiene ${h1} <h1> (debe haber exactamente uno)`);

  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(json);
    } catch (e) {
      error(`JSON-LD inválido: ${e.message}`);
    }
  }

  if (html.includes('data-pendiente-legal')) {
    const m = 'faltan datos legales del titular (correo de contacto en src/data/sitio.ts)';
    if (estricto) error(m);
    else aviso(m);
  }
}

for (const [valor, rutas] of titulos) if (rutas.length > 1) errores.push(`título repetido «${valor}» en ${rutas.join(', ')}`);
for (const [valor, rutas] of descripciones)
  if (rutas.length > 1) errores.push(`descripción repetida en ${rutas.join(', ')}: «${valor.slice(0, 60)}…»`);

for (const a of avisos) console.log(`::warning::${a}`);
if (errores.length) {
  console.error(`${errores.length} problema(s) de SEO o de datos legales:\n  ${errores.join('\n  ')}`);
  process.exit(1);
}
console.log(`SEO: ${titulos.size} páginas indexables revisadas, ${avisos.length} aviso(s).`);
