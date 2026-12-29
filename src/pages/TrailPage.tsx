import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Compass, Flame, Zap, Layers, Type, AudioLines, Trophy, Play } from 'lucide-react';
import { MODULE_META, STATS, lessonKey } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { ProgressBar } from '../components/ui';
import { streakDays, todayISO, isDue, isNew } from '../lib/core';
import { SECTIONS, nextStep, sectionPath, sectionProgress } from '../lib/trail';
import SkillPanel from '../components/SkillPanel';
import { SECTION_COLORS } from '../lib/sectionColors';

const SHORTCUTS = [
  { to: '/alfabeto', label: 'Alfabeto', icon: Type, circle: 'bg-sky2-500 shadow-[0_4px_0_0_#0369a1]' },
  { to: '/sons', label: 'Sons', icon: AudioLines, circle: 'bg-grape-500 shadow-[0_4px_0_0_#6425c9]' },
  { to: '/flashcards', label: 'Flashcards', icon: Layers, circle: 'bg-tang-500 shadow-[0_4px_0_0_#c2410c]' },
  { to: '/simulado', label: 'Simulados', icon: Trophy, circle: 'bg-honey-400 shadow-[0_4px_0_0_#b45309]' },
  { to: '/diagnostico', label: 'Diagnóstico', icon: Compass, circle: 'bg-coral-500 shadow-[0_4px_0_0_#b21e36]' },
  { to: '/leitura', label: 'Leitura', icon: BookOpen, circle: 'bg-sky2-600 shadow-[0_4px_0_0_#075985]' },
];

/**
 * Tela de seções: hero compacto de continuar, atalhos redondos e as seções
 * como banners grandes empilhados na cor de cada uma. Os módulos de cada
 * seção vivem no mapa dela (/trilha/a1 … /trilha/b2).
 */
export default function TrailPage() {
  const { progress } = useProgress();
  const doneLessons = progress.completedLessons.length;
  const streak = streakDays(progress.studyDays);
  const todayXp = progress.xpByDay[todayISO()] ?? 0;
  const dueCount = MODULE_META.reduce((n, mod) => n + mod.vocabRefs.filter(([en, lesson]) => {
    if (!progress.completedLessons.includes(lessonKey(mod.id, lesson - 1))) return false;
    const card = progress.srs[`${mod.id}:${en.toLowerCase()}`];
    return !isNew(card) && isDue(card);
  }).length, 0);
  const next = nextStep(progress);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-28">
      <header className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-ink-900 via-[#2a1a5e] to-grape-700 px-6 py-7 text-white shadow-[0_6px_0_0_#101b2e] sm:px-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[2.5rem] border-white/[0.07]" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-coral-500/15" aria-hidden />
        <p className="chip bg-white/25 text-white">Do zero ao B2 · teoria em português</p>
        <h1 className="mt-3 font-display text-4xl font-black leading-none">english-zero</h1>
        <p className="mt-2 max-w-md font-semibold text-white/85">
          {STATS.modules} módulos, {STATS.lessons} lições e {STATS.vocab} palavras com áudio —
          sem ser cobrado por nada que ainda não foi ensinado.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold">
          <span className="chip bg-white/20 px-3 py-1.5"><Zap size={15} className="text-honey-300" fill="currentColor" /> {progress.xp} XP</span>
          <span className="chip bg-white/20 px-3 py-1.5"><Flame size={15} className="text-honey-300" fill="currentColor" /> {streak} {streak === 1 ? 'dia' : 'dias'} seguidos</span>
          <span className="chip bg-white/20 px-3 py-1.5">Meta de hoje: {todayXp}/{progress.settings.dailyGoalXp} XP</span>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1"><ProgressBar value={doneLessons} max={STATS.lessons} barClass="bg-honey-400" trackClass="bg-black/25" /></div>
          <span className="text-xs font-extrabold">{doneLessons}/{STATS.lessons} lições</span>
        </div>
        {next && (
          <Link to={next.to} className="btn mt-5 w-full !justify-start bg-coral-500 px-6 py-4 text-left text-white shadow-[0_4px_0_0_#b21e36] hover:bg-coral-400 active:translate-y-1 active:shadow-none">
            <Play size={22} fill="currentColor" className="shrink-0" />
            <span className="min-w-0">
              <span className="block text-base leading-tight">Continuar de onde parei</span>
              <span className="block truncate text-xs font-bold normal-case tracking-normal text-white/85">{next.label}</span>
            </span>
          </Link>
        )}
      </header>

      <nav className="mt-7 flex gap-2 overflow-x-auto pb-2" aria-label="Atalhos">
        {SHORTCUTS.map(({ to, label, icon: Icon, circle }) => (
          <Link key={to} to={to} className="group flex w-[4.75rem] shrink-0 flex-col items-center gap-2 text-center">
            <span className={`relative flex h-16 w-16 items-center justify-center rounded-full text-white transition group-active:translate-y-1 group-active:shadow-none ${circle}`}>
              <Icon size={28} strokeWidth={2.5} />
              {to === '/flashcards' && dueCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-coral-500 px-1 text-[11px] font-black text-white dark:border-ink-950">{dueCount}</span>
              )}
            </span>
            <span className="text-xs font-extrabold leading-tight text-ink-600 dark:text-ink-200">{label}</span>
          </Link>
        ))}
      </nav>

      <h2 className="mt-8 font-display text-3xl font-black">Seções do curso</h2>
      <p className="mt-1 font-semibold text-ink-500 dark:text-ink-300">Toque numa seção para abrir o mapa dela.</p>

      <div className="mt-5 flex flex-col gap-5">
        {SECTIONS.map(({ id, num, title, desc, canDo }) => {
          const p = sectionProgress(progress, id);
          const current = next?.section === id;
          const state = p.complete ? 'Concluída' : current ? 'Você está aqui' : p.started ? 'Em andamento' : 'A começar';
          const colors = SECTION_COLORS[id];
          return (
            <article key={id} className={`relative overflow-hidden rounded-[2rem] px-6 py-6 text-white ${colors.banner} ${current ? 'ring-4 ring-ink-900/15 dark:ring-white/25' : ''}`}>
              <span className="pointer-events-none absolute -bottom-7 right-3 select-none font-display text-[7rem] font-black leading-none text-white/10" aria-hidden>{id}</span>
              <div className="relative">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-black uppercase tracking-widest text-white/85">Seção {num} · {id}</p>
                  <span className="chip shrink-0 bg-white/25 text-white">
                    {p.complete && <CheckCircle2 size={14} />} {state}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-3xl font-black leading-tight">
                  <Link to={sectionPath(id)} className="hover:underline">{title}</Link>
                </h3>
                <p className="mt-1 max-w-md text-sm font-semibold text-white/90">{desc}</p>
                <p className="mt-1 max-w-md text-sm font-bold">{canDo}</p>
                <div className="mt-5 flex items-center gap-3">
                  <div className="flex-1"><ProgressBar value={p.done} max={p.total} barClass="bg-white" trackClass="bg-black/25" /></div>
                  <span className="text-sm font-extrabold">{p.pct}%</span>
                </div>
                <p className="mt-2 text-xs font-bold text-white/85">
                  {p.modulesDone} de {p.modulesTotal} módulos concluídos · {p.done} de {p.total} passos (lições + diálogos)
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {current && next ? (
                    <>
                      <Link to={next.to} className="btn bg-white text-ink-900 shadow-[0_4px_0_0_rgb(0_0_0/0.25)] hover:bg-ink-50 active:translate-y-1 active:shadow-none">
                        <Play size={16} fill="currentColor" /> Continuar
                      </Link>
                      <Link to={sectionPath(id)} className="btn border-2 border-white/60 text-white hover:bg-white/15 active:translate-y-0.5">
                        Abrir seção <ArrowRight size={15} strokeWidth={3} />
                      </Link>
                    </>
                  ) : (
                    <Link to={sectionPath(id)} className="btn bg-white text-ink-900 shadow-[0_4px_0_0_rgb(0_0_0/0.25)] hover:bg-ink-50 active:translate-y-1 active:shadow-none">
                      {p.complete ? 'Revisar' : p.started ? 'Abrir seção' : 'Começar'} <ArrowRight size={15} strokeWidth={3} />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <SkillPanel />

      <footer className="mt-10 rounded-[1.75rem] border-2 border-b-4 border-honey-300 bg-honey-100 p-6 text-sm text-ink-800 dark:border-honey-500/30 dark:bg-honey-500/10 dark:text-ink-100">
        <p className="font-extrabold">Um selo honesto</p>
        <p className="mt-1 font-medium">
          O english-zero cobre o núcleo do A1 ao B2 do Quadro Europeu (CEFR) — gramática, vocabulário de alta
          frequência, escuta, leitura, escrita guiada e fala com feedback do navegador. Ele não é um curso oficial
          nem garante nota em exame: é um caminho completo, do zero à independência, com base sólida em cada nível.
        </p>
      </footer>
    </div>
  );
}
