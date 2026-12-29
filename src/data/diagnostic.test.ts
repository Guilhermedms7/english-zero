import { describe, expect, it } from 'vitest';
import { DIAGNOSTIC_ITEMS, placementItems, scorePlacement } from './diagnostic';
import {
  MODULE_EXAM_ITEMS, MODULE_EXAM_PASS_PCT, SECTION_EXAM_ITEMS,
  SECTION_EXAM_PASS_PCT, buildExam,
  moduleExamSourceIds, sectionExamSourceIds,
} from '../lib/exam';
import { loadModules } from './content';
import { skillMetrics } from '../lib/skills';
import { emptyProgress, normalizeProgress } from '../lib/progress';

describe('diagnóstico e provas de desbloqueio', () => {
  it('banco tem 10 itens por seção, com escuta e revisão', () => {
    for (const s of ['A1', 'A2', 'B1', 'B2'] as const) {
      const items = DIAGNOSTIC_ITEMS.filter((i) => i.section === s);
      expect(items).toHaveLength(10);
      expect(items.some((i) => i.skill === 'escuta' && i.audio)).toBe(true);
      for (const i of items) {
        expect(i.options).toHaveLength(3);
        expect(i.review.length).toBeGreaterThan(5);
      }
    }
    expect(placementItems()).toHaveLength(20);
  });

  it('diagnóstico sugere a primeira seção sem domínio', () => {
    const allRight = Object.fromEntries(placementItems().map((i) => [i.id, i.answer]));
    expect(scorePlacement(allRight).section).toBe('B2');
    expect(scorePlacement(allRight).moduleId).toBe('m71');
    expect(scorePlacement({}).section).toBe('A1');
    const a1Only = Object.fromEntries(
      placementItems().filter((i) => i.section === 'A1').map((i) => [i.id, i.answer]),
    );
    const r = scorePlacement(a1Only);
    expect(r.section).toBe('A2');
    expect(r.moduleId).toBe('m21');
    expect(r.perSection.A1.correct).toBe(5);
  });

  it('provas de desbloqueio: rigor, tamanho e mistura de habilidades', async () => {
    // Calibração (como no Duolingo): até 5 erros nas duas provas, com
    // questões a mais para manter o rigor — módulo 20/75%, seção 30/83%.
    expect(MODULE_EXAM_ITEMS).toBe(20);
    expect(MODULE_EXAM_PASS_PCT).toBe(75);
    expect(SECTION_EXAM_ITEMS).toBe(30);
    expect(SECTION_EXAM_PASS_PCT).toBe(83);
    expect(MODULE_EXAM_ITEMS - Math.ceil(MODULE_EXAM_PASS_PCT / 100 * MODULE_EXAM_ITEMS)).toBe(5);
    expect(SECTION_EXAM_ITEMS - Math.ceil(SECTION_EXAM_PASS_PCT / 100 * SECTION_EXAM_ITEMS)).toBe(5);
    // Fonte da prova de seção = seção anterior inteira; a de módulo, os
    // módulos anteriores necessários (nunca conteúdo futuro).
    expect(sectionExamSourceIds('A2')).toHaveLength(28);
    expect(sectionExamSourceIds('A1')).toHaveLength(0);
    expect(moduleExamSourceIds('m30')).not.toContain('m30');
    expect(moduleExamSourceIds('m01')).toHaveLength(0);

    const sectionMods = await loadModules(sectionExamSourceIds('B1'));
    const sectionExam = buildExam(sectionMods, 'A2', SECTION_EXAM_ITEMS);
    expect(sectionExam).toHaveLength(30);
    expect(new Set(sectionExam.map((i) => i.id)).size).toBe(30);
    const skills = new Set(sectionExam.map((i) => i.skill));
    expect(skills.has('escuta')).toBe(true);
    expect(skills.has('produção')).toBe(true);
    expect(sectionExam.filter((i) => i.skill === 'produção').every((i) => i.accepted?.length)).toBe(true);
    expect(sectionExam.filter((i) => i.skill === 'escuta').every((i) => i.audio)).toBe(true);

    const moduleMods = await loadModules(moduleExamSourceIds('m30'));
    const moduleExam = buildExam(moduleMods, 'A2', MODULE_EXAM_ITEMS);
    expect(moduleExam).toHaveLength(20);
    expect(new Set(moduleExam.map((i) => i.id)).size).toBe(20);
    // Mistura garantida: ~25% escuta e ~25% produção digitada.
    expect(moduleExam.filter((i) => i.skill === 'escuta')).toHaveLength(5);
    expect(moduleExam.filter((i) => i.skill === 'produção')).toHaveLength(5);
    expect(new Set(moduleExam.map((i) => i.skill)).size).toBeGreaterThanOrEqual(3);
  });

  it('progresso antigo ganha campos novos sem quebrar (backup/localStorage)', () => {
    const p = normalizeProgress({ xp: 10, placement: { section: 'X', moduleId: 'zzz' }, sectionUnlocks: ['A2', 'Z'], moduleUnlocks: ['m30', 42] })!;
    expect(p.placement).toBeNull();
    expect(p.sectionUnlocks).toEqual(['A2']);
    expect(p.moduleUnlocks).toEqual(['m30']);
    expect(p.readingDone).toEqual([]);
    expect(p.speaking).toEqual({ attempts: 0, best: 0 });
  });
});

describe('progresso por habilidade', () => {
  it('sem dados, métricas nascem vazias e honestas', () => {
    const metrics = skillMetrics(emptyProgress());
    expect(metrics).toHaveLength(6);
    expect(metrics.every((m) => m.done === 0)).toBe(true);
    expect(metrics.find((m) => m.id === 'leitura')!.total).toBe(32);
  });

  it('reflete leitura, diálogos, fala e lições concluídas', () => {
    const p = emptyProgress();
    p.readingDone = ['a1-1', 'a1-2'];
    p.completedDialogues = ['m01'];
    p.completedLessons = ['m01-l1'];
    p.speaking = { attempts: 3, best: 88 };
    const byId = Object.fromEntries(skillMetrics(p).map((m) => [m.id, m]));
    expect(byId.leitura.done).toBe(2);
    expect(byId.escuta.done).toBe(1);
    expect(byId.fala.done).toBe(3);
    expect(byId.fala.measures).toContain('88/100');
    expect(byId.gramatica.done).toBe(1);
  });
});
