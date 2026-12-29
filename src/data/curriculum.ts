import type { CourseModule, VocabItem } from '../types';

const files = import.meta.glob<{ default: CourseModule }>('./modules/m*.json', { eager: true });

export const MODULES: CourseModule[] = Object.values(files)
  .map((f) => f.default)
  .sort((a, b) => a.number - b.number);

export const moduleById = (id: string) => MODULES.find((m) => m.id === id);
export const lessonKey = (moduleId: string, lessonIdx: number) => `${moduleId}-l${lessonIdx + 1}`;

export const ALL_VOCAB: (VocabItem & { id: string })[] = MODULES.flatMap((m) =>
  m.vocab.map((v) => ({ ...v, moduleId: m.id, section: m.section, id: `${m.id}:${v.en.toLowerCase()}` })),
);

export const STATS = {
  modules: MODULES.length,
  a1: MODULES.filter((m) => m.section === 'A1').length,
  a2: MODULES.filter((m) => m.section === 'A2').length,
  b1: MODULES.filter((m) => m.section === 'B1').length,
  b2: MODULES.filter((m) => m.section === 'B2').length,
  lessons: MODULES.reduce((n, m) => n + m.lessons.length, 0),
  dialogues: MODULES.length,
  vocab: ALL_VOCAB.length,
  checks: MODULES.reduce((n, m) => n + m.lessons.reduce((k, l) => k + l.checks.length, 0), 0),
};
