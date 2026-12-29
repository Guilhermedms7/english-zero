import type { CourseModule, Section, VocabItem } from '../types';
import { MODULE_META } from './curriculum';

/**
 * Conteúdo completo dos módulos, carregado sob demanda. Cada JSON é um
 * import dinâmico; o Vite agrupa os módulos em um chunk por seção
 * (manualChunks em vite.config.ts), então abrir uma lição do A1 baixa só
 * o conteúdo do A1 — não os 97 módulos de uma vez.
 */
const loaders = import.meta.glob<{ default: CourseModule }>('./modules/m*.json');

const cache = new Map<string, Promise<CourseModule | undefined>>();

export function loadModule(id: string): Promise<CourseModule | undefined> {
  let pending = cache.get(id);
  if (!pending) {
    const loader = loaders[`./modules/${id}.json`];
    pending = loader ? loader().then((f) => f.default) : Promise.resolve(undefined);
    cache.set(id, pending);
  }
  return pending;
}

export async function loadModules(ids: string[]): Promise<CourseModule[]> {
  const mods = await Promise.all(ids.map(loadModule));
  return mods.filter((m): m is CourseModule => !!m);
}

/** Todos os módulos, na ordem da trilha (flashcards, vocabulário, gramática). */
export function loadAllModules(): Promise<CourseModule[]> {
  return loadModules(MODULE_META.map((m) => m.id));
}

export function loadSectionModules(section: Section): Promise<CourseModule[]> {
  return loadModules(MODULE_META.filter((m) => m.section === section).map((m) => m.id));
}

/** Módulos anteriores ao dado, na ordem da trilha (vocabulário já ensinado). */
export function loadModulesBefore(id: string): Promise<CourseModule[]> {
  const idx = MODULE_META.findIndex((m) => m.id === id);
  return loadModules(MODULE_META.slice(0, Math.max(idx, 0)).map((m) => m.id));
}

export type VocabEntry = VocabItem & { id: string };

export function vocabOf(modules: CourseModule[]): VocabEntry[] {
  return modules.flatMap((m) =>
    m.vocab.map((v) => ({ ...v, moduleId: m.id, section: m.section, id: `${m.id}:${v.en.toLowerCase()}` })),
  );
}

export async function loadAllVocab(): Promise<VocabEntry[]> {
  return vocabOf(await loadAllModules());
}
