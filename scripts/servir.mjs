// Servidor estático mínimo para revisar dist/ con la misma subruta que en producción
// (por ejemplo /observatorio-web/). Lo usan check-a11y.mjs y Lighthouse en el CI.
//
// Uso como programa: node scripts/servir.mjs dist /observatorio-web 4400
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

export function servir(dist, base = '/', puerto = 4400) {
  const prefijo = `/${base.replace(/^\/|\/$/g, '')}/`.replace('//', '/');
  const servidor = createServer((req, res) => {
    const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let archivo = null;
    if (ruta.startsWith(prefijo)) {
      const relativa = normalize(ruta.slice(prefijo.length)).replace(/^(\.\.[/\\])+/, '');
      archivo = join(dist, relativa);
      if (existsSync(archivo) && statSync(archivo).isDirectory()) archivo = join(archivo, 'index.html');
    }
    if (archivo && existsSync(archivo)) {
      res.writeHead(200, { 'Content-Type': tipos[extname(archivo)] ?? 'application/octet-stream' });
      res.end(readFileSync(archivo));
    } else {
      res.writeHead(404, { 'Content-Type': tipos['.html'] });
      res.end(existsSync(join(dist, '404.html')) ? readFileSync(join(dist, '404.html')) : 'No encontrado');
    }
  });
  return new Promise((resolver) =>
    servidor.listen(puerto, '127.0.0.1', () =>
      resolver({ servidor, url: `http://127.0.0.1:${puerto}${prefijo}` }),
    ),
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dist = 'dist', base = '/', puerto = '4400'] = process.argv.slice(2);
  const { url } = await servir(dist, base, Number(puerto));
  console.log(`Sirviendo ${dist}/ en ${url}`);
}
