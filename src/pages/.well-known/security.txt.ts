// security.txt (RFC 9116): a quién avisar de un problema de seguridad del sitio.
// Solo cuenta en la raíz de un dominio propio (https://dominio/.well-known/security.txt).
// Expires se recalcula en cada compilación; el CI publica en cada cambio de main.
import type { APIContext } from 'astro';
import { titular } from '../../data/sitio';
import { ruta } from '../../lib/piezas';

export function GET(context: APIContext) {
  const caduca = new Date();
  caduca.setUTCFullYear(caduca.getUTCFullYear() + 1);
  caduca.setUTCDate(caduca.getUTCDate() - 1);
  const texto = [
    `Contact: mailto:${titular.email}`,
    `Expires: ${caduca.toISOString().replace(/\.\d{3}Z$/, 'Z')}`,
    'Preferred-Languages: es, en',
    `Canonical: ${new URL(ruta('/.well-known/security.txt'), context.site).href}`,
    `Policy: ${new URL(ruta('/aviso-legal/#seguridad'), context.site).href}`,
    '',
  ].join('\n');
  return new Response(texto, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
