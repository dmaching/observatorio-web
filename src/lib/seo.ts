// Datos estructurados schema.org (JSON-LD). Ayudan a los buscadores a entender
// quién publica, de qué trata cada pieza y en qué datos se basa. Referencia:
// https://developers.google.com/search/docs/appearance/structured-data
import { ruta, type Pieza } from './piezas';
import { sitio, titular } from '../data/sitio';

export type NodoSchema = Record<string, unknown>;

/** URL absoluta de una ruta interna, con la subruta base si la hay. */
export function absoluta(path: string, site: URL): string {
  return new URL(ruta(path), site).href;
}

export const idSitio = (site: URL) => absoluta('/#sitio', site);
export const idAutor = (site: URL) => absoluta('/acerca/#autor', site);

interface Pagina {
  url: string;
  titulo: string;
  descripcion: string;
  migas: { nombre: string; url: string }[];
  extra: NodoSchema[];
}

export function grafoBase(site: URL, p: Pagina) {
  const grafo: NodoSchema[] = [
    {
      '@type': 'WebSite',
      '@id': idSitio(site),
      url: absoluta('/', site),
      name: sitio.nombre,
      description: sitio.descripcion,
      inLanguage: sitio.idioma,
      publisher: { '@id': idAutor(site) },
    },
    {
      '@type': 'Person',
      '@id': idAutor(site),
      name: titular.nombre,
      description: titular.descripcion,
      url: absoluta('/acerca/', site),
      ...(titular.perfiles.length ? { sameAs: titular.perfiles } : {}),
    },
  ];
  // Si la página aporta su propio nodo principal (Article, AboutPage...), no se
  // añade un WebPage genérico duplicado.
  if (!p.extra.some((n) => n['@id'] === p.url)) {
    grafo.push({
      '@type': 'WebPage',
      '@id': p.url,
      url: p.url,
      name: p.titulo,
      description: p.descripcion,
      inLanguage: sitio.idioma,
      isPartOf: { '@id': idSitio(site) },
    });
  }
  if (p.migas.length) {
    const elementos = [{ nombre: 'Inicio', url: absoluta('/', site) }, ...p.migas];
    grafo.push({
      '@type': 'BreadcrumbList',
      '@id': `${p.url}#migas`,
      itemListElement: elementos.map((m, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: m.nombre,
        item: m.url,
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': [...grafo, ...p.extra] };
}

/**
 * Nodo Article de una pieza. Las fuentes oficiales se declaran como Dataset en
 * `isBasedOn`: así queda explícito que la pieza es una elaboración propia sobre
 * datos de terceros, y no un conjunto de datos publicado por este sitio.
 */
export function articuloPieza(pieza: Pieza, url: string, site: URL): NodoSchema {
  const d = pieza.data;
  const imagen = absoluta(d.imagen?.src ?? '/og-default.png', site);
  return {
    '@type': 'Article',
    '@id': url,
    url,
    mainEntityOfPage: url,
    headline: d.titulo,
    description: d.descripcion,
    inLanguage: sitio.idioma,
    image: imagen,
    author: { '@id': idAutor(site) },
    publisher: { '@id': idAutor(site) },
    isPartOf: { '@id': idSitio(site) },
    ...(d.publicado ? { datePublished: d.publicado.toISOString() } : {}),
    ...(d.actualizado || d.publicado
      ? { dateModified: (d.actualizado ?? d.publicado)!.toISOString() }
      : {}),
    keywords: d.temas.join(', '),
    about: d.temas,
    spatialCoverage: d.territorio,
    // temporalCoverage exige formato ISO 8601 y `periodo` es texto libre: se omite.
    license: sitio.licencia.url,
    ...(d.correcciones.length
      ? {
          correction: d.correcciones.map((c) => ({
            '@type': 'CorrectionComment',
            datePublished: c.fecha.toISOString(),
            text: c.texto,
          })),
        }
      : {}),
    isBasedOn: d.fuentes.map((f) => ({
      '@type': 'Dataset',
      name: f.nombre,
      url: f.url,
    })),
  };
}
