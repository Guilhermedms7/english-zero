import type { ReadingText, Section } from '../types';

/** Biblioteca de leitura/escuta graduada: 8 textos por seção, carregados
 * sob demanda (um chunk por seção), fora do carregamento inicial. */
const loaders = import.meta.glob<{ default: ReadingText[] }>('./reading/*.json');
const cache = new Map<Section, Promise<ReadingText[]>>();

export function loadReading(section: Section): Promise<ReadingText[]> {
  let pending = cache.get(section);
  if (!pending) {
    const loader = loaders[`./reading/${section.toLowerCase()}.json`];
    pending = loader ? loader().then((f) => f.default) : Promise.resolve([]);
    cache.set(section, pending);
  }
  return pending;
}

export async function loadReadingText(id: string): Promise<ReadingText | undefined> {
  const section = id.slice(0, 2).toUpperCase() as Section;
  const texts = await loadReading(section);
  return texts.find((t) => t.id === id);
}

/** Frases de um parágrafo (cada uma tem MP3 próprio no manifesto). */
export function sentencesOf(paragraph: string): string[] {
  return paragraph.match(/[^.!?]+[.!?]+["”']?|\S[^.!?]*$/g)?.map((s) => s.trim()).filter(Boolean) ?? [paragraph];
}
