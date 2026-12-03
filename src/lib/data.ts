import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Obra = CollectionEntry<'obras'>;
export type Artista = CollectionEntry<'artistas'>;
export type Tipo = Obra['data']['tipo'];

export const TIPO_LABEL: Record<Tipo, string> = {
  'concept-art': 'Concept art',
  comic: 'Cómic',
  ilustracion: 'Ilustración',
  conjunto: 'En conjunto',
};

export async function getObras(): Promise<Obra[]> {
  const obras = await getCollection('obras');
  return obras.sort((a, b) => b.data.fecha.valueOf() - a.data.fecha.valueOf());
}

export async function getArtistas(): Promise<Artista[]> {
  const artistas = await getCollection('artistas');
  return artistas.sort((a, b) => a.data.orden - b.data.orden);
}

export async function getArtistasMap(): Promise<Map<string, Artista>> {
  return new Map((await getArtistas()).map((a) => [a.id, a]));
}

export async function getAjustes() {
  const entry = await getEntry('ajustes', 'estudio');
  if (!entry) throw new Error('Falta src/content/ajustes/estudio.yml');
  return entry.data;
}

export const nombreCompleto = (a: Artista) => [a.data.nombre, a.data.apellido].filter(Boolean).join(' ');

export const fechaCorta = (d: Date) =>
  d.toLocaleDateString('es-AR', { month: 'short', year: 'numeric', timeZone: 'UTC' });
