import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Progress, ReviewGrade, Settings } from '../types';
import { scheduleReview, todayISO } from '../lib/core';
import { MODULE_META, lessonKey } from '../data/curriculum';
import { DEFAULT_SETTINGS, emptyProgress, normalizeProgress } from '../lib/progress';

export { DEFAULT_SETTINGS };

const KEY = 'english-zero-progress-v1';

const EMPTY: Progress = emptyProgress();

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    return normalizeProgress(JSON.parse(raw)) ?? EMPTY;
  } catch { return EMPTY; }
}

interface Ctx {
  progress: Progress;
  addXp: (n: number) => void;
  completeLesson: (moduleId: string, lessonIdx: number) => void;
  completeDialogue: (moduleId: string) => void;
  gradeCard: (id: string, grade: ReviewGrade, wasNew: boolean) => void;
  setSettings: (patch: Partial<Settings>) => void;
  saveExam: (kind: string, pct: number) => void;
  resetAll: () => void;
  importProgress: (p: Progress) => void;
  isLessonDone: (moduleId: string, lessonIdx: number) => boolean;
  isModuleDone: (moduleId: string) => boolean;
  isModuleUnlocked: (index: number) => boolean;
}

const ProgressCtx = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(load);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(progress)); }, [progress]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.settings.theme === 'dark');
  }, [progress.settings.theme]);

  const touch = useCallback((p: Progress, xpGain = 0): Progress => {
    const today = todayISO();
    return {
      ...p,
      xp: p.xp + xpGain,
      studyDays: p.studyDays.includes(today) ? p.studyDays : [...p.studyDays, today],
      xpByDay: xpGain ? { ...p.xpByDay, [today]: (p.xpByDay[today] ?? 0) + xpGain } : p.xpByDay,
    };
  }, []);

  const value = useMemo<Ctx>(() => ({
    progress,
    addXp: (n) => setProgress((p) => touch(p, n)),
    completeLesson: (moduleId, lessonIdx) => setProgress((p) => {
      const key = lessonKey(moduleId, lessonIdx);
      if (p.completedLessons.includes(key)) return touch(p);
      return touch({ ...p, completedLessons: [...p.completedLessons, key] }, 20);
    }),
    completeDialogue: (moduleId) => setProgress((p) => {
      if (p.completedDialogues.includes(moduleId)) return touch(p);
      return touch({ ...p, completedDialogues: [...p.completedDialogues, moduleId] }, 15);
    }),
    gradeCard: (id, grade, wasNew) => setProgress((p) => {
      const today = todayISO();
      const fresh = p.newCardsDay === today ? p.newCardsCount : 0;
      const xp = grade === 'again' ? 0 : grade === 'easy' ? 3 : 2;
      return touch({
        ...p,
        srs: { ...p.srs, [id]: scheduleReview(p.srs[id], grade, today) },
        newCardsDay: today,
        newCardsCount: fresh + (wasNew ? 1 : 0),
      }, xp);
    }),
    setSettings: (patch) => setProgress((p) => ({ ...p, settings: { ...p.settings, ...patch } })),
    saveExam: (kind, pct) => setProgress((p) => touch({
      ...p, examBest: { ...p.examBest, [kind]: Math.max(p.examBest[kind] ?? 0, pct) },
    })),
    resetAll: () => setProgress({ ...EMPTY, settings: progress.settings }),
    importProgress: (p) => { const n = normalizeProgress(p); if (n) setProgress(n); },
    isLessonDone: (moduleId, lessonIdx) => progress.completedLessons.includes(lessonKey(moduleId, lessonIdx)),
    isModuleDone: (moduleId) => {
      const mod = MODULE_META.find((m) => m.id === moduleId);
      return !!mod && mod.lessonTitles.every((_, i) => progress.completedLessons.includes(lessonKey(moduleId, i)))
        && progress.completedDialogues.includes(moduleId);
    },
    isModuleUnlocked: (index) => {
      if (progress.settings.unlockAll || index === 0) return true;
      const prev = MODULE_META[index - 1];
      if (!prev) return true;
      return prev.lessonTitles.every((_, i) => progress.completedLessons.includes(lessonKey(prev.id, i)));
    },
  }), [progress, touch]);

  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressCtx);
  if (!ctx) throw new Error('useProgress fora do ProgressProvider');
  return ctx;
}
