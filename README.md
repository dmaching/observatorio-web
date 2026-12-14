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
| `src/pages/` | Portada, ficha de cada pieza, metodología y `robots.txt`. |
| `src/styles/global.css` | Paleta, tipografía y maquetación. Modo claro y oscuro. |

## Publicar una pieza

1. Crear `src/content/piezas/<nombre>.md` copiando el ejemplo existente.
2. Si es un dashboard HTML, colocarlo en `public/dashboards/<nombre>/index.html` y
   declarar en la ficha:

   ```yaml
   visualizacion:
     tipo: iframe
     src: /dashboards/<nombre>/
     alto: 760
   ```

   Para Tableau Public o Power BI ("publicar en la web"), usar `tipo: tableau` o
   `tipo: powerbi` con la URL pública de inserción. Con `tipo: enlace` solo se enlaza.
3. Añadir `publicado: AAAA-MM-DD` y cambiar `borrador` a `false`.

La información esencial de cada gráfico tiene que estar también en el texto de la ficha,
no solo en tooltips.

## SEO incluido

Título y descripción por página, URL canónica, Open Graph, `sitemap-index.xml`
(integración `@astrojs/sitemap`), `robots.txt` y `noindex` en borradores. Para que las
URLs absolutas sean correctas, compilar con la URL pública:

```powershell
$env:SITE_URL = 'https://midominio.es'; npm run build
```

Si se publica en una subruta (GitHub Pages sin dominio propio), añadir también
`$env:BASE_PATH = '/observatorio-web'`.

## Integración y despliegue continuos

`.github/workflows/web.yml`. En cada pull request y en cada push a `main`:

1. `npm ci` y `actionlint` sobre los workflows.
2. `astro check`: tipos y plantillas.
3. `astro build` con la URL de producción. Una pieza con frontmatter inválido (campo
   que falta, herramienta desconocida, fuente sin URL) rompe la compilación.
4. `scripts/check-links.mjs`: cada `href` y `src` interno, incluidos los iframes de
   `public/dashboards/`, tiene que existir en `dist/` con la subruta de Pages.
5. Ninguna página con `noindex` (borradores) en la salida.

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
```

`package.json` fija `@astrojs/astro2tsx` en 0.1.5 (`overrides`): la 0.1.6 (7/12/2026)
rompe `astro check` con Astro 5 («convertToTsx is not a function»). Quitar el override
cuando se actualice a Astro 6 o salga una versión corregida.

## Decisiones

- Astro estático en un repositorio separado de los pipelines (26/11/2026).
- Sin fuentes web externas ni JavaScript de cliente: tipografías del sistema y HTML puro.
- GitHub Pages con despliegue desde GitHub Actions (14/12/2026). Sin secretos.
- Pendiente: dominio y cómo llegan los datos de los pipelines a cada dashboard.
- Mientras se publique en una subruta, los buscadores no leen `robots.txt` (solo lo
  buscan en la raíz del dominio). El sitemap hay que darlo de alta en Search Console.
