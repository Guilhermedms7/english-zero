import { Link } from 'react-router-dom';
import { Check, Lock, MessagesSquare, Flame, Zap, Layers, Type, AudioLines, Trophy } from 'lucide-react';
import { MODULES, STATS, lessonKey } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { ProgressBar } from '../components/ui';
import { streakDays, todayISO, isDue, isNew } from '../lib/core';
import { ALL_VOCAB } from '../data/curriculum';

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

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24">
      <header className="relative overflow-hidden rounded-[2rem] bg-ink-900 px-6 py-10 text-white sm:px-10">
        <div className="absolute -right-10 -top-10 select-none text-[11rem] opacity-10 floaty" aria-hidden>🇺🇸</div>
        <p className="chip bg-honey-400 text-ink-900">Do zero ao A2 · teoria em português</p>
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
      </header>

      <nav className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link to="/alfabeto" className="card flex items-center gap-3 p-4 font-bold hover:border-coral-300"><Type className="text-coral-500" /> Alfabeto com som</Link>
        <Link to="/sons" className="card flex items-center gap-3 p-4 font-bold hover:border-coral-300"><AudioLines className="text-coral-500" /> Sons difíceis</Link>
        <Link to="/flashcards" className="card flex items-center gap-3 p-4 font-bold hover:border-coral-300">
          <Layers className="text-coral-500" /> Flashcards {dueCount > 0 && <span className="chip bg-coral-500 text-white">{dueCount} vencidos</span>}
        </Link>
        <Link to="/simulado" className="card flex items-center gap-3 p-4 font-bold hover:border-coral-300"><Trophy className="text-coral-500" /> Simulados</Link>
      </nav>

      {(['A1', 'A2'] as const).map((section) => (
        <section key={section} className="mt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-extrabold">
                {section === 'A1' ? 'Seção 1 · A1 — Primeiros passos' : 'Seção 2 · A2 — Ganhando autonomia'}
              </h2>
              <p className="mt-1 text-ink-500 dark:text-ink-300">
                {section === 'A1'
                  ? 'Cumprimentar, falar de você, da rotina, da comida, da cidade — e do passado e dos planos.'
                  : 'Experiências, histórias, futuro, obrigações, viagem, saúde, trabalho e condições.'}
              </p>
            </div>
            <span className="chip shrink-0 bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900">{section}</span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {MODULES.filter((m) => m.section === section).map((mod) => {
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
                        Módulo {mod.number} {done && '· concluído ✓'}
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
          </div>
        </section>
      ))}

      <footer className="mt-14 rounded-3xl bg-honey-100 p-6 text-sm text-ink-800">
        <p className="font-bold">Um selo honesto</p>
        <p className="mt-1">
          O english-zero cobre o núcleo do A1 e do A2 do Quadro Europeu (CEFR) — gramática, vocabulário de alta
          frequência, escuta, leitura, escrita guiada e fala por imitação. Ele não é um curso oficial nem garante
          nota em exame: é um caminho completo de iniciante, feito para você chegar ao B1 com base sólida.
        </p>
      </footer>
    </div>
  );
}
