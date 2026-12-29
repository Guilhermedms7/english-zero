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
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b-2 border-ink-200 bg-white/95 backdrop-blur dark:border-ink-800 dark:bg-ink-950/95">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <NavLink to="/" className="font-display text-2xl font-black tracking-tight">
            english<span className="text-leaf-500">-zero</span>
          </NavLink>
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {NAV.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === '/'}
                className={({ isActive }) => `rounded-2xl border-2 px-3.5 py-2 text-sm font-extrabold uppercase tracking-wide transition ${(to === '/' ? onTrail : isActive) ? 'border-sky2-300 bg-sky2-100 text-sky2-700 dark:border-sky2-700 dark:bg-sky2-700/30 dark:text-sky2-300' : 'border-transparent text-ink-400 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5 md:ml-2" aria-label="Seu progresso">
            <span className="chip px-2.5 py-2 text-base text-tang-500" title="Dias seguidos de estudo">
              <Flame size={20} fill="currentColor" /> {streak}
            </span>
            <span className="chip px-2.5 py-2 text-base text-honey-500" title="XP total">
              <Zap size={20} fill="currentColor" /> {progress.xp}
            </span>
            <span className="chip hidden px-2.5 py-2 text-base text-leaf-600 sm:inline-flex" title="Meta de hoje">
              <Target size={20} /> {todayXp}/{progress.settings.dailyGoalXp}
            </span>
          </div>
        </div>
      </header>

      <main className="pt-6">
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

      {moreOpen && (
        <div className="fixed inset-x-0 bottom-[68px] z-40 border-t-2 border-ink-200 bg-white backdrop-blur dark:border-ink-800 dark:bg-ink-900/95 md:hidden">
          <div className="grid grid-cols-4">
            {MOBILE_MORE.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} onClick={() => setMoreOpen(false)}
                className={({ isActive }) => `flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${isActive ? 'text-sky2-600 dark:text-sky2-300' : 'text-ink-400'}`}>
                <Icon size={20} /> {label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
      <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink-200 bg-white backdrop-blur dark:border-ink-800 dark:bg-ink-900/95 md:hidden">
        <div className="grid grid-cols-5">
          {MOBILE_MAIN.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setMoreOpen(false)}
              className={({ isActive }) => `flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${(to === '/' ? onTrail : isActive) ? 'text-sky2-600 dark:text-sky2-300' : 'text-ink-400'}`}>
              <Icon size={20} /> {label}
            </NavLink>
          ))}
          <button type="button" aria-expanded={moreOpen} aria-label="Mais destinos"
            onClick={() => setMoreOpen((v) => !v)}
            className={`flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${moreOpen || MOBILE_MORE.some(({ to }) => pathname === to) ? 'text-sky2-600 dark:text-sky2-300' : 'text-ink-400'}`}>
            <Ellipsis size={20} /> Mais
          </button>
        </div>
      </nav>
    </div>
  );
}
