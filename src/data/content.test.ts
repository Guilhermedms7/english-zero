import { describe, expect, it } from 'vitest';
import { MODULES, ALL_VOCAB } from './curriculum';
import { ALPHABET, SOUND_GROUPS } from './alphabet';

describe('currículo english-zero', () => {
  it('tem 80 módulos: 20 por seção A1/A2/B1/B2, numerados em ordem', () => {
    expect(MODULES).toHaveLength(80);
    for (const section of ['A1', 'A2', 'B1', 'B2'] as const) {
      expect(MODULES.filter((m) => m.section === section)).toHaveLength(20);
    }
    MODULES.forEach((m, i) => {
      expect(m.number).toBe(i + 1);
      expect(m.id).toBe(`m${String(i + 1).padStart(2, '0')}`);
      expect(m.section).toBe(['A1', 'A2', 'B1', 'B2'][Math.floor(i / 20)]);
    });
  });

  it('cada módulo tem 3 lições completas e diálogo coerente', () => {
    for (const m of MODULES) {
      expect(m.lessons, m.id).toHaveLength(3);
      expect(m.goal.length, m.id).toBeGreaterThan(10);
      expect(m.canDo.length, m.id).toBeGreaterThanOrEqual(2);
      for (const lesson of m.lessons) {
        expect(lesson.theory.length, `${m.id} ${lesson.title}`).toBeGreaterThanOrEqual(2);
        expect(lesson.examples.length, `${m.id} ${lesson.title}`).toBeGreaterThanOrEqual(4);
        expect(lesson.checks, `${m.id} ${lesson.title}`).toHaveLength(4);
        for (const check of lesson.checks) {
          expect(check.options, `${m.id}: ${check.prompt}`).toHaveLength(3);
          expect(new Set(check.options).size, `${m.id}: ${check.prompt}`).toBe(3);
          expect(check.answer).toBeGreaterThanOrEqual(0);
          expect(check.answer).toBeLessThan(3);
          expect(check.explanation.length).toBeGreaterThan(15);
        }
      }
      expect(m.dialogue.lines.length, m.id).toBeGreaterThanOrEqual(8);
      expect(m.dialogue.lines.length, m.id).toBeLessThanOrEqual(12);
      for (const line of m.dialogue.lines) {
        expect(line.en.length).toBeGreaterThan(1);
        expect(line.pt.length).toBeGreaterThan(1);
      }
    }
  });

  it('resposta certa não fica sempre na mesma posição', () => {
    const positions = MODULES.flatMap((m) => m.lessons.flatMap((l) => l.checks.map((c) => c.answer)));
    for (const pos of [0, 1, 2]) {
      const share = positions.filter((p) => p === pos).length / positions.length;
      expect(share).toBeGreaterThan(0.2);
      expect(share).toBeLessThan(0.5);
    }
  });

  it('vocabulário: 28–34 por módulo, com IPA, exemplo e distribuição nas lições', () => {
    for (const m of MODULES) {
      expect(m.vocab.length, m.id).toBeGreaterThanOrEqual(28);
      expect(m.vocab.length, m.id).toBeLessThanOrEqual(34);
      for (const lessonNum of [1, 2, 3]) {
        expect(m.vocab.filter((v) => v.lesson === lessonNum).length, `${m.id} lição ${lessonNum}`)
          .toBeGreaterThanOrEqual(6);
      }
      for (const v of m.vocab) {
        expect(v.ipa, `${m.id} ${v.en}`).toMatch(/^\/.+\/$/);
        expect(v.pt.length, `${m.id} ${v.en}`).toBeGreaterThan(0);
        expect(v.exampleEn.length, `${m.id} ${v.en}`).toBeGreaterThan(3);
        expect(v.examplePt.length, `${m.id} ${v.en}`).toBeGreaterThan(3);
      }
    }
  });

  it('nenhuma palavra é ensinada duas vezes como item novo', () => {
    const seen = new Map<string, string>();
    const dups: string[] = [];
    for (const v of ALL_VOCAB) {
      const key = v.en.toLowerCase();
      if (seen.has(key)) dups.push(`${key} (${seen.get(key)} e ${v.moduleId})`);
      seen.set(key, v.moduleId ?? '');
    }
    expect(dups).toEqual([]);
  });

  it('alfabeto completo A–Z e grupos de sons com pares', () => {
    expect(ALPHABET.map((l) => l.letter).join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    for (const g of SOUND_GROUPS) {
      expect(g.pairs.length, g.id).toBeGreaterThanOrEqual(2);
      expect(g.words.length, g.id).toBeGreaterThanOrEqual(4);
    }
  });
});
