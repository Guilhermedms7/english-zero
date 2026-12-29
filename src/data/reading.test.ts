import { describe, expect, it } from 'vitest';
import { loadReading, sentencesOf } from './reading';
import { PROJECTS } from './projects';
import type { Section } from '../types';

const RANGES: Record<Section, [number, number]> = {
  A1: [55, 110], A2: [110, 190], B1: [200, 340], B2: [330, 530],
};

describe('leitura e escuta graduadas', () => {
  it('32 textos (8 por seção) na faixa de palavras, com perguntas e áudio por frase', async () => {
    for (const section of ['A1', 'A2', 'B1', 'B2'] as Section[]) {
      const texts = await loadReading(section);
      expect(texts, section).toHaveLength(8);
      for (const t of texts) {
        expect(t.section).toBe(section);
        const words = t.paragraphs.reduce((n, p) => n + p.en.split(/\s+/).length, 0);
        const [min, max] = RANGES[section];
        expect(words, `${t.id} palavras`).toBeGreaterThanOrEqual(min);
        expect(words, `${t.id} palavras`).toBeLessThanOrEqual(max);
        expect(t.paragraphs.length, t.id).toBeGreaterThanOrEqual(2);
        for (const p of t.paragraphs) {
          expect(p.pt.length, t.id).toBeGreaterThan(10);
          // Cada frase vira um MP3: precisa caber no limite do script (180).
          for (const s of sentencesOf(p.en)) expect(s.length, `${t.id}: ${s}`).toBeLessThanOrEqual(180);
        }
        expect(t.glossary.length, t.id).toBeGreaterThanOrEqual(3);
        expect(t.questions.length, t.id).toBeGreaterThanOrEqual(4);
        expect(t.questions.length, t.id).toBeLessThanOrEqual(6);
        const kinds = new Set(t.questions.map((q) => q.kind));
        expect(kinds.size, `${t.id} kinds`).toBeGreaterThanOrEqual(3);
        for (const q of t.questions) {
          expect(q.options).toHaveLength(3);
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.answer).toBeLessThan(3);
          expect(q.explanation.length).toBeGreaterThan(10);
        }
      }
    }
  });
});

describe('projetos de seção', () => {
  it('um projeto por seção, com roteiro, rubrica e modelo', () => {
    for (const section of ['A1', 'A2', 'B1', 'B2'] as Section[]) {
      const p = PROJECTS[section];
      expect(p.steps.length).toBeGreaterThanOrEqual(4);
      expect(p.rubric.length).toBeGreaterThanOrEqual(4);
      expect(p.minWords).toBeGreaterThanOrEqual(60);
      expect(p.modelEn.split(/\s+/).length).toBeGreaterThanOrEqual(p.minWords);
      expect(p.modelPt.length).toBeGreaterThan(50);
    }
  });
});
