import type { ReviewGrade, SrsCard } from '../types';

export function shuffle<T>(arr: readonly T[], rng: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** RNG determinístico (mulberry32) para gerar exercícios estáveis por lição. */
export function seeded(seed: string): () => number {
  let h = 2166136261;
  for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function todayISO(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function addDaysISO(iso: string, days: number): string {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return todayISO(d);
}
export function streakDays(studyDays: string[], today = todayISO()): number {
  const set = new Set(studyDays);
  let cur = set.has(today) ? today : addDaysISO(today, -1);
  let n = 0;
  while (set.has(cur)) { n++; cur = addDaysISO(cur, -1); }
  return n;
}

/** Normaliza resposta digitada: caixa, acentos, pontuação e contrações comuns. */
export function normalizeAnswer(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, "'").replace(/[^a-z0-9' ]/g, ' ')
    .replace(/\s+/g, ' ').trim()
    .replace(/\bi'm\b/g, 'i am').replace(/\byou're\b/g, 'you are')
    .replace(/\bhe's\b/g, 'he is').replace(/\bshe's\b/g, 'she is')
    .replace(/\bit's\b/g, 'it is').replace(/\bwe're\b/g, 'we are')
    .replace(/\bthey're\b/g, 'they are').replace(/\bdon't\b/g, 'do not')
    .replace(/\bdoesn't\b/g, 'does not').replace(/\bdidn't\b/g, 'did not')
    .replace(/\bcan't\b/g, 'cannot').replace(/\bwon't\b/g, 'will not')
    .replace(/\bi've\b/g, 'i have').replace(/\bi'll\b/g, 'i will');
}
export function answerMatches(input: string, accepted: string[]): boolean {
  const n = normalizeAnswer(input);
  return accepted.some((a) => normalizeAnswer(a) === n);
}

// ---- SRS (SM-2 simplificado, mesmo espírito do nihongo-zero) ----
export const MIN_EASE = 1.3;
export function createCard(today = todayISO()): SrsCard {
  return { intervalDays: 0, ease: 2.5, repetitions: 0, lapses: 0, dueDate: today, lastReviewedDate: null };
}
export function scheduleReview(prev: SrsCard | undefined, grade: ReviewGrade, today = todayISO()): SrsCard {
  const card = prev ?? createCard(today);
  let { intervalDays, ease, repetitions, lapses } = card;
  if (grade === 'again') { lapses++; repetitions = 0; intervalDays = 0; ease = Math.max(MIN_EASE, ease - 0.2); }
  else if (grade === 'hard') { repetitions++; intervalDays = intervalDays <= 1 ? 1 : Math.round(intervalDays * 1.2); ease = Math.max(MIN_EASE, ease - 0.15); }
  else if (grade === 'good') { repetitions++; intervalDays = repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.round(intervalDays * ease); }
  else { repetitions++; intervalDays = repetitions === 1 ? 4 : Math.round(Math.max(intervalDays, 3) * ease * 1.3); ease += 0.15; }
  intervalDays = Math.min(365, Math.max(0, intervalDays));
  return { intervalDays, ease: Math.round(ease * 100) / 100, repetitions, lapses, dueDate: addDaysISO(today, intervalDays), lastReviewedDate: today };
}
export const isNew = (c: SrsCard | undefined) => !c || c.lastReviewedDate === null;
export const isDue = (c: SrsCard | undefined, today = todayISO()) => !c || c.dueDate <= today;
export const isMastered = (c: SrsCard | undefined) => !!c && c.intervalDays >= 21;

export function buildQueue(ids: string[], srs: Record<string, SrsCard>, opts: { practiceAll?: boolean; newLimit?: number; introducedToday?: number } = {}, today = todayISO()): string[] {
  const sorted = [...ids].sort((a, b) => (srs[a]?.dueDate ?? '0000').localeCompare(srs[b]?.dueDate ?? '0000'));
  if (opts.practiceAll) return sorted;
  const due = sorted.filter((id) => !isNew(srs[id]) && isDue(srs[id], today));
  const fresh = sorted.filter((id) => isNew(srs[id]));
  const allowance = Math.max(0, (opts.newLimit ?? 20) - (opts.introducedToday ?? 0));
  return [...due, ...fresh.slice(0, allowance)];
}
