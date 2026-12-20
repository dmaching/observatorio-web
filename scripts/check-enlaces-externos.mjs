// Enlaces externos rotos: recoge cada enlace a otro dominio en dist/ (fuentes del INE
// y del ISTAC, licencias, políticas de privacidad...) y comprueba que sigue
// respondiendo. Lo ejecuta cada semana .github/workflows/enlaces.yml.
//
// - 404, 410 o dominio inexistente: error (el enlace está roto de verdad).
// - 401, 403, 429, 5xx o tiempo agotado: aviso. Muchos organismos bloquean robots o
//   fallan de forma pasajera; no se da por roto sin revisarlo a mano.
//
// Uso: node scripts/check-enlaces-externos.mjs dist https://dominio/base/
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const [dist = 'dist', urlPublica = ''] = process.argv.slice(2);
const propio = urlPublica ? new URL(urlPublica).origin : null;

function* paginas(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* paginas(path);
    else if (name.endsWith('.html')) yield path;
  }
}

const enlaces = new Map();
for (const archivo of paginas(dist)) {
  const html = readFileSync(archivo, 'utf8');
  // Enlaces (<a href>) y dashboards de terceros que se cargan bajo demanda (data-src).
  for (const [, url] of html.matchAll(/<a\b[^>]*\shref="(https?:\/\/[^"]+)"|\sdata-src="(https?:\/\/[^"]+)"/gi).map((m) => [m[0], m[1] ?? m[2]])) {
    const limpia = url.replaceAll('&amp;', '&').split('#')[0];
    if (propio && new URL(limpia).origin === propio) continue;
    enlaces.set(limpia, new Set([...(enlaces.get(limpia) ?? []), relative(dist, archivo)]));
  }
}

const cabeceras = {
  'User-Agent': 'Mozilla/5.0 (compatible; observatorio-web-enlaces/1.0; +https://github.com/dmaching/observatorio-web)',
  Accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
  'Accept-Language': 'es-ES,es;q=0.9',
};

async function comprobar(url) {
  for (const metodo of ['HEAD', 'GET']) {
    try {
      const r = await fetch(url, { method: metodo, headers: cabeceras, redirect: 'follow', signal: AbortSignal.timeout(20000) });
      // Algunos servidores no admiten HEAD: se reintenta con GET.
      if (metodo === 'HEAD' && [403, 405, 501].includes(r.status)) continue;
      return { estado: r.status };
    } catch (e) {
      if (metodo === 'GET' || e.name === 'TimeoutError') {
        const codigo = e.cause?.code;
        return { error: codigo === 'ENOTFOUND' ? 'dominio inexistente' : codigo ?? e.name };
      }
    }
  }
}

const errores = [];
const avisos = [];
const lista = [...enlaces.keys()];
for (let i = 0; i < lista.length; i += 4) {
  await Promise.all(
    lista.slice(i, i + 4).map(async (url) => {
      const r = await comprobar(url);
      const donde = [...enlaces.get(url)].join(', ');
      if (r.estado && r.estado < 400) return;
      const linea = `${url} -> ${r.estado ? `HTTP ${r.estado}` : r.error} (en ${donde})`;
      if (r.estado === 404 || r.estado === 410 || r.error === 'dominio inexistente') errores.push(linea);
      else avisos.push(linea);
    }),
  );
}

for (const a of avisos) console.log(`::warning::${a}`);
if (errores.length) {
  console.error(`${errores.length} enlace(s) externo(s) roto(s):\n  ${errores.join('\n  ')}`);
  process.exit(1);
}
console.log(`Enlaces externos: ${lista.length} comprobados, ${avisos.length} aviso(s).`);
