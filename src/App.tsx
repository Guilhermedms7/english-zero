import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { BookOpen, ChevronDown, Layers, LibraryBig, SlidersHorizontal } from 'lucide-react';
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

/**
 * Menu de quatro itens (conceito dicionário): Estudar, Praticar, Consultar
 * e Ajustes. Praticar/Consultar agrupam os destinos atuais num menu simples;
 * nenhuma rota mudou.
 */
const GROUPS = [
  {
    id: 'praticar', label: 'Praticar', icon: Layers,
    items: [
      { to: '/flashcards', label: 'Flashcards' },
      { to: '/leitura', label: 'Leitura e escuta' },
      { to: '/simulado', label: 'Simulados' },
      { to: '/diagnostico', label: 'Diagnóstico' },
    ],
  },
  {
    id: 'consultar', label: 'Consultar', icon: LibraryBig,
    items: [
      { to: '/alfabeto', label: 'Alfabeto' },
      { to: '/sons', label: 'Sons' },
      { to: '/vocabulario', label: 'Vocabulário' },
      { to: '/gramatica', label: 'Gramática' },
    ],
  },
] as const;

export default function App() {
  const { pathname } = useLocation();
  const focused = pathname.startsWith('/licao/') || pathname.startsWith('/dialogo/');
  const onStudy = pathname === '/' || pathname.startsWith('/trilha/') || pathname.startsWith('/projeto/');
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  useEffect(() => { setOpenGroup(null); }, [pathname]);
  useEffect(() => {
    if (!openGroup) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenGroup(null); };
    const onClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-dict-menu]')) setOpenGroup(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [openGroup]);

  const groupActive = (items: readonly { to: string }[]) => items.some(({ to }) => pathname.startsWith(to));

  const groupPanel = (group: typeof GROUPS[number], placement: 'top' | 'bottom') => (
    <div role="menu" aria-label={group.label}
      className={`absolute z-50 min-w-56 border border-[#D8DEEA] bg-white py-2 shadow-[0_12px_32px_rgb(22_33_62/0.14)] dark:border-[#26314F] dark:bg-[#141D33] ${
        placement === 'top' ? 'right-0 top-full mt-2 rounded-lg' : 'bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-lg'}`}>
      {group.items.map(({ to, label }) => (
        <NavLink key={to} to={to} role="menuitem"
          className={({ isActive }) => `block px-5 py-2.5 text-base ${isActive
            ? 'font-bold text-[#2342C0] dark:text-[#8FA8FF]'
            : 'text-[#16213E] hover:bg-[#F1F4FA] dark:text-[#E8ECF5] dark:hover:bg-[#1B2745]'}`}>
          {label}
        </NavLink>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen">
      {!focused && (
        <header className="font-ui sticky top-0 z-40 border-b border-[#D8DEEA] bg-[#FAFBFD]/95 backdrop-blur dark:border-[#26314F] dark:bg-[#0D1424]/95">
          <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3 sm:px-6">
            <Link to="/" className="font-en shrink-0 whitespace-nowrap text-2xl font-semibold tracking-tight text-[#16213E] dark:text-[#E8ECF5]">
              english<span className="marker">-zero</span>
            </Link>
            <nav aria-label="Menu principal" className="ml-auto hidden items-center gap-1 md:flex" data-dict-menu>
              <NavLink to="/" end className={`dict-nav ${onStudy ? 'dict-nav-active' : ''}`}>Estudar</NavLink>
              {GROUPS.map((group) => (
                <span key={group.id} className="relative">
                  <button type="button" aria-expanded={openGroup === group.id} aria-haspopup="menu"
                    onClick={() => setOpenGroup(openGroup === group.id ? null : group.id)}
                    className={`dict-nav inline-flex items-center gap-1 ${groupActive(group.items) ? 'dict-nav-active' : ''}`}>
                    {group.label} <ChevronDown size={16} aria-hidden />
                  </button>
                  {openGroup === group.id && groupPanel(group, 'top')}
                </span>
              ))}
              <NavLink to="/configuracoes" className={({ isActive }) => `dict-nav ${isActive ? 'dict-nav-active' : ''}`}>Ajustes</NavLink>
            </nav>
          </div>
        </header>
      )}

      <main className={focused ? '' : 'pt-5'}>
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
        <nav aria-label="Menu principal" className="font-ui fixed inset-x-0 bottom-0 z-40 border-t border-[#D8DEEA] bg-[#FAFBFD]/97 backdrop-blur dark:border-[#26314F] dark:bg-[#0D1424]/97 md:hidden">
          <div className="relative grid grid-cols-4" data-dict-menu>
            <NavLink to="/" end onClick={() => setOpenGroup(null)}
              className={`flex flex-col items-center gap-1 py-2.5 text-sm ${onStudy ? 'font-bold text-[#2342C0] dark:text-[#8FA8FF]' : 'text-[#4A5878] dark:text-[#A7B2CC]'}`}>
              <BookOpen size={22} aria-hidden /> Estudar
            </NavLink>
            {GROUPS.map((group) => {
              const Icon = group.icon;
              const active = groupActive(group.items);
              return (
                <span key={group.id} className="relative">
                  <button type="button" aria-expanded={openGroup === group.id} aria-haspopup="menu"
                    onClick={() => setOpenGroup(openGroup === group.id ? null : group.id)}
                    className={`flex w-full flex-col items-center gap-1 py-2.5 text-sm ${active ? 'font-bold text-[#2342C0] dark:text-[#8FA8FF]' : 'text-[#4A5878] dark:text-[#A7B2CC]'}`}>
                    <Icon size={22} aria-hidden /> {group.label}
                  </button>
                  {openGroup === group.id && groupPanel(group, 'bottom')}
                </span>
              );
            })}
            <NavLink to="/configuracoes" onClick={() => setOpenGroup(null)}
              className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-sm ${isActive ? 'font-bold text-[#2342C0] dark:text-[#8FA8FF]' : 'text-[#4A5878] dark:text-[#A7B2CC]'}`}>
              <SlidersHorizontal size={22} aria-hidden /> Ajustes
            </NavLink>
          </div>
        </nav>
      )}
    </div>
  );
}
