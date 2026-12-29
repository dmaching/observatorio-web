# observatorio-web

Landing y fichas de las visualizaciones de Observatorio Económico. Sitio estático con
[Astro](https://astro.build). Los datos se obtienen en el repositorio
[pipelines-indicadores](https://github.com/dmaching/pipelines-indicadores); esta web solo
los presenta.

## Estado

Primera versión creada el 26/11/2026. Compilada por primera vez el 14/12/2026 con
Astro 5.18 (`npm ci`, `astro check` sin errores, `astro build`). No hay piezas publicadas
ni dominio. Alojamiento: GitHub Pages, publicado automáticamente desde `main`.

## Ejecutar

Node 20.3 o superior. Desde esta carpeta:

```powershell
npm ci           # instala exactamente lo de package-lock.json
npm run check    # tipos y plantillas
npm run dev      # http://localhost:4321, muestra también los borradores
npm run build    # genera dist/, sin borradores
npm run preview  # sirve dist/ para revisarlo
```

## Estructura

| Ruta | Contenido |
| --- | --- |
| `src/content/piezas/*.md` | Una ficha por visualización: frontmatter con pregunta, territorio, periodo, fuentes y estado; cuerpo con qué mide, metodología y limitaciones. |
| `src/content.config.ts` | Esquema de las fichas. Si falta un campo obligatorio, el build falla. |
| `public/dashboards/<pieza>/index.html` | Dashboards HTML propios, autocontenidos. |
| `src/pages/` | Portada, ficha de cada pieza, metodología, acerca de, aviso legal, privacidad, 404, `robots.txt` y `rss.xml`. |
| `src/data/sitio.ts` | Nombre del sitio, licencia y datos del titular (aviso legal, privacidad, schema.org). |
| `src/lib/seo.ts` | Datos estructurados schema.org. |
| `src/styles/global.css` | Paleta, tipografía y maquetación. Modo claro y oscuro. |

## Publicar una pieza

1. Crear `src/content/piezas/<nombre>.md` copiando el ejemplo existente.
2. Si es un dashboard HTML, colocarlo en `public/dashboards/<nombre>/index.html` y
   declarar en la ficha:

   ```yaml
   conclusiones:
     - Frase que resume el hallazgo principal, con cifras y unidades.
   correcciones: # solo si se corrige algo ya publicado
     - fecha: 2027-01-15
       texto: Qué se corrigió y por qué.
   visualizacion:
     tipo: iframe
     src: /dashboards/<nombre>/
     alto: 760
   ```

   Para Tableau Public o Power BI ("publicar en la web"), usar `tipo: tableau` o
   `tipo: powerbi` con la URL pública de inserción. Con `tipo: enlace` solo se enlaza.
3. Añadir `publicado: AAAA-MM-DD` y cambiar `borrador` a `false`.

El dashboard de `compensa-ganar-mas-salario-minimo` se genera con
`python scripts/irpf/generar.py` (Python 3.11 o superior, sin dependencias): `modelo.py`
calcula el IRPF y `plantilla.html` da el formato. No se edita a mano. Ojo: lo que hay en
`public/dashboards/` se publica aunque la ficha siga en borrador (sin enlazar y con `noindex`).

La información esencial de cada gráfico tiene que estar también en el texto de la ficha,
no solo en tooltips.

## Secciones

El sitio tiene dos secciones, definidas en `src/data/secciones.ts`: Economía (`/economia/`)
y Mercados (`/mercados/`). Cada pieza declara la suya con `seccion: economia` o
`seccion: mercados`; sin ese campo el build falla. La URL de la pieza no incluye la
sección, para que no cambie si se reclasifica.

Mercados no aparece en ningún sitio (menú, portada, sitemap, textos) hasta que tenga una
pieza con `borrador: false`. En `npm run dev` se ve siempre que haya un borrador.

## SEO

Cada página lleva título y descripción propios, URL canónica, Open Graph y tarjeta de X
con imagen (`public/og-default.png`, 1200×630, o la de la pieza), `robots`, autor y datos
estructurados schema.org en JSON-LD (`src/lib/seo.ts`): `WebSite` y `Person` en todas,
`Article` en cada pieza con sus fuentes oficiales como `Dataset` en `isBasedOn`,
`AboutPage` en «Acerca de» y `BreadcrumbList` con migas de pan visibles. Además:
`sitemap-index.xml` con `lastmod` de cada pieza, `robots.txt`, canal `rss.xml`, página
404 y `apple-touch-icon`.

Para que las URLs absolutas sean correctas, compilar con la URL pública:

```powershell
$env:SITE_URL = 'https://midominio.es'; npm run build
```

Si se publica en una subruta (GitHub Pages sin dominio propio), añadir también
`$env:BASE_PATH = '/observatorio-web'`.

Lo que más pesa para posicionar cada pieza depende del contenido, no de la plantilla:

- Los buscadores no leen lo que hay dentro del iframe de un dashboard. La ficha tiene que
  contar en texto qué muestra: `conclusiones` (2-5 frases) y el cuerpo en Markdown.
- `titulo` con las palabras que alguien buscaría («precio de la vivienda en Canarias»), y
  `descripcion` de 50 a 160 caracteres (el esquema lo exige).
- Una imagen propia por pieza (`imagen`) mejora cómo se ve al compartirla.

Search Console y Bing: crear la propiedad, copiar el código de verificación de la etiqueta
meta en las variables del repositorio `GOOGLE_SITE_VERIFICATION` y
`BING_SITE_VERIFICATION`, publicar y dar de alta `sitemap-index.xml`. Mientras el sitio
esté en una subruta de github.io, los buscadores no leen `robots.txt`: un dominio propio lo
resuelve y además concentra la autoridad del sitio en una URL que no depende de GitHub.

## Cumplimiento legal

Páginas `aviso-legal`, `privacidad` (incluye cookies) y `acerca`, enlazadas desde el pie
de todas las páginas. Revisadas el 14/12/2026 frente a LSSI-CE (arts. 10 y 22.2), RGPD
(art. 13) y las condiciones de reutilización del INE y del ISTAC. No sustituyen el
consejo de un abogado.

- **Seguridad**: GitHub Pages no permite cabeceras HTTP, así que la política de
  seguridad de contenidos y `referrer` van como `<meta>` en `src/layouts/Base.astro`.
  Solo admite recursos del propio sitio e iframes de Tableau Public y Power BI: nada de
  scripts ni estilos en línea (tampoco atributos `style=`). `/.well-known/security.txt`
  (RFC 9116) se genera en cada compilación.
- **Licencias**: código bajo MIT (`LICENSE`); textos, gráficos y dashboards bajo CC BY 4.0.
- **Correcciones**: el campo `correcciones` (fecha y texto) de cada pieza se muestra
  como fe de erratas al final y en los datos estructurados.
- **Datos del titular**: solo en `src/data/sitio.ts`. Con el correo vacío, las páginas
  muestran un aviso en rojo y el CI de `main` no publica.
- **Sin cookies ni banner**: el sitio no instala cookies, no tiene analítica, formularios
  ni recursos de terceros. `scripts/check-privacidad.mjs` hace fallar el CI si alguna
  página carga algo de otro dominio o usa `cookie`/`localStorage`. Si un día se añade
  analítica, primero se actualiza la política y, si instala cookies no exentas, se añade
  consentimiento.
- **Tableau Public y Power BI**: no se cargan al abrir la ficha. Se muestra un aviso con
  un botón «Cargar la visualización» y un enlace para abrirla en el proveedor. Es el único
  JavaScript de cliente del sitio y solo aparece en esas fichas.
- **Dashboards propios** (`public/dashboards/`): las bibliotecas de gráficos se copian
  dentro de la carpeta del dashboard, nunca desde un CDN. Cada `index.html` lleva
  `<meta name="robots" content="noindex, indexifembedded">` para que cuente como parte
  de su ficha y no como página suelta (el CI lo exige).
- **Citas de las fuentes**: las fórmulas que piden el INE y el ISTAC se añaden solas según
  el dominio de cada fuente. Rellenar `consultado` y, si la fuente la publica,
  `actualizadoFuente`.
- **Si el sitio pasa a tener actividad económica** (publicidad, servicios, venta),
  completar `nif` y `domicilio` en `src/data/sitio.ts` (LSSI-CE art. 10) y revisar los
  textos.

## Integración y despliegue continuos

`.github/workflows/web.yml`. En cada pull request y en cada push a `main`:

1. `npm ci` y `actionlint` sobre los workflows.
2. `astro check`: tipos y plantillas.
3. `astro build` con la URL de producción. Una pieza con frontmatter inválido (campo
   que falta, herramienta desconocida, fuente sin URL) rompe la compilación.
4. `scripts/check-links.mjs`: cada `href` y `src` interno, incluidos los iframes de
   `public/dashboards/`, tiene que existir en `dist/` con la subruta de Pages.
5. `scripts/check-privacidad.mjs`: ninguna página carga recursos de terceros ni usa
   almacenamiento del navegador.
6. `scripts/check-seo.mjs`: título, descripción, canonical, `og:image`, un solo `h1`,
   JSON-LD válido, sin títulos ni descripciones repetidos y sin `noindex` (salvo la 404).
   En `main` también exige los datos de contacto del titular.
7. `scripts/check-a11y.mjs`: axe-core (WCAG 2.0, 2.1 y 2.2, A y AA) en todas las
   páginas, en escritorio y en móvil, más errores de consola y bloqueos de la política
   de seguridad de contenidos.
8. Lighthouse CI (`lighthouserc.json`) en móvil: accesibilidad 95 o más, buenas
   prácticas y SEO 90 o más, CLS 0,1 o menos; rendimiento por debajo de 90 solo avisa.
   Las puntuaciones salen en el resumen del run.

Además, `.github/workflows/enlaces.yml` revisa cada lunes los enlaces externos con
`scripts/check-enlaces-externos.mjs`: un 404 o un dominio inexistente hacen fallar el
run (GitHub avisa por correo); los bloqueos a robots quedan como aviso.

En `main`, si todo pasa, se publica en GitHub Pages. Los pull requests no publican.

Lo que entra sin tocar el workflow: piezas nuevas en `src/content/piezas/`, dashboards
HTML en `public/dashboards/<carpeta>/` y páginas nuevas. El workflow también acepta un
evento `repository_dispatch` de tipo `datos-actualizados`, reservado para que los
pipelines pidan una recompilación cuando haya datos nuevos.

URL pública: por defecto `https://dmaching.github.io/observatorio-web/`. Con dominio
propio, definir las variables del repositorio `SITE_URL` (`https://dominio`) y
`BASE_PATH` (`/`) en Settings > Secrets and variables > Actions > Variables, y el
dominio en Settings > Pages.

Para reproducir el CI en local:

```powershell
npm ci; npm run check
$env:SITE_URL = 'https://dmaching.github.io'; $env:BASE_PATH = '/observatorio-web'
npm run build; node scripts/check-links.mjs dist /observatorio-web
node scripts/check-privacidad.mjs dist
node scripts/check-seo.mjs dist https://dmaching.github.io/observatorio-web/
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
node scripts/check-a11y.mjs dist /observatorio-web
```

`package.json` fija `@astrojs/astro2tsx` en 0.1.5 (`overrides`): la 0.1.6 (7/12/2026)
rompe `astro check` con Astro 5 («convertToTsx is not a function»). Quitar el override
cuando se actualice a Astro 6 o salga una versión corregida.

## Decisiones

- Astro estático en un repositorio separado de los pipelines (26/11/2026).
- Sin fuentes web externas ni JavaScript de cliente: tipografías del sistema y HTML puro.
- GitHub Pages con despliegue desde GitHub Actions (14/12/2026). Sin secretos.
- SEO técnico, textos legales y comprobaciones de privacidad en el CI (14/12/2026).
  Contenidos bajo CC BY 4.0. Sin cookies ni analítica; Tableau y Power BI solo bajo
  demanda.
- Pendiente: dominio, correo de contacto público y cómo llegan los datos de los
  pipelines a cada dashboard.
- Mientras se publique en una subruta, los buscadores no leen `robots.txt` (solo lo
  buscan en la raíz del dominio). El sitemap hay que darlo de alta en Search Console.
