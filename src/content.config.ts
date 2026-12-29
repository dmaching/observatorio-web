import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { idsSeccion } from './data/secciones';

// Cada pieza es un archivo Markdown en src/content/piezas/.
// El frontmatter recoge el "contrato mínimo" del proyecto: pregunta,
// ámbito, periodo, fuentes con fecha de consulta y estado de publicación.
const piezas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/piezas' }),
  schema: z.object({
    titulo: z.string(),
    // Resumen para buscadores y redes. Google suele cortar hacia los 155-160
    // caracteres; por debajo de 50 se queda corto para el fragmento de resultados.
    descripcion: z.string().min(50).max(160),
    pregunta: z.string(),
    // Obligatoria: decide el menú, las migas de pan y la página donde se lista.
    seccion: z.enum(idsSeccion),
    territorio: z.string(),
    periodo: z.string(),
    temas: z.array(z.string()).default([]),
    // Las 2-5 conclusiones principales, en texto. Los buscadores no leen lo que hay
    // dentro del iframe del dashboard: esto es lo que indexan y lo que se lee sin
    // cargar la visualización.
    conclusiones: z.array(z.string()).default([]),
    // Imagen para redes sociales (1200x630 en public/). Sin ella se usa la genérica.
    imagen: z
      .object({
        src: z.string().startsWith('/'),
        alt: z.string(),
      })
      .optional(),
    herramienta: z.enum(['html', 'tableau', 'powerbi', 'otra']),
    // iframe: dashboard HTML propio en public/dashboards/<carpeta>/
    // tableau / powerbi: URL pública de inserción
    // enlace: solo se enlaza, sin insertar
    visualizacion: z
      .object({
        tipo: z.enum(['iframe', 'tableau', 'powerbi', 'enlace']),
        src: z.string(),
        alto: z.number().int().positive().default(760),
      })
      .optional(),
    fuentes: z
      .array(
        z.object({
          nombre: z.string(),
          url: z.string().url(),
          consultado: z.coerce.date().optional(),
          // Fecha de última actualización que indica la propia fuente. El INE y el
          // ISTAC piden mencionarla al reutilizar sus datos.
          actualizadoFuente: z.coerce.date().optional(),
        }),
      )
      .default([]),
    // Fe de erratas: qué se corrigió y cuándo. Se muestra al final de la pieza.
    correcciones: z
      .array(z.object({ fecha: z.coerce.date(), texto: z.string() }))
      .default([]),
    publicado: z.coerce.date().optional(),
    actualizado: z.coerce.date().optional(),
    // Los borradores se ven con `npm run dev` y no se publican en el build.
    borrador: z.boolean().default(true),
  }),
});

export const collections = { piezas };
