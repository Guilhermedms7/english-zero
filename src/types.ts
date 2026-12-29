export type Section = 'A1' | 'A2' | 'B1' | 'B2';
export interface Example { en: string; pt: string; note?: string }
export interface Check {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  audio?: string;
}
export interface Lesson {
  title: string;
  focus: string;
  theory: string[];
  tip: { title: string; text: string };
  examples: Example[];
  checks: Check[];
}
export interface VocabItem {
  en: string;
  pt: string;
  ipa: string;
  pos: string;
  lesson: number;
  exampleEn: string;
  examplePt: string;
  note?: string;
  moduleId?: string;
  section?: Section;
}
export interface DialogueLine { speaker: string; en: string; pt: string }
export interface CourseModule {
  id: string;
  section: Section;
  number: number;
  title: string;
  subtitle: string;
  goal: string;
  canDo: string[];
  icon: string;
  lessons: Lesson[];
  vocab: VocabItem[];
  dialogue: {
    title: string; setting: string; lines: DialogueLine[];
    choice?: DialogueChoice;
  };
}
export interface DialogueChoice {
  /** índice da fala após a qual o aluno escolhe a resposta da Ana */
  afterLine: number;
  prompt: string;
  options: { en: string; pt: string; replySpeaker: string; replyEn: string; replyPt: string }[];
}
export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';
export interface SrsCard {
  intervalDays: number;
  ease: number;
  repetitions: number;
  lapses: number;
  dueDate: string;
  lastReviewedDate: string | null;
}
export interface Settings {
  theme: 'light' | 'dark';
  voice: 'en-US' | 'en-GB';
  rate: number;
  showTranslation: boolean;
  unlockAll: boolean;
  dailyGoalXp: number;
  newCardsPerDay: number;
}
export interface Placement {
  section: Section;
  moduleId: string;
  score: number;
  total: number;
  date: string;
}
export interface Progress {
  xp: number;
  completedLessons: string[];
  completedDialogues: string[];
  srs: Record<string, SrsCard>;
  studyDays: string[];
  xpByDay: Record<string, number>;
  newCardsDay: string;
  newCardsCount: number;
  examBest: Record<string, number>;
  placement: Placement | null;
  sectionUnlocks: Section[];
  moduleUnlocks: string[];
  readingDone: string[];
  projectsDone: string[];
  speaking: { attempts: number; best: number };
  settings: Settings;
}

/** Metadados leves de um módulo (src/data/moduleIndex.json), sem o conteúdo
 * completo — é o que a tela inicial, a página de seção e o progresso usam. */
export interface ModuleMeta {
  id: string;
  section: Section;
  number: number;
  title: string;
  subtitle: string;
  goal: string;
  icon: string;
  lessonTitles: string[];
  lessonFocus: string[];
  dialogueTitle: string;
  vocabCount: number;
  /** [palavra, lição em que é ensinada] */
  vocabRefs: [string, number][];
}

export interface ReadingQuestion {
  kind: 'ideia principal' | 'detalhe' | 'inferência' | 'vocabulário';
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}
export interface ReadingText {
  id: string;
  section: Section;
  title: string;
  genre: string;
  minutes: number;
  paragraphs: { en: string; pt: string }[];
  glossary: { en: string; pt: string }[];
  questions: ReadingQuestion[];
}
