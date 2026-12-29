import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Lock, MessagesSquare, Flame, Zap, Layers, Type, AudioLines, Trophy, Play, Search, ChevronDown } from 'lucide-react';
import { MODULES, STATS, lessonKey, ALL_VOCAB, moduleLabel } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { ProgressBar } from '../components/ui';
import { streakDays, todayISO, isDue, isNew } from '../lib/core';
import type { Section } from '../types';

const SECTIONS: { id: Section; title: string; desc: string }[] = [
  { id: 'A1', title: 'Seção 1 · A1 — Primeiros passos', desc: 'Cumprimentar, falar de você, da rotina, da comida, da cidade — e do passado e dos planos.' },
  { id: 'A2', title: 'Seção 2 · A2 — Ganhando autonomia', desc: 'Experiências, histórias, futuro, obrigações, viagem, saúde, trabalho e condições.' },
  { id: 'B1', title: 'Seção 3 · B1 — Fluência em construção', desc: 'Contar histórias completas, opinar, especular, trabalhar em equipe e resolver problemas reais.' },
  { id: 'B2', title: 'Seção 4 · B2 — Independência total', desc: 'Argumentar, negociar, escrever com registro certo e entender o inglês do mundo real.' },
];

export default function TrailPage() {
  const { progress, isModuleUnlocked, isModuleDone } = useProgress();
  const doneLessons = progress.completedLessons.length;
  const totalLessons = STATS.lessons;
  const streak = streakDays(progress.studyDays);
  const todayXp = progress.xpByDay[todayISO()] ?? 0;
  const unlockedVocab = ALL_VOCAB.filter((v) => {
    const mod = MODULES.find((m) => m.id === v.moduleId);
    return mod && progress.completedLessons.includes(lessonKey(mod.id, v.lesson - 1));
  });
  const dueCount = unlockedVocab.filter((v) => !isNew(progress.srs[v.id]) && isDue(progress.srs[v.id])).length;

  // "Continuar de onde parei": primeira lição/diálogo não concluído, na ordem da trilha.
  const nextStep = useMemo(() => {
    for (const mod of MODULES) {
      for (let i = 0; i < mod.lessons.length; i++) {
        if (!progress.completedLessons.includes(lessonKey(mod.id, i))) {
          return { to: `/licao/${mod.id}/${i + 1}`, label: `${moduleLabel(mod)} (${mod.section}) · Lição ${i + 1} — ${mod.lessons[i].title}`, section: mod.section };
        }
      }
      if (!progress.completedDialogues.includes(mod.id)) {
        return { to: `/dialogo/${mod.id}`, label: `${moduleLabel(mod)} (${mod.section}) · Diálogo — ${mod.dialogue.title}`, section: mod.section };
      }
    }
    return null;
  }, [progress.completedLessons, progress.completedDialogues]);

  // Só a seção atual nasce aberta — nada de rolagem infinita.
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(
    () => Object.fromEntries(SECTIONS.map((s) => [s.id, s.id === (nextStep?.section ?? 'A1')])),
  );
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;

  const sectionProgress = (section: Section) => {
    const mods = MODULES.filter((m) => m.section === section);
    const total = mods.length * 4;
    const done = mods.reduce((n, m) =>
      n + m.lessons.filter((_, i) => progress.completedLessons.includes(lessonKey(m.id, i))).length
      + (progress.completedDialogues.includes(m.id) ? 1 : 0), 0);
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  };

  const jumpToSection = (section: Section) => {
    setOpenSections((prev) => ({ ...prev, [section]: true }));
    requestAnimationFrame(() => {
      document.getElementById(`secao-${section}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const matches = (mod: (typeof MODULES)[number]) => {
    if (!searching) return true;
    const q = query.trim().toLowerCase();
    return mod.title.toLowerCase().includes(q)
      || mod.subtitle.toLowerCase().includes(q)
      || mod.goal.toLowerCase().includes(q)
      || String(mod.number) === q
      || mod.lessons.some((l) => l.title.toLowerCase().includes(q) || l.focus.toLowerCase().includes(q));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24">
      <header className="relative overflow-hidden rounded-[2rem] bg-ink-900 px-6 py-10 text-white sm:px-10">
        <div className="absolute -right-10 -top-10 select-none text-[11rem] opacity-10 floaty" aria-hidden>🇺🇸</div>
        <p className="chip bg-honey-400 text-ink-900">Do zero ao B2 · teoria em português</p>
        <h1 className="mt-4 font-display text-4xl font-extrabold sm:text-5xl">english-zero</h1>
        <p className="mt-3 max-w-xl text-ink-200">
          Inglês de verdade, passo a passo: {STATS.modules} módulos, {STATS.lessons} lições,
          {' '}{STATS.vocab} palavras e diálogos com áudio — sem ser cobrado por nada que ainda não foi ensinado.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm font-bold">
          <span className="chip bg-white/10"><Zap size={14} className="text-honey-300" /> {progress.xp} XP</span>
          <span className="chip bg-white/10"><Flame size={14} className="text-coral-300" /> {streak} {streak === 1 ? 'dia' : 'dias'} seguidos</span>
          <span className="chip bg-white/10">Meta de hoje: {todayXp}/{progress.settings.dailyGoalXp} XP</span>
        </div>
        <div className="mt-5 max-w-md"><ProgressBar value={doneLessons} max={totalLessons} /></div>
        <p className="mt-2 text-sm text-ink-300">{doneLessons} de {totalLessons} lições concluídas</p>
        {nextStep && (
          <Link to={nextStep.to} className="btn-primary mt-6 inline-flex items-center gap-2">
            <Play size={18} /> Continuar de onde parei
            <span className="hidden font-semibold opacity-80 sm:inline">· {nextStep.label}</span>
          </Link>
        )}
      </header>

      <nav className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link to="/alfabeto" className="card flex items-center gap-3 p-4 font-bold hover:border-coral-300"><Type className="text-coral-500" /> Alfabeto com som</Link>
        <Link to="/sons" className="card flex items-center gap-3 p-4 font-bold hover:border-coral-300"><AudioLines className="text-coral-500" /> Sons difíceis</Link>
        <Link to="/flashcards" className="card flex items-center gap-3 p-4 font-bold hover:border-coral-300">
          <Layers className="text-coral-500" /> Flashcards {dueCount > 0 && <span className="chip bg-coral-500 text-white">{dueCount} vencidos</span>}
        </Link>
        <Link to="/simulado" className="card flex items-center gap-3 p-4 font-bold hover:border-coral-300"><Trophy className="text-coral-500" /> Simulados</Link>
      </nav>

      {/* Barra fixa de seções + busca: navegação sem rolagem infinita */}
      <div className="sticky top-16 z-20 -mx-4 mt-8 bg-white/90 px-4 py-3 backdrop-blur dark:bg-ink-950/90">
        <div className="flex flex-wrap items-center gap-2">
          {SECTIONS.map(({ id }) => {
            const p = sectionProgress(id);
            return (
              <button key={id} type="button" onClick={() => jumpToSection(id)}
                className={`chip px-4 py-2 text-sm ${nextStep?.section === id ? 'bg-coral-500 text-white' : 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900'}`}>
                {id} · {p.pct}%
              </button>
            );
          })}
          <label className="flex min-w-52 flex-1 items-center gap-2 rounded-full border-2 border-ink-100 bg-white px-4 py-2 dark:border-ink-700 dark:bg-ink-900">
            <Search size={16} className="shrink-0 text-ink-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar módulo ou tema… (ex.: viagem, passado, 42)"
              className="w-full bg-transparent text-sm font-semibold outline-none" />
          </label>
        </div>
      </div>

      {SECTIONS.map(({ id: section, title, desc }) => {
        const mods = MODULES.filter((m) => m.section === section && matches(m));
        const p = sectionProgress(section);
        const open = searching ? mods.length > 0 : !!openSections[section];
        return (
          <section key={section} id={`secao-${section}`} className="mt-10 scroll-mt-40">
            <button type="button" className="flex w-full items-end justify-between gap-4 text-left"
              onClick={() => setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }))}
              aria-expanded={open}>
              <div>
                <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold">
                  {title}
                  <ChevronDown size={26} className={`text-coral-500 transition-transform ${open ? 'rotate-180' : ''}`} />
                </h2>
                <p className="mt-1 text-ink-500 dark:text-ink-300">{desc}</p>
                <div className="mt-3 flex max-w-md items-center gap-3">
                  <div className="flex-1"><ProgressBar value={p.done} max={p.total} /></div>
                  <span className="text-sm font-extrabold">{p.pct}%</span>
                </div>
                <p className="mt-1 text-xs font-bold text-ink-400">
                  {p.done} de {p.total} passos (lições + diálogos) · {searching ? `${mods.length} módulo(s) na busca` : open ? 'toque para recolher' : 'toque para expandir'}
                </p>
              </div>
              <span className="chip shrink-0 bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900">{section}</span>
            </button>

            {open && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {mods.map((mod) => {
                  const index = MODULES.indexOf(mod);
                  const unlocked = isModuleUnlocked(index);
                  const done = isModuleDone(mod.id);
                  const lessonsDone = mod.lessons.filter((_, i) => progress.completedLessons.includes(lessonKey(mod.id, i))).length;
                  return (
                    <article key={mod.id} className={`card p-5 ${unlocked ? '' : 'opacity-60'}`}>
                      <div className="flex items-start gap-4">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-honey-100 text-3xl" aria-hidden>{mod.icon}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-coral-500">
                            {moduleLabel(mod)} {done && '· concluído ✓'}
                          </p>
                          <h3 className="font-display text-xl font-bold leading-tight">{mod.title}</h3>
                          <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{mod.goal}</p>
                        </div>
                        {!unlocked && <Lock className="shrink-0 text-ink-300" />}
                      </div>
                      <div className="mt-4"><ProgressBar value={lessonsDone + (progress.completedDialogues.includes(mod.id) ? 1 : 0)} max={4} /></div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {mod.lessons.map((_, i) => {
                          const lessonDone = progress.completedLessons.includes(lessonKey(mod.id, i));
                          const lessonUnlocked = unlocked && (i === 0 || progress.completedLessons.includes(lessonKey(mod.id, i - 1)) || progress.settings.unlockAll);
                          return lessonUnlocked ? (
                            <Link key={i} to={`/licao/${mod.id}/${i + 1}`}
                              className={`chip px-4 py-2 text-sm ${lessonDone ? 'bg-mint-100 text-mint-700' : 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900'}`}>
                              {lessonDone ? <Check size={14} /> : null} Lição {i + 1}
                            </Link>
                          ) : (
                            <span key={i} className="chip bg-ink-100 px-4 py-2 text-sm text-ink-400 dark:bg-ink-800"><Lock size={12} /> Lição {i + 1}</span>
                          );
                        })}
                        {lessonsDone === 3 || progress.settings.unlockAll ? (
                          <Link to={`/dialogo/${mod.id}`}
                            className={`chip px-4 py-2 text-sm ${progress.completedDialogues.includes(mod.id) ? 'bg-mint-100 text-mint-700' : 'bg-coral-500 text-white'}`}>
                            <MessagesSquare size={14} /> Diálogo
                          </Link>
                        ) : (
                          <span className="chip bg-ink-100 px-4 py-2 text-sm text-ink-400 dark:bg-ink-800"><Lock size={12} /> Diálogo</span>
                        )}
                      </div>
                      <p className="mt-3 text-xs text-ink-400">{mod.vocab.length} palavras novas · {mod.subtitle}</p>
                    </article>
                  );
                })}
                {mods.length === 0 && <p className="text-sm font-semibold text-ink-400">Nenhum módulo desta seção combina com a busca.</p>}
              </div>
            )}
          </section>
        );
      })}

      <footer className="mt-14 rounded-3xl bg-honey-100 p-6 text-sm text-ink-800">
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
