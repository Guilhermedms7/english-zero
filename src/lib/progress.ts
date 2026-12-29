import type { Progress, Settings, SrsCard } from '../types';
import { todayISO } from './core';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'light', voice: 'en-US', rate: 1, showTranslation: false,
  unlockAll: false, dailyGoalXp: 50, newCardsPerDay: 20,
};

export function emptyProgress(): Progress {
  return {
    xp: 0, completedLessons: [], completedDialogues: [], srs: {}, studyDays: [],
    xpByDay: {}, newCardsDay: todayISO(), newCardsCount: 0, examBest: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const num = (v: unknown, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

const strArray = (v: unknown): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : [];

const numRecord = (v: unknown, max = Number.MAX_SAFE_INTEGER): Record<string, number> => {
  if (!isRecord(v)) return {};
  const out: Record<string, number> = {};
  for (const [k, val] of Object.entries(v)) {
    if (typeof val === 'number' && Number.isFinite(val)) out[k] = Math.min(max, Math.max(0, val));
  }
  return out;
};

function normalizeSrs(v: unknown): Record<string, SrsCard> {
  if (!isRecord(v)) return {};
  const out: Record<string, SrsCard> = {};
  for (const [id, card] of Object.entries(v)) {
    if (!isRecord(card)) continue;
    out[id] = {
      intervalDays: num(card.intervalDays, 0),
      ease: num(card.ease, 2.5, 1.3, 3),
      repetitions: Math.floor(num(card.repetitions, 0)),
      lapses: Math.floor(num(card.lapses, 0)),
      dueDate: typeof card.dueDate === 'string' && card.dueDate ? card.dueDate : todayISO(),
      lastReviewedDate: typeof card.lastReviewedDate === 'string' ? card.lastReviewedDate : null,
    };
  }
  return out;
}

function normalizeSettings(v: unknown): Settings {
  const s = isRecord(v) ? v : {};
  return {
    theme: s.theme === 'dark' ? 'dark' : 'light',
    voice: s.voice === 'en-GB' ? 'en-GB' : 'en-US',
    rate: num(s.rate, DEFAULT_SETTINGS.rate, 0.6, 1.2),
    showTranslation: s.showTranslation === true,
    unlockAll: s.unlockAll === true,
    dailyGoalXp: Math.floor(num(s.dailyGoalXp, DEFAULT_SETTINGS.dailyGoalXp, 1, 1000)),
    newCardsPerDay: Math.floor(num(s.newCardsPerDay, DEFAULT_SETTINGS.newCardsPerDay, 0, 500)),
  };
}

const KNOWN_KEYS = [
  'xp', 'completedLessons', 'completedDialogues', 'srs', 'studyDays',
  'xpByDay', 'newCardsDay', 'newCardsCount', 'examBest', 'settings',
] as const;

/**
 * Normaliza qualquer valor (backup importado ou localStorage) num Progress
 * válido: campo malformado cai para o padrão, sem quebrar o app.
 * Retorna null só quando o valor nem parece um progresso (não-objeto ou
 * nenhum campo conhecido) — aí quem chama rejeita sem tocar no atual.
 */
export function normalizeProgress(v: unknown): Progress | null {
  if (!isRecord(v)) return null;
  if (!KNOWN_KEYS.some((k) => k in v)) return null;
  return {
    xp: Math.floor(num(v.xp, 0)),
    completedLessons: strArray(v.completedLessons),
    completedDialogues: strArray(v.completedDialogues),
    srs: normalizeSrs(v.srs),
    studyDays: strArray(v.studyDays),
    xpByDay: numRecord(v.xpByDay),
    newCardsDay: typeof v.newCardsDay === 'string' && v.newCardsDay ? v.newCardsDay : todayISO(),
    newCardsCount: Math.floor(num(v.newCardsCount, 0)),
    examBest: numRecord(v.examBest, 100),
    settings: normalizeSettings(v.settings),
  };
}
