import type { ModuleMeta } from '../types';
import index from './moduleIndex.json';

/**
 * Índice leve do curso: só metadados (gerado por scripts/gerar-indice.cjs).
 * O conteúdo completo dos 97 módulos NÃO entra no carregamento inicial —
 * ele é baixado sob demanda, em chunks por seção, por src/data/content.ts.
 */
export const MODULE_META = index as ModuleMeta[];

// Módulos de expansão lexical (81+) pertencem à seção do nível deles e
// aparecem ao fim dela, sem renumerar o curso nem quebrar o progresso salvo.
export const isExpansion = (m: Pick<ModuleMeta, 'number'>) => m.number > 80;
export const moduleLabel = (m: Pick<ModuleMeta, 'number' | 'section'>) =>
  isExpansion(m) ? `Expansão ${m.section} · Módulo ${m.number}` : `Módulo ${m.number}`;

export const metaById = (id: string) => MODULE_META.find((m) => m.id === id);
export const lessonKey = (moduleId: string, lessonIdx: number) => `${moduleId}-l${lessonIdx + 1}`;

export const STATS = {
  modules: MODULE_META.length,
  a1: MODULE_META.filter((m) => m.section === 'A1').length,
  a2: MODULE_META.filter((m) => m.section === 'A2').length,
  b1: MODULE_META.filter((m) => m.section === 'B1').length,
  b2: MODULE_META.filter((m) => m.section === 'B2').length,
  lessons: MODULE_META.reduce((n, m) => n + m.lessonTitles.length, 0),
  dialogues: MODULE_META.length,
  vocab: MODULE_META.reduce((n, m) => n + m.vocabCount, 0),
};
