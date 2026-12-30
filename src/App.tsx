import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import {
  BookOpen, BookMarked, Compass, Flame, GraduationCap, Layers, LibraryBig,
  MoreHorizontal, Settings, Trophy, Type, Volume2, X, Zap ,
} from 'lucide-react';
import TrailPage from './pages/TrailPage';
import LogoMark from './components/LogoMark';
import SectionPage from './pages/SectionPage';
import { useProgress } from './context/ProgressContext';
import { buildQueue, streakDays, todayISO } from './lib/core';
import { MODULE_META, lessonKey } from './data/curriculum';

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

/**
 * Navegação principal: sidebar compacta no desktop (todas as ferramentas,
 * sem duplicar atalhos na página) e barra inferior no celular.
 * Tema escuro neutro editorial — accent índigo só no estado ativo.
 */
const NAV_ESTUDO = [
  { to: '/', label: 'Trilha', icon: BookOpen, end: true },
  { to: '/alfabeto', label: 'Alfabeto', icon: Type },
  { to: '/flashcards', label: 'Flashcards', icon: Layers },
  { to: '/vocabulario', label: 'Vocabulário', icon: LibraryBig },
  { to: '/gramatica', label: 'Gramática', icon: BookMarked },
  { to: '/sons', label: 'Sons', icon: Volume2 },
  { to: '/simulado', label: 'Simulados', icon: Trophy },
] as const;
const NAV_PRATICA = [
  { to: '/leitura', label: 'Leitura', icon: GraduationCap },
  { to: '/diagnostico', label: 'Diagnóstico', icon: Compass },
] as const;
const NAV_CONFIG = { to: '/configuracoes', label: 'Configurações', icon: Settings } as const;
const NAV = [...NAV_ESTUDO, ...NAV_PRATICA, NAV_CONFIG];

const PAGE_TITLES: [string, string][] = [
  ['/alfabeto', 'Alfabeto'], ['/flashcards', 'Flashcards'], ['/vocabulario', 'Vocabulário'],
  ['/gramatica', 'Gramática'], ['/sons', 'Sons'], ['/leitura', 'Leitura e escuta'],
  ['/simulado', 'Simulados'], ['/diagnostico', 'Diagnóstico'],
  ['/desbloquear', 'Prova de desbloqueio'], ['/configuracoes', 'Configurações'],
  ['/projeto', 'Projeto da seção'],
];

// No celular cabem 4 destinos + "Mais" com o restante.
const MOBILE_MAIN = ['/', '/flashcards', '/leitura', '/vocabulario'];

export default function App() {
  const { pathname } = useLocation();
  const { progress } = useProgress();
  const focused = pathname.startsWith('/licao/') || pathname.startsWith('/dialogo/');
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => { setMoreOpen(false); }, [pathname]);
  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMoreOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  const streak = streakDays(progress.studyDays);
  const todayXp = progress.xpByDay[todayISO()] ?? 0;
  const pageTitle = PAGE_TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? 'Trilha de Estudos';
  // Badge dos flashcards: cartões na fila de hoje (vencidos + novos do teto).
  const dueCount = buildQueue(
    MODULE_META.flatMap((mod) => mod.vocabRefs
      .filter(([, lesson]) => progress.completedLessons.includes(lessonKey(mod.id, lesson - 1)))
      .map(([en]) => `${mod.id}:${en.toLowerCase()}`)),
    progress.srs,
    { newLimit: progress.settings.newCardsPerDay,
      introducedToday: progress.newCardsDay === todayISO() ? progress.newCardsCount : 0 },
  ).length;
  const isActive = (to: string, end?: boolean) =>
    end ? pathname === '/' || pathname.startsWith('/trilha/') || pathname.startsWith('/projeto/')
      : pathname.startsWith(to);

  const sideLink = ({ to, label, icon: Icon }: typeof NAV[number]) => {
    const active = isActive(to, to === '/');
    return (
      <NavLink key={to} to={to} end={to === '/'} aria-current={active ? 'page' : undefined}
        className={`ez-nav-item ${active ? 'ez-nav-active' : ''}`}>
        <Icon size={19} strokeWidth={1.6} aria-hidden /> {label}
        {to === '/flashcards' && dueCount > 0 && (
          <span className="ez-nav-badge" aria-label={`${dueCount} cartões para revisar`}>{dueCount}</span>
        )}
      </NavLink>
    );
  };

  return (
    <div className="min-h-screen">
      {!focused && (
        <>
          {/* Sidebar desktop */}
          <aside className="ez-sidebar fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col md:flex">
            <Link to="/" className="flex items-center gap-3 px-5 pb-2 pt-6" aria-label="english-zero — início">
              <LogoMark />
              <span className="text-lg font-semibold tracking-tight text-[var(--ez-text)]">
                english-<span className="text-[var(--ez-accent)]">zero</span>
              </span>
            </Link>
            <nav aria-label="Menu principal" className="mt-5 flex flex-col gap-1 overflow-y-auto px-3">
              <p className="ez-nav-group">Estudo</p>
              {NAV_ESTUDO.map(sideLink)}
              <p className="ez-nav-group mt-5">Prática</p>
              {NAV_PRATICA.map(sideLink)}
            </nav>
            <div className="mt-auto border-t border-[var(--ez-border)] px-3 py-3">
              {sideLink(NAV_CONFIG)}
            </div>
          </aside>

          {/* Top bar minimalista. No celular, marca e pílulas são compactas
              (só ícone + número, como no nihongo-zero) e nunca encolhem nem
              quebram: cabem numa linha só de 360px a 430px. Os rótulos por
              extenso ("dias", "XP") voltam a partir do sm. */}
          <header className="ez-topbar sticky top-0 z-40 md:ml-[260px]">
            <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-2 px-3 sm:gap-4 sm:px-6">
              <Link to="/" className="flex shrink-0 items-center gap-2 md:hidden" aria-label="english-zero — início">
                <LogoMark size={36} />
                <span className="whitespace-nowrap text-[15px] font-semibold tracking-tight text-[var(--ez-text)]">
                  english-<span className="text-[var(--ez-accent)]">zero</span>
                </span>
              </Link>
              <nav aria-label="Você está aqui" className="hidden items-center gap-2 text-[15px] md:flex">
                <Link to="/" className="font-medium text-[var(--ez-muted)] transition-colors hover:text-[var(--ez-text)]">Início</Link>
                <span aria-hidden className="text-[var(--ez-muted)]">/</span>
                <span aria-current="page" className="font-semibold text-[var(--ez-text)]">{pathname === '/' ? 'Trilha' : pageTitle}</span>
              </nav>
              <div role="group" className="ml-auto flex shrink-0 items-center gap-1.5 text-sm tabular-nums text-[var(--ez-muted)] sm:gap-2"
                aria-label={`Ofensiva de ${streak} dias, ${progress.xp} XP, meta de hoje ${todayXp} de ${progress.settings.dailyGoalXp} XP`}>
                <span className="ez-pill ez-pill-streak" title="Ofensiva (dias seguidos)">
                  <Flame size={15} strokeWidth={1.7} className="shrink-0 text-amber-500" aria-hidden />
                  {streak}<span className="hidden sm:inline">{` ${streak === 1 ? 'dia' : 'dias'}`}</span>
                </span>
                <span className="ez-pill" title="XP total">
                  <Zap size={15} strokeWidth={1.7} className="shrink-0 text-yellow-400" aria-hidden />
                  {progress.xp.toLocaleString('pt-BR')}<span className="hidden sm:inline"> XP</span>
                </span>
                <span className="ez-pill" title="Meta diária">
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="shrink-0 -rotate-90">
                    <circle cx="8" cy="8" r="6" fill="none" stroke="var(--ez-track)" strokeWidth="2.5" />
                    <circle cx="8" cy="8" r="6" fill="none" stroke="var(--ez-accent)" strokeWidth="2.5" strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 6}
                      strokeDashoffset={2 * Math.PI * 6 * (1 - Math.min(todayXp / progress.settings.dailyGoalXp, 1))} />
                  </svg>
                  {todayXp}/{progress.settings.dailyGoalXp}<span className="hidden sm:inline"> XP</span>
                </span>
              </div>
            </div>
          </header>
        </>
      )}

      <main className={focused ? '' : 'md:ml-[260px]'}>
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

      {!focused && (
        <>
          {moreOpen && (
            <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setMoreOpen(false)} aria-hidden />
          )}
          <nav aria-label="Menu principal" className="ez-bottombar fixed inset-x-0 bottom-0 z-50 md:hidden">
            {moreOpen && (
              <div role="menu" aria-label="Mais destinos" className="ez-card mx-3 mb-2 grid grid-cols-3 gap-1 p-2">
                {NAV.filter((i) => !MOBILE_MAIN.includes(i.to)).map(({ to, label, icon: Icon }) => (
                  <NavLink key={to} to={to} role="menuitem"
                    className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-3 text-[13px] sm:text-sm ${isActive(to) ? 'font-semibold text-[var(--ez-accent-light)]' : 'text-[var(--ez-muted)]'}`}>
                    <Icon size={20} strokeWidth={1.6} aria-hidden />
                    <span className="max-w-full truncate">{label}</span>
                  </NavLink>
                ))}
              </div>
            )}
            <div className="grid grid-cols-5">
              {NAV.filter((i) => MOBILE_MAIN.includes(i.to)).map(({ to, label, icon: Icon }) => {
                const active = isActive(to, to === '/');
                return (
                  <NavLink key={to} to={to} end={to === '/'} aria-current={active ? 'page' : undefined}
                    className={`flex min-w-0 flex-col items-center gap-1 px-0.5 py-2.5 text-[11px] sm:text-xs ${active ? 'font-semibold text-[var(--ez-accent-light)]' : 'text-[var(--ez-muted)]'}`}>
                    <Icon size={21} strokeWidth={1.6} aria-hidden />
                    <span className="max-w-full truncate">{label}</span>
                  </NavLink>
                );
              })}
              <button type="button" aria-expanded={moreOpen} aria-haspopup="menu"
                onClick={() => setMoreOpen(!moreOpen)}
                className="flex min-w-0 flex-col items-center gap-1 px-0.5 py-2.5 text-[11px] text-[var(--ez-muted)] sm:text-xs">
                {moreOpen ? <X size={21} strokeWidth={1.6} aria-hidden /> : <MoreHorizontal size={21} strokeWidth={1.6} aria-hidden />} Mais
              </button>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
