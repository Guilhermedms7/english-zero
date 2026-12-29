import { MODULE_META, lessonKey, moduleLabel } from '../data/curriculum';
import type { Progress, Section } from '../types';

/**
 * Navegação da trilha em dois níveis (feedback do Guilherme, fluxo inspirado
 * no Duolingo, sem copiar visual): a página inicial mostra as SEÇÕES e cada
 * seção tem página própria (/trilha/a1 … /trilha/b2) só com os módulos dela.
 * As abas A1/A2/B1/B2 viraram troca de página dentro da seção.
 */
export const SECTIONS: { id: Section; num: number; title: string; desc: string; canDo: string }[] = [
  {
    id: 'A1', num: 1, title: 'Primeiros passos',
    desc: 'Cumprimentar, falar de você, da rotina, da comida, da cidade — e do passado e dos planos.',
    canDo: 'Você se apresenta, faz perguntas simples e se vira nas situações do dia a dia.',
  },
  {
    id: 'A2', num: 2, title: 'Ganhando autonomia',
    desc: 'Experiências, histórias, futuro, obrigações, viagem, saúde, trabalho e condições.',
    canDo: 'Você conta o que fez, planeja o futuro e resolve viagem, saúde e trabalho simples.',
  },
  {
    id: 'B1', num: 3, title: 'Fluência em construção',
    desc: 'Contar histórias completas, opinar, especular, trabalhar em equipe e resolver problemas reais.',
    canDo: 'Você opina, especula, conta histórias completas e trabalha em equipe em inglês.',
  },
  {
    id: 'B2', num: 4, title: 'Independência total',
    desc: 'Argumentar, negociar, escrever com registro certo e entender o inglês do mundo real.',
    canDo: 'Você argumenta, negocia e entende o inglês real de notícias, trabalho e cultura.',
  },
];

export const sectionPath = (section: Section) => `/trilha/${section.toLowerCase()}`;

export const parseSection = (raw: string | undefined): Section | null => {
  const id = raw?.toUpperCase();
  return id === 'A1' || id === 'A2' || id === 'B1' || id === 'B2' ? id : null;
};

export interface NextStep { to: string; label: string; section: Section; moduleId: string }

/** Primeira lição/diálogo não concluído, na ordem da trilha (opcionalmente só numa seção). */
export function nextStep(progress: Progress, onlySection?: Section): NextStep | null {
  // Com diagnóstico aplicado, o "continuar" começa do ponto sugerido —
  // módulos anteriores ficam acessíveis para revisar, mas não são cobrados.
  const startIdx = !onlySection && progress.placement
    ? Math.max(0, MODULE_META.findIndex((m) => m.id === progress.placement!.moduleId))
    : 0;
  const ordered = [...MODULE_META.slice(startIdx), ...MODULE_META.slice(0, startIdx)];
  for (const mod of ordered) {
    if (onlySection && mod.section !== onlySection) continue;
    for (let i = 0; i < mod.lessonTitles.length; i++) {
      if (!progress.completedLessons.includes(lessonKey(mod.id, i))) {
        return {
          to: `/licao/${mod.id}/${i + 1}`,
          label: `${moduleLabel(mod)} (${mod.section}) · Lição ${i + 1} — ${mod.lessonTitles[i]}`,
          section: mod.section, moduleId: mod.id,
        };
      }
    }
    if (!progress.completedDialogues.includes(mod.id)) {
      return {
        to: `/dialogo/${mod.id}`,
        label: `${moduleLabel(mod)} (${mod.section}) · Diálogo — ${mod.dialogueTitle}`,
        section: mod.section, moduleId: mod.id,
      };
    }
  }
  return null;
}

export function sectionProgress(progress: Progress, section: Section) {
  const mods = MODULE_META.filter((m) => m.section === section);
  const total = mods.length * 4; // 3 lições + 1 diálogo por módulo
  const done = mods.reduce((n, m) =>
    n + m.lessonTitles.filter((_, i) => progress.completedLessons.includes(lessonKey(m.id, i))).length
    + (progress.completedDialogues.includes(m.id) ? 1 : 0), 0);
  const modulesDone = mods.filter((m) =>
    m.lessonTitles.every((_, i) => progress.completedLessons.includes(lessonKey(m.id, i)))
    && progress.completedDialogues.includes(m.id)).length;
  return {
    done, total, modulesDone, modulesTotal: mods.length,
    pct: total ? Math.round((done / total) * 100) : 0,
    complete: done === total,
    started: done > 0,
  };
}
