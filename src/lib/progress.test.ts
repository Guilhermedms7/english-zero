import { describe, expect, it } from 'vitest';
import { normalizeProgress } from './progress';
import { todayISO } from './core';

describe('normalizeProgress (backup/localStorage)', () => {
  it('xpByDay null não quebra: cai para objeto vazio', () => {
    const p = normalizeProgress({ xp: 120, completedLessons: ['m01:0'], xpByDay: null });
    expect(p).not.toBeNull();
    expect(p!.xp).toBe(120);
    expect(p!.xpByDay).toEqual({});
    expect(p!.xpByDay[todayISO()]).toBeUndefined();
  });

  it('campos malformados caem para padrões seguros, campo a campo', () => {
    const p = normalizeProgress({
      xp: 'muito', completedLessons: 'm01:0', completedDialogues: [42, 'm01'],
      srs: { card1: null, card2: { intervalDays: 'x', ease: 99, dueDate: 5 } },
      studyDays: null, xpByDay: { '2026-12-29': 30, ruim: 'x' },
      newCardsDay: null, newCardsCount: -3, examBest: { a1: 150 },
      settings: { theme: 'azul', rate: 99, showTranslation: 'sim', dailyGoalXp: null },
    })!;
    expect(p.xp).toBe(0);
    expect(p.completedLessons).toEqual([]);
    expect(p.completedDialogues).toEqual(['m01']);
    expect(p.srs.card1).toBeUndefined();
    expect(p.srs.card2.ease).toBeLessThanOrEqual(3);
    expect(p.srs.card2.dueDate).toBe(todayISO());
    expect(p.studyDays).toEqual([]);
    expect(p.xpByDay).toEqual({ '2026-12-29': 30 });
    expect(p.newCardsDay).toBe(todayISO());
    expect(p.newCardsCount).toBe(0);
    expect(p.examBest.a1).toBe(100);
    expect(p.settings.theme).toBe('light');
    expect(p.settings.rate).toBeLessThanOrEqual(1.2);
    expect(p.settings.showTranslation).toBe(false);
    expect(p.settings.dailyGoalXp).toBe(50);
  });

  it('backup parcial válido é aceito e completado com padrões', () => {
    const p = normalizeProgress({ xp: 10 })!;
    expect(p.xp).toBe(10);
    expect(p.completedLessons).toEqual([]);
    expect(p.settings.voice).toBe('en-US');
  });

  it('valor que nem parece progresso é rejeitado (null)', () => {
    expect(normalizeProgress(null)).toBeNull();
    expect(normalizeProgress('texto')).toBeNull();
    expect(normalizeProgress([1, 2])).toBeNull();
    expect(normalizeProgress({ outraCoisa: 1 })).toBeNull();
  });
});
