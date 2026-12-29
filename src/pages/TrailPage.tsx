import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Compass, Flame, Zap, Layers, Type, AudioLines, Trophy, Play } from 'lucide-react';
import { MODULE_META, STATS, lessonKey } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { ProgressBar } from '../components/ui';
import { streakDays, todayISO, isDue, isNew } from '../lib/core';
import { SECTIONS, nextStep, sectionPath, sectionProgress } from '../lib/trail';
import SkillPanel from '../components/SkillPanel';
import { SECTION_COLORS } from '../lib/sectionColors';

/**
 * Tela de seções: um card grande por nível (A1–B2). Os módulos de cada seção
 * vivem na página própria dela (/trilha/a1 … /trilha/b2) — nada de tudo na
 * mesma página.
 */
export default function TrailPage() {
  const { progress } = useProgress();
  const doneLessons = progress.completedLessons.length;
  const streak = streakDays(progress.studyDays);
  const todayXp = progress.xpByDay[todayISO()] ?? 0;
  // Contagem de cartões vencidos a partir do índice leve (sem baixar o curso).
  const dueCount = MODULE_META.reduce((n, mod) => n + mod.vocabRefs.filter(([en, lesson]) => {
    if (!progress.completedLessons.includes(lessonKey(mod.id, lesson - 1))) return false;
    const card = progress.srs[`${mod.id}:${en.toLowerCase()}`];
    return !isNew(card) && isDue(card);
  }).length, 0);
  const next = nextStep(progress);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24">
      <header className="relative overflow-hidden rounded-[2rem] bg-leaf-500 px-6 py-10 text-white shadow-[0_6px_0_0_#0f803c] sm:px-10">
        <div className="absolute -right-10 -top-10 select-none text-[11rem] opacity-10 floaty" aria-hidden>🇺🇸</div>
        <p className="chip bg-white/25 text-white">Do zero ao B2 · teoria em português</p>
        <h1 className="mt-4 font-display text-4xl font-black sm:text-5xl">english-zero</h1>
        <p className="mt-3 max-w-xl font-semibold text-leaf-50">
          Inglês de verdade, passo a passo: {STATS.modules} módulos, {STATS.lessons} lições,
          {' '}{STATS.vocab} palavras e diálogos com áudio — sem ser cobrado por nada que ainda não foi ensinado.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm font-bold">
          <span className="chip bg-white/20 px-3 py-1.5"><Zap size={15} className="text-honey-300" fill="currentColor" /> {progress.xp} XP</span>
          <span className="chip bg-white/20 px-3 py-1.5"><Flame size={15} className="text-honey-300" fill="currentColor" /> {streak} {streak === 1 ? 'dia' : 'dias'} seguidos</span>
          <span className="chip bg-white/20 px-3 py-1.5">Meta de hoje: {todayXp}/{progress.settings.dailyGoalXp} XP</span>
        </div>
        <div className="mt-5 max-w-md"><ProgressBar value={doneLessons} max={STATS.lessons} barClass="bg-honey-400" trackClass="bg-leaf-700/50" /></div>
        <p className="mt-2 text-sm font-bold text-leaf-100">{doneLessons} de {STATS.lessons} lições concluídas</p>
        {next && (
          <Link to={next.to} className="btn mt-6 inline-flex items-center gap-2 bg-white text-leaf-700 shadow-[0_4px_0_0_#b3f2c6] hover:bg-leaf-50 active:translate-y-1 active:shadow-none">
            <Play size={18} /> Continuar de onde parei
            <span className="hidden font-semibold opacity-80 sm:inline">· {next.label}</span>
          </Link>
        )}
      </header>

      <nav className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Atalhos">
        <Link to="/alfabeto" className="card flex items-center gap-3 p-4 font-extrabold hover:border-sky2-300"><Type className="text-sky2-500" /> Alfabeto com som</Link>
        <Link to="/sons" className="card flex items-center gap-3 p-4 font-extrabold hover:border-grape-300"><AudioLines className="text-grape-500" /> Sons difíceis</Link>
        <Link to="/flashcards" className="card flex items-center gap-3 p-4 font-extrabold hover:border-tang-300">
          <Layers className="text-tang-500" /> Flashcards {dueCount > 0 && <span className="chip bg-coral-500 text-white">{dueCount} vencidos</span>}
        </Link>
        <Link to="/simulado" className="card flex items-center gap-3 p-4 font-extrabold hover:border-honey-300"><Trophy className="text-honey-500" /> Simulados</Link>
        <Link to="/diagnostico" className="card flex items-center gap-3 p-4 font-extrabold hover:border-leaf-300"><Compass className="text-leaf-500" /> Diagnóstico: onde começo?</Link>
        <Link to="/leitura" className="card flex items-center gap-3 p-4 font-extrabold hover:border-coral-300"><BookOpen className="text-coral-500" /> Leitura e escuta graduadas</Link>
      </nav>

      <h2 className="mt-10 font-display text-3xl font-black">Seções do curso</h2>
      <p className="mt-1 text-ink-500 dark:text-ink-300">Escolha uma seção para ver os módulos dela.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {SECTIONS.map(({ id, num, title, desc, canDo }) => {
          const p = sectionProgress(progress, id);
          const current = next?.section === id;
          const state = p.complete ? 'Concluída' : current ? 'Você está aqui' : p.started ? 'Em andamento' : 'A começar';
          const colors = SECTION_COLORS[id];
          return (
            <article key={id} className={`card flex flex-col overflow-hidden ${current ? `ring-4 ${colors.ring}` : ''}`}>
              <div className={`${colors.banner} px-6 py-4 text-white`}>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-black uppercase tracking-widest text-white/85">
                    Seção {num} · {id}
                  </p>
                  <span className="chip shrink-0 bg-white/25 text-white">
                    {p.complete && <CheckCircle2 size={14} />} {state}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-2xl font-black leading-tight">
                  <Link to={sectionPath(id)} className="hover:underline">{title}</Link>
                </h3>
              </div>
              <div className="flex flex-1 flex-col px-6 pb-6">
              <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{desc}</p>
              <p className="mt-2 text-sm font-semibold">{canDo}</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="flex-1"><ProgressBar value={p.done} max={p.total} barClass={colors.bar} /></div>
                <span className="text-sm font-extrabold">{p.pct}%</span>
              </div>
              <p className="mt-2 text-xs font-bold text-ink-400">
                {p.modulesDone} de {p.modulesTotal} módulos concluídos · {p.done} de {p.total} passos (lições + diálogos)
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                {current && next ? (
                  <>
                    <Link to={next.to} className="btn-primary inline-flex items-center gap-2">
                      <Play size={16} /> Continuar
                    </Link>
                    <Link to={sectionPath(id)} className="btn-soft">
                      Abrir seção <ArrowRight size={14} />
                    </Link>
                  </>
                ) : (
                  <Link to={sectionPath(id)} className={`${p.complete ? 'btn-soft' : 'btn-primary inline-flex items-center gap-2'}`}>
                    {p.complete ? 'Revisar' : p.started ? 'Abrir seção' : 'Começar'} <ArrowRight size={14} />
                  </Link>
                )}
              </div>
              </div>
            </article>
          );
        })}
      </div>

      <SkillPanel />

      <footer className="mt-14 rounded-3xl border-2 border-honey-200 bg-honey-100 p-6 text-sm text-ink-800 dark:border-honey-500/30 dark:bg-honey-500/10 dark:text-ink-100">
        <p className="font-bold">Um selo honesto</p>
        <p className="mt-1">
          O english-zero cobre o núcleo do A1 ao B2 do Quadro Europeu (CEFR) — gramática, vocabulário de alta
          frequência, escuta, leitura, escrita guiada e fala com feedback do navegador. Ele não é um curso oficial
          nem garante nota em exame: é um caminho completo, do zero à independência, com base sólida em cada nível.
        </p>
      </footer>
    </div>
  );
}
