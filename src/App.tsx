import { lazy, Suspense, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AudioLines, BookOpenText, Ellipsis, Home, Layers, Settings, Trophy, Type } from 'lucide-react';
import TrailPage from './pages/TrailPage';
import SectionPage from './pages/SectionPage';

// Páginas fora da abertura carregam sob demanda (com o conteúdo da seção).
const LessonPage = lazy(() => import('./pages/LessonPage'));
const DialoguePage = lazy(() => import('./pages/DialoguePage'));
const AlphabetPage = lazy(() => import('./pages/AlphabetPage'));
const SoundsPage = lazy(() => import('./pages/SoundsPage'));
const FlashcardsPage = lazy(() => import('./pages/FlashcardsPage'));
const VocabPage = lazy(() => import('./pages/LibraryPages').then((m) => ({ default: m.VocabPage })));
const GrammarPage = lazy(() => import('./pages/LibraryPages').then((m) => ({ default: m.GrammarPage })));
const ExamPage = lazy(() => import('./pages/ExamPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const DiagnosticPage = lazy(() => import('./pages/DiagnosticPage'));
const ReadingPage = lazy(() => import('./pages/ReadingPage'));
const ProjectPage = lazy(() => import('./pages/ProjectPage'));
import { useProgress } from './context/ProgressContext';
import { Flame, Target, Zap } from 'lucide-react';
import { streakDays, todayISO } from './lib/core';

const NAV = [
  { to: '/', label: 'Trilha', icon: Home },
  { to: '/alfabeto', label: 'Alfabeto', icon: Type },
  { to: '/flashcards', label: 'Flashcards', icon: Layers },
  { to: '/vocabulario', label: 'Vocabulário', icon: BookOpenText },
  { to: '/gramatica', label: 'Gramática', icon: BookOpenText },
  { to: '/sons', label: 'Sons', icon: AudioLines },
  { to: '/simulado', label: 'Simulados', icon: Trophy },
  { to: '/configuracoes', label: 'Config.', icon: Settings },
];

const MOBILE_MAIN = NAV.slice(0, 4);
const MOBILE_MORE = NAV.slice(4);

export default function App() {
  const { progress } = useProgress();
  const streak = streakDays(progress.studyDays);
  const todayXp = progress.xpByDay[todayISO()] ?? 0;
  const [moreOpen, setMoreOpen] = useState(false);
  const { pathname } = useLocation();
  const onTrail = pathname === '/' || pathname.startsWith('/trilha/');
  const focused = pathname.startsWith('/licao/') || pathname.startsWith('/dialogo/');
  return (
    <div className="min-h-screen">
      {!focused && (<header className="sticky top-0 z-40 border-b-2 border-ink-200 bg-white/95 backdrop-blur dark:border-ink-800 dark:bg-ink-950/95 md:pl-[84px]">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <NavLink to="/" className="shrink-0 whitespace-nowrap font-display text-2xl font-black tracking-tight">
            english<span className="text-coral-500">-zero</span>
          </NavLink>
          <div className="ml-auto flex items-center gap-1.5" aria-label="Seu progresso">
            <span className="chip px-2.5 py-2 text-base text-tang-500" title="Dias seguidos de estudo">
              <Flame size={20} fill="currentColor" /> {streak}
            </span>
            <span className="chip px-2.5 py-2 text-base text-honey-500" title="XP total">
              <Zap size={20} fill="currentColor" /> {progress.xp}
            </span>
            <span className="chip hidden px-2.5 py-2 text-base text-grape-600 sm:inline-flex" title="Meta de hoje">
              <Target size={20} /> {todayXp}/{progress.settings.dailyGoalXp}
            </span>
          </div>
        </div>
      </header>)}

      {!focused && (
        <nav aria-label="Navegação lateral" className="fixed inset-y-0 left-0 z-40 hidden w-[84px] flex-col items-center gap-1 border-r-2 border-ink-200 bg-white py-4 dark:border-ink-800 dark:bg-ink-950 md:flex">
          <NavLink to="/" aria-label="english-zero — início" className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-grape-600 font-display text-xl font-black text-white shadow-[0_4px_0_0_#4c1d95]">e<span className="text-coral-300">0</span></NavLink>
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) => `flex w-[68px] flex-col items-center gap-1 rounded-2xl border-2 px-1 py-2.5 text-[10px] font-extrabold uppercase tracking-wide transition ${(to === '/' ? onTrail : isActive) ? 'border-grape-300 bg-grape-100 text-grape-700 dark:border-grape-700 dark:bg-grape-700/30 dark:text-grape-200' : 'border-transparent text-ink-400 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800'}`}>
              <Icon size={26} strokeWidth={2.5} /> {label}
            </NavLink>
          ))}
        </nav>
      )}

      <main className={focused ? '' : 'pt-5 md:pl-[84px]'}>
        <Suspense fallback={<div className="mx-auto max-w-2xl px-4 py-16 text-center"><p>Carregando…</p></div>}>
        <Routes>
          <Route path="/" element={<TrailPage />} />
          <Route path="/trilha/:section" element={<SectionPage />} />
          <Route path="/licao/:moduleId/:lessonNum" element={<LessonPage />} />
          <Route path="/dialogo/:moduleId" element={<DialoguePage />} />
          <Route path="/alfabeto" element={<AlphabetPage />} />
          <Route path="/sons" element={<SoundsPage />} />
          <Route path="/flashcards" element={<FlashcardsPage />} />
          <Route path="/vocabulario" element={<VocabPage />} />
          <Route path="/gramatica" element={<GrammarPage />} />
          <Route path="/simulado" element={<ExamPage />} />
          <Route path="/configuracoes" element={<SettingsPage />} />
          <Route path="/diagnostico" element={<DiagnosticPage />} />
          <Route path="/desbloquear/:section" element={<DiagnosticPage />} />
          <Route path="/desbloquear-modulo/:moduleId" element={<DiagnosticPage />} />
          <Route path="/leitura" element={<ReadingPage />} />
          <Route path="/leitura/:textId" element={<ReadingPage />} />
          <Route path="/projeto/:section" element={<ProjectPage />} />
          <Route path="*" element={<TrailPage />} />
        </Routes>
        </Suspense>
      </main>

      {!focused && moreOpen && (
        <div className="fixed inset-x-0 bottom-[68px] z-40 border-t-2 border-ink-200 bg-white backdrop-blur dark:border-ink-800 dark:bg-ink-900/95 md:hidden">
          <div className="grid grid-cols-4">
            {MOBILE_MORE.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} onClick={() => setMoreOpen(false)}
                className={({ isActive }) => `flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${isActive ? 'text-grape-600 dark:text-grape-300' : 'text-ink-400'}`}>
                <Icon size={24} strokeWidth={2.5} /> {label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
      {!focused && (<nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink-200 bg-white backdrop-blur dark:border-ink-800 dark:bg-ink-900/95 md:hidden">
        <div className="grid grid-cols-5">
          {MOBILE_MAIN.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setMoreOpen(false)}
              className={({ isActive }) => `flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${(to === '/' ? onTrail : isActive) ? 'text-grape-600 dark:text-grape-300' : 'text-ink-400'}`}>
              <Icon size={24} strokeWidth={2.5} /> {label}
            </NavLink>
          ))}
          <button type="button" aria-expanded={moreOpen} aria-label="Mais destinos"
            onClick={() => setMoreOpen((v) => !v)}
            className={`flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${moreOpen || MOBILE_MORE.some(({ to }) => pathname === to) ? 'text-grape-600 dark:text-grape-300' : 'text-ink-400'}`}>
            <Ellipsis size={24} strokeWidth={2.5} /> Mais
          </button>
        </div>
      </nav>)}
    </div>
  );
}
