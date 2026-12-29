import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Volume2 } from 'lucide-react';
import { MODULE_META, STATS, isExpansion, lessonKey } from '../data/curriculum';
import { loadModule } from '../data/content';
import { useProgress } from '../context/ProgressContext';
import { streakDays, todayISO } from '../lib/core';
import { SECTIONS, nextStep, sectionPath, sectionProgress } from '../lib/trail';
import { speak } from '../services/speech';
import type { Section } from '../types';

/**
 * Tela inicial no conceito "dicionário bilíngue com marcas de estudo":
 * frase da próxima lição em Literata com marca-texto amarelo, módulos como
 * índice de livro e abas de nível na lateral, como as de um dicionário.
 * Só visual/organização — lógica, dados e rotas são os mesmos de antes.
 */
export default function TrailPage() {
  const { progress, isModuleUnlocked } = useProgress();
  const next = nextStep(progress);
  const [section, setSection] = useState<Section>(next?.section ?? 'A1');
  const [phrase, setPhrase] = useState<{ en: string; pt: string } | null>(null);

  // Frase real da próxima lição: o conteúdo do módulo carrega sob demanda
  // (chunk da seção), sem baixar o curso inteiro na abertura.
  const nextKey = next ? `${next.moduleId}:${next.to}` : '';
  useEffect(() => {
    if (!next) { setPhrase({ en: 'You did it. The whole course is yours now.', pt: 'Você conseguiu. O curso inteiro é seu agora.' }); return; }
    let alive = true;
    setPhrase(null);
    loadModule(next.moduleId).then((mod) => {
      if (!alive || !mod) return;
      const lessonMatch = next.to.match(/\/licao\/[^/]+\/(\d+)/);
      if (lessonMatch) {
        const lesson = mod.lessons[Number(lessonMatch[1]) - 1];
        const ex = lesson?.examples[0];
        if (ex) setPhrase({ en: ex.en, pt: ex.pt });
      } else {
        const line = mod.dialogue.lines[0];
        if (line) setPhrase({ en: line.en, pt: line.pt });
      }
    }).catch(() => { /* sem frase, o restante da tela continua de pé */ });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextKey]);

  const streak = streakDays(progress.studyDays);
  const todayXp = progress.xpByDay[todayISO()] ?? 0;
  // Palavras já ensinadas: vocabulário das lições concluídas (índice leve).
  const wordsLearned = useMemo(() => MODULE_META.reduce((n, mod) => n + mod.vocabRefs.filter(
    ([, lesson]) => progress.completedLessons.includes(lessonKey(mod.id, lesson - 1)),
  ).length, 0), [progress.completedLessons]);
  const wordsPct = Math.round((wordsLearned / STATS.vocab) * 1000) / 10;

  const sectionInfo = SECTIONS.find((s) => s.id === section)!;
  const modules = MODULE_META.filter((m) => m.section === section);

  return (
    <div className="dict font-ui mx-auto max-w-5xl px-4 pb-28 text-base sm:px-6">
      {/* 1 · A próxima lição, como verbete em destaque */}
      <section aria-label="Próxima lição" className="pt-4 sm:pt-8">
        <p className="text-sm text-[#4A5878] dark:text-[#A7B2CC]">
          {next ? <>Próxima lição · {next.label}</> : 'Curso concluído'}
        </p>
        {phrase ? (
          <>
            <p lang="en" className="font-en mt-4 max-w-3xl text-4xl leading-snug sm:text-5xl sm:leading-tight">
              <span className="marker">{phrase.en}</span>
            </p>
            <p className="mt-4 max-w-3xl text-lg text-[#4A5878] dark:text-[#A7B2CC]">{phrase.pt}</p>
          </>
        ) : (
          <p className="font-en mt-4 text-4xl leading-snug text-[#8A94AC] sm:text-5xl" aria-hidden>…</p>
        )}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          {next ? (
            <Link to={next.to} className="dict-btn-primary">
              Continuar lição <ArrowRight size={18} aria-hidden />
            </Link>
          ) : (
            <Link to={sectionPath('A1')} className="dict-btn-primary">
              Revisar desde o A1 <ArrowRight size={18} aria-hidden />
            </Link>
          )}
          {phrase && (
            <button type="button" className="dict-btn-quiet"
              onClick={() => speak(phrase.en, { voice: progress.settings.voice, rate: progress.settings.rate })}>
              <Volume2 size={18} aria-hidden /> Ouvir a frase
            </button>
          )}
        </div>

        {/* Progresso de aprendizado em destaque; XP/sequência/meta uma vez só, discretos */}
        <div className="mt-10 max-w-3xl">
          <p className="text-lg">
            <strong className="font-bold">{wordsLearned.toLocaleString('pt-BR')}</strong> de {STATS.vocab.toLocaleString('pt-BR')} palavras
            <span className="text-[#4A5878] dark:text-[#A7B2CC]"> · {progress.completedLessons.length} de {STATS.lessons} lições</span>
          </p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#E3E7F0] dark:bg-[#26314F]" role="progressbar"
            aria-valuenow={wordsLearned} aria-valuemin={0} aria-valuemax={STATS.vocab} aria-label="Palavras aprendidas">
            <div className="h-full rounded-full bg-[#FFE14D]" style={{ width: `${Math.max(wordsPct, wordsLearned > 0 ? 1 : 0)}%` }} />
          </div>
          <p className="mt-3 text-sm text-[#4A5878] dark:text-[#A7B2CC]">
            {progress.xp} XP · sequência de {streak} {streak === 1 ? 'dia' : 'dias'} · meta de hoje: {todayXp} de {progress.settings.dailyGoalXp} XP
          </p>
        </div>
      </section>

      {/* 2 + 3 · Índice de módulos com abas de dicionário na lateral */}
      <div className="mt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_7.5rem] lg:gap-0">
        <section aria-label={`Módulos do ${section}`} className="min-w-0 lg:border-r lg:border-[#D8DEEA] lg:pr-10 dark:lg:border-[#26314F]">
          {/* Abas no topo no celular */}
          <div className="mb-6 flex gap-2 lg:hidden" role="tablist" aria-label="Nível">
            {SECTIONS.map(({ id }) => {
              const p = sectionProgress(progress, id);
              const active = id === section;
              return (
                <button key={id} type="button" role="tab" aria-selected={active} onClick={() => setSection(id)}
                  className={`rounded-t-lg border border-b-0 px-3 py-2 text-left ${active
                    ? 'border-[#D8DEEA] bg-white font-bold dark:border-[#26314F] dark:bg-[#141D33]'
                    : 'border-transparent text-[#4A5878] dark:text-[#A7B2CC]'}`}>
                  {id}
                  <span className="block text-xs font-normal">{p.pct}% concluído</span>
                </button>
              );
            })}
          </div>

          <h2 className="text-2xl font-bold">
            Seção {sectionInfo.num} · {section} — {sectionInfo.title}
          </h2>
          <p className="mt-1 max-w-2xl text-[#4A5878] dark:text-[#A7B2CC]">{sectionInfo.canDo}</p>
          <p className="mt-2 text-sm">
            <Link to={sectionPath(section)} className="dict-link">Abrir a seção {section}</Link>
            {section !== 'A1' && !progress.sectionUnlocks.includes(section) && !progress.settings.unlockAll
              && sectionProgress(progress, section).done === 0 && (
              <> · <Link to={`/desbloquear/${section.toLowerCase()}`} className="dict-link">fazer a prova para desbloquear a seção</Link></>
            )}
          </p>

          <ol className="mt-6">
            {modules.map((mod) => {
              const globalIdx = MODULE_META.findIndex((m) => m.id === mod.id);
              const unlocked = isModuleUnlocked(globalIdx);
              const lessonsDone = mod.lessonTitles.filter((_, i) => progress.completedLessons.includes(lessonKey(mod.id, i))).length;
              const done = lessonsDone === mod.lessonTitles.length && progress.completedDialogues.includes(mod.id);
              const current = next?.moduleId === mod.id;
              const sample = mod.vocabRefs.slice(0, 4).map(([en]) => en).join(' · ');
              const row = (
                <>
                  <span className="w-10 shrink-0 pt-0.5 text-right tabular-nums text-[#4A5878] dark:text-[#A7B2CC]">
                    {isExpansion(mod) ? '—' : mod.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block leading-snug ${done || current ? 'font-bold' : ''}`}>
                      {current ? <span className="marker">{mod.title}</span> : mod.title}
                      {done && <Check size={16} className="ml-2 inline text-[#1E7F52] dark:text-[#4CC38A]" aria-label="concluído" />}
                      {current && <span className="ml-2 text-sm font-normal text-[#4A5878] dark:text-[#A7B2CC]">você está aqui</span>}
                    </span>
                    <span lang="en" className="font-en mt-0.5 block truncate text-[0.95rem] italic text-[#4A5878] dark:text-[#A7B2CC]">{sample}</span>
                  </span>
                  <span className="shrink-0 pt-0.5 text-sm tabular-nums text-[#4A5878] dark:text-[#A7B2CC]">
                    {done ? 'feito' : lessonsDone > 0 ? `${lessonsDone} de 4` : ''}
                  </span>
                </>
              );
              return (
                <li key={mod.id} className="border-t border-[#D8DEEA] first:border-t-0 dark:border-[#26314F]">
                  {unlocked ? (
                    <Link to={sectionPath(section)} className="dict-row flex items-start gap-4 px-2 py-3.5"
                      aria-label={`Módulo ${mod.number}: ${mod.title}`}>
                      {row}
                    </Link>
                  ) : (
                    <div className="flex items-start gap-4 px-2 py-3.5 text-[#8A94AC] dark:text-[#5E6B8C]">
                      {row}
                      <Link to={`/desbloquear-modulo/${mod.id}`} className="dict-link shrink-0 pt-0.5 text-sm">
                        fazer teste
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        {/* Abas laterais de dicionário (desktop) */}
        <nav aria-label="Nível" className="hidden lg:block">
          <div className="sticky top-24 flex flex-col gap-2 pt-16">
            {SECTIONS.map(({ id, num }) => {
              const p = sectionProgress(progress, id);
              const active = id === section;
              return (
                <button key={id} type="button" aria-pressed={active} onClick={() => setSection(id)}
                  className={`rounded-r-lg border border-l-0 px-3 py-3 text-left transition-colors ${active
                    ? 'border-[#D8DEEA] bg-white font-bold dark:border-[#26314F] dark:bg-[#141D33]'
                    : 'border-transparent text-[#4A5878] hover:text-[#16213E] dark:text-[#A7B2CC] dark:hover:text-white'}`}>
                  <span className="block text-lg leading-none">{id}</span>
                  <span className="mt-1 block text-xs font-normal">seção {num} · {p.pct}%</span>
                  <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[#E3E7F0] dark:bg-[#26314F]" aria-hidden>
                    <span className="block h-full bg-[#FFE14D]" style={{ width: `${p.pct}%` }} />
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <footer className="mt-16 max-w-3xl border-t border-[#D8DEEA] pt-6 text-sm leading-relaxed text-[#4A5878] dark:border-[#26314F] dark:text-[#A7B2CC]">
        <p>
          O english-zero cobre o núcleo do A1 ao B2 do Quadro Europeu (CEFR) — gramática, vocabulário de alta
          frequência, escuta, leitura, escrita guiada e fala com feedback do navegador. Não é um curso oficial
          nem garante nota em exame: é um caminho completo, do zero à independência, sem cobrar nada que ainda
          não foi ensinado.
        </p>
      </footer>
    </div>
  );
}
