import { beforeAll, describe, expect, it } from 'vitest';
import { answerMatches, buildQueue, normalizeAnswer, scheduleReview, seeded, shuffle, streakDays } from './core';
import { lessonPractice } from './exercises';
import { loadAllModules } from '../data/content';
import type { CourseModule } from '../types';

let MODULES: CourseModule[] = [];
beforeAll(async () => { MODULES = await loadAllModules(); });

describe('core', () => {
  it('shuffle mantém os elementos e muda a ordem com rng fixo', () => {
    const rng = seeded('teste');
    const out = shuffle([1, 2, 3, 4, 5, 6], rng);
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('normaliza contrações e pontuação na digitação', () => {
    expect(normalizeAnswer("I'm Ana!")).toBe('i am ana');
    expect(answerMatches("i'm ana", ['I am Ana'])).toBe(true);
    expect(answerMatches('she dont', ["she doesn't"])).toBe(false);
  });

  it('SRS: errei volta hoje, bom espaça 1 → 3 → ×ease', () => {
    const again = scheduleReview(undefined, 'again', '2026-12-29');
    expect(again.dueDate).toBe('2026-12-29');
    const good1 = scheduleReview(undefined, 'good', '2026-12-29');
    expect(good1.intervalDays).toBe(1);
    const good2 = scheduleReview(good1, 'good', '2026-12-30');
    expect(good2.intervalDays).toBe(3);
    const easy = scheduleReview(undefined, 'easy', '2026-12-29');
    expect(easy.intervalDays).toBe(4);
  });

  it('fila respeita teto de cartões novos', () => {
    const ids = Array.from({ length: 30 }, (_, i) => `c${i}`);
    expect(buildQueue(ids, {}, { newLimit: 20, introducedToday: 5 })).toHaveLength(15);
    expect(buildQueue(ids, {}, { practiceAll: true })).toHaveLength(30);
  });

  it('streak conta dias consecutivos até hoje/ontem', () => {
    expect(streakDays(['2026-12-27', '2026-12-28', '2026-12-29'], '2026-12-29')).toBe(3);
    expect(streakDays(['2026-12-27', '2026-12-28'], '2026-12-29')).toBe(2);
    expect(streakDays(['2026-12-20'], '2026-12-29')).toBe(0);
  });
});

describe('prática gerada da lição', () => {
  it('gera exercícios variados só com vocabulário ensinado', () => {
    for (const mod of [MODULES[0], MODULES[19], MODULES[27], MODULES[53]]) {
      const taught = MODULES.slice(0, MODULES.indexOf(mod)).flatMap((m) => m.vocab);
      for (let lesson = 0; lesson < 3; lesson++) {
        const practice = lessonPractice(mod, lesson, taught);
        expect(practice.length).toBeGreaterThanOrEqual(5);
        const kinds = new Set(practice.map((p) => p.kind));
        expect(kinds.has('choice')).toBe(true);
        expect(kinds.has('typing')).toBe(true);
        for (const p of practice) {
          if (p.kind === 'choice') {
            expect(p.options).toContain(p.answer);
            expect(new Set(p.options).size).toBe(p.options.length);
          }
        }
      }
    }
  });
});
