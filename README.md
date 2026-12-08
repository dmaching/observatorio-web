# observatorio-web

Landing y fichas de las visualizaciones de Observatorio Económico. Sitio estático con
[Astro](https://astro.build). Los datos se obtienen en el repositorio
[pipelines-indicadores](https://github.com/dmaching/pipelines-indicadores); esta web solo
los presenta.

## Estado

Primera versión creada el 26/11/2026, **sin compilar todavía**: el entorno donde se
escribió no tenía acceso a npm. El primer `npm install && npm run build` en local es la
prueba pendiente. No hay piezas publicadas, dominio ni alojamiento elegidos.

## Ejecutar

Node 20.3 o superior. Desde esta carpeta:

```powershell
npm install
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

## Decisiones

- Astro estático en un repositorio separado de los pipelines (26/11/2026).
- Sin fuentes web externas ni JavaScript de cliente: tipografías del sistema y HTML puro.
- Pendiente: alojamiento, dominio y cómo llegan los datos de los pipelines a cada dashboard.
