import { MODULE_META, STATS, lessonKey } from '../data/curriculum';
import type { Progress } from '../types';

/**
 * Progresso por habilidade, derivado só de dados que o app já coleta.
 * Cada métrica diz o que mede — e o que NÃO mede. Sem dado, estado vazio
 * honesto (done = 0), nunca número inventado.
 */
export interface SkillMetric {
  id: string;
  label: string;
  done: number;
  total: number;
  unit: string;
  measures: string;
  emptyHint: string;
}

export const READING_TOTAL = 32; // 8 textos por seção (Fase 2)

export function skillMetrics(progress: Progress): SkillMetric[] {
  const taughtVocab = MODULE_META.reduce((n, mod) => n + mod.vocabRefs.filter(
    ([, lesson]) => progress.completedLessons.includes(lessonKey(mod.id, lesson - 1)),
  ).length, 0);
  const reviewedCards = Object.values(progress.srs).filter((c) => c.repetitions > 0).length;
  const examsDone = Object.keys(progress.examBest).length;
  return [
    {
      id: 'leitura', label: 'Leitura',
      done: progress.readingDone.length, total: READING_TOTAL, unit: 'textos',
      measures: 'Textos graduados concluídos com as perguntas. Não mede velocidade nem leitura fora do site.',
      emptyHint: 'Nenhum texto concluído ainda — comece pela biblioteca de leitura.',
    },
    {
      id: 'escuta', label: 'Escuta',
      done: progress.completedDialogues.length, total: STATS.dialogues, unit: 'diálogos',
      measures: 'Diálogos ouvidos e concluídos com compreensão. Não mede escuta de áudios longos/autênticos.',
      emptyHint: 'Nenhum diálogo concluído ainda.',
    },
    {
      id: 'escrita', label: 'Escrita guiada',
      done: examsDone, total: 4, unit: 'simulados com escrita',
      measures: 'Simulados feitos (a escrita é comparada ao modelo, sem correção automática). Não é nota de redação.',
      emptyHint: 'Nenhum simulado feito ainda.',
    },
    {
      id: 'fala', label: 'Fala (shadowing)',
      done: progress.speaking.attempts, total: 0, unit: 'tentativas',
      measures: progress.speaking.attempts
        ? `Tentativas com reconhecimento de fala; melhor score de similaridade: ${progress.speaking.best}/100. Não é nota oficial de pronúncia.`
        : 'Tentativas de fala com score de similaridade do navegador. Não é nota oficial de pronúncia.',
      emptyHint: 'Nenhuma tentativa registrada — use “Falar e conferir” nas lições e diálogos.',
    },
    {
      id: 'vocabulario', label: 'Vocabulário',
      done: reviewedCards, total: Math.max(taughtVocab, reviewedCards), unit: 'cartões revisados',
      measures: 'Cartões SRS já revisados sobre as palavras das lições concluídas. Não mede vocabulário ativo em conversa.',
      emptyHint: 'Nenhum cartão revisado ainda.',
    },
    {
      id: 'gramatica', label: 'Gramática',
      done: progress.completedLessons.length, total: STATS.lessons, unit: 'lições',
      measures: 'Lições concluídas com checagens. Não mede uso espontâneo em fala/escrita livre.',
      emptyHint: 'Nenhuma lição concluída ainda.',
    },
  ];
}
