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
import { Zap } from 'lucide-react';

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
  const [moreOpen, setMoreOpen] = useState(false);
  const { pathname } = useLocation();
  const onTrail = pathname === '/' || pathname.startsWith('/trilha/');
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-ink-100 bg-ink-50/85 backdrop-blur dark:border-ink-800 dark:bg-ink-950/85">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <NavLink to="/" className="font-display text-2xl font-extrabold">
            english<span className="text-coral-500">-zero</span>
          </NavLink>
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {NAV.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === '/'}
                className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-bold transition ${(to === '/' ? onTrail : isActive) ? 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900' : 'text-ink-500 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <span className="chip ml-auto bg-honey-100 px-3 py-2 text-ink-900 md:ml-2">
            <Zap size={14} className="text-honey-500" /> {progress.xp} XP
          </span>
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
        <div className="fixed inset-x-0 bottom-[68px] z-40 border-t border-ink-100 bg-white/95 backdrop-blur dark:border-ink-800 dark:bg-ink-900/95 md:hidden">
          <div className="grid grid-cols-4">
            {MOBILE_MORE.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} onClick={() => setMoreOpen(false)}
                className={({ isActive }) => `flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${isActive ? 'text-coral-500' : 'text-ink-400'}`}>
                <Icon size={20} /> {label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
      <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 backdrop-blur dark:border-ink-800 dark:bg-ink-900/95 md:hidden">
        <div className="grid grid-cols-5">
          {MOBILE_MAIN.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setMoreOpen(false)}
              className={({ isActive }) => `flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${(to === '/' ? onTrail : isActive) ? 'text-coral-500' : 'text-ink-400'}`}>
              <Icon size={20} /> {label}
            </NavLink>
          ))}
          <button type="button" aria-expanded={moreOpen} aria-label="Mais destinos"
            onClick={() => setMoreOpen((v) => !v)}
            className={`flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${moreOpen || MOBILE_MORE.some(({ to }) => pathname === to) ? 'text-coral-500' : 'text-ink-400'}`}>
            <Ellipsis size={20} /> Mais
          </button>
        </div>
      </nav>
    </div>
  );
}
