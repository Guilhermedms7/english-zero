import { DIAGNOSTIC_ITEMS, SECTION_ORDER, type DiagnosticItem } from '../data/diagnostic';
import { MODULE_META } from '../data/curriculum';
import { shuffle } from './core';
import type { CourseModule, Section } from '../types';

/**
 * Provas de desbloqueio com rigor de verdade (pedido do Guilherme, estilo
 * Duolingo): nada de prova decorativa.
 *
 * Critérios adotados:
 * - Teste de MÓDULO: 20 itens sorteados de um banco grande (checks dos
 *   módulos anteriores + banco diagnóstico do nível + produção digitada de
 *   vocabulário), nota mínima de 75% (máx. 5 erros, como no Duolingo) —
 *   margem para não frustrar quem sabe o conteúdo, sem virar formalidade.
 * - Teste de SEÇÃO: 20 itens sorteados cobrindo a seção anterior inteira,
 *   nota mínima de 75% (máx. 5 erros) — mesmo critério do módulo.
 * - Habilidades: gramática, vocabulário, escuta (itens com áudio) e
 *   produção digitada (escrever a palavra/expressão em inglês).
 * - Sem feedback durante a prova: correção e temas para revisar só no fim.
 * - Reprovar não pune: mostra o que revisar e refazer sorteia itens novos.
 */
export const MODULE_EXAM_ITEMS = 20;
export const SECTION_EXAM_ITEMS = 20;
export const MODULE_EXAM_PASS_PCT = 75;
export const SECTION_EXAM_PASS_PCT = 75;

export interface ExamItem {
  id: string;
  skill: 'gramática' | 'vocabulário' | 'escuta' | 'produção';
  prompt: string;
  options?: string[];
  answer?: number;
  /** produção digitada: respostas aceitas */
  accepted?: string[];
  explanation: string;
  audio?: string;
  review: string;
}

const fromDiagnostic = (i: DiagnosticItem): ExamItem => ({
  id: i.id, skill: i.skill, prompt: i.prompt, options: i.options,
  answer: i.answer, explanation: i.explanation, audio: i.audio, review: i.review,
});

/** Itens a partir dos checks reais dos módulos (gramática/vocabulário/escuta). */
function checkItems(modules: CourseModule[]): ExamItem[] {
  return modules.flatMap((mod) => mod.lessons.flatMap((lesson, li) =>
    lesson.checks.map((check, ci) => ({
      id: `${mod.id}-l${li + 1}-c${ci + 1}`,
      skill: (check.audio ? 'escuta' : 'gramática') as ExamItem['skill'],
      prompt: check.prompt,
      options: check.options,
      answer: check.answer,
      explanation: check.explanation,
      audio: check.audio,
      review: `Módulo ${mod.number} · ${lesson.title} (${lesson.focus})`,
    })),
  ));
}

/** Produção digitada: escrever em inglês a palavra/expressão ensinada. */
function typingItems(modules: CourseModule[]): ExamItem[] {
  return modules.flatMap((mod) => mod.vocab.map((v) => ({
    id: `type-${mod.id}-${v.en.toLowerCase()}`,
    skill: 'produção' as const,
    prompt: `Escreva em inglês: “${v.pt}”`,
    accepted: [v.en],
    explanation: `“${v.pt}” em inglês é “${v.en}” (${v.ipa}). Exemplo: ${v.exampleEn}`,
    review: `Módulo ${mod.number} · vocabulário (${v.en})`,
  })));
}

/**
 * Monta a prova sorteando de um banco maior que a prova, com mistura de
 * habilidades garantida: ~25% escuta, ~25% produção digitada, resto
 * gramática/vocabulário. Cada tentativa sorteia de novo.
 */
export function buildExam(
  modules: CourseModule[],
  diagnosticSection: Section,
  total: number,
  rng: () => number = Math.random,
): ExamItem[] {
  const checks = checkItems(modules);
  const listening = checks.filter((i) => i.skill === 'escuta');
  const grammar = [
    ...checks.filter((i) => i.skill !== 'escuta'),
    ...DIAGNOSTIC_ITEMS.filter((i) => i.section === diagnosticSection && i.skill !== 'escuta').map(fromDiagnostic),
  ];
  const diagListening = DIAGNOSTIC_ITEMS
    .filter((i) => i.section === diagnosticSection && i.skill === 'escuta')
    .map(fromDiagnostic);
  const typing = typingItems(modules);

  const nListening = Math.round(total * 0.25);
  const nTyping = Math.round(total * 0.25);
  const picked = [
    ...shuffle([...listening, ...diagListening], rng).slice(0, nListening),
    ...shuffle(typing, rng).slice(0, nTyping),
    ...shuffle(grammar, rng).slice(0, total - nListening - nTyping),
  ];
  // Se algum balde faltar, completa com o que houver (sem repetir).
  if (picked.length < total) {
    const used = new Set(picked.map((i) => i.id));
    const rest = shuffle([...checks, ...typing], rng).filter((i) => !used.has(i.id));
    picked.push(...rest.slice(0, total - picked.length));
  }
  return shuffle(picked, rng);
}

/** Módulos que alimentam a prova de um módulo: os anteriores necessários
 * (até 8 módulos para trás, sem cruzar para conteúdo futuro). */
export function moduleExamSourceIds(moduleId: string): string[] {
  const idx = MODULE_META.findIndex((m) => m.id === moduleId);
  if (idx <= 0) return [];
  return MODULE_META.slice(Math.max(0, idx - 8), idx).map((m) => m.id);
}

/** Módulos que alimentam a prova de uma seção: a seção anterior inteira. */
export function sectionExamSourceIds(target: Section): string[] {
  const idx = SECTION_ORDER.indexOf(target);
  if (idx <= 0) return [];
  const prev = SECTION_ORDER[idx - 1];
  return MODULE_META.filter((m) => m.section === prev).map((m) => m.id);
}

export function examDiagnosticSection(target: Section, moduleId?: string): Section {
  if (moduleId) {
    const idx = MODULE_META.findIndex((m) => m.id === moduleId);
    return MODULE_META[Math.max(0, idx - 1)]?.section ?? 'A1';
  }
  const idx = SECTION_ORDER.indexOf(target);
  return SECTION_ORDER[Math.max(0, idx - 1)];
}
