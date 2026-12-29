import { beforeAll, describe, expect, it } from 'vitest';
import { MODULE_META, STATS } from './curriculum';
import { loadAllModules, vocabOf, type VocabEntry } from './content';
import type { CourseModule } from '../types';

let MODULES: CourseModule[] = [];
let ALL_VOCAB: VocabEntry[] = [];
beforeAll(async () => {
  MODULES = await loadAllModules();
  ALL_VOCAB = vocabOf(MODULES);
});
import { ALPHABET, SOUND_GROUPS } from './alphabet';

describe('currículo english-zero', () => {
  it('tem 97 módulos: 80 do curso + 17 de expansão lexical ao fim de cada seção', () => {
    expect(MODULES).toHaveLength(97);
    // Expansão: +8 no A1 (81–88), +6 no A2 (89–94), +3 no B1 (95–97), B2 sem expansão.
    const expected = { A1: 28, A2: 26, B1: 23, B2: 20 } as const;
    for (const section of ['A1', 'A2', 'B1', 'B2'] as const) {
      expect(MODULES.filter((m) => m.section === section)).toHaveLength(expected[section]);
    }
    // Ordem da trilha: seções em sequência; dentro da seção, curso antes da expansão.
    const order = { A1: 0, A2: 1, B1: 2, B2: 3 } as const;
    MODULES.forEach((m, i) => {
      expect(m.id).toBe(`m${String(m.number).padStart(2, '0')}`);
      if (i > 0) {
        const prev = MODULES[i - 1];
        expect(order[m.section]).toBeGreaterThanOrEqual(order[prev.section]);
        if (m.section === prev.section) expect(m.number).toBeGreaterThan(prev.number);
      }
    });
    expect(new Set(MODULES.map((m) => m.number)).size).toBe(97);
  });

  it('vocabulário cumulativo empata com o Oxford 3000 em todos os níveis', () => {
    const bySection = (s: string) => ALL_VOCAB.filter((v) => v.section === s).length;
    const a1 = bySection('A1');
    const a2 = a1 + bySection('A2');
    const b1 = a2 + bySection('B1');
    const b2 = b1 + bySection('B2');
    expect(a1).toBeGreaterThanOrEqual(900);
    expect(a2).toBeGreaterThanOrEqual(1700);
    expect(b1).toBeGreaterThanOrEqual(2400);
    expect(b2).toBeGreaterThanOrEqual(3000);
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

describe('índice leve (moduleIndex.json)', () => {
  it('bate com o conteúdo completo — rode `npm run index` se falhar', () => {
    expect(MODULE_META).toHaveLength(MODULES.length);
    MODULE_META.forEach((meta, i) => {
      const mod = MODULES[i];
      expect(meta.id).toBe(mod.id);
      expect(meta.section).toBe(mod.section);
      expect(meta.number).toBe(mod.number);
      expect(meta.title).toBe(mod.title);
      expect(meta.lessonTitles).toEqual(mod.lessons.map((l) => l.title));
      expect(meta.dialogueTitle).toBe(mod.dialogue.title);
      expect(meta.vocabCount).toBe(mod.vocab.length);
      expect(meta.vocabRefs).toEqual(mod.vocab.map((v) => [v.en, v.lesson]));
    });
    expect(STATS.modules).toBe(97);
    expect(STATS.lessons).toBe(291);
    expect(STATS.vocab).toBe(ALL_VOCAB.length);
  });
});

describe('escolhas em diálogos (variedade)', () => {
  it('pelo menos um diálogo por seção tem escolha com ramificação que converge', () => {
    for (const section of ['A1', 'A2', 'B1', 'B2'] as const) {
      const withChoice = MODULES.filter((m) => m.section === section && m.dialogue.choice);
      expect(withChoice.length, section).toBeGreaterThanOrEqual(1);
      for (const m of withChoice) {
        const c = m.dialogue.choice!;
        expect(c.afterLine).toBeGreaterThanOrEqual(0);
        expect(c.afterLine).toBeLessThan(m.dialogue.lines.length);
        expect(c.options.length).toBeGreaterThanOrEqual(2);
        for (const o of c.options) {
          expect(o.en.length).toBeGreaterThan(5);
          expect(o.pt.length).toBeGreaterThan(5);
          expect(o.replyEn.length).toBeGreaterThan(5);
          expect(o.replyPt.length).toBeGreaterThan(5);
        }
      }
    }
  });
});
