import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Cada pieza es un archivo Markdown en src/content/piezas/.
// El frontmatter recoge el "contrato mínimo" del proyecto: pregunta,
// ámbito, periodo, fuentes con fecha de consulta y estado de publicación.
const piezas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/piezas' }),
  schema: z.object({
    titulo: z.string(),
    // Resumen para buscadores y redes: conviene no superar ~160 caracteres.
    descripcion: z.string().max(200),
    pregunta: z.string(),
    territorio: z.string(),
    periodo: z.string(),
    temas: z.array(z.string()).default([]),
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
        }),
      )
      .default([]),
    publicado: z.coerce.date().optional(),
    actualizado: z.coerce.date().optional(),
    // Los borradores se ven con `npm run dev` y no se publican en el build.
    borrador: z.boolean().default(true),
  }),
});

export const collections = { piezas };
