import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const TIPOS = ['concept-art', 'comic', 'ilustracion', 'conjunto'] as const;

// Pages CMS guarda las referencias como ruta ("src/content/artistas/bruno.md").
// Nos quedamos con el nombre del archivo, que es el id de la entrada en Astro.
const slugDeRuta = (ruta: string) => ruta.split('/').pop()!.replace(/\.(md|mdx)$/, '');

// Acepta un valor suelto o una lista, por si el panel guarda uno solo.
const lista = <T extends z.ZodType>(item: T) =>
  z.union([item, z.array(item)]).transform((v) => (Array.isArray(v) ? v : [v]) as z.output<T>[]);

const obras = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/obras' }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      imagenes: lista(image()).refine((v) => v.length > 0, 'Cada obra necesita al menos una imagen'),
      artistas: lista(z.string()).transform((v) => v.map(slugDeRuta)),
      tipo: z.enum(TIPOS),
      fecha: z.coerce.date(),
      destacado: z.boolean().default(false),
    }),
});

const artistas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/artistas' }),
  schema: ({ image }) =>
    z.object({
      nombre: z.string(),
      apellido: z.string().optional(),
      rol: z.string(),
      foto: image(),
      color: z.string().default('#ff5a36'),
      orden: z.number().default(99),
      resumen: z.string(),
      redes: z.array(z.object({ red: z.string(), url: z.string() })).default([]),
    }),
});

const ajustes = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/ajustes' }),
  schema: z.object({
    nombre: z.string(),
    lema: z.string(),
    intro: z.string(),
    email: z.string(),
    whatsapp: z.string().optional().default(''),
    ubicacion: z.string().optional().default(''),
    web3forms_key: z.string().optional().default(''),
    redes: z.array(z.object({ red: z.string(), url: z.string() })).default([]),
    servicios: z
      .array(z.object({ tipo: z.enum(TIPOS), titulo: z.string(), descripcion: z.string() }))
      .default([]),
  }),
});

export const collections = { obras, artistas, ajustes };
